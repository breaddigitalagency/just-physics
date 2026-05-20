import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import SiteFooter from '@/components/nav/SiteFooter'

// Coffee ring SVG — ONE per page at low opacity
function CoffeeRing() {
  return (
    <svg
      viewBox="0 0 80 80"
      width={100}
      height={100}
      style={{
        position: 'absolute',
        top: '-15px',
        right: '-20px',
        opacity: 0.07,
        pointerEvents: 'none',
      }}
      aria-hidden="true"
    >
      <circle cx="40" cy="40" r="34" stroke="#8B7355" strokeWidth="5" fill="none" />
      <circle cx="40" cy="40" r="27" stroke="#8B7355" strokeWidth="1.5" fill="none" opacity="0.5" />
    </svg>
  )
}

// Washi tape corner — four corners of the taped-in photo
function WashiTape({ corner }: { corner: 'tl' | 'tr' | 'bl' | 'br' }) {
  const rotations = { tl: '-45deg', tr: '45deg', bl: '-135deg', br: '135deg' }
  const positions: Record<string, React.CSSProperties> = {
    tl: { top: '-8px', left: '-8px' },
    tr: { top: '-8px', right: '-8px' },
    bl: { bottom: '-8px', left: '-8px' },
    br: { bottom: '-8px', right: '-8px' },
  }
  return (
    <div
      style={{
        position: 'absolute',
        ...positions[corner],
        width: '32px',
        height: '14px',
        background: 'rgba(244, 208, 63, 0.40)',
        borderRadius: '1px',
        transform: `rotate(${rotations[corner]})`,
        zIndex: 2,
        boxShadow: '0 1px 3px rgba(26,36,56,0.12)',
      }}
    />
  )
}

// Photo placeholder — taped into the page
function TapedPhoto() {
  return (
    <div
      style={{
        position: 'relative',
        flexShrink: 0,
        width: '160px',
        height: '160px',
      }}
    >
      {/* Washi tape corners */}
      <WashiTape corner="tl" />
      <WashiTape corner="tr" />
      <WashiTape corner="bl" />
      <WashiTape corner="br" />

      {/* Photo frame */}
      <div
        style={{
          width: '160px',
          height: '160px',
          background: '#EBE3D0',
          border: '1.5px solid rgba(26,36,56,0.20)',
          borderRadius: '1px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <span
          style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '12px',
            color: '#8B96A8',
            textAlign: 'center',
            padding: '12px',
            lineHeight: 1.5,
          }}
        >
          photo of the maker
        </span>
      </div>

      {/* Coffee ring decoration */}
      <CoffeeRing />
    </div>
  )
}

export default function AboutPage() {
  useEffect(() => { document.title = 'About — Just Physics' }, [])

  const bodySerif: React.CSSProperties = {
    fontFamily: 'Newsreader, Georgia, serif',
    fontSize: '17px',
    color: '#4A5568',
    lineHeight: 1.80,
  }

  return (
    <div style={{ color: '#1A2438' }}>
      <main style={{ maxWidth: '640px', margin: '0 auto', padding: '80px 24px' }}>
        {/* Page heading */}
        <h1
          style={{
            fontFamily: '"Cormorant Garamond", Georgia, serif',
            color: '#1A2438',
            fontSize: 'clamp(2.2rem, 5vw, 2.8rem)',
            fontWeight: 600,
            letterSpacing: '-0.022em',
            lineHeight: 1.1,
            marginBottom: '60px',
          }}
        >
          About.
        </h1>

        {/* Photo + name — taped-in photo treatment */}
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '28px', marginBottom: '48px' }}>
          <TapedPhoto />
          <div style={{ paddingTop: '8px' }}>
            <p
              style={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                color: '#1A2438',
                fontSize: '1.3rem',
                marginBottom: '4px',
                fontWeight: 600,
                letterSpacing: '-0.01em',
              }}
            >
              Your name here
            </p>
            <p
              style={{
                fontFamily: 'Caveat, cursive',
                color: '#8B96A8',
                fontSize: '15px',
              }}
            >
              Builder, Just Physics
            </p>
          </div>
        </div>

        {/* Bio — serif body */}
        <div style={{ ...bodySerif, marginBottom: '60px' }} className="space-y-5">
          <p>
            I'm a Year 12 student in Sydney. I built Just Physics because I needed it — I kept failing
            to understand the theory behind HSC physics, and every study app I tried either drowned me
            in flashcards or wrapped the same shallow content in a brighter interface. None of them
            taught me anything.
          </p>
          <p>
            So I built the tool I wanted to use. Every concept I struggled with is in here, taken apart
            the way I wish someone had taken it apart for me. The simulations are the ones I needed when
            I couldn't picture what a 3-phase generator was doing. The misconception questions are the
            traps I fell into. The derivations walk through every step I used to skip.
          </p>
          <p>
            This is a tool by a student, for students. It's not a polished commercial product. It's the
            thing I built to learn physics properly. If it helps you the way it helped me, that's the
            whole point.
          </p>
        </div>

        {/* What's next */}
        <div
          style={{
            borderTop: '1px solid rgba(26,36,56,0.12)',
            paddingTop: '36px',
            marginBottom: '48px',
          }}
        >
          <h2
            style={{
              fontFamily: 'Newsreader, Georgia, serif',
              color: '#1A2438',
              fontSize: '1.15rem',
              fontWeight: 600,
              marginBottom: '14px',
              letterSpacing: '-0.008em',
            }}
          >
            What's next
          </h2>
          <p style={{ ...bodySerif, marginBottom: '18px' }}>
            The full Year 12 syllabus is in development — all four modules, all twenty concepts.
            Circular motion, gravitational fields, electromagnetic induction, special relativity,
            quantum mechanics. Each one taken apart the same way.
          </p>
          <p style={{ ...bodySerif, marginBottom: '18px' }}>
            If you've found something wrong, something that could be clearer, or something you wish
            was here, I want to hear it.
          </p>
          <a
            href="mailto:feedback@justphysics.app"
            style={{
              fontFamily: 'Newsreader, Georgia, serif',
              fontSize: '14px',
              color: '#1A2438',
              textDecoration: 'none',
              borderBottom: '1px solid rgba(26,36,56,0.30)',
              paddingBottom: '1px',
            }}
          >
            feedback@justphysics.app →
          </a>
        </div>

        {/* Closing line */}
        <p
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '10px',
            color: '#8B96A8',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}
        >
          Built in Sydney, with intentional rejection of streaks, XP, and dopamine.
        </p>

        {/* Handwritten signature placeholder */}
        <p
          style={{
            fontFamily: 'Caveat, cursive',
            fontSize: '22px',
            color: 'rgba(26,36,56,0.35)',
            marginTop: '24px',
          }}
        >
          [signature here]
        </p>

        {/* Manifesto link */}
        <div
          style={{
            marginTop: '48px',
            borderTop: '1px solid rgba(26,36,56,0.08)',
            paddingTop: '28px',
          }}
        >
          <p
            style={{
              fontFamily: 'Newsreader, Georgia, serif',
              color: '#8B96A8',
              fontSize: '14px',
            }}
          >
            For the full argument about why Just Physics is built the way it is, read{' '}
            <Link
              to="/why"
              style={{
                color: '#1A2438',
                textDecoration: 'none',
                borderBottom: '1px solid rgba(26,36,56,0.25)',
              }}
            >
              Why Just Physics →
            </Link>
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
