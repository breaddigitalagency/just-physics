import { useState } from 'react'
import { InlineMath } from 'react-katex'
import { motion, AnimatePresence } from 'framer-motion'
import 'katex/dist/katex.min.css'
import type { Concept } from '@/lib/types'

/** Collapsible equation reference panel — notebook aesthetic. */
export default function EquationTable({ concept }: { concept: Concept }) {
  const [open, setOpen] = useState(false)

  if (concept.equations.length === 0) return null

  return (
    <div
      style={{
        border: '1.5px solid rgba(26,36,56,0.18)',
        borderRadius: '2px',
        marginBottom: '20px',
        background: '#EBE3D0',
        overflow: 'hidden',
      }}
    >
      <button
        onClick={() => setOpen(v => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '9px 14px',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span style={{ fontFamily: 'Caveat, cursive', fontSize: '13px', color: '#8B96A8', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
          Equations
        </span>
        <span style={{ fontFamily: 'Caveat, cursive', fontSize: '15px', color: '#8B96A8', lineHeight: 1 }}>
          {open ? '▾' : '▸'}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="eq-table"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.25, 0.1, 0.25, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <div style={{ borderTop: '1px solid rgba(26,36,56,0.12)' }}>
              {concept.equations.map((eq, i) => (
                <div
                  key={eq.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'auto 1fr',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '8px 14px',
                    borderBottom: i < concept.equations.length - 1
                      ? '1px solid rgba(26,36,56,0.08)'
                      : 'none',
                    background: i % 2 === 0 ? '#EBE3D0' : '#E8DECE',
                  }}
                >
                  <div style={{ fontFamily: 'serif', fontSize: '13px', whiteSpace: 'nowrap', minWidth: '120px' }}>
                    <InlineMath math={eq.latex} />
                  </div>
                  <span style={{ fontFamily: 'Newsreader, Georgia, serif', fontSize: '12px', color: '#4A5568', lineHeight: 1.5 }}>
                    {eq.plainEnglish}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
