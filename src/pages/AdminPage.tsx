import React, { useEffect, useMemo, useState } from 'react';
import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Eye,
  FileEdit,
  FileText,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import {
  AppRoute,
  AudienceType,
  CLINIC_INFO,
  ClinicalTopic,
  MedicalArticle,
  PatientTopic,
} from '../data/medicalData';
import { SiteHeader } from '../components/SiteHeader';
import { ResilientImage } from '../components/ResilientImage';
import { ADMIN_EMAIL, auth, googleProvider } from '../lib/firebase';
import {
  AppointmentStatus,
  ArticleFormValues,
  BLUEPRINT_LIMITS,
  bodyTextToBlocks,
  BUNDLED_ARTICLE_IDS,
  CLINICAL_TOPICS,
  deleteAppointmentRequest,
  deleteOrHideArticle,
  getBundledStoredArticles,
  getTopicMetadata,
  PATIENT_TOPICS,
  saveArticle,
  saveHiddenDefaultIds,
  StoredAppointment,
  StoredArticle,
  subscribeAdminAppointments,
  subscribeAdminArticles,
  subscribeAdminSettings,
  updateAppointmentStatus,
  validateArticleForm,
} from '../lib/blogService';

interface AdminPageProps {
  user: User | null;
  authReady: boolean;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenPreview: (article: MedicalArticle) => void;
  onBlogDataChanged: () => void;
}

type AdminTab = 'articulos' | 'citas';
type AudienceFilter = 'todos' | 'pacientes' | 'medicos';

const EMPTY_FORM: ArticleFormValues = {
  title: '',
  audience: 'pacientes',
  topic: 'prevencion',
  readTime: '5 min',
  summary: '',
  featuredSummary: '',
  image: '',
  imageAlt: '',
  keywords: '',
  bodyText: '',
  featured: false,
  status: 'published',
};

const APPOINTMENT_STATUS_LABELS: Record<AppointmentStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  completed: 'Atendida',
  cancelled: 'Cancelada',
};

export const AdminPage: React.FC<AdminPageProps> = ({
  user,
  authReady,
  onNavigate,
  onOpenPreview,
  onBlogDataChanged,
}) => {
  const isAuthorizedAdmin = Boolean(
    user && user.email === ADMIN_EMAIL && user.emailVerified
  );

  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('articulos');
  const [firestoreArticles, setFirestoreArticles] = useState<StoredArticle[]>([]);
  const [hiddenDefaultIds, setHiddenDefaultIds] = useState<string[]>([]);
  const [appointments, setAppointments] = useState<StoredAppointment[]>([]);
  const [panelError, setPanelError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [audienceFilter, setAudienceFilter] = useState<AudienceFilter>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  // Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<StoredArticle | null>(null);
  const [formValues, setFormValues] = useState<ArticleFormValues>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Inline confirmation states (no window.confirm)
  const [confirmDeleteArticleId, setConfirmDeleteArticleId] = useState<string | null>(null);
  const [confirmDeleteAppointmentId, setConfirmDeleteAppointmentId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !isAuthorizedAdmin) return;

    setPanelError(null);
    const unsubArticles = subscribeAdminArticles(
      (items) => setFirestoreArticles(items),
      () => setPanelError('No se pudieron cargar los artículos desde Firebase.')
    );
    const unsubSettings = subscribeAdminSettings(
      (ids) => setHiddenDefaultIds(ids),
      () => setPanelError('No se pudo cargar la configuración del blog.')
    );
    const unsubAppointments = subscribeAdminAppointments(
      (items) => setAppointments(items),
      () => setPanelError('No se pudieron cargar las solicitudes de citas.')
    );

    return () => {
      unsubArticles();
      unsubSettings();
      unsubAppointments();
    };
  }, [authReady, isAuthorizedAdmin]);

  const allManagedArticles = useMemo(() => {
    const firestoreById = new Map(firestoreArticles.map((a) => [a.id, a]));
    const hiddenSet = new Set(hiddenDefaultIds);
    const bundledVisible = getBundledStoredArticles().filter(
      (a) => !firestoreById.has(a.id) && !hiddenSet.has(a.id)
    );
    return [...firestoreArticles, ...bundledVisible];
  }, [firestoreArticles, hiddenDefaultIds]);

  const hiddenBundledArticles = useMemo(() => {
    const hiddenSet = new Set(hiddenDefaultIds);
    const firestoreIds = new Set(firestoreArticles.map((a) => a.id));
    return getBundledStoredArticles().filter(
      (a) => hiddenSet.has(a.id) && !firestoreIds.has(a.id)
    );
  }, [hiddenDefaultIds, firestoreArticles]);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allManagedArticles.filter((article) => {
      const matchesAudience =
        audienceFilter === 'todos' || article.audience === audienceFilter;
      const matchesQuery =
        !q ||
        `${article.title} ${article.topicLabel} ${article.summary} ${article.keywords}`
          .toLowerCase()
          .includes(q);
      return matchesAudience && matchesQuery;
    });
  }, [allManagedArticles, audienceFilter, searchQuery]);

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'No se pudo iniciar sesión con Google.';
      if (!message.includes('popup-closed-by-user')) {
        setAuthError('No se pudo completar el inicio de sesión. Intenta nuevamente.');
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setStatusMessage(null);
    setEditorOpen(false);
    await signOut(auth);
  };

  const openNewArticleEditor = (defaultAudience: AudienceType = 'pacientes') => {
    setEditingArticle(null);
    setFormError(null);
    setStatusMessage(null);
    setFormValues({
      ...EMPTY_FORM,
      audience: defaultAudience,
      topic: defaultAudience === 'pacientes' ? 'prevencion' : 'cardiologia',
    });
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openEditArticleEditor = (article: StoredArticle) => {
    setEditingArticle(article);
    setFormError(null);
    setStatusMessage(null);
    setFormValues({
      title: article.title,
      audience: article.audience,
      topic: article.topic,
      readTime: article.readTime,
      summary: article.summary,
      featuredSummary: article.featuredSummary || '',
      image: article.image || '',
      imageAlt: article.imageAlt || '',
      keywords: article.keywords || '',
      bodyText: article.bodyText,
      featured: article.featured,
      status: article.status,
    });
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAudienceChange = (nextAudience: AudienceType) => {
    const defaultTopic: PatientTopic | ClinicalTopic =
      nextAudience === 'pacientes' ? 'prevencion' : 'cardiologia';
    setFormValues((prev) => ({
      ...prev,
      audience: nextAudience,
      topic: defaultTopic,
    }));
  };

  const handlePreviewDraft = () => {
    const topicMeta = getTopicMetadata(formValues.audience, formValues.topic);
    const audienceBadge =
      formValues.audience === 'pacientes' ? 'Para pacientes' : 'Para médicos';

    onOpenPreview({
      id: editingArticle?.id || 'preview',
      audience: formValues.audience,
      audienceBadge,
      topic: formValues.topic,
      topicLabel: topicMeta.label,
      tagStyle: topicMeta.tagStyle,
      readTime: formValues.readTime.trim() || '5 min',
      modalMeta: `${audienceBadge} · ${topicMeta.label} · ${formValues.readTime.trim() || '5 min'}`,
      title: formValues.title.trim() || 'Título del artículo',
      summary: formValues.summary.trim(),
      featuredSummary: formValues.featuredSummary.trim() || undefined,
      image: formValues.image.trim() || undefined,
      imageAlt: formValues.imageAlt.trim() || undefined,
      keywords: formValues.keywords.trim(),
      content: bodyTextToBlocks(
        formValues.bodyText.trim() || 'Escribe el contenido de tu artículo para previsualizarlo.'
      ),
    });
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    const validationError = validateArticleForm(formValues);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      await saveArticle(formValues, {
        docId: editingArticle?.id,
        isExistingFirestoreDoc: editingArticle?.source === 'firestore',
        user,
        hiddenDefaultIds,
      });
      setEditorOpen(false);
      setEditingArticle(null);
      setStatusMessage(
        formValues.status === 'published'
          ? 'Artículo guardado y publicado en el blog.'
          : 'Borrador guardado en tu panel privado.'
      );
      onBlogDataChanged();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : 'No se pudo guardar el artículo. Revisa los campos e intenta de nuevo.'
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteArticle = async (article: StoredArticle) => {
    if (!user) return;
    setBusyId(article.id);
    setPanelError(null);
    try {
      await deleteOrHideArticle(article.id, {
        isFirestoreDoc: article.source === 'firestore',
        hiddenDefaultIds,
        user,
      });
      setConfirmDeleteArticleId(null);
      setStatusMessage(
        BUNDLED_ARTICLE_IDS.has(article.id)
          ? 'Artículo retirado del blog público (puedes restaurarlo más abajo si lo deseas).'
          : 'Artículo eliminado permanentemente.'
      );
      onBlogDataChanged();
    } catch {
      setPanelError('No se pudo eliminar el artículo. Intenta nuevamente.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRestoreBundledArticle = async (articleId: string) => {
    if (!user) return;
    setBusyId(articleId);
    setPanelError(null);
    try {
      const nextHidden = hiddenDefaultIds.filter((id) => id !== articleId);
      await saveHiddenDefaultIds(nextHidden, user);
      setStatusMessage('Artículo restaurado en el blog público.');
      onBlogDataChanged();
    } catch {
      setPanelError('No se pudo restaurar el artículo.');
    } finally {
      setBusyId(null);
    }
  };

  const handleAppointmentStatusChange = async (
    appointmentId: string,
    status: AppointmentStatus
  ) => {
    setBusyId(appointmentId);
    setPanelError(null);
    try {
      await updateAppointmentStatus(appointmentId, status);
      setStatusMessage('Estado de la cita actualizado.');
    } catch {
      setPanelError('No se pudo actualizar el estado de la cita.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteAppointment = async (appointmentId: string) => {
    setBusyId(appointmentId);
    setPanelError(null);
    try {
      await deleteAppointmentRequest(appointmentId);
      setConfirmDeleteAppointmentId(null);
      setStatusMessage('Solicitud de cita eliminada.');
    } catch {
      setPanelError('No se pudo eliminar la solicitud de cita.');
    } finally {
      setBusyId(null);
    }
  };

  const topicOptions =
    formValues.audience === 'pacientes' ? PATIENT_TOPICS : CLINICAL_TOPICS;

  const formatDate = (ms: number) => {
    if (!ms) return 'Reciente';
    return new Intl.DateTimeFormat('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  };

  return (
    <>
      <div className="relative bg-gradient-to-b from-wash-cream via-wash-blush/50 to-light-surface border-b border-light-outline-variant">
        <SiteHeader currentRoute="admin" onNavigate={onNavigate} />

        <section className="w-full max-w-[1200px] mx-auto px-page-margin py-10 lg:py-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="flex flex-col gap-3">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Administración · {CLINIC_INFO.doctorName}
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Panel privado del blog y agenda
              </h1>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-2xl">
                Publica nuevos artículos para pacientes o colegas médicos, edita entradas existentes
                y da seguimiento a las solicitudes de cita en línea.
              </p>
            </div>

            {isAuthorizedAdmin && (
              <div className="flex flex-wrap items-center gap-3">
                {!editorOpen && activeTab === 'articulos' && (
                  <button
                    type="button"
                    onClick={() => openNewArticleEditor('pacientes')}
                    className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Nuevo artículo</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-4 py-2.5 font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-light-primary" aria-hidden="true" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            )}
          </div>
        </section>
      </div>

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-page-margin py-10">
        {!authReady ? (
          <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Verificando sesión de administrador...
            </p>
          </div>
        ) : !user ? (
          <div className="max-w-lg mx-auto rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-8 lg:p-10 flex flex-col gap-5">
            <div className="w-11 h-11 rounded-full bg-wash-mint border border-light-outline-variant flex items-center justify-center text-light-primary">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Acceso exclusivo del médico
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Inicia sesión con tu cuenta autorizada de Google (
                <span className="font-medium text-light-on-surface">{ADMIN_EMAIL}</span>) para
                administrar los artículos del blog y consultar solicitudes de citas.
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-md bg-light-error-container border border-light-error/30 px-4 py-3 font-body text-body-md text-light-on-error-container"
              >
                {authError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                disabled={signingIn}
                onClick={handleGoogleSignIn}
                className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change disabled:opacity-60 cursor-pointer"
              >
                {signingIn ? 'Conectando...' : 'Iniciar sesión con Google'}
              </button>
              <button
                type="button"
                onClick={() => onNavigate('inicio')}
                className="inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-3 font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Volver al inicio
              </button>
            </div>
          </div>
        ) : !isAuthorizedAdmin ? (
          <div className="max-w-lg mx-auto rounded-lg border border-light-outline-variant bg-wash-cream p-8 lg:p-10 flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Cuenta sin permisos de administración
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Iniciaste sesión como <span className="font-medium text-light-on-surface">{user.email}</span>,
              pero este panel está restringido únicamente a la cuenta del médico titular (
              {ADMIN_EMAIL}).
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Cambiar de cuenta
              </button>
              <button
                type="button"
                onClick={() => onNavigate('inicio')}
                className="inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-2.5 font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Volver al sitio público
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {/* Feedback banners */}
            {statusMessage && (
              <div
                role="status"
                className="rounded-md bg-wash-mint border border-light-outline-variant px-4 py-3 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-light-primary shrink-0" aria-hidden="true" />
                  <span className="font-body text-body-md text-light-on-surface">
                    {statusMessage}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setStatusMessage(null)}
                  className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
                >
                  Ocultar
                </button>
              </div>
            )}

            {panelError && (
              <div
                role="alert"
                className="rounded-md bg-light-error-container border border-light-error/30 px-4 py-3 font-body text-body-md text-light-on-error-container"
              >
                {panelError}
              </div>
            )}

            {/* Workspace Mode Switch */}
            {!editorOpen && (
              <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-light-outline-variant">
                <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Secciones del panel">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'articulos'}
                    onClick={() => setActiveTab('articulos')}
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-lg transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'articulos'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <FileText className="w-4 h-4" aria-hidden="true" />
                    <span className="tabular-nums">
                      Artículos ({allManagedArticles.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'citas'}
                    onClick={() => setActiveTab('citas')}
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-label text-label-lg transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                      activeTab === 'citas'
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    <CalendarClock className="w-4 h-4" aria-hidden="true" />
                    <span className="tabular-nums">
                      Solicitudes de citas ({appointments.length})
                    </span>
                  </button>
                </div>

                <span className="font-label text-label-md text-light-on-surface-variant">
                  Sesión activa: {user.email}
                </span>
              </div>
            )}

            {/* ARTICLE EDITOR VIEW */}
            {editorOpen ? (
              <section className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-6 lg:p-8 flex flex-col gap-6">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
                  <div className="flex flex-col gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditorOpen(false);
                        setEditingArticle(null);
                      }}
                      className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline self-start cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Volver al listado de artículos</span>
                    </button>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      {editingArticle ? 'Editar artículo' : 'Redactar nuevo artículo'}
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={handlePreviewDraft}
                    className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface px-4 py-2 font-label text-label-md hover:bg-wash-mint transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Eye className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    <span>Vista previa</span>
                  </button>
                </div>

                <form onSubmit={handleSaveArticle} noValidate className="flex flex-col gap-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        Audiencia
                      </span>
                      <select
                        value={formValues.audience}
                        onChange={(e) => handleAudienceChange(e.target.value as AudienceType)}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      >
                        <option value="pacientes">Blog para pacientes</option>
                        <option value="medicos">Blog para médicos</option>
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        Tema / Especialidad
                      </span>
                      <select
                        value={formValues.topic}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            topic: e.target.value as PatientTopic | ClinicalTopic,
                          }))
                        }
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      >
                        {topicOptions.map((topic) => (
                          <option key={topic.slug} value={topic.slug}>
                            {topic.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        Estado de publicación
                      </span>
                      <select
                        value={formValues.status}
                        onChange={(e) =>
                          setFormValues((prev) => ({
                            ...prev,
                            status: e.target.value as 'published' | 'draft',
                          }))
                        }
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      >
                        <option value="published">Publicado (visible en el sitio)</option>
                        <option value="draft">Borrador (solo visible aquí)</option>
                      </select>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <label className="md:col-span-3 flex flex-col gap-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-label-md text-light-on-surface">
                          Título del artículo
                        </span>
                        <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                          {formValues.title.length}/{BLUEPRINT_LIMITS.article.titleMax}
                        </span>
                      </div>
                      <input
                        type="text"
                        required
                        maxLength={BLUEPRINT_LIMITS.article.titleMax}
                        value={formValues.title}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, title: e.target.value }))
                        }
                        placeholder="Ej. Cuidados básicos para el control de la presión arterial en invierno"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        Tiempo de lectura
                      </span>
                      <input
                        type="text"
                        required
                        maxLength={BLUEPRINT_LIMITS.article.readTimeMax}
                        value={formValues.readTime}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, readTime: e.target.value }))
                        }
                        placeholder="Ej. 5 min"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </label>
                  </div>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-on-surface">
                        Resumen breve (se muestra en la tarjeta del blog)
                      </span>
                      <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                        {formValues.summary.length}/{BLUEPRINT_LIMITS.article.summaryMax}
                      </span>
                    </div>
                    <textarea
                      rows={2}
                      required
                      maxLength={BLUEPRINT_LIMITS.article.summaryMax}
                      value={formValues.summary}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, summary: e.target.value }))
                      }
                      placeholder="Explica en 1 o 2 frases qué aprenderá el lector."
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-md text-light-on-surface">
                        Contenido completo del artículo
                      </span>
                      <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                        {formValues.bodyText.length}/{BLUEPRINT_LIMITS.article.bodyTextMax}
                      </span>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Separa cada párrafo con una línea en blanco. Opcionalmente inicia una línea con{' '}
                      <span className="font-medium text-light-on-surface">## Subtítulo</span> o{' '}
                      <span className="font-medium text-light-on-surface">- **Tema:** texto</span>{' '}
                      para viñetas destacadas.
                    </p>
                    <textarea
                      rows={12}
                      required
                      maxLength={BLUEPRINT_LIMITS.article.bodyTextMax}
                      value={formValues.bodyText}
                      onChange={(e) =>
                        setFormValues((prev) => ({ ...prev, bodyText: e.target.value }))
                      }
                      placeholder="Escribe o pega aquí el texto completo de tu artículo..."
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-lg text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        URL de imagen de portada (opcional)
                      </span>
                      <input
                        type="url"
                        maxLength={BLUEPRINT_LIMITS.article.imageMax}
                        value={formValues.image}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, image: e.target.value }))
                        }
                        placeholder="https://..."
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        Descripción de la imagen (opcional)
                      </span>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.article.imageAltMax}
                        value={formValues.imageAlt}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, imageAlt: e.target.value }))
                        }
                        placeholder="Ej. Consulta de medicina familiar con estetoscopio"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </label>
                  </div>

                  {formValues.image.trim() && BLUEPRINT_LIMITS.article.imagePattern.test(formValues.image.trim()) && (
                    <div className="max-w-xs overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-low">
                      <ResilientImage
                        src={formValues.image.trim()}
                        alt={formValues.imageAlt.trim() || formValues.title || 'Portada del artículo'}
                        className="w-full aspect-[4/3] object-cover"
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-label-md text-light-on-surface">
                        Palabras clave para búsqueda (opcional)
                      </span>
                      <input
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.article.keywordsMax}
                        value={formValues.keywords}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, keywords: e.target.value }))
                        }
                        placeholder="Ej. presion arterial hipertension prevencion"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </label>

                    <label className="flex items-center gap-3 pt-4 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={formValues.featured}
                        onChange={(e) =>
                          setFormValues((prev) => ({ ...prev, featured: e.target.checked }))
                        }
                        className="w-4 h-4 rounded border-light-outline text-light-primary focus:ring-light-primary"
                      />
                      <span className="font-label text-label-lg text-light-on-surface">
                        Destacar como artículo principal en su blog
                      </span>
                    </label>
                  </div>

                  {formError && (
                    <div
                      role="alert"
                      className="rounded-md bg-light-error-container border border-light-error/30 px-4 py-3 font-body text-body-md text-light-on-error-container"
                    >
                      {formError}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-light-outline-variant">
                    <button
                      type="button"
                      onClick={() => {
                        setEditorOpen(false);
                        setEditingArticle(null);
                      }}
                      className="inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-2.5 font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
                    >
                      Cancelar
                    </button>

                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change disabled:opacity-60 cursor-pointer"
                    >
                      {saving
                        ? 'Guardando...'
                        : formValues.status === 'published'
                          ? 'Guardar y publicar'
                          : 'Guardar borrador'}
                    </button>
                  </div>
                </form>
              </section>
            ) : activeTab === 'articulos' ? (
              /* ARTICLES MANAGEMENT LIST */
              <section className="flex flex-col gap-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar artículos por blog">
                    {(
                      [
                        { key: 'todos', label: `Todos (${allManagedArticles.length})` },
                        {
                          key: 'pacientes',
                          label: `Para pacientes (${allManagedArticles.filter((a) => a.audience === 'pacientes').length})`,
                        },
                        {
                          key: 'medicos',
                          label: `Para médicos (${allManagedArticles.filter((a) => a.audience === 'medicos').length})`,
                        },
                      ] as const
                    ).map((tab) => {
                      const active = audienceFilter === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setAudienceFilter(tab.key)}
                          className={`inline-flex items-center justify-center rounded-full px-4 py-2 font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                            active
                              ? 'bg-light-primary text-light-on-primary'
                              : 'border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container-low'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="w-full lg:w-72">
                    <label className="relative flex items-center">
                      <span className="sr-only">Buscar artículo en el panel</span>
                      <Search
                        aria-hidden="true"
                        className="w-[18px] h-[18px] absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                      />
                      <input
                        type="search"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Buscar por título o tema..."
                        className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-11 pr-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </label>
                  </div>
                </div>

                <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-lg bg-light-surface-container-lowest overflow-hidden">
                  {filteredArticles.length === 0 ? (
                    <div className="p-10 text-center flex flex-col items-center gap-3">
                      <p className="font-headline text-headline-sm text-light-on-surface">
                        No hay artículos que coincidan con tu búsqueda
                      </p>
                      <button
                        type="button"
                        onClick={() => openNewArticleEditor('pacientes')}
                        className="inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>Crear nuevo artículo</span>
                      </button>
                    </div>
                  ) : (
                    filteredArticles.map((article) => {
                      const isConfirmingDelete = confirmDeleteArticleId === article.id;
                      const isBusy = busyId === article.id;

                      return (
                        <div
                          key={article.id}
                          className="p-5 lg:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-wash-cream/50 transition-colors duration-state-change ease-state-change"
                        >
                          <div className="flex flex-col gap-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 font-label text-label-md text-light-on-surface-variant">
                              <span className="text-light-on-surface font-medium">
                                {article.audience === 'pacientes'
                                  ? 'Blog para pacientes'
                                  : 'Blog para médicos'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{article.topicLabel}</span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{article.readTime}</span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  article.status === 'published'
                                    ? 'text-light-primary font-medium'
                                    : 'text-light-tertiary font-medium'
                                }
                              >
                                {article.status === 'published' ? 'Publicado' : 'Borrador'}
                              </span>
                              {article.featured && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="inline-flex items-center gap-1 text-light-primary font-medium">
                                    <Star className="w-3.5 h-3.5" aria-hidden="true" />
                                    Destacado
                                  </span>
                                </>
                              )}
                            </div>

                            <h3 className="font-headline text-headline-sm text-light-on-surface">
                              {article.title}
                            </h3>
                            <p className="font-body text-body-md text-light-on-surface-variant line-clamp-2">
                              {article.summary}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {isConfirmingDelete ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeleteArticle(article)}
                                  className="inline-flex items-center gap-1.5 rounded-full bg-light-error text-light-on-error px-4 py-2 font-label text-label-md hover:opacity-90 transition-opacity cursor-pointer"
                                >
                                  <span>{isBusy ? 'Eliminando...' : 'Confirmar'}</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteArticleId(null)}
                                  className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-4 py-2 font-label text-label-md hover:bg-light-surface-container-low cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => onOpenPreview(article)}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-3.5 py-2 font-label text-label-md hover:bg-light-surface-container-low transition-colors duration-state-change ease-state-change cursor-pointer"
                                >
                                  <Eye className="w-4 h-4 text-light-primary" aria-hidden="true" />
                                  <span>Ver</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => openEditArticleEditor(article)}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-3.5 py-2 font-label text-label-md hover:bg-wash-mint transition-colors duration-state-change ease-state-change cursor-pointer"
                                >
                                  <Pencil className="w-4 h-4 text-light-primary" aria-hidden="true" />
                                  <span>Editar</span>
                                </button>

                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteArticleId(article.id)}
                                  aria-label={`Eliminar ${article.title}`}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-error px-3.5 py-2 font-label text-label-md hover:bg-light-error-container/50 transition-colors duration-state-change ease-state-change cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                                  <span>Eliminar</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {hiddenBundledArticles.length > 0 && (
                  <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low p-6 flex flex-col gap-3">
                    <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                      Artículos iniciales retirados ({hiddenBundledArticles.length})
                    </span>
                    <div className="flex flex-col divide-y divide-light-outline-variant">
                      {hiddenBundledArticles.map((article) => (
                        <div
                          key={article.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-3"
                        >
                          <span className="font-body text-body-md text-light-on-surface">
                            {article.title}
                          </span>
                          <button
                            type="button"
                            disabled={busyId === article.id}
                            onClick={() => handleRestoreBundledArticle(article.id)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-1.5 font-label text-label-md text-light-primary hover:bg-wash-mint transition-colors duration-state-change ease-state-change cursor-pointer"
                          >
                            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Restaurar</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            ) : (
              /* APPOINTMENTS MANAGEMENT LIST */
              <section className="flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-col gap-1">
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      Solicitudes de citas recibidas
                    </h2>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      Cada vez que un paciente envía el formulario de la página de inicio, su
                      solicitud aparece aquí de forma privada.
                    </p>
                  </div>
                </div>

                <div className="divide-y divide-light-outline-variant border border-light-outline-variant rounded-lg bg-light-surface-container-lowest overflow-hidden">
                  {appointments.length === 0 ? (
                    <div className="p-10 text-center flex flex-col items-center gap-2">
                      <FileEdit className="w-6 h-6 text-light-primary" aria-hidden="true" />
                      <p className="font-headline text-headline-sm text-light-on-surface">
                        Aún no hay solicitudes de cita registradas
                      </p>
                      <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                        Cuando un paciente envíe una solicitud desde el formulario en línea, la verás
                        aquí con su teléfono, modalidad y horario preferido.
                      </p>
                    </div>
                  ) : (
                    appointments.map((apt) => {
                      const isConfirmingDelete = confirmDeleteAppointmentId === apt.id;
                      const isBusy = busyId === apt.id;
                      const cleanDigits = apt.patientPhone.replace(/\D/g, '');
                      const whatsappHref = `https://wa.me/${
                        cleanDigits.length === 10 ? `52${cleanDigits}` : cleanDigits
                      }?text=${encodeURIComponent(
                        `Hola ${apt.patientName}, le saluda el consultorio del Dr. Luis Bertín Rodríguez Morales respecto a su solicitud de cita.`
                      )}`;

                      return (
                        <div
                          key={apt.id}
                          className="p-5 lg:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center gap-2 font-label text-label-md text-light-on-surface-variant">
                              <span className="text-light-on-surface font-medium">
                                {APPOINTMENT_STATUS_LABELS[apt.status]}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {apt.visitMode === 'presencial'
                                  ? 'Consulta presencial'
                                  : 'Orientación en línea'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {apt.visitSlot === 'manana'
                                  ? '8:00 a 11:00 h'
                                  : '11:00 a 14:00 h'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{formatDate(apt.createdAtMs)}</span>
                            </div>

                            <h3 className="font-headline text-headline-sm text-light-on-surface">
                              {apt.patientName}
                            </h3>

                            <p className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                              Teléfono / WhatsApp: {apt.patientPhone}
                              {apt.visitReason ? ` · Motivo: ${apt.visitReason}` : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <select
                              aria-label={`Estado de la cita de ${apt.patientName}`}
                              disabled={isBusy}
                              value={apt.status}
                              onChange={(e) =>
                                handleAppointmentStatusChange(
                                  apt.id,
                                  e.target.value as AppointmentStatus
                                )
                              }
                              className="rounded-full border border-light-outline-variant bg-light-surface px-4 py-2 font-label text-label-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                            >
                              <option value="pending">Pendiente</option>
                              <option value="confirmed">Confirmada</option>
                              <option value="completed">Atendida</option>
                              <option value="cancelled">Cancelada</option>
                            </select>

                            {cleanDigits.length >= 8 && (
                              <a
                                href={whatsappHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-3.5 py-2 font-label text-label-md hover:bg-wash-mint transition-colors duration-state-change ease-state-change"
                              >
                                <MessageCircle className="w-4 h-4 text-light-primary" aria-hidden="true" />
                                <span>Responder</span>
                              </a>
                            )}

                            {isConfirmingDelete ? (
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => handleDeleteAppointment(apt.id)}
                                  className="inline-flex items-center rounded-full bg-light-error text-light-on-error px-3.5 py-2 font-label text-label-md cursor-pointer"
                                >
                                  Confirmar
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteAppointmentId(null)}
                                  className="inline-flex items-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-3.5 py-2 font-label text-label-md cursor-pointer"
                                >
                                  Cancelar
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteAppointmentId(apt.id)}
                                aria-label={`Eliminar cita de ${apt.patientName}`}
                                className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-error hover:bg-light-error-container/50 transition-colors duration-state-change ease-state-change cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </section>
            )}
          </div>
        )}
      </main>
    </>
  );
};
