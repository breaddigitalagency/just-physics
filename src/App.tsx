import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import SiteNav from './components/nav/SiteNav'
import Mark from './components/brand/Mark'

// Pages — marketing
import Landing from './pages/Landing'
import Why from './pages/Why'
import HowItWorks from './pages/HowItWorks'
import ConceptsPage from './pages/ConceptsPage'
import AboutPage from './pages/AboutPage'

// Pages — app
import Study from './pages/Study'
import ConceptPage from './pages/ConceptPage'

// Boot splash — paper-cream with ink Mark drawing itself
function LoadingSplash({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 1400)
    return () => clearTimeout(t)
  }, [onDone])

  return (
    <div
      className="fixed inset-0 flex items-center justify-center z-[60]"
      style={{ background: '#F5EFE0' }}
    >
      <Mark size="xl" animated color="#1A2438" />
    </div>
  )
}

// Routes — SiteNav lives outside AnimatePresence so it never transitions
function AppContent() {
  const location = useLocation()

  return (
    <>
      <SiteNav />
      {/* Page-turn transition: outgoing slides+curls left, incoming slides from right */}
      <div style={{ perspective: '1200px' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 40, rotateY: -2 }}
            animate={{
              opacity: 1,
              x: 0,
              rotateY: 0,
              transition: { duration: 0.45, ease: [0.25, 0.1, 0.25, 1] },
            }}
            exit={{
              opacity: 0,
              x: -40,
              rotateY: 4,
              transition: { duration: 0.3, ease: 'easeIn' },
            }}
            style={{ transformOrigin: 'left center' }}
          >
            <Routes location={location}>
              {/* Marketing */}
              <Route path="/"          element={<Landing />} />
              <Route path="/why"       element={<Why />} />
              <Route path="/how"       element={<HowItWorks />} />
              <Route path="/concepts"  element={<ConceptsPage />} />
              <Route path="/about"     element={<AboutPage />} />

              {/* App */}
              <Route path="/study"          element={<Study />} />
              <Route path="/concept/:id"    element={<ConceptPage />} />

              {/* Catch-all */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </div>
    </>
  )
}

export default function App() {
  const [booting, setBooting] = useState(() => !sessionStorage.getItem('jp_booted'))

  useEffect(() => {
    if (booting) sessionStorage.setItem('jp_booted', '1')
  }, [booting])

  return (
    <BrowserRouter>
      <AnimatePresence>
        {booting && (
          <motion.div key="splash" exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
            <LoadingSplash onDone={() => setBooting(false)} />
          </motion.div>
        )}
      </AnimatePresence>

      {!booting && <AppContent />}
    </BrowserRouter>
  )
}
