import { HERO_HIGHLIGHTS } from '../data/siteData';

export function HeroSection() {
  return (
    <section
      id="home"
      className="hero-glow relative overflow-hidden border-b border-light-outline-variant/50 dark:border-dark-outline-variant/30"
    >
      <div className="max-w-5xl mx-auto px-page-margin py-section-lg flex flex-col items-center text-center gap-gutter-lg">
        <span
          role="status"
          className="inline-flex items-center gap-gutter-sm px-4 py-1.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant/50 text-light-primary dark:text-dark-primary"
        >
          <span className="font-label text-label-md tracking-wide">
            GOOIN INDIA PVT. LTD.
          </span>
        </span>

        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
          Building Technology. Creating Possibilities.
        </h1>

        <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
          GOOIN INDIA PVT. LTD. is an innovative technology brand focused on developing useful
          digital applications and user-friendly experiences—crafted with precision engineering
          and thoughtful design.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
          <a
            href="#product"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-gradient-to-r from-brand-berry to-brand-crimson text-on-brand font-label whitespace-nowrap shrink-0 transition-transform duration-150 ease-state-change hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="font-label text-label-lg">Explore Our Product</span>
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_forward
            </span>
          </a>

          <a
            href="#contact"
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-xl py-3.5 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface font-label whitespace-nowrap shrink-0 transition-colors duration-150 ease-state-change hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="font-label text-label-lg">Contact Us</span>
          </a>
        </div>

        {/* Brand Highlights Strip */}
        <div className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-3 gap-gutter-md pt-gutter-lg">
          {HERO_HIGHLIGHTS.map((item) => (
            <div
              key={item.label}
              className="p-gutter-md rounded-xl bg-light-surface-container-lowest/80 dark:bg-dark-surface-container-low/80 border border-light-outline-variant/50 dark:border-dark-outline-variant/40 flex items-center justify-center gap-gutter-sm"
            >
              <span
                className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-lg"
                aria-hidden="true"
              >
                {item.icon}
              </span>
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
