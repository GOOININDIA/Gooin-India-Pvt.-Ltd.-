import {
  BRAND_ASSETS,
  CONTACT_EMAIL,
  FOOTER_QUICK_LINKS,
  OFFICIAL_LOCATION,
  SOCIAL_CHANNELS,
} from '../data/siteData';
import { ResilientImage } from './ResilientImage';

export function Footer() {
  const footerSocials = SOCIAL_CHANNELS.filter((c) => c.id !== 'telegram-group');

  return (
    <footer className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border-t border-light-outline-variant/50 dark:border-dark-outline-variant/30">
      <div className="max-w-7xl mx-auto px-page-margin py-section-sm flex flex-col gap-gutter-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
          {/* Brand Column */}
          <div className="md:col-span-5 flex flex-col gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <ResilientImage
                src={BRAND_ASSETS.logoLight}
                alt="GOOIN INDIA PVT. LTD."
                fallbackIcon="apartment"
                className="block dark:hidden w-10 h-10 rounded-sm object-contain shrink-0"
              />
              <ResilientImage
                src={BRAND_ASSETS.logoDark}
                alt="GOOIN INDIA PVT. LTD."
                fallbackIcon="apartment"
                className="hidden dark:block w-10 h-10 rounded-sm object-contain shrink-0"
              />
              <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
                GOOIN INDIA PVT. LTD.
              </span>
            </div>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              &ldquo;Building Technology. Creating Possibilities.&rdquo;
            </p>
            <div className="flex flex-col gap-gutter-xs pt-gutter-xs">
              <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                Our Official Location 📍
              </span>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {OFFICIAL_LOCATION.map((item, idx) => (
                  <span key={item.label}>
                    {item.label} {item.value}
                    {idx < OFFICIAL_LOCATION.length - 1 && <br />}
                  </span>
                ))}
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Quick Links
            </h3>
            <ul className="flex flex-col gap-gutter-xs">
              {FOOTER_QUICK_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Product */}
          <div className="md:col-span-2 flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Product
            </h3>
            <ul className="flex flex-col gap-gutter-xs">
              <li>
                <a
                  href="#product"
                  className="inline-flex items-center gap-gutter-xs font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
                >
                  <ResilientImage
                    src={BRAND_ASSETS.fazaLogo}
                    alt=""
                    ariaHidden
                    fallbackIcon="play_circle"
                    className="w-5 h-5 rounded-sm object-contain bg-on-brand p-0.5 shrink-0"
                  />
                  <span>FAZA Player</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Social Links */}
          <div className="md:col-span-2 flex flex-col gap-gutter-sm">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Social Links
            </h3>
            <ul className="flex flex-col gap-gutter-xs">
              {footerSocials.map((social) => (
                <li key={social.id}>
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
                  >
                    {social.shortName}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-gutter-lg border-t border-light-outline-variant/40 dark:border-dark-outline-variant/25 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-sm">
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            © 2026 GOOIN INDIA PVT. LTD. All Rights Reserved.
          </p>
          <div className="flex flex-wrap items-center gap-gutter-md">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Made in India 🇮🇳
            </span>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
