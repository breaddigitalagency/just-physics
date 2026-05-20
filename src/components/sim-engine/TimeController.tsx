import { useSimState } from './SimContext'

const SPEEDS = [0.25, 0.5, 1, 2] as const

export default function TimeController() {
  const { t, isPlaying, speed, duration, currentReveal, totalLayers, setPlaying, setSpeed, seekTo, incrementReveal } = useSimState()

  const pct        = duration > 0 ? (t / duration) * 100 : 0
  const canReveal  = currentReveal < totalLayers - 1
  const layerLabel = `${currentReveal + 1} / ${totalLayers}`

  return (
    <div
      style={{
        border: '1.5px solid rgba(26,36,56,0.20)',
        borderTop: 'none',
        borderRadius: '0 0 2px 2px',
        padding: '10px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        background: '#EBE3D0',
      }}
    >
      {/* Scrubber row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        {/* Play/Pause */}
        <button
          onClick={() => setPlaying(!isPlaying)}
          aria-label={isPlaying ? 'Pause' : 'Play'}
          style={{
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: '2px',
            flexShrink: 0,
            border: '1.5px solid rgba(26,36,56,0.25)',
            background: isPlaying ? '#1A2438' : '#F5EFE0',
            color: isPlaying ? '#F5EFE0' : '#1A2438',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => {
            const btn = e.currentTarget as HTMLButtonElement
            if (!isPlaying) { btn.style.background = '#EBE3D0' }
          }}
          onMouseLeave={e => {
            const btn = e.currentTarget as HTMLButtonElement
            if (!isPlaying) { btn.style.background = '#F5EFE0' }
          }}
        >
          {isPlaying ? (
            <svg viewBox="0 0 16 16" style={{ width: '12px', height: '12px', fill: 'currentColor' }}>
              <rect x="3" y="2" width="4" height="12" rx="1" />
              <rect x="9" y="2" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" style={{ width: '12px', height: '12px', fill: 'currentColor' }}>
              <path d="M4 2l10 6-10 6V2z" />
            </svg>
          )}
        </button>

        <input
          type="range"
          min={0} max={100} step={0.1}
          value={pct}
          onChange={e => {
            setPlaying(false)
            seekTo((Number(e.target.value) / 100) * duration)
          }}
          style={{ flex: 1, height: '3px', cursor: 'pointer' }}
        />

        <span
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: '11px',
            color: '#8B96A8',
            width: '52px',
            textAlign: 'right',
            flexShrink: 0,
            tabularNums: 'tabular-nums',
          } as React.CSSProperties}
        >
          {t.toFixed(2)}s
        </span>
      </div>

      {/* Bottom row: speed chips + layer reveal */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <span
            style={{
              fontFamily: 'Caveat, cursive',
              fontSize: '12px',
              color: '#8B96A8',
              marginRight: '4px',
            }}
          >
            Speed
          </span>
          {SPEEDS.map(s => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              style={{
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '11px',
                padding: '3px 8px',
                borderRadius: '2px',
                border: '1.5px solid',
                borderColor: speed === s ? '#1A2438' : 'rgba(26,36,56,0.15)',
                background: speed === s ? '#1A2438' : 'transparent',
                color: speed === s ? '#F5EFE0' : '#8B96A8',
                fontWeight: speed === s ? 500 : 400,
                transition: 'all 0.1s',
              }}
            >
              {s}×
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span
            style={{
              fontFamily: 'Caveat, cursive',
              fontSize: '12px',
              color: '#8B96A8',
            }}
          >
            Layer {layerLabel}
          </span>

          {canReveal ? (
            <button
              onClick={incrementReveal}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 12px',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: '11px',
                borderRadius: '2px',
                border: '1.5px solid rgba(26,36,56,0.25)',
                background: '#F5EFE0',
                color: '#1A2438',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLButtonElement).style.background = '#1A2438'
                ;(e.currentTarget as HTMLButtonElement).style.color = '#F5EFE0'
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLButtonElement).style.background = '#F5EFE0'
                ;(e.currentTarget as HTMLButtonElement).style.color = '#1A2438'
              }}
            >
              Reveal layer
              <svg viewBox="0 0 12 12" style={{ width: '11px', height: '11px', fill: 'none', stroke: 'currentColor', strokeWidth: '1.5' }}>
                <path d="M6 2v7M2.5 5.5L6 9l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ) : (
            <span
              style={{
                fontFamily: 'Caveat, cursive',
                fontSize: '12px',
                color: '#8B96A8',
              }}
            >
              All revealed
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
