import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { PreviewLightbox } from './components/PreviewLightbox';
import { ProductSection } from './components/ProductSection';
import { APP_PREVIEWS, NAV_LINKS } from './data/siteData';

const THEME_STORAGE_KEY = 'gooin-theme';

function getInitialDarkState(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(getInitialDarkState);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Keep <html> class and native color-scheme synced with React theme state
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
  }, [isDark]);

  // Listen to OS theme preference changes when the user hasn't manually overridden it
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemChange = (event: MediaQueryListEvent) => {
      try {
        if (!window.localStorage.getItem(THEME_STORAGE_KEY)) {
          setIsDark(event.matches);
        }
      } catch {
        setIsDark(event.matches);
      }
    };

    mq.addEventListener('change', handleSystemChange);
    return () => mq.removeEventListener('change', handleSystemChange);
  }, []);

  // Track active section on scroll for navigation highlighting
  useEffect(() => {
    const sectionIds = NAV_LINKS.map((link) => link.id);
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleToggleTheme = () => {
    setIsDark((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
      } catch {
        // Ignore storage failures in restricted contexts
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      <Navbar
        isDark={isDark}
        onToggleTheme={handleToggleTheme}
        activeSection={activeSection}
      />

      <main className="flex-1">
        <HeroSection />
        <ProductSection onSelectPreview={setLightboxIndex} />
        <AboutSection />
        <ContactSection />
      </main>

      <Footer />

      <PreviewLightbox
        previews={APP_PREVIEWS}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}
