import { useEffect, useRef, useState } from 'react';
import {
  clampLocalOffset,
  computeAnimatedNeonPalette,
  computeArrowCursorDeformation,
  stepSpring2D,
  stepSpringScalar,
  type SpringNode2D,
  type SpringScalar,
} from '../utils/puttyPhysics';

const BOX_SIZE = 220;
const HALF_BOX = BOX_SIZE / 2;
const MAX_TRAIL_OFFSET = 72;

// Anchor inside the arrow's belly/tail so resting droplets tuck invisibly inside the arrow silhouette
const TAIL_OFFSET_X = 9;
const TAIL_OFFSET_Y = 16;

// Rounded, chubby "Play with Putty" pointer arrow path with tip near (1.2, 1.2)
const PUTTY_ARROW_PATH =
  'M 1.2 1.2 L 19.6 14.8 Q 21.4 16.2 19.2 17.2 L 12.6 18.4 L 16.0 25.4 Q 16.8 27.1 15.0 27.8 L 13.0 28.6 Q 11.3 29.2 10.5 27.5 L 7.2 20.6 L 2.8 24.4 Q 1.0 25.8 0.9 23.4 L 0.4 2.4 Q 0.3 0.4 1.2 1.2 Z';

const TRAIL_PARAMS = [
  { stiffness: 300, damping: 24, outerR: 5.5, innerR: 3.1 },
  { stiffness: 215, damping: 21, outerR: 4.1, innerR: 2.2 },
  { stiffness: 150, damping: 18, outerR: 2.8, innerR: 1.4 },
];

export function PuttyCursor() {
  const [enabled, setEnabled] = useState<boolean>(false);
  const [visible, setVisible] = useState<boolean>(false);
  const [isPressed, setIsPressed] = useState<boolean>(false);
  const [isInteractive, setIsInteractive] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const outerHeadRef = useRef<SVGGElement | null>(null);
  const innerHeadRef = useRef<SVGGElement | null>(null);
  const sheenGroupRef = useRef<SVGGElement | null>(null);
  const neonStopCoreRef = useRef<SVGStopElement | null>(null);
  const neonStopMidRef = useRef<SVGStopElement | null>(null);
  const neonStopEdgeRef = useRef<SVGStopElement | null>(null);
  const tipGleamRef = useRef<SVGCircleElement | null>(null);
  const outerTrailRefs = useRef<(SVGCircleElement | null)[]>([]);
  const innerTrailRefs = useRef<(SVGCircleElement | null)[]>([]);

  const targetRef = useRef<{ x: number; y: number }>({ x: -300, y: -300 });
  const visibleRef = useRef<boolean>(false);
  const pressedRef = useRef<boolean>(false);
  const interactiveRef = useRef<boolean>(false);
  const huePhaseRef = useRef<number>(185);

  const headRef = useRef<SpringNode2D>({ x: -300, y: -300, vx: 0, vy: 0 });
  const trailNodesRef = useRef<SpringNode2D[]>([
    { x: -300, y: -300, vx: 0, vy: 0 },
    { x: -300, y: -300, vx: 0, vy: 0 },
    { x: -300, y: -300, vx: 0, vy: 0 },
  ]);
  const squishSpringRef = useRef<SpringScalar>({ value: 0, velocity: 0 });
  const hoverScaleSpringRef = useRef<SpringScalar>({ value: 1, velocity: 0 });
  const wakeLoopRef = useRef<(() => void) | null>(null);

  const initialNeon = computeAnimatedNeonPalette(185);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const syncEligibility = () => {
      const ok = finePointer.matches && !reducedMotion.matches;
      setEnabled(ok);
      if (!ok) {
        document.documentElement.classList.remove('putty-cursor-active');
        setVisible(false);
        visibleRef.current = false;
      }
    };

    syncEligibility();
    finePointer.addEventListener('change', syncEligibility);
    reducedMotion.addEventListener('change', syncEligibility);

    return () => {
      finePointer.removeEventListener('change', syncEligibility);
      reducedMotion.removeEventListener('change', syncEligibility);
      document.documentElement.classList.remove('putty-cursor-active');
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const snapAllTo = (x: number, y: number) => {
      headRef.current = { x, y, vx: 0, vy: 0 };
      trailNodesRef.current = TRAIL_PARAMS.map(() => ({
        x: x + TAIL_OFFSET_X,
        y: y + TAIL_OFFSET_Y,
        vx: 0,
        vy: 0,
      }));
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        document.documentElement.classList.remove('putty-cursor-active');
        if (visibleRef.current) {
          visibleRef.current = false;
          setVisible(false);
        }
        return;
      }

      const x = e.clientX;
      const y = e.clientY;
      targetRef.current = { x, y };

      if (!visibleRef.current) {
        snapAllTo(x, y);
        visibleRef.current = true;
        setVisible(true);
        document.documentElement.classList.add('putty-cursor-active');
        wakeLoopRef.current?.();
      }

      const targetEl = e.target as HTMLElement | null;
      const interactive = Boolean(
        targetEl?.closest(
          'button, a, input, select, textarea, [role="button"], [role="slider"]'
        )
      );
      if (interactive !== interactiveRef.current) {
        interactiveRef.current = interactive;
        setIsInteractive(interactive);
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      targetRef.current = { x: e.clientX, y: e.clientY };
      if (!visibleRef.current) {
        snapAllTo(e.clientX, e.clientY);
        visibleRef.current = true;
        setVisible(true);
        document.documentElement.classList.add('putty-cursor-active');
        wakeLoopRef.current?.();
      }
      pressedRef.current = true;
      setIsPressed(true);
      // Playful neon hue burst on click
      huePhaseRef.current = (huePhaseRef.current + 38) % 360;
      squishSpringRef.current = {
        value: squishSpringRef.current.value,
        velocity: 3.4,
      };
    };

    const handlePointerUp = () => {
      if (!pressedRef.current) return;
      pressedRef.current = false;
      setIsPressed(false);
      squishSpringRef.current = {
        value: squishSpringRef.current.value,
        velocity: -2.6,
      };
    };

    const handleMouseLeaveWindow = (e: MouseEvent) => {
      if (e.relatedTarget === null) {
        visibleRef.current = false;
        setVisible(false);
        pressedRef.current = false;
        setIsPressed(false);
        document.documentElement.classList.remove('putty-cursor-active');
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('pointercancel', handlePointerUp, { passive: true });
    document.addEventListener('mouseout', handleMouseLeaveWindow);

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
      document.removeEventListener('mouseout', handleMouseLeaveWindow);
      document.documentElement.classList.remove('putty-cursor-active');
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    let rafId = 0;
    let isRunning = false;
    let lastTime = performance.now();

    const tick = (now: number) => {
      rafId = 0;
      if (!visibleRef.current || document.hidden) {
        isRunning = false;
        return;
      }

      const dtSec = (now - lastTime) / 1000;
      lastTime = now;

      if (containerRef.current) {
        const target = targetRef.current;

        // Snappy spring keeps arrow tip locked cleanly to pointer
        headRef.current = stepSpring2D(
          headRef.current,
          target.x,
          target.y,
          680,
          36,
          dtSec
        );

        const head = headRef.current;

        // Trailing droplets chase the arrow's tail anchor so they pull out during sweeps
        let leaderX = head.x + TAIL_OFFSET_X;
        let leaderY = head.y + TAIL_OFFSET_Y;
        for (let i = 0; i < TRAIL_PARAMS.length; i++) {
          const params = TRAIL_PARAMS[i];
          trailNodesRef.current[i] = stepSpring2D(
            trailNodesRef.current[i],
            leaderX,
            leaderY,
            params.stiffness,
            params.damping,
            dtSec
          );
          leaderX = trailNodesRef.current[i].x;
          leaderY = trailNodesRef.current[i].y;
        }

        const targetSquish = pressedRef.current ? 0.16 : 0;
        squishSpringRef.current = stepSpringScalar(
          squishSpringRef.current,
          targetSquish,
          380,
          17,
          dtSec
        );

        const targetHoverScale = pressedRef.current
          ? 0.96
          : interactiveRef.current
            ? 1.07
            : 1.0;
        hoverScaleSpringRef.current = stepSpringScalar(
          hoverScaleSpringRef.current,
          targetHoverScale,
          340,
          22,
          dtSec
        );

        const wobble = Math.sin(now * 0.0055) * 0.018;
        const deform = computeArrowCursorDeformation(
          head.vx,
          head.vy,
          squishSpringRef.current.value
        );
        const hs = hoverScaleSpringRef.current.value;
        const sx = (deform.scaleX + wobble) * hs;
        const sy = (deform.scaleY - wobble) * hs;

        // Continuously cycle the inside neon color; speed up gently during fast sweeps
        const clampedDt = Math.min(0.05, Math.max(0.001, dtSec));
        const hueSpeedDegPerSec = 78 + Math.min(180, deform.speed * 0.14);
        huePhaseRef.current =
          (huePhaseRef.current + hueSpeedDegPerSec * clampedDt) % 360;
        const liveNeon = computeAnimatedNeonPalette(huePhaseRef.current);

        neonStopCoreRef.current?.setAttribute('stop-color', liveNeon.core);
        neonStopMidRef.current?.setAttribute('stop-color', liveNeon.mid);
        neonStopEdgeRef.current?.setAttribute('stop-color', liveNeon.edge);
        tipGleamRef.current?.setAttribute('fill', liveNeon.core);
        if (svgRef.current) {
          svgRef.current.style.filter = `drop-shadow(0 0 ${interactiveRef.current ? '13px' : '9px'} ${liveNeon.glow})`;
        }

        // Align arrow tip (1.2, 1.2) right onto exact cursor position
        containerRef.current.style.transform = `translate3d(${(head.x - HALF_BOX - 1.2).toFixed(2)}px, ${(head.y - HALF_BOX - 1.2).toFixed(2)}px, 0)`;

        const headTransform = `translate(${HALF_BOX} ${HALF_BOX}) rotate(${deform.tiltDeg}) scale(${sx.toFixed(3)} ${sy.toFixed(3)})`;
        outerHeadRef.current?.setAttribute('transform', headTransform);
        innerHeadRef.current?.setAttribute('transform', headTransform);
        sheenGroupRef.current?.setAttribute('transform', headTransform);

        for (let i = 0; i < TRAIL_PARAMS.length; i++) {
          const node = trailNodesRef.current[i];
          const lx = HALF_BOX + clampLocalOffset(node.x - head.x, MAX_TRAIL_OFFSET);
          const ly = HALF_BOX + clampLocalOffset(node.y - head.y, MAX_TRAIL_OFFSET);

          const outerDot = outerTrailRefs.current[i];
          if (outerDot) {
            outerDot.setAttribute('cx', lx.toFixed(2));
            outerDot.setAttribute('cy', ly.toFixed(2));
          }

          const innerDot = innerTrailRefs.current[i];
          if (innerDot) {
            innerDot.setAttribute('cx', lx.toFixed(2));
            innerDot.setAttribute('cy', ly.toFixed(2));
          }
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (isRunning || !visibleRef.current || document.hidden) return;
      isRunning = true;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const handleVisibilityChange = () => {
      if (!document.hidden && visibleRef.current) {
        startLoop();
      }
    };

    wakeLoopRef.current = startLoop;
    document.addEventListener('visibilitychange', handleVisibilityChange);
    startLoop();

    return () => {
      wakeLoopRef.current = null;
      isRunning = false;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [enabled]);

  if (!enabled) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      data-testid="putty-cursor"
      data-active={visible ? 'true' : 'false'}
      data-pressed={isPressed ? 'true' : 'false'}
      data-interactive={isInteractive ? 'true' : 'false'}
      aria-hidden="true"
      className={`fixed top-0 left-0 pointer-events-none z-[9999] will-change-transform transition-opacity duration-150 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
      style={{
        width: BOX_SIZE,
        height: BOX_SIZE,
        transform: 'translate3d(-300px, -300px, 0)',
      }}
    >
      <svg
        ref={svgRef}
        width={BOX_SIZE}
        height={BOX_SIZE}
        viewBox={`0 0 ${BOX_SIZE} ${BOX_SIZE}`}
        className="overflow-visible"
        style={{
          filter: `drop-shadow(0 0 ${isInteractive ? '13px' : '9px'} ${initialNeon.glow})`,
        }}
      >
        <defs>
          {/* Gooey metaball fusion for outer putty arrow & trailing droplets */}
          <filter
            id="putty-goo-outer"
            x="0"
            y="0"
            width={BOX_SIZE}
            height={BOX_SIZE}
            filterUnits="userSpaceOnUse"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.4" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -9"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>

          {/* Gooey metaball fusion for the vibrant neon arrow core inside the putty */}
          <filter
            id="putty-goo-inner"
            x="0"
            y="0"
            width={BOX_SIZE}
            height={BOX_SIZE}
            filterUnits="userSpaceOnUse"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="1.9" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -8"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>

          {/* Luminous inside neon gradient spanning arrow body */}
          <linearGradient
            id="putty-neon-core"
            x1={HALF_BOX}
            y1={HALF_BOX}
            x2={HALF_BOX + 20}
            y2={HALF_BOX + 28}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop
              ref={neonStopCoreRef}
              offset="24%"
              stopColor={initialNeon.core}
            />
            <stop
              ref={neonStopMidRef}
              offset="64%"
              stopColor={initialNeon.mid}
            />
            <stop
              ref={neonStopEdgeRef}
              offset="100%"
              stopColor={initialNeon.edge}
            />
          </linearGradient>

          {/* Outer glossy obsidian-violet putty shell */}
          <linearGradient
            id="putty-outer-shell"
            x1={HALF_BOX}
            y1={HALF_BOX}
            x2={HALF_BOX + 20}
            y2={HALF_BOX + 28}
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#1E1B4B" stopOpacity="0.94" />
            <stop offset="55%" stopColor="#0F172A" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#090D16" stopOpacity="0.9" />
          </linearGradient>
        </defs>

        {/* Layer 1: Outer dark glossy putty arrow shell + gooey tail droplets */}
        <g filter="url(#putty-goo-outer)">
          <g ref={outerHeadRef} transform={`translate(${HALF_BOX} ${HALF_BOX})`}>
            <path
              d={PUTTY_ARROW_PATH}
              fill="url(#putty-outer-shell)"
              stroke="url(#putty-outer-shell)"
              strokeWidth="4.4"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </g>
          {TRAIL_PARAMS.map((params, idx) => (
            <circle
              key={`outer-trail-${idx}`}
              ref={(el) => {
                outerTrailRefs.current[idx] = el;
              }}
              cx={HALF_BOX + TAIL_OFFSET_X}
              cy={HALF_BOX + TAIL_OFFSET_Y}
              r={params.outerR}
              fill="url(#putty-outer-shell)"
            />
          ))}
        </g>

        {/* Layer 2: Flowing inside neon arrow core + trailing neon droplets */}
        <g filter="url(#putty-goo-inner)">
          <g ref={innerHeadRef} transform={`translate(${HALF_BOX} ${HALF_BOX})`}>
            <g transform="translate(8.4 14.8) scale(0.76) translate(-8.4 -14.8)">
              <path
                d={PUTTY_ARROW_PATH}
                fill="url(#putty-neon-core)"
                stroke="url(#putty-neon-core)"
                strokeWidth="0.6"
                strokeLinejoin="round"
              />
            </g>
          </g>
          {TRAIL_PARAMS.map((params, idx) => (
            <circle
              key={`inner-trail-${idx}`}
              ref={(el) => {
                innerTrailRefs.current[idx] = el;
              }}
              cx={HALF_BOX + TAIL_OFFSET_X}
              cy={HALF_BOX + TAIL_OFFSET_Y}
              r={params.innerR}
              fill="url(#putty-neon-core)"
            />
          ))}
        </g>

        {/* Layer 3: Wet-putty highlight sheen, glass rim & crisp tip gleam */}
        <g ref={sheenGroupRef} transform={`translate(${HALF_BOX} ${HALF_BOX})`}>
          <path
            d={PUTTY_ARROW_PATH}
            fill="none"
            stroke="rgba(255, 255, 255, 0.22)"
            strokeWidth="0.9"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M 2.8 2.6 L 15.2 11.8"
            stroke="rgba(255, 255, 255, 0.48)"
            strokeWidth="1.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle
            ref={tipGleamRef}
            cx={1.3}
            cy={1.3}
            r={1.15}
            fill={initialNeon.core}
          />
        </g>
      </svg>
    </div>
  );
}
