import React, { useMemo, useState } from 'react';
import { ArrowRight, MessageCircle, Search, Stethoscope } from 'lucide-react';
import {
  AppRoute,
  CLINIC_INFO,
  MedicalArticle,
  PatientTopic,
} from '../data/medicalData';
import { SiteHeader } from '../components/SiteHeader';
import { ResilientImage } from '../components/ResilientImage';
import { StoredArticle } from '../lib/blogService';

interface PatientsBlogPageProps {
  articles: StoredArticle[];
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenArticle: (article: MedicalArticle) => void;
}

type TopicFilter = 'todos' | PatientTopic;

export const PatientsBlogPage: React.FC<PatientsBlogPageProps> = ({
  articles,
  onNavigate,
  onOpenArticle,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<TopicFilter>('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const patientArticles = useMemo(
    () => articles.filter((a) => a.audience === 'pacientes'),
    [articles]
  );

  const featuredArticle =
    patientArticles.find((a) => a.featured) || patientArticles[0] || null;

  const topicTabs: { key: TopicFilter; label: string }[] = [
    { key: 'todos', label: `Todos (${patientArticles.length})` },
    { key: 'prevencion', label: 'Prevención' },
    { key: 'cronicas', label: 'Crónicas' },
    { key: 'alimentacion', label: 'Alimentación' },
    { key: 'infantil', label: 'Salud infantil' },
    { key: 'descanso', label: 'Descanso' },
  ];

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return patientArticles.filter((article) => {
      const matchesTopic = selectedTopic === 'todos' || article.topic === selectedTopic;
      const haystack = `${article.keywords} ${article.title} ${article.summary} ${article.topicLabel}`.toLowerCase();
      const matchesSearch = !query || haystack.includes(query);
      return matchesTopic && matchesSearch;
    });
  }, [patientArticles, selectedTopic, searchQuery]);

  const getTagClasses = (article: MedicalArticle) => {
    switch (article.tagStyle) {
      case 'cream':
        return 'bg-wash-cream text-light-on-surface border border-light-outline-variant';
      case 'blush':
        return 'bg-wash-blush text-light-on-surface';
      case 'secondary':
        return 'bg-light-secondary-container text-light-on-secondary-container';
      default:
        return 'bg-wash-mint text-light-on-surface';
    }
  };

  const resetFilters = () => {
    setSelectedTopic('todos');
    setSearchQuery('');
  };

  return (
    <>
      {/* Top Pastel Wash Layer + Navigation + Page Header */}
      <div className="relative bg-gradient-to-b from-wash-cream via-wash-blush/50 to-light-surface border-b border-light-outline-variant">
        <SiteHeader currentRoute="blog-pacientes" onNavigate={onNavigate} />

        {/* Editorial Blog Header */}
        <section id="blog-pacientes" className="w-full max-w-[1200px] mx-auto px-page-margin py-12 lg:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 flex flex-col gap-4">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                Divulgación en salud · Para pacientes y familias
              </span>
              <h1 className="font-display text-display-lg-mobile lg:text-display-lg text-light-on-surface text-balance">
                Guías claras para cuidar tu salud en casa
              </h1>
              <p className="font-body text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                Artículos escritos con lenguaje sencillo sobre prevención, control de enfermedades
                crónicas, alimentación y cuidado familiar, revisados por el {CLINIC_INFO.doctorName}.
              </p>
            </div>

            <div className="lg:col-span-4 flex lg:justify-end">
              <button
                type="button"
                onClick={() => onNavigate('blog-medicos')}
                className="inline-flex items-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-5 py-2.5 font-label text-label-md text-light-on-surface hover:bg-wash-mint transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <Stethoscope className="w-4 h-4 text-light-primary" aria-hidden="true" />
                <span>¿Eres médico? Ver notas clínicas</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Main Content */}
      <main className="flex-1">
        {/* Featured Patient Article */}
        {featuredArticle && (
          <section
            aria-label="Artículo destacado para pacientes"
            className="w-full max-w-[1200px] mx-auto px-page-margin py-12 border-b border-light-outline-variant"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-6">
                <div className="overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container-low">
                  {featuredArticle.image ? (
                    <ResilientImage
                      src={featuredArticle.image}
                      alt={featuredArticle.imageAlt || featuredArticle.title}
                      fallbackLabel={featuredArticle.title}
                      className="w-full aspect-[4/3] object-cover"
                    />
                  ) : (
                    <div className="w-full aspect-[4/3] bg-gradient-to-br from-wash-cream via-wash-mint/60 to-wash-blush/50 flex items-center justify-center p-8 text-center">
                      <span className="font-headline text-headline-md text-light-on-surface text-balance">
                        {featuredArticle.title}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-6 flex flex-col items-start gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center rounded-full bg-wash-mint px-3 py-1 font-label text-label-md text-light-on-surface">
                    Artículo destacado · {featuredArticle.topicLabel}
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                    {featuredArticle.readTime} de lectura
                  </span>
                </div>

                <h2 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-light-on-surface text-balance">
                  {featuredArticle.title}
                </h2>

                <p className="font-body text-body-lg text-light-on-surface-variant text-pretty">
                  {featuredArticle.featuredSummary || featuredArticle.summary}
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenArticle(featuredArticle)}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Leer artículo completo</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Filter Rail & Search */}
        <section
          aria-label="Explorar artículos de salud"
          className="w-full max-w-[1200px] mx-auto px-page-margin py-10"
        >
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-8 border-b border-light-outline-variant">
            {/* Category Filter Chips */}
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filtrar por tema de salud"
            >
              {topicTabs.map((tab) => {
                const active = selectedTopic === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedTopic(tab.key)}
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

            {/* Search Input */}
            <div className="w-full lg:w-72">
              <label className="flex flex-col gap-1">
                <span className="sr-only">Buscar artículos de salud</span>
                <div className="relative flex items-center">
                  <Search
                    aria-hidden="true"
                    className="w-[18px] h-[18px] absolute left-3.5 text-light-on-surface-variant pointer-events-none"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar tema o síntoma..."
                    className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-11 pr-4 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </label>
            </div>
          </div>

          {/* Articles Grid */}
          {filteredArticles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-8 items-stretch">
              {filteredArticles.map((article) => {
                const hasImage = Boolean(article.image);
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
                                {article.topicLabel}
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
                            onClick={() => onOpenArticle(article)}
                            className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm cursor-pointer"
                          >
                            <span>Leer artículo</span>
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
                              {article.topicLabel}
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
                            onClick={() => onOpenArticle(article)}
                            className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm cursor-pointer"
                          >
                            <span>Leer artículo</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-8 rounded-lg bg-wash-cream border border-light-outline-variant p-10 text-center flex flex-col items-center gap-3">
              <h3 className="font-headline text-headline-md text-light-on-surface">
                No encontramos artículos con ese término
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
                Prueba con otra palabra clave o vuelve a mostrar todos los temas de salud para
                pacientes.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-2 inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change cursor-pointer"
              >
                Ver todos los artículos
              </button>
            </div>
          )}
        </section>

        {/* Consultation Callout Band */}
        <section
          aria-label="Agenda de consulta"
          className="w-full max-w-[1200px] mx-auto px-page-margin py-12"
        >
          <div className="rounded-lg bg-wash-mint border border-light-outline-variant p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col gap-2 max-w-xl">
              <span className="font-label text-label-md uppercase text-light-on-surface-variant">
                {CLINIC_INFO.address} · Tacámbaro, Michoacán
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                ¿Tienes dudas sobre alguno de estos temas?
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Agenda una consulta de Medicina Familiar de lunes a viernes de 8:00 a 14:00 h
                (previa cita) o escríbenos por WhatsApp.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('inicio', 'agendar')}
                className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container whitespace-nowrap shrink-0 cursor-pointer"
              >
                Agendar cita en línea
              </button>

              <a
                href={`${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(
                  'Hola Dr. Luis Bertín, leí un artículo de su blog y quisiera agendar una consulta.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-5 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-[18px] h-[18px] text-light-primary" aria-hidden="true" />
                <span className="tabular-nums">WhatsApp: {CLINIC_INFO.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};
