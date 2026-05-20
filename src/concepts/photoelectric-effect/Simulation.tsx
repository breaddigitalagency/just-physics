import { useState } from 'react'
import MultiScene from '@/components/sim-engine/MultiScene'
import SubScene from '@/components/sim-engine/SubScene'
import Layer from '@/components/sim-engine/Layer'
import Isolatable from '@/components/sim-engine/Isolatable'
import PresetSelector from '@/components/sim-engine/PresetSelector'
import { useSimState } from '@/components/sim-engine/SimContext'
import { useParticleStream } from '@/components/sim-engine/useParticleStream'

// ── Physical constants ─────────────────────────────────────────
const H_EV = 4.136e-15   // Planck's constant in eV·s
const MIN_F = 4.0e14     // 400 THz — visible violet lower bound
const MAX_F = 12.0e14    // 1200 THz — deep UV upper bound
const TOTAL_LAYERS = 7

// ── Materials ─────────────────────────────────────────────────
type Material = { phi: number; label: string }
const MATERIALS: Record<string, Material> = {
  sodium: { phi: 2.28, label: 'Sodium (Na)' },
  zinc:   { phi: 4.33, label: 'Zinc (Zn)'   },
  copper: { phi: 4.70, label: 'Copper (Cu)' },
}

// ── Apparatus SVG layout ──────────────────────────────────────
const AW = 580; const AH = 440
const PLATE_X  = 380; const PLATE_Y1 = 120; const PLATE_Y2 = 320
const SOURCE_X =  80; const SOURCE_Y  = 220
const PHOTON_TRAVEL     = PLATE_X - SOURCE_X - 20
const PHOTON_SPEED      = 200
const PHOTON_TRAVEL_TIME = PHOTON_TRAVEL / PHOTON_SPEED   // ≈ 1.4 s

// ── Graph SVG layout ─────────────────────────────────────────
// Graph SubScene: 280 × 440
const GW = 280; const GH = 440
const GX0 = 52; const GY0 = 32      // graph area top-left
const GXW = 198; const GYH = 196    // graph area width / height
const GX1 = GX0 + GXW               // right edge of graph area
const GY1 = GY0 + GYH               // bottom edge (= KE = KE_MIN_SHOW)

// KE axis range (eV): show negative extrapolation
const KE_MAX_SHOW =  3.8
const KE_MIN_SHOW = -2.5
const KE_RANGE = KE_MAX_SHOW - KE_MIN_SHOW

// Map frequency → graph x
function gx(f: number) {
  return GX0 + ((f - MIN_F) / (MAX_F - MIN_F)) * GXW
}
// Map KE (eV) → graph y; KE_MAX_SHOW → GY0 (top), KE_MIN_SHOW → GY1 (bottom)
function gy(ke: number) {
  return GY1 - ((ke - KE_MIN_SHOW) / KE_RANGE) * GYH
}
// y-position of the KE=0 baseline
const GY_ZERO = gy(0)

// Frequency → photon colour (physically meaningful visible spectrum)
function freqToColor(f: number): string {
  const t = (f - MIN_F) / (MAX_F - MIN_F)
  if (t < 0.15) return '#ff4444'
  if (t < 0.35) return '#ff8800'
  if (t < 0.50) return '#ffee00'
  if (t < 0.65) return '#44cc44'
  if (t < 0.80) return '#4488ff'
  return '#bb44ff'
}

// ── Notebook aesthetic tokens ─────────────────────────────────
const INK     = '#1A2438'
const INK_SEC = '#4A5568'
const INK_LT  = '#8B96A8'
const PEN_RED = '#B91C1C'
const PAPER_D = '#EBE3D0'
const HAND    = 'Caveat, cursive'
const SERIF   = 'Newsreader, Georgia, serif'

// ── Sub-components ────────────────────────────────────────────

/** Photons flying from source to plate */
function Photons({ frequency, intensity }: { frequency: number; intensity: number }) {
  const photons = useParticleStream({ rate: intensity, travelTime: PHOTON_TRAVEL_TIME })
  const color   = freqToColor(frequency)
  return (
    <g>
      {photons.map(p => {
        const x = SOURCE_X + 20 + p.phase * PHOTON_TRAVEL
        return <circle key={p.id} cx={x} cy={SOURCE_Y} r={5} fill={color} opacity={0.9} />
      })}
    </g>
  )
}

/**
 * Electrons ejected from the plate when frequency ≥ threshold.
 *
 * Bug fix: hooks are always called unconditionally (no early return before hook calls).
 * Electron positions are computed deterministically from sim time t, analogous to
 * useParticleStream for photons — no second particle stream is needed.
 *
 * Impact check applied at impact time (current frequency), per spec.
 */
function EjectedElectrons({
  frequency, intensity, phi,
}: {
  frequency: number; intensity: number; phi: number
}) {
  // ALL hooks called first — no conditional returns before this point.
  const { t } = useSimState()

  const keMax          = Math.max(0, H_EV * frequency - phi)
  const aboveThreshold = H_EV * frequency >= phi   // >= so boundary case ejects with KE=0

  // Speed px/s: proportional to sqrt(KE) so barely-above-threshold is visibly slow,
  // well-above is visibly fast. Scale: KE=0 → 35 px/s, KE≈3 eV → ~80 px/s.
  const speed = 35 + Math.sqrt(keMax) * 26

  // Electron lifetime (seconds before fade-out)
  const LIFETIME = 2.0

  // Deterministically compute all in-flight electrons.
  // Electron i was emitted when photon i reached the plate, i.e. at:
  //   t_emit(i) = i / intensity + PHOTON_TRAVEL_TIME
  // Visible when: 0 ≤ t − t_emit ≤ LIFETIME
  //   → t − LIFETIME − PHOTON_TRAVEL_TIME ≤ i/intensity ≤ t − PHOTON_TRAVEL_TIME
  const electrons: { id: number; cx: number; cy: number; opacity: number }[] = []

  if (aboveThreshold && intensity > 0 && t >= PHOTON_TRAVEL_TIME) {
    const iMin = Math.max(0, Math.ceil((t - LIFETIME - PHOTON_TRAVEL_TIME) * intensity))
    const iMax = Math.floor((t - PHOTON_TRAVEL_TIME) * intensity)

    for (let i = iMin; i <= iMax; i++) {
      const tEmit = i / intensity + PHOTON_TRAVEL_TIME
      const age   = t - tEmit
      if (age < 0 || age > LIFETIME) continue

      // Two independent hash values for spread and plate position
      const h1 = Math.abs((i * 1664525  + 1013904223) & 0x7fffffff)
      const h2 = Math.abs((i * 22695477 + 1          ) & 0x7fffffff)

      // y-spread: ±10% of x-velocity, as a random fraction
      const yFrac  = (h1 % 10000) / 10000 - 0.5   // [−0.5, 0.5]
      const plateFr = (h2 % 10000) / 10000          // [0, 1] along plate height

      const startY = PLATE_Y1 + plateFr * (PLATE_Y2 - PLATE_Y1)
      const vx = speed
      const vy = speed * yFrac * 0.2                // ±10% of vx

      const cx      = PLATE_X + 8 + vx * age
      const cy      = startY + vy * age
      const opacity = Math.max(0, 1 - age / LIFETIME)

      electrons.push({ id: i, cx, cy, opacity })
    }
  }

  return (
    <g>
      {electrons.map(e => (
        <circle key={e.id} cx={e.cx} cy={e.cy} r={3.5} fill={INK} opacity={e.opacity} />
      ))}
    </g>
  )
}

/** Static apparatus: source, plate, ammeter circuit */
function Apparatus({
  frequency, intensity, phi,
}: {
  frequency: number; intensity: number; phi: number
}) {
  const { t } = useSimState()
  const color          = freqToColor(frequency)
  const aboveThreshold = H_EV * frequency >= phi
  const keMax          = Math.max(0, H_EV * frequency - phi)

  // Rolling ammeter: count electrons ejected in the last 2 seconds, divide by 2.
  let ammeterReading = '0.0'
  if (aboveThreshold && intensity > 0 && t >= PHOTON_TRAVEL_TIME) {
    const W = 2
    const iMin = Math.max(0, Math.ceil((t - W - PHOTON_TRAVEL_TIME) * intensity))
    const iMax = Math.floor((t - PHOTON_TRAVEL_TIME) * intensity)
    const count = Math.max(0, iMax - iMin + 1)
    ammeterReading = (count / W).toFixed(1)
  }

  const MID_X = (PLATE_X + SOURCE_X) / 2

  return (
    <g>
      {/* Ammeter circuit wire — ink stroke */}
      <polyline
        points={`
          ${PLATE_X + 8},${PLATE_Y1 + 40}
          ${PLATE_X + 42},${PLATE_Y1 + 40}
          ${PLATE_X + 42},${AH - 58}
          ${SOURCE_X},${AH - 58}
          ${SOURCE_X},${PLATE_Y2 - 40}
          ${PLATE_X - 8},${PLATE_Y2 - 40}
        `}
        fill="none" stroke={`rgba(26,36,56,0.28)`} strokeWidth={2}
      />

      {/* Ammeter circle */}
      <circle cx={MID_X} cy={AH - 58} r={18} fill={PAPER_D} stroke={INK_SEC} strokeWidth={1.5} />
      <text x={MID_X} y={AH - 54} fill={INK} fontSize={11} textAnchor="middle"
        fontFamily={SERIF} fontWeight="500">A</text>

      {/* Light source */}
      <Isolatable
        id="light-source"
        label="Light source"
        explanation="Emits photons. Frequency = colour. Intensity = number of photons per second. These two properties are completely independent of each other."
      >
        <rect x={SOURCE_X - 26} y={SOURCE_Y - 30} width={52} height={60} rx={4}
          fill={PAPER_D} stroke={color} strokeWidth={1.5} />
        <circle cx={SOURCE_X} cy={SOURCE_Y} r={10} fill={color} opacity={0.9} />
        <text x={SOURCE_X} y={SOURCE_Y + 48} fill={INK_LT} fontSize={9}
          textAnchor="middle" fontFamily={HAND}>source</text>
      </Isolatable>

      {/* Metal plate */}
      <Isolatable
        id="metal-plate"
        label="Metal plate"
        explanation={`Electrons in the metal are bound by the work function φ = ${phi.toFixed(2)} eV. Any photon with energy ≥ φ can eject one electron. The threshold frequency is f₀ = φ/h.`}
      >
        <rect x={PLATE_X - 8} y={PLATE_Y1} width={16} height={PLATE_Y2 - PLATE_Y1}
          fill={INK_LT} stroke={INK_SEC} strokeWidth={1} rx={2} />
        <text x={PLATE_X + 20} y={SOURCE_Y + 4} fill={INK_LT} fontSize={9}
          fontFamily={HAND}>metal</text>
      </Isolatable>

      {/* Work function annotation — layer 5+ */}
      <Layer revealAt={5}>
        <line x1={PLATE_X - 36} y1={SOURCE_Y - 20} x2={PLATE_X - 14} y2={SOURCE_Y - 20}
          stroke={PEN_RED} strokeWidth={1} strokeDasharray="3 2" />
        <Isolatable
          id="work-function"
          label="Work function (φ)"
          explanation={`An energy 'tax' specific to each metal — the minimum energy an electron needs to escape. φ = ${phi.toFixed(2)} eV for this material. Different metals bind their electrons more or less tightly.`}
        >
          <text x={PLATE_X - 40} y={SOURCE_Y - 24} fill={PEN_RED} fontSize={10}
            textAnchor="end" fontFamily={HAND}>
            φ = {phi.toFixed(2)} eV
          </text>
        </Isolatable>
      </Layer>

      {/* Live E and KE readouts — layer 5+ */}
      <Layer revealAt={5}>
        <text x={20} y={30} fill={INK} fontSize={11} fontFamily={HAND}>
          E = hf = {(H_EV * frequency).toFixed(2)} eV
        </text>
        <text x={20} y={48} fill={keMax > 0 ? INK_SEC : PEN_RED} fontSize={11}
          fontFamily={HAND}>
          KE_max = {keMax > 0 ? keMax.toFixed(2) + ' eV' : '— (below threshold)'}
        </text>
      </Layer>

      {/* Ammeter readout — layer 4+ */}
      <Layer revealAt={4}>
        <Isolatable
          id="ammeter"
          label="Ammeter"
          explanation="Reads current — ejected electrons per second. Depends on intensity (number of photons) when above threshold, not on frequency. Below threshold, always reads zero."
        >
          <text x={MID_X} y={AH - 32} fill={INK_SEC} fontSize={10}
            textAnchor="middle" fontFamily={HAND}>
            {ammeterReading} e/s
          </text>
        </Isolatable>
      </Layer>

      {/* No-eject message — layer 3+, only shown when below threshold */}
      <Layer revealAt={2}>
        {!aboveThreshold && (
          <text x={PLATE_X - 16} y={PLATE_Y1 - 12} fill={PEN_RED} fontSize={10}
            textAnchor="end" fontFamily={HAND}>
            absorbed — no ejection
          </text>
        )}
      </Layer>
    </g>
  )
}

/**
 * KE vs frequency graph — notebook aesthetic.
 *
 * Bug fix: this is now rendered by GraphPanel which switches between this and
 * the placeholder. The placeholder is no longer a sibling Layer that paints over
 * this component's content.
 */
function KEGraph({
  frequency, phi, aboveThreshold,
}: {
  frequency: number; phi: number; aboveThreshold: boolean
}) {
  const f0 = phi / H_EV

  // ── Dashed extrapolation line: from (MIN_F, KE@MIN_F) to (f0, 0) ──
  const dashPts: string[] = []
  const dashSteps = 30
  for (let i = 0; i <= dashSteps; i++) {
    const f  = MIN_F + (i / dashSteps) * (f0 - MIN_F)
    const ke = H_EV * f - phi   // negative below f0
    const px = gx(f)
    const py = gy(ke)
    // Clamp to visible graph area
    if (py >= GY0 && py <= GY1 + 10) dashPts.push(`${px.toFixed(1)},${py.toFixed(1)}`)
  }

  // ── Solid line: from (f0, 0) to (MAX_F, KE@MAX_F) ──
  const solidPts: string[] = []
  const solidSteps = 40
  for (let i = 0; i <= solidSteps; i++) {
    const f  = f0 + (i / solidSteps) * (MAX_F - f0)
    const ke = H_EV * f - phi
    solidPts.push(`${gx(f).toFixed(1)},${gy(ke).toFixed(1)}`)
  }

  // ── Current frequency marker ──
  const mf  = Math.max(MIN_F, Math.min(MAX_F, frequency))
  const mKE = H_EV * mf - phi
  const mx  = gx(mf)
  const my  = aboveThreshold ? gy(mKE) : GY_ZERO

  // ── Axis tick marks ──
  const fTicks = [4, 6, 8, 10, 12]  // ×10¹⁴ Hz
  const keTicks = [-2, -1, 0, 1, 2, 3]  // eV

  const f0x = gx(f0)

  return (
    <g>
      {/* KE=0 baseline (faint) */}
      <line x1={GX0} y1={GY_ZERO} x2={GX1} y2={GY_ZERO}
        stroke={INK} strokeWidth={0.5} strokeOpacity={0.15} />

      {/* No-ejection region fill (below f0, above zero) */}
      <rect
        x={GX0} y={GY_ZERO}
        width={Math.max(0, f0x - GX0)} height={GY1 - GY_ZERO}
        fill={PEN_RED} opacity={0.06}
      />

      {/* Dashed extrapolation below f0 */}
      {dashPts.length > 1 && (
        <polyline points={dashPts.join(' ')} fill="none"
          stroke={INK_LT} strokeWidth={1.5} strokeDasharray="5 4" />
      )}

      {/* Solid line above f0 */}
      <Isolatable
        id="ke-graph-line"
        label="KE_max vs frequency"
        explanation="Slope = Planck's constant h. x-intercept = threshold frequency f₀. This straight line is Einstein's prediction — confirmed by Millikan. The wave model predicted no threshold and a different slope."
      >
        {solidPts.length > 1 && (
          <polyline points={solidPts.join(' ')} fill="none"
            stroke={INK} strokeWidth={2} />
        )}
      </Isolatable>

      {/* Threshold vertical line */}
      <line x1={f0x} y1={GY_ZERO} x2={f0x} y2={GY0 + 12}
        stroke={PEN_RED} strokeWidth={1} strokeDasharray="4 3" />
      <text x={f0x} y={GY0 + 8} fill={PEN_RED} fontSize={9}
        textAnchor="middle" fontFamily={HAND}>f₀</text>

      {/* Axes */}
      <line x1={GX0} y1={GY0} x2={GX0} y2={GY1} stroke={INK_SEC} strokeWidth={1.5} />
      <line x1={GX0} y1={GY_ZERO} x2={GX1} y2={GY_ZERO} stroke={INK_SEC} strokeWidth={1.5} />

      {/* X-axis tick marks and labels */}
      {fTicks.map(fTHz => {
        const x = gx(fTHz * 1e14)
        if (x < GX0 || x > GX1) return null
        return (
          <g key={fTHz}>
            <line x1={x} y1={GY_ZERO} x2={x} y2={GY_ZERO + 4}
              stroke={INK_SEC} strokeWidth={1} />
            <text x={x} y={GY_ZERO + 13} fill={INK_LT} fontSize={8}
              textAnchor="middle" fontFamily={HAND}>{fTHz}</text>
          </g>
        )
      })}

      {/* Y-axis tick marks and labels */}
      {keTicks.map(ke => {
        const y = gy(ke)
        if (y < GY0 || y > GY1) return null
        return (
          <g key={ke}>
            <line x1={GX0 - 4} y1={y} x2={GX0} y2={y}
              stroke={INK_SEC} strokeWidth={1} />
            <text x={GX0 - 7} y={y + 3} fill={INK_LT} fontSize={8}
              textAnchor="end" fontFamily={HAND}>{ke}</text>
          </g>
        )
      })}

      {/* Axis labels — Caveat handwriting */}
      <text x={(GX0 + GX1) / 2} y={GY_ZERO + 26} fill={INK_SEC} fontSize={9}
        textAnchor="middle" fontFamily={HAND}>
        frequency (×10¹⁴ Hz)
      </text>
      <text
        x={GX0 - 30} y={(GY0 + GY1) / 2}
        fill={INK_SEC} fontSize={9} textAnchor="middle" fontFamily={HAND}
        transform={`rotate(-90, ${GX0 - 30}, ${(GY0 + GY1) / 2})`}
      >
        KE_max (eV)
      </text>

      {/* Current frequency marker */}
      <circle
        cx={mx} cy={my} r={5}
        fill={aboveThreshold ? INK : 'none'}
        stroke={INK} strokeWidth={1.5}
      />
      {aboveThreshold && (
        <>
          <line x1={mx} y1={my} x2={mx} y2={GY_ZERO}
            stroke={INK} strokeWidth={1} strokeDasharray="3 2" opacity={0.4} />
          <text x={mx + 6} y={my - 4} fill={INK} fontSize={9} fontFamily={HAND}>
            {Math.max(0, mKE).toFixed(2)} eV
          </text>
        </>
      )}

      {/* Fig label */}
      <text x={GX0 + 2} y={GY1 + 40} fill={INK_LT} fontSize={9}
        fontFamily={HAND}>
        Fig. 2 — Einstein's photoelectric equation
      </text>

      {/* Independent confirmation note */}
      <g transform={`translate(${GX0}, ${GY1 + 55})`}>
        <rect x={0} y={0} width={GXW} height={72} rx={2}
          fill={PAPER_D} stroke={`rgba(26,36,56,0.15)`} strokeWidth={1} />
        <text x={GXW / 2} y={18} fill={INK_SEC} fontSize={9}
          textAnchor="middle" fontFamily={HAND}>Current depends on intensity</text>
        <text x={GXW / 2} y={32} fill={INK_SEC} fontSize={9}
          textAnchor="middle" fontFamily={HAND}>KE_max depends on frequency</text>
        <line x1={10} y1={42} x2={GXW - 10} y2={42}
          stroke={`rgba(26,36,56,0.15)`} strokeWidth={1} />
        <text x={GXW / 2} y={56} fill={INK_LT} fontSize={8}
          textAnchor="middle" fontFamily={HAND}>These two effects are independent</text>
      </g>
    </g>
  )
}

/**
 * GraphPanel: handles switching between the placeholder and the KEGraph.
 *
 * Bug fix: the previous implementation placed the placeholder Layer AFTER the
 * graph Layer in SVG document order, so the placeholder's full-size background
 * rect painted over the graph, making it invisible. This component reads
 * currentReveal from context and renders only one or the other — no layering issue.
 */
function GraphPanel({
  frequency, phi, aboveThreshold,
}: {
  frequency: number; phi: number; aboveThreshold: boolean
}) {
  const { currentReveal } = useSimState()

  if (currentReveal < 3) {
    return (
      <g>
        <text x={GW / 2} y={GH / 2 - 14} fill={INK_LT} fontSize={13}
          textAnchor="middle" fontFamily={HAND}>Graph appears</text>
        <text x={GW / 2} y={GH / 2 + 6} fill={INK_LT} fontSize={13}
          textAnchor="middle" fontFamily={HAND}>at threshold</text>
        <text x={GW / 2} y={GH / 2 + 26} fill={INK_LT} fontSize={10}
          textAnchor="middle" fontFamily={HAND}>(drag frequency above f₀)</text>
      </g>
    )
  }

  return (
    <KEGraph frequency={frequency} phi={phi} aboveThreshold={aboveThreshold} />
  )
}

/** Classical wave model — shown in layer 1 */
function ClassicalWave() {
  const { t } = useSimState()
  const pts: string[] = []
  for (let i = 0; i <= 200; i++) {
    const x = SOURCE_X + 20 + (i / 200) * (PLATE_X - SOURCE_X - 40)
    const y = SOURCE_Y + 18 * Math.sin((i / 200) * 10 * Math.PI - t * 8)
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`)
  }
  return (
    <g>
      <polyline points={pts.join(' ')} fill="none"
        stroke="#4488ff" strokeWidth={1.5} opacity={0.7} />
      <rect x={PLATE_X - 82} y={PLATE_Y1 - 62} width={134} height={50} rx={3}
        fill={PAPER_D} stroke={`rgba(26,36,56,0.20)`} strokeWidth={1} />
      <text x={PLATE_X - 82 + 67} y={PLATE_Y1 - 44} fill={INK_SEC} fontSize={9}
        textAnchor="middle" fontFamily={HAND}>Wave model predicts:</text>
      <text x={PLATE_X - 82 + 67} y={PLATE_Y1 - 29} fill={INK_SEC} fontSize={9}
        textAnchor="middle" fontFamily={HAND}>brighter → more energy → eject</text>
    </g>
  )
}

// ── Controls ──────────────────────────────────────────────────

type ControlsProps = {
  frequency:    number; setFrequency: (v: number) => void
  intensity:    number; setIntensity: (v: number) => void
  materialId:   string; setMaterial:  (id: string, mat: Material) => void
  currentReveal: number
  phi:           number
  aboveThreshold: boolean
}

function Controls({
  frequency, setFrequency,
  intensity, setIntensity,
  materialId, setMaterial,
  currentReveal, phi, aboveThreshold,
}: ControlsProps) {
  const f0 = phi / H_EV

  const labelStyle: React.CSSProperties = {
    fontFamily: HAND,
    fontSize:   '13px',
    color:      INK_LT,
    display:    'flex',
    justifyContent: 'space-between',
    marginBottom: '4px',
  }
  const valueStyle = (above: boolean): React.CSSProperties => ({
    fontWeight: 500,
    color: above ? INK_SEC : PEN_RED,
  })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {currentReveal >= 2 && (
        <div style={{ display: 'grid', gridTemplateColumns: currentReveal >= 4 ? '1fr 1fr' : '1fr', gap: '16px' }}>
          <div>
            <label style={labelStyle}>
              <span>Frequency</span>
              <span style={valueStyle(aboveThreshold)}>
                {(frequency / 1e14).toFixed(2)} × 10¹⁴ Hz {aboveThreshold ? '(above f₀)' : '(below f₀)'}
              </span>
            </label>
            <input
              type="range" min={MIN_F} max={MAX_F} step={0.05e14}
              value={frequency}
              onChange={e => setFrequency(Number(e.target.value))}
              style={{ width: '100%' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
              <span style={{ fontFamily: HAND, fontSize: '11px', color: INK_LT }}>400 THz</span>
              <span style={{ fontFamily: HAND, fontSize: '11px', color: PEN_RED }}>
                f₀ = {(f0 / 1e14).toFixed(2)} × 10¹⁴
              </span>
              <span style={{ fontFamily: HAND, fontSize: '11px', color: INK_LT }}>1200 THz</span>
            </div>
          </div>

          {currentReveal >= 4 && (
            <div>
              <label style={labelStyle}>
                <span>Intensity</span>
                <span style={{ fontWeight: 500, color: INK_SEC }}>
                  {intensity.toFixed(0)} photons/s
                </span>
              </label>
              <input
                type="range" min={1} max={10} step={0.5}
                value={intensity}
                onChange={e => setIntensity(Number(e.target.value))}
                style={{ width: '100%' }}
              />
            </div>
          )}
        </div>
      )}

      {currentReveal >= 5 && (
        <PresetSelector
          label="Material"
          presets={[
            { id: 'sodium', label: 'Na  φ=2.28 eV', values: MATERIALS.sodium },
            { id: 'zinc',   label: 'Zn  φ=4.33 eV', values: MATERIALS.zinc   },
            { id: 'copper', label: 'Cu  φ=4.70 eV', values: MATERIALS.copper  },
          ]}
          value={materialId}
          onChange={(id, values) => setMaterial(id, values as Material)}
        />
      )}
    </div>
  )
}

// ── Main component ────────────────────────────────────────────

export default function PhotoelectricSimulation() {
  const [frequency,  setFrequency]  = useState(5.5e14)
  const [intensity,  setIntensity]  = useState(4)
  const [materialId, setMaterialId] = useState('zinc')

  const phi            = MATERIALS[materialId].phi
  const aboveThreshold = H_EV * frequency >= phi
  const resetKey       = materialId

  function setMaterial(id: string, mat: Material) {
    setMaterialId(id)
    // If current frequency is above the new threshold, nudge it below
    if (H_EV * frequency > mat.phi) {
      setFrequency(mat.phi / H_EV * 0.85)
    }
  }

  return (
    <MultiScene
      duration={8}
      totalLayers={TOTAL_LAYERS}
      looping
      autoPlayAtReveal={2}
      resetKey={resetKey}
      renderControls={(currentReveal) => (
        <Controls
          frequency={frequency}     setFrequency={setFrequency}
          intensity={intensity}     setIntensity={setIntensity}
          materialId={materialId}   setMaterial={setMaterial}
          currentReveal={currentReveal}
          phi={phi}
          aboveThreshold={aboveThreshold}
        />
      )}
    >
      {/* ── Left SubScene: apparatus ─────────────────────────── */}
      <SubScene viewBox={`0 0 ${AW} ${AH}`} className="flex-1 min-w-0">

        {/* Layer 0: static apparatus outline */}
        <Layer revealAt={0}>
          <Apparatus frequency={frequency} intensity={0} phi={phi} />
          <text x={SOURCE_X}     y={SOURCE_Y - 46} fill={INK_LT} fontSize={11}
            textAnchor="middle" fontFamily={HAND}>light source</text>
          <text x={PLATE_X}      y={PLATE_Y1 - 12} fill={INK_LT} fontSize={11}
            textAnchor="middle" fontFamily={HAND}>metal plate</text>
          <text x={(PLATE_X + SOURCE_X) / 2} y={AH - 24} fill={INK_LT} fontSize={10}
            textAnchor="middle" fontFamily={HAND}>circuit (ammeter)</text>
        </Layer>

        {/* Layer 1: classical wave model prediction */}
        <Layer revealAt={1}>
          <ClassicalWave />
        </Layer>

        {/* Layer 2: discrete photons replace wave */}
        <Layer revealAt={2}>
          <Apparatus frequency={frequency} intensity={intensity} phi={phi} />
          <Photons frequency={frequency} intensity={intensity} />
        </Layer>

        {/* Layer 3: auto-reveals when frequency ≥ threshold.
            EjectedElectrons handles its own internal threshold check. */}
        <Layer revealAt={3} revealOn={() => aboveThreshold}>
          <EjectedElectrons frequency={frequency} intensity={intensity} phi={phi} />
        </Layer>

        {/* Layer 6: stopping voltage placeholder */}
        <Layer revealAt={6}>
          <text x={PLATE_X + 30} y={AH - 80} fill={INK_LT} fontSize={9}
            fontFamily={HAND}>V_stop</text>
        </Layer>
      </SubScene>

      {/* ── Right SubScene: KE vs frequency graph ────────────── */}
      <SubScene viewBox={`0 0 ${GW} ${GH}`} className="w-64 flex-shrink-0">
        {/*
          Bug fix: GraphPanel reads currentReveal directly from context and
          renders either the placeholder OR the graph — never both at once.
          The previous approach (two sibling Layers in SVG order) caused the
          placeholder's background rect to paint over the graph.
        */}
        <GraphPanel frequency={frequency} phi={phi} aboveThreshold={aboveThreshold} />
      </SubScene>
    </MultiScene>
  )
}
