import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Wordmark from '@/components/brand/Wordmark'
import { useProgressStore } from '@/lib/progress'

const LINKS = [
  { label: 'Why',          to: '/why'      },
  { label: 'How it works', to: '/how'      },
  { label: 'Concepts',     to: '/concepts' },
  { label: 'About',        to: '/about'    },
]

export default function SiteNav() {
  const navigate = useNavigate()
  const { progress } = useProgressStore()
  const [mobileOpen, setMobileOpen] = useState(false)

  const isReturning = Object.values(progress).some(cp => cp.stagesCompleted.length > 0)

  function handleCTA() {
    navigate(isReturning ? '/study' : '/concept/projectile-motion')
    setMobileOpen(false)
  }

  return (
    <header
      className="sticky top-0 z-50 flex-shrink-0"
      style={{
        background: '#1B2845',
        borderBottom: '1px solid rgba(245,239,224,0.12)',
      }}
    >
      <div className="max-w-5xl mx-auto px-6 h-16 flex items-center gap-8">
        {/* Wordmark — cream on cover-blue */}
        <Link to="/" className="flex-shrink-0">
          <Wordmark size="medium" breathe variant="nav" />
        </Link>

        {/* Desktop nav links — serif, small, cream */}
        <nav className="hidden md:flex items-center gap-7 flex-1" aria-label="Site navigation">
          {LINKS.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `font-serif text-[13px] font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-cover-ink underline underline-offset-4 decoration-cover-ink/30'
                    : 'text-cover-ink/60 hover:text-cover-ink/90'
                }`
              }
              style={{ fontFamily: 'Newsreader, Georgia, serif' }}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop CTA — ink-stamp button */}
        <button
          onClick={handleCTA}
          className="hidden md:block flex-shrink-0 transition-all"
          style={{
            background: '#F5EFE0',
            color: '#1B2845',
            fontFamily: 'Newsreader, Georgia, serif',
            fontSize: '13px',
            fontWeight: 500,
            letterSpacing: '0.01em',
            padding: '9px 22px',
            border: '1.5px solid rgba(245,239,224,0.9)',
            borderRadius: '3px',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.background = '#EBE3D0'
            ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(1px)'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.background = '#F5EFE0'
            ;(e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'
          }}
        >
          {isReturning ? 'Resume →' : 'Start studying →'}
        </button>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMobileOpen(v => !v)}
          className="md:hidden ml-auto transition-opacity"
          style={{ color: '#F5EFE0', opacity: 0.7, fontSize: '18px', lineHeight: 1 }}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile dropdown — also cover-blue */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.25, 0.1, 0.25, 1] }}
            className="md:hidden overflow-hidden"
            style={{
              background: '#1B2845',
              borderTop: '1px solid rgba(245,239,224,0.10)',
            }}
          >
            <div className="px-6 py-5 flex flex-col gap-5">
              {LINKS.map(({ label, to }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `font-serif text-sm transition-colors ${
                      isActive
                        ? 'text-cover-ink'
                        : 'text-cover-ink/60 hover:text-cover-ink/90'
                    }`
                  }
                  style={{ fontFamily: 'Newsreader, Georgia, serif' }}
                >
                  {label}
                </NavLink>
              ))}
              <button
                onClick={handleCTA}
                className="mt-1 text-left transition-all"
                style={{
                  background: '#F5EFE0',
                  color: '#1B2845',
                  fontFamily: 'Newsreader, Georgia, serif',
                  fontSize: '13px',
                  fontWeight: 500,
                  padding: '9px 20px',
                  border: '1.5px solid rgba(245,239,224,0.9)',
                  borderRadius: '3px',
                  width: 'fit-content',
                }}
              >
                {isReturning ? 'Resume →' : 'Start studying →'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
