import { motion } from 'framer-motion'

// Hand-drawn asymmetric parabola — slight wobble from non-symmetric bezier control points.
// Left arm rises gradually; right arm falls steeply. Looks like a fountain pen stroke.
const PATH = 'M 2,22 C 5.5,15.5 8.5,4 11.5,2.5 C 14,1.2 19.5,9.5 22,21'

// Apex dot: slightly off the path, as if dotted in afterwards
const APEX_X = 11
const APEX_Y = 1.3

const PX: Record<string, number> = {
  xs: 14,
  sm: 20,
  md: 28,
  lg: 48,
  xl: 96,
}

type Props = {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  animated?: boolean
  opacity?: number
  breathe?: boolean  // apex dot oscillates, 5-second period
  color?: string     // stroke/fill colour — defaults to ink-primary
}

export default function Mark({
  size = 'md',
  animated = false,
  opacity = 1,
  breathe = false,
  color = '#1A2438',
}: Props) {
  const px   = PX[size] ?? 28
  const sw   = px <= 20 ? 1.5 : px <= 40 ? 1.8 : 2
  const dotR = px <= 16 ? 1.5 : px <= 28 ? 2 : 2.5

  if (!animated) {
    return (
      <svg
        width={px}
        height={px}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ opacity, flexShrink: 0 }}
      >
        <path
          d={PATH}
          stroke={color}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        {breathe ? (
          <motion.circle
            cx={APEX_X}
            cy={APEX_Y}
            r={dotR}
            fill={color}
            animate={{ opacity: [1, 0.68, 1] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          />
        ) : (
          <circle cx={APEX_X} cy={APEX_Y} r={dotR} fill={color} />
        )}
      </svg>
    )
  }

  // animated = true: one-shot entrance — pen drawing itself (~1200ms, ease-out)
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ opacity, flexShrink: 0 }}
    >
      <motion.path
        d={PATH}
        stroke={color}
        strokeWidth={sw}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.2, ease: [0.4, 0, 0.15, 1] }}
      />
      <motion.circle
        cx={APEX_X}
        cy={APEX_Y}
        r={dotR}
        fill={color}
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        style={{ transformOrigin: `${APEX_X}px ${APEX_Y}px` }}
        transition={{ delay: 1.05, duration: 0.25, ease: 'easeOut' }}
      />
    </svg>
  )
}
