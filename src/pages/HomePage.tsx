import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  HeartPulse,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  AppRoute,
  CARE_AREAS,
  CLINIC_INFO,
  MedicalArticle,
} from '../data/medicalData';
import { SiteHeader } from '../components/SiteHeader';
import { ResilientImage } from '../components/ResilientImage';
import { StoredArticle, submitAppointmentRequest } from '../lib/blogService';

interface HomePageProps {
  articles: StoredArticle[];
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenArticle: (article: MedicalArticle) => void;
}

type AudienceFilter = 'todos' | 'pacientes' | 'medicos';

interface BookingConfirmation {
  name: string;
  phone: string;
  modeLabel: string;
  slotLabel: string;
  reason: string;
}

const CARE_ICONS = {
  monitor_heart: HeartPulse,
  health_and_safety: ShieldCheck,
  family_restroom: Users,
  lab_profile: FileText,
};

export const HomePage: React.FC<HomePageProps> = ({
  articles,
  onNavigate,
  onOpenArticle,
}) => {
  const [audienceFilter, setAudienceFilter] = useState<AudienceFilter>('todos');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [visitMode, setVisitMode] = useState<'presencial' | 'linea'>('presencial');
  const [visitSlot, setVisitSlot] = useState<'manana' | 'mediodia'>('manana');
  const [visitReason, setVisitReason] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [confirmation, setConfirmation] = useState<BookingConfirmation | null>(null);

  // Interleave up to 3 patient articles and 3 physician articles for the home showcase
  const patientPool = articles.filter((a) => a.audience === 'pacientes').slice(0, 3);
  const clinicalPool = articles.filter((a) => a.audience === 'medicos').slice(0, 3);
  const homeShowcase: StoredArticle[] = [];
  const maxPairs = Math.max(patientPool.length, clinicalPool.length);
  for (let i = 0; i < maxPairs; i++) {
    if (patientPool[i]) homeShowcase.push(patientPool[i]);
    if (clinicalPool[i]) homeShowcase.push(clinicalPool[i]);
  }

  const visibleArticles = homeShowcase.filter(
    (article) => audienceFilter === 'todos' || article.audience === audienceFilter
  );

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = patientName.trim();
    const trimmedPhone = patientPhone.trim();
    const digitsCount = trimmedPhone.replace(/\D/g, '').length;

    if (!trimmedName) {
      setFormError('Por favor ingresa el nombre del paciente.');
      return;
    }

    if (digitsCount < 8) {
      setFormError('Por favor ingresa un número de teléfono o WhatsApp válido (al menos 8 dígitos).');
      return;
    }

    setFormError(null);
    setSubmittingBooking(true);

    const modeLabel =
      visitMode === 'presencial'
        ? 'Consulta presencial en consultorio'
        : 'Orientación médica en línea';
    const slotLabel =
      visitSlot === 'manana'
        ? 'Primera hora (8:00 a 11:00 h)'
        : 'Mediodía (11:00 a 14:00 h)';

    try {
      await submitAppointmentRequest({
        patientName: trimmedName,
        patientPhone: trimmedPhone,
        visitMode,
        visitSlot,
        visitReason: visitReason.trim(),
      });

      setConfirmation({
        name: trimmedName,
        phone: trimmedPhone,
        modeLabel,
        slotLabel,
        reason: visitReason.trim(),
      });
      setPatientName('');
      setPatientPhone('');
      setVisitReason('');
    } catch {
      setFormError(
        'No se pudo registrar tu solicitud en este momento. Puedes escribirnos directamente por WhatsApp.'
      );
    } finally {
      setSubmittingBooking(false);
    }
  };

  const getTagClasses = (article: MedicalArticle) => {
    if (article.audience === 'pacientes') {
      return 'bg-wash-mint text-light-on-surface';
    }
    return 'bg-light-secondary-container text-light-on-secondary-container';
  };

  return (
    <>
      {/* Top Pastel Wash Layer + Navigation + Hero */}
      <div className="relative bg-gradient-to-b from-wash-cream via-wash-blush/50 to-light-surface border-b border-light-outline-variant">
        <SiteHeader currentRoute="inicio" onNavigate={onNavigate} />

        {/* Hero Dual Lead Band */}
        <section id="inicio" className="w-full max-w-[1200px] mx-auto px-page-margin py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Profile & Primary Patient Actions */}
            <div id="perfil" className="lg:col-span-7 flex flex-col items-start gap-6">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Médico especialista en medicina familiar · Tacámbaro, Michoacán
              </span>

              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                Atención médica cercana para toda tu familia
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                Soy el Dr. Luis Bertín Rodríguez Morales, médico especialista en medicina familiar
                egresado de la U.N.A.M., con diplomado en atención geriátrica en primer nivel de
                atención. Acompaño a pacientes de todas las edades con enfoque preventivo y
                seguimiento continuo, además de compartir artículos para pacientes y colegas médicos.
              </p>

              {/* Primary Actions */}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <a
                  href="#agendar"
                  className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  Agendar cita en línea
                </a>

                <a
                  href={`${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(
                    'Hola Dr. Luis Bertín, quisiera agendar una consulta.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-wash-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
                  <span>Escribir por WhatsApp</span>
                </a>

                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center gap-2 px-3 py-2 font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4 text-light-primary" aria-hidden="true" />
                  <span className="tabular-nums">{CLINIC_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>

            {/* Right Column: Office Portrait Plate */}
            <div className="lg:col-span-5 flex flex-col gap-3">
              <figure className="flex flex-col gap-3">
                <div className="overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-low">
                  <ResilientImage
                    src={CLINIC_INFO.portraitUrl}
                    alt={CLINIC_INFO.portraitAlt}
                    aspectClassName="aspect-[3/4]"
                    fallbackLabel={CLINIC_INFO.doctorName}
                    className="w-full aspect-[3/4] object-cover object-top"
                  />
                </div>
                <figcaption className="font-label text-label-md text-light-on-surface-variant flex items-center justify-between gap-2">
                  <span>{CLINIC_INFO.doctorName}</span>
                  <span>{CLINIC_INFO.locationShort}</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {/* Credibility & Approach Ruled Broadsheet Strip */}
        <section
          aria-label="Trayectoria y enfoque médico"
          className="w-full max-w-[1200px] mx-auto px-page-margin py-10 border-b border-light-outline-variant"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-0 md:divide-x divide-light-outline-variant">
            <div className="md:pr-8 flex flex-col gap-2">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Formación
              </span>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Facultad de Medicina, U.N.A.M.
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Especialidad en Medicina Familiar (U.N.A.M.) y Diplomado en Atención Geriátrica en
                Primer Nivel de Atención.
              </p>
              <span className="font-label text-label-md text-light-on-surface tabular-nums">
                Céd. Prof. {CLINIC_INFO.cedProf} · Céd. Esp. {CLINIC_INFO.cedEsp}
              </span>
            </div>

            <div className="md:px-8 flex flex-col gap-2">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Seguimiento
              </span>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Un médico de cabecera cercano
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Historia clínica continua para niños, adultos y personas mayores, con comunicación
                clara antes y después de cada consulta.
              </p>
            </div>

            <div className="md:pl-8 flex flex-col gap-2">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Divulgación
              </span>
              <h2 className="font-headline text-headline-sm text-light-on-surface">
                Educación para pacientes y médicos
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Artículos escritos con lenguaje accesible para familias y revisiones clínicas concisas
                para médicos de primer nivel.
              </p>
            </div>
          </div>
        </section>

        {/* Áreas de Atención */}
        <section
          id="atencion"
          className="w-full max-w-[1200px] mx-auto px-page-margin py-14 border-b border-light-outline-variant"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-light-outline-variant">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Consulta médica
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Áreas de atención en medicina familiar
              </h2>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
              Valoración clínica completa, prevención y acompañamiento terapéutico adaptado a cada
              etapa de la vida.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-light-outline-variant border-b border-light-outline-variant">
            {CARE_AREAS.map((area, index) => {
              const IconComponent = CARE_ICONS[area.icon];
              const paddingClass =
                index === 0
                  ? 'py-8 md:pr-6'
                  : index === CARE_AREAS.length - 1
                    ? 'py-8 md:pl-6'
                    : 'py-8 md:px-6';

              return (
                <article
                  key={area.id}
                  className={`${paddingClass} flex flex-col justify-between gap-4`}
                >
                  <div className="flex flex-col gap-2">
                    <IconComponent className="w-[22px] h-[22px] text-light-primary" aria-hidden="true" />
                    <h3 className="font-headline text-headline-sm text-light-on-surface">
                      {area.title}
                    </h3>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {area.description}
                    </p>
                  </div>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {area.footer}
                  </span>
                </article>
              );
            })}
          </div>
        </section>

        {/* Blog Médico Dual: Para Pacientes y Para Médicos */}
        <section
          id="blog"
          className="w-full max-w-[1200px] mx-auto px-page-margin py-14 border-b border-light-outline-variant"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-light-outline-variant">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Publicaciones y guías
              </span>
              <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                Blog para pacientes y para médicos
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
                Elige tu perfil para explorar lecturas prácticas de autocuidado o notas clínicas
                diseñadas para médicos de primer contacto.
              </p>
            </div>

            {/* Audience Filter Rail */}
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar artículos por audiencia">
              {(
                [
                  { key: 'todos', label: `Todos (${homeShowcase.length})` },
                  { key: 'pacientes', label: `Para pacientes (${patientPool.length})` },
                  { key: 'medicos', label: `Para médicos (${clinicalPool.length})` },
                ] as const
              ).map((tab) => {
                const active = audienceFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setAudienceFilter(tab.key)}
                    className={`inline-flex items-center justify-center rounded-full px-4 py-2 font-label text-label-md transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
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
          </div>

          {/* Article Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8 items-stretch">
            {visibleArticles.map((article) => {
              const isFeaturedPatients = article.id === 'p0';
              const isFeaturedMedicos = article.id === 'm0';
              const hasImage = Boolean(article.image);

              const handleCardAction = () => {
                if (isFeaturedPatients) {
                  onNavigate('blog-pacientes');
                } else if (isFeaturedMedicos) {
                  onNavigate('blog-medicos');
                } else {
                  onOpenArticle(article);
                }
              };

              const actionLabel = isFeaturedPatients
                ? 'Leer en Blog para pacientes'
                : isFeaturedMedicos
                  ? 'Leer en Blog para médicos'
                  : article.audience === 'pacientes'
                    ? 'Leer guía para pacientes'
                    : 'Leer nota clínica';

              return (
                <article
                  key={article.id}
                  className={`h-full flex flex-col justify-between bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden transition-colors duration-state-change ease-state-change hover:bg-wash-cream ${
                    hasImage ? '' : 'p-6 gap-4'
                  }`}
                >
                  {hasImage ? (
                    <>
                      <div className="flex flex-col">
                        <ResilientImage
                          src={article.image!}
                          alt={article.imageAlt || article.title}
                          fallbackLabel={article.title}
                          className="w-full aspect-[4/3] object-cover border-b border-light-outline-variant"
                        />
                        <div className="p-6 flex flex-col gap-3">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`inline-flex items-center rounded-full px-3 py-1 font-label text-label-md ${getTagClasses(
                                article
                              )}`}
                            >
                              {article.audienceBadge}
                            </span>
                            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                              {article.readTime}
                            </span>
                          </div>
                          <h3 className="font-headline text-headline-sm text-light-on-surface">
                            {article.title}
                          </h3>
                          <p className="font-body text-body-md text-light-on-surface-variant">
                            {article.summary}
                          </p>
                        </div>
                      </div>
                      <div className="px-6 pb-6">
                        <button
                          type="button"
                          onClick={handleCardAction}
                          className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm cursor-pointer"
                        >
                          <span>{actionLabel}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-full px-3 py-1 font-label text-label-md ${getTagClasses(
                              article
                            )}`}
                          >
                            {article.audienceBadge}
                          </span>
                          <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                            {article.readTime}
                          </span>
                        </div>
                        <h3 className="font-headline text-headline-sm text-light-on-surface">
                          {article.title}
                        </h3>
                        <p className="font-body text-body-md text-light-on-surface-variant">
                          {article.summary}
                        </p>
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={handleCardAction}
                          className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm cursor-pointer"
                        >
                          <span>{actionLabel}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </article>
              );
            })}
          </div>

          <div className="pt-8 flex flex-wrap items-center justify-between gap-4 border-t border-light-outline-variant mt-8">
            <span className="font-body text-body-md text-light-on-surface-variant">
              ¿Buscas más lecturas por tema o guía clínica?
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('blog-pacientes')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-2.5 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-wash-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ir al Blog para pacientes</span>
                <ArrowRight className="w-4 h-4 text-light-primary" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('blog-medicos')}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-2.5 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-wash-cream focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ir al Blog para médicos</span>
                <ArrowRight className="w-4 h-4 text-light-primary" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Agenda en Línea & Contacto Directo */}
        <section id="agendar" className="w-full max-w-[1200px] mx-auto px-page-margin py-14">
          <div id="contacto" className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Info Column */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                  Agenda y contacto
                </span>
                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                  Agenda tu consulta médica
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  Solicita un horario en línea o escríbenos directamente por WhatsApp para confirmar
                  disponibilidad el mismo día.
                </p>
              </div>

              <div className="flex flex-col divide-y divide-light-outline-variant border-t border-b border-light-outline-variant">
                <div className="py-4 flex items-start gap-3">
                  <Clock className="w-[18px] h-[18px] text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      Horario de atención
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant tabular-nums">
                      {CLINIC_INFO.schedule}
                    </span>
                  </div>
                </div>

                <div className="py-4 flex items-start gap-3">
                  <MapPin className="w-[18px] h-[18px] text-light-primary mt-0.5 shrink-0" aria-hidden="true" />
                  <div className="flex flex-col gap-0.5">
                    <span className="font-label text-label-lg text-light-on-surface">
                      {CLINIC_INFO.address}
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      {CLINIC_INFO.addressDetail}
                    </span>
                  </div>
                </div>
              </div>

              {/* Editorial Map Card */}
              <div className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest overflow-hidden">
                <div className="relative w-full h-44 bg-wash-cream border-b border-light-outline-variant overflow-hidden">
                  <svg
                    viewBox="0 0 480 200"
                    className="w-full h-full"
                    role="img"
                    aria-label="Mapa de ubicación en Carlos Salazar No. 135, Tacámbaro, Michoacán"
                  >
                    <rect width="480" height="200" fill="#FBF7F0" />
                    <rect x="24" y="18" width="96" height="58" rx="4" fill="#EFEEED" />
                    <rect x="142" y="18" width="124" height="58" rx="4" fill="#E6F0EE" />
                    <rect x="288" y="18" width="168" height="58" rx="4" fill="#EFEEED" />
                    <rect x="24" y="102" width="96" height="78" rx="4" fill="#EFEEED" />
                    <rect x="142" y="102" width="124" height="78" rx="4" fill="#EFEEED" />
                    <rect x="288" y="102" width="168" height="78" rx="4" fill="#E6F0EE" />
                    <line x1="0" y1="89" x2="480" y2="89" stroke="#C1C8C8" strokeWidth="10" />
                    <line x1="0" y1="89" x2="480" y2="89" stroke="#FFFFFF" strokeWidth="6" />
                    <line x1="131" y1="0" x2="131" y2="200" stroke="#C1C8C8" strokeWidth="8" />
                    <line x1="131" y1="0" x2="131" y2="200" stroke="#FFFFFF" strokeWidth="4" />
                    <line x1="277" y1="0" x2="277" y2="200" stroke="#C1C8C8" strokeWidth="8" />
                    <line x1="277" y1="0" x2="277" y2="200" stroke="#FFFFFF" strokeWidth="4" />
                    <text
                      x="156"
                      y="92"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fontSize="9"
                      fontWeight="500"
                      fill="#414849"
                      letterSpacing="0.5"
                    >
                      C. CARLOS SALAZAR
                    </text>
                    <circle cx="220" cy="89" r="14" fill="#072427" fillOpacity="0.12" />
                    <path
                      d="M220 56 C210 56 202 64 202 74 C202 87 220 104 220 104 C220 104 238 87 238 74 C238 64 230 56 220 56 Z"
                      fill="#072427"
                    />
                    <circle cx="220" cy="74" r="5" fill="#FFFFFF" />
                    <rect
                      x="244"
                      y="60"
                      width="142"
                      height="28"
                      rx="6"
                      fill="#FFFFFF"
                      stroke="#C1C8C8"
                      strokeWidth="1"
                    />
                    <text
                      x="254"
                      y="78"
                      fontFamily="Plus Jakarta Sans, sans-serif"
                      fontSize="11"
                      fontWeight="500"
                      fill="#1A1C1C"
                    >
                      Consultorio · No. 135
                    </text>
                  </svg>
                </div>

                <div className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="font-label text-label-md text-light-on-surface">
                      {CLINIC_INFO.address}
                    </span>
                    <span className="font-body text-body-md text-light-on-surface-variant">
                      {CLINIC_INFO.locationShort}
                    </span>
                  </div>
                  <a
                    href={CLINIC_INFO.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-4 py-2 font-label text-label-md text-light-on-surface hover:bg-wash-mint transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
                  >
                    <MapIcon className="w-4 h-4 text-light-primary" aria-hidden="true" />
                    <span>Abrir en Google Maps</span>
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={`${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(
                    'Hola Dr. Luis Bertín, me gustaría agendar una cita.'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-wash-mint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
                  <span>WhatsApp directo</span>
                </a>

                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
                >
                  <Phone className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
                  <span className="tabular-nums">Llamar: {CLINIC_INFO.phoneDisplay}</span>
                </a>
              </div>
            </div>

            {/* Right Booking Form */}
            <div className="lg:col-span-7 bg-light-surface-container-low border border-light-outline-variant rounded-lg p-6 lg:p-8">
              <form onSubmit={handleBookingSubmit} noValidate className="flex flex-col gap-5">
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-headline-sm text-light-on-surface">
                    Solicitud rápida de cita en línea
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Déjanos tus datos y el horario que prefieres; confirmaremos tu lugar por WhatsApp
                    o teléfono.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      Nombre del paciente
                    </span>
                    <input
                      type="text"
                      required
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      placeholder="Ej. Ana Sofía Herrera"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      WhatsApp o teléfono
                    </span>
                    <div className="relative flex items-center">
                      <Phone
                        aria-hidden="true"
                        className="w-[18px] h-[18px] absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                      />
                      <input
                        type="tel"
                        required
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value)}
                        placeholder="56 0000 0000"
                        inputMode="tel"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest pl-11 pr-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </div>
                  </label>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      Modalidad
                    </span>
                    <select
                      value={visitMode}
                      onChange={(e) => setVisitMode(e.target.value as 'presencial' | 'linea')}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    >
                      <option value="presencial">Consulta presencial en consultorio</option>
                      <option value="linea">Orientación médica en línea</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface">
                      Horario preferido (Lun–Vie)
                    </span>
                    <select
                      value={visitSlot}
                      onChange={(e) => setVisitSlot(e.target.value as 'manana' | 'mediodia')}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    >
                      <option value="manana">Primera hora (8:00 a 11:00 h)</option>
                      <option value="mediodia">Mediodía (11:00 a 14:00 h)</option>
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface">
                    Motivo breve de consulta (opcional)
                  </span>
                  <input
                    type="text"
                    value={visitReason}
                    onChange={(e) => setVisitReason(e.target.value)}
                    placeholder="Ej. Chequeo anual, control de presión o valoración general"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container border border-light-error/30 px-4 py-3 font-body text-body-md text-light-on-error-container"
                  >
                    {formError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <button
                    type="submit"
                    disabled={submittingBooking}
                    className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
                  >
                    {submittingBooking ? 'Enviando solicitud...' : 'Solicitar horario de cita'}
                  </button>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Confirmación sin costo por WhatsApp
                  </span>
                </div>

                {confirmation && (
                  <div
                    role="status"
                    className="rounded-md bg-wash-mint border border-light-outline-variant p-4 flex items-start gap-3"
                  >
                    <CheckCircle2
                      className="w-5 h-5 text-light-primary shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <div className="flex flex-col gap-2">
                      <span className="font-label text-label-lg text-light-on-surface">
                        Solicitud recibida
                      </span>
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        Gracias, {confirmation.name}. Recibimos tu solicitud para{' '}
                        {confirmation.modeLabel.toLowerCase()} en horario de{' '}
                        {confirmation.slotLabel.toLowerCase()}. Te confirmaremos al{' '}
                        {confirmation.phone}.
                      </p>
                      <div>
                        <a
                          href={`${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(
                            `Hola Dr. Luis Bertín, soy ${confirmation.name} (${confirmation.phone}). Solicito ${confirmation.modeLabel.toLowerCase()} en horario de ${confirmation.slotLabel.toLowerCase()}${
                              confirmation.reason ? `. Motivo: ${confirmation.reason}` : '.'
                            }`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-label text-label-md text-light-primary hover:underline"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Enviar resumen por WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </form>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};
