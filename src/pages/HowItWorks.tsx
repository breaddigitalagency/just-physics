import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import SiteFooter from '@/components/nav/SiteFooter'

// Notebook-framed screenshot placeholder
function NotebookPlaceholder({ label }: { label: string }) {
  return (
    <div
      style={{
        border: '1.5px solid rgba(26,36,56,0.25)',
        borderRadius: '2px',
        background: '#FAF6EE',
        aspectRatio: '16/10',
        minHeight: '180px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <span
        style={{
          fontFamily: 'Caveat, cursive',
          fontSize: '14px',
          color: '#8B96A8',
        }}
      >
        [{label} screenshot]
      </span>
      {/* Fig label */}
      <span
        style={{
          position: 'absolute',
          bottom: '10px',
          left: '14px',
          fontFamily: 'Caveat, cursive',
          fontSize: '12px',
          color: 'rgba(26,36,56,0.35)',
        }}
      >
        Fig. — {label}
      </span>
    </div>
  )
}

const STAGES = [
  {
    num: '01',
    name: 'Visualise',
    short: 'Take the concept apart. Layer by layer.',
    detail:
      "Every concept starts with a simulation you can take apart. You don't just watch — you control it. Layers appear one at a time, so the diagram is built up in front of you instead of overwhelming you all at once. You can click any component to isolate it and read what it does. You can pause time, slow it down, scrub through it. By the time you've explored a simulation, you've seen each piece in isolation and in motion. This is the difference between watching a YouTube video and understanding what it shows.",
  },
  {
    num: '02',
    name: 'Derive',
    short: 'Work through every equation. On paper. Then check.',
    detail:
      "You open your booklet. The app tells you what you're going to derive, what tools you'll need, and what to start from. You try the derivation yourself, in pen, on paper. Then you walk through the official derivation step by step. Each step is one line of math with a plain-English note about what just happened. At the end, you find the place your work diverged. This is the most important step in the whole loop. The hand has to do the work for the mind to keep it.",
  },
  {
    num: '03',
    name: 'Confront',
    short: 'Face the misconceptions HSC examiners use.',
    detail:
      "Three tiers of questions. Concept check — multiple choice, designed to catch the misconceptions HSC examiners actually use. Application — single-step calculations with the equations you just derived. Integration — multi-part problems modelled on real HSC papers, often combining this concept with others. Wrong answers don't just say \"incorrect.\" They name the specific misconception you've made.",
  },
  {
    num: '04',
    name: 'Explain',
    short: 'In your own words. No jargon.',
    detail:
      "A blank text box. Explain the concept in your own words, as if to a friend who's never seen it. No jargon, no equations, no copying from above. When you submit, you can ask an AI to grade it — we'll give you the prompt and the rubric, you bring your own AI. The point isn't the grade; it's that you had to produce the explanation yourself. If you can't say it clearly, you don't understand it yet.",
  },
  {
    num: '05',
    name: 'Connect',
    short: 'See how this fits the rest of physics.',
    detail:
      "Each concept connects to others. Projectile motion connects to circular motion (an orbit is projectile motion that misses the ground). The photoelectric effect connects to atomic energy levels (both depend on quantised photon energy). These connections are explicit — you read them, you see them on the concept map. Physics holds together. You can't learn it as a list of isolated topics.",
  },
  {
    num: '06',
    name: 'Revisit',
    short: 'Come back in a week. See what stayed.',
    detail:
      "Come back to the concept a week later. The app shows you what you wrote in the Explain stage. You re-read it. You notice what's still solid and what's gone fuzzy. If something's faded, you redo the relevant stages. This is how you make the understanding permanent — not by drilling, but by returning.",
  },
]

export default function HowItWorks() {
  useEffect(() => { document.title = 'How it works — Just Physics' }, [])

  const displaySerif: React.CSSProperties = { fontFamily: '"Cormorant Garamond", Georgia, serif' }
  const bodySerif: React.CSSProperties = { fontFamily: 'Newsreader, Georgia, serif' }
  const handFont: React.CSSProperties = { fontFamily: 'Caveat, cursive' }

  return (
    <div style={{ color: '#1A2438' }}>
      {/* Page heading */}
      <div
        style={{
          maxWidth: '80rem',
          margin: '0 auto',
          padding: '64px 24px',
          borderBottom: '1px solid rgba(26,36,56,0.10)',
        }}
      >
        <h1
          style={{
            ...displaySerif,
            color: '#1A2438',
            fontSize: 'clamp(2rem, 4.5vw, 2.8rem)',
            fontWeight: 600,
            letterSpacing: '-0.022em',
            lineHeight: 1.1,
            marginBottom: '12px',
          }}
        >
          How it works.
        </h1>
        <p style={{ ...bodySerif, color: '#4A5568', fontSize: '17px', lineHeight: 1.75, maxWidth: '500px' }}>
          Six stages per concept. The point is to make the difference visible.
        </p>
      </div>

      {/* Stage sections */}
      {STAGES.map((stage, i) => {
        const textFirst = i % 2 === 0
        return (
          <section
            key={stage.num}
            style={{ borderBottom: '1px solid rgba(26,36,56,0.10)' }}
          >
            <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '64px 24px' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
                {/* Text */}
                <div className={textFirst ? 'md:order-1' : 'md:order-2'}>
                  <p
                    style={{
                      ...handFont,
                      fontSize: '13px',
                      color: '#8B96A8',
                      textTransform: 'uppercase',
                      letterSpacing: '0.08em',
                      marginBottom: '10px',
                    }}
                  >
                    {stage.num}
                  </p>
                  <h2
                    style={{
                      ...displaySerif,
                      color: '#1A2438',
                      fontSize: '1.7rem',
                      fontWeight: 600,
                      letterSpacing: '-0.015em',
                      marginBottom: '10px',
                    }}
                  >
                    {stage.name}
                  </h2>
                  <p
                    style={{
                      ...bodySerif,
                      color: '#1A2438',
                      fontSize: '16px',
                      fontStyle: 'italic',
                      marginBottom: '14px',
                      lineHeight: 1.6,
                    }}
                  >
                    {stage.short}
                  </p>
                  <p style={{ ...bodySerif, color: '#4A5568', fontSize: '15px', lineHeight: 1.75 }}>
                    {stage.detail}
                  </p>
                </div>

                {/* Screenshot */}
                <div className={textFirst ? 'md:order-2' : 'md:order-1'}>
                  <NotebookPlaceholder label={stage.name} />
                </div>
              </div>
            </div>
          </section>
        )
      })}

      {/* CTA */}
      <section>
        <div style={{ maxWidth: '80rem', margin: '0 auto', padding: '64px 24px', textAlign: 'center' }}>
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
            Try a concept →
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  )
}
