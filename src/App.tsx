import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/layout/Layout';
import { AthronSymbol } from './components/brand/AthronSymbol';

const Home = lazy(() => import('./pages/Home/Home'));
const About = lazy(() => import('./pages/About/About'));
const Intelligence = lazy(() => import('./pages/Intelligence/Intelligence'));
const Dialogue = lazy(() => import('./pages/Dialogue/Dialogue'));
const Web = lazy(() => import('./pages/Web/Web'));
const Evo = lazy(() => import('./pages/Evo/Evo'));
const Team = lazy(() => import('./pages/Team/Team'));
const Join = lazy(() => import('./pages/Join/Join'));
const Contact = lazy(() => import('./pages/Contact/Contact'));

function RouteFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center" role="status" aria-label="Loading page">
      <div className="animate-breathe"><AthronSymbol size={64} animated /></div>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Suspense fallback={<RouteFallback />}><Home /></Suspense>} />
          <Route path="/about" element={<Suspense fallback={<RouteFallback />}><About /></Suspense>} />
          <Route path="/intelligence" element={<Suspense fallback={<RouteFallback />}><Intelligence /></Suspense>} />
          <Route path="/philosophy" element={<Suspense fallback={<RouteFallback />}><Dialogue /></Suspense>} />
          <Route path="/web" element={<Suspense fallback={<RouteFallback />}><Web /></Suspense>} />
          <Route path="/evo" element={<Suspense fallback={<RouteFallback />}><Evo /></Suspense>} />
          <Route path="/team" element={<Suspense fallback={<RouteFallback />}><Team /></Suspense>} />
          <Route path="/join" element={<Suspense fallback={<RouteFallback />}><Join /></Suspense>} />
          <Route path="/contact" element={<Suspense fallback={<RouteFallback />}><Contact /></Suspense>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
