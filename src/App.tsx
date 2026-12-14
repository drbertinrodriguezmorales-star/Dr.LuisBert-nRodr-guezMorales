import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AppRoute, MedicalArticle } from './data/medicalData';
import { HomePage } from './pages/HomePage';
import { PatientsBlogPage } from './pages/PatientsBlogPage';
import { PhysiciansBlogPage } from './pages/PhysiciansBlogPage';
import { AdminPage } from './pages/AdminPage';
import { SiteFooter } from './components/SiteFooter';
import { ArticleModal } from './components/ArticleModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { auth } from './lib/firebase';
import {
  fetchPublishedBlogData,
  getBundledStoredArticles,
  mergePublicArticles,
  StoredArticle,
} from './lib/blogService';

function getInitialRoute(): AppRoute {
  const hash = window.location.hash;
  if (hash === '#/blog-pacientes') return 'blog-pacientes';
  if (hash === '#/blog-medicos') return 'blog-medicos';
  if (hash === '#/admin') return 'admin';
  return 'inicio';
}

function AppContent() {
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(getInitialRoute);
  const [activeArticle, setActiveArticle] = useState<MedicalArticle | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [publicArticles, setPublicArticles] = useState<StoredArticle[]>(() =>
    getBundledStoredArticles()
  );

  const loadPublicBlog = useCallback(async () => {
    try {
      const { firestoreArticles, hiddenDefaultIds } = await fetchPublishedBlogData();
      setPublicArticles(mergePublicArticles(firestoreArticles, hiddenDefaultIds));
    } catch {
      // Keep bundled articles visible if offline or temporarily unreachable
      setPublicArticles((prev) => (prev.length > 0 ? prev : getBundledStoredArticles()));
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    void loadPublicBlog();
  }, [loadPublicBlog]);

  useEffect(() => {
    if (currentRoute === 'blog-pacientes') {
      document.title = 'Blog para pacientes — Dr. Luis Bertín Rodríguez Morales';
    } else if (currentRoute === 'blog-medicos') {
      document.title = 'Blog para médicos — Dr. Luis Bertín Rodríguez Morales';
    } else if (currentRoute === 'admin') {
      document.title = 'Panel editorial — Dr. Luis Bertín Rodríguez Morales';
    } else {
      document.title = 'Dr. Luis Bertín Rodríguez Morales — Medicina Familiar';
    }
  }, [currentRoute]);

  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash === '#/blog-pacientes') {
        setCurrentRoute('blog-pacientes');
      } else if (hash === '#/blog-medicos') {
        setCurrentRoute('blog-medicos');
      } else if (hash === '#/admin') {
        setCurrentRoute('admin');
      } else if (
        hash === '' ||
        hash === '#/' ||
        hash.startsWith('#inicio') ||
        hash.startsWith('#perfil') ||
        hash.startsWith('#atencion') ||
        hash.startsWith('#blog') ||
        hash.startsWith('#contacto') ||
        hash.startsWith('#agendar')
      ) {
        setCurrentRoute('inicio');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleNavigate = useCallback((route: AppRoute, sectionId?: string) => {
    setActiveArticle(null);
    setCurrentRoute(route);

    if (route === 'blog-pacientes') {
      window.history.replaceState(null, '', '#/blog-pacientes');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (route === 'blog-medicos') {
      window.history.replaceState(null, '', '#/blog-medicos');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (route === 'admin') {
      window.history.replaceState(null, '', '#/admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    window.history.replaceState(null, '', sectionId ? `#${sectionId}` : '#inicio');

    if (sectionId) {
      requestAnimationFrame(() => {
        setTimeout(() => {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }, 40);
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface font-body antialiased">
      {currentRoute === 'inicio' && (
        <HomePage
          articles={publicArticles}
          onNavigate={handleNavigate}
          onOpenArticle={setActiveArticle}
        />
      )}

      {currentRoute === 'blog-pacientes' && (
        <PatientsBlogPage
          articles={publicArticles}
          onNavigate={handleNavigate}
          onOpenArticle={setActiveArticle}
        />
      )}

      {currentRoute === 'blog-medicos' && (
        <PhysiciansBlogPage
          articles={publicArticles}
          onNavigate={handleNavigate}
          onOpenArticle={setActiveArticle}
        />
      )}

      {currentRoute === 'admin' && (
        <AdminPage
          user={user}
          authReady={authReady}
          onNavigate={handleNavigate}
          onOpenPreview={setActiveArticle}
          onBlogDataChanged={loadPublicBlog}
        />
      )}

      <SiteFooter currentRoute={currentRoute} onNavigate={handleNavigate} />

      <ArticleModal
        article={activeArticle}
        currentRoute={currentRoute}
        onClose={() => setActiveArticle(null)}
        onBookConsultation={() => handleNavigate('inicio', 'agendar')}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
