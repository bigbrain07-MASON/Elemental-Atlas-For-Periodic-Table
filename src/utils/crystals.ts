import type { CrystalDataStatus, CrystalProfile } from '../data/crystals';

export type Vec3 = [number, number, number];

export interface CrystalAtomNode {
  id: string;
  position: Vec3;
  role: 'focal' | 'coordinated' | 'unit-cell';
  /** Relative sphere radius multiplier */
  radiusScale: number;
}

export interface CrystalBondSegment {
  from: Vec3;
  to: Vec3;
  kind: 'coordination' | 'covalent';
}

export interface CrystalUnitCellGeometry {
  atoms: CrystalAtomNode[];
  cellEdges: [Vec3, Vec3][];
  bonds: CrystalBondSegment[];
  axisVectors: {
    origin: Vec3;
    aTip: Vec3;
    bTip: Vec3;
    cTip: Vec3;
  };
  /** Number of nearest-neighbor coordination bonds rendered around the focal atom */
  renderedCoordinationCount: number;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function add3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function sub3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale3(v: Vec3, s: number): Vec3 {
  return [v[0] * s, v[1] * s, v[2] * s];
}

function dist3(a: Vec3, b: Vec3): number {
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Computes crystallographic basis vectors (a, b, c) in Three.js space (+Y up)
 * from lattice constants (a, b, c, alpha, beta, gamma), keeping extreme aspect
 * ratios legible inside the compact 3D viewport.
 */
export function computeLatticeBasisVectors(profile: CrystalProfile): {
  aVec: Vec3;
  bVec: Vec3;
  cVec: Vec3;
} {
  // Clamp visual edge ratios so very tall cells (e.g. Sm c/a=7.2) stay readable
  const base = Math.max(1, profile.aPm);
  const ratioA = 1;
  const ratioB = clamp(profile.bPm / base, 0.62, 1.65);
  const ratioC = clamp(profile.cPm / base, 0.62, 1.85);

  const alpha = degToRad(clamp(profile.alphaDeg, 45, 135));
  const beta = degToRad(clamp(profile.betaDeg, 45, 135));
  const gamma = degToRad(clamp(profile.gammaDeg, 45, 135));

  // Standard crystallographic Cartesian basis in XY-plane, then map Z -> +Y (up)
  const cosA = Math.cos(alpha);
  const cosB = Math.cos(beta);
  const cosG = Math.cos(gamma);
  const sinG = Math.max(0.25, Math.sin(gamma));

  const ax = ratioA;
  const bx = ratioB * cosG;
  const by = ratioB * sinG;

  const cx = ratioC * cosB;
  const cy = (ratioC * (cosA - cosB * cosG)) / sinG;
  const czSq = Math.max(0.18, ratioC * ratioC - cx * cx - cy * cy);
  const cz = Math.sqrt(czSq);

  // Normalize so max basis norm scales nicely to ~1.55 scene units
  const maxLen = Math.max(ax, Math.hypot(bx, by), Math.hypot(cx, cy, cz));
  const scale = 1.55 / maxLen;

  // Map crystallographic (x, y, z) -> Three.js (x, z_up, y_depth)
  const aVec: Vec3 = [ax * scale, 0, 0];
  const bVec: Vec3 = [bx * scale, 0, by * scale];
  const cVec: Vec3 = [cx * scale, cz * scale, cy * scale];

  return { aVec, bVec, cVec };
}

function fracToWorld(u: number, v: number, w: number, aVec: Vec3, bVec: Vec3, cVec: Vec3): Vec3 {
  return [
    u * aVec[0] + v * bVec[0] + w * cVec[0],
    u * aVec[1] + v * bVec[1] + w * cVec[1],
    u * aVec[2] + v * bVec[2] + w * cVec[2],
  ];
}

function buildParallelepipedEdges(aVec: Vec3, bVec: Vec3, cVec: Vec3): [Vec3, Vec3][] {
  const p000: Vec3 = [0, 0, 0];
  const p100 = aVec;
  const p010 = bVec;
  const p001 = cVec;
  const p110 = add3(aVec, bVec);
  const p101 = add3(aVec, cVec);
  const p011 = add3(bVec, cVec);
  const p111 = add3(p110, cVec);

  return [
    [p000, p100],
    [p000, p010],
    [p000, p001],
    [p100, p110],
    [p100, p101],
    [p010, p110],
    [p010, p011],
    [p001, p101],
    [p001, p011],
    [p110, p111],
    [p101, p111],
    [p011, p111],
  ];
}

function buildHexPrismGeometry(cRatio: number): {
  atoms: CrystalAtomNode[];
  edges: [Vec3, Vec3][];
  bonds: CrystalBondSegment[];
  aVec: Vec3;
  bVec: Vec3;
  cVec: Vec3;
} {
  // Hexagonal close-packed prism centered around origin
  const r = 0.88;
  const halfH = clamp(cRatio, 1.1, 2.0) * 0.44;
  const atoms: CrystalAtomNode[] = [];
  const edges: [Vec3, Vec3][] = [];
  const bonds: CrystalBondSegment[] = [];

  const ringCoords = (y: number): Vec3[] =>
    Array.from({ length: 6 }, (_, i) => {
      const ang = (i * Math.PI) / 3;
      return [Math.cos(ang) * r, y, Math.sin(ang) * r];
    });

  const botRing = ringCoords(-halfH);
  const topRing = ringCoords(halfH);

  // Hexagonal prism wireframe
  for (let i = 0; i < 6; i++) {
    const next = (i + 1) % 6;
    edges.push([botRing[i], botRing[next]]);
    edges.push([topRing[i], topRing[next]]);
    edges.push([botRing[i], topRing[i]]);
  }

  // B-layer interior atoms at y = 0 (3 sites in alternating triangular pockets)
  const bRadius = r / Math.sqrt(3);
  const bLayer: Vec3[] = [0, 1, 2].map((k) => {
    const ang = Math.PI / 6 + (k * 2 * Math.PI) / 3;
    return [Math.cos(ang) * bRadius, 0, Math.sin(ang) * bRadius];
  });

  // Add B-layer symmetry neighbors outside prism only for focal coordination?
  // Better: place focal atom at [0, -halfH, 0]? No — if focal is [0, 0, 0] in A-B-A?
  // Actually placing A at y = 0 (center + 6 ring) and B at y = +halfH and -halfH gives an EXACT 12-coordinated central atom at [0,0,0]!
  // Let's keep the classic A(bot)-B(mid)-A(top) prism AND make the center of the A-layer at [0,0,0] if we want 12 bonds,
  // OR focus on bLayer[0] with 6 inside-prism bonds + 6 outer-B? Actually centering the hexagonal prism as B(-halfH) - A(0) - B(+halfH)
  // gives BOTH the unmistakable hexagonal prism outline AND all 12 nearest neighbors (6 in-plane + 3 above + 3 below) completely inside the prism!
  const midRing = ringCoords(0);
  const focal: Vec3 = [0, 0, 0];

  // Re-build prism with A at y=0 (7 atoms) and B triangles at y=-halfH and y=+halfH (3+3 atoms) + top/bot prism ring outlines
  const bBot: Vec3[] = [0, 1, 2].map((k) => {
    const ang = Math.PI / 6 + (k * 2 * Math.PI) / 3;
    return [Math.cos(ang) * bRadius, -halfH, Math.sin(ang) * bRadius];
  });
  const bTop: Vec3[] = [0, 1, 2].map((k) => {
    const ang = Math.PI / 6 + (k * 2 * Math.PI) / 3;
    return [Math.cos(ang) * bRadius, halfH, Math.sin(ang) * bRadius];
  });

  atoms.push({
    id: 'hcp-focal',
    position: focal,
    role: 'focal',
    radiusScale: 1.08,
  });

  midRing.forEach((pos, idx) => {
    atoms.push({
      id: `hcp-a-${idx}`,
      position: pos,
      role: 'coordinated',
      radiusScale: 0.96,
    });
    bonds.push({ from: focal, to: pos, kind: 'coordination' });
  });

  bBot.forEach((pos, idx) => {
    atoms.push({
      id: `hcp-bbot-${idx}`,
      position: pos,
      role: 'coordinated',
      radiusScale: 0.96,
    });
    bonds.push({ from: focal, to: pos, kind: 'coordination' });
  });

  bTop.forEach((pos, idx) => {
    atoms.push({
      id: `hcp-btop-${idx}`,
      position: pos,
      role: 'coordinated',
      radiusScale: 0.96,
    });
    bonds.push({ from: focal, to: pos, kind: 'coordination' });
  });

  // Connect B-plane triangles faintly via cell edges for crisp depth
  for (let i = 0; i < 3; i++) {
    const next = (i + 1) % 3;
    edges.push([bBot[i], bBot[next]]);
    edges.push([bTop[i], bTop[next]]);
  }

  return {
    atoms,
    edges,
    bonds,
    aVec: [r, 0, 0],
    bVec: [r * Math.cos((2 * Math.PI) / 3), 0, r * Math.sin((2 * Math.PI) / 3)],
    cVec: [0, halfH * 2, 0],
  };
}

/**
 * Generates centered 3D atoms, unit cell wireframe edges, and coordination
 * bonds for any element's CrystalProfile.
 */
export function buildUnitCellGeometry(profile: CrystalProfile): CrystalUnitCellGeometry {
  if (profile.archetype === 'hcp') {
    const cRatio = profile.cPm / Math.max(1, profile.aPm);
    const hex = buildHexPrismGeometry(cRatio);
    return {
      atoms: hex.atoms,
      cellEdges: hex.edges,
      bonds: hex.bonds,
      axisVectors: {
        origin: [-1.05, -0.78, -0.95],
        aTip: [-0.6, -0.78, -0.95],
        bTip: [-1.05 + 0.45 * Math.cos(Math.PI / 3), -0.78, -0.95 + 0.45 * Math.sin(Math.PI / 3)],
        cTip: [-1.05, -0.33, -0.95],
      },
      renderedCoordinationCount: hex.bonds.filter((b) => b.kind === 'coordination').length,
    };
  }

  const { aVec, bVec, cVec } = computeLatticeBasisVectors(profile);
  const centerOffset = scale3(add3(add3(aVec, bVec), cVec), 0.5);

  const toCentered = (u: number, v: number, w: number): Vec3 =>
    sub3(fracToWorld(u, v, w, aVec, bVec, cVec), centerOffset);

  const cellEdges = buildParallelepipedEdges(aVec, bVec, cVec).map(
    ([s, e]) => [sub3(s, centerOffset), sub3(e, centerOffset)] as [Vec3, Vec3]
  );

  const atoms: CrystalAtomNode[] = [];
  const bonds: CrystalBondSegment[] = [];

  const cornerCoords: [number, number, number][] = [];
  for (const u of [0, 1]) {
    for (const v of [0, 1]) {
      for (const w of [0, 1]) {
        cornerCoords.push([u, v, w]);
      }
    }
  }

  const faceCenterCoords: [number, number, number][] = [
    [0.5, 0.5, 0],
    [0.5, 0.5, 1],
    [0.5, 0, 0.5],
    [0.5, 1, 0.5],
    [0, 0.5, 0.5],
    [1, 0.5, 0.5],
  ];

  const baseScale = profile.archetype === 'diamond' ? 0.65 : 0.92;

  if (profile.archetype === 'sc') {
    // Simple cubic: 8 corners; focal corner (0,0,0) has 6 orthogonal neighbors
    // Include 3 unit-cell edges from (0,0,0) and 3 extended axial neighbors for CN=6
    const focalPos = toCentered(0, 0, 0);
    const neighborFracs: [number, number, number][] = [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
      [-1, 0, 0],
      [0, -1, 0],
      [0, 0, -1],
    ];
    const neighborSet = new Set(neighborFracs.map((f) => f.join(',')));

    atoms.push({
      id: 'sc-focal',
      position: focalPos,
      role: 'focal',
      radiusScale: 1.06,
    });

    cornerCoords.forEach((f, idx) => {
      if (f[0] === 0 && f[1] === 0 && f[2] === 0) return;
      const pos = toCentered(f[0], f[1], f[2]);
      const isCoord = neighborSet.has(f.join(','));
      atoms.push({
        id: `sc-c-${idx}`,
        position: pos,
        role: isCoord ? 'coordinated' : 'unit-cell',
        radiusScale: baseScale,
      });
      if (isCoord) {
        bonds.push({ from: focalPos, to: pos, kind: 'coordination' });
      }
    });

    // 3 extended octahedral coordination neighbors
    neighborFracs.slice(3).forEach((f, idx) => {
      const pos = toCentered(f[0], f[1], f[2]);
      atoms.push({
        id: `sc-ext-${idx}`,
        position: pos,
        role: 'coordinated',
        radiusScale: baseScale * 0.9,
      });
      bonds.push({ from: focalPos, to: pos, kind: 'coordination' });
    });
  } else if (profile.archetype === 'bcc') {
    const focalPos = toCentered(0.5, 0.5, 0.5);
    atoms.push({
      id: 'bcc-focal',
      position: focalPos,
      role: 'focal',
      radiusScale: 1.06,
    });
    cornerCoords.forEach((f, idx) => {
      const pos = toCentered(f[0], f[1], f[2]);
      atoms.push({
        id: `bcc-c-${idx}`,
        position: pos,
        role: 'coordinated',
        radiusScale: baseScale,
      });
      bonds.push({ from: focalPos, to: pos, kind: 'coordination' });
    });
  } else if (profile.archetype === 'fcc') {
    // Focal at top/front face center (0.5, 0.5, 1) or bottom face (0.5, 0.5, 0)?
    // Pick (0.5, 0.5, 0.5)? No, FCC doesn't have a body center! Pick front face (0.5, 0.5, 1) -> 12 cuboctahedral neighbors!
    const focalFrac: [number, number, number] = [0.5, 0.5, 0];
    const focalPos = toCentered(...focalFrac);

    const coordFracs: [number, number, number][] = [
      // 4 in-plane corners (w = 0)
      [0, 0, 0],
      [1, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
      // 4 upper face centers (w = 0.5)
      [0.5, 0, 0.5],
      [0.5, 1, 0.5],
      [0, 0.5, 0.5],
      [1, 0.5, 0.5],
      // 4 lower face centers (w = -0.5)
      [0.5, 0, -0.5],
      [0.5, 1, -0.5],
      [0, 0.5, -0.5],
      [1, 0.5, -0.5],
    ];
    const coordKeys = new Set(coordFracs.map((f) => f.join(',')));

    atoms.push({
      id: 'fcc-focal',
      position: focalPos,
      role: 'focal',
      radiusScale: 1.05,
    });

    cornerCoords.forEach((f, idx) => {
      const key = f.join(',');
      atoms.push({
        id: `fcc-c-${idx}`,
        position: toCentered(f[0], f[1], f[2]),
        role: coordKeys.has(key) ? 'coordinated' : 'unit-cell',
        radiusScale: baseScale * 0.94,
      });
    });

    faceCenterCoords.forEach((f, idx) => {
      const key = f.join(',');
      if (key === focalFrac.join(',')) return;
      atoms.push({
        id: `fcc-f-${idx}`,
        position: toCentered(f[0], f[1], f[2]),
        role: coordKeys.has(key) ? 'coordinated' : 'unit-cell',
        radiusScale: baseScale * 0.94,
      });
    });

    // Extended 4 lower face neighbors for exact CN=12 cuboctahedron
    coordFracs.slice(8).forEach((f, idx) => {
      atoms.push({
        id: `fcc-ext-${idx}`,
        position: toCentered(f[0], f[1], f[2]),
        role: 'coordinated',
        radiusScale: baseScale * 0.88,
      });
    });

    coordFracs.forEach((f) => {
      bonds.push({
        from: focalPos,
        to: toCentered(f[0], f[1], f[2]),
        kind: 'coordination',
      });
    });
  } else if (profile.archetype === 'diamond') {
    const interiorFracs: [number, number, number][] = [
      [0.25, 0.25, 0.25],
      [0.75, 0.75, 0.25],
      [0.75, 0.25, 0.75],
      [0.25, 0.75, 0.75],
    ];
    const focalNeighbors: [number, number, number][] = [
      [0, 0, 0],
      [0.5, 0.5, 0],
      [0.5, 0, 0.5],
      [0, 0.5, 0.5],
    ];
    const focalNeighborSet = new Set(focalNeighbors.map((f) => f.join(',')));

    const focalPos = toCentered(0.25, 0.25, 0.25);
    atoms.push({
      id: 'dia-focal',
      position: focalPos,
      role: 'focal',
      radiusScale: 0.88,
    });

    cornerCoords.forEach((f, idx) => {
      atoms.push({
        id: `dia-c-${idx}`,
        position: toCentered(f[0], f[1], f[2]),
        role: focalNeighborSet.has(f.join(',')) ? 'coordinated' : 'unit-cell',
        radiusScale: baseScale,
      });
    });

    faceCenterCoords.forEach((f, idx) => {
      atoms.push({
        id: `dia-f-${idx}`,
        position: toCentered(f[0], f[1], f[2]),
        role: focalNeighborSet.has(f.join(',')) ? 'coordinated' : 'unit-cell',
        radiusScale: baseScale,
      });
    });

    interiorFracs.slice(1).forEach((f, idx) => {
      atoms.push({
        id: `dia-i-${idx}`,
        position: toCentered(f[0], f[1], f[2]),
        role: 'unit-cell',
        radiusScale: baseScale,
      });
    });

    // Tetrahedral bonds around focal atom + all interior atoms
    const tetraBondsForInterior = (c: [number, number, number]): [number, number, number][] => {
      const sign = (x: number) => (x < 0.5 ? -0.25 : 0.25);
      const sx = sign(c[0]);
      const sy = sign(c[1]);
      const sz = sign(c[2]);
      return [
        [c[0] + sx, c[1] + sy, c[2] + sz],
        [c[0] - sx, c[1] - sy, c[2] + sz],
        [c[0] - sx, c[1] + sy, c[2] - sz],
        [c[0] + sx, c[1] - sy, c[2] - sz],
      ];
    };

    interiorFracs.forEach((center, idx) => {
      const cPos = toCentered(...center);
      tetraBondsForInterior(center).forEach((nFrac) => {
        bonds.push({
          from: cPos,
          to: toCentered(...nFrac),
          kind: idx === 0 ? 'coordination' : 'covalent',
        });
      });
    });
  } else if (profile.archetype === 'tetragonal') {
    const focalPos = toCentered(0.5, 0.5, 0.5);
    atoms.push({
      id: 'tet-focal',
      position: focalPos,
      role: 'focal',
      radiusScale: 1.0,
    });
    cornerCoords.forEach((f, idx) => {
      const pos = toCentered(f[0], f[1], f[2]);
      atoms.push({
        id: `tet-c-${idx}`,
        position: pos,
        role: 'coordinated',
        radiusScale: baseScale * 0.92,
      });
      bonds.push({ from: focalPos, to: pos, kind: 'coordination' });
    });
  } else if (profile.archetype === 'orthorhombic') {
    const focalPos = toCentered(0.5, 0.5, 0.5);
    atoms.push({
      id: 'ort-focal',
      position: focalPos,
      role: 'focal',
      radiusScale: 0.98,
    });
    const baseFaces: [number, number, number][] = [
      [0.5, 0.5, 0],
      [0.5, 0.5, 1],
      [0.5, 0, 0.5],
      [0.5, 1, 0.5],
    ];
    const allSites: { frac: [number, number, number]; pos: Vec3; id: string }[] = [];
    cornerCoords.forEach((f, idx) => {
      allSites.push({ frac: f, pos: toCentered(...f), id: `ort-c-${idx}` });
    });
    baseFaces.forEach((f, idx) => {
      allSites.push({ frac: f, pos: toCentered(...f), id: `ort-f-${idx}` });
    });
    // Pick nearest neighbors up to min(CN, 8)
    const sorted = allSites
      .map((s) => ({ ...s, d: dist3(s.pos, focalPos) }))
      .sort((a, b) => a.d - b.d);
    const coordCount = clamp(profile.coordinationNumber, 2, 8);
    sorted.forEach((s, idx) => {
      const isCoord = idx < coordCount;
      atoms.push({
        id: s.id,
        position: s.pos,
        role: isCoord ? 'coordinated' : 'unit-cell',
        radiusScale: baseScale * 0.88,
      });
      if (isCoord) {
        bonds.push({ from: focalPos, to: s.pos, kind: 'coordination' });
      }
    });
  } else {
    // Monoclinic or Trigonal / Rhombohedral cell
    const isTrigonalHex =
      profile.archetype === 'trigonal' && Math.abs(profile.gammaDeg - 120) < 1;

    if (isTrigonalHex) {
      // Puckered/helical trigonal lattice inside hexagonal-setting cell
      const interiorFracs: [number, number, number][] = [
        [0.33, 0.67, 0.35],
        [0.67, 0.33, 0.65],
      ];
      const focalPos = toCentered(...interiorFracs[0]);
      atoms.push({
        id: 'tri-focal',
        position: focalPos,
        role: 'focal',
        radiusScale: 0.94,
      });
      const sites: { pos: Vec3; id: string }[] = [
        { pos: toCentered(...interiorFracs[1]), id: 'tri-int-1' },
      ];
      cornerCoords.forEach((f, idx) => {
        sites.push({ pos: toCentered(...f), id: `tri-c-${idx}` });
      });
      const sorted = sites
        .map((s) => ({ ...s, d: dist3(s.pos, focalPos) }))
        .sort((a, b) => a.d - b.d);
      const coordCount = clamp(profile.coordinationNumber, 2, 6);
      sorted.forEach((s, idx) => {
        const isCoord = idx < coordCount;
        atoms.push({
          id: s.id,
          position: s.pos,
          role: isCoord ? 'coordinated' : 'unit-cell',
          radiusScale: baseScale * 0.86,
        });
        if (isCoord) {
          bonds.push({ from: focalPos, to: s.pos, kind: 'coordination' });
        }
      });
    } else {
      // True sheared monoclinic or rhombohedral (alpha != 90°) lattice
      const focalPos = toCentered(0.5, 0.5, 0.5);
      atoms.push({
        id: 'sheared-focal',
        position: focalPos,
        role: 'focal',
        radiusScale: 0.96,
      });
      const sorted = cornerCoords
        .map((f, idx) => {
          const pos = toCentered(...f);
          return { id: `sheared-c-${idx}`, pos, d: dist3(pos, focalPos) };
        })
        .sort((a, b) => a.d - b.d);
      const coordCount = clamp(profile.coordinationNumber, 4, 8);
      sorted.forEach((s, idx) => {
        const isCoord = idx < coordCount;
        atoms.push({
          id: s.id,
          position: s.pos,
          role: isCoord ? 'coordinated' : 'unit-cell',
          radiusScale: baseScale * 0.88,
        });
        if (isCoord) {
          bonds.push({ from: focalPos, to: s.pos, kind: 'coordination' });
        }
      });
    }
  }

  const origin = sub3([0, 0, 0], centerOffset);
  const axisLen = 0.42;
  const normTip = (v: Vec3): Vec3 => {
    const len = Math.max(1e-6, Math.hypot(v[0], v[1], v[2]));
    return add3(origin, scale3(v, axisLen / len));
  };

  return {
    atoms,
    cellEdges,
    bonds,
    axisVectors: {
      origin,
      aTip: normTip(aVec),
      bTip: normTip(bVec),
      cTip: normTip(cVec),
    },
    renderedCoordinationCount: bonds.filter((b) => b.kind === 'coordination').length,
  };
}

export function formatLatticeConstants(profile: CrystalProfile): string {
  const sameAB = Math.abs(profile.aPm - profile.bPm) < 0.05;
  const sameBC = Math.abs(profile.bPm - profile.cPm) < 0.05;

  if (sameAB && sameBC) {
    return `a = ${profile.aPm.toFixed(1)} pm`;
  }
  if (sameAB) {
    return `a=${profile.aPm.toFixed(1)}, c=${profile.cPm.toFixed(1)} pm`;
  }
  return `${profile.aPm.toFixed(0)} × ${profile.bPm.toFixed(0)} × ${profile.cPm.toFixed(0)} pm`;
}

export function formatLatticeAngles(profile: CrystalProfile): string {
  if (
    Math.abs(profile.alphaDeg - 90) < 0.05 &&
    Math.abs(profile.betaDeg - 90) < 0.05 &&
    Math.abs(profile.gammaDeg - 90) < 0.05
  ) {
    return 'α = β = γ = 90°';
  }
  if (
    Math.abs(profile.alphaDeg - 90) < 0.05 &&
    Math.abs(profile.betaDeg - 90) < 0.05 &&
    Math.abs(profile.gammaDeg - 120) < 0.05
  ) {
    return 'α=β=90°, γ=120°';
  }
  if (
    Math.abs(profile.alphaDeg - profile.betaDeg) < 0.05 &&
    Math.abs(profile.betaDeg - profile.gammaDeg) < 0.05
  ) {
    return `α=β=γ=${profile.alphaDeg.toFixed(1)}°`;
  }
  return `α=${profile.alphaDeg.toFixed(0)}° β=${profile.betaDeg.toFixed(1)}° γ=${profile.gammaDeg.toFixed(0)}°`;
}

export function formatCrystalStatusLabel(status: CrystalDataStatus): string {
  switch (status) {
    case 'empirical':
      return 'Experimental XRD';
    case 'cryogenic':
      return 'Cryogenic solid';
    case 'predicted':
      return 'DFT predicted';
  }
}
