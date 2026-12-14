import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Backdrop } from './components/Page';
import { Navbar } from './components/Navbar';
import { AtlasPage } from './pages/AtlasPage';
import { MethodsPage, RoadmapPage } from './pages/OtherPages';

function ScrollToTop() {
  const { pathname } = useLocation();
  // Braces matter: newer browsers return a promise from scrollTo, which React would treat as a cleanup.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Backdrop />
      <div className="flex min-h-dvh flex-col">
        <Navbar />
        <main className="mx-auto w-full max-w-7xl flex-1 px-5 pt-8 pb-20 sm:px-8">
          <Routes>
            <Route path="/" element={<AtlasPage />} />
            <Route path="/methods" element={<MethodsPage />} />
            <Route path="/roadmap" element={<RoadmapPage />} />
            {/* Old links to the separate placeholder pages */}
            <Route path="/classifier" element={<Navigate to="/roadmap" replace />} />
            <Route path="/connectome" element={<Navigate to="/roadmap" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <footer className="mx-auto w-full max-w-7xl px-5 py-8 text-base sm:px-8">
          Made by WIC Team 2 for learning. This is not medical advice.
        </footer>
      </div>
    </HashRouter>
  );
}
