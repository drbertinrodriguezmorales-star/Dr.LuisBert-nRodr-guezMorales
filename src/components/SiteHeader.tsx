import React from 'react';
import { AppRoute, CLINIC_INFO } from '../data/medicalData';

interface SiteHeaderProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({ currentRoute, onNavigate }) => {
  const isBlogPage = currentRoute === 'blog-pacientes' || currentRoute === 'blog-medicos';

  return (
    <header className="w-full max-w-[1200px] mx-auto px-page-margin py-5 flex flex-wrap items-center justify-between gap-4 border-b border-light-outline-variant">
      <button
        type="button"
        onClick={() => onNavigate('inicio', 'inicio')}
        className="flex flex-col text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm cursor-pointer"
      >
        <span className="font-headline text-headline-sm text-light-on-surface">
          {CLINIC_INFO.doctorName}
        </span>
        <span className="font-label text-label-md uppercase text-light-on-surface-variant">
          {CLINIC_INFO.specialtySubtitle}
        </span>
      </button>

      <nav aria-label="Navegación principal" className="flex flex-wrap items-center gap-6">
        <button
          type="button"
          onClick={() => onNavigate('inicio', 'perfil')}
          className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
        >
          Perfil
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inicio', 'atencion')}
          className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
        >
          Áreas de atención
        </button>

        <button
          type="button"
          onClick={() => {
            if (isBlogPage) {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              onNavigate('inicio', 'blog');
            }
          }}
          aria-current={isBlogPage ? 'page' : undefined}
          className={`font-label text-label-lg transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm ${
            isBlogPage
              ? 'text-light-on-surface underline underline-offset-4'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          Blog médico
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inicio', 'contacto')}
          className="font-label text-label-lg text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm"
        >
          Consultorio
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inicio', 'agendar')}
          className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-6 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Agendar cita
        </button>
      </nav>
    </header>
  );
};
