import { useState, useEffect, useRef } from 'react'
import Mark from '@/components/brand/Mark'
import SiteFooter from '@/components/nav/SiteFooter'

// Scroll-triggered mark animation — draws itself in ink as you reach it
function AnimatedMarkOnScroll() {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.4 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className="flex justify-center pt-6 pb-2">
      {visible && <Mark size="lg" animated color="#1A2438" />}
    </div>
  )
}

// ── Hand-drawn section underline ──────────────────────────────────
function SectionUnderline({ width = 180 }: { width?: number }) {
  return (
    <svg
      viewBox={`0 0 ${width} 6`}
      width={width}
      height={6}
      style={{ display: 'block', marginTop: '2px', marginBottom: '18px' }}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d={`M 2,3.5 C ${width * 0.25},3 ${width * 0.55},4.5 ${width * 0.75},3.2 C ${width * 0.88},2.5 ${width - 4},3.8 ${width - 2},3.5`}
        stroke="#1A2438"
        strokeWidth="1.2"
        strokeLinecap="round"
        fill="none"
        opacity="0.40"
      />
    </svg>
  )
}

// ── Section component ─────────────────────────────────────────────
function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: '52px' }}>
      <h2
        style={{
          fontFamily: 'Newsreader, Georgia, serif',
          color: '#1A2438',
          fontSize: '1.25rem',
          fontWeight: 600,
          letterSpacing: '-0.008em',
          marginBottom: '2px',
        }}
      >
        {heading}
      </h2>
      <SectionUnderline />
      <div
        style={{
          fontFamily: 'Newsreader, Georgia, serif',
          color: '#4A5568',
          fontSize: '17px',
          lineHeight: 1.80,
        }}
        className="space-y-4"
      >
        {children}
      </div>
    </section>
  )
}

export default function Why() {
  useEffect(() => { document.title = 'Why — Just Physics' }, [])

  return (
    <div style={{ color: '#1A2438' }}>
      <main
        style={{
          maxWidth: '680px',
          margin: '0 auto',
          padding: '80px 24px',
          fontFamily: 'Newsreader, Georgia, serif',
          fontSize: '17px',
        }}
      >
        {/* Page heading */}
        <div style={{ marginBottom: '60px' }}>
          <h1
            style={{
              fontFamily: '"Cormorant Garamond", Georgia, serif',
              color: '#1A2438',
              fontSize: 'clamp(2.2rem, 5vw, 3rem)',
              fontWeight: 600,
              letterSpacing: '-0.022em',
              lineHeight: 1.1,
              marginBottom: '12px',
            }}
          >
            Why Just Physics.
          </h1>
          <p
            style={{
              fontFamily: 'Caveat, cursive',
              color: '#8B96A8',
              fontSize: '18px',
            }}
          >
            The case for understanding.
          </p>
        </div>

        {/* Section 1 */}
        <Section heading="Why most study apps fail you">
          <p>
            Most study apps are built on a quiet assumption: that learning is the same as engagement,
            and that engagement is the same as showing up. Streaks reward you for opening the app, not
            for understanding anything. XP makes a numerical fiction of your progress. Daily challenges
            optimise for the metric, not the mind.
          </p>
          <p>
            The Duolingo problem is well-documented: millions of users with multi-year streaks who still
            can't hold a conversation in the language they're "learning." The mechanics that make the
            app addictive also make it shallow. You feel like you're learning because you're being
            rewarded; you're not learning because the rewards are decoupled from understanding.
          </p>
          <p>
            Just Physics is built on the opposite assumption: that understanding is hard, slow, and
            unrewarded in the moment, and that the only way to help students is to make the hard work
            clear — not to disguise it as fun.
          </p>
        </Section>

        {/* Section 2 */}
        <Section heading="Understanding isn't memorising">
          <p>
            Year 12 physics is treated, in most classrooms and most apps, as a body of facts to be
            memorised: equations, definitions, procedures. Students who memorise well pass. Students
            who don't, fail. The students who actually understand — who can derive the equations from
            first principles, who can apply them to problems they've never seen — are rare, and they
            tend to succeed regardless of how they're taught.
          </p>
          <p>
            The premise of Just Physics is that understanding is teachable, but only if you commit to
            it. That means: showing every step of every derivation. Naming the misconceptions students
            actually have. Forcing the student to explain things in their own words. Connecting concepts
            to each other. Coming back to old concepts to see what stayed.
          </p>
          <p>
            This is slower than memorising. It's also the only path that survives the exam intact.
          </p>
        </Section>

        {/* Section 3 */}
        <Section heading="What the work actually looks like">
          <p>Every concept in Just Physics moves through six stages.</p>
          <p>
            You visualise it: a dissectible simulation that builds up layer by layer. You isolate
            components, scrub through time, watch each piece do its job.
          </p>
          <p>
            You derive it: with your booklet open, you work through the equations on paper. The app
            walks you through the official derivation step by step so you can find your gap.
          </p>
          <p>
            You confront the misconceptions: questions designed to catch the wrong intuitions HSC
            examiners use to separate students. Wrong answers name the specific misconception you made.
          </p>
          <p>
            You explain it: in your own words, in plain language, no jargon. If you can't say it
            clearly, you don't understand it yet.
          </p>
          <p>You connect it: to the rest of physics. Concepts are not islands.</p>
          <p>
            You revisit it: a week later, you come back. You see what stayed.
          </p>
          <p>
            This is six times more work than flipping through flashcards. It's also six times more
            effective.
          </p>
        </Section>

        {/* Section 4 */}
        <Section heading="Why we don't gamify">
          <p>
            We've been asked, more than once, why Just Physics doesn't have streaks, levels, badges,
            or leaderboards. The answer is simple: those mechanics reward behaviour, not learning.
            They optimise for the wrong thing.
          </p>
          <p>
            The students who succeed on the HSC are not the ones with the longest streaks. They're
            the ones who, when they sit the exam, can solve problems they've never seen before. That
            capability is built by deep practice, not by daily quotas.
          </p>
          <p>
            We trust that students who want to understand will come back without being nagged. The
            ones who don't want to understand were never going to pass with us anyway.
          </p>
        </Section>

        {/* Section 5 */}
        <Section heading="Use it slowly. Use it well.">
          <p>
            Just Physics is a tool, not an experience. It works the way a textbook works: by being
            there when you need it, and by getting out of the way otherwise. It doesn't notify you.
            It doesn't congratulate you for showing up. It doesn't tell you you're behind.
          </p>
          <p>
            What it does is make the physics clear. Layer by layer, derivation by derivation,
            misconception by misconception.
          </p>
          <p>Use it slowly. Use it well. Then write the exam.</p>

          {/* Pull quote — Heisenberg, display serif italic */}
          <blockquote
            style={{
              margin: '32px 0 28px',
              paddingLeft: '24px',
              borderLeft: '2px solid rgba(26,36,56,0.20)',
            }}
          >
            <p
              style={{
                fontFamily: '"Cormorant Garamond", Georgia, serif',
                fontSize: '1.2rem',
                fontStyle: 'italic',
                color: '#1A2438',
                lineHeight: 1.55,
                fontWeight: 500,
                marginBottom: '12px',
              }}
            >
              "What we observe is not nature itself, but nature exposed to our method of questioning."
            </p>
            <footer>
              <span
                style={{
                  fontFamily: 'Caveat, cursive',
                  fontSize: '15px',
                  color: '#8B96A8',
                }}
              >
                — Werner Heisenberg
              </span>
            </footer>
          </blockquote>
        </Section>

        {/* Animated mark — draws itself in ink on scroll */}
        <div style={{ marginTop: '60px' }}>
          <AnimatedMarkOnScroll />
        </div>
      </main>

      <SiteFooter />
    </div>
  )
}
