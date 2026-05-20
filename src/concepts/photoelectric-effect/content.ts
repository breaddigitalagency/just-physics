import type { Equation, Question, Connection } from '@/lib/types'

export const equations: Equation[] = [
  {
    id: 'photon-energy',
    latex: 'E = hf',
    plainEnglish: 'Every photon carries an energy fixed entirely by its frequency. Brighter light means more photons — not more energetic photons.',
    symbols: [
      { symbol: 'E', meaning: 'photon energy (J or eV)' },
      { symbol: 'h', meaning: 'Planck\'s constant = 6.63 × 10⁻³⁴ J·s' },
      { symbol: 'f', meaning: 'frequency of light (Hz)' },
    ],
    marginNotes: [
      { symbol: 'h', note: 'Planck\'s constant — the universe\'s smallest action unit' },
      { symbol: 'f', note: 'frequency, not brightness. This is the whole point.' },
    ],
  },
  {
    id: 'photoelectric',
    latex: 'KE_{\\max} = hf - \\varphi',
    plainEnglish: 'The maximum kinetic energy of an ejected electron equals the photon\'s energy minus the cost of escaping the metal. If hf < φ, no electron escapes regardless of brightness.',
    symbols: [
      { symbol: 'KE_{\\max}', meaning: 'maximum kinetic energy of ejected electron (J or eV)' },
      { symbol: 'hf', meaning: 'photon energy' },
      { symbol: '\\varphi', meaning: 'work function — energy cost to escape the metal (J or eV)' },
    ],
    marginNotes: [
      { symbol: '\\varphi', note: 'the work function — escape cost. Different for every metal.' },
      { symbol: 'KE_{\\max}', note: 'max KE — most electrons escape with less than this' },
    ],
  },
  {
    id: 'threshold-frequency',
    latex: 'f_0 = \\frac{\\varphi}{h}',
    plainEnglish: 'The minimum frequency that can eject any electrons at all. Below f₀, no current flows no matter how bright the light.',
    symbols: [
      { symbol: 'f_0', meaning: 'threshold frequency (Hz)' },
      { symbol: '\\varphi', meaning: 'work function of the metal' },
      { symbol: 'h', meaning: 'Planck\'s constant' },
    ],
    derivation: [
      {
        id: 'ke-zero',
        narrative: 'At threshold, the photon has just enough energy to free the electron — it escapes with no kinetic energy left over.',
        from: 'KE_{\\max} = hf_0 - \\varphi = 0',
        to: 'hf_0 = \\varphi',
      },
      {
        id: 'solve-f0',
        narrative: 'Divide both sides by Planck\'s constant to isolate the threshold frequency.',
        from: 'hf_0 = \\varphi',
        to: 'f_0 = \\frac{\\varphi}{h}',
      },
    ],
  },
  {
    id: 'stopping-voltage',
    latex: 'eV_s = KE_{\\max}',
    plainEnglish: 'The reverse voltage needed to stop the fastest electrons. This lets you measure KE_max indirectly — you find the voltage at which current drops to zero.',
    symbols: [
      { symbol: 'e', meaning: 'elementary charge = 1.6 × 10⁻¹⁹ C' },
      { symbol: 'V_s', meaning: 'stopping voltage (V)' },
      { symbol: 'KE_{\\max}', meaning: 'maximum kinetic energy of ejected electrons' },
    ],
  },
]

export const questions: Question[] = [
  {
    id: 'intensity-threshold',
    difficulty: 'easy',
    format: 'multipleChoice',
    prompt: 'Red light is shone on a metal and no electrons are ejected. The experimenter increases the brightness of the red light tenfold. What happens?',
    options: [
      {
        text: 'Electrons begin ejecting once the brightness passes a threshold.',
        isCorrect: false,
        misconception: 'Total light energy overcomes the work function',
        explanation: 'Each individual red photon is still below the work function. Multiplying the number of underpowered photons doesn\'t give any single photon more energy.',
      },
      {
        text: 'Some electrons eject with low kinetic energy.',
        isCorrect: false,
        misconception: 'Photons can pool their energy',
        explanation: 'Photons interact with electrons one-to-one. Two weak photons cannot combine their energy to eject one electron.',
      },
      {
        text: 'Still no electrons are ejected.',
        isCorrect: true,
        explanation: 'Each photon\'s energy depends only on frequency (E = hf). Red photons individually lack the energy to overcome the work function, regardless of how many arrive.',
      },
      {
        text: 'Some spots on the metal eject electrons, others don\'t.',
        isCorrect: false,
        misconception: 'Localised intensity variations matter',
        explanation: 'The metal surface is uniform and every photon carries the same energy. The result is the same everywhere.',
      },
    ],
    simHighlight: { layerId: 'photon', nodeIds: ['single-photon'] },
  },
  {
    id: 'frequency-vs-intensity',
    difficulty: 'easy',
    format: 'multipleChoice',
    prompt: 'Blue light ejects electrons from a metal. The experimenter switches to a UV source of the same intensity. What changes?',
    options: [
      {
        text: 'More electrons eject per second.',
        isCorrect: false,
        misconception: 'Higher frequency means higher intensity',
        explanation: 'Same intensity means approximately the same photons per second — so the ejection rate stays roughly the same. Frequency changes per-photon energy, not the number of photons.',
      },
      {
        text: 'Electrons eject with higher KE_max; the rate of ejection stays roughly the same.',
        isCorrect: true,
        explanation: 'Same intensity ≈ same photons per second, but each UV photon carries more energy than a blue one (higher frequency). So each ejected electron gets more kinetic energy: KE_max = hf − φ increases.',
      },
      {
        text: 'Electrons eject with higher KE only.',
        isCorrect: false,
        misconception: 'Partially correct but incomplete',
        explanation: 'The KE_max increase is right, but the rate claim is missing. Since intensity (= number of photons/s) is the same, the number of ejected electrons per second stays roughly the same.',
      },
      {
        text: 'The metal heats up faster.',
        isCorrect: false,
        misconception: 'Photoelectric effect is a thermal process',
        explanation: 'The photoelectric effect is per-photon, not bulk heating. Each photon either ejects an electron or doesn\'t — the energy doesn\'t gradually warm the metal.',
      },
    ],
  },
  {
    id: 'exact-work-function',
    difficulty: 'easy',
    format: 'multipleChoice',
    prompt: 'A photon with energy exactly equal to the work function φ strikes the metal. What happens to the electron it hits?',
    options: [
      {
        text: 'The electron is ejected with kinetic energy φ.',
        isCorrect: false,
        misconception: 'Photon energy converts directly to KE',
        explanation: 'The work function must be paid first — it\'s the energy cost to escape. If E = φ exactly, all the energy is spent escaping; nothing is left for KE.',
      },
      {
        text: 'The electron is just barely freed, with essentially zero kinetic energy.',
        isCorrect: true,
        explanation: 'KE_max = hf − φ = φ − φ = 0. The electron escapes the metal with zero kinetic energy. It\'s free, but only barely.',
      },
      {
        text: 'The electron is ejected with kinetic energy 2φ.',
        isCorrect: false,
        misconception: 'Energy is doubled at threshold',
        explanation: 'There\'s no mechanism to double the energy. KE_max = hf − φ = 0 at threshold.',
      },
      {
        text: 'The photon bounces off elastically.',
        isCorrect: false,
        misconception: 'Photoelectric absorption is like reflection',
        explanation: 'Photoelectric absorption is all-or-nothing. The photon is absorbed entirely; it doesn\'t bounce off.',
      },
    ],
  },
  {
    id: 'intensity-ke',
    difficulty: 'easy',
    format: 'multipleChoice',
    prompt: 'Two beams of identical frequency strike a metal. Beam A is twice as intense as Beam B. Compare the maximum kinetic energy of electrons ejected by each.',
    options: [
      {
        text: 'Beam A\'s electrons have twice the KE.',
        isCorrect: false,
        misconception: 'Intensity increases KE',
        explanation: 'KE_max = hf − φ. Neither h, f, nor φ changes when you double the intensity — only the number of photons per second doubles.',
      },
      {
        text: 'Beam A\'s electrons have higher KE, but not exactly double.',
        isCorrect: false,
        misconception: 'Intensity partially affects KE',
        explanation: 'Intensity has no effect on KE_max at all. The equation KE_max = hf − φ contains no intensity term.',
      },
      {
        text: 'KE_max is the same for both; only the number of ejected electrons per second differs.',
        isCorrect: true,
        explanation: 'KE_max depends on frequency only. Beam A ejects twice as many electrons per second (higher current), but each electron has the same maximum kinetic energy.',
      },
      {
        text: 'Cannot determine without knowing the work function.',
        isCorrect: false,
        misconception: 'Work function affects the intensity-KE relationship',
        explanation: 'The work function affects whether ejection happens at all, and what KE_max is — but it doesn\'t change how intensity vs frequency map to KE vs count. The answer is the same regardless of φ.',
      },
    ],
  },

  // ── Medium ─────────────────────────────────────────────────────

  {
    id: 'stopping-voltage-meaning',
    difficulty: 'medium',
    format: 'multipleChoice',
    prompt: 'The stopping voltage for a given metal and light source is measured at 2.0 V. What does this tell you about the ejected electrons?',
    options: [
      {
        text: 'The fastest electrons have a kinetic energy of 2.0 eV.',
        isCorrect: true,
        explanation: 'Correct. Stopping voltage V_s satisfies eV_s = KE_max, so KE_max = 1.6×10⁻¹⁹ C × 2.0 V = 3.2×10⁻¹⁹ J = 2.0 eV. The stopping voltage directly reads off KE_max in electron-volts.',
      },
      {
        text: 'All electrons have a kinetic energy of 2.0 eV.',
        isCorrect: false,
        misconception: 'All ejected electrons have the same KE',
        explanation: 'Electrons are ejected from different depths in the metal and lose varying amounts of energy escaping. KE_max = 2.0 eV applies only to surface electrons — those from deeper layers arrive with less energy.',
      },
      {
        text: 'The photon\'s energy is 2.0 eV.',
        isCorrect: false,
        misconception: 'Stopping voltage equals photon energy',
        explanation: 'Photon energy = KE_max + φ = 2.0 eV + φ. The stopping voltage measures KE_max, not the total photon energy. You need to add the work function to get photon energy.',
      },
      {
        text: 'The work function of the metal is 2.0 eV.',
        isCorrect: false,
        misconception: 'Stopping voltage equals work function',
        explanation: 'Work function is the energy cost to escape the metal; stopping voltage measures the kinetic energy that electrons have after escaping. They are different quantities, related by hf = φ + eV_s.',
      },
    ],
  },
  {
    id: 'frequency-doubled',
    difficulty: 'medium',
    format: 'multipleChoice',
    prompt: 'Light of frequency f ejects electrons with KE_max = E from a metal. The frequency is doubled to 2f (same intensity). What is the new KE_max?',
    options: [
      {
        text: 'KE_max = 2E + φ',
        isCorrect: true,
        explanation: 'Correct. Original: E = hf − φ, which means hf = E + φ. At double frequency: KE_max = 2hf − φ = 2(E + φ) − φ = 2E + φ. The work function is paid once, so doubling frequency more than doubles KE.',
      },
      {
        text: 'KE_max = 2E',
        isCorrect: false,
        misconception: 'KE is simply proportional to frequency',
        explanation: 'If KE were simply proportional to f, then KE = 2E. But KE_max = hf − φ, not hf. Doubling f doubles hf, but the work function φ is still subtracted once, giving 2E + φ, not 2E.',
      },
      {
        text: 'KE_max = 2E − φ',
        isCorrect: false,
        misconception: 'Work function is subtracted twice when frequency doubles',
        explanation: 'The work function is a fixed cost per electron, not per photon-frequency unit. It\'s subtracted once. Original: E = hf − φ → hf = E + φ. New: 2hf − φ = 2E + 2φ − φ = 2E + φ.',
      },
      {
        text: 'KE_max = E + φ',
        isCorrect: false,
        misconception: 'Adding φ instead of accounting for the doubled photon energy',
        explanation: 'This confuses photon energy with KE. From E = hf − φ we get hf = E + φ. At 2f: KE_max = 2(E + φ) − φ = 2E + φ. Simply adding φ to E doesn\'t capture the doubling of photon energy.',
      },
    ],
  },
  {
    id: 'planck-graph',
    difficulty: 'medium',
    format: 'multipleChoice',
    prompt: 'A graph of stopping voltage V_s against frequency f for a metal gives a straight line. What do the slope and y-intercept of this line represent?',
    options: [
      {
        text: 'Slope = h/e; y-intercept = −φ/e',
        isCorrect: true,
        explanation: 'Correct. Rearranging eV_s = hf − φ gives V_s = (h/e)f − φ/e. This is y = mx + c form, where slope = h/e and y-intercept = −φ/e. This is how Millikan measured Planck\'s constant experimentally.',
      },
      {
        text: 'Slope = h; y-intercept = −φ',
        isCorrect: false,
        misconception: 'Forgetting to divide by the electron charge e',
        explanation: 'The vertical axis is V_s (voltage), not KE_max (energy). Dividing KE_max = hf − φ by e to get V_s = KE_max/e gives V_s = (h/e)f − φ/e. Both slope and intercept are divided by e.',
      },
      {
        text: 'Slope = φ/h; y-intercept = f₀',
        isCorrect: false,
        misconception: 'Inverting the relationship',
        explanation: 'The equation V_s = (h/e)f − φ/e has slope h/e (not φ/h). The x-intercept (where V_s = 0) gives f₀ = φ/h, but the y-intercept is −φ/e.',
      },
      {
        text: 'Slope = e/h; y-intercept = φ',
        isCorrect: false,
        misconception: 'Inverting the slope',
        explanation: 'From V_s = (h/e)f − φ/e, slope = h/e (positive), not e/h. Also the intercept is −φ/e (negative), not +φ.',
      },
    ],
  },
  {
    id: 'two-metals',
    difficulty: 'medium',
    format: 'multipleChoice',
    prompt: 'The same UV light is shone on two metals: sodium (φ = 2.3 eV) and platinum (φ = 5.6 eV). Electrons are ejected from sodium but not platinum. Which statement is correct?',
    options: [
      {
        text: 'The UV photons have energy between 2.3 eV and 5.6 eV.',
        isCorrect: true,
        explanation: 'Correct. For sodium: hf > 2.3 eV, so ejection occurs. For platinum: hf < 5.6 eV, so no ejection. Both conditions are satisfied if 2.3 eV < hf < 5.6 eV.',
      },
      {
        text: 'Platinum has a higher threshold frequency, so it absorbs more photons.',
        isCorrect: false,
        misconception: 'Higher work function means more absorption',
        explanation: 'Whether photons are absorbed (and whether they eject electrons) depends on whether hf exceeds φ. Platinum doesn\'t absorb more — the photons just don\'t have enough energy to eject electrons from it.',
      },
      {
        text: 'The UV photons have energy greater than 5.6 eV, but platinum reflects UV.',
        isCorrect: false,
        misconception: 'Reflection rather than insufficient energy explains the result',
        explanation: 'Metals do reflect some light, but the photoelectric effect is about absorption events. If hf > 5.6 eV, platinum would also eject electrons. The fact that it doesn\'t means hf < 5.6 eV.',
      },
      {
        text: 'Sodium electrons are lighter, making them easier to eject.',
        isCorrect: false,
        misconception: 'Electron mass determines ejection threshold',
        explanation: 'All electrons have the same mass (9.11×10⁻³¹ kg). The work function is set by the metal\'s atomic structure and how strongly the lattice holds conduction electrons — not electron mass.',
      },
    ],
  },

  // ── Hard ───────────────────────────────────────────────────────

  {
    id: 'virtual-photon-delay',
    difficulty: 'hard',
    format: 'multipleChoice',
    prompt: 'The classical wave model predicted that weak light would take seconds-to-minutes to eject electrons (while enough wave energy accumulated). Experiments showed ejection happens in under 10 nanoseconds even at very low intensities. Why does the photon model resolve this?',
    options: [
      {
        text: 'Each photon delivers its full energy instantly to a single electron — no accumulation required.',
        isCorrect: true,
        explanation: 'Correct. In the photon model, energy isn\'t spread across the wavefront — it\'s concentrated in discrete packets. A single photon either has enough energy (hf > φ) or it doesn\'t. If hf > φ, ejection happens in picoseconds, not the minutes the wave model predicts.',
      },
      {
        text: 'Photons travel faster than classical waves at low intensities.',
        isCorrect: false,
        misconception: 'Photon speed depends on intensity',
        explanation: 'All photons (and all electromagnetic waves) travel at c in vacuum regardless of intensity. The delay discrepancy is about energy delivery, not travel speed.',
      },
      {
        text: 'Low-intensity light has higher frequency, so each photon carries more energy.',
        isCorrect: false,
        misconception: 'Intensity and frequency are inversely related',
        explanation: 'Intensity and frequency are independent. Low-intensity UV has the same frequency (and photon energy) as high-intensity UV — there are just fewer photons per second. Frequency is set by the source, not by how bright it is.',
      },
      {
        text: 'The wave model predicts a delay only for red light, not UV.',
        isCorrect: false,
        misconception: 'Classical delay prediction is wavelength-specific',
        explanation: 'The classical accumulation problem applies to any frequency below the threshold if you think in terms of waves. The issue is that even UV at very low power should need seconds to deliver φ worth of wave energy to one electron — but it doesn\'t.',
      },
    ],
  },
  {
    id: 'work-function-calculation',
    difficulty: 'hard',
    format: 'multipleChoice',
    prompt: 'Light of wavelength 200 nm ejects electrons with a stopping voltage of 3.1 V from a metal. What is the work function of the metal? (h = 6.63×10⁻³⁴ J·s, c = 3×10⁸ m/s, e = 1.6×10⁻¹⁹ C)',
    options: [
      {
        text: 'Approximately 3.1 eV',
        isCorrect: true,
        explanation: 'Correct. Photon energy: hf = hc/λ = (6.63×10⁻³⁴ × 3×10⁸)/(200×10⁻⁹) ≈ 9.95×10⁻¹⁹ J ≈ 6.2 eV. Work function: φ = hf − eV_s = 6.2 − 3.1 = 3.1 eV.',
      },
      {
        text: 'Approximately 6.2 eV',
        isCorrect: false,
        misconception: 'Work function equals total photon energy',
        explanation: 'The photon energy (6.2 eV) is the total energy delivered. Part of it goes to overcoming the work function, and the rest becomes kinetic energy. φ = hf − KE_max = 6.2 − 3.1 = 3.1 eV.',
      },
      {
        text: 'Approximately 9.3 eV',
        isCorrect: false,
        misconception: 'Adding stopping voltage to photon energy',
        explanation: 'The correct equation is φ = hf − eV_s (subtract, not add). φ = 6.2 − 3.1 = 3.1 eV, not 6.2 + 3.1.',
      },
      {
        text: 'Approximately 1.0 eV',
        isCorrect: false,
        misconception: 'Dividing photon energy by stopping voltage',
        explanation: 'Work function is not hf / eV_s. It\'s hf − eV_s. Compute photon energy first: hf ≈ 6.2 eV, then φ = 6.2 − 3.1 = 3.1 eV.',
      },
    ],
  },
  {
    id: 'einstein-vs-wave',
    difficulty: 'hard',
    format: 'multipleChoice',
    prompt: 'The wave model and photon model make different predictions about what happens when light frequency is increased (at constant intensity). Which experimental observation definitively distinguishes them?',
    options: [
      {
        text: 'KE_max increases linearly with frequency — the wave model predicts no frequency dependence of KE.',
        isCorrect: true,
        explanation: 'Correct. The wave model says KE should depend on amplitude (intensity), not frequency. Finding that KE_max = hf − φ — a strict linear relationship with frequency, independent of intensity — is the clearest refutation of the wave model and confirmation of quantisation.',
      },
      {
        text: 'More electrons are ejected at higher frequency.',
        isCorrect: false,
        misconception: 'Ejection rate distinguishes the models',
        explanation: 'At constant intensity, higher frequency means fewer photons per second (since each carries more energy). Ejection rate stays roughly constant or slightly decreases — it doesn\'t rise. This doesn\'t clearly distinguish the models.',
      },
      {
        text: 'A threshold frequency exists below which no ejection occurs.',
        isCorrect: false,
        misconception: 'Threshold frequency alone distinguishes the models',
        explanation: 'A threshold is a strong hint, but a wave theorist could argue that below some amplitude threshold the metal doesn\'t respond. The linear KE-vs-frequency graph, with a specific slope equal to h/e, is the definitive quantitative test.',
      },
      {
        text: 'Ejection is instantaneous even at low intensity.',
        isCorrect: false,
        misconception: 'Instantaneous ejection alone distinguishes the models',
        explanation: 'Instantaneous ejection rules out the classical accumulation model, but a modified wave model with resonance effects might account for it. The linear KE vs. frequency relationship — with slope equal to Planck\'s constant — is the key quantitative signature.',
      },
    ],
  },
]

export const connections: Connection[] = [
  {
    toConceptId: 'wave-model-of-light',
    title: 'Wave Model of Light',
    description: 'The photoelectric effect is the experiment that broke the wave model. Both models survive in different contexts: light is wave-like in interference and diffraction, particle-like here. This is wave-particle duality.',
  },
  {
    toConceptId: 'atomic-energy-levels',
    title: 'Atomic Energy Levels',
    description: 'The idea that energy is quantised — that you cannot deliver a fraction of a photon\'s worth of energy — is the same idea behind atomic emission spectra. Bohr\'s model builds directly on this quantisation.',
  },
  {
    toConceptId: 'conservation-of-energy',
    title: 'Conservation of Energy',
    description: 'Einstein\'s equation KE_max = hf − φ is energy conservation applied to one photon-electron interaction: energy in (hf) = energy spent escaping (φ) + energy out (KE_max).',
  },
  {
    toConceptId: 'de-broglie-wavelength',
    title: 'de Broglie Wavelength',
    description: 'If light has particle properties (photons), particles have wave properties (matter waves). The photoelectric effect is one half of wave-particle duality; de Broglie wavelength is the other.',
  },
]
