import React from 'react';
import { MainLayout } from '../components/layout/MainLayout';
import { OrganismDetailPage } from '../features/organisms/OrganismDetailPage';
import type { SupportedLanguage } from '../services/translationService';
import { Providers } from './providers';

function getOrganismRoute(): {
  slug: string;
  lang: SupportedLanguage;
} | null {
  const match = window.location.pathname.match(/^\/organism\/(.+)$/);
  if (!match) return null;

  const params = new URLSearchParams(window.location.search);
  const langParam = params.get('lang') as SupportedLanguage | null;
  const validLangs: SupportedLanguage[] = ['en', 'ml', 'ta', 'kn', 'hi'];
  const lang =
    langParam && validLangs.includes(langParam) ? langParam : 'en';

  return { slug: match[1], lang };
}

export const App: React.FC = () => {
  const organismRoute = getOrganismRoute();

  return (
    <Providers>
      {organismRoute ? (
        <OrganismDetailPage
          slug={organismRoute.slug}
          initialLang={organismRoute.lang}
        />
      ) : (
        <MainLayout />
      )}
    </Providers>
  );
};

export default App;
