import type { Equation, Question, Connection } from '@/lib/types'

export const equations: Equation[] = [
  {
    id: 'x-pos',
    latex: 'x(t) = v_0 \\cos\\theta \\cdot t',
    plainEnglish: 'Horizontal position grows steadily because nothing slows it down — no horizontal force means constant horizontal velocity.',
    symbols: [
      { symbol: 'x(t)', meaning: 'horizontal position at time t (m)' },
      { symbol: 'v_0', meaning: 'initial speed (m/s)' },
      { symbol: '\\theta', meaning: 'launch angle above horizontal' },
      { symbol: 't', meaning: 'time elapsed (s)' },
    ],
    marginNotes: [
      { symbol: 'v_0 \\cos\\theta', note: 'constant — nothing touches it horizontally' },
    ],
  },
  {
    id: 'y-pos',
    latex: 'y(t) = v_0 \\sin\\theta \\cdot t - \\tfrac{1}{2}g t^2',
    plainEnglish: 'Vertical position is initial upward speed minus the constant downward pull of gravity, accumulated over time.',
    symbols: [
      { symbol: 'y(t)', meaning: 'vertical position at time t (m)' },
      { symbol: 'v_0 \\sin\\theta', meaning: 'initial vertical velocity component (m/s)' },
      { symbol: 'g', meaning: 'gravitational acceleration ≈ 9.8 m/s²' },
    ],
    marginNotes: [
      { symbol: '\\tfrac{1}{2}g t^2', note: 'the gravity term — this is what makes it a parabola' },
      { symbol: 'g', note: '9.8 m/s² downward — always. Always.' },
    ],
  },
  {
    id: 'range',
    latex: 'R = \\frac{v_0^2 \\sin 2\\theta}{g}',
    plainEnglish: 'Range depends on the square of speed and is largest when sin(2θ) is largest — which is at θ = 45°, where sin(90°) = 1.',
    symbols: [
      { symbol: 'R', meaning: 'horizontal range (m)' },
      { symbol: 'v_0^2', meaning: 'speed squared — doubling speed quadruples range' },
      { symbol: '\\sin 2\\theta', meaning: 'peaks at 1 when θ = 45°' },
    ],
    marginNotes: [
      { symbol: '\\sin 2\\theta', note: 'peaks at θ = 45° — not 90°. Examiners test this.' },
      { symbol: 'v_0^2', note: 'speed squared. Double speed → 4× range.' },
    ],
    derivation: [
      {
        id: 'time-of-flight',
        narrative: 'First, find total flight time. The ball starts and lands at the same height, so the net vertical displacement is zero.',
        from: 'y = v_0 \\sin\\theta \\cdot T - \\tfrac{1}{2}g T^2 = 0',
        to: 'T = \\frac{2 v_0 \\sin\\theta}{g}',
      },
      {
        id: 'horizontal-distance',
        narrative: 'Horizontal displacement is simply constant horizontal speed multiplied by the time of flight.',
        from: 'R = v_0 \\cos\\theta \\cdot T = v_0 \\cos\\theta \\cdot \\frac{2 v_0 \\sin\\theta}{g}',
        to: 'R = \\frac{2 v_0^2 \\sin\\theta \\cos\\theta}{g}',
      },
      {
        id: 'double-angle',
        narrative: 'Apply the double-angle identity sin(2θ) = 2 sin θ cos θ to get the compact form.',
        from: 'R = \\frac{2 v_0^2 \\sin\\theta \\cos\\theta}{g}',
        to: 'R = \\frac{v_0^2 \\sin 2\\theta}{g}',
      },
    ],
  },
]

export const questions: Question[] = [
  {
    id: 'peak-acceleration',
    difficulty: 'easy',
    format: 'multipleChoice',
    prompt: 'A ball is thrown at an angle. At the very peak of its trajectory, what is its acceleration?',
    options: [
      {
        text: '9.8 m/s² downward',
        isCorrect: true,
        explanation: 'Correct. Gravity acts continuously and never switches off. At the peak, vertical velocity is zero but acceleration is still 9.8 m/s² downward — that\'s what\'s pulling the ball back down.',
      },
      {
        text: 'Zero — the ball is momentarily still',
        isCorrect: false,
        misconception: 'Confusing zero velocity with zero acceleration',
        explanation: 'At the peak, vertical velocity is zero — but acceleration is not. Acceleration is the rate of change of velocity, and gravity is still changing the velocity (from zero toward downward). The ball only "feels" still for an instant.',
      },
      {
        text: '9.8 m/s² upward, balancing gravity',
        isCorrect: false,
        misconception: 'Inventing an upward force at the peak',
        explanation: 'There is no upward force. Once the ball leaves your hand, the only force is gravity pulling down. The "upward" motion is purely momentum from the throw — it\'s not a force.',
      },
      {
        text: 'Decreasing toward zero as it slows down',
        isCorrect: false,
        misconception: 'Confusing changing speed with changing acceleration',
        explanation: 'Acceleration due to gravity is constant at 9.8 m/s² throughout the entire flight. It doesn\'t decrease as the ball slows — only velocity changes, acceleration stays fixed.',
      },
    ],
    simHighlight: { layerId: 'gravity', nodeIds: ['gravity-vector'] },
  },
  {
    id: 'horizontal-fall-time',
    difficulty: 'easy',
    format: 'multipleChoice',
    prompt: 'Two balls are launched horizontally from the same height — one at 5 m/s and one at 20 m/s. Which hits the ground first?',
    options: [
      {
        text: 'They hit the ground at exactly the same time',
        isCorrect: true,
        explanation: 'Correct. Horizontal and vertical motion are completely independent. Both balls fall under the same gravitational acceleration from the same height, so they take identical time to reach the ground. The faster ball just travels further horizontally.',
      },
      {
        text: 'The slow one (5 m/s) — it has less horizontal momentum pushing it forward',
        isCorrect: false,
        misconception: 'Thinking horizontal speed affects vertical fall time',
        explanation: 'Horizontal speed has absolutely no effect on vertical motion. The vertical motion (falling) depends only on gravity and initial vertical velocity — both balls have zero initial vertical velocity, so they fall identically.',
      },
      {
        text: 'The fast one (20 m/s) — it covers more distance and gravity has more time to pull it down',
        isCorrect: false,
        misconception: 'Confusing distance traveled with fall time',
        explanation: 'Fall time depends on height and vertical acceleration, not horizontal distance. The faster ball goes further but falls at the same rate.',
      },
    ],
  },
  {
    id: 'mass-independence',
    difficulty: 'easy',
    format: 'multipleChoice',
    prompt: 'If air resistance is ignored, does a heavier ball follow a different trajectory than an identical-but-lighter ball launched at the same speed and angle?',
    options: [
      {
        text: 'No — they follow identical paths',
        isCorrect: true,
        explanation: 'Correct. In the absence of air resistance, all objects fall with the same acceleration g = 9.8 m/s² regardless of mass. Gravity pulls harder on heavier objects, but heavier objects also take more force to accelerate — these effects cancel exactly. This is Galileo\'s insight.',
      },
      {
        text: 'Yes — the heavier ball falls faster',
        isCorrect: false,
        misconception: 'Heavier objects fall faster',
        explanation: 'This is one of the most persistent misconceptions in physics. Galileo disproved it ~400 years ago. Net acceleration = Force / Mass = mg / m = g. Mass cancels. Both balls accelerate at exactly g = 9.8 m/s².',
      },
      {
        text: 'Yes — the lighter ball is carried further by the same force',
        isCorrect: false,
        misconception: 'Confusing weight and acceleration',
        explanation: 'A lighter ball has less gravitational force on it, but it also has less inertia. These balance: a = F/m = mg/m = g. The path is identical.',
      },
    ],
  },
  {
    id: 'max-range-angle',
    difficulty: 'easy',
    format: 'multipleChoice',
    prompt: 'Ignoring air resistance and launching from flat ground, at what launch angle is the horizontal range maximised?',
    options: [
      {
        text: '45°',
        isCorrect: true,
        explanation: 'Correct. From R = v₀² sin(2θ) / g, the range is maximised when sin(2θ) is maximum. sin(2θ) = 1 when 2θ = 90°, i.e. θ = 45°. This is the perfect balance between getting height (for time) and horizontal speed (for distance).',
      },
      {
        text: '90° — maximum height means maximum time in the air',
        isCorrect: false,
        misconception: 'Maximising height maximises range',
        explanation: 'At 90° (straight up), all the initial velocity is vertical — horizontal velocity is zero. The ball goes straight up and comes straight down: range = 0. More time in the air doesn\'t help if you\'re not moving horizontally.',
      },
      {
        text: '60° — a steeper angle gives more hang time',
        isCorrect: false,
        misconception: 'Steeper is always better for range',
        explanation: 'At 60°, you get more hang time than 45° but much less horizontal velocity. The range formula R = v₀²sin(2θ)/g peaks at θ = 45°. Note: sin(2×60°) = sin(120°) = sin(60°) < sin(90°).',
      },
      {
        text: '30° — a flatter trajectory covers ground faster',
        isCorrect: false,
        misconception: 'Flatter is always better for range',
        explanation: 'At 30°, you have good horizontal velocity but very little hang time. Note that sin(2×30°) = sin(60°) = sin(2×60°), so 30° and 60° give the same range — both less than 45°.',
      },
    ],
  },

  // ── Medium ─────────────────────────────────────────────────────

  {
    id: 'range-speed-doubled',
    difficulty: 'medium',
    format: 'multipleChoice',
    prompt: 'A ball is launched at 45° with initial speed v₀. A second ball is launched at the same angle with speed 2v₀. How does the range of the second ball compare to the first?',
    options: [
      {
        text: 'Four times the range',
        isCorrect: true,
        explanation: 'Correct. R = v₀² sin(2θ) / g. If speed doubles, v₀² quadruples, so range increases by a factor of 4. This is why a small increase in muzzle velocity makes a large difference in artillery range.',
      },
      {
        text: 'Twice the range',
        isCorrect: false,
        misconception: 'Range is proportional to speed, not speed squared',
        explanation: 'Range scales with v₀², not v₀. Doubling the speed doubles both the horizontal and vertical velocity components — each contributes a factor of 2, giving 2 × 2 = 4 overall.',
      },
      {
        text: 'The same range — only angle matters',
        isCorrect: false,
        misconception: 'Angle alone determines range',
        explanation: 'Angle determines the shape of the trajectory but speed determines how far it goes. At the same angle, a faster ball travels in a geometrically similar but scaled-up parabola.',
      },
      {
        text: 'Eight times the range',
        isCorrect: false,
        misconception: 'Speed cubed in the range formula',
        explanation: 'Check the formula: R = v₀² sin(2θ) / g. The speed appears squared, not cubed. Doubling v₀ multiplies v₀² by 4, so range × 4.',
      },
    ],
  },
  {
    id: 'complementary-angles',
    difficulty: 'medium',
    format: 'multipleChoice',
    prompt: 'A ball launched at 30° and a ball launched at 60° (same speed, flat ground) land at the same spot. Why?',
    options: [
      {
        text: 'sin(2 × 30°) = sin(60°) = sin(120°) = sin(2 × 60°) — the double-angle terms are equal.',
        isCorrect: true,
        explanation: 'Correct. The range formula is R = v₀²sin(2θ)/g. sin(60°) = sin(120°) because sine is symmetric about 90°. Angles that add to 90° are called complementary and always give equal ranges.',
      },
      {
        text: 'They have the same horizontal speed component.',
        isCorrect: false,
        misconception: 'Equal horizontal components explain equal range',
        explanation: 'The horizontal components are cos(30°) and cos(60°), which are not equal — cos(30°) ≈ 0.87, cos(60°) = 0.5. The equal range comes from the double-angle identity, not equal horizontal speeds.',
      },
      {
        text: 'They spend the same time in the air.',
        isCorrect: false,
        misconception: 'Equal flight time explains equal range',
        explanation: 'Flight time depends on the vertical component: T = 2v₀sin(θ)/g. sin(30°) ≠ sin(60°), so they have different flight times. The 60° ball is in the air longer but moves horizontally more slowly — these two effects balance perfectly.',
      },
      {
        text: 'It is a coincidence for this specific speed.',
        isCorrect: false,
        misconception: 'Complementary angle symmetry is speed-dependent',
        explanation: 'This is always true for any speed, because the range formula R = v₀²sin(2θ)/g only depends on the product v₀²sin(2θ), and sin(2θ) = sin(180° − 2θ) for any θ.',
      },
    ],
  },
  {
    id: 'time-to-peak',
    difficulty: 'medium',
    format: 'multipleChoice',
    prompt: 'A ball is launched at speed v₀ at angle θ. Which expression gives the time to reach maximum height?',
    options: [
      {
        text: 't_\\text{peak} = v_0 \\sin\\theta / g',
        isCorrect: true,
        explanation: 'Correct. At the peak, vertical velocity is zero: v_y = v₀sinθ − gt = 0, so t = v₀sinθ / g. The horizontal motion plays no role.',
      },
      {
        text: 't_\\text{peak} = v_0 / g',
        isCorrect: false,
        misconception: 'Using total speed rather than vertical component',
        explanation: 'Only the vertical component of velocity reaches zero at the peak. The horizontal velocity is unchanged throughout. Use v_y = v₀sinθ, not total speed v₀.',
      },
      {
        text: 't_\\text{peak} = v_0 \\cos\\theta / g',
        isCorrect: false,
        misconception: 'Confusing horizontal and vertical components',
        explanation: 'v₀cosθ is the horizontal component, which stays constant — it never reaches zero. The vertical component v₀sinθ is what falls to zero at the peak.',
      },
      {
        text: 't_\\text{peak} = 2 v_0 \\sin\\theta / g',
        isCorrect: false,
        misconception: 'Using total flight time instead of time to peak',
        explanation: 'The expression 2v₀sinθ/g is the total flight time (from launch to landing). The peak is reached at exactly half this time: v₀sinθ/g.',
      },
    ],
  },
  {
    id: 'height-independence',
    difficulty: 'medium',
    format: 'multipleChoice',
    prompt: 'A ball is thrown horizontally from a cliff of height h. Which quantity determines how far from the base of the cliff it lands?',
    options: [
      {
        text: 'Both the height h and the initial horizontal speed v₀',
        isCorrect: true,
        explanation: 'Correct. Time of flight depends on height: T = √(2h/g). Horizontal range = v₀T = v₀√(2h/g). Both the height (via time) and horizontal speed (via distance per unit time) matter.',
      },
      {
        text: 'Only the height h — higher cliffs give more range',
        isCorrect: false,
        misconception: 'Height alone determines where the ball lands',
        explanation: 'Height determines how long the ball is in the air, but if v₀ = 0 (dropped straight down), horizontal range = 0 no matter how high the cliff. Both v₀ and h are needed.',
      },
      {
        text: 'Only the initial speed v₀ — faster means further',
        isCorrect: false,
        misconception: 'Horizontal speed alone determines range',
        explanation: 'Speed sets distance per second, but if the cliff is only 1 mm tall, the ball lands almost directly below no matter how fast it\'s thrown. Height determines the time available.',
      },
      {
        text: 'The mass of the ball',
        isCorrect: false,
        misconception: 'Heavier objects land closer',
        explanation: 'In the absence of air resistance, all masses follow identical parabolic paths. Mass cancels in both vertical (g = F/m = mg/m) and horizontal (no force) directions.',
      },
    ],
  },

  // ── Hard ───────────────────────────────────────────────────────

  {
    id: 'range-on-slope',
    difficulty: 'hard',
    format: 'multipleChoice',
    prompt: 'A ball is launched at 45° uphill on a slope that itself rises at 20° to the horizontal. The ball lands back on the slope. Is the range (along the slope) greater than, equal to, or less than the range on flat ground at the same speed?',
    options: [
      {
        text: 'Less — the slope shortens the effective flight time',
        isCorrect: true,
        explanation: 'Correct. On an upward slope, the ball reaches the slope surface sooner than it would reach flat ground — the ground "rises to meet it." The effective component of g along the slope is g cosα (where α = 20°) and gravity drags the ball back to the slope faster. The range formula on a slope gives R_slope = (2v₀²/g) · sin(θ−α)cos(θ) / cos²α, which is less than the flat-ground range at 45°.',
      },
      {
        text: 'Greater — the ball stays in the air longer going uphill',
        isCorrect: false,
        misconception: 'Uphill slope extends flight time',
        explanation: 'An uphill slope means the landing surface rises toward the ball — it intercepts the trajectory earlier than flat ground would. Flight time is reduced, not extended.',
      },
      {
        text: 'Equal — the 45° angle still optimises range',
        isCorrect: false,
        misconception: '45° is always optimal regardless of terrain',
        explanation: '45° is optimal for flat ground. On a slope at angle α, the optimum launch angle (measured from the slope) changes to 45° + α/2, so 55° from horizontal in this case. Launching at 45° from horizontal is suboptimal on an uphill slope.',
      },
      {
        text: 'Cannot tell without knowing the speed',
        isCorrect: false,
        misconception: 'The comparison is speed-dependent',
        explanation: 'The ratio of slope range to flat-ground range depends only on the slope angle and launch angle — not the speed. At fixed θ = 45° and α = 20°, slope range is always less.',
      },
    ],
  },
  {
    id: 'two-balls-cliff',
    difficulty: 'hard',
    format: 'multipleChoice',
    prompt: 'Ball A is thrown horizontally at 10 m/s from a 20 m cliff. Ball B is thrown horizontally at 20 m/s from the same cliff. What is the ratio of their speeds at the moment of impact?',
    options: [
      {
        text: 'The ratio is not 2:1 — B is faster but less than twice as fast as A.',
        isCorrect: false,
        misconception: 'Ratio of initial speeds equals ratio of impact speeds',
        explanation: 'Both balls gain the same vertical speed from falling the same height. At impact, vertical speed v_y = √(2gh) ≈ 19.8 m/s for both. Total impact speed: A ≈ √(10²+19.8²) ≈ 22.2 m/s, B ≈ √(20²+19.8²) ≈ 28.1 m/s. Ratio ≈ 1.27, not 2.',
      },
      {
        text: 'B is exactly twice as fast as A at impact.',
        isCorrect: false,
        misconception: 'Ratio of initial speeds carries through to impact',
        explanation: 'If v_y were zero, B would be twice A\'s speed. But both have the same vertical contribution at impact: v_y = √(2gh). This shared vertical component brings the ratio closer to 1.',
      },
      {
        text: 'They hit at the same speed — horizontal speed doesn\'t affect impact speed.',
        isCorrect: false,
        misconception: 'Horizontal and vertical motions are completely independent at impact',
        explanation: 'Horizontal and vertical motions are independent during flight, but impact speed is the vector magnitude: v = √(v_x² + v_y²). The horizontal components differ, so impact speeds differ.',
      },
      {
        text: 'B is faster, and the ratio depends on the cliff height.',
        isCorrect: true,
        explanation: 'Correct. Impact speed = √(v_x² + 2gh). As h → 0, the horizontal component dominates and the ratio approaches 2. As h → ∞, the vertical component dominates and the ratio approaches 1. For h = 20 m: A ≈ 22.2 m/s, B ≈ 28.1 m/s, ratio ≈ 1.27.',
      },
    ],
  },
  {
    id: 'vector-decomposition-hard',
    difficulty: 'hard',
    format: 'multipleChoice',
    prompt: 'At what point in its trajectory is the speed of a projectile (launched at angle θ < 90°) at a minimum, and what is that minimum speed?',
    options: [
      {
        text: 'At the peak; minimum speed = v₀ cos θ',
        isCorrect: true,
        explanation: 'Correct. At the peak, vertical velocity is zero — only the horizontal component remains. Since horizontal velocity is constant throughout, speed = v_x = v₀cosθ. This is always the minimum because any other point also has a nonzero vertical contribution.',
      },
      {
        text: 'At the peak; minimum speed = v₀ sin θ',
        isCorrect: false,
        misconception: 'Confusing horizontal and vertical components',
        explanation: 'v₀sinθ is the initial vertical component — it decreases to zero at the peak and then grows again (downward). The surviving component at the peak is the horizontal one: v₀cosθ.',
      },
      {
        text: 'Just before landing; the ball is decelerating',
        isCorrect: false,
        misconception: 'Projectile slows down just before landing',
        explanation: 'Just before landing (at the same height as launch), speed equals the launch speed v₀ — it\'s symmetric. In between, at the peak, speed is v₀cosθ < v₀. So the minimum occurs at the top, not at landing.',
      },
      {
        text: 'The speed never reaches a minimum — it decreases monotonically.',
        isCorrect: false,
        misconception: 'Projectile speed decreases throughout flight',
        explanation: 'Speed first decreases as the ball rises (vertical component falls), then increases as the ball descends. The minimum is at the peak, not at the end. The overall trend is not monotonic.',
      },
    ],
  },
]

export const connections: Connection[] = [
  {
    toConceptId: 'circular-motion',
    title: 'Circular Motion',
    description: 'A satellite in low orbit is in projectile motion that keeps missing the ground. The centripetal acceleration of a circular orbit is gravity — the same downward pull that curves a thrown ball\'s path.',
  },
  {
    toConceptId: 'energy-conservation',
    title: 'Conservation of Energy',
    description: 'Total mechanical energy is constant throughout the flight. At the peak, vertical KE is zero and PE is maximum. At launch and landing, all energy is kinetic.',
  },
  {
    toConceptId: 'newtons-second-law',
    title: 'Newton\'s Second Law',
    description: 'The vertical motion is F = ma with F = mg — the only force is gravity, giving a = g downward. Horizontally, F = 0 so a = 0 and velocity stays constant.',
  },
]
