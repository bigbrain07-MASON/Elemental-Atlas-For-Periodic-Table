import type { ElementCategory } from '../data/categories';

export interface SpringNode2D {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export interface SpringScalar {
  value: number;
  velocity: number;
}

export interface NeonPalette {
  core: string;
  mid: string;
  edge: string;
  glow: string;
}

const DEFAULT_NEON: NeonPalette = {
  core: '#67E8F9', // Electric neon cyan inside center
  mid: '#8B5CF6', // Luminous Gemini violet
  edge: '#EC4899', // Vivid neon magenta rim
  glow: 'rgba(56, 189, 248, 0.55)',
};

const CATEGORY_NEON_MAP: Record<ElementCategory, NeonPalette> = {
  'alkali-metal': {
    core: '#FDA4AF',
    mid: '#FB7185',
    edge: '#F43F5E',
    glow: 'rgba(244, 63, 94, 0.55)',
  },
  'alkaline-earth': {
    core: '#FDE047',
    mid: '#F59E0B',
    edge: '#EA580C',
    glow: 'rgba(245, 158, 11, 0.55)',
  },
  'transition-metal': {
    core: '#67E8F9',
    mid: '#38BDF8',
    edge: '#6366F1',
    glow: 'rgba(56, 189, 248, 0.55)',
  },
  'post-transition': {
    core: '#5EEAD4',
    mid: '#14B8A6',
    edge: '#0EA5E9',
    glow: 'rgba(20, 184, 166, 0.55)',
  },
  metalloid: {
    core: '#6EE7B7',
    mid: '#10B981',
    edge: '#06B6D4',
    glow: 'rgba(16, 185, 129, 0.55)',
  },
  'reactive-nonmetal': {
    core: '#A5B4FC',
    mid: '#818CF8',
    edge: '#C084FC',
    glow: 'rgba(129, 140, 248, 0.55)',
  },
  'noble-gas': {
    core: '#E9D5FF',
    mid: '#A855F7',
    edge: '#EC4899',
    glow: 'rgba(168, 85, 247, 0.58)',
  },
  lanthanide: {
    core: '#FDBA74',
    mid: '#FB923C',
    edge: '#F43F5E',
    glow: 'rgba(251, 146, 60, 0.55)',
  },
  actinide: {
    core: '#F5D0FE',
    mid: '#E879F9',
    edge: '#8B5CF6',
    glow: 'rgba(232, 121, 249, 0.55)',
  },
  unknown: DEFAULT_NEON,
};

export function getPuttyInsideNeon(
  category?: ElementCategory | null
): NeonPalette {
  if (!category) {
    return DEFAULT_NEON;
  }
  return CATEGORY_NEON_MAP[category] ?? DEFAULT_NEON;
}

/**
 * Generates a continuously shifting high-saturation neon gradient palette for a given hue phase (in degrees).
 */
export function computeAnimatedNeonPalette(hueDeg: number): NeonPalette {
  const h = ((hueDeg % 360) + 360) % 360;
  const midH = (h + 48) % 360;
  const edgeH = (h + 104) % 360;

  return {
    core: `hsl(${h.toFixed(1)} 100% 75%)`,
    mid: `hsl(${midH.toFixed(1)} 98% 63%)`,
    edge: `hsl(${edgeH.toFixed(1)} 96% 56%)`,
    glow: `hsla(${midH.toFixed(1)} 98% 60% / 0.6)`,
  };
}

/**
 * Advances a 2D spring node toward (targetX, targetY) using clamped semi-implicit Euler integration.
 */
export function stepSpring2D(
  node: SpringNode2D,
  targetX: number,
  targetY: number,
  stiffness: number,
  damping: number,
  dtSec: number
): SpringNode2D {
  const dt = Math.min(0.032, Math.max(0.001, dtSec));
  const ax = (targetX - node.x) * stiffness - node.vx * damping;
  const ay = (targetY - node.y) * stiffness - node.vy * damping;

  const vx = node.vx + ax * dt;
  const vy = node.vy + ay * dt;

  return {
    x: node.x + vx * dt,
    y: node.y + vy * dt,
    vx,
    vy,
  };
}

export function stepSpringScalar(
  state: SpringScalar,
  target: number,
  stiffness: number,
  damping: number,
  dtSec: number
): SpringScalar {
  const dt = Math.min(0.032, Math.max(0.001, dtSec));
  const force = (target - state.value) * stiffness - state.velocity * damping;
  const velocity = state.velocity + force * dt;
  return {
    value: state.value + velocity * dt,
    velocity,
  };
}

export interface PuttyDeformation {
  angleDeg: number;
  scaleX: number;
  scaleY: number;
  speed: number;
}

/**
 * Computes area-preserving velocity elongation and click squish for the putty body.
 */
export function computeVelocitySquashStretch(
  vx: number,
  vy: number,
  pressSquish = 0
): PuttyDeformation {
  const speed = Math.hypot(vx, vy);
  const angleDeg =
    speed > 8 ? (Math.atan2(vy, vx) * 180) / Math.PI : 0;

  // Normalize velocity into smooth bounded stretch (up to +48% along travel axis)
  const stretchFactor = Math.min(0.48, (speed / 1650) * 0.48);
  const pressExpand = Math.max(-0.2, Math.min(0.35, pressSquish));

  const scaleX = Number((1 + stretchFactor + pressExpand).toFixed(3));
  const baseScaleY = 1 / Math.max(0.65, 1 + stretchFactor);
  const scaleY = Number((baseScaleY + pressExpand * 0.85).toFixed(3));

  return {
    angleDeg: Number(angleDeg.toFixed(2)),
    scaleX,
    scaleY,
    speed: Number(speed.toFixed(1)),
  };
}

export interface ArrowCursorDeformation {
  tiltDeg: number;
  scaleX: number;
  scaleY: number;
  speed: number;
}

/**
 * Computes upright playful putty lean and elastic squish around the cursor tip.
 * Keeps the pointer tip oriented top-left while leaning and squishing with velocity & clicks.
 */
export function computeArrowCursorDeformation(
  vx: number,
  vy: number,
  pressSquish = 0
): ArrowCursorDeformation {
  const speed = Math.hypot(vx, vy);
  // Lean gently into horizontal motion (-11 deg to +11 deg)
  const rawTilt = (vx / 140) * 1.1;
  const tiltDeg = Math.max(-11, Math.min(11, rawTilt));

  const velocityStretch = Math.min(0.18, (speed / 1800) * 0.18);
  const pressExpand = Math.max(-0.15, Math.min(0.24, pressSquish));

  const scaleX = Number((1 + pressExpand - velocityStretch * 0.35).toFixed(3));
  const scaleY = Number((1 + velocityStretch - pressExpand * 0.45).toFixed(3));

  return {
    tiltDeg: Number(tiltDeg.toFixed(2)),
    scaleX,
    scaleY,
    speed: Number(speed.toFixed(1)),
  };
}

export function clampLocalOffset(
  delta: number,
  maxAbsOffset: number
): number {
  if (delta > maxAbsOffset) return maxAbsOffset;
  if (delta < -maxAbsOffset) return -maxAbsOffset;
  return delta;
}
