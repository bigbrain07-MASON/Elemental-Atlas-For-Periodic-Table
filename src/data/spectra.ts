export type SpectralSourceStatus =
  | 'nist-measured'
  | 'limited-empirical'
  | 'theoretical';

export interface SpectralLine {
  wavelengthNm: number;
  intensity: number; // Relative intensity 1..100
  transition?: string;
}

export interface ElementSpectrumProfile {
  atomicNumber: number;
  status: SpectralSourceStatus;
  flameOrDischargeNote: string;
  lines: SpectralLine[];
}

interface RawSpectrumSeed {
  status: SpectralSourceStatus;
  note: string;
  lines: [number, number, string?][];
}

// Characteristic prominent atomic emission lines (wavelength in nm, relative intensity 1-100, optional transition/series).
// Elements 1-98 reflect prominent NIST / laboratory optical emission lines; 99-118 reflect theoretical relativistic estimates.
const RAW_SPECTRA: Record<number, RawSpectrumSeed> = {
  1: {
    status: 'nist-measured',
    note: 'Pink-magenta Balmer discharge',
    lines: [
      [383.5, 14, 'Balmer Hη (9→2)'],
      [388.9, 18, 'Balmer Hζ (8→2)'],
      [397.0, 26, 'Balmer Hε (7→2)'],
      [410.2, 40, 'Balmer Hδ (6→2)'],
      [434.0, 56, 'Balmer Hγ (5→2)'],
      [486.1, 78, 'Balmer Hβ (4→2)'],
      [656.3, 100, 'Balmer Hα (3→2)'],
      [846.7, 16, 'Paschen (17→3)'],
    ],
  },
  2: {
    status: 'nist-measured',
    note: 'Peach-yellow helium discharge',
    lines: [
      [388.9, 64, '3p ³P° → 2s ³S'],
      [402.6, 32, '5d ³D → 2p ³P°'],
      [447.1, 58, '4d ³D → 2p ³P°'],
      [471.3, 28, '4s ³S → 2p ³P°'],
      [492.2, 34, '4d ¹D → 2p ¹P°'],
      [501.6, 52, '3p ¹P° → 2s ¹S'],
      [587.6, 100, 'He D₃ (3d ³D → 2p ³P°)'],
      [667.8, 72, '3d ¹D → 2p ¹P°'],
      [706.5, 62, '3s ³S → 2p ³P°'],
    ],
  },
  3: {
    status: 'nist-measured',
    note: 'Carmine-crimson flame',
    lines: [
      [323.3, 24, '3p ²P° → 2s ²S'],
      [413.3, 28, '5d ²D → 2p ²P°'],
      [460.3, 44, '4d ²D → 2p ²P°'],
      [497.2, 22, '4s ²S → 2p ²P°'],
      [610.4, 68, '3d ²D → 2p ²P°'],
      [670.8, 100, '2p ²P° → 2s ²S'],
      [812.6, 42, '3s ²S → 2p ²P°'],
    ],
  },
  4: {
    status: 'nist-measured',
    note: 'UV-dominant arc spectrum',
    lines: [
      [234.9, 100, '2s2p ¹P° → 2s² ¹S'],
      [249.5, 58, '2s3d ³D → 2s2p ³P°'],
      [265.1, 64, '2p² ³P → 2s2p ³P°'],
      [313.0, 82, 'Be II (2p → 2s)'],
      [332.1, 52, '2s3s ³S → 2s2p ³P°'],
      [457.3, 38, '2s3d ¹D → 2s2p ¹P°'],
      [825.4, 24, '2s3p ¹P° → 2s3s ¹S'],
    ],
  },
  5: {
    status: 'nist-measured',
    note: 'Apple-green flame tint (UV core)',
    lines: [
      [249.7, 94, '2s²3s ²S → 2s²2p ²P°'],
      [249.8, 100, '2s²3s ²S₁/₂ → 2s²2p ²P°₃/₂'],
      [345.1, 46, 'B II (2p² → 2s2p)'],
      [494.0, 26, '4f ²F° → 3d ²D'],
      [582.1, 22, 'BOₓ band overlap'],
    ],
  },
  6: {
    status: 'nist-measured',
    note: 'UV & red-blue arc lines',
    lines: [
      [247.9, 100, '2p3s ¹P° → 2p² ¹S'],
      [426.7, 54, 'C II (4f → 3d)'],
      [493.2, 34, '2p4p ¹S → 2p3s ¹P°'],
      [505.2, 42, '2p4p ¹D → 2p3s ¹P°'],
      [538.0, 38, '2p4p ¹P → 2p3s ¹P°'],
      [658.8, 46, 'C II (3p → 3s)'],
      [833.5, 62, '2p3p ¹S → 2p3s ¹P°'],
    ],
  },
  7: {
    status: 'nist-measured',
    note: 'Violet-pink nitrogen discharge',
    lines: [
      [399.5, 48, 'N II (3p → 3s)'],
      [410.0, 44, '3p ²D° → 3s ²P'],
      [493.5, 36, '3p ²S° → 3s ²P'],
      [500.5, 68, 'N II (3d → 3p)'],
      [567.9, 64, 'N II (3p ³D → 3s ³P°)'],
      [648.3, 52, '3p ⁴D° → 3s ⁴P'],
      [746.8, 86, '3p ⁴S° → 3s ⁴P'],
      [868.0, 100, '3p ⁴D° → 3s ⁴P'],
    ],
  },
  8: {
    status: 'nist-measured',
    note: 'Near-IR triplet & green/red auroral lines',
    lines: [
      [394.7, 38, '4p ⁵P → 3s ⁵S°'],
      [436.8, 46, '4p ³P → 3s ³S°'],
      [533.0, 34, '5d ⁵D° → 3p ⁵P'],
      [557.7, 42, 'Auroral [O I] green line'],
      [615.8, 56, '4d ⁵D° → 3p ⁵P'],
      [630.0, 32, 'Auroral [O I] red line'],
      [777.4, 100, '3p ⁵P → 3s ⁵S° triplet'],
      [844.6, 84, '3p ³P → 3s ³S° triplet'],
    ],
  },
  9: {
    status: 'nist-measured',
    note: 'Deep red spark & plasma lines',
    lines: [
      [623.9, 54, '3p ⁴S° → 3s ⁴P'],
      [634.8, 62, '3p ⁴S° → 3s ⁴P'],
      [685.6, 100, '3p ⁴D° → 3s ⁴P'],
      [690.2, 68, '3p ⁴D° → 3s ⁴P'],
      [703.7, 74, '3p ²P° → 3s ²P'],
      [739.9, 78, '3p ⁴P° → 3s ⁴P'],
      [775.5, 64, '3p ²D° → 3s ²P'],
    ],
  },
  10: {
    status: 'nist-measured',
    note: 'Intense orange-red neon sign glow',
    lines: [
      [540.1, 48, '3p′[1/2] → 3s[3/2]°'],
      [585.2, 86, '3p′[1/2]₀ → 3s′[1/2]°₁'],
      [609.6, 62, '3p′[3/2] → 3s[3/2]°'],
      [614.3, 76, '3p[3/2]₂ → 3s[3/2]°₂'],
      [633.4, 72, '3p[5/2]₂ → 3s[3/2]°₂'],
      [640.2, 100, '3p[5/2]₃ → 3s[3/2]°₂'],
      [650.7, 68, '3p[3/2]₁ → 3s[3/2]°₁'],
      [703.2, 64, '3p[1/2]₁ → 3s[3/2]°₂'],
    ],
  },
  11: {
    status: 'nist-measured',
    note: 'Iconic yellow D-line doublet',
    lines: [
      [330.2, 26, '4p ²P° → 3s ²S'],
      [498.3, 20, '5d ²D → 3p ²P°'],
      [568.8, 36, '4d ²D → 3p ²P°'],
      [589.0, 100, 'Na D₂ (3p ²P°₃/₂ → 3s ²S₁/₂)'],
      [589.6, 88, 'Na D₁ (3p ²P°₁/₂ → 3s ²S₁/₂)'],
      [616.1, 28, '5s ²S → 3p ²P°'],
      [819.5, 54, '3d ²D → 3p ²P°'],
    ],
  },
  12: {
    status: 'nist-measured',
    note: 'Brilliant white UV + green b-triplet',
    lines: [
      [279.6, 92, 'Mg II h (3p ²P°₃/₂ → 3s ²S)'],
      [285.2, 100, '3s3p ¹P° → 3s² ¹S'],
      [383.8, 66, '3s3d ³D → 3s3p ³P°'],
      [516.7, 54, 'Mg b₄ (4s ³S → 3p ³P°₀)'],
      [517.3, 64, 'Mg b₂ (4s ³S → 3p ³P°₁)'],
      [518.4, 78, 'Mg b₁ (4s ³S → 3p ³P°₂)'],
    ],
  },
  13: {
    status: 'nist-measured',
    note: 'UV-violet doublet arc lines',
    lines: [
      [257.5, 44, '3s²4d ²D → 3s²3p ²P°'],
      [308.2, 74, '3d ²D → 3p ²P°₁/₂'],
      [309.3, 86, '3d ²D → 3p ²P°₃/₂'],
      [394.4, 82, '4s ²S₁/₂ → 3p ²P°₁/₂'],
      [396.2, 100, '4s ²S₁/₂ → 3p ²P°₃/₂'],
      [669.6, 28, '5s ²S → 4p ²P°'],
    ],
  },
  14: {
    status: 'nist-measured',
    note: 'UV silicon lines with blue-red ion lines',
    lines: [
      [251.6, 100, '3p4s ³P°₂ → 3p² ³P₂'],
      [288.2, 86, '3p4s ¹P°₁ → 3p² ¹D₂'],
      [390.6, 62, '3p4s ¹P°₁ → 3p² ¹S₀'],
      [413.1, 44, 'Si II (4f → 3d)'],
      [505.6, 36, 'Si II (4d → 4p)'],
      [634.7, 54, 'Si II (4p → 4s)'],
    ],
  },
  15: {
    status: 'nist-measured',
    note: 'Pale blue-green arc spectrum',
    lines: [
      [253.6, 100, '3p²4s ²P → 3p³ ²D°'],
      [255.3, 74, '3p²4s ²P → 3p³ ²P°'],
      [460.2, 52, 'P II (4p → 4s)'],
      [525.3, 44, 'P II (4p → 4s)'],
      [603.4, 58, 'P II (4p ³D → 4s ³P°)'],
    ],
  },
  16: {
    status: 'nist-measured',
    note: 'Blue sulfur discharge',
    lines: [
      [416.3, 62, 'S II (4p → 4s)'],
      [469.4, 48, '5p ⁵P → 4s ⁵S°'],
      [545.4, 72, 'S II (4p ⁴D° → 4s ⁴P)'],
      [564.0, 56, 'S II (4p ⁴D° → 4s ⁴P)'],
      [675.7, 68, '5d ⁵D° → 4p ⁵P'],
      [921.3, 100, '4p ⁵P → 4s ⁵S°'],
    ],
  },
  17: {
    status: 'nist-measured',
    note: 'Green-blue chlorine discharge',
    lines: [
      [479.5, 78, 'Cl II (4p ⁵P → 4s ⁵S°)'],
      [481.0, 64, 'Cl II (4p ⁵P → 4s ⁵S°)'],
      [542.3, 58, 'Cl II (4p ³P → 4s ³S°)'],
      [725.7, 74, '4p ⁴S° → 4s ⁴P'],
      [754.7, 66, '4p ⁴D° → 4s ⁴P'],
      [837.6, 100, '4p ⁴D°₇/₂ → 4s ⁴P₅/₂'],
    ],
  },
  18: {
    status: 'nist-measured',
    note: 'Lavender-violet & near-IR argon glow',
    lines: [
      [415.9, 64, '5p[3/2]₂ → 4s[3/2]°₂'],
      [420.1, 58, '5p[5/2]₃ → 4s[3/2]°₂'],
      [451.1, 44, '5p[1/2]₀ → 4s′[1/2]°₁'],
      [696.5, 86, '4p′[1/2]₁ → 4s[3/2]°₂'],
      [750.4, 90, '4p′[1/2]₀ → 4s′[1/2]°₁'],
      [763.5, 94, '4p[3/2]₂ → 4s[3/2]°₂'],
      [811.5, 100, '4p[5/2]₃ → 4s[3/2]°₂'],
    ],
  },
  19: {
    status: 'nist-measured',
    note: 'Lilac flame & deep-red resonance doublet',
    lines: [
      [404.4, 52, '5p ²P°₃/₂ → 4s ²S₁/₂'],
      [404.7, 38, '5p ²P°₁/₂ → 4s ²S₁/₂'],
      [580.2, 26, '7s ²S → 4p ²P°'],
      [693.9, 34, '6s ²S → 4p ²P°'],
      [766.5, 100, 'K D₂ (4p ²P°₃/₂ → 4s ²S)'],
      [769.9, 86, 'K D₁ (4p ²P°₁/₂ → 4s ²S)'],
    ],
  },
  20: {
    status: 'nist-measured',
    note: 'Brick-red flame & solar H/K lines',
    lines: [
      [393.4, 100, 'Ca II K (4p ²P°₃/₂ → 4s ²S)'],
      [396.8, 92, 'Ca II H (4p ²P°₁/₂ → 4s ²S)'],
      [422.7, 96, '4s4p ¹P°₁ → 4s² ¹S₀'],
      [527.0, 44, '3d4p ³P° → 4s3d ³D'],
      [616.2, 56, '4s5s ³S₁ → 4s4p ³P°₂'],
      [643.9, 52, '3d4p ³F°₄ → 4s3d ³D₃'],
    ],
  },
  21: {
    status: 'nist-measured',
    note: 'Violet-blue rich ion lines',
    lines: [
      [361.4, 88, 'Sc II (4p → 3d)'],
      [391.2, 74, '3d4s4p ²F° → 3d4s² ²D'],
      [402.4, 100, '3d4s4p ²F° → 3d4s² ²D'],
      [424.7, 94, 'Sc II (4p → 3d)'],
      [567.2, 56, '3d4s4p ⁴F° → 3d²4s ⁴F'],
      [630.6, 48, '3d4s4p ²D° → 3d4s² ²D'],
    ],
  },
  22: {
    status: 'nist-measured',
    note: 'Dense UV-blue-green transition multiplet',
    lines: [
      [334.9, 96, 'Ti II (4p → 3d)'],
      [365.3, 82, '3d²4s4p → 3d²4s²'],
      [399.9, 88, '3d²4s4p ³F° → 3d²4s² ³F'],
      [453.3, 76, '3d³4p ⁵F° → 3d³4s ⁵F'],
      [498.2, 100, '3d³4p ⁵G° → 3d³4s ⁵F'],
      [521.0, 62, '3d²4s4p ³F° → 3d²4s² ³F'],
    ],
  },
  23: {
    status: 'nist-measured',
    note: 'Blue-violet metallic arc lines',
    lines: [
      [309.3, 86, 'V II (4p → 3d)'],
      [318.5, 92, '3d³4s4p → 3d³4s²'],
      [411.2, 78, '3d⁴4p ⁶D° → 3d⁴4s ⁶D'],
      [437.9, 100, '3d⁴4p ⁶F° → 3d⁴4s ⁶D'],
      [488.2, 58, '3d⁴4p ⁶F° → 3d⁴4s ⁶D'],
      [609.0, 52, '3d⁴4p ⁴G° → 3d⁴4s ⁴D'],
    ],
  },
  24: {
    status: 'nist-measured',
    note: 'Bright violet & green septet/quintet',
    lines: [
      [357.9, 88, '3d⁵4p ⁷P° → 3d⁵4s ⁷S'],
      [360.5, 76, '3d⁵4p ⁷P° → 3d⁵4s ⁷S'],
      [425.4, 100, '3d⁵4p ⁷P°₄ → 3d⁵4s ⁷S₃'],
      [427.5, 86, '3d⁵4p ⁷P°₃ → 3d⁵4s ⁷S₃'],
      [429.0, 74, '3d⁵4p ⁷P°₂ → 3d⁵4s ⁷S₃'],
      [520.8, 82, '3d⁵4p ⁵P° → 3d⁵4s ⁵S'],
    ],
  },
  25: {
    status: 'nist-measured',
    note: 'Pale yellow-green UV & violet triplet',
    lines: [
      [257.6, 94, 'Mn II (4p → 4s)'],
      [279.5, 86, '3d⁵4s4p ⁶P° → 3d⁵4s² ⁶S'],
      [403.1, 100, '3d⁵4s4p ⁶P°₇/₂ → 3d⁵4s² ⁶S₅/₂'],
      [403.3, 86, '3d⁵4s4p ⁶P°₅/₂ → 3d⁵4s² ⁶S₅/₂'],
      [403.4, 72, '3d⁵4s4p ⁶P°₃/₂ → 3d⁵4s² ⁶S₅/₂'],
      [475.4, 54, '3d⁶4p ⁸P° → 3d⁶4s ⁸D'],
      [602.2, 42, '3d⁶4p ⁶P° → 3d⁶4s ⁶S'],
    ],
  },
  26: {
    status: 'nist-measured',
    note: 'Rich broadband metallic arc spectrum',
    lines: [
      [259.9, 90, 'Fe II (4p → 4s)'],
      [358.1, 96, '3d⁷4p ⁵G° → 3d⁷4s ⁵F'],
      [372.0, 92, '3d⁶4s4p ⁵F° → 3d⁶4s² ⁵D'],
      [386.0, 88, '3d⁶4s4p ⁵D° → 3d⁶4s² ⁵D'],
      [404.6, 84, '3d⁷4p ³F° → 3d⁷4s ³F'],
      [438.4, 100, '3d⁷4p ⁵G° → 3d⁷4s ³F'],
      [495.8, 66, '3d⁶4s5s → 3d⁶4s4p'],
      [527.0, 62, '3d⁷4p ⁵D° → 3d⁷4s ³F'],
    ],
  },
  27: {
    status: 'nist-measured',
    note: 'UV-violet-blue metallic lines',
    lines: [
      [238.9, 84, 'Co II (4p → 4s)'],
      [340.5, 96, '3d⁸4p ⁴G° → 3d⁸4s ⁴F'],
      [345.4, 100, '3d⁸4p ⁴G° → 3d⁸4s ⁴F'],
      [352.9, 82, '3d⁸4p ⁴F° → 3d⁸4s ⁴F'],
      [384.5, 76, '3d⁸4p ²G° → 3d⁸4s ²F'],
      [412.1, 72, '3d⁸4p ²G° → 3d⁸4s ²F'],
    ],
  },
  28: {
    status: 'nist-measured',
    note: 'Strong UV-blue nickel lines',
    lines: [
      [231.6, 86, 'Ni II (4p → 4s)'],
      [341.5, 100, '3d⁹4p ³F° → 3d⁹4s ³D'],
      [352.5, 96, '3d⁹4p ³P° → 3d⁹4s ³D'],
      [361.9, 88, '3d⁹4p ¹F° → 3d⁹4s ¹D'],
      [385.8, 72, '3d⁹4p ³F° → 3d⁹4s ¹D'],
      [547.7, 54, '3d⁹4p ¹P° → 3d⁸4s² ¹D'],
    ],
  },
  29: {
    status: 'nist-measured',
    note: 'Blue-green copper flame & UV doublet',
    lines: [
      [324.8, 100, '3d¹⁰4p ²P°₃/₂ → 3d¹⁰4s ²S'],
      [327.4, 86, '3d¹⁰4p ²P°₁/₂ → 3d¹⁰4s ²S'],
      [510.6, 68, '3d¹⁰4p ²P°₃/₂ → 3d⁹4s² ²D'],
      [515.3, 62, '3d¹⁰4d ²D → 3d¹⁰4p ²P°'],
      [521.8, 78, '3d¹⁰4d ²D₅/₂ → 3d¹⁰4p ²P°₃/₂'],
      [578.2, 48, '3d¹⁰4p ²P°₁/₂ → 3d⁹4s² ²D'],
    ],
  },
  30: {
    status: 'nist-measured',
    note: 'Blue-cyan arc triplet',
    lines: [
      [213.9, 100, '4s4p ¹P° → 4s² ¹S'],
      [334.5, 78, '4s4d ³D → 4s4p ³P°'],
      [468.0, 62, '4s5s ³S₁ → 4s4p ³P°₀'],
      [472.2, 74, '4s5s ³S₁ → 4s4p ³P°₁'],
      [481.1, 88, '4s5s ³S₁ → 4s4p ³P°₂'],
      [636.2, 56, '4s4d ¹D → 4s4p ¹P°'],
    ],
  },
  31: {
    status: 'nist-measured',
    note: 'Distinctive violet resonance doublet',
    lines: [
      [294.4, 72, '4d ²D → 4p ²P°'],
      [403.3, 86, '5s ²S₁/₂ → 4p ²P°₁/₂'],
      [417.2, 100, '5s ²S₁/₂ → 4p ²P°₃/₂'],
      [639.7, 34, '6s ²S → 5p ²P°'],
    ],
  },
  32: {
    status: 'nist-measured',
    note: 'UV-violet germanium arc lines',
    lines: [
      [265.1, 100, '4p5s ³P° → 4p² ³P'],
      [303.9, 88, '4p5s ¹P° → 4p² ¹D'],
      [326.9, 72, '4p5s ³P° → 4p² ¹D'],
      [422.7, 64, '4p5s ¹P° → 4p² ¹S'],
      [468.6, 38, '4p6p → 4p5s'],
    ],
  },
  33: {
    status: 'nist-measured',
    note: 'Pale blue flame tint (UV core)',
    lines: [
      [193.7, 86, '4p²5s ⁴P → 4p³ ⁴S°'],
      [228.8, 100, '4p²5s ²P → 4p³ ²D°'],
      [235.0, 90, '4p²5s ²P → 4p³ ²D°'],
      [278.0, 72, '4p²5s ²P → 4p³ ²P°'],
      [286.0, 66, '4p²5s ²P → 4p³ ²P°'],
    ],
  },
  34: {
    status: 'nist-measured',
    note: 'Cornflower-blue flame with UV/red lines',
    lines: [
      [196.1, 100, '4p³5s ³S° → 4p⁴ ³P'],
      [204.0, 82, '4p³5s ³S° → 4p⁴ ³P'],
      [473.1, 46, '4p³6p → 4p³5s'],
      [522.8, 52, 'Se II (5p → 5s)'],
      [891.9, 58, '4p³5p ⁵P → 4p³5s ⁵S°'],
    ],
  },
  35: {
    status: 'nist-measured',
    note: 'Blue-green & red halogen discharge',
    lines: [
      [447.8, 64, '5p ⁴D° → 5s ⁴P'],
      [470.5, 78, 'Br II (5p ⁵P → 5s ⁵S°)'],
      [478.6, 72, 'Br II (5p ⁵P → 5s ⁵S°)'],
      [635.1, 68, '5p ⁴P° → 5s ⁴P'],
      [751.3, 82, '5p ⁴P° → 5s ⁴P'],
      [827.2, 100, '5p ⁴D° → 5s ⁴P'],
    ],
  },
  36: {
    status: 'nist-measured',
    note: 'Classic 557 nm green & 605 nm orange standard',
    lines: [
      [427.4, 58, '6p[3/2]₂ → 5s[3/2]°₂'],
      [431.9, 64, '6p[5/2]₃ → 5s[3/2]°₂'],
      [450.2, 52, '6p[5/2]₂ → 5s[3/2]°₂'],
      [557.0, 88, '5p′[1/2]₁ → 5s[3/2]°₂'],
      [587.1, 92, '5p′[3/2]₂ → 5s′[1/2]°₁'],
      [605.6, 48, 'Meter reference 605.78 nm'],
      [760.2, 100, '5p[3/2]₂ → 5s[3/2]°₂'],
      [811.3, 94, '5p[5/2]₃ → 5s[3/2]°₂'],
    ],
  },
  37: {
    status: 'nist-measured',
    note: 'Red-violet flame & near-IR resonance',
    lines: [
      [420.2, 64, '6p ²P°₃/₂ → 5s ²S'],
      [421.6, 52, '6p ²P°₁/₂ → 5s ²S'],
      [629.8, 34, '6d ²D → 5p ²P°'],
      [780.0, 100, 'Rb D₂ (5p ²P°₃/₂ → 5s ²S)'],
      [794.8, 86, 'Rb D₁ (5p ²P°₁/₂ → 5s ²S)'],
    ],
  },
  38: {
    status: 'nist-measured',
    note: 'Scarlet-crimson pyrotechnic flame',
    lines: [
      [407.8, 100, 'Sr II (5p ²P°₃/₂ → 5s ²S)'],
      [421.6, 86, 'Sr II (5p ²P°₁/₂ → 5s ²S)'],
      [460.7, 96, '5s5p ¹P°₁ → 5s² ¹S₀'],
      [496.2, 54, '5s5d ³D → 5s5p ³P°'],
      [640.8, 58, '4d5p ³F° → 4d5s ³D'],
      [687.8, 52, '5s6s ³S → 5s5p ³P°'],
    ],
  },
  39: {
    status: 'nist-measured',
    note: 'Blue-violet & red yttrium ion lines',
    lines: [
      [360.1, 84, 'Y II (5p → 4d)'],
      [371.0, 100, 'Y II (5p ³F° → 4d5s ³D)'],
      [410.2, 78, '4d5s5p ⁴F° → 4d5s² ⁴D'],
      [437.5, 90, 'Y II (5p ³D° → 4d² ³F)'],
      [619.2, 52, '4d5s5p ²D° → 4d5s² ²D'],
    ],
  },
  40: {
    status: 'nist-measured',
    note: 'Bright UV-blue zirconium arc',
    lines: [
      [339.2, 100, 'Zr II (5p → 4d)'],
      [343.8, 92, 'Zr II (5p → 4d)'],
      [360.1, 84, '4d²5s5p → 4d²5s²'],
      [468.8, 68, '4d³5p ⁵G° → 4d³5s ⁵F'],
      [614.3, 46, '4d²5s5p → 4d²5s²'],
    ],
  },
  41: {
    status: 'nist-measured',
    note: 'Violet-blue niobium multiplet',
    lines: [
      [309.4, 94, 'Nb II (5p → 4d)'],
      [358.0, 82, '4d⁴5p → 4d⁴5s'],
      [405.9, 100, '4d⁴5p ⁶G° → 4d⁴5s ⁶D'],
      [410.1, 86, '4d⁴5p ⁶G° → 4d⁴5s ⁶D'],
      [534.4, 52, '4d⁴5p → 4d⁴5s'],
    ],
  },
  42: {
    status: 'nist-measured',
    note: 'Yellow-green flame & violet triplet',
    lines: [
      [379.8, 100, '4d⁵5p ⁷P°₄ → 4d⁵5s ⁷S₃'],
      [386.4, 88, '4d⁵5p ⁷P°₃ → 4d⁵5s ⁷S₃'],
      [390.3, 76, '4d⁵5p ⁷P°₂ → 4d⁵5s ⁷S₃'],
      [550.6, 68, '4d⁵5p ⁵P° → 4d⁵5s ⁵S'],
      [553.3, 62, '4d⁵5p ⁵P° → 4d⁵5s ⁵S'],
      [603.1, 48, '4d⁵5p ⁵D° → 4d⁵5s ⁵D'],
    ],
  },
  43: {
    status: 'nist-measured',
    note: 'Radioactive violet-blue arc triplet',
    lines: [
      [363.6, 86, '4d⁵5s5p ⁶P° → 4d⁵5s² ⁶S'],
      [403.2, 82, '4d⁶5p ⁶D° → 4d⁶5s ⁶D'],
      [423.8, 92, '4d⁵5s5p ⁶P° → 4d⁵5s² ⁶S'],
      [426.2, 96, '4d⁵5s5p ⁶P° → 4d⁵5s² ⁶S'],
      [429.7, 100, '4d⁵5s5p ⁶P° → 4d⁵5s² ⁶S'],
    ],
  },
  44: {
    status: 'nist-measured',
    note: 'UV-violet ruthenium lines',
    lines: [
      [349.9, 100, '4d⁷5p ⁵G° → 4d⁷5s ⁵F'],
      [372.8, 92, '4d⁷5p ⁵F° → 4d⁷5s ⁵F'],
      [379.9, 84, '4d⁷5p ⁵G° → 4d⁷5s ⁵F'],
      [408.1, 66, '4d⁷5p ³G° → 4d⁷5s ³F'],
      [455.5, 58, '4d⁷5p ⁵D° → 4d⁷5s ⁵F'],
    ],
  },
  45: {
    status: 'nist-measured',
    note: 'UV-violet rhodium lines',
    lines: [
      [343.5, 100, '4d⁸5p ⁴G° → 4d⁸5s ⁴F'],
      [350.3, 84, '4d⁸5p ⁴D° → 4d⁸5s ⁴F'],
      [369.2, 92, '4d⁸5p ⁴F° → 4d⁸5s ⁴F'],
      [421.1, 58, '4d⁸5p ²G° → 4d⁸5s ²F'],
      [437.5, 64, '4d⁸5p ⁴F° → 4d⁸5s ⁴F'],
    ],
  },
  46: {
    status: 'nist-measured',
    note: 'UV-violet palladium persistent lines',
    lines: [
      [340.5, 100, '4d⁹5p ³F° → 4d⁹5s ³D'],
      [351.7, 82, '4d⁹5p ³P° → 4d⁹5s ³D'],
      [361.0, 88, '4d⁹5p ³D° → 4d⁹5s ³D'],
      [363.5, 94, '4d⁹5p ³P° → 4d⁹5s ³D'],
      [421.3, 52, '4d⁹5p ¹P° → 4d⁹5s ¹D'],
    ],
  },
  47: {
    status: 'nist-measured',
    note: 'UV resonance doublet & green arc lines',
    lines: [
      [328.1, 100, '4d¹⁰5p ²P°₃/₂ → 4d¹⁰5s ²S'],
      [338.3, 88, '4d¹⁰5p ²P°₁/₂ → 4d¹⁰5s ²S'],
      [520.9, 64, '4d¹⁰5d ²D₃/₂ → 4d¹⁰5p ²P°'],
      [546.5, 76, '4d¹⁰5d ²D₅/₂ → 4d¹⁰5p ²P°'],
    ],
  },
  48: {
    status: 'nist-measured',
    note: 'Red 643.8 nm metrological & blue-green triplet',
    lines: [
      [228.8, 100, '5s5p ¹P°₁ → 5s² ¹S₀'],
      [326.1, 74, '5s5p ³P°₁ → 5s² ¹S₀'],
      [467.8, 66, '5s6s ³S₁ → 5s5p ³P°₀'],
      [480.0, 80, '5s6s ³S₁ → 5s5p ³P°₁'],
      [508.6, 92, '5s6s ³S₁ → 5s5p ³P°₂'],
      [643.8, 96, '5s5d ¹D₂ → 5s5p ¹P°₁'],
    ],
  },
  49: {
    status: 'nist-measured',
    note: 'Indigo-blue indium flame lines',
    lines: [
      [303.9, 76, '5d ²D → 5p ²P°₁/₂'],
      [325.6, 84, '5d ²D → 5p ²P°₃/₂'],
      [410.2, 92, '6s ²S₁/₂ → 5p ²P°₁/₂'],
      [451.1, 100, '6s ²S₁/₂ → 5p ²P°₃/₂'],
    ],
  },
  50: {
    status: 'nist-measured',
    note: 'UV-violet tin arc lines',
    lines: [
      [284.0, 100, '5p6s ³P°₂ → 5p² ³P₂'],
      [286.3, 86, '5p6s ³P°₁ → 5p² ³P₀'],
      [317.5, 82, '5p6s ³P°₁ → 5p² ³P₂'],
      [326.2, 78, '5p6s ¹P°₁ → 5p² ¹D₂'],
      [452.5, 58, '5p6s ¹P°₁ → 5p² ¹S₀'],
    ],
  },
  51: {
    status: 'nist-measured',
    note: 'Pale green flame (UV core)',
    lines: [
      [206.8, 86, '5p²6s ⁴P → 5p³ ⁴S°'],
      [217.6, 100, '5p²6s ⁴P → 5p³ ⁴S°'],
      [252.9, 88, '5p²6s ²P → 5p³ ²D°'],
      [259.8, 82, '5p²6s ²P → 5p³ ²D°'],
      [600.5, 42, 'Sb II (6p → 6s)'],
    ],
  },
  52: {
    status: 'nist-measured',
    note: 'Pale blue flame & UV tellurium lines',
    lines: [
      [214.3, 100, '5p³6s ³S° → 5p⁴ ³P'],
      [225.9, 82, '5p³6s ⁵S° → 5p⁴ ³P'],
      [238.6, 88, '5p³6s ³S° → 5p⁴ ¹D'],
      [486.6, 48, 'Te II (6p → 6s)'],
      [564.9, 44, 'Te II (6p → 6s)'],
    ],
  },
  53: {
    status: 'nist-measured',
    note: 'Green-orange-IR iodine discharge',
    lines: [
      [206.2, 100, '5p⁴6s ²P → 5p⁵ ²P°'],
      [516.1, 68, 'I II (6p ⁵P → 6s ⁵S°)'],
      [546.5, 64, 'I II (6p ⁵P → 6s ⁵S°)'],
      [804.4, 78, '6p → 6s'],
      [905.8, 86, '6p ⁴D° → 6s ⁴P'],
    ],
  },
  54: {
    status: 'nist-measured',
    note: 'Brilliant blue-violet & near-IR xenon flash',
    lines: [
      [450.1, 64, '7p[3/2]₂ → 6s[3/2]°₂'],
      [467.1, 78, '7p[5/2]₃ → 6s[3/2]°₂'],
      [484.4, 62, 'Xe II (6p ⁴D° → 6s ⁴P)'],
      [541.9, 58, 'Xe II (6p ⁴D° → 6s ⁴P)'],
      [687.2, 52, '6d[7/2]° → 6p[5/2]'],
      [823.2, 92, '6p[3/2]₂ → 6s[3/2]°₂'],
      [881.9, 100, '6p[5/2]₃ → 6s[3/2]°₂'],
    ],
  },
  55: {
    status: 'nist-measured',
    note: 'Sky-blue doublet & 852 nm atomic clock line',
    lines: [
      [455.5, 86, '7p ²P°₃/₂ → 6s ²S'],
      [459.3, 64, '7p ²P°₁/₂ → 6s ²S'],
      [621.3, 38, '8d ²D → 6p ²P°'],
      [672.3, 42, '7d ²D → 6p ²P°'],
      [852.1, 100, 'Cs D₂ (6p ²P°₃/₂ → 6s ²S)'],
      [894.3, 88, 'Cs D₁ (6p ²P°₁/₂ → 6s ²S)'],
    ],
  },
  56: {
    status: 'nist-measured',
    note: 'Apple-green pyrotechnic barium flame',
    lines: [
      [455.4, 100, 'Ba II (6p ²P°₃/₂ → 6s ²S)'],
      [493.4, 86, 'Ba II (6p ²P°₁/₂ → 6s ²S)'],
      [553.5, 96, '6s6p ¹P°₁ → 6s² ¹S₀'],
      [577.8, 48, '5d6p ³D° → 6s5d ³D'],
      [649.7, 64, 'Ba II (6p → 5d)'],
    ],
  },
  57: {
    status: 'nist-measured',
    note: 'Violet-blue lanthanum ion rich spectrum',
    lines: [
      [394.9, 100, 'La II (5d6p → 5d²)'],
      [408.7, 90, 'La II (5d6p → 5d6s)'],
      [433.4, 82, 'La II (5d6p → 5d6s)'],
      [550.1, 58, '5d6s6p → 5d6s²'],
      [625.0, 52, '5d6s6p → 5d²6s'],
    ],
  },
  58: {
    status: 'nist-measured',
    note: 'Dense blue-violet cerium ion lines',
    lines: [
      [394.3, 84, 'Ce II (4f5d6p → 4f5d²)'],
      [404.1, 88, 'Ce II (4f5d6p → 4f5d6s)'],
      [413.8, 92, 'Ce II (4f5d6p → 4f5d²)'],
      [418.7, 100, 'Ce II (4f5d6p → 4f5d6s)'],
      [456.2, 74, 'Ce II (4f5d6p → 4f5d6s)'],
    ],
  },
  59: {
    status: 'nist-measured',
    note: 'Violet-blue praseodymium ion lines',
    lines: [
      [410.1, 92, 'Pr II (4f³6p → 4f³6s)'],
      [417.9, 100, 'Pr II (4f³6p → 4f³6s)'],
      [422.3, 88, 'Pr II (4f³6p → 4f³6s)'],
      [440.9, 78, 'Pr II (4f³6p → 4f³6s)'],
      [495.1, 56, '4f³6s6p → 4f³6s²'],
    ],
  },
  60: {
    status: 'nist-measured',
    note: 'Violet-blue neodymium ion lines',
    lines: [
      [401.2, 100, 'Nd II (4f⁴6p → 4f⁴6s)'],
      [406.1, 88, 'Nd II (4f⁴6p → 4f⁴6s)'],
      [417.7, 82, 'Nd II (4f⁴6p → 4f⁴6s)'],
      [430.4, 94, 'Nd II (4f⁴6p → 4f⁴6s)'],
      [492.5, 62, '4f⁴6s6p → 4f⁴6s²'],
    ],
  },
  61: {
    status: 'nist-measured',
    note: 'Radioactive lanthanide violet-green lines',
    lines: [
      [389.2, 86, 'Pm II (4f⁵6p → 4f⁵6s)'],
      [399.9, 100, 'Pm II (4f⁵6p → 4f⁵6s)'],
      [441.8, 78, 'Pm II (4f⁵6p → 4f⁵6s)'],
      [452.3, 72, '4f⁵6s6p → 4f⁵6s²'],
      [652.0, 48, '4f⁵6s6p → 4f⁵6s²'],
    ],
  },
  62: {
    status: 'nist-measured',
    note: 'Violet-blue samarium ion lines',
    lines: [
      [359.3, 94, 'Sm II (4f⁶6p → 4f⁶6s)'],
      [363.4, 88, 'Sm II (4f⁶6p → 4f⁶6s)'],
      [388.5, 92, 'Sm II (4f⁶6p → 4f⁶6s)'],
      [429.7, 100, 'Sm II (4f⁶6p → 4f⁶6s)'],
      [442.4, 84, 'Sm II (4f⁶6p → 4f⁶6s)'],
    ],
  },
  63: {
    status: 'nist-measured',
    note: 'Violet-blue & crimson europium lines',
    lines: [
      [382.0, 92, 'Eu II (4f⁷6p → 4f⁷6s)'],
      [397.2, 88, 'Eu II (4f⁷6p → 4f⁷6s)'],
      [413.0, 96, 'Eu II (4f⁷6p → 4f⁷6s)'],
      [420.5, 100, 'Eu II (4f⁷6p → 4f⁷6s)'],
      [459.4, 86, '4f⁷6s6p → 4f⁷6s²'],
      [601.8, 52, '4f⁷6s6p → 4f⁷5d6s'],
    ],
  },
  64: {
    status: 'nist-measured',
    note: 'UV-violet gadolinium lines',
    lines: [
      [342.2, 100, 'Gd II (4f⁷5d6p → 4f⁷5d6s)'],
      [358.5, 88, 'Gd II (4f⁷5d6p → 4f⁷5d6s)'],
      [376.8, 92, 'Gd II (4f⁷5d6p → 4f⁷5d6s)'],
      [409.9, 76, 'Gd II (4f⁷5d6p → 4f⁷5d6s)'],
      [422.6, 72, '4f⁷5d6s6p → 4f⁷5d6s²'],
    ],
  },
  65: {
    status: 'nist-measured',
    note: 'Violet-green terbium lines',
    lines: [
      [350.9, 100, 'Tb II (4f⁹6p → 4f⁹6s)'],
      [367.6, 86, 'Tb II (4f⁹6p → 4f⁹6s)'],
      [387.4, 90, 'Tb II (4f⁹6p → 4f⁹6s)'],
      [432.6, 74, '4f⁹6s6p → 4f⁹6s²'],
      [542.9, 52, '4f⁹6s6p → 4f⁸5d6s²'],
    ],
  },
  66: {
    status: 'nist-measured',
    note: 'Violet-blue dysprosium lines',
    lines: [
      [353.2, 100, 'Dy II (4f¹⁰6p → 4f¹⁰6s)'],
      [364.5, 84, 'Dy II (4f¹⁰6p → 4f¹⁰6s)'],
      [396.8, 90, 'Dy II (4f¹⁰6p → 4f¹⁰6s)'],
      [404.6, 86, '4f¹⁰6s6p → 4f¹⁰6s²'],
      [421.2, 94, '4f¹⁰6s6p → 4f¹⁰6s²'],
    ],
  },
  67: {
    status: 'nist-measured',
    note: 'Violet-blue holmium persistent lines',
    lines: [
      [345.6, 100, 'Ho II (4f¹¹6p → 4f¹¹6s)'],
      [389.1, 92, 'Ho II (4f¹¹6p → 4f¹¹6s)'],
      [405.4, 86, '4f¹¹6s6p → 4f¹¹6s²'],
      [410.4, 90, '4f¹¹6s6p → 4f¹¹6s²'],
      [416.3, 78, '4f¹¹6s6p → 4f¹¹6s²'],
    ],
  },
  68: {
    status: 'nist-measured',
    note: 'Violet-blue erbium persistent lines',
    lines: [
      [337.3, 94, 'Er II (4f¹²6p → 4f¹²6s)'],
      [369.3, 88, 'Er II (4f¹²6p → 4f¹²6s)'],
      [390.6, 92, 'Er II (4f¹²6p → 4f¹²6s)'],
      [400.8, 100, '4f¹²6s6p → 4f¹²6s²'],
      [415.1, 82, '4f¹²6s6p → 4f¹²6s²'],
    ],
  },
  69: {
    status: 'nist-measured',
    note: 'Blue-violet thulium arc lines',
    lines: [
      [313.1, 100, 'Tm II (4f¹³6p → 4f¹³6s)'],
      [346.2, 88, 'Tm II (4f¹³6p → 4f¹³6s)'],
      [371.8, 92, '4f¹³6s6p → 4f¹³6s²'],
      [384.8, 86, 'Tm II (4f¹³6p → 4f¹³6s)'],
      [409.4, 82, '4f¹³6s6p → 4f¹³6s²'],
    ],
  },
  70: {
    status: 'nist-measured',
    note: 'Bright blue-green ytterbium flame',
    lines: [
      [328.9, 100, 'Yb II (6p ²P°₃/₂ → 6s ²S)'],
      [369.4, 92, 'Yb II (6p ²P°₁/₂ → 6s ²S)'],
      [398.8, 96, '6s6p ¹P°₁ → 6s² ¹S₀'],
      [555.6, 68, '6s6p ³P°₁ → 6s² ¹S₀'],
    ],
  },
  71: {
    status: 'nist-measured',
    note: 'UV-violet-blue lutetium lines',
    lines: [
      [261.5, 100, 'Lu II (6s6p ³P° → 6s² ¹S)'],
      [350.7, 84, 'Lu II (5d6p → 5d6s)'],
      [451.9, 78, '5d6s6p ²D° → 5d6s² ²D'],
      [540.3, 56, '5d6s6p ⁴F° → 5d6s² ²D'],
      [622.2, 62, 'Lu II (5d6p ³F° → 5d6s ³D)'],
    ],
  },
  72: {
    status: 'nist-measured',
    note: 'UV-violet hafnium spark lines',
    lines: [
      [264.1, 86, 'Hf II (5d6s6p → 5d6s²)'],
      [277.3, 100, 'Hf II (5d²6p → 5d²6s)'],
      [307.3, 82, '5d²6s6p → 5d²6s²'],
      [368.2, 74, '5d²6s6p → 5d²6s²'],
      [409.3, 68, 'Hf II (5d²6p → 5d²6s)'],
    ],
  },
  73: {
    status: 'nist-measured',
    note: 'UV-blue tantalum metallic arc',
    lines: [
      [240.1, 88, 'Ta II (5d³6p → 5d³6s)'],
      [268.5, 100, 'Ta II (5d³6p → 5d³6s)'],
      [301.3, 84, '5d³6s6p → 5d³6s²'],
      [451.1, 56, '5d³6s6p → 5d³6s²'],
      [481.3, 62, '5d³6s6p → 5d³6s²'],
    ],
  },
  74: {
    status: 'nist-measured',
    note: 'Sharp blue-green tungsten arc lines',
    lines: [
      [207.9, 86, 'W II (5d⁴6p → 5d⁴6s)'],
      [400.9, 100, '5d⁵6p ⁷P° → 5d⁵6s ⁷S'],
      [429.5, 88, '5d⁵6p ⁷P° → 5d⁵6s ⁷S'],
      [430.2, 82, '5d⁴6s6p → 5d⁴6s²'],
      [505.3, 64, '5d⁴6s6p → 5d⁴6s²'],
    ],
  },
  75: {
    status: 'nist-measured',
    note: 'UV-violet & blue-green rhenium lines',
    lines: [
      [227.5, 86, 'Re II (5d⁵6p → 5d⁵6s)'],
      [346.0, 100, '5d⁵6s6p ⁶P° → 5d⁵6s² ⁶S'],
      [346.5, 84, '5d⁵6s6p ⁶P° → 5d⁵6s² ⁶S'],
      [488.9, 72, '5d⁵6s6p ⁸P° → 5d⁵6s² ⁶S'],
      [527.6, 56, '5d⁵6s6p → 5d⁵6s²'],
    ],
  },
  76: {
    status: 'nist-measured',
    note: 'UV-violet-blue osmium lines',
    lines: [
      [225.6, 88, 'Os II (5d⁶6p → 5d⁶6s)'],
      [290.9, 100, '5d⁶6s6p → 5d⁶6s²'],
      [305.9, 90, '5d⁶6s6p → 5d⁶6s²'],
      [426.1, 68, '5d⁶6s6p → 5d⁶6s²'],
      [442.0, 74, '5d⁶6s6p → 5d⁶6s²'],
    ],
  },
  77: {
    status: 'nist-measured',
    note: 'UV-violet iridium persistent lines',
    lines: [
      [224.3, 100, 'Ir II (5d⁷6p → 5d⁷6s)'],
      [254.4, 86, '5d⁷6s6p → 5d⁷6s²'],
      [322.1, 92, '5d⁷6s6p → 5d⁷6s²'],
      [351.4, 78, '5d⁷6s6p → 5d⁷6s²'],
      [380.0, 72, '5d⁷6s6p → 5d⁷6s²'],
    ],
  },
  78: {
    status: 'nist-measured',
    note: 'UV-rich platinum hollow-cathode spectrum',
    lines: [
      [214.4, 100, 'Pt II (5d⁸6p → 5d⁸6s)'],
      [265.9, 96, '5d⁹6p → 5d⁹6s'],
      [299.8, 82, '5d⁹6p → 5d⁹6s'],
      [306.5, 88, '5d⁹6p → 5d⁹6s'],
      [530.1, 44, '5d⁹7s → 5d⁹6p'],
    ],
  },
  79: {
    status: 'nist-measured',
    note: 'Strong UV doublet & copper-green gold vapor line',
    lines: [
      [242.8, 100, '5d¹⁰6p ²P°₃/₂ → 5d¹⁰6s ²S'],
      [267.6, 88, '5d¹⁰6p ²P°₁/₂ → 5d¹⁰6s ²S'],
      [479.3, 56, '5d¹⁰6d ²D → 5d¹⁰6p ²P°'],
      [583.7, 52, '5d¹⁰7s ²S → 5d¹⁰6p ²P°'],
      [627.8, 64, '5d¹⁰6p ²P°₁/₂ → 5d⁹6s² ²D₃/₂'],
    ],
  },
  80: {
    status: 'nist-measured',
    note: 'Classic UV 254 nm, violet 436 nm & green 546 nm Hg lamp lines',
    lines: [
      [253.7, 100, '6s6p ³P°₁ → 6s² ¹S₀'],
      [365.0, 84, '6s6d ³D₃ → 6s6p ³P°₂'],
      [404.7, 74, '6s7s ³S₁ → 6s6p ³P°₀'],
      [435.8, 92, 'Hg g-line (6s7s ³S₁ → 6s6p ³P°₁)'],
      [546.1, 96, 'Hg e-line (6s7s ³S₁ → 6s6p ³P°₂)'],
      [577.0, 72, '6s6d ³D₂ → 6s6p ¹P°₁'],
      [579.1, 78, '6s6d ¹D₂ → 6s6p ¹P°₁'],
    ],
  },
  81: {
    status: 'nist-measured',
    note: 'Signature emerald-green 535 nm thallium flame',
    lines: [
      [276.8, 72, '6d ²D → 6p ²P°₁/₂'],
      [351.9, 86, '6d ²D → 6p ²P°₃/₂'],
      [377.6, 82, '7s ²S₁/₂ → 6p ²P°₁/₂'],
      [535.0, 100, '7s ²S₁/₂ → 6p ²P°₃/₂'],
    ],
  },
  82: {
    status: 'nist-measured',
    note: 'Pale blue flame with strong UV/violet lines',
    lines: [
      [220.4, 92, 'Pb II (6d → 6p)'],
      [261.4, 84, '6p6d ³D → 6p² ³P'],
      [283.3, 96, '6p7s ³P°₁ → 6p² ³P₀'],
      [368.3, 88, '6p7s ³P°₁ → 6p² ³P₂'],
      [405.8, 100, '6p7s ³P°₁ → 6p² ³P₂'],
      [722.9, 44, '6p7s ¹P°₁ → 6p² ¹S₀'],
    ],
  },
  83: {
    status: 'nist-measured',
    note: 'Azure-blue flame with violet bismuth line',
    lines: [
      [223.1, 100, '6p²6d → 6p³ ⁴S°'],
      [289.8, 78, '6p²7s ²P → 6p³ ²D°'],
      [306.8, 96, '6p²7s ⁴P₁/₂ → 6p³ ⁴S°₃/₂'],
      [412.2, 62, '6p²7s ²P → 6p³ ²P°'],
      [472.3, 74, '6p²7s ⁴P₁/₂ → 6p³ ²D°₃/₂'],
    ],
  },
  84: {
    status: 'limited-empirical',
    note: 'Radioactive polonium spark lines',
    lines: [
      [245.0, 100, '6p³7s ³S° → 6p⁴ ³P'],
      [255.8, 84, '6p³7s ⁵S° → 6p⁴ ³P'],
      [300.3, 76, '6p³7s ³S° → 6p⁴ ¹D'],
      [417.1, 68, '6p³7s ⁵S° → 6p⁴ ¹D'],
    ],
  },
  85: {
    status: 'limited-empirical',
    note: 'Sparse UV/NIR resonance lines (laser spectroscopy)',
    lines: [
      [216.2, 100, '6p⁴7s ²P₃/₂ → 6p⁵ ²P°₃/₂'],
      [224.4, 88, '6p⁴7s ⁴P₅/₂ → 6p⁵ ²P°₃/₂'],
      [795.2, 72, '6p⁴7s ⁴P₅/₂ → 6p⁴7p'],
    ],
  },
  86: {
    status: 'limited-empirical',
    note: 'Red-IR noble gas discharge lines',
    lines: [
      [435.0, 56, '7p → 7s'],
      [705.5, 86, '7p[3/2] → 7s[3/2]°'],
      [745.0, 100, '7p[5/2] → 7s[3/2]°'],
      [780.9, 78, '7p[1/2] → 7s[3/2]°'],
      [827.1, 72, '7p[3/2] → 7s[3/2]°'],
    ],
  },
  87: {
    status: 'limited-empirical',
    note: 'Laser-trapped alkali D₁ / D₂ doublet',
    lines: [
      [422.6, 48, '8p ²P°₃/₂ → 7s ²S'],
      [432.5, 36, '8p ²P°₁/₂ → 7s ²S'],
      [718.0, 100, 'Fr D₂ (7p ²P°₃/₂ → 7s ²S)'],
      [816.9, 86, 'Fr D₁ (7p ²P°₁/₂ → 7s ²S)'],
    ],
  },
  88: {
    status: 'nist-measured',
    note: 'Crimson-blue radium ion lines',
    lines: [
      [381.4, 100, 'Ra II (7p ²P°₃/₂ → 7s ²S)'],
      [434.1, 86, 'Ra II (7p ²P°₁/₂ → 7s ²S)'],
      [468.2, 92, '7s7p ¹P°₁ → 7s² ¹S₀'],
      [482.6, 88, '7s7p ³P°₁ → 7s² ¹S₀'],
      [714.1, 64, 'Ra II (7p → 6d)'],
    ],
  },
  89: {
    status: 'nist-measured',
    note: 'Violet-blue actinium ion arc lines',
    lines: [
      [408.8, 100, 'Ac II (6d7p → 6d7s)'],
      [416.8, 86, 'Ac II (6d7p → 6d²)'],
      [417.9, 92, '6d7s7p → 6d7s²'],
      [450.7, 74, 'Ac II (6d7p → 6d7s)'],
      [591.1, 48, 'Ac II (7p → 6d)'],
    ],
  },
  90: {
    status: 'nist-measured',
    note: 'Ultra-stable Th-Ar hollow-cathode reference',
    lines: [
      [283.7, 88, 'Th II (6d7s7p → 6d²7s)'],
      [329.1, 84, '6d²7s7p → 6d²7s²'],
      [401.9, 100, 'Th II (5f6d7s → 6d²7s)'],
      [438.2, 82, 'Th II (6d7s7p → 6d²7s)'],
      [576.1, 64, '6d²7s7p → 6d²7s²'],
    ],
  },
  91: {
    status: 'nist-measured',
    note: 'Violet-blue protactinium lines',
    lines: [
      [363.7, 94, 'Pa II (5f²7s7p → 5f²7s²)'],
      [395.8, 100, 'Pa II (5f²6d7p → 5f²6d7s)'],
      [421.7, 86, 'Pa II (5f²6d7p → 5f²6d7s)'],
      [694.6, 54, '5f²6d7s7p → 5f²6d7s²'],
    ],
  },
  92: {
    status: 'nist-measured',
    note: 'Dense blue-green uranium arc reference',
    lines: [
      [358.5, 92, '5f³6d7s7p → 5f³6d7s²'],
      [385.9, 100, 'U II (5f³6d7p → 5f³6d7s)'],
      [409.0, 94, 'U II (5f³7s7p → 5f³7s²)'],
      [502.7, 76, '5f³6d7s7p → 5f³6d7s²'],
      [591.5, 72, '5f³6d7s7p → 5f³6d7s²'],
    ],
  },
  93: {
    status: 'nist-measured',
    note: 'UV-violet neptunium spark lines',
    lines: [
      [382.9, 100, 'Np II (5f⁴6d7p → 5f⁴6d7s)'],
      [429.1, 88, 'Np II (5f⁴7s7p → 5f⁴7s²)'],
      [456.0, 74, '5f⁴6d7s7p → 5f⁴6d7s²'],
      [619.4, 52, '5f⁴6d7s7p → 5f⁴6d7s²'],
    ],
  },
  94: {
    status: 'nist-measured',
    note: 'Violet-blue plutonium arc lines',
    lines: [
      [300.1, 92, 'Pu II (5f⁶7p → 5f⁶7s)'],
      [390.7, 88, 'Pu II (5f⁶7p → 5f⁶7s)'],
      [398.9, 100, 'Pu II (5f⁶7p → 5f⁶7s)'],
      [453.6, 78, 'Pu II (5f⁶7p → 5f⁶7s)'],
      [586.5, 58, '5f⁶7s7p → 5f⁶7s²'],
    ],
  },
  95: {
    status: 'nist-measured',
    note: 'UV-violet americium spark lines',
    lines: [
      [283.2, 100, 'Am II (5f⁷7p → 5f⁷7s)'],
      [296.9, 86, 'Am II (5f⁷7p → 5f⁷7s)'],
      [408.9, 88, 'Am II (5f⁷7p → 5f⁷7s)'],
      [457.6, 76, '5f⁷7s7p → 5f⁷7s²'],
      [605.5, 62, '5f⁷7s7p → 5f⁷7s²'],
    ],
  },
  96: {
    status: 'nist-measured',
    note: 'Violet-blue curium arc spectrum',
    lines: [
      [320.2, 100, 'Cm II (5f⁷6d7p → 5f⁷6d7s)'],
      [390.4, 88, 'Cm II (5f⁷6d7p → 5f⁷6d7s)'],
      [400.4, 84, '5f⁷6d7s7p → 5f⁷6d7s²'],
      [420.7, 78, '5f⁷6d7s7p → 5f⁷6d7s²'],
    ],
  },
  97: {
    status: 'limited-empirical',
    note: 'Violet-blue berkelium electrodeless lamp',
    lines: [
      [341.2, 100, 'Bk II (5f⁹7p → 5f⁹7s)'],
      [368.1, 86, '5f⁹7s7p → 5f⁹7s²'],
      [403.5, 82, '5f⁹7s7p → 5f⁹7s²'],
      [582.3, 56, '5f⁹7s7p → 5f⁹7s²'],
    ],
  },
  98: {
    status: 'limited-empirical',
    note: 'Violet-blue californium discharge',
    lines: [
      [372.2, 100, 'Cf II (5f¹⁰7p → 5f¹⁰7s)'],
      [399.4, 88, '5f¹⁰7s7p → 5f¹⁰7s²'],
      [433.5, 82, '5f¹⁰7s7p → 5f¹⁰7s²'],
      [502.3, 64, '5f¹⁰7s7p → 5f¹⁰7s²'],
    ],
  },
  99: {
    status: 'theoretical',
    note: 'Relativistic valence transition estimates',
    lines: [
      [362.4, 100, '7s7p → 7s² (predicted)'],
      [418.2, 78, '5f¹¹7s7p → 5f¹¹7s² (predicted)'],
      [524.0, 56, '5f¹⁰6d7s² → 5f¹¹7s² (predicted)'],
    ],
  },
  100: {
    status: 'theoretical',
    note: 'Laser-resonance & Dirac-Fock estimates',
    lines: [
      [398.2, 100, '5f¹²7s7p → 5f¹²7s² (observed/calc)'],
      [428.5, 76, '5f¹²7s7p → 5f¹²7s² (predicted)'],
      [538.4, 52, '5f¹¹6d7s² → 5f¹²7s² (predicted)'],
    ],
  },
  101: {
    status: 'theoretical',
    note: 'Relativistic valence transition estimates',
    lines: [
      [388.4, 100, '7s7p → 7s² (predicted)'],
      [435.0, 74, '5f¹³7s7p → 5f¹³7s² (predicted)'],
      [554.8, 48, '7s8s → 7s7p (predicted)'],
    ],
  },
  102: {
    status: 'theoretical',
    note: 'Resonance ionization laser line + predicted lines',
    lines: [
      [333.8, 100, '7s7p ¹P°₁ → 7s² ¹S₀'],
      [442.1, 68, '7s7p ³P°₁ → 7s² ¹S₀ (predicted)'],
      [598.0, 44, '7s8s → 7s7p (predicted)'],
    ],
  },
  103: {
    status: 'theoretical',
    note: 'Relativistic 7p → 7s transition estimates',
    lines: [
      [364.2, 100, '7s²8s → 7s²7p (predicted)'],
      [451.4, 82, '7s²6d → 7s²7p (predicted)'],
      [622.6, 54, '7s7p² → 7s²7p (predicted)'],
    ],
  },
  104: {
    status: 'theoretical',
    note: 'Relativistic 6d²7s7p transition estimates',
    lines: [
      [318.5, 100, '6d²7s7p → 6d²7s² (predicted)'],
      [408.2, 76, '6d²7s7p → 6d²7s² (predicted)'],
      [492.0, 58, '6d7s7p → 6d²7s² (predicted)'],
    ],
  },
  105: {
    status: 'theoretical',
    note: 'Relativistic 6d³7s7p transition estimates',
    lines: [
      [325.4, 100, '6d³7s7p → 6d³7s² (predicted)'],
      [416.8, 74, '6d³7s7p → 6d³7s² (predicted)'],
      [508.5, 52, '6d⁴7p → 6d³7s² (predicted)'],
    ],
  },
  106: {
    status: 'theoretical',
    note: 'Relativistic 6d⁴7s7p transition estimates',
    lines: [
      [334.0, 100, '6d⁴7s7p → 6d⁴7s² (predicted)'],
      [424.5, 78, '6d⁴7s7p → 6d⁴7s² (predicted)'],
      [518.2, 54, '6d⁵7p → 6d⁴7s² (predicted)'],
    ],
  },
  107: {
    status: 'theoretical',
    note: 'Relativistic 6d⁵7s7p transition estimates',
    lines: [
      [342.8, 100, '6d⁵7s7p → 6d⁵7s² (predicted)'],
      [431.6, 72, '6d⁵7s7p → 6d⁵7s² (predicted)'],
      [534.0, 48, '6d⁶7p → 6d⁵7s² (predicted)'],
    ],
  },
  108: {
    status: 'theoretical',
    note: 'Relativistic 6d⁶7s7p transition estimates',
    lines: [
      [348.2, 100, '6d⁶7s7p → 6d⁶7s² (predicted)'],
      [439.4, 74, '6d⁶7s7p → 6d⁶7s² (predicted)'],
      [548.6, 52, '6d⁷7p → 6d⁶7s² (predicted)'],
    ],
  },
  109: {
    status: 'theoretical',
    note: 'Relativistic 6d⁷7s7p transition estimates',
    lines: [
      [352.6, 100, '6d⁷7s7p → 6d⁷7s² (predicted)'],
      [446.0, 72, '6d⁷7s7p → 6d⁷7s² (predicted)'],
      [562.1, 48, '6d⁸7p → 6d⁷7s² (predicted)'],
    ],
  },
  110: {
    status: 'theoretical',
    note: 'Relativistic 6d⁸7s7p transition estimates',
    lines: [
      [356.0, 100, '6d⁸7s7p → 6d⁸7s² (predicted)'],
      [452.4, 70, '6d⁸7s7p → 6d⁸7s² (predicted)'],
      [576.8, 46, '6d⁹7p → 6d⁸7s² (predicted)'],
    ],
  },
  111: {
    status: 'theoretical',
    note: 'Relativistic 6d⁹7s7p transition estimates',
    lines: [
      [298.4, 100, '6d⁹7s7p → 6d⁹7s² (predicted)'],
      [428.0, 74, '6d¹⁰7p → 6d⁹7s² (predicted)'],
      [584.2, 48, '6d⁹7s8s → 6d⁹7s7p (predicted)'],
    ],
  },
  112: {
    status: 'theoretical',
    note: 'Relativistic closed-shell 7s7p estimates',
    lines: [
      [238.5, 100, '7s7p ¹P°₁ → 7s² ¹S₀ (predicted)'],
      [388.2, 68, '7s7p ³P°₁ → 7s² ¹S₀ (predicted)'],
      [512.0, 44, '6d⁹7s²7p → 6d¹⁰7s² (predicted)'],
    ],
  },
  113: {
    status: 'theoretical',
    note: 'Strong spin-orbit 7p → 8s estimates',
    lines: [
      [312.6, 100, '8s ²S₁/₂ → 7p₁/₂ (predicted)'],
      [442.8, 76, '7d → 7p₁/₂ (predicted)'],
      [608.4, 48, '8s → 7p₃/₂ (predicted)'],
    ],
  },
  114: {
    status: 'theoretical',
    note: 'Quasi-closed 7p₁/₂² subshell estimates',
    lines: [
      [276.4, 100, '7p8s → 7p² (predicted)'],
      [414.2, 72, '7p7d → 7p² (predicted)'],
      [592.0, 46, '7p8s → 7p² ³P₁ (predicted)'],
    ],
  },
  115: {
    status: 'theoretical',
    note: 'Relativistic 7p³ → 7p²8s estimates',
    lines: [
      [288.2, 100, '7p²8s → 7p³ (predicted)'],
      [432.6, 70, '7p²7d → 7p³ (predicted)'],
      [614.0, 44, '7p²8s → 7p³ ²D° (predicted)'],
    ],
  },
  116: {
    status: 'theoretical',
    note: 'Relativistic 7p⁴ → 7p³8s estimates',
    lines: [
      [296.8, 100, '7p³8s → 7p⁴ (predicted)'],
      [448.4, 68, '7p³7d → 7p⁴ (predicted)'],
      [632.5, 46, '7p³8s → 7p⁴ ¹D (predicted)'],
    ],
  },
  117: {
    status: 'theoretical',
    note: 'Relativistic 7p⁵ → 7p⁴8s estimates',
    lines: [
      [304.2, 100, '7p⁴8s → 7p⁵ (predicted)'],
      [464.0, 68, '7p⁴7d → 7p⁵ (predicted)'],
      [648.8, 44, '7p⁴8p → 7p⁴8s (predicted)'],
    ],
  },
  118: {
    status: 'theoretical',
    note: 'Relativistic 7p⁶ → 7p⁵8s estimates',
    lines: [
      [268.4, 100, '7p⁵8s → 7p⁶ ¹S₀ (predicted)'],
      [476.2, 66, '7p⁵8p → 7p⁵8s (predicted)'],
      [784.5, 58, '7p⁵8p → 7p⁵8s (predicted)'],
    ],
  },
};

export const ELEMENT_SPECTRA: Record<number, ElementSpectrumProfile> =
  Object.fromEntries(
    Object.entries(RAW_SPECTRA).map(([numStr, seed]) => {
      const atomicNumber = Number(numStr);
      const lines: SpectralLine[] = [...seed.lines]
        .sort((a, b) => a[0] - b[0])
        .map(([wavelengthNm, intensity, transition]) => ({
          wavelengthNm,
          intensity,
          transition,
        }));
      return [
        atomicNumber,
        {
          atomicNumber,
          status: seed.status,
          flameOrDischargeNote: seed.note,
          lines,
        },
      ];
    })
  );
