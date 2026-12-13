import { Box, Eye, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ELEMENT_CRYSTALS, type CrystalProfile } from '../data/crystals';
import type { ChemicalElement } from '../data/elements';
import {
  buildUnitCellGeometry,
  formatCrystalStatusLabel,
  formatLatticeAngles,
  formatLatticeConstants,
  type Vec3,
} from '../utils/crystals';

interface CrystalLatticeExplorerProps {
  element: ChemicalElement;
  accentColor: string;
}

type CameraPreset = 'iso' | 'top';

// Reusable scratch math objects outside render loops (zero GC churn)
const _vFrom = new THREE.Vector3();
const _vTo = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vMid = new THREE.Vector3();
const _upVec = new THREE.Vector3(0, 1, 0);
const _quat = new THREE.Quaternion();
const _camTargetPos = new THREE.Vector3();

let cachedSoftwareGl: boolean | null = null;
function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

function createContactShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    4,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.22)');
  grad.addColorStop(0.55, 'rgba(15, 23, 42, 0.08)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function populateLatticeGroup(
  group: THREE.Group,
  profile: CrystalProfile,
  accentColor: string,
  showCoordination: boolean,
  showUnitCell: boolean,
  sharedSphereGeo: THREE.SphereGeometry,
  sharedCylinderGeo: THREE.CylinderGeometry,
  disposables: { geometries: THREE.BufferGeometry[]; materials: THREE.Material[] }
) {
  const geom = buildUnitCellGeometry(profile);

  const focalMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(accentColor || '#2563eb'),
    metalness: 0.35,
    roughness: 0.22,
    clearcoat: 0.75,
    clearcoatRoughness: 0.18,
  });

  const coordinatedMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#334155'),
    metalness: 0.48,
    roughness: 0.26,
    clearcoat: 0.45,
    clearcoatRoughness: 0.22,
  });

  const latticeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#94a3b8'),
    metalness: 0.35,
    roughness: 0.32,
    transparent: showCoordination,
    opacity: showCoordination ? 0.38 : 1,
  });

  const coordBondMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(accentColor || '#2563eb'),
    metalness: 0.22,
    roughness: 0.35,
    transparent: !showCoordination,
    opacity: showCoordination ? 0.92 : 0.42,
  });

  const covalentBondMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#94a3b8'),
    metalness: 0.28,
    roughness: 0.38,
  });

  const edgeMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#64748b'),
    transparent: true,
    opacity: 0.7,
  });

  disposables.materials.push(
    focalMat,
    coordinatedMat,
    latticeMat,
    coordBondMat,
    covalentBondMat,
    edgeMat
  );

  // Unit cell edges wireframe
  if (showUnitCell && geom.cellEdges.length > 0) {
    const edgePositions = new Float32Array(geom.cellEdges.length * 6);
    geom.cellEdges.forEach(([start, end], i) => {
      const base = i * 6;
      edgePositions[base] = start[0];
      edgePositions[base + 1] = start[1];
      edgePositions[base + 2] = start[2];
      edgePositions[base + 3] = end[0];
      edgePositions[base + 4] = end[1];
      edgePositions[base + 5] = end[2];
    });
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.BufferAttribute(edgePositions, 3));
    disposables.geometries.push(edgeGeo);
    const lines = new THREE.LineSegments(edgeGeo, edgeMat);
    group.add(lines);

    // Subtle RGB crystallographic basis triad (a=rose, b=emerald, c=cobalt)
    const triadSpecs: { tip: Vec3; color: string }[] = [
      { tip: geom.axisVectors.aTip, color: '#e11d48' },
      { tip: geom.axisVectors.bTip, color: '#059669' },
      { tip: geom.axisVectors.cTip, color: '#2563eb' },
    ];
    triadSpecs.forEach(({ tip, color }) => {
      const axisGeo = new THREE.BufferGeometry();
      axisGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(
          new Float32Array([...geom.axisVectors.origin, ...tip]),
          3
        )
      );
      const axisMat = new THREE.LineBasicMaterial({ color });
      disposables.geometries.push(axisGeo);
      disposables.materials.push(axisMat);
      group.add(new THREE.LineSegments(axisGeo, axisMat));
    });
  }

  // Atoms
  const baseAtomRadius = 0.14;
  for (const atom of geom.atoms) {
    const mat =
      atom.role === 'focal'
        ? focalMat
        : atom.role === 'coordinated'
          ? showCoordination
            ? coordinatedMat
            : latticeMat
          : latticeMat;

    const sphere = new THREE.Mesh(sharedSphereGeo, mat);
    sphere.position.set(atom.position[0], atom.position[1], atom.position[2]);
    sphere.scale.setScalar(baseAtomRadius * atom.radiusScale);
    group.add(sphere);
  }

  // Bonds (coordination + covalent)
  for (const bond of geom.bonds) {
    if (bond.kind === 'coordination' && !showCoordination && profile.archetype !== 'diamond') {
      continue;
    }
    _vFrom.set(bond.from[0], bond.from[1], bond.from[2]);
    _vTo.set(bond.to[0], bond.to[1], bond.to[2]);
    _vDir.subVectors(_vTo, _vFrom);
    const len = _vDir.length();
    if (len < 1e-4) continue;

    _vMid.addVectors(_vFrom, _vTo).multiplyScalar(0.5);
    _quat.setFromUnitVectors(_upVec, _vDir.normalize());

    const radius = bond.kind === 'coordination' ? 0.022 : 0.017;
    const cyl = new THREE.Mesh(
      sharedCylinderGeo,
      bond.kind === 'coordination' ? coordBondMat : covalentBondMat
    );
    cyl.position.copy(_vMid);
    cyl.quaternion.copy(_quat);
    cyl.scale.set(radius, len, radius);
    group.add(cyl);
  }
}

export function CrystalLatticeExplorer({
  element,
  accentColor,
}: CrystalLatticeExplorerProps) {
  const profile = ELEMENT_CRYSTALS[element.number];
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  const [autoRotate, setAutoRotate] = useState<boolean>(!prefersReducedMotion);
  const [showCoordination, setShowCoordination] = useState<boolean>(true);
  const [showUnitCell, setShowUnitCell] = useState<boolean>(true);
  const [webglFailed, setWebglFailed] = useState<boolean>(false);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneSyncRef = useRef<{
    rebuild: (
      p: CrystalProfile,
      color: string,
      coord: boolean,
      cell: boolean
    ) => void;
    setAutoRotate: (enabled: boolean) => void;
    setCameraPreset: (preset: CameraPreset) => void;
  } | null>(null);

  const previewGeometry = useMemo(
    () => (profile ? buildUnitCellGeometry(profile) : null),
    [profile]
  );

  // Initialize Three.js WebGL scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: false,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = Math.max(240, container.clientWidth || 308);
    const height = Math.max(160, container.clientHeight || 190);

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('data-testid', 'crystal-webgl-canvas');
    renderer.domElement.setAttribute(
      'aria-label',
      'Interactive 3D unit cell crystal lattice canvas'
    );

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc);

    // Procedural studio reflection environment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // 3-point studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xf8fafc, 0xcbd5e1, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    keyLight.position.set(4.2, 5.5, 4.4);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe0f2fe, 0.75);
    rimLight.position.set(-4.0, 2.2, -3.5);
    scene.add(rimLight);

    // Soft studio contact grounding disc beneath the unit cell
    const shadowTexture = createContactShadowTexture();
    const shadowGeo = new THREE.CircleGeometry(1.15, 32);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTexture ?? undefined,
      color: shadowTexture ? 0xffffff : 0xcbd5e1,
      transparent: true,
      opacity: shadowTexture ? 0.9 : 0.14,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -1.26;
    scene.add(shadowPlane);

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 40);
    camera.position.set(3.62, 2.65, 4.02);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.1;
    controls.maxDistance = 8.4;
    controls.target.set(0, 0, 0);
    controls.update();

    const sharedSphereGeo = new THREE.SphereGeometry(1, 28, 20);
    const sharedCylinderGeo = new THREE.CylinderGeometry(1, 1, 1, 12);

    const latticeGroup = new THREE.Group();
    scene.add(latticeGroup);

    let activeDisposables: {
      geometries: THREE.BufferGeometry[];
      materials: THREE.Material[];
    } = { geometries: [], materials: [] };

    const clearDynamic = () => {
      latticeGroup.clear();
      activeDisposables.geometries.forEach((g) => g.dispose());
      activeDisposables.materials.forEach((m) => m.dispose());
      activeDisposables = { geometries: [], materials: [] };
    };

    let autoRotateActive = !prefersReducedMotion;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let isDrawingFrame = false;
    let dampingActive = false;
    let isDisposed = false;
    let lastTimestamp = performance.now();
    let presetLerpTarget: THREE.Vector3 | null = null;

    const afterDraw = (cb: () => void) => {
      if (isDisposed) return;
      try {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (typeof gl.fenceSync === 'function') {
          const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          gl.flush();
          const poll = () => {
            if (isDisposed) {
              if (sync) gl.deleteSync(sync);
              return;
            }
            const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
            if (state === gl.UNSIGNALED) {
              frameId = window.setTimeout(poll, 5);
            } else {
              if (sync) gl.deleteSync(sync);
              frameId = window.setTimeout(cb, 80);
            }
          };
          frameId = window.setTimeout(poll, 5);
          return;
        }
      } catch {
        // Fallback pacing if sync unavailable
      }
      frameId = window.setTimeout(cb, 80);
    };

    const drawFrame = () => {
      if (isDisposed) return;
      isDrawingFrame = true;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTimestamp) / 1000);
      lastTimestamp = now;

      if (autoRotateActive) {
        latticeGroup.rotation.y += dt * 0.42;
      }

      if (presetLerpTarget) {
        const alpha = 1 - Math.exp(-8 * dt);
        camera.position.lerp(presetLerpTarget, alpha);
        if (camera.position.distanceTo(presetLerpTarget) < 0.02) {
          camera.position.copy(presetLerpTarget);
          presetLerpTarget = null;
        }
      }

      const controlsChanged = controls.update();
      dampingActive = controls.enableDamping && controlsChanged;
      renderer.render(scene, camera);
      isDrawingFrame = false;
    };

    const needsContinuousLoop = () =>
      autoRotateActive || presetLerpTarget !== null || dampingActive;

    const scheduleLoop = () => {
      if (isDisposed) return;
      if (needsContinuousLoop()) {
        if (isSoftwareGl) {
          afterDraw(() => {
            if (isDisposed) return;
            drawFrame();
            scheduleLoop();
          });
        } else {
          frameId = requestAnimationFrame(() => {
            if (isDisposed) return;
            drawFrame();
            scheduleLoop();
          });
        }
      }
    };

    const requestRender = () => {
      if (isDisposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (isDisposed) return;
        renderDirty = false;
        drawFrame();
        const done = () => {
          renderBusy = false;
          if (!isDisposed && (renderDirty || needsContinuousLoop())) {
            if (needsContinuousLoop()) {
              scheduleLoop();
            } else {
              requestRender();
            }
          }
        };
        if (isSoftwareGl) {
          afterDraw(done);
        } else {
          done();
        }
      });
    };

    controls.addEventListener('start', () => {
      presetLerpTarget = null;
    });
    controls.addEventListener('end', () => {
      if (controls.enableDamping && !autoRotateActive) {
        dampingActive = true;
        requestRender();
      }
    });
    controls.addEventListener('change', () => {
      if (isDrawingFrame) return;
      if (!needsContinuousLoop()) {
        requestRender();
      }
    });

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      window.clearTimeout(frameId);
      cancelAnimationFrame(frameId);
      setWebglFailed(true);
    };

    const handleContextRestored = () => {
      setWebglFailed(false);
      requestRender();
    };

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    let lastWidth = width;
    let lastHeight = height;
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(200, Math.round(entry.contentRect.width));
        const h = Math.max(150, Math.round(entry.contentRect.height));
        if (w === lastWidth && h === lastHeight) continue;
        lastWidth = w;
        lastHeight = h;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h, false);
        drawFrame();
        if (autoRotateActive || presetLerpTarget !== null) {
          requestRender();
        }
      }
    });
    resizeObserver.observe(container);

    sceneSyncRef.current = {
      rebuild: (p, color, coord, cell) => {
        clearDynamic();
        populateLatticeGroup(
          latticeGroup,
          p,
          color,
          coord,
          cell,
          sharedSphereGeo,
          sharedCylinderGeo,
          activeDisposables
        );
        latticeGroup.rotation.y = 0;
        drawFrame();
        if (autoRotateActive || presetLerpTarget !== null) {
          requestRender();
        }
      },
      setAutoRotate: (enabled) => {
        autoRotateActive = enabled;
        lastTimestamp = performance.now();
        if (enabled) {
          requestRender();
        }
      },
      setCameraPreset: (preset) => {
        if (preset === 'top') {
          _camTargetPos.set(0.05, 4.9, 0.35);
        } else {
          _camTargetPos.set(3.62, 2.65, 4.02);
        }
        if (isSoftwareGl) {
          camera.position.copy(_camTargetPos);
          controls.update();
          drawFrame();
        } else {
          presetLerpTarget = _camTargetPos.clone();
          requestRender();
        }
      },
    };

    // Initial render
    requestRender();

    return () => {
      isDisposed = true;
      window.clearTimeout(frameId);
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);
      clearDynamic();
      sharedSphereGeo.dispose();
      sharedCylinderGeo.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTexture?.dispose();
      envTarget.dispose();
      renderer.dispose();
      sceneSyncRef.current = null;
    };
  }, [prefersReducedMotion]);

  // Rebuild crystal mesh when element, color, or layer toggles change
  useEffect(() => {
    if (!profile || !sceneSyncRef.current) return;
    sceneSyncRef.current.rebuild(profile, accentColor, showCoordination, showUnitCell);
  }, [profile, accentColor, showCoordination, showUnitCell]);

  // Sync orbit rotation state
  useEffect(() => {
    sceneSyncRef.current?.setAutoRotate(autoRotate);
  }, [autoRotate]);

  if (!profile) {
    return (
      <p className="text-xs text-slate-500 py-4">
        Crystal structure data unavailable for {element.name}.
      </p>
    );
  }

  return (
    <div
      data-testid="crystal-lattice-explorer"
      className="flex flex-col gap-2 min-h-0 flex-1"
    >
      {/* Top Structure Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p
            data-testid="crystal-structure-title"
            className="text-xs font-semibold text-slate-900 truncate"
            title={profile.structureName}
          >
            {profile.structureName}
          </p>
        </div>
        <span className="text-[10.5px] font-medium text-slate-500 whitespace-nowrap shrink-0">
          {profile.crystalSystem} · {formatCrystalStatusLabel(profile.status)}
        </span>
      </div>

      {/* 3D WebGL Lattice Viewport */}
      <div className="relative h-[186px] rounded-xl border border-slate-200/90 bg-slate-50 overflow-hidden">
        {!webglFailed ? (
          <div
            ref={mountRef}
            className="w-full h-full cursor-grab active:cursor-grabbing"
          />
        ) : (
          /* Graceful 2D isometric fallback if WebGL is unavailable */
          <svg
            viewBox="-1.6 -1.5 3.2 3.0"
            role="img"
            aria-label={`Isometric crystal unit cell projection for ${element.name}`}
            className="w-full h-full block bg-slate-50"
          >
            {previewGeometry?.cellEdges.map(([s, e], i) => {
              const px1 = (s[0] - s[2] * 0.65) * 0.78;
              const py1 = (-s[1] + (s[0] + s[2]) * 0.25) * 0.78;
              const px2 = (e[0] - e[2] * 0.65) * 0.78;
              const py2 = (-e[1] + (e[0] + e[2]) * 0.25) * 0.78;
              return (
                <line
                  key={`fb-edge-${i}`}
                  x1={px1}
                  y1={py1}
                  x2={px2}
                  y2={py2}
                  stroke="#94a3b8"
                  strokeWidth={0.025}
                />
              );
            })}
            {previewGeometry?.atoms.map((atom) => {
              const px = (atom.position[0] - atom.position[2] * 0.65) * 0.78;
              const py = (-atom.position[1] + (atom.position[0] + atom.position[2]) * 0.25) * 0.78;
              return (
                <circle
                  key={atom.id}
                  cx={px}
                  cy={py}
                  r={atom.role === 'focal' ? 0.13 : 0.1}
                  fill={atom.role === 'focal' ? accentColor : '#475569'}
                  stroke="#ffffff"
                  strokeWidth={0.02}
                />
              );
            })}
          </svg>
        )}

        {/* Quiet Corner Coordinates Legend */}
        <div className="pointer-events-none absolute top-2 left-2.5 text-[10.5px] font-mono tabular-nums text-slate-600">
          CN <strong className="text-slate-900">{profile.coordinationNumber}</strong>
          <span aria-hidden="true" className="mx-1 text-slate-400">
            ·
          </span>
          Z <strong className="text-slate-900">{profile.atomsPerUnitCell}</strong>
        </div>

        <div className="pointer-events-none absolute bottom-1.5 right-2.5 text-[10px] text-slate-500">
          Drag to orbit · Scroll to zoom
        </div>
      </div>

      {/* Interactive Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            aria-pressed={autoRotate}
            className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
          >
            {autoRotate ? (
              <>
                <Pause className="w-3 h-3" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3" aria-hidden="true" />
                <span>Orbit</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowCoordination((prev) => !prev)}
            aria-pressed={showCoordination}
            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              showCoordination
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Eye className="w-3 h-3" aria-hidden="true" />
            <span>Coord.</span>
          </button>

          <button
            type="button"
            onClick={() => setShowUnitCell((prev) => !prev)}
            aria-pressed={showUnitCell}
            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
              showUnitCell
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Box className="w-3 h-3" aria-hidden="true" />
            <span>Cell</span>
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => sceneSyncRef.current?.setCameraPreset('iso')}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[10.5px] font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            title="Reset to isometric 3D view"
          >
            <RotateCcw className="w-2.5 h-2.5" aria-hidden="true" />
            <span>Iso</span>
          </button>
          <button
            type="button"
            onClick={() => sceneSyncRef.current?.setCameraPreset('top')}
            className="px-1.5 py-0.5 text-[10.5px] font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            title="View along crystallographic c-axis"
          >
            Top
          </button>
        </div>
      </div>

      {/* Crystallographic Parameters Grid */}
      <div
        data-testid="crystal-metrics-grid"
        className="grid grid-cols-2 gap-x-3 border-t border-slate-200/80 pt-1"
      >
        <div className="py-[3px] border-b border-slate-100 min-w-0">
          <div className="text-[11px] font-medium text-slate-500">
            Coordination Number
          </div>
          <div
            data-testid="crystal-coordination-value"
            className="text-[11px] sm:text-[11.5px] font-semibold text-slate-900 font-mono tabular-nums mt-0.5 leading-tight"
            title={`${profile.coordinationNumber} (${profile.coordinationGeometry})`}
          >
            {profile.coordinationNumber} · {profile.coordinationGeometry}
          </div>
        </div>

        <div className="py-[3px] border-b border-slate-100 min-w-0">
          <div className="text-[11px] font-medium text-slate-500">
            Packing & Cell Z
          </div>
          <div className="text-[11px] sm:text-[11.5px] font-semibold text-slate-900 font-mono tabular-nums mt-0.5 leading-tight">
            {profile.packingEfficiencyPct !== null
              ? `${profile.packingEfficiencyPct}% APF`
              : 'Open / Molecular'}{' '}
            · Z={profile.atomsPerUnitCell}
          </div>
        </div>

        <div className="py-[3px] border-b border-slate-100 min-w-0">
          <div className="text-[11px] font-medium text-slate-500">
            Unit Cell Edges
          </div>
          <div
            data-testid="crystal-edges-value"
            className="text-[11px] sm:text-[11.5px] font-semibold text-slate-900 font-mono tabular-nums mt-0.5 leading-tight"
          >
            {formatLatticeConstants(profile)}
          </div>
        </div>

        <div className="py-[3px] border-b border-slate-100 min-w-0">
          <div className="text-[11px] font-medium text-slate-500">
            Interaxial Angles
          </div>
          <div
            data-testid="crystal-angles-value"
            className="text-[11px] sm:text-[11.5px] font-semibold text-slate-900 font-mono tabular-nums mt-0.5 leading-tight"
          >
            {formatLatticeAngles(profile)}
          </div>
        </div>

        <div className="py-[3px] border-b border-slate-100 min-w-0">
          <div className="text-[11px] font-medium text-slate-500">
            Space Group
          </div>
          <div className="text-[11px] sm:text-[11.5px] font-semibold text-slate-900 font-mono mt-0.5 leading-tight">
            {profile.spaceGroup}
          </div>
        </div>

        <div className="py-[3px] border-b border-slate-100 min-w-0">
          <div className="text-[11px] font-medium text-slate-500">
            Pearson Symbol
          </div>
          <div className="text-[11px] sm:text-[11.5px] font-semibold text-slate-900 font-mono mt-0.5 leading-tight">
            {profile.pearsonSymbol}
          </div>
        </div>
      </div>

      {/* Quiet Crystallographic Note */}
      <p className="text-[10.5px] text-slate-500 leading-snug pt-0.5">
        <span className="font-semibold text-slate-600">Lattice:</span> {profile.note}
      </p>
    </div>
  );
}
