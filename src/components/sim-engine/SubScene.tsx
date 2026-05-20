import { type ReactNode } from 'react'

type Props = {
  viewBox: string    // "0 0 W H"
  children: ReactNode
  className?: string
}

/**
 * A single SVG viewport that shares the SimContext provided by a parent
 * <MultiScene>. Use multiple SubScenes inside one MultiScene to create
 * coordinated multi-panel simulations that update in lockstep.
 */
export default function SubScene({ viewBox, children, className }: Props) {
  const [, , vbW, vbH] = viewBox.split(' ').map(Number)

  return (
    <div
      className={`relative overflow-hidden ${className ?? ''}`}
      style={{ aspectRatio: `${vbW} / ${vbH}`, background: '#FAF6EE' }}
    >
      <svg
        viewBox={viewBox}
        width="100%"
        height="100%"
        className="absolute inset-0 block"
        style={{ fontFamily: 'Caveat, cursive' }}
      >
        {children}
      </svg>
    </div>
  )
}
