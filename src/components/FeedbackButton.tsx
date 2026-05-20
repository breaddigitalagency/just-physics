import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useProgressStore } from '@/lib/progress'

type Props = { conceptId: string }

export default function FeedbackButton({ conceptId }: Props) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  const { addFeedback } = useProgressStore()

  function handleSubmit() {
    if (!note.trim()) return
    addFeedback(conceptId, note.trim())
    setSent(true)
    setTimeout(() => { setOpen(false); setSent(false); setNote('') }, 1800)
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        style={{
          fontFamily: 'Caveat, cursive',
          fontSize: '13px',
          color: '#8B96A8',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          background: 'none',
          border: 'none',
          padding: '4px 0',
          transition: 'color 0.15s',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#4A5568' }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#8B96A8' }}
        title="I'm still confused"
      >
        <span>?</span>
        <span className="hidden sm:inline">Still confused</span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50"
              style={{ background: 'rgba(26,36,56,0.35)' }}
              onClick={() => setOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 max-w-md mx-auto"
              style={{
                background: '#EBE3D0',
                border: '1.5px solid rgba(26,36,56,0.22)',
                borderRadius: '2px',
                padding: '20px',
                boxShadow: '0 4px 24px rgba(26,36,56,0.15)',
              }}
            >
              {sent ? (
                <div style={{ textAlign: 'center', padding: '16px 0' }}>
                  <p
                    style={{
                      fontFamily: 'Caveat, cursive',
                      color: '#4A5568',
                      fontSize: '16px',
                    }}
                  >
                    Noted — thanks for flagging it.
                  </p>
                </div>
              ) : (
                <>
                  <h3
                    style={{
                      fontFamily: 'Newsreader, Georgia, serif',
                      color: '#1A2438',
                      fontWeight: 500,
                      fontSize: '16px',
                      marginBottom: '4px',
                    }}
                  >
                    Still confused?
                  </h3>
                  <p
                    style={{
                      fontFamily: 'Caveat, cursive',
                      color: '#8B96A8',
                      fontSize: '14px',
                      marginBottom: '14px',
                    }}
                  >
                    Write what isn't clicking. This helps improve the explanation.
                  </p>
                  <textarea
                    autoFocus
                    value={note}
                    onChange={e => setNote(e.target.value)}
                    rows={4}
                    placeholder="What's not making sense?"
                    style={{
                      width: '100%',
                      background: '#F5EFE0',
                      border: '1.5px solid rgba(26,36,56,0.20)',
                      borderRadius: '2px',
                      padding: '10px 12px',
                      color: '#1A2438',
                      fontSize: '14px',
                      lineHeight: 1.65,
                      resize: 'none',
                      outline: 'none',
                      fontFamily: 'Newsreader, Georgia, serif',
                    }}
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                    <button
                      onClick={() => setOpen(false)}
                      style={{
                        flex: 1,
                        padding: '9px 0',
                        fontFamily: 'Newsreader, Georgia, serif',
                        fontSize: '14px',
                        background: '#F5EFE0',
                        color: '#4A5568',
                        border: '1.5px solid rgba(26,36,56,0.15)',
                        borderRadius: '2px',
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={!note.trim()}
                      style={{
                        flex: 1,
                        padding: '9px 0',
                        fontFamily: 'Newsreader, Georgia, serif',
                        fontSize: '14px',
                        fontWeight: 500,
                        background: note.trim() ? '#1A2438' : '#EBE3D0',
                        color: note.trim() ? '#F5EFE0' : '#8B96A8',
                        border: '1.5px solid rgba(26,36,56,0.20)',
                        borderRadius: '2px',
                        opacity: note.trim() ? 1 : 0.6,
                        cursor: note.trim() ? 'pointer' : 'not-allowed',
                      }}
                    >
                      Submit
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
