import {
  APP_PREVIEWS,
  BRAND_ASSETS,
  DOWNLOAD_CHANNELS,
  PRODUCT_FEATURES,
} from '../data/siteData';
import { ResilientImage } from './ResilientImage';

interface ProductSectionProps {
  onSelectPreview: (index: number) => void;
}

export function ProductSection({ onSelectPreview }: ProductSectionProps) {
  return (
    <section
      id="product"
      className="border-b border-light-outline-variant/50 dark:border-dark-outline-variant/30 bg-light-surface-container-low/50 dark:bg-dark-surface-container-lowest/40"
    >
      <div className="max-w-7xl mx-auto px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
        {/* Product Header & Feature Highlights */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-gutter-md">
            <span className="font-label text-label-md text-light-primary dark:text-dark-primary uppercase tracking-wider">
              Official Application
            </span>
            <div className="flex items-center gap-gutter-md">
              <ResilientImage
                src={BRAND_ASSETS.fazaLogo}
                alt="FAZA Player Logo"
                fallbackIcon="play_circle"
                className="w-12 h-12 rounded-md object-contain bg-on-brand p-1 border border-light-outline-variant/50 dark:border-dark-outline-variant/40 shrink-0"
              />
              <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface dark:text-dark-on-surface">
                FAZA Player
              </h2>
            </div>
            <p className="font-headline text-headline-sm text-light-primary dark:text-dark-primary">
              &ldquo;Your Media. Your Experience.&rdquo;
            </p>
            <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
              FAZA Player is a modern media player application designed to deliver a smooth,
              powerful, and user-friendly video playback experience.
            </p>
          </div>

          {/* Feature Highlights Grid */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
            {PRODUCT_FEATURES.map((feature) => (
              <article
                key={feature.title}
                className="h-full p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/40 flex flex-col gap-gutter-sm"
              >
                <header className="flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-light-primary dark:text-dark-primary text-headline-sm"
                    aria-hidden="true"
                  >
                    {feature.icon}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {feature.title}
                  </h3>
                </header>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {feature.description}
                </p>
              </article>
            ))}
          </div>
        </div>

        {/* All 4 FAZA Player App Previews */}
        <div className="flex flex-col gap-gutter-md pt-gutter-sm">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-primary dark:text-dark-primary uppercase tracking-wider">
              App Previews
            </span>
            <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Inside FAZA Player
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {APP_PREVIEWS.map((preview, index) => (
              <figure
                key={preview.id}
                className="rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/40 p-gutter-sm flex flex-col gap-gutter-sm transition-transform duration-150 hover:-translate-y-0.5 hover:border-light-primary/60 dark:hover:border-dark-primary/60"
              >
                <button
                  type="button"
                  onClick={() => onSelectPreview(index)}
                  aria-label={`Inspect ${preview.caption} preview`}
                  className="group relative rounded-xl overflow-hidden bg-light-surface-container dark:bg-dark-surface-container-lowest border border-light-outline-variant/40 dark:border-dark-outline-variant/30 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary text-left"
                >
                  <ResilientImage
                    src={preview.src}
                    alt={preview.alt}
                    fallbackIcon="smartphone"
                    fallbackLabel={preview.caption}
                    className="w-full h-auto object-contain transition-transform duration-150 group-hover:scale-[1.015]"
                    fallbackClassName="aspect-[9/16] w-full"
                  />
                </button>
                <figcaption className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-center pb-gutter-xs">
                  {preview.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        {/* Download FAZA Player */}
        <div
          id="download"
          className="pt-gutter-xl border-t border-light-outline-variant/50 dark:border-dark-outline-variant/30 flex flex-col gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-xs max-w-prose">
            <span className="font-label text-label-md text-light-primary dark:text-dark-primary uppercase tracking-wider">
              Get Started
            </span>
            <h3 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Download FAZA Player
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Choose your preferred platform to download the official Android release of FAZA
              Player.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {DOWNLOAD_CHANNELS.map((channel) =>
              channel.comingSoon ? (
                <article
                  key={channel.id}
                  className="h-full p-gutter-lg rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant/30 flex flex-col justify-between gap-gutter-lg"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <header className="flex flex-col items-start gap-gutter-xs">
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-headline-sm shrink-0"
                          aria-hidden="true"
                        >
                          {channel.icon}
                        </span>
                        <h4 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                          {channel.name}
                        </h4>
                      </div>
                      <span
                        role="status"
                        className="inline-flex items-center px-3 py-1 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container"
                      >
                        <span className="font-label text-label-md">{channel.badge}</span>
                      </span>
                    </header>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {channel.description}
                    </p>
                  </div>
                  <footer>
                    <div
                      role="status"
                      aria-label={`${channel.name} ${channel.ctaLabel}`}
                      className="inline-flex items-center justify-center gap-gutter-sm w-full px-gutter-lg py-3 rounded-full bg-light-surface-container-high dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant/40 text-light-on-surface-variant dark:text-dark-on-surface-variant font-label"
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        schedule
                      </span>
                      <span className="font-label text-label-lg">{channel.ctaLabel}</span>
                    </div>
                  </footer>
                </article>
              ) : (
                <article
                  key={channel.id}
                  className="h-full p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-lg transition-transform duration-150 hover:-translate-y-0.5 hover:border-light-primary/60 dark:hover:border-dark-primary/60"
                >
                  <div className="flex flex-col gap-gutter-sm">
                    <header className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className="material-symbols-outlined text-light-primary dark:text-dark-primary text-headline-sm"
                          aria-hidden="true"
                        >
                          {channel.icon}
                        </span>
                        <h4 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                          {channel.name}
                        </h4>
                      </div>
                      <span className="font-label text-label-md text-light-primary dark:text-dark-primary whitespace-nowrap">
                        {channel.badge}
                      </span>
                    </header>
                    <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {channel.description}
                    </p>
                  </div>
                  <footer>
                    <a
                      href={channel.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-gutter-sm w-full px-gutter-lg py-3 rounded-full bg-gradient-to-r from-brand-berry to-brand-crimson text-on-brand font-label transition-transform duration-150 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                    >
                      <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                        download
                      </span>
                      <span className="font-label text-label-lg">{channel.ctaLabel}</span>
                    </a>
                  </footer>
                </article>
              )
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
