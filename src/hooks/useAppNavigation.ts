import { useCallback, useEffect, useState } from 'react';
import type { NavSection } from '../types';

const SECTIONS: NavSection[] = [
  'panel',
  'konular',
  'ogrenme',
  'testler',
  'denemeler',
  'hatadefteri',
  'program',
  'kullanici',
  'sosyal',
];

function sectionFromHash(): NavSection {
  if (typeof window === 'undefined') return 'panel';
  const value = window.location.hash.replace(/^#\/?/, '').split(/[?&/]/)[0] as NavSection;
  return SECTIONS.includes(value) ? value : 'panel';
}

export function useAppNavigation() {
  const [activeSection, setActiveSection] = useState<NavSection>(() => sectionFromHash());

  useEffect(() => {
    const syncFromAddress = () => setActiveSection(sectionFromHash());
    window.addEventListener('hashchange', syncFromAddress);
    window.addEventListener('popstate', syncFromAddress);
    syncFromAddress();
    return () => {
      window.removeEventListener('hashchange', syncFromAddress);
      window.removeEventListener('popstate', syncFromAddress);
    };
  }, []);

  const navigate = useCallback((section: NavSection) => {
    const nextHash = '#/' + section;
    if (window.location.hash !== nextHash) {
      const nextUrl = window.location.pathname + window.location.search + nextHash;
      window.history.pushState({ section }, '', nextUrl);
    }
    setActiveSection(section);
  }, []);

  return { activeSection, navigate };
}
