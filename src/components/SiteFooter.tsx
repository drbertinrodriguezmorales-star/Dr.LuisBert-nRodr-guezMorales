import React from 'react';
import { AppRoute, CLINIC_INFO } from '../data/medicalData';

interface SiteFooterProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ currentRoute, onNavigate }) => {
  const legalNotice =
    currentRoute === 'blog-medicos'
      ? 'Material de apoyo clínico para profesionales de la salud.'
      : 'Aviso informativo: los artículos del blog no sustituyen una valoración médica presencial.';

  return (
    <footer className="bg-light-surface-container-low border-t border-light-outline-variant">
      <div className="w-full max-w-[1200px] mx-auto px-page-margin py-10 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2 flex flex-col gap-2">
          <span className="font-headline text-headline-sm text-light-on-surface">
            {CLINIC_INFO.doctorName}
          </span>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-md">
            Médico especialista en medicina familiar (U.N.A.M.) con diplomado en atención geriátrica en primer nivel de atención. {CLINIC_INFO.address}, {CLINIC_INFO.locationShort}.
          </p>
          <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
            Céd. Prof. {CLINIC_INFO.cedProf} · Céd. Esp. {CLINIC_INFO.cedEsp}
          </span>
        </div>

        <div className="flex flex-col items-start gap-2">
          <span className="font-label text-label-md uppercase text-light-on-surface-variant">
            Secciones
          </span>
          <button
            type="button"
            onClick={() => onNavigate('inicio', 'perfil')}
            className="font-body text-body-md text-light-on-surface hover:underline cursor-pointer text-left"
          >
            Perfil profesional
          </button>

          {currentRoute === 'blog-pacientes' ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('inicio', 'atencion')}
                className="font-body text-body-md text-light-on-surface hover:underline cursor-pointer text-left"
              >
                Áreas de atención
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="font-body text-body-md text-light-on-surface hover:underline cursor-pointer text-left"
              >
                Blog para pacientes
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigate('blog-pacientes')}
                className="font-body text-body-md text-light-on-surface hover:underline cursor-pointer text-left"
              >
                Blog para pacientes
              </button>
              <button
                type="button"
                onClick={() => {
                  if (currentRoute === 'blog-medicos') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    onNavigate('blog-medicos');
                  }
                }}
                className="font-body text-body-md text-light-on-surface hover:underline cursor-pointer text-left"
              >
                Blog para médicos
              </button>
            </>
          )}

          <button
            type="button"
            onClick={() => onNavigate('inicio', 'agendar')}
            className="font-body text-body-md text-light-on-surface hover:underline cursor-pointer text-left"
          >
            Agendar cita
          </button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md uppercase text-light-on-surface-variant">
            Contacto directo
          </span>
          <a
            href={CLINIC_INFO.phoneHref}
            className="font-body text-body-md text-light-on-surface hover:underline tabular-nums"
          >
            Tel. {CLINIC_INFO.phoneDisplay}
          </a>
          <a
            href={CLINIC_INFO.whatsappBase}
            target="_blank"
            rel="noopener noreferrer"
            className="font-body text-body-md text-light-on-surface hover:underline"
          >
            WhatsApp del consultorio
          </a>
          <span className="font-body text-body-md text-light-on-surface-variant">
            {CLINIC_INFO.scheduleShort}
          </span>
        </div>
      </div>

      <div className="border-t border-light-outline-variant">
        <div className="w-full max-w-[1200px] mx-auto px-page-margin py-4 flex flex-wrap items-center justify-between gap-2">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {legalNotice}
          </span>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="font-label text-label-md text-light-on-surface-variant hover:text-light-on-surface hover:underline transition-colors duration-state-change ease-state-change cursor-pointer"
            >
              Panel editorial
            </button>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              © 2026 {CLINIC_INFO.doctorName}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
