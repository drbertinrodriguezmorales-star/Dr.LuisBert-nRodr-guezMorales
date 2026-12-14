import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import {
  ArticleBlock,
  AudienceType,
  CLINICAL_ARTICLES,
  CLINIC_INFO,
  ClinicalTopic,
  MedicalArticle,
  PATIENT_ARTICLES,
  PatientTopic,
} from '../data/medicalData';
import { db, handleFirestoreError, OperationType } from './firebase';

export type ArticleStatus = 'published' | 'draft';
export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface StoredArticle extends MedicalArticle {
  bodyText: string;
  featured: boolean;
  status: ArticleStatus;
  source: 'firestore' | 'default';
  authorUid?: string;
  authorName?: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface ArticleFormValues {
  title: string;
  audience: AudienceType;
  topic: PatientTopic | ClinicalTopic;
  readTime: string;
  summary: string;
  featuredSummary: string;
  image: string;
  imageAlt: string;
  keywords: string;
  bodyText: string;
  featured: boolean;
  status: ArticleStatus;
}

export interface StoredAppointment {
  id: string;
  patientName: string;
  patientPhone: string;
  visitMode: 'presencial' | 'linea';
  visitSlot: 'manana' | 'mediodia';
  visitReason: string;
  status: AppointmentStatus;
  createdAtMs: number;
  updatedAtMs: number;
}

export const PATIENT_TOPICS: {
  slug: PatientTopic;
  label: string;
  tagStyle: MedicalArticle['tagStyle'];
}[] = [
  { slug: 'prevencion', label: 'Prevención', tagStyle: 'mint' },
  { slug: 'cronicas', label: 'Crónicas', tagStyle: 'secondary' },
  { slug: 'alimentacion', label: 'Alimentación', tagStyle: 'cream' },
  { slug: 'infantil', label: 'Salud infantil', tagStyle: 'mint' },
  { slug: 'descanso', label: 'Descanso', tagStyle: 'blush' },
];

export const CLINICAL_TOPICS: {
  slug: ClinicalTopic;
  label: string;
  tagStyle: MedicalArticle['tagStyle'];
}[] = [
  { slug: 'cardiologia', label: 'Cardiología', tagStyle: 'secondary' },
  { slug: 'geriatria', label: 'Geriatría', tagStyle: 'secondary' },
  { slug: 'infectologia', label: 'Infectología', tagStyle: 'secondary' },
  { slug: 'metabolismo', label: 'Metabolismo', tagStyle: 'mint' },
  { slug: 'comunicacion', label: 'Comunicación clínica', tagStyle: 'cream' },
];

// Blueprint validation constants (synchronized verbatim with firebase-blueprint.json & firestore.rules)
export const BLUEPRINT_LIMITS = {
  article: {
    titleMin: 4,
    titleMax: 220,
    topicLabelMin: 2,
    topicLabelMax: 60,
    readTimeMin: 2,
    readTimeMax: 24,
    summaryMin: 10,
    summaryMax: 450,
    featuredSummaryMax: 600,
    imageMax: 2000,
    imagePattern: /^(|https?:\/\/.+)$/,
    imageAltMax: 240,
    keywordsMax: 400,
    bodyTextMin: 20,
    bodyTextMax: 25000,
    authorNameMax: 120,
  },
  appointment: {
    patientNameMin: 2,
    patientNameMax: 120,
    patientPhoneMin: 8,
    patientPhoneMax: 30,
    visitReasonMax: 300,
  },
  settings: {
    hiddenDefaultIdsMax: 30,
  },
  idPattern: /^[a-zA-Z0-9_\-]+$/,
};

export const BUNDLED_ARTICLE_IDS = new Set([
  ...PATIENT_ARTICLES.map((a) => a.id),
  ...CLINICAL_ARTICLES.map((a) => a.id),
]);

export function getTopicMetadata(
  audience: AudienceType,
  topic: PatientTopic | ClinicalTopic
): { label: string; tagStyle: MedicalArticle['tagStyle'] } {
  const list = audience === 'pacientes' ? PATIENT_TOPICS : CLINICAL_TOPICS;
  const match = list.find((item) => item.slug === topic);
  if (match) {
    return { label: match.label, tagStyle: match.tagStyle };
  }
  return {
    label: audience === 'pacientes' ? 'Prevención' : 'Cardiología',
    tagStyle: audience === 'pacientes' ? 'mint' : 'secondary',
  };
}

export function blocksToBodyText(blocks: ArticleBlock[]): string {
  return blocks
    .map((block) => {
      if (block.type === 'heading') {
        return `## ${block.text}`;
      }
      if (block.type === 'bullet') {
        return block.lead ? `- **${block.lead}** ${block.text}` : `- ${block.text}`;
      }
      return block.text;
    })
    .join('\n\n');
}

export function bodyTextToBlocks(bodyText: string): ArticleBlock[] {
  const rawChunks = bodyText
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const blocks: ArticleBlock[] = [];

  for (const chunk of rawChunks) {
    const lines = chunk
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    for (const line of lines) {
      if (line.startsWith('## ')) {
        blocks.push({ type: 'heading', text: line.slice(3).trim() });
      } else if (line.startsWith('- ') || line.startsWith('• ')) {
        const bulletBody = line.slice(2).trim();
        const boldMatch = bulletBody.match(/^\*\*(.+?)\*\*\s*(.*)$/);
        if (boldMatch) {
          blocks.push({
            type: 'bullet',
            lead: boldMatch[1].trim(),
            text: boldMatch[2].trim(),
          });
        } else {
          blocks.push({ type: 'bullet', text: bulletBody });
        }
      } else {
        blocks.push({ type: 'paragraph', text: line });
      }
    }
  }

  return blocks;
}

export function defaultArticleToStored(
  article: MedicalArticle,
  indexInAudience: number
): StoredArticle {
  return {
    ...article,
    bodyText: blocksToBodyText(article.content),
    featured: indexInAudience === 0,
    status: 'published',
    source: 'default',
    authorName: CLINIC_INFO.doctorName,
    createdAtMs: 0,
    updatedAtMs: 0,
  };
}

export function getBundledStoredArticles(): StoredArticle[] {
  return [
    ...PATIENT_ARTICLES.map((a, idx) => defaultArticleToStored(a, idx)),
    ...CLINICAL_ARTICLES.map((a, idx) => defaultArticleToStored(a, idx)),
  ];
}

function timestampToMs(ts: unknown): number {
  if (ts instanceof Timestamp) {
    return ts.toMillis();
  }
  return 0;
}

function mapDocToStoredArticle(id: string, data: Record<string, unknown>): StoredArticle {
  const audience: AudienceType = data.audience === 'medicos' ? 'medicos' : 'pacientes';
  const topic = String(data.topic || (audience === 'pacientes' ? 'prevencion' : 'cardiologia')) as
    | PatientTopic
    | ClinicalTopic;
  const topicLabel = String(data.topicLabel || getTopicMetadata(audience, topic).label);
  const readTime = String(data.readTime || '5 min');
  const audienceBadge = audience === 'pacientes' ? 'Para pacientes' : 'Para médicos';
  const bodyText = String(data.bodyText || '');
  const image = String(data.image || '');

  return {
    id,
    audience,
    audienceBadge,
    topic,
    topicLabel,
    tagStyle: (data.tagStyle as MedicalArticle['tagStyle']) || 'mint',
    readTime,
    modalMeta: `${audienceBadge} · ${topicLabel} · ${readTime}`,
    title: String(data.title || ''),
    summary: String(data.summary || ''),
    featuredSummary: String(data.featuredSummary || '') || undefined,
    image: image || undefined,
    imageAlt: String(data.imageAlt || '') || undefined,
    keywords: String(data.keywords || ''),
    content: bodyTextToBlocks(bodyText),
    bodyText,
    featured: Boolean(data.featured),
    status: data.status === 'draft' ? 'draft' : 'published',
    source: 'firestore',
    authorUid: String(data.authorUid || ''),
    authorName: String(data.authorName || CLINIC_INFO.doctorName),
    createdAtMs: timestampToMs(data.createdAt),
    updatedAtMs: timestampToMs(data.updatedAt),
  };
}

export function mergePublicArticles(
  firestoreArticles: StoredArticle[],
  hiddenDefaultIds: string[]
): StoredArticle[] {
  const hiddenSet = new Set(hiddenDefaultIds);
  const firestoreById = new Map<string, StoredArticle>();

  for (const item of firestoreArticles) {
    firestoreById.set(item.id, item);
  }

  const publishedFirestore = firestoreArticles
    .filter((a) => a.status === 'published')
    .sort((a, b) => {
      if (a.featured !== b.featured) return a.featured ? -1 : 1;
      return (b.updatedAtMs || 0) - (a.updatedAtMs || 0);
    });

  const bundledDefaults = getBundledStoredArticles().filter(
    (item) => !firestoreById.has(item.id) && !hiddenSet.has(item.id)
  );

  // If a Firestore article in the same audience is marked featured, demote bundled featured flags for that audience
  const audiencesWithFirestoreFeatured = new Set(
    publishedFirestore.filter((a) => a.featured).map((a) => a.audience)
  );

  const normalizedBundled = bundledDefaults.map((item) =>
    audiencesWithFirestoreFeatured.has(item.audience) ? { ...item, featured: false } : item
  );

  return [...publishedFirestore, ...normalizedBundled];
}

export async function fetchPublishedBlogData(): Promise<{
  firestoreArticles: StoredArticle[];
  hiddenDefaultIds: string[];
}> {
  const articlesPath = 'articles';
  const settingsPath = 'siteSettings/blog';

  let firestoreArticles: StoredArticle[] = [];
  let hiddenDefaultIds: string[] = [];

  try {
    const q = query(
      collection(db, articlesPath),
      where('status', '==', 'published'),
      limit(60)
    );
    const snapshot = await getDocs(q);
    firestoreArticles = snapshot.docs.map((docSnap) =>
      mapDocToStoredArticle(docSnap.id, docSnap.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, articlesPath);
  }

  try {
    const settingsSnap = await getDoc(doc(db, 'siteSettings', 'blog'));
    if (settingsSnap.exists()) {
      const data = settingsSnap.data();
      if (Array.isArray(data.hiddenDefaultIds)) {
        hiddenDefaultIds = data.hiddenDefaultIds.filter(
          (id): id is string => typeof id === 'string'
        );
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, settingsPath);
  }

  return { firestoreArticles, hiddenDefaultIds };
}

export function subscribeAdminArticles(
  onUpdate: (articles: StoredArticle[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'articles';
  const q = query(collection(db, path), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((docSnap) =>
          mapDocToStoredArticle(docSnap.id, docSnap.data() as Record<string, unknown>)
        )
        .sort((a, b) => (b.updatedAtMs || 0) - (a.updatedAtMs || 0));
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeAdminSettings(
  onUpdate: (hiddenDefaultIds: string[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'siteSettings/blog';
  return onSnapshot(
    doc(db, 'siteSettings', 'blog'),
    (snap) => {
      if (snap.exists() && Array.isArray(snap.data().hiddenDefaultIds)) {
        onUpdate(
          snap.data().hiddenDefaultIds.filter((id: unknown): id is string => typeof id === 'string')
        );
      } else {
        onUpdate([]);
      }
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function subscribeAdminAppointments(
  onUpdate: (appointments: StoredAppointment[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'appointments';
  const q = query(collection(db, path), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StoredAppointment[] = snapshot.docs
        .map((docSnap): StoredAppointment => {
          const data = docSnap.data();
          const visitMode: 'presencial' | 'linea' =
            data.visitMode === 'linea' ? 'linea' : 'presencial';
          const visitSlot: 'manana' | 'mediodia' =
            data.visitSlot === 'mediodia' ? 'mediodia' : 'manana';
          return {
            id: docSnap.id,
            patientName: String(data.patientName || ''),
            patientPhone: String(data.patientPhone || ''),
            visitMode,
            visitSlot,
            visitReason: String(data.visitReason || ''),
            status: (data.status as AppointmentStatus) || 'pending',
            createdAtMs: timestampToMs(data.createdAt),
            updatedAtMs: timestampToMs(data.updatedAt),
          };
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onUpdate(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export function validateArticleForm(values: ArticleFormValues): string | null {
  const limits = BLUEPRINT_LIMITS.article;
  const title = values.title.trim();
  const readTime = values.readTime.trim();
  const summary = values.summary.trim();
  const featuredSummary = values.featuredSummary.trim();
  const image = values.image.trim();
  const imageAlt = values.imageAlt.trim();
  const keywords = values.keywords.trim();
  const bodyText = values.bodyText.trim();

  if (title.length < limits.titleMin || title.length > limits.titleMax) {
    return `El título debe tener entre ${limits.titleMin} y ${limits.titleMax} caracteres.`;
  }
  if (readTime.length < limits.readTimeMin || readTime.length > limits.readTimeMax) {
    return `El tiempo de lectura debe tener entre ${limits.readTimeMin} y ${limits.readTimeMax} caracteres (ej. "5 min").`;
  }
  if (summary.length < limits.summaryMin || summary.length > limits.summaryMax) {
    return `El resumen debe tener entre ${limits.summaryMin} y ${limits.summaryMax} caracteres.`;
  }
  if (featuredSummary.length > limits.featuredSummaryMax) {
    return `El resumen destacado no puede exceder ${limits.featuredSummaryMax} caracteres.`;
  }
  if (image.length > limits.imageMax || !limits.imagePattern.test(image)) {
    return 'La URL de la imagen debe comenzar con https:// o http:// (o dejarse vacía).';
  }
  if (imageAlt.length > limits.imageAltMax) {
    return `El texto alternativo de la imagen no puede exceder ${limits.imageAltMax} caracteres.`;
  }
  if (keywords.length > limits.keywordsMax) {
    return `Las palabras clave no pueden exceder ${limits.keywordsMax} caracteres.`;
  }
  if (bodyText.length < limits.bodyTextMin || bodyText.length > limits.bodyTextMax) {
    return `El contenido del artículo debe tener entre ${limits.bodyTextMin} y ${limits.bodyTextMax} caracteres.`;
  }

  return null;
}

function generateSafeDocId(prefix: string): string {
  const randomPart = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${randomPart}`;
}

export async function saveArticle(
  values: ArticleFormValues,
  options: {
    docId?: string;
    isExistingFirestoreDoc: boolean;
    user: User;
    hiddenDefaultIds: string[];
  }
): Promise<string> {
  const validationError = validateArticleForm(values);
  if (validationError) {
    throw new Error(validationError);
  }

  const topicMeta = getTopicMetadata(values.audience, values.topic);
  const articleId =
    options.docId && BLUEPRINT_LIMITS.idPattern.test(options.docId)
      ? options.docId
      : generateSafeDocId(values.audience === 'pacientes' ? 'pac' : 'med');

  const path = `articles/${articleId}`;
  const docRef = doc(db, 'articles', articleId);

  const sanitizedFields = {
    title: values.title.trim().slice(0, BLUEPRINT_LIMITS.article.titleMax),
    audience: values.audience,
    topic: values.topic,
    topicLabel: topicMeta.label.slice(0, BLUEPRINT_LIMITS.article.topicLabelMax),
    tagStyle: topicMeta.tagStyle,
    readTime: values.readTime.trim().slice(0, BLUEPRINT_LIMITS.article.readTimeMax),
    summary: values.summary.trim().slice(0, BLUEPRINT_LIMITS.article.summaryMax),
    featuredSummary: values.featuredSummary
      .trim()
      .slice(0, BLUEPRINT_LIMITS.article.featuredSummaryMax),
    image: values.image.trim().slice(0, BLUEPRINT_LIMITS.article.imageMax),
    imageAlt: values.imageAlt.trim().slice(0, BLUEPRINT_LIMITS.article.imageAltMax),
    keywords: values.keywords.trim().slice(0, BLUEPRINT_LIMITS.article.keywordsMax),
    bodyText: values.bodyText.trim().slice(0, BLUEPRINT_LIMITS.article.bodyTextMax),
    featured: Boolean(values.featured),
    status: values.status,
    authorName: CLINIC_INFO.doctorName.slice(0, BLUEPRINT_LIMITS.article.authorNameMax),
    updatedAt: serverTimestamp(),
  };

  if (options.isExistingFirestoreDoc) {
    try {
      await updateDoc(docRef, sanitizedFields);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  } else {
    try {
      await setDoc(docRef, {
        ...sanitizedFields,
        authorUid: options.user.uid,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  // If this article was previously hidden as a default ID, unhide it when publishing
  if (values.status === 'published' && options.hiddenDefaultIds.includes(articleId)) {
    const nextHidden = options.hiddenDefaultIds.filter((id) => id !== articleId);
    await saveHiddenDefaultIds(nextHidden, options.user);
  }

  return articleId;
}

export async function saveHiddenDefaultIds(hiddenDefaultIds: string[], user: User): Promise<void> {
  const path = 'siteSettings/blog';
  const bounded = Array.from(new Set(hiddenDefaultIds))
    .filter((id) => typeof id === 'string' && id.length > 0 && id.length <= 64)
    .slice(0, BLUEPRINT_LIMITS.settings.hiddenDefaultIdsMax);

  try {
    await setDoc(doc(db, 'siteSettings', 'blog'), {
      hiddenDefaultIds: bounded,
      updatedBy: user.uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteOrHideArticle(
  articleId: string,
  options: {
    isFirestoreDoc: boolean;
    hiddenDefaultIds: string[];
    user: User;
  }
): Promise<void> {
  if (options.isFirestoreDoc) {
    const path = `articles/${articleId}`;
    try {
      await deleteDoc(doc(db, 'articles', articleId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  }

  if (BUNDLED_ARTICLE_IDS.has(articleId) && !options.hiddenDefaultIds.includes(articleId)) {
    await saveHiddenDefaultIds([...options.hiddenDefaultIds, articleId], options.user);
  }
}

export async function submitAppointmentRequest(input: {
  patientName: string;
  patientPhone: string;
  visitMode: 'presencial' | 'linea';
  visitSlot: 'manana' | 'mediodia';
  visitReason: string;
}): Promise<string> {
  const name = input.patientName.trim();
  const phone = input.patientPhone.trim();
  const reason = input.visitReason.trim();

  if (
    name.length < BLUEPRINT_LIMITS.appointment.patientNameMin ||
    name.length > BLUEPRINT_LIMITS.appointment.patientNameMax
  ) {
    throw new Error('Por favor ingresa un nombre válido (entre 2 y 120 caracteres).');
  }

  if (
    phone.length < BLUEPRINT_LIMITS.appointment.patientPhoneMin ||
    phone.length > BLUEPRINT_LIMITS.appointment.patientPhoneMax
  ) {
    throw new Error('Por favor ingresa un número de teléfono o WhatsApp válido.');
  }

  const appointmentId = generateSafeDocId('cita');
  const path = `appointments/${appointmentId}`;

  try {
    await setDoc(doc(db, 'appointments', appointmentId), {
      patientName: name.slice(0, BLUEPRINT_LIMITS.appointment.patientNameMax),
      patientPhone: phone.slice(0, BLUEPRINT_LIMITS.appointment.patientPhoneMax),
      visitMode: input.visitMode,
      visitSlot: input.visitSlot,
      visitReason: reason.slice(0, BLUEPRINT_LIMITS.appointment.visitReasonMax),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return appointmentId;
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus
): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await updateDoc(doc(db, 'appointments', appointmentId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAppointmentRequest(appointmentId: string): Promise<void> {
  const path = `appointments/${appointmentId}`;
  try {
    await deleteDoc(doc(db, 'appointments', appointmentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
