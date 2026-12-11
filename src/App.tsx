import React, { useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { trackPageView } from './lib/analytics';

// Route-level code splitting for faster initial LCP & Core Web Vitals
const Work = lazy(() => import('./pages/Work').then((m) => ({ default: m.Work })));
const Students = lazy(() => import('./pages/Students').then((m) => ({ default: m.Students })));
const Payouts = lazy(() => import('./pages/Payouts').then((m) => ({ default: m.Payouts })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const Organizer = lazy(() => import('./pages/Organizer').then((m) => ({ default: m.Organizer })));
const Blog = lazy(() => import('./pages/Blog').then((m) => ({ default: m.Blog })));
const BlogPostPage = lazy(() => import('./pages/BlogPostPage').then((m) => ({ default: m.BlogPostPage })));
const LegalPage = lazy(() => import('./pages/LegalPage').then((m) => ({ default: m.LegalPage })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));

const ScrollToTop = () => {
  const { pathname, search } = useLocation();
  const isFirstRender = React.useRef(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    trackPageView(`${pathname}${search}`);
  }, [pathname, search]);

  return null;
};

const LegacyZineSlugRedirect = () => {
  const { slug } = useParams<{ slug: string }>();
  return <Navigate to={slug ? `/blog/${slug}` : '/blog'} replace />;
};

const PageLoader = () => (
  <div className="min-h-[60vh] bg-[#08080C] flex items-center justify-center text-xs uppercase tracking-widest text-zinc-400">
    Loading...
  </div>
);

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Layout>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/work" element={<Work />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPostPage />} />
            <Route path="/students" element={<Students />} />
            <Route path="/payouts" element={<Payouts />} />
            <Route path="/brands" element={<Work />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/organizer" element={<Organizer />} />

            {/* Indexable Legal & Compliance Routes */}
            <Route path="/privacy" element={<LegalPage section="privacy" />} />
            <Route path="/terms" element={<LegalPage section="terms" />} />
            <Route path="/ambassador-code" element={<LegalPage section="ambassador-code" />} />

            {/* Client-side fallback redirects for legacy /zine paths (backed by 301s in vercel.json) */}
            <Route path="/zine" element={<Navigate to="/blog" replace />} />
            <Route path="/zine/:slug" element={<LegacyZineSlugRedirect />} />

            {/* Proper 404 route (prevents Soft-404 indexing penalty) */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </Router>
  );
}
