import { useEffect } from 'react';
import { AppPreviewItem } from '../data/siteData';
import { ResilientImage } from './ResilientImage';

interface PreviewLightboxProps {
  previews: AppPreviewItem[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export function PreviewLightbox({
  previews,
  activeIndex,
  onClose,
  onNavigate,
}: PreviewLightboxProps) {
  const isOpen = activeIndex !== null && activeIndex >= 0 && activeIndex < previews.length;

  useEffect(() => {
    if (!isOpen || activeIndex === null) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowRight') {
        onNavigate((activeIndex + 1) % previews.length);
      } else if (event.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + previews.length) % previews.length);
      }
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, activeIndex, onClose, onNavigate, previews.length]);

  if (!isOpen || activeIndex === null) return null;

  const current = previews[activeIndex];
  const prevIndex = (activeIndex - 1 + previews.length) % previews.length;
  const nextIndex = (activeIndex + 1) % previews.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`FAZA Player preview: ${current.caption}`}
      onClick={onClose}
      className="fixed inset-0 z-50 bg-dark-surface-container-lowest/85 backdrop-blur-md flex items-center justify-center p-gutter-md sm:p-gutter-xl"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/50 p-gutter-md flex flex-col gap-gutter-md"
      >
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex flex-col">
            <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              {current.caption}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Preview {activeIndex + 1} of {previews.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-low transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="rounded-xl overflow-hidden bg-light-surface-container dark:bg-dark-surface-container-lowest border border-light-outline-variant/40 dark:border-dark-outline-variant/30 flex items-center justify-center">
          <ResilientImage
            src={current.src}
            alt={current.alt}
            fallbackIcon="smartphone"
            fallbackLabel={current.caption}
            className="max-h-[70vh] w-auto object-contain"
            fallbackClassName="h-80 w-full"
          />
        </div>

        <div className="flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate(prevIndex)}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant/50 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span className="font-label text-label-md">Previous</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate(nextIndex)}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant/50 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="font-label text-label-md">Next</span>
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_forward
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
