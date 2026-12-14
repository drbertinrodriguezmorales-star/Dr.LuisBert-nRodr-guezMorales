import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { AppRoute, CLINIC_INFO, MedicalArticle } from '../data/medicalData';

interface ArticleModalProps {
  article: MedicalArticle | null;
  currentRoute: AppRoute;
  onClose: () => void;
  onBookConsultation: () => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  article,
  currentRoute,
  onClose,
  onBookConsultation,
}) => {
  useEffect(() => {
    if (!article) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [article, onClose]);

  if (!article) return null;

  const isClinicalView = currentRoute === 'blog-medicos';
  const footerCredit = isClinicalView
    ? `${CLINIC_INFO.doctorName} · Medicina Familiar UNAM`
    : currentRoute === 'blog-pacientes'
      ? `${CLINIC_INFO.doctorName} · Tacámbaro, Mich.`
      : `Por ${CLINIC_INFO.doctorName} · Medicina Familiar`;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-light-scrim/50 flex items-center justify-center p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-article-title"
        className="w-full max-w-2xl bg-light-surface border border-light-outline-variant rounded-lg p-6 lg:p-8 flex flex-col gap-5 max-h-[85vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-4 border-b border-light-outline-variant pb-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md uppercase text-light-on-surface-variant">
              {article.modalMeta}
            </span>
            <h3
              id="modal-article-title"
              className="font-headline text-headline-md text-light-on-surface text-balance"
            >
              {article.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isClinicalView ? 'Cerrar nota clínica' : 'Cerrar artículo'}
            className="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-4 font-body text-body-lg text-light-on-surface-variant">
          {article.content.map((block, index) => {
            if (block.type === 'heading') {
              return (
                <p key={index} className="font-semibold text-light-on-surface pt-1">
                  {block.text}
                </p>
              );
            }

            if (block.type === 'bullet') {
              return (
                <p key={index} className="pl-1">
                  <span aria-hidden="true" className="mr-1.5 text-light-primary">
                    •
                  </span>
                  {block.lead && (
                    <strong className="font-semibold text-light-on-surface">
                      {block.lead}{' '}
                    </strong>
                  )}
                  <span>{block.text}</span>
                </p>
              );
            }

            return <p key={index}>{block.text}</p>;
          })}
        </div>

        <div className="pt-4 border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-4">
          <span className="font-label text-label-md text-light-on-surface-variant">
            {footerCredit}
          </span>

          {isClinicalView ? (
            <a
              href={`${CLINIC_INFO.whatsappBase}?text=${encodeURIComponent(
                `Hola Dr. Luis Bertín, le escribo como colega médico sobre la nota: "${article.title}".`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0"
            >
              Comentar con el autor
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookConsultation();
              }}
              className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-5 py-2.5 font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              Agendar consulta sobre este tema
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
