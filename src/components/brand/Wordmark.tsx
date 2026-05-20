import type { CSSProperties } from 'react'
import Mark from './Mark'

type Size = 'small' | 'medium' | 'large'
// variant: 'nav' = on cover-blue background (cream text); 'paper' = on cream page (ink text)
type Variant = 'nav' | 'paper'

const CONFIG: Record<Size, {
  markSize: 'xs' | 'sm' | 'md'
  fontSize: string
  gap: string
  wordGap: string
  tracking: string
}> = {
  small: {
    markSize: 'xs',
    fontSize: '15px',
    gap: '10px',
    wordGap: '0.2em',
    tracking: '-0.01em',
  },
  medium: {
    markSize: 'sm',
    fontSize: '20px',
    gap: '11px',
    wordGap: '0.22em',
    tracking: '-0.012em',
  },
  large: {
    markSize: 'md',
    fontSize: '42px',
    gap: '16px',
    wordGap: '0.24em',
    tracking: '-0.02em',
  },
}

export default function Wordmark({
  size = 'medium',
  breathe = false,
  variant = 'nav',
}: {
  size?: Size
  breathe?: boolean
  variant?: Variant
}) {
  const c = CONFIG[size]
  const isNav = variant === 'nav'

  // On nav (cover-blue): cream text; on paper: ink text
  const justColor  = isNav ? 'rgba(245,239,224,0.70)' : 'rgba(26,36,56,0.65)'
  const physColor  = isNav ? '#F5EFE0'                 : '#1A2438'
  const markColor  = isNav ? '#F5EFE0'                 : '#1A2438'

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: c.gap, userSelect: 'none' }}>
      <Mark size={c.markSize} animated={false} breathe={breathe} color={markColor} />
      <span
        style={{
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontSize: c.fontSize,
          letterSpacing: c.tracking,
          fontOpticalSizing: 'auto',
          lineHeight: 1,
          display: 'flex',
          alignItems: 'baseline',
          gap: c.wordGap,
        } as CSSProperties}
      >
        <span style={{ fontWeight: 400, fontStyle: 'italic', color: justColor }}>
          Just
        </span>
        <span style={{ fontWeight: 600, color: physColor }}>
          Physics
        </span>
      </span>
    </div>
  )
}
