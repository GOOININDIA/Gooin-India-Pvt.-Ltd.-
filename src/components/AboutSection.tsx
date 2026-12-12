import { CORE_VALUES, OFFICIAL_LOCATION } from '../data/siteData';

export function AboutSection() {
  return (
    <section
      id="about"
      className="border-b border-light-outline-variant/50 dark:border-dark-outline-variant/30"
    >
      <div className="max-w-7xl mx-auto px-page-margin py-section-sm lg:py-section-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <div className="lg:col-span-5 flex flex-col gap-gutter-md">
          <span className="font-label text-label-md text-light-primary dark:text-dark-primary uppercase tracking-wider">
            About Our Company
          </span>
          <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface dark:text-dark-on-surface">
            Who We Are
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-prose text-pretty">
            GOOIN INDIA PVT. LTD. is a technology-focused company dedicated to creating innovative
            digital products and applications. Our mission is to make technology more accessible,
            useful, and enjoyable through thoughtful design and continuous innovation.
          </p>

          <div className="flex flex-col gap-gutter-sm pt-gutter-xs">
            <div className="p-gutter-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/40 flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-sm pb-gutter-xs border-b border-light-outline-variant/40 dark:border-dark-outline-variant/30">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Our Official Location 📍
                </span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container whitespace-nowrap">
                  <span className="font-label text-label-sm">Made in India 🇮🇳</span>
                </span>
              </div>

              <dl className="grid grid-cols-1 gap-gutter-xs pt-gutter-xs">
                {OFFICIAL_LOCATION.map((item) => (
                  <div key={item.label} className="flex items-baseline gap-gutter-xs">
                    <dt className="font-label text-label-md text-light-primary dark:text-dark-primary">
                      {item.label}
                    </dt>
                    <dd
                      className={`font-body text-body-sm text-light-on-surface dark:text-dark-on-surface ${
                        item.tabular ? 'tabular-nums' : ''
                      }`}
                    >
                      {item.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
          {CORE_VALUES.map((value) => (
            <article
              key={value.title}
              className="h-full p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/40 flex flex-col gap-gutter-sm"
            >
              <span
                className="material-symbols-outlined text-light-primary dark:text-dark-primary text-headline-md"
                aria-hidden="true"
              >
                {value.icon}
              </span>
              <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                {value.title}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {value.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
