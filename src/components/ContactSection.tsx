import { useState } from 'react';
import { CONTACT_EMAIL, SOCIAL_CHANNELS, SocialChannel } from '../data/siteData';

function SocialIcon({ id }: { id: SocialChannel['id'] }) {
  if (id === 'facebook') {
    return (
      <svg
        className="w-6 h-6 text-light-primary dark:text-dark-primary shrink-0"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
      </svg>
    );
  }

  if (id === 'instagram') {
    return (
      <svg
        className="w-6 h-6 text-light-primary dark:text-dark-primary shrink-0"
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M7.75 2h8.5A5.75 5.75 0 0 1 22 7.75v8.5A5.75 5.75 0 0 1 16.25 22h-8.5A5.75 5.75 0 0 1 2 16.25v-8.5A5.75 5.75 0 0 1 7.75 2zm0 2A3.75 3.75 0 0 0 4 7.75v8.5A3.75 3.75 0 0 0 7.75 20h8.5A3.75 3.75 0 0 0 20 16.25v-8.5A3.75 3.75 0 0 0 16.25 4h-8.5zm8.75 1.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
      </svg>
    );
  }

  return (
    <svg
      className="w-6 h-6 text-light-primary dark:text-dark-primary shrink-0"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.12.03-1.99 1.27-5.62 3.72-.53.36-1.01.54-1.44.53-.47-.01-1.38-.27-2.06-.49-.83-.27-1.49-.42-1.43-.88.03-.24.37-.48 1.02-.73 3.99-1.74 6.65-2.89 7.99-3.44 3.81-1.58 4.6-1.85 5.12-1.86.11 0 .37.03.54.17.14.11.18.26.2.45-.01.07.01.18 0 .28z" />
    </svg>
  );
}

export function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-b border-light-outline-variant/50 dark:border-dark-outline-variant/30 bg-light-surface-container-low/40 dark:bg-dark-surface-container-lowest/30"
    >
      <div className="max-w-7xl mx-auto px-page-margin py-section-sm lg:py-section-lg flex flex-col gap-gutter-xl">
        <div className="flex flex-col gap-gutter-sm max-w-prose">
          <span className="font-label text-label-md text-light-primary dark:text-dark-primary uppercase tracking-wider">
            Community &amp; Support
          </span>
          <h2 className="font-display text-display-md-mobile md:text-display-md text-light-on-surface dark:text-dark-on-surface">
            Connect With Us
          </h2>
          <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Reach out directly for inquiries, partnerships, or join our growing FAZA Player
            community channels.
          </p>
        </div>

        {/* Direct Email Contact Bar */}
        <div className="p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/60 dark:border-dark-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md transition-transform duration-150 hover:-translate-y-0.5 hover:border-light-primary/60 dark:hover:border-dark-primary/60">
          <div className="flex items-center gap-gutter-md">
            <div className="w-12 h-12 rounded-full bg-light-secondary-container dark:bg-dark-secondary-container flex items-center justify-center shrink-0">
              <span
                className="material-symbols-outlined text-light-on-secondary-container dark:text-dark-on-secondary-container text-headline-sm"
                aria-hidden="true"
              >
                mail
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-md text-light-primary dark:text-dark-primary">
                Direct Email
              </span>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary transition-colors break-all"
              >
                {CONTACT_EMAIL}
              </a>
            </div>
          </div>

          <div className="flex items-center gap-gutter-md shrink-0">
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="inline-flex items-center gap-gutter-xs px-4 py-2 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/70 dark:border-dark-outline-variant/50 text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container-low transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {copied ? 'check' : 'content_copy'}
              </span>
              <span className="font-label text-label-md whitespace-nowrap">
                {copied ? 'Copied' : 'Copy'}
              </span>
            </button>

            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="inline-flex items-center gap-gutter-xs text-light-primary dark:text-dark-primary hover:opacity-85 transition-opacity whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-md"
            >
              <span className="font-label text-label-lg">Send Email</span>
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                arrow_outward
              </span>
            </a>
          </div>
        </div>

        {/* Social Channels Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
          {SOCIAL_CHANNELS.map((channel) => (
            <a
              key={channel.id}
              href={channel.href}
              target="_blank"
              rel="noopener noreferrer"
              className="h-full p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant/60 dark:border-dark-outline-variant/40 flex flex-col justify-between gap-gutter-md transition-transform duration-150 hover:-translate-y-0.5 hover:border-light-primary/60 dark:hover:border-dark-primary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              <header className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <SocialIcon id={channel.id} />
                  <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {channel.name}
                  </h3>
                </div>
                <span
                  className="material-symbols-outlined text-light-primary dark:text-dark-primary text-title-lg shrink-0"
                  aria-hidden="true"
                >
                  arrow_outward
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {channel.description}
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
