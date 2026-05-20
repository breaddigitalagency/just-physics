import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import SiteFooter from '@/components/nav/SiteFooter'

// ── Coffee ring SVG decoration — once per page, very low opacity ──
function CoffeeRing() {
  return (
    <svg
      viewBox="0 0 80 80"
      width={120}
      height={120}
      style={{
        position: 'absolute',
        bottom: '-20px',
        right: '-30px',
        opacity: 0.07,
        pointerEvents: 'none',
        zIndex: 0,
      }}
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="34" stroke="#8B7355" strokeWidth="5" fill="none" />
      <circle cx="40" cy="40" r="27" stroke="#8B7355" strokeWidth="1.5" fill="none" opacity="0.5" />
    </svg>
  )
}

// ── Notebook-framed figure placeholder ──────────────────────────
function NotebookFigure() {
  return (
    <div
      style={{
        border: '1.5px solid rgba(26,36,56,0.30)',
        borderRadius: '2px',
        background: '#FAF6EE',
        aspectRatio: '16/10',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <svg viewBox="0 0 320 200" className="w-full h-full">
        {/* Ground */}
        <line x1="20" y1="170" x2="300" y2="170" stroke="rgba(26,36,56,0.25)" strokeWidth="1" />
        {/* Parabola trace — ink blue */}
        <path
          d="M 30,168 C 80,60 160,30 220,168"
          stroke="#1A2438"
          strokeWidth="1.5"
          fill="none"
          strokeDasharray="5 3"
          opacity="0.7"
        />
        {/* Ball at apex */}
        <circle cx="128" cy="44" r="5" fill="#1A2438" opacity="0.85" />
        {/* vx arrow — ink secondary */}
        <line x1="128" y1="44" x2="172" y2="44" stroke="#4A5568" strokeWidth="1.5" />
        <polygon points="170,41 178,44 170,47" fill="#4A5568" />
        {/* vy arrow (near zero at apex) */}
        <line x1="128" y1="44" x2="128" y2="62" stroke="#4A5568" strokeWidth="1.5" />
        <polygon points="125,60 128,68 131,60" fill="#4A5568" opacity="0.4" />
        {/* Handwriting labels */}
        <text x="180" y="42" fontSize="10" fill="#4A5568" fontFamily="Caveat, cursive">vₓ</text>
        <text x="132" y="65" fontSize="10" fill="#4A5568" fontFamily="Caveat, cursive" opacity="0.5">vᵧ ≈ 0</text>
        {/* Start dot */}
        <circle cx="30" cy="168" r="3" fill="#1A2438" opacity="0.4" />
      </svg>
      {/* Fig label — handwriting */}
      <div
        style={{
          position: 'absolute',
          bottom: '10px',
          left: '14px',
          fontFamily: 'Caveat, cursive',
          fontSize: '13px',
          color: 'rgba(26,36,56,0.45)',
        }}
      >
        Fig. 1 — A projectile, taken apart.
      </div>
    </div>
  )
}

// ── Word-by-word headline ─────────────────────────────────────────
const HEADLINE = 'Understand HSC physics — properly.'
const WORDS = HEADLINE.split(' ')

// ── Stage preview data ────────────────────────────────────────────
const STAGES = [
  { num: '01', name: 'Visualise', desc: 'Take the concept apart. Layer by layer.' },
  { num: '02', name: 'Derive',    desc: 'Work through every equation. On paper. Then check.' },
  { num: '03', name: 'Confront',  desc: 'Face the misconceptions HSC examiners use.' },
  { num: '04', name: 'Explain',   desc: 'In your own words. No jargon.' },
  { num: '05', name: 'Connect',   desc: 'See how this fits the rest of physics.' },
  { num: '06', name: 'Revisit',   desc: 'Come back in a week. See what stayed.' },
]

// ── Three claims ──────────────────────────────────────────────────
const CLAIMS = [
  {
    title: 'Dissectible',
    body: 'Every concept is taken apart layer by layer. Isolate components. Scrub time. See exactly what does what.',
  },
  {
    title: 'Honest',
    body: "No streaks. No XP. No leaderboards. The exam doesn't care how many days you logged in.",
  },
  {
    title: 'Disciplined',
    body: 'Derive every equation on paper. Confront the misconceptions. Explain it in your own words. The work is the work.',
  },
]

// ── Inline underline SVG — hand-drawn feel ────────────────────────
function HandUnderline({ width = 320 }: { width?: number }) {
  return (
    <svg
      viewBox={`0 0 ${width} 8`}
      width={width}
      height={8}
      style={{ display: 'block', marginTop: '-2px' }}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d={`M 4,5 C ${width * 0.2},4 ${width * 0.5},6 ${width * 0.75},4.5 C ${width * 0.85},4 ${width - 8},5.5 ${width - 4},5`}
        stroke="#1A2438"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
    </svg>
  )
}

// ── Page ──────────────────────────────────────────────────────────
export default function Landing() {
  useEffect(() => { document.title = 'Just Physics' }, [])

  const [shouldReveal] = useState(() => {
    const key = 'jp_landing_revealed'
    const done = sessionStorage.getItem(key) === '1'
    if (!done) sessionStorage.setItem(key, '1')
    return !done
  })

  const subDelay = shouldReveal ? WORDS.length * 0.12 + 0.1 : 0
  const ctaDelay = shouldReveal ? subDelay + 0.2 : 0

  const bodySerif: React.CSSProperties = { fontFamily: 'Newsreader, Georgia, serif' }
  const displaySerif: React.CSSProperties = { fontFamily: '"Cormorant Garamond", Georgia, serif' }
  const handFont: React.CSSProperties = { fontFamily: 'Caveat, cursive' }

  return (
    <div style={{ color: '#1A2438' }}>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <section
        style={{
          minHeight: '82vh',
          display: 'flex',
          alignItems: 'center',
          borderBottom: '1px solid rgba(26,36,56,0.10)',
        }}
      >
        <div className="max-w-5xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-5 gap-12 py-20">

          {/* Left — 60% */}
          <div className="lg:col-span-3 flex flex-col justify-center">
            {/* Display serif headline */}
            <h1
              style={{
                ...displaySerif,
                fontSize: 'clamp(2.4rem, 5vw, 3.8rem)',
                letterSpacing: '-0.025em',
                lineHeight: 1.08,
                color: '#1A2438',
                fontWeight: 600,
                marginBottom: '6px',
              }}
            >
              {shouldReveal
                ? WORDS.map((word, i) => (
                    <motion.span
                      key={i}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.12, type: 'spring', stiffness: 180, damping: 22 }}
                      className="inline-block"
                      style={{ marginRight: '0.22em' }}
                    >
                      {word}
                    </motion.span>
                  ))
                : HEADLINE}
            </h1>
            {/* Hand-drawn underline beneath headline */}
            <HandUnderline width={340} />

            <motion.p
              style={{ ...bodySerif, color: '#4A5568', fontSize: '17px', lineHeight: 1.75, marginBottom: '32px', marginTop: '20px', maxWidth: '520px' }}
              initial={shouldReveal ? { opacity: 0, y: 10 } : { opacity: 1 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: subDelay, type: 'spring', stiffness: 180, damping: 22 }}
            >
              Every concept, taken apart layer by layer. The physics shown clearly, the
              misconceptions confronted, the derivations done step by step. Built for Year 12
              students who want to understand, not memorise.
            </motion.p>

            <motion.div
              className="flex flex-wrap items-center gap-5"
              initial={shouldReveal ? { opacity: 0, y: 8 } : { opacity: 1 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: ctaDelay, type: 'spring', stiffness: 180, damping: 22 }}
            >
              <Link
                to="/concept/photoelectric-effect"
                style={{
                  display: 'inline-block',
                  padding: '13px 26px',
                  background: '#1A2438',
                  color: '#F5EFE0',
                  ...bodySerif,
                  fontSize: '14px',
                  fontWeight: 500,
                  border: '1.5px solid #1A2438',
                  borderRadius: '3px',
                  textDecoration: 'none',
                  letterSpacing: '0.01em',
                }}
              >
                Try the photoelectric effect →
              </Link>
              <Link
                to="/why"
                style={{
                  ...bodySerif,
                  fontSize: '14px',
                  color: '#4A5568',
                  textDecoration: 'none',
                  borderBottom: '1px solid rgba(26,36,56,0.25)',
                  paddingBottom: '1px',
                }}
              >
                Why we built this →
              </Link>
            </motion.div>
          </div>

          {/* Right — 40% — notebook-framed sim */}
          <div className="lg:col-span-2 flex items-center">
            <div className="w-full relative">
              <NotebookFigure />
              {/* ONE coffee ring on this page — positioned in the corner of the figure */}
              <CoffeeRing />
            </div>
          </div>
        </div>
      </section>

      {/* ── Three claims ─────────────────────────────────────── */}
      <section style={{ borderBottom: '1px solid rgba(26,36,56,0.10)' }}>
        <div className="max-w-5xl mx-auto px-6 py-20 grid grid-cols-1 md:grid-cols-3 gap-12">
          {CLAIMS.map(({ title, body }) => (
            <div key={title}>
              <h3
                style={{
                  ...displaySerif,
                  color: '#1A2438',
                  fontSize: '1.5rem',
                  marginBottom: '10px',
                  letterSpacing: '-0.01em',
                  fontWeight: 600,
                  lineHeight: 1.2,
                }}
              >
                {title}
              </h3>
              <p style={{ ...bodySerif, color: '#4A5568', fontSize: '15px', lineHeight: 1.72 }}>
                {body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Stage preview ─────────────────────────────────────── */}
      <section style={{ borderBottom: '1px solid rgba(26,36,56,0.10)' }}>
        <div className="max-w-5xl mx-auto px-6 py-20">
          <div className="flex items-baseline gap-4 mb-10">
            <h2
              style={{
                ...displaySerif,
                color: '#1A2438',
                fontSize: '1.8rem',
                letterSpacing: '-0.015em',
                fontWeight: 600,
              }}
            >
              Six stages per concept.
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
            {STAGES.map(({ num, name, desc }) => (
              <div
                key={num}
                style={{
                  borderRadius: '2px',
                  border: '1.5px solid rgba(26,36,56,0.15)',
                  padding: '16px 14px',
                  background: '#EBE3D0',
                }}
              >
                <p
                  style={{
                    ...handFont,
                    fontSize: '12px',
                    color: '#8B96A8',
                    marginBottom: '4px',
                  }}
                >
                  {num}
                </p>
                <p
                  style={{
                    ...bodySerif,
                    color: '#1A2438',
                    fontSize: '14px',
                    fontWeight: 500,
                    marginBottom: '6px',
                  }}
                >
                  {name}
                </p>
                <p style={{ ...bodySerif, color: '#4A5568', fontSize: '12px', lineHeight: 1.65 }}>
                  {desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 text-right">
            <Link
              to="/how"
              style={{
                ...bodySerif,
                fontSize: '14px',
                color: '#8B96A8',
                textDecoration: 'none',
                borderBottom: '1px solid rgba(26,36,56,0.15)',
                paddingBottom: '1px',
              }}
            >
              See it in detail →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Closing CTA ───────────────────────────────────────── */}
      <section style={{ borderBottom: '1px solid rgba(26,36,56,0.10)' }}>
        <div className="max-w-5xl mx-auto px-6 py-24 text-center">
          <p
            style={{
              ...displaySerif,
              color: '#1A2438',
              fontSize: 'clamp(1.6rem, 3.5vw, 2.2rem)',
              marginBottom: '32px',
              maxWidth: '500px',
              margin: '0 auto 32px',
              letterSpacing: '-0.02em',
              lineHeight: 1.2,
              fontWeight: 500,
            }}
          >
            Use it slowly. Use it well. Then write the exam.
          </p>
          <Link
            to="/concept/photoelectric-effect"
            style={{
              display: 'inline-block',
              padding: '13px 28px',
              background: '#1A2438',
              color: '#F5EFE0',
              ...bodySerif,
              fontSize: '14px',
              fontWeight: 500,
              border: '1.5px solid #1A2438',
              borderRadius: '3px',
              textDecoration: 'none',
            }}
          >
            Try the photoelectric effect →
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
