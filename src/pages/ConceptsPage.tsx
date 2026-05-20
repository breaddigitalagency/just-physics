import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import Constellation from '@/components/home/Constellation'
import type { Concept, ModuleId } from '@/lib/types'
import projectileMotion from '@/concepts/projectile-motion'
import photoelectricEffect from '@/concepts/photoelectric-effect'

const ALL_CONCEPTS: Concept[] = [projectileMotion, photoelectricEffect]

const MODULE_FILTERS: { label: string; value: ModuleId | 'all' }[] = [
  { label: 'All',      value: 'all'       },
  { label: 'Module 5', value: 'mechanics' },
  { label: 'Module 6', value: 'em'        },
  { label: 'Module 7', value: 'light'     },
  { label: 'Module 8', value: 'atom'      },
]

const SKELETON_TITLES: Record<string, string> = {
  'circular-motion':          'Circular Motion',
  'centripetal-force':        'Centripetal Force',
  'gravitational-fields':     'Gravitational Fields',
  'orbital-motion':           'Orbital Motion',
  'electric-fields':          'Electric Fields',
  'magnetic-fields':          'Magnetic Fields',
  'motor-effect':             'Motor Effect',
  'electromagnetic-induction':'Electromagnetic Induction',
  'ac-generators':            'AC Generators',
  'wave-model-of-light':      'Wave Model of Light',
  'special-relativity':       'Special Relativity',
  'black-body-radiation':     'Black-Body Radiation',
  'atomic-spectra':           'Atomic Spectra',
  'bohr-model':               'Bohr Model',
  'quantum-mechanics':        'Quantum Mechanics',
  'nuclear-physics':          'Nuclear Physics',
  'standard-model':           'Standard Model',
}

export default function ConceptsPage() {
  const navigate = useNavigate()

  const [search, setSearch]           = useState('')
  const [moduleFilter, setModuleFilter] = useState<ModuleId | 'all'>('all')
  const [comingSoon, setComingSoon]   = useState<string | null>(null)

  useEffect(() => { document.title = 'Concepts — Just Physics' }, [])

  useEffect(() => {
    if (!comingSoon) return
    const t = setTimeout(() => setComingSoon(null), 2500)
    return () => clearTimeout(t)
  }, [comingSoon])

  function handleNavigate(id: string) { navigate(`/concept/${id}`) }
  function handleNotBuilt(id: string) {
    setComingSoon(SKELETON_TITLES[id] ?? id.replace(/-/g, ' '))
  }

  return (
    <div style={{ color: '#1A2438', display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 64px)' }}>
      {/* Header */}
      <div className="max-w-5xl mx-auto w-full px-6 pt-10 pb-6 flex-shrink-0">
        <h1
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            color: '#1A2438',
            fontSize: 'clamp(1.8rem, 4vw, 2.4rem)',
            fontWeight: 600,
            letterSpacing: '-0.02em',
            marginBottom: '4px',
          }}
        >
          Concepts.
        </h1>
        <p
          style={{
            fontFamily: 'Caveat, cursive',
            color: '#8B96A8',
            fontSize: '16px',
            marginBottom: '28px',
          }}
        >
          Year 12 physics, mapped.
        </p>

        {/* Search + filter row */}
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Find a concept…"
            style={{
              flex: 1,
              maxWidth: '360px',
              background: '#EBE3D0',
              border: '1.5px solid rgba(26,36,56,0.20)',
              borderRadius: '2px',
              padding: '10px 16px',
              color: '#1A2438',
              fontSize: '14px',
              fontFamily: 'Newsreader, Georgia, serif',
              outline: 'none',
            }}
          />
          <div className="flex items-center gap-2 flex-wrap">
            {MODULE_FILTERS.map(({ label, value }) => {
              const active = moduleFilter === value
              return (
                <button
                  key={value}
                  onClick={() => setModuleFilter(value)}
                  style={{
                    padding: '7px 14px',
                    borderRadius: '2px',
                    border: active ? '1.5px solid #1A2438' : '1.5px solid rgba(26,36,56,0.18)',
                    background: active ? '#1A2438' : '#EBE3D0',
                    color: active ? '#F5EFE0' : '#4A5568',
                    fontFamily: 'Newsreader, Georgia, serif',
                    fontSize: '12px',
                    fontWeight: active ? 500 : 400,
                    transition: 'all 0.15s',
                  }}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Constellation */}
      <div className="flex-1 relative">
        <Constellation
          concepts={ALL_CONCEPTS}
          onNavigate={handleNavigate}
          onNotBuiltClick={handleNotBuilt}
          searchQuery={search}
          moduleFilter={moduleFilter}
        />

        {/* Coming-soon toast — paper treatment */}
        <AnimatePresence>
          {comingSoon && (
            <motion.div
              key={comingSoon}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.2 }}
              className="absolute bottom-16 left-1/2 -translate-x-1/2 pointer-events-none"
            >
              <div
                style={{
                  border: '1.5px solid rgba(26,36,56,0.20)',
                  borderRadius: '2px',
                  padding: '12px 20px',
                  background: '#EBE3D0',
                  textAlign: 'center',
                  boxShadow: '0 2px 12px rgba(26,36,56,0.10)',
                }}
              >
                <p
                  style={{
                    fontFamily: 'Newsreader, Georgia, serif',
                    color: '#1A2438',
                    fontSize: '14px',
                    marginBottom: '2px',
                    fontWeight: 500,
                  }}
                >
                  {comingSoon}
                </p>
                <p
                  style={{
                    fontFamily: 'Caveat, cursive',
                    fontSize: '13px',
                    color: '#8B96A8',
                  }}
                >
                  In development
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Legend */}
      <div className="max-w-5xl mx-auto w-full px-6 py-4 flex-shrink-0">
        <p
          style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '13px',
            color: '#8B96A8',
            lineHeight: 1.6,
          }}
        >
          Faint dots — not yet covered.&nbsp;&nbsp;
          Solid dots — in progress.&nbsp;&nbsp;
          Filled dots — exam-ready.&nbsp;&nbsp;
          Lines — concept connections.
        </p>
      </div>
    </div>
  )
}
