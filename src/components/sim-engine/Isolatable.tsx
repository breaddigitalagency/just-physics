import { type ReactNode, useEffect } from 'react'
import { useSimState } from './SimContext'

type Props = {
  id: string
  label: string
  explanation: string
  children: ReactNode
}

export default function Isolatable({ id, label, explanation, children }: Props) {
  const { isolatedId, setIsolated, registerIsolatable } = useSimState()

  useEffect(() => {
    registerIsolatable(id, { label, explanation })
  }, [id, label, explanation, registerIsolatable])

  const isActive = isolatedId === id
  const isFaded = isolatedId !== null && isolatedId !== id
  const opacity = isFaded ? 0.15 : 1

  return (
    <g
      onClick={() => setIsolated(id)}
      style={{ cursor: 'pointer', opacity, transition: 'opacity 150ms ease' }}
      data-isolatable={id}
    >
      {/* Highlight ring when active */}
      {isActive && (
        <rect
          x="-9999" y="-9999" width="19998" height="19998"
          fill="none"
          style={{ pointerEvents: 'none' }}
        />
      )}
      <g style={{ filter: isActive ? 'drop-shadow(0 0 5px rgba(26,36,56,0.4))' : undefined }}>
        {children}
      </g>
    </g>
  )
}
