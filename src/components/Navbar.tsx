import { useState, useEffect } from 'react';
import { BRAND_ASSETS, NAV_LINKS } from '../data/siteData';
import { ResilientImage } from './ResilientImage';

interface NavbarProps {
  isDark: boolean;
  onToggleTheme: () => void;
  activeSection: string;
}

export function Navbar({ isDark, onToggleTheme, activeSection }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-50 bg-light-surface/85 dark:bg-dark-surface/85 backdrop-blur-md border-b border-light-outline-variant/60 dark:border-dark-outline-variant/40">
      <div className="max-w-7xl mx-auto px-page-margin py-gutter-md flex items-center justify-between gap-gutter-lg">
        {/* Brand Lockup */}
        <a
          href="#home"
          className="flex items-center gap-gutter-sm shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary rounded-md"
        >
          <ResilientImage
            src={BRAND_ASSETS.logoLight}
            alt="GOOIN INDIA PVT. LTD. Logo"
            fallbackIcon="apartment"
            className="block dark:hidden w-10 h-10 rounded-sm object-contain shrink-0"
          />
          <ResilientImage
            src={BRAND_ASSETS.logoDark}
            alt="GOOIN INDIA PVT. LTD. Logo"
            fallbackIcon="apartment"
            className="hidden dark:block w-10 h-10 rounded-sm object-contain shrink-0"
          />
          <div className="flex flex-col">
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface tracking-tight leading-none whitespace-nowrap">
              GOOIN INDIA
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-none mt-1 whitespace-nowrap">
              PVT. LTD.
            </span>
          </div>
        </a>

        {/* Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-gutter-xl">
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isActive
                    ? 'text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary'
                }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-pressed={isDark}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface transition-colors duration-150 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {isDark ? 'light_mode' : 'dark_mode'}
            </span>
          </button>

          <a
            href="#download"
            className="hidden sm:inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-2.5 rounded-full bg-gradient-to-r from-brand-berry to-brand-crimson text-on-brand font-label whitespace-nowrap shrink-0 transition-transform duration-150 ease-state-change hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="font-label text-label-md">Get FAZA Player</span>
          </a>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant/70 dark:border-dark-outline-variant/60 text-light-on-surface dark:text-dark-on-surface transition-colors duration-150 hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile Navigation"
          className="md:hidden border-t border-light-outline-variant/50 dark:border-dark-outline-variant/40 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-lowest/95 backdrop-blur-md px-page-margin py-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-md">
            {NAV_LINKS.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`font-label text-label-lg py-gutter-xs transition-colors ${
                    isActive
                      ? 'text-light-primary dark:text-dark-primary'
                      : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary'
                  }`}
                >
                  {link.label}
                </a>
              );
            })}
            <a
              href="#download"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded-full bg-gradient-to-r from-brand-berry to-brand-crimson text-on-brand font-label mt-gutter-sm"
            >
              <span className="font-label text-label-lg">Download FAZA Player</span>
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
