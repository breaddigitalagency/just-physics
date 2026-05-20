import { useState, useMemo } from 'react'
import Scene from '@/components/sim-engine/Scene'
import Layer from '@/components/sim-engine/Layer'
import Isolatable from '@/components/sim-engine/Isolatable'
import { useSimState } from '@/components/sim-engine/SimContext' // used by AnimatedBall, TracePath (inside SVG children)

const G = 9.8
const OX = 80    // SVG origin X
const OY = 380   // SVG origin Y (ground level)
const SX = 28    // horizontal scale px/m
const SY = 30    // vertical scale px/m
const W = 800
const H = 460

const TOTAL_LAYERS = 7

function px(xPhys: number) { return OX + xPhys * SX }
function py(yPhys: number) { return OY - yPhys * SY }

function timeOfFlight(v0: number, thetaDeg: number) {
  const vy = v0 * Math.sin((thetaDeg * Math.PI) / 180)
  return (2 * vy) / G
}

function xPos(t: number, v0: number, thetaDeg: number) {
  return v0 * Math.cos((thetaDeg * Math.PI) / 180) * t
}

function yPos(t: number, v0: number, thetaDeg: number) {
  const vy = v0 * Math.sin((thetaDeg * Math.PI) / 180)
  return vy * t - 0.5 * G * t * t
}

function buildPath(v0: number, thetaDeg: number, steps = 120): string {
  const tf = timeOfFlight(v0, thetaDeg)
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * tf
    return `${px(xPos(t, v0, thetaDeg)).toFixed(1)},${py(yPos(t, v0, thetaDeg)).toFixed(1)}`
  })
  return 'M ' + pts.join(' L ')
}

// ── Sub-components that read time from context ─────────────────

function AnimatedBall({ v0, thetaDeg }: { v0: number; thetaDeg: number }) {
  const { t } = useSimState()
  const x = px(xPos(t, v0, thetaDeg))
  const y = py(yPos(t, v0, thetaDeg))
  const vy_now = v0 * Math.sin((thetaDeg * Math.PI) / 180) - G * t
  const vx_now = v0 * Math.cos((thetaDeg * Math.PI) / 180)
  const scale = 14

  return (
    <g>
      {/* Trace */}
      <path d={buildPath(v0, thetaDeg)} fill="none" stroke="#44403c" strokeWidth={1.5} strokeDasharray="4 3" />

      {/* Live vx arrow on ball */}
      <line
        x1={x} y1={y}
        x2={x + vx_now * scale * 0.28}
        y2={y}
        stroke="#4ade80" strokeWidth={2}
        markerEnd="url(#arrowGreen)"
      />
      {/* Live vy arrow on ball */}
      <line
        x1={x} y1={y}
        x2={x}
        y2={y - vy_now * scale * 0.28}
        stroke="#60a5fa" strokeWidth={2}
        markerEnd="url(#arrowBlue)"
      />

      {/* Ball */}
      <circle cx={x} cy={y} r={7} fill="#f59e0b" />
    </g>
  )
}

function PredictionArc({ v0, thetaDeg }: { v0: number; thetaDeg: number }) {
  const { t, isPlaying } = useSimState()
  if (isPlaying || t > 0.05) return null
  return (
    <path
      d={buildPath(v0, thetaDeg)}
      fill="none"
      stroke="#2e2a27"
      strokeWidth={1.5}
      strokeDasharray="3 6"
    />
  )
}

function TracePath({ v0, thetaDeg }: { v0: number; thetaDeg: number }) {
  const { t } = useSimState()
  const steps = 80
  const tf = timeOfFlight(v0, thetaDeg)
  const pts = Array.from({ length: steps + 1 }, (_, i) => {
    const ti = (i / steps) * t
    if (ti > tf) return null
    return `${px(xPos(ti, v0, thetaDeg)).toFixed(1)},${py(yPos(ti, v0, thetaDeg)).toFixed(1)}`
  }).filter(Boolean)
  if (pts.length < 2) return null
  return <polyline points={pts.join(' ')} fill="none" stroke="#f59e0b" strokeWidth={2} opacity={0.7} />
}

function Annotations({ v0, thetaDeg }: { v0: number; thetaDeg: number }) {
  const tf = timeOfFlight(v0, thetaDeg)
  const R = xPos(tf, v0, thetaDeg)
  const peakT = tf / 2
  const peakH = yPos(peakT, v0, thetaDeg)
  const rPx = px(R)
  const peakPx = px(xPos(peakT, v0, thetaDeg))
  const peakPy = py(peakH)

  return (
    <g>
      {/* Peak height line */}
      <line x1={OX} y1={peakPy} x2={peakPx} y2={peakPy} stroke="#a78bfa" strokeWidth={1} strokeDasharray="4 3" />
      <line x1={peakPx} y1={peakPy} x2={peakPx} y2={OY} stroke="#a78bfa" strokeWidth={1} strokeDasharray="4 3" />
      <text x={OX - 4} y={peakPy + 4} fill="#a78bfa" fontSize={11} textAnchor="end">
        h = {peakH.toFixed(1)}m
      </text>

      {/* Range marker */}
      <line x1={OX} y1={OY + 18} x2={rPx} y2={OY + 18} stroke="#f59e0b" strokeWidth={1.5} />
      <line x1={OX} y1={OY + 12} x2={OX} y2={OY + 24} stroke="#f59e0b" strokeWidth={1.5} />
      <line x1={rPx} y1={OY + 12} x2={rPx} y2={OY + 24} stroke="#f59e0b" strokeWidth={1.5} />
      <text x={(OX + rPx) / 2} y={OY + 34} fill="#f59e0b" fontSize={11} textAnchor="middle">
        R = {R.toFixed(1)} m
      </text>

      {/* Time of flight */}
      <text x={(OX + rPx) / 2} y={OY + 48} fill="#78716c" fontSize={10} textAnchor="middle">
        t_flight = {tf.toFixed(2)} s
      </text>
    </g>
  )
}

const ANGLES = [15, 30, 45, 60, 75]
const ANGLE_COLORS: Record<number, string> = {
  15: '#94a3b8', 30: '#60a5fa', 45: '#f59e0b', 60: '#4ade80', 75: '#f472b6'
}

function MultipleTrajectories({ v0 }: { v0: number }) {
  return (
    <g>
      {ANGLES.map(a => (
        <path
          key={a}
          d={buildPath(v0, a)}
          fill="none"
          stroke={ANGLE_COLORS[a]}
          strokeWidth={a === 45 ? 2.5 : 1.5}
          opacity={a === 45 ? 1 : 0.6}
        />
      ))}
      {/* Legend */}
      {ANGLES.map((a, i) => (
        <g key={a} transform={`translate(${W - 110}, ${40 + i * 18})`}>
          <line x1={0} y1={0} x2={18} y2={0} stroke={ANGLE_COLORS[a]} strokeWidth={a === 45 ? 2.5 : 1.5} />
          <text x={22} y={4} fill={ANGLE_COLORS[a]} fontSize={11}>
            {a}° {a === 45 ? '(max range)' : ''}
          </text>
        </g>
      ))}
    </g>
  )
}

// ── Controls (rendered outside SVG via Scene's controls prop) ───

function ParamControls({
  v0, setV0, thetaDeg, setThetaDeg, currentReveal
}: {
  v0: number; setV0: (v: number) => void
  thetaDeg: number; setThetaDeg: (v: number) => void
  currentReveal: number
}) {
  if (currentReveal < 1) return null

  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="text-stone-400 text-xs flex justify-between mb-1">
          <span>Launch speed</span>
          <span className="text-stone-200 font-medium">{v0} m/s</span>
        </label>
        <input
          type="range" min={5} max={25} step={1} value={v0}
          onChange={e => setV0(Number(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </div>
      <div>
        <label className="text-stone-400 text-xs flex justify-between mb-1">
          <span>Launch angle</span>
          <span className="text-stone-200 font-medium">{thetaDeg}°</span>
        </label>
        <input
          type="range" min={10} max={80} step={1} value={thetaDeg}
          onChange={e => setThetaDeg(Number(e.target.value))}
          className="w-full accent-amber-400 cursor-pointer"
        />
      </div>
    </div>
  )
}

// ── Main Simulation component ───────────────────────────────────

export default function ProjectileSimulation() {
  const [v0, setV0] = useState(15)
  const [thetaDeg, setThetaDeg] = useState(45)
  const [showAll, setShowAll] = useState(false)

  const thetaRad = (thetaDeg * Math.PI) / 180
  const vx = v0 * Math.cos(thetaRad)
  const vy = v0 * Math.sin(thetaRad)
  const tf = useMemo(() => timeOfFlight(v0, thetaDeg), [v0, thetaDeg])
  const resetKey = `${v0}-${thetaDeg}`

  // Velocity vector end points (from origin, scaled)
  const vEndX = px(vx * 0.6)
  const vEndY = py(vy * 0.6)
  const vxEndX = px(vx * 0.6)
  const vxEndY = py(0)
  const vyEndX = px(0)
  const vyEndY = py(vy * 0.6)

  return (
    <Scene
      viewBox={`0 0 ${W} ${H}`}
      duration={tf}
      totalLayers={TOTAL_LAYERS}
      autoPlayAtReveal={4}
      resetKey={resetKey}
      renderControls={(currentReveal) => (
        <ControlsWrapper
          v0={v0} setV0={setV0}
          thetaDeg={thetaDeg} setThetaDeg={setThetaDeg}
          showAll={showAll} setShowAll={setShowAll}
          currentReveal={currentReveal}
        />
      )}
    >
      {/* Base fill */}
      <rect x={0} y={0} width={W} height={H} fill="none" />

      {/* ── Grid infrastructure (always visible) ── */}
      {/* Horizontal gridlines at 2m, 4m, 6m height */}
      {[2, 4, 6].map(m => (
        <g key={`hgrid-${m}`}>
          <line
            x1={OX} y1={py(m)} x2={W - 16} y2={py(m)}
            stroke="#1f1c1a" strokeWidth={1}
          />
          <text
            x={OX - 8} y={py(m) + 3.5}
            fill="#33302e" fontSize={8.5}
            textAnchor="end"
            fontFamily="JetBrains Mono, Menlo, monospace"
          >
            {m}m
          </text>
        </g>
      ))}

      {/* Prediction arc — shown only at t=0, before sim plays */}
      <PredictionArc v0={v0} thetaDeg={thetaDeg} />

      {/* SVG defs */}
      <defs>
        <marker id="arrowAmber" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
          <path d="M0,0 L0,6 L8,3 z" fill="#f59e0b" />
        </marker>
        <marker id="arrowGreen" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
          <path d="M0,0 L0,6 L8,3 z" fill="#4ade80" />
        </marker>
        <marker id="arrowBlue" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
          <path d="M0,0 L0,6 L8,3 z" fill="#60a5fa" />
        </marker>
        <marker id="arrowRed" markerWidth={8} markerHeight={8} refX={6} refY={3} orient="auto">
          <path d="M0,0 L0,6 L8,3 z" fill="#f87171" />
        </marker>
        <linearGradient id="groundGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d3834" stopOpacity="1" />
          <stop offset="100%" stopColor="#1c1917" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* ── Layer 0: Setup ── */}
      <Layer revealAt={0}>
        {/* Ground hatch fill — subtle gradient strip below ground line */}
        <rect x={OX - 10} y={OY} width={W - OX + 10 - 20} height={6}
              fill="url(#groundGrad)" opacity={0.6} />
        {/* Ground line */}
        <line x1={OX - 10} y1={OY} x2={W - 20} y2={OY} stroke="#3d3834" strokeWidth={1.5} />

        {/* Distance tick marks */}
        {[50, 100, 150, 200, 250, 300].map(m => (
          <g key={m}>
            <line x1={px(m)} y1={OY} x2={px(m)} y2={OY + 5}
                  stroke="#302c29" strokeWidth={1} />
            <text x={px(m)} y={OY + 15}
                  fill="#3d3834" fontSize={8.5} textAnchor="middle"
                  fontFamily="JetBrains Mono, Menlo, monospace">
              {m}m
            </text>
          </g>
        ))}
        {/* Origin label */}
        <text x={OX} y={OY + 15}
              fill="#44403c" fontSize={8.5} textAnchor="middle"
              fontFamily="JetBrains Mono, Menlo, monospace">
          0
        </text>

        {/* Static ball at origin */}
        <circle cx={OX} cy={OY} r={6} fill="#57534e" />
        <circle cx={OX} cy={OY} r={6} fill="none" stroke="#78716c" strokeWidth={1} />
      </Layer>

      {/* ── Layer 1: Initial velocity vector ── */}
      <Layer revealAt={1}>
        <Isolatable
          id="velocity-vector"
          label="Launch velocity (v₀)"
          explanation={`The ball's initial speed and direction. v₀ = ${v0} m/s at θ = ${thetaDeg}°. The angle determines how the speed is split between horizontal and vertical motion.`}
        >
          {/* Angle arc */}
          <path
            d={`M ${OX + 30} ${OY} A 30 30 0 0 0 ${OX + 30 * Math.cos(thetaRad)} ${OY - 30 * Math.sin(thetaRad)}`}
            fill="none" stroke="#78716c" strokeWidth={1}
          />
          <text
            x={OX + 36 * Math.cos(thetaRad / 2)}
            y={OY - 36 * Math.sin(thetaRad / 2) + 4}
            fill="#78716c" fontSize={11} textAnchor="middle"
          >
            {thetaDeg}°
          </text>
          {/* Velocity vector */}
          <line
            x1={OX} y1={OY}
            x2={vEndX} y2={vEndY}
            stroke="#f59e0b" strokeWidth={3}
            markerEnd="url(#arrowAmber)"
          />
          <text x={vEndX + 8} y={vEndY - 5} fill="#f59e0b" fontSize={12} fontWeight="600">
            v₀ = {v0}m/s
          </text>
        </Isolatable>
      </Layer>

      {/* ── Layer 2: Velocity components ── */}
      <Layer revealAt={2}>
        {/* Dashed construction lines */}
        <line x1={OX} y1={vEndY} x2={vEndX} y2={vEndY} stroke="#3f3f46" strokeWidth={1} strokeDasharray="4 3" />
        <line x1={vxEndX} y1={OY} x2={vxEndX} y2={vEndY} stroke="#3f3f46" strokeWidth={1} strokeDasharray="4 3" />

        <Isolatable
          id="vx-component"
          label="Horizontal component (vₓ)"
          explanation={`vₓ = v₀ cos(θ) = ${vx.toFixed(1)} m/s. This never changes during flight — there's no horizontal force to slow it down.`}
        >
          <line x1={OX} y1={OY} x2={vxEndX} y2={vxEndY} stroke="#4ade80" strokeWidth={2.5} markerEnd="url(#arrowGreen)" />
          <text x={(OX + vxEndX) / 2} y={OY + 18} fill="#4ade80" fontSize={11} textAnchor="middle">
            vₓ = {vx.toFixed(1)} m/s
          </text>
        </Isolatable>

        <Isolatable
          id="vy-component"
          label="Vertical component (vᵧ)"
          explanation={`vᵧ = v₀ sin(θ) = ${vy.toFixed(1)} m/s initially. This decreases by 9.8 m/s every second as gravity pulls it down.`}
        >
          <line x1={OX} y1={OY} x2={vyEndX} y2={vyEndY} stroke="#60a5fa" strokeWidth={2.5} markerEnd="url(#arrowBlue)" />
          <text x={OX - 8} y={(OY + vyEndY) / 2} fill="#60a5fa" fontSize={11} textAnchor="end">
            vᵧ = {vy.toFixed(1)} m/s
          </text>
        </Isolatable>
      </Layer>

      {/* ── Layer 3: Gravity vector ── */}
      <Layer revealAt={3}>
        <Isolatable
          id="gravity-vector"
          label="Gravity (g)"
          explanation="A constant downward acceleration of 9.8 m/s². It acts only on vertical motion — it has zero effect on vₓ. This is why horizontal and vertical motion are independent."
        >
          <line
            x1={OX - 30} y1={OY - 80}
            x2={OX - 30} y2={OY - 30}
            stroke="#f87171" strokeWidth={2.5}
            markerEnd="url(#arrowRed)"
          />
          <text x={OX - 45} y={OY - 56} fill="#f87171" fontSize={11} textAnchor="middle">g</text>
          <text x={OX - 45} y={OY - 44} fill="#f87171" fontSize={10} textAnchor="middle">9.8 m/s²</text>
        </Isolatable>
      </Layer>

      {/* ── Layer 4: Trajectory (animated) ── */}
      <Layer revealAt={4}>
        <TracePath v0={v0} thetaDeg={thetaDeg} />
        <AnimatedBall v0={v0} thetaDeg={thetaDeg} />
      </Layer>

      {/* ── Layer 5: Annotations ── */}
      <Layer revealAt={5}>
        <Annotations v0={v0} thetaDeg={thetaDeg} />
      </Layer>

      {/* ── Layer 6: Multiple trajectories ── */}
      <Layer revealAt={6}>
        {showAll && <MultipleTrajectories v0={v0} />}
      </Layer>
    </Scene>
  )
}

function ControlsWrapper({
  v0, setV0, thetaDeg, setThetaDeg, showAll, setShowAll, currentReveal
}: {
  v0: number; setV0: (v: number) => void
  thetaDeg: number; setThetaDeg: (v: number) => void
  showAll: boolean; setShowAll: (v: boolean) => void
  currentReveal: number
}) {
  return (
    <div className="space-y-3">
      <ParamControls
        v0={v0} setV0={setV0}
        thetaDeg={thetaDeg} setThetaDeg={setThetaDeg}
        currentReveal={currentReveal}
      />
      {currentReveal >= 6 && (
        <button
          onClick={() => setShowAll(!showAll)}
          className={`text-xs px-3 py-1.5 rounded border transition-colors ${
            showAll
              ? 'border-amber-400/50 text-amber-400 bg-amber-400/10'
              : 'border-stone-700 text-stone-400 hover:border-stone-500'
          }`}
        >
          {showAll ? 'Hide' : 'Show'} all angles (15°–75°)
        </button>
      )}
    </div>
  )
}
