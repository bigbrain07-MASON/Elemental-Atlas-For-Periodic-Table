export type CrystalSystem =
  | 'Cubic'
  | 'Hexagonal'
  | 'Tetragonal'
  | 'Orthorhombic'
  | 'Monoclinic'
  | 'Trigonal';

export type LatticeArchetype =
  | 'fcc'
  | 'bcc'
  | 'hcp'
  | 'sc'
  | 'diamond'
  | 'tetragonal'
  | 'orthorhombic'
  | 'monoclinic'
  | 'trigonal';

export type CrystalDataStatus = 'empirical' | 'cryogenic' | 'predicted';

export interface CrystalProfile {
  atomicNumber: number;
  crystalSystem: CrystalSystem;
  archetype: LatticeArchetype;
  structureName: string;
  spaceGroup: string;
  pearsonSymbol: string;
  coordinationNumber: number;
  coordinationGeometry: string;
  packingEfficiencyPct: number | null;
  atomsPerUnitCell: number;
  /** Unit cell edge lengths in picometers (pm) */
  aPm: number;
  bPm: number;
  cPm: number;
  /** Interaxial angles in degrees */
  alphaDeg: number;
  betaDeg: number;
  gammaDeg: number;
  status: CrystalDataStatus;
  note: string;
}

type CrystalTuple = [
  atomicNumber: number,
  crystalSystem: CrystalSystem,
  archetype: LatticeArchetype,
  structureName: string,
  spaceGroup: string,
  pearsonSymbol: string,
  coordinationNumber: number,
  coordinationGeometry: string,
  packingEfficiencyPct: number | null,
  atomsPerUnitCell: number,
  aPm: number,
  bPm: number,
  cPm: number,
  alphaDeg: number,
  betaDeg: number,
  gammaDeg: number,
  status: CrystalDataStatus,
  note: string,
];

const CRYSTAL_TUPLES: CrystalTuple[] = [
  [1, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed (H₂)', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 378, 378, 616, 90, 90, 120, 'cryogenic', 'Solid H₂ crystal below 14 K'],
  [2, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 357, 357, 583, 90, 90, 120, 'cryogenic', 'Solid ⁴He crystal under pressure'],
  [3, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 351.0, 351.0, 351.0, 90, 90, 90, 'empirical', 'Transforms to close-packed phases below 77 K'],
  [4, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 228.6, 228.6, 358.4, 90, 90, 120, 'empirical', 'Compact c/a = 1.568 axial ratio'],
  [5, 'Trigonal', 'trigonal', 'α-Rhombohedral B₁₂', 'R-3m', 'hR12', 6, 'Icosahedral cluster', null, 12, 505.7, 505.7, 505.7, 58.1, 58.1, 58.1, 'empirical', 'Built from 12-atom boron icosahedra'],
  [6, 'Cubic', 'diamond', 'Diamond Cubic (sp³)', 'Fd-3m', 'cF8', 4, 'Tetrahedral', 34, 8, 356.7, 356.7, 356.7, 90, 90, 90, 'empirical', 'Tetrahedral sp³ network; graphite is hexagonal sp²'],
  [7, 'Hexagonal', 'hcp', 'Hexagonal (β-N₂)', 'P6₃/mmc', 'hP4', 12, 'Molecular HCP', 74, 2, 405.0, 405.0, 660.0, 90, 90, 120, 'cryogenic', 'Solid β-dinitrogen crystal below 63 K'],
  [8, 'Monoclinic', 'monoclinic', 'Base-Centered Monoclinic (α-O₂)', 'C2/m', 'mS4', 12, 'Distorted close-packed', null, 4, 540.3, 342.9, 508.6, 90, 132.5, 90, 'cryogenic', 'Antiferromagnetic solid O₂ below 24 K'],
  [9, 'Monoclinic', 'monoclinic', 'Monoclinic (α-F₂)', 'C2/c', 'mS8', 12, 'Distorted molecular', null, 8, 550.0, 328.0, 728.0, 90, 102.2, 90, 'cryogenic', 'Solid difluorine crystal below 45 K'],
  [10, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 442.9, 442.9, 442.9, 90, 90, 90, 'cryogenic', 'Van der Waals crystal below 24.5 K'],

  [11, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 429.1, 429.1, 429.1, 90, 90, 90, 'empirical', 'Standard alkali metal BCC lattice'],
  [12, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 320.9, 320.9, 521.1, 90, 90, 120, 'empirical', 'Near-ideal c/a = 1.624 hexagonal packing'],
  [13, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 405.0, 405.0, 405.0, 90, 90, 90, 'empirical', 'Ductile close-packed metallic lattice'],
  [14, 'Cubic', 'diamond', 'Diamond Cubic', 'Fd-3m', 'cF8', 4, 'Tetrahedral', 34, 8, 543.1, 543.1, 543.1, 90, 90, 90, 'empirical', 'Covalent tetrahedral sp³ semiconductor lattice'],
  [15, 'Orthorhombic', 'orthorhombic', 'Orthorhombic (Black P)', 'Cmce', 'oS8', 3, 'Trigonal pyramidal', null, 8, 331.4, 1047.8, 437.6, 90, 90, 90, 'empirical', 'Puckered 2D atomic sheets in black phosphorus'],
  [16, 'Orthorhombic', 'orthorhombic', 'Face-Centered Orthorhombic (α-S₈)', 'Fddd', 'oF128', 2, 'Bent S₈ ring', null, 16, 1046.5, 1286.6, 2448.6, 90, 90, 90, 'empirical', 'Crown-shaped S₈ molecular rings'],
  [17, 'Orthorhombic', 'orthorhombic', 'Orthorhombic (Cl₂)', 'Cmce', 'oS8', 1, 'Diatomic molecular', null, 8, 622.4, 445.6, 817.8, 90, 90, 90, 'cryogenic', 'Herringbone layers of Cl₂ below 172 K'],
  [18, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 525.6, 525.6, 525.6, 90, 90, 90, 'cryogenic', 'Van der Waals crystal below 83.8 K'],
  [19, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 532.8, 532.8, 532.8, 90, 90, 90, 'empirical', 'Open BCC alkali metal cell'],
  [20, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 558.8, 558.8, 558.8, 90, 90, 90, 'empirical', 'α-Ca transforms to BCC above 716 K'],

  [21, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 330.9, 330.9, 526.8, 90, 90, 120, 'empirical', 'α-Sc hexagonal transition metal lattice'],
  [22, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 295.1, 295.1, 468.4, 90, 90, 120, 'empirical', 'α-Ti HCP; converts to β-Ti BCC at 1155 K'],
  [23, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 302.4, 302.4, 302.4, 90, 90, 90, 'empirical', 'Refractory BCC transition metal lattice'],
  [24, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 291.0, 291.0, 291.0, 90, 90, 90, 'empirical', 'Rigid antiferromagnetic BCC cell'],
  [25, 'Cubic', 'bcc', 'Body-Centered Cubic (α-Mn)', 'I-43m', 'cI58', 12, 'Frank–Kasper polyhedral', null, 58, 891.3, 891.3, 891.3, 90, 90, 90, 'empirical', 'Complex 58-atom BCC supercell at room temperature'],
  [26, 'Cubic', 'bcc', 'Body-Centered Cubic (α-Fe)', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 286.6, 286.6, 286.6, 90, 90, 90, 'empirical', 'Ferrite BCC; converts to FCC austenite at 1185 K'],
  [27, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 250.7, 250.7, 407.0, 90, 90, 120, 'empirical', 'ε-Co HCP ferromagnetic lattice'],
  [28, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 352.4, 352.4, 352.4, 90, 90, 90, 'empirical', 'Close-packed ferromagnetic FCC lattice'],
  [29, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 361.5, 361.5, 361.5, 90, 90, 90, 'empirical', 'Archetypal high-conductivity FCC metal'],
  [30, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Distorted HCP (6+6)', 74, 2, 266.5, 266.5, 494.7, 90, 90, 120, 'empirical', 'Elongated c/a = 1.856 axial ratio'],

  [31, 'Orthorhombic', 'orthorhombic', 'Base-Centered Orthorhombic', 'Cmce', 'oS8', 7, 'Capped (1+6)', null, 8, 451.9, 765.9, 452.6, 90, 90, 90, 'empirical', 'Contains covalent Ga₂ dimers, lowering melting point'],
  [32, 'Cubic', 'diamond', 'Diamond Cubic', 'Fd-3m', 'cF8', 4, 'Tetrahedral', 34, 8, 565.8, 565.8, 565.8, 90, 90, 90, 'empirical', 'Tetrahedral sp³ semiconductor crystal'],
  [33, 'Trigonal', 'trigonal', 'Rhombohedral (Gray As)', 'R-3m', 'hR6', 3, 'Trigonal pyramidal (3+3)', null, 6, 376.0, 376.0, 1054.8, 90, 90, 120, 'empirical', 'Puckered double layers in hexagonal setting'],
  [34, 'Trigonal', 'trigonal', 'Trigonal Helical Chains (Gray Se)', 'P3₁21', 'hP3', 2, 'Angular helical (2+4)', null, 3, 436.6, 436.6, 495.4, 90, 90, 120, 'empirical', 'Spiral polymeric selenium chains along c-axis'],
  [35, 'Orthorhombic', 'orthorhombic', 'Orthorhombic (Br₂)', 'Cmce', 'oS8', 1, 'Diatomic molecular', null, 8, 673.7, 454.8, 876.1, 90, 90, 90, 'cryogenic', 'Layered Br₂ molecular crystal below 266 K'],
  [36, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 570.6, 570.6, 570.6, 90, 90, 90, 'cryogenic', 'Van der Waals crystal below 115.8 K'],
  [37, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 558.5, 558.5, 558.5, 90, 90, 90, 'empirical', 'Large-radius alkali BCC cell'],
  [38, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 608.5, 608.5, 608.5, 90, 90, 90, 'empirical', 'α-Sr FCC; shifts to BCC at elevated temperature'],
  [39, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 364.7, 364.7, 573.1, 90, 90, 120, 'empirical', 'α-Y HCP structure'],
  [40, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 323.2, 323.2, 514.7, 90, 90, 120, 'empirical', 'α-Zr HCP; shifts to BCC above 1136 K'],

  [41, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 330.0, 330.0, 330.0, 90, 90, 90, 'empirical', 'Superconducting BCC transition metal'],
  [42, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 314.7, 314.7, 314.7, 90, 90, 90, 'empirical', 'High-melting refractory BCC metal'],
  [43, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 273.5, 273.5, 438.8, 90, 90, 120, 'empirical', 'Compact HCP lattice'],
  [44, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 270.6, 270.6, 428.2, 90, 90, 120, 'empirical', 'High-modulus platinum-group HCP lattice'],
  [45, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 380.3, 380.3, 380.3, 90, 90, 90, 'empirical', 'Close-packed noble metal FCC lattice'],
  [46, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 389.1, 389.1, 389.1, 90, 90, 90, 'empirical', 'Octahedral FCC sites absorb hydrogen atoms'],
  [47, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 408.5, 408.5, 408.5, 90, 90, 90, 'empirical', 'Classic close-packed FCC metal'],
  [48, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Distorted HCP (6+6)', 74, 2, 297.9, 297.9, 561.7, 90, 90, 120, 'empirical', 'Elongated c/a = 1.886 hexagonal lattice'],
  [49, 'Tetragonal', 'tetragonal', 'Body-Centered Tetragonal', 'I4/mmm', 'tI2', 12, 'Distorted cuboctahedral', 72, 2, 325.2, 325.2, 494.6, 90, 90, 90, 'empirical', 'Slightly stretched FCC-like tetragonal cell'],
  [50, 'Tetragonal', 'tetragonal', 'Body-Centered Tetragonal (β-Sn)', 'I4₁/amd', 'tI4', 6, 'Flattened tetrahedral (4+2)', 54, 4, 583.2, 583.2, 318.2, 90, 90, 90, 'empirical', 'White tin at STP; α-tin below 286 K is diamond cubic'],

  [51, 'Trigonal', 'trigonal', 'Rhombohedral', 'R-3m', 'hR6', 3, 'Trigonal pyramidal (3+3)', null, 6, 430.7, 430.7, 1127.3, 90, 90, 120, 'empirical', 'Buckled honeycomb bilayers stacked along c'],
  [52, 'Trigonal', 'trigonal', 'Trigonal Helical Chains', 'P3₁21', 'hP3', 2, 'Angular helical (2+4)', null, 3, 445.7, 445.7, 592.7, 90, 90, 120, 'empirical', 'Chiral helical chains along the c-axis'],
  [53, 'Orthorhombic', 'orthorhombic', 'Orthorhombic (I₂)', 'Cmce', 'oS8', 1, 'Diatomic molecular', null, 8, 718.0, 471.0, 981.0, 90, 90, 90, 'empirical', 'Planar sheets of I₂ molecules with weak interlayer contacts'],
  [54, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 619.7, 619.7, 619.7, 90, 90, 90, 'cryogenic', 'Van der Waals crystal below 161.4 K'],
  [55, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 614.1, 614.1, 614.1, 90, 90, 90, 'empirical', 'Largest elemental BCC unit cell at ambient pressure'],
  [56, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 502.3, 502.3, 502.3, 90, 90, 90, 'empirical', 'Heavy alkaline-earth BCC metal'],
  [57, 'Hexagonal', 'hcp', 'Double Hexagonal Close-Packed', 'P6₃/mmc', 'hP4', 12, 'Cuboctahedral + Anticub.', 74, 4, 377.4, 377.4, 1217.1, 90, 90, 120, 'empirical', 'ABAC 4-layer close-packed lanthanide stacking'],
  [58, 'Cubic', 'fcc', 'Face-Centered Cubic (γ-Ce)', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 516.1, 516.1, 516.1, 90, 90, 90, 'empirical', 'Volume collapses ~15% when compressed to α-Ce'],
  [59, 'Hexagonal', 'hcp', 'Double Hexagonal Close-Packed', 'P6₃/mmc', 'hP4', 12, 'Cuboctahedral + Anticub.', 74, 4, 367.2, 367.2, 1183.3, 90, 90, 120, 'empirical', 'ABAC 4-layer lanthanide close packing'],
  [60, 'Hexagonal', 'hcp', 'Double Hexagonal Close-Packed', 'P6₃/mmc', 'hP4', 12, 'Cuboctahedral + Anticub.', 74, 4, 365.8, 365.8, 1179.7, 90, 90, 120, 'empirical', 'ABAC close-packed magnetic lanthanide cell'],

  [61, 'Hexagonal', 'hcp', 'Double Hexagonal Close-Packed', 'P6₃/mmc', 'hP4', 12, 'Cuboctahedral + Anticub.', 74, 4, 365.0, 365.0, 1165.0, 90, 90, 120, 'empirical', 'ABAC 4-layer lanthanide stacking'],
  [62, 'Trigonal', 'trigonal', 'Rhombohedral (α-Sm)', 'R-3m', 'hR9', 12, '9-layer close-packed', 74, 9, 362.9, 362.9, 2620.7, 90, 90, 120, 'empirical', 'Unique 9-layer ABABCBCAC close-packed stacking'],
  [63, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 458.1, 458.1, 458.1, 90, 90, 90, 'empirical', 'Divalent Eu forms BCC instead of HCP'],
  [64, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 363.4, 363.4, 578.1, 90, 90, 120, 'empirical', 'Standard heavy lanthanide HCP lattice'],
  [65, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 360.5, 360.5, 569.7, 90, 90, 120, 'empirical', 'Rare-earth HCP crystal'],
  [66, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 359.1, 359.1, 565.0, 90, 90, 120, 'empirical', 'High-anisotropy magnetic HCP lattice'],
  [67, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 357.8, 357.8, 561.8, 90, 90, 120, 'empirical', 'Lanthanide HCP structure'],
  [68, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 355.9, 355.9, 558.5, 90, 90, 120, 'empirical', 'Lanthanide contraction narrows a and c'],
  [69, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 353.8, 353.8, 555.4, 90, 90, 120, 'empirical', 'Compact HCP lattice'],
  [70, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 548.5, 548.5, 548.5, 90, 90, 90, 'empirical', 'Divalent Yb adopts FCC rather than HCP'],

  [71, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 350.5, 350.5, 554.9, 90, 90, 120, 'empirical', 'Smallest lanthanide HCP cell due to f-contraction'],
  [72, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 319.6, 319.6, 505.1, 90, 90, 120, 'empirical', 'Dense HCP group-4 transition metal'],
  [73, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 330.1, 330.1, 330.1, 90, 90, 90, 'empirical', 'Refractory BCC transition metal'],
  [74, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 316.5, 316.5, 316.5, 90, 90, 90, 'empirical', 'Highest melting point metallic BCC lattice'],
  [75, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 276.1, 276.1, 445.6, 90, 90, 120, 'empirical', 'Ultra-stiff refractory HCP crystal'],
  [76, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 273.4, 273.4, 432.0, 90, 90, 120, 'empirical', 'Densest naturally occurring crystal lattice'],
  [77, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 383.9, 383.9, 383.9, 90, 90, 90, 'empirical', 'Ultra-dense corrosion-resistant FCC cell'],
  [78, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 392.4, 392.4, 392.4, 90, 90, 90, 'empirical', 'Catalytically active FCC noble metal'],
  [79, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 407.8, 407.8, 407.8, 90, 90, 90, 'empirical', 'Relativistically contracted malleable FCC lattice'],
  [80, 'Trigonal', 'trigonal', 'Rhombohedral (α-Hg)', 'R-3m', 'hR1', 6, 'Trigonal antiprism', null, 1, 300.5, 300.5, 300.5, 70.5, 70.5, 70.5, 'cryogenic', 'Distorted simple cubic rhombohedron below 234 K'],

  [81, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 345.7, 345.7, 552.5, 90, 90, 120, 'empirical', 'α-Tl HCP; converts to BCC above 503 K'],
  [82, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 495.1, 495.1, 495.1, 90, 90, 90, 'empirical', 'Heavy post-transition FCC crystal'],
  [83, 'Trigonal', 'trigonal', 'Rhombohedral', 'R-3m', 'hR6', 3, 'Trigonal pyramidal (3+3)', null, 6, 454.6, 454.6, 1186.2, 90, 90, 120, 'empirical', 'Puckered bilayers give bismuth its hopper crystals'],
  [84, 'Cubic', 'sc', 'Simple Cubic (α-Po)', 'Pm-3m', 'cP1', 6, 'Octahedral', 52, 1, 334.5, 334.5, 334.5, 90, 90, 90, 'empirical', 'Only element with a primitive simple cubic cell at STP'],
  [85, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 520.0, 520.0, 520.0, 90, 90, 90, 'predicted', 'Relativistic DFT predicts monatomic FCC metallic solid'],
  [86, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 645.0, 645.0, 645.0, 90, 90, 90, 'predicted', 'Predicted cryogenic van der Waals FCC crystal'],
  [87, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 609.0, 609.0, 609.0, 90, 90, 90, 'predicted', 'Predicted alkali metal BCC structure'],
  [88, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 514.8, 514.8, 514.8, 90, 90, 90, 'empirical', 'Measured BCC alkaline-earth crystal'],
  [89, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 531.1, 531.1, 531.1, 90, 90, 90, 'empirical', 'Close-packed actinide FCC cell'],
  [90, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 508.4, 508.4, 508.4, 90, 90, 90, 'empirical', 'α-Th FCC; transitions to BCC above 1633 K'],

  [91, 'Tetragonal', 'tetragonal', 'Body-Centered Tetragonal', 'I4/mmm', 'tI2', 10, 'Dodecahedral (8+2)', null, 2, 392.5, 392.5, 323.8, 90, 90, 90, 'empirical', 'Compressed c/a = 0.825 tetragonal actinide cell'],
  [92, 'Orthorhombic', 'orthorhombic', 'Base-Centered Orthorhombic (α-U)', 'Cmcm', 'oS4', 12, 'Distorted close-packed', null, 4, 285.4, 586.9, 495.5, 90, 90, 90, 'empirical', 'Corrugated 5f-bonded sheets at room temperature'],
  [93, 'Orthorhombic', 'orthorhombic', 'Orthorhombic (α-Np)', 'Pnma', 'oP8', 4, 'Irregular 5f-bonded', null, 8, 666.3, 472.3, 488.7, 90, 90, 90, 'empirical', 'Low-symmetry itinerant 5f actinide lattice'],
  [94, 'Monoclinic', 'monoclinic', 'Simple Monoclinic (α-Pu)', 'P2₁/m', 'mP16', 12, 'Irregular 12–16 fold', null, 16, 618.3, 482.2, 1096.3, 90, 101.8, 90, 'empirical', 'Remarkably complex 16-atom monoclinic α-phase'],
  [95, 'Hexagonal', 'hcp', 'Double Hexagonal Close-Packed', 'P6₃/mmc', 'hP4', 12, 'Cuboctahedral + Anticub.', 74, 4, 346.8, 346.8, 1124.1, 90, 90, 120, 'empirical', 'Localized 5f electrons restore lanthanide-like DHCP'],
  [96, 'Hexagonal', 'hcp', 'Double Hexagonal Close-Packed', 'P6₃/mmc', 'hP4', 12, 'Cuboctahedral + Anticub.', 74, 4, 349.6, 349.6, 1133.1, 90, 90, 120, 'empirical', 'ABAC 4-layer actinide crystal'],
  [97, 'Hexagonal', 'hcp', 'Double Hexagonal Close-Packed', 'P6₃/mmc', 'hP4', 12, 'Cuboctahedral + Anticub.', 74, 4, 341.6, 341.6, 1106.9, 90, 90, 120, 'empirical', 'ABAC 4-layer actinide crystal'],
  [98, 'Hexagonal', 'hcp', 'Double Hexagonal Close-Packed', 'P6₃/mmc', 'hP4', 12, 'Cuboctahedral + Anticub.', 74, 4, 338.4, 338.4, 1102.5, 90, 90, 120, 'empirical', 'α-Cf DHCP structure'],
  [99, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 575.0, 575.0, 575.0, 90, 90, 90, 'empirical', 'Divalent character produces an expanded FCC cell'],
  [100, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 570.0, 570.0, 570.0, 90, 90, 90, 'predicted', 'Predicted divalent late-actinide FCC lattice'],

  [101, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 565.0, 565.0, 565.0, 90, 90, 90, 'predicted', 'Predicted divalent actinide FCC structure'],
  [102, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 562.0, 562.0, 562.0, 90, 90, 90, 'predicted', 'Predicted Yb-analog FCC close-packed cell'],
  [103, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 345.0, 345.0, 548.0, 90, 90, 120, 'predicted', 'Predicted trivalent Lu-analog HCP lattice'],
  [104, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 318.0, 318.0, 502.0, 90, 90, 120, 'predicted', 'Predicted Hf-analog HCP superheavy metal'],
  [105, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 330.0, 330.0, 330.0, 90, 90, 90, 'predicted', 'Predicted Ta-analog BCC lattice'],
  [106, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 318.0, 318.0, 318.0, 90, 90, 90, 'predicted', 'Predicted W-analog BCC lattice'],
  [107, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 279.0, 279.0, 448.0, 90, 90, 120, 'predicted', 'Predicted Re-analog HCP lattice'],
  [108, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 277.0, 277.0, 437.0, 90, 90, 120, 'predicted', 'Predicted ultra-dense Os-analog HCP lattice'],
  [109, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 386.0, 386.0, 386.0, 90, 90, 90, 'predicted', 'Predicted Ir-analog FCC lattice'],
  [110, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 312.0, 312.0, 312.0, 90, 90, 90, 'predicted', 'Relativistic calculations favor BCC over FCC'],

  [111, 'Cubic', 'bcc', 'Body-Centered Cubic', 'Im-3m', 'cI2', 8, 'Cubic', 68, 2, 322.0, 322.0, 322.0, 90, 90, 90, 'predicted', 'Relativistic spin–orbit effects favor BCC'],
  [112, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 310.0, 310.0, 515.0, 90, 90, 120, 'predicted', 'Predicted dense volatile HCP solid'],
  [113, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 340.0, 340.0, 550.0, 90, 90, 120, 'predicted', 'Predicted HCP superheavy crystal'],
  [114, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 518.0, 518.0, 518.0, 90, 90, 90, 'predicted', 'Predicted closed-7p₁/₂ FCC solid'],
  [115, 'Hexagonal', 'hcp', 'Hexagonal Close-Packed', 'P6₃/mmc', 'hP2', 12, 'Anticuboctahedral', 74, 2, 370.0, 370.0, 590.0, 90, 90, 120, 'predicted', 'Predicted HCP relativistic crystal'],
  [116, 'Orthorhombic', 'orthorhombic', 'Orthorhombic', 'Cmce', 'oS8', 6, 'Distorted octahedral', null, 8, 490.0, 520.0, 610.0, 90, 90, 90, 'predicted', 'Predicted heavier chalcogen solid'],
  [117, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 540.0, 540.0, 540.0, 90, 90, 90, 'predicted', 'Relativistic spin–orbit splitting favors metallic FCC'],
  [118, 'Cubic', 'fcc', 'Face-Centered Cubic', 'Fm-3m', 'cF4', 12, 'Cuboctahedral', 74, 4, 650.0, 650.0, 650.0, 90, 90, 90, 'predicted', 'Predicted high-polarizability FCC solid at STP'],
];

export const ELEMENT_CRYSTALS: Record<number, CrystalProfile> = Object.fromEntries(
  CRYSTAL_TUPLES.map(
    ([
      atomicNumber,
      crystalSystem,
      archetype,
      structureName,
      spaceGroup,
      pearsonSymbol,
      coordinationNumber,
      coordinationGeometry,
      packingEfficiencyPct,
      atomsPerUnitCell,
      aPm,
      bPm,
      cPm,
      alphaDeg,
      betaDeg,
      gammaDeg,
      status,
      note,
    ]) => [
      atomicNumber,
      {
        atomicNumber,
        crystalSystem,
        archetype,
        structureName,
        spaceGroup,
        pearsonSymbol,
        coordinationNumber,
        coordinationGeometry,
        packingEfficiencyPct,
        atomsPerUnitCell,
        aPm,
        bPm,
        cPm,
        alphaDeg,
        betaDeg,
        gammaDeg,
        status,
        note,
      } satisfies CrystalProfile,
    ]
  )
);
