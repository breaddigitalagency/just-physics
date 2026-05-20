/** A labelled button-group for switching between named physical-constant presets.
 *  Renders outside the SVG in the renderControls area. No SimContext dependency. */
export type Preset<T> = {
  id: string
  label: string
  values: T
}

type Props<T> = {
  label: string
  presets: Preset<T>[]
  value: string
  onChange: (id: string, values: T) => void
}

export default function PresetSelector<T>({ label, presets, value, onChange }: Props<T>) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
      <span
        style={{
          fontFamily: 'Caveat, cursive',
          fontSize: '13px',
          color: '#8B96A8',
        }}
      >
        {label}
      </span>
      <div style={{ display: 'flex', gap: '4px' }}>
        {presets.map(p => (
          <button
            key={p.id}
            onClick={() => onChange(p.id, p.values)}
            style={{
              padding: '4px 10px',
              fontSize: '12px',
              fontFamily: '"JetBrains Mono", monospace',
              borderRadius: '2px',
              border: '1.5px solid',
              borderColor: value === p.id ? '#1A2438' : 'rgba(26,36,56,0.18)',
              background: value === p.id ? '#1A2438' : '#EBE3D0',
              color: value === p.id ? '#F5EFE0' : '#4A5568',
              fontWeight: value === p.id ? 500 : 400,
              transition: 'all 0.1s',
            }}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  )
}
