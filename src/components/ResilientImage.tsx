import { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  fallbackClassName?: string;
  ariaHidden?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'image',
  fallbackLabel,
  fallbackClassName = '',
  ariaHidden = false,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role={ariaHidden ? undefined : 'img'}
        aria-label={ariaHidden ? undefined : alt}
        aria-hidden={ariaHidden || undefined}
        className={`flex flex-col items-center justify-center gap-gutter-xs bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary ${fallbackClassName || className}`}
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="font-label text-label-sm text-center px-2">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      aria-hidden={ariaHidden || undefined}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
