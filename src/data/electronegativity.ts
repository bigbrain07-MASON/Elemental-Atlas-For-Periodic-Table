import { ELEMENTS } from './elements';

export type ElectronegativityStatus = 'empirical' | 'noble-inert' | 'unmeasured';

export interface ElementElectronegativityProfile {
  atomicNumber: number;
  /** Dimensionless Pauling scale (1932, updated by Allred 1961) */
  pauling: number | null;
  /** First ionization energy (eV) used in Mulliken scale */
  ionizationEnergyEv: number | null;
  /** Ground-state electron affinity (eV); 0 when negative ion is unbound */
  electronAffinityEv: number | null;
  /** Absolute Mulliken electronegativity (IE1 + EA) / 2 in eV */
  mullikenEv: number | null;
  /** Pauling-aligned Mulliken value: 0.187 * (IE1 + EA) + 0.17 */
  mullikenPaulingEq: number | null;
  /** Allred–Rochow electrostatic scale (0.359 * Zeff / r^2 + 0.744) */
  allredRochow: number | null;
  /** Single-bond covalent radius in picometers (pm) */
  covalentRadiusPm: number | null;
  status: ElectronegativityStatus;
  note: string;
}

type ElectronegativitySeed = [
  atomicNumber: number,
  electronAffinityEv: number | null,
  allredRochow: number | null,
  covalentRadiusPm: number | null,
  status: ElectronegativityStatus,
  note: string,
];

const SEEDS: ElectronegativitySeed[] = [
  [1, 0.754, 2.20, 31, 'empirical', 'Exact 2.20 reference baseline on both Pauling and Allred–Rochow scales'],
  [2, 0.0, null, 28, 'noble-inert', 'Closed 1s² shell forms no stable covalent compounds under ambient conditions'],
  [3, 0.618, 0.97, 128, 'empirical', 'Low effective nuclear charge yields strongly electropositive metallic character'],
  [4, 0.0, 1.47, 96, 'empirical', 'Closed 2s² subshell yields negative electron affinity (EA clamped to 0 eV)'],
  [5, 0.277, 2.01, 84, 'empirical', 'Closely aligned ~2.0 values across Pauling and Allred–Rochow metalloid scales'],
  [6, 1.262, 2.50, 76, 'empirical', 'Tightly consistent ~2.5 values across Pauling, Mulliken, and Allred–Rochow'],
  [7, 0.0, 3.07, 71, 'empirical', 'Half-filled 2p³ stability suppresses electron affinity, lowering Mulliken relative to Pauling'],
  [8, 1.461, 3.50, 66, 'empirical', 'Second most electronegative reactive element across bond-energy and electrostatic scales'],
  [9, 3.401, 4.10, 57, 'empirical', 'Peak electronegativity across all three scales due to compact 2p shell and weak shielding'],
  [10, 0.0, null, 58, 'noble-inert', 'Filled 2p⁶ octet exhibits highest ionization energy with zero Pauling/AR bond polarity'],

  [11, 0.548, 1.01, 166, 'empirical', 'Diffuse 3s¹ valence orbital weakens electrostatic pull on bonding electrons'],
  [12, 0.0, 1.23, 141, 'empirical', 'Filled 3s² subshell makes electron addition endothermic (EA = 0 eV)'],
  [13, 0.433, 1.47, 121, 'empirical', 'Allred–Rochow 1.47 reflects larger metallic-covalent radius than Group 13 peers'],
  [14, 1.390, 1.74, 111, 'empirical', 'Higher Pauling (1.90) than Allred–Rochow (1.74) due to strong Si–X bond enthalpies'],
  [15, 0.747, 2.06, 107, 'empirical', 'Balanced ~2.1 electronegativity enables covalent P–H and polar P–O bonds'],
  [16, 2.077, 2.44, 105, 'empirical', 'Higher Pauling electronegativity (2.58 vs 2.55) and electron affinity (2.08 eV) than carbon, with closely matched Mulliken pull'],
  [17, 3.613, 2.83, 102, 'empirical', 'Highest electron affinity in the periodic table elevates Mulliken over Allred–Rochow'],
  [18, 0.0, null, 106, 'noble-inert', 'Stable 3p⁶ valence octet; no standard Pauling or Allred–Rochow electronegativity'],
  [19, 0.501, 0.91, 203, 'empirical', 'Large 4s atomic radius lowers attraction below lithium and sodium'],
  [20, 0.025, 1.04, 176, 'empirical', 'Minimal electron affinity keeps Mulliken close to 1.3 despite moderate 4s² ionization'],

  [21, 0.188, 1.20, 170, 'empirical', 'Beginning of the 3d transition series with gradual Pauling rise'],
  [22, 0.079, 1.32, 160, 'empirical', 'Strong 3d shielding yields moderate electropositive character'],
  [23, 0.525, 1.45, 153, 'empirical', 'Consistent ~1.5–1.6 values across bond-energy and electrostatic models'],
  [24, 0.676, 1.56, 139, 'empirical', 'Half-filled 3d⁵ 4s¹ shell stabilizes modest electron affinity'],
  [25, 0.0, 1.60, 139, 'empirical', 'Filled 4s² and half-filled 3d⁵ yield negative EA; Pauling (1.55) matches AR (1.60)'],
  [26, 0.151, 1.64, 132, 'empirical', 'Pauling (1.83) slightly exceeds Allred–Rochow (1.64) in higher oxidation states'],
  [27, 0.662, 1.70, 126, 'empirical', 'Increasing effective nuclear charge across late 3d metals raises Mulliken and AR'],
  [28, 1.157, 1.75, 124, 'empirical', 'Stronger d-electron affinity brings Mulliken and Pauling into close alignment'],
  [29, 1.236, 1.75, 132, 'empirical', 'Filled 3d¹⁰ subshell enhances electron affinity and Pauling electronegativity (1.90)'],
  [30, 0.0, 1.66, 122, 'empirical', 'Closed 3d¹⁰ 4s² shell matches Pauling (1.65) and Allred–Rochow (1.66) almost identically'],

  [31, 0.430, 1.82, 122, 'empirical', 'd-Block contraction raises Ga above Al across all three electronegativity scales'],
  [32, 1.233, 2.02, 120, 'empirical', 'Incomplete 3d shielding causes Ge to exceed Si on Pauling (2.01 vs 1.90) and Allred–Rochow (2.02 vs 1.74) scales'],
  [33, 0.805, 2.20, 119, 'empirical', 'Nearly identical ~2.15–2.20 across Pauling, Mulliken, and Allred–Rochow'],
  [34, 2.021, 2.48, 120, 'empirical', 'Strong 4p electron affinity keeps Se close to carbon and sulfur'],
  [35, 3.364, 2.74, 120, 'empirical', 'High halogen electron affinity puts Mulliken (3.01) slightly above Pauling (2.96)'],
  [36, 0.0, null, 116, 'empirical', 'Pauling (3.00) derived from KrF₂ thermochemistry; closed shell lacks positive EA'],
  [37, 0.486, 0.89, 220, 'empirical', 'Expanded 5s shell keeps alkali-metal electronegativity below 1.0'],
  [38, 0.048, 0.99, 195, 'empirical', 'Strongly ionic alkaline-earth metal with ~0.95–1.25 scale range'],
  [39, 0.307, 1.11, 190, 'empirical', 'Gradual 4d contraction begins with small spread across scales'],
  [40, 0.426, 1.22, 175, 'empirical', 'Pauling (1.33) and Allred–Rochow (1.22) agree closely for Zr(IV) chemistry'],

  [41, 0.917, 1.23, 164, 'empirical', 'Higher Pauling (1.60) than AR (1.23) reflects strong Nb–O/Nb–F covalent bonding'],
  [42, 0.747, 1.30, 154, 'empirical', 'Pauling (2.16) rises steeply in hexavalent Mo compounds above Slater-based AR'],
  [43, 0.550, 1.36, 147, 'empirical', 'Half-filled 4d manifold produces intermediate electronegativity ~1.4–1.9'],
  [44, 1.046, 1.42, 146, 'empirical', 'Noble-metal Pauling (2.20) exceeds Slater-radius Allred–Rochow (1.42)'],
  [45, 1.143, 1.45, 142, 'empirical', 'High Pauling (2.28) mirrors resistance of Rh to oxidation'],
  [46, 0.562, 1.35, 139, 'empirical', 'Closed 4d¹⁰ configuration moderates Mulliken relative to Pauling (2.20)'],
  [47, 1.304, 1.42, 145, 'empirical', 'Strong 4d electron affinity boosts Mulliken (1.83) near Pauling (1.93)'],
  [48, 0.0, 1.46, 144, 'empirical', 'Filled 4d¹⁰ 5s² shell yields zero ground-state electron affinity'],
  [49, 0.384, 1.49, 142, 'empirical', 'Inert-pair 5s² shielding keeps In more electropositive than Sn'],
  [50, 1.112, 1.72, 139, 'empirical', 'Pauling (1.96) and Allred–Rochow (1.72) show moderate covalent–metallic crossover'],

  [51, 1.047, 1.82, 139, 'empirical', 'Consistent ~1.8–2.05 metalloid electronegativity across scales'],
  [52, 1.971, 2.01, 138, 'empirical', 'Nearly uniform ~2.0–2.2 values across Pauling, Mulliken, and Allred–Rochow'],
  [53, 3.059, 2.21, 139, 'empirical', 'Larger 5p radius lowers AR (2.21) relative to Pauling (2.66) and Mulliken (2.70)'],
  [54, 0.0, null, 140, 'empirical', 'Pauling (2.60) reflects stable XeF₂/XeO₃ bonds despite closed 5p⁶ octet'],
  [55, 0.472, 0.86, 244, 'empirical', 'Lowest empirical Pauling electronegativity (0.79) among non-radioactive elements'],
  [56, 0.145, 0.97, 215, 'empirical', 'Large 6s valence radius produces strongly ionic alkaline-earth behavior'],
  [57, 0.558, 1.08, 207, 'empirical', 'Tightly clustered ~1.1–1.3 values at the start of the lanthanide series'],
  [58, 0.650, 1.06, 204, 'empirical', '4f electrons shield nuclear charge effectively, keeping χ ≈ 1.1'],
  [59, 0.962, 1.07, 203, 'empirical', 'Lanthanide contraction keeps electronegativity nearly flat across 4f elements'],
  [60, 0.162, 1.07, 201, 'empirical', 'Core-like 4f orbitals contribute little variation in Pauling or AR scales'],

  [61, 0.129, 1.07, 199, 'empirical', 'Radioactive lanthanide; scales stay uniformly near 1.1–1.2'],
  [62, 0.162, 1.07, 198, 'empirical', 'Weak 4f shielding drift keeps Sm near ~1.15 across scales'],
  [63, 0.116, 1.01, 198, 'empirical', 'Half-filled 4f⁷ stabilization favors divalent Eu²⁺ metallic radius'],
  [64, 0.137, 1.11, 196, 'empirical', 'Stable 4f⁷ 5d¹ ground state yields slightly higher Mulliken than Eu'],
  [65, 0.131, 1.10, 194, 'empirical', 'Gradual lanthanide contraction modestly lifts AR across heavy rare earths'],
  [66, 0.352, 1.10, 192, 'empirical', 'Closely aligned ~1.10–1.35 values across all three scales'],
  [67, 0.338, 1.10, 192, 'empirical', 'Minimal electronegativity spread reflects uniform trivalent 4f chemistry'],
  [68, 0.312, 1.11, 189, 'empirical', 'Compact 4f¹² core preserves consistent ~1.2 Pauling electronegativity'],
  [69, 1.029, 1.11, 190, 'empirical', 'Elevated 6s electron affinity slightly lifts Mulliken relative to neighboring Ho/Er'],
  [70, 0.02, 1.06, 187, 'empirical', 'Closed 4f¹⁴ 6s² shell lowers Pauling (1.10) and Allred–Rochow (1.06)'],

  [71, 0.239, 1.14, 187, 'empirical', 'End of lanthanide contraction yields highest trivalent lanthanide Pauling value'],
  [72, 0.178, 1.23, 175, 'empirical', 'Lanthanide contraction matches Hf radius and electronegativity closely to Zr'],
  [73, 0.323, 1.33, 170, 'empirical', 'Relativistic 5d contraction stabilizes refractory Ta bonds above AR estimate'],
  [74, 0.816, 1.40, 162, 'empirical', 'Pauling (2.36) captures strong covalent W–O/W–F bonding absent from Slater AR'],
  [75, 0.060, 1.46, 151, 'empirical', 'Low electron affinity suppresses Mulliken below high Pauling bond value (1.90)'],
  [76, 1.078, 1.52, 144, 'empirical', 'Dense 5d transition metal with high Pauling resistance to oxidation (2.20)'],
  [77, 1.564, 1.55, 141, 'empirical', 'Strongest 5d electron affinity among platinum-group metals lifts Mulliken to 2.14'],
  [78, 2.125, 1.44, 136, 'empirical', 'Relativistic 6s stabilization elevates Pt Mulliken (2.24) right beside Pauling (2.28)'],
  [79, 2.309, 1.42, 136, 'empirical', 'Classic relativistic signature: Pauling (2.54) & Mulliken (2.33) far exceed Slater AR (1.42)'],
  [80, 0.0, 1.44, 132, 'empirical', 'Relativistic 6s² inert-pair stabilization lifts IE₁ and Mulliken (2.12) despite EA = 0'],

  [81, 0.320, 1.44, 145, 'empirical', '6s² inert-pair effect lowers Pauling relative to Pb while AR stays near 1.44'],
  [82, 0.357, 1.55, 146, 'empirical', 'Relativistic spin–orbit coupling raises Pauling (2.33) well above Sn (1.96)'],
  [83, 0.942, 1.67, 148, 'empirical', 'Heavy p-block metal with moderate ~1.7–2.0 scale spread'],
  [84, 1.405, 1.76, 140, 'empirical', 'Metalloid–chalcogen character balances Pauling (2.00) and Mulliken (2.01)'],
  [85, 2.416, 1.90, 150, 'empirical', 'Strong relativistic spin–orbit splitting narrows halogen gap between At and H'],
  [86, 0.0, null, 150, 'empirical', 'Pauling (2.20) estimated from radon fluorides; Mulliken reflects high 10.75 eV IE₁'],
  [87, 0.486, 0.86, 260, 'empirical', 'Relativistic 7s contraction keeps Fr close to Cs rather than continuing steep drop'],
  [88, 0.10, 0.97, 221, 'empirical', 'Closely tracks barium across Pauling, Mulliken, and Allred–Rochow'],
  [89, 0.35, 1.00, 215, 'empirical', 'Actinide series origin with uniformly electropositive ~1.0–1.2 profile'],
  [90, 0.608, 1.11, 206, 'empirical', '5f⁰ 6d² valence configuration closely parallels Group 4 zirconium/hafnium'],

  [91, 0.55, 1.14, 200, 'empirical', 'Early 5f participation nudges Pauling (1.50) slightly higher than Th'],
  [92, 0.315, 1.22, 196, 'empirical', 'All three scales cluster tightly around 1.2–1.4 in hexavalent/tetravalent chemistry'],
  [93, 0.48, 1.22, 190, 'empirical', 'Consistent ~1.22–1.43 actinide profile across experimental and theoretical scales'],
  [94, 0.0, 1.22, 187, 'empirical', 'Low electron affinity keeps Mulliken close to Allred–Rochow (1.22–1.30)'],
  [95, 0.10, 1.20, 180, 'empirical', 'Half-filled 5f⁷ localization drops Pauling slightly toward lanthanide Eu'],
  [96, 0.28, 1.20, 169, 'empirical', 'Tight ~1.20–1.34 convergence across Pauling, Mulliken, and Allred–Rochow'],
  [97, 0.0, 1.20, 166, 'empirical', 'Mid-actinide scales remain steady near 1.2–1.3'],
  [98, 0.0, 1.20, 168, 'empirical', '5f orbital contraction keeps electronegativity nearly constant'],
  [99, 0.0, 1.20, 165, 'empirical', 'Late actinides converge near 1.2–1.37 across bonding models'],
  [100, 0.35, 1.20, 167, 'empirical', 'Consistent divalent/trivalent actinide electronegativity (~1.2–1.45)'],

  [101, 0.98, 1.20, 173, 'empirical', 'Increased 7s stability raises Mulliken slightly above neighboring actinides'],
  [102, 0.0, 1.20, 176, 'empirical', 'Filled 5f¹⁴ 7s² shell stabilizes No²⁺ oxidation state (~1.2–1.4)'],
  [103, 0.47, 1.20, 161, 'empirical', 'Relativistic 7p₁/₂ ground state lowers IE₁ to 4.96 eV, dropping Mulliken to 1.19'],
  [104, null, null, 157, 'unmeasured', 'Transactinide Rf exhibits IE₁ = 6.0 eV; experimental EA and Pauling scales unmeasured'],
  [105, null, null, 149, 'unmeasured', 'Short-lived superheavy element; empirical electronegativity scales not established'],
  [106, null, null, 143, 'unmeasured', 'Short-lived superheavy element; empirical electronegativity scales not established'],
  [107, null, null, 141, 'unmeasured', 'Short-lived superheavy element; empirical electronegativity scales not established'],
  [108, null, null, 134, 'unmeasured', 'Short-lived superheavy element; empirical electronegativity scales not established'],
  [109, null, null, 129, 'unmeasured', 'Superheavy element; no empirical Pauling, Mulliken, or Allred–Rochow measurements'],
  [110, null, null, 128, 'unmeasured', 'Superheavy element; no empirical Pauling, Mulliken, or Allred–Rochow measurements'],
  [111, null, null, 121, 'unmeasured', 'Superheavy element; no empirical Pauling, Mulliken, or Allred–Rochow measurements'],
  [112, null, null, 122, 'unmeasured', 'Superheavy element; no empirical Pauling, Mulliken, or Allred–Rochow measurements'],
  [113, null, null, 136, 'unmeasured', 'Superheavy element; no empirical Pauling, Mulliken, or Allred–Rochow measurements'],
  [114, null, null, 143, 'unmeasured', 'Superheavy element; no empirical Pauling, Mulliken, or Allred–Rochow measurements'],
  [115, null, null, 162, 'unmeasured', 'Superheavy element; no empirical Pauling, Mulliken, or Allred–Rochow measurements'],
  [116, null, null, 175, 'unmeasured', 'Superheavy element; no empirical Pauling, Mulliken, or Allred–Rochow measurements'],
  [117, null, null, 165, 'unmeasured', 'Superheavy element; no empirical Pauling, Mulliken, or Allred–Rochow measurements'],
  [118, null, null, 157, 'unmeasured', 'Superheavy element; relativistic closed-shell behavior not empirically calibrated'],
];

const ELEMENTS_BY_NUMBER = new Map(ELEMENTS.map((el) => [el.number, el]));

export const ELEMENT_ELECTRONEGATIVITY: Record<number, ElementElectronegativityProfile> =
  Object.fromEntries(
    SEEDS.map(([atomicNumber, electronAffinityEv, allredRochow, covalentRadiusPm, status, note]) => {
      const el = ELEMENTS_BY_NUMBER.get(atomicNumber);
      const pauling = el?.electronegativity ?? null;
      const ie = el?.ionizationEnergy ?? null;

      // Ground-state Mulliken electronegativity is computed for non-inert elements with both IE1 and EA
      const hasMulliken =
        status === 'empirical' && ie !== null && electronAffinityEv !== null;

      const mullikenEv = hasMulliken
        ? Number(((ie + electronAffinityEv) / 2).toFixed(2))
        : null;

      const mullikenPaulingEq = hasMulliken
        ? Number((0.187 * (ie + electronAffinityEv) + 0.17).toFixed(2))
        : null;

      return [
        atomicNumber,
        {
          atomicNumber,
          pauling,
          ionizationEnergyEv: ie,
          electronAffinityEv,
          mullikenEv,
          mullikenPaulingEq,
          allredRochow,
          covalentRadiusPm,
          status,
          note,
        } satisfies ElementElectronegativityProfile,
      ];
    })
  );
