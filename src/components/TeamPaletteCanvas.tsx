import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ACCENT_STYLE_MAP, TEAMS, type TeamItem } from '../data/siteData';
import {
  advancePaletteTransition,
  advanceStationSpin,
  computePaletteStationTransform,
  createPaletteTransition,
  getTargetPaletteAngle,
  normalizeAngleDelta,
  PALETTE_SECONDS_PER_STEP,
  STATION_ACTIVE_SPIN_SPEED,
  STATION_IDLE_SPIN_SPEED,
  stepCircularIndex,
  type PaletteRotationTransition,
  type StationSpinState,
} from '../utils/paletteMath';
import type { ThemeMode } from '../utils/themeUtils';
import {
  applyStudioEnvironment,
  createBrushedGrainTexture,
  createCalibratedRenderer,
  createContactShadowTexture,
  detectSoftwareWebGL,
  isWebGLAvailable,
  scheduleAfterSoftwareDraw,
  syncStageClearColor,
} from '../utils/webglHelpers';
import {
  buildTeamFocalSculpture,
  type SculptureMaterialSet,
} from '../utils/teamSculptures';

interface TeamPaletteCanvasProps {
  theme: ThemeMode;
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

/**
 * Generates a crisp circular CanvasTexture dial face ("01", "02", ...)
 * with high anisotropy for grazing-angle sharpness.
 */
function createStationDialTexture(
  indexLabel: string,
  accentHex: string,
  renderer: THREE.WebGLRenderer
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Colored outer ring
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.42, 0, Math.PI * 2);
    ctx.stroke();

    // Subtle inner ticks
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(size / 2 + Math.cos(a) * 84, size / 2 + Math.sin(a) * 84);
      ctx.lineTo(size / 2 + Math.cos(a) * 94, size / 2 + Math.sin(a) * 94);
      ctx.stroke();
    }

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 68px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(indexLabel, size / 2, size / 2 + 4);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return tex;
}

/**
 * Builds a bespoke composite 4-6 part sculptural totem for each of the 5 GDG teams.
 */
function buildTeamSculpture(
  team: TeamItem,
  mats: SculptureMaterialSet,
  dialTexture: THREE.CanvasTexture
): { group: THREE.Group; spinPart: THREE.Object3D; hitProxy: THREE.Mesh } {
  const group = new THREE.Group();

  // Shared Architectural Palette Disc Pedestal (pivoted cleanly at base)
  const baseDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 1.02, 0.24, 24),
    mats.matteBaseMat
  );
  baseDisc.position.y = 0.12;
  group.add(baseDisc);

  const rimRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.94, 0.045, 10, 32),
    mats.accentMat
  );
  rimRing.rotation.x = Math.PI / 2;
  rimRing.position.y = 0.24;
  group.add(rimRing);

  // Numbered Dial Plaque resting cleanly offset above pedestal (+0.02 to prevent Z-fighting)
  const dialDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 32),
    new THREE.MeshStandardMaterial({
      map: dialTexture,
      roughness: 0.35,
      metalness: 0.15,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  dialDisc.rotation.x = -Math.PI / 2;
  dialDisc.position.set(0, 0.265, 0.32);
  group.add(dialDisc);

  // Domain-Specific Composite Sculptural Focal Piece
  const spinPart = new THREE.Group();
  spinPart.position.set(0, 1.08, -0.05);

  spinPart.add(buildTeamFocalSculpture(team.iconKey, mats));

  group.add(spinPart);

  // Invisible simplified proxy cylinder for fast, accurate raycasting
  const hitProxy = new THREE.Mesh(
    new THREE.CylinderGeometry(1.08, 1.08, 2.2, 12),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitProxy.position.y = 1.05;
  group.add(hitProxy);

  return { group, spinPart, hitProxy };
}

export const TeamPaletteCanvas: React.FC<TeamPaletteCanvasProps> = ({
  theme,
  activeIndex,
  onSelectIndex,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const activeIndexRef = useRef<number>(activeIndex);
  const onSelectRef = useRef(onSelectIndex);
  const syncThemeRef = useRef<(() => void) | null>(null);
  const [webglReady, setWebglReady] = useState(true);
  const [hoveredTeamName, setHoveredTeamName] = useState<string | null>(null);

  themeRef.current = theme;
  activeIndexRef.current = activeIndex;
  onSelectRef.current = onSelectIndex;

  useEffect(() => {
    syncThemeRef.current?.();
  }, [theme]);

  useEffect(() => {
    if (!isWebGLAvailable()) {
      setWebglReady(false);
      return;
    }

    const mount = canvasMountRef.current;
    const container = containerRef.current;
    if (!mount || !container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const renderer = createCalibratedRenderer(isSoftwareGl);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.cursor = 'grab';

    const scene = new THREE.Scene();
    const envTexture = applyStudioEnvironment(renderer, scene);
    const grainTexture = createBrushedGrainTexture(renderer);
    const shadowTexture = createContactShadowTexture();

    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 80);
    camera.position.set(0, 4.15, 8.6);
    camera.lookAt(0, 0.55, 0.35);
    renderer.setSize(width, height, false);

    // Balanced Studio Warm/Cool Lighting
    const hemi = new THREE.HemisphereLight(0xe0f2fe, 0x1e293b, 0.92);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 1.85);
    keyLight.position.set(6, 9, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.9);
    rimLight.position.set(-7, 4, -5);
    scene.add(rimLight);

    // Shared Studio Materials (calibrated PBR MeshStandardMaterial for crisp sheen & low GPU cost)
    const brushedMetalMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.88,
      roughness: 0.22,
      bumpMap: grainTexture,
      bumpScale: 0.008,
    });

    const mattePlatterMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.08,
      roughness: 0.72,
    });

    const stationBaseMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.1,
      roughness: 0.65,
    });

    const darkGlassMat = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.34,
      roughness: 0.14,
      envMapIntensity: 0.95,
    });

    const glowWhiteMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0x93c5fd,
      emissiveIntensity: 0.55,
      roughness: 0.2,
      metalness: 0.05,
    });

    const uiTileMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.38,
      metalness: 0.08,
    });

    const uiTileMutedMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.45,
      metalness: 0.12,
    });

    // Main Turntable Assembly
    const turntableRoot = new THREE.Group();
    scene.add(turntableRoot);

    const RADIUS = 3.05;

    // Beveled Studio Palette Platter Ring
    const outerPlatter = new THREE.Mesh(
      new THREE.CylinderGeometry(4.05, 4.22, 0.22, 48),
      mattePlatterMat
    );
    outerPlatter.position.y = -0.13;
    turntableRoot.add(outerPlatter);

    const trackRing = new THREE.Mesh(
      new THREE.TorusGeometry(RADIUS, 0.045, 10, 56),
      brushedMetalMat
    );
    trackRing.rotation.x = Math.PI / 2;
    trackRing.position.y = 0.01;
    turntableRoot.add(trackRing);

    // Central Hub Column with 4-Color Accent Collar
    const hubGroup = new THREE.Group();
    const hubPillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.78, 0.56, 24),
      brushedMetalMat
    );
    hubPillar.position.y = 0.28;
    const hubCrown = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.38, 0),
      new THREE.MeshStandardMaterial({
        color: 0x4285f4,
        roughness: 0.18,
        metalness: 0.3,
        envMapIntensity: 0.9,
      })
    );
    hubCrown.position.y = 1.02;
    hubGroup.add(hubPillar, hubCrown);
    turntableRoot.add(hubGroup);

    // Ground Contact Shadow beneath Turntable
    const groundShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 10.5),
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0.36,
      })
    );
    groundShadow.rotation.x = -Math.PI / 2;
    groundShadow.position.y = -0.28;
    scene.add(groundShadow);

    // Build 5 Interactive Team Stations
    const accentMaterials: THREE.MeshStandardMaterial[] = [];
    const dialTextures: THREE.CanvasTexture[] = [];
    const hitProxies: THREE.Mesh[] = [];
    const stations = TEAMS.map((team, idx) => {
      const hex = ACCENT_STYLE_MAP[team.accent].hex;
      const accentMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(hex),
        roughness: 0.22,
        metalness: 0.18,
        envMapIntensity: 0.85,
        bumpMap: grainTexture,
        bumpScale: 0.006,
      });
      accentMaterials.push(accentMat);

      const dialTex = createStationDialTexture(team.index, hex, renderer);
      dialTextures.push(dialTex);

      const built = buildTeamSculpture(
        team,
        {
          accentMat,
          metalMat: brushedMetalMat,
          matteBaseMat: stationBaseMat,
          darkGlassMat,
          glowWhiteMat,
          uiTileMat,
          uiTileMutedMat,
        },
        dialTex
      );
      built.hitProxy.userData.teamIndex = idx;
      built.hitProxy.userData.teamName = team.name;
      hitProxies.push(built.hitProxy);
      turntableRoot.add(built.group);

      return {
        index: idx,
        group: built.group,
        spinPart: built.spinPart,
        hitProxy: built.hitProxy,
        spinState: {
          angle: (idx - 2) * 0.28,
          speed:
            idx === activeIndexRef.current
              ? STATION_ACTIVE_SPIN_SPEED
              : STATION_IDLE_SPIN_SPEED,
        } as StationSpinState,
      };
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting & Drag / Wheel Interactions
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const targetHubColor = new THREE.Color();
    let currentAngle = getTargetPaletteAngle(activeIndexRef.current, TEAMS.length);
    let lastTargetIndex = activeIndexRef.current;
    let activeTransition: PaletteRotationTransition | null = null;
    let wasDragging = false;
    let dragActive = false;
    let dragStartX = 0;
    let dragMoved = false;
    let dragAngleOffset = 0;
    let lastWheelAt = 0;
    let lastHoverAt = 0;
    let isInView = true;
    let disposed = false;
    let rafId = 0;
    let timerId = 0;

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      pointerNdc.y = -(((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
    };

    const handleDragMove = (e: PointerEvent) => {
      if (!dragActive) return;
      const dx = e.clientX - dragStartX;
      if (Math.abs(dx) > 6) {
        dragMoved = true;
      }
      dragAngleOffset = dx * 0.0085;
    };

    const handleCanvasHover = (e: PointerEvent) => {
      if (dragActive || !isInView) return;
      const now = performance.now();
      if (now - lastHoverAt < 75) return;
      lastHoverAt = now;

      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const name = String(hits[0].object.userData.teamName ?? '');
        renderer.domElement.style.cursor = 'pointer';
        setHoveredTeamName((prev) => (prev === name ? prev : name));
      } else {
        renderer.domElement.style.cursor = 'grab';
        setHoveredTeamName((prev) => (prev === null ? prev : null));
      }
    };

    const handleCanvasLeave = () => {
      if (!dragActive) {
        renderer.domElement.style.cursor = 'grab';
        setHoveredTeamName((prev) => (prev === null ? prev : null));
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (!dragActive) return;
      dragActive = false;
      window.removeEventListener('pointermove', handleDragMove);
      window.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.style.cursor = 'grab';

      if (dragMoved) {
        if (Math.abs(dragAngleOffset) > 0.22) {
          const step = dragAngleOffset > 0 ? -1 : 1;
          const next = stepCircularIndex(activeIndexRef.current, step, TEAMS.length);
          onSelectRef.current(next);
        }
        dragAngleOffset = 0;
        return;
      }

      // Clean click/tap raycast to select a 3D team palette disc
      updateNdc(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const picked = Number(hits[0].object.userData.teamIndex);
        if (Number.isInteger(picked)) {
          onSelectRef.current(picked);
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      dragActive = true;
      dragStartX = e.clientX;
      dragMoved = false;
      dragAngleOffset = 0;
      renderer.domElement.style.cursor = 'grabbing';
      window.addEventListener('pointermove', handleDragMove, { passive: true });
      window.addEventListener('pointerup', handlePointerUp);
    };

    const handleWheel = (e: WheelEvent) => {
      // Respond to horizontal trackpad swipe or Shift+wheel to revolve teams without blocking page scroll
      const horizontalIntent = Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey;
      if (!horizontalIntent) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheelAt < 260) return;
      lastWheelAt = now;
      const delta = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) > 0 ? 1 : -1;
      onSelectRef.current(stepCircularIndex(activeIndexRef.current, delta, TEAMS.length));
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointermove', handleCanvasHover, { passive: true });
    renderer.domElement.addEventListener('pointerleave', handleCanvasLeave);
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      renderFrame(performance.now());
    });
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const nextInView = Boolean(entries[0]?.isIntersecting);
        const becameVisible = nextInView && !isInView;
        isInView = nextInView;
        if (becameVisible && !document.hidden && !disposed) {
          lastTime = performance.now();
          renderFrame(lastTime);
        }
        if (isInView && !document.hidden && !disposed && !rafId && !timerId) {
          lastTime = performance.now();
          scheduleNext();
        }
      },
      { threshold: 0.02 }
    );
    visibilityObserver.observe(container);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (timerId) {
          window.clearTimeout(timerId);
          timerId = 0;
        }
      } else if (isInView && !disposed && !rafId && !timerId) {
        lastTime = performance.now();
        scheduleNext();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let lastTime = performance.now();
    let elapsed = 0;
    let lastIsDark: boolean | null = null;
    let scrollPauseUntil = 0;

    const handleScrollYield = () => {
      scrollPauseUntil = performance.now() + 120;
    };
    window.addEventListener('scroll', handleScrollYield, { passive: true });

    const renderFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Sync theme-responsive studio finishes & opaque clear color only when theme changes
      const isDark = themeRef.current === 'dark';
      if (isDark !== lastIsDark) {
        lastIsDark = isDark;
        syncStageClearColor(renderer, isDark);
        mattePlatterMat.color.setHex(isDark ? 0x0d0d0f : 0xf1f5f9);
        stationBaseMat.color.setHex(isDark ? 0x161618 : 0xffffff);
        brushedMetalMat.color.setHex(isDark ? 0xe2e8f0 : 0x94a3b8);
        hemi.intensity = isDark ? 0.85 : 1.08;
      }

      const targetIndex = activeIndexRef.current;
      const targetBaseAngle = getTargetPaletteAngle(targetIndex, TEAMS.length);

      if (dragActive) {
        activeTransition = null;
        wasDragging = true;
        const desiredDragAngle = targetBaseAngle + dragAngleOffset;
        const dragDiff = normalizeAngleDelta(currentAngle, desiredDragAngle);
        currentAngle += dragDiff * (1 - Math.exp(-18 * dt));
      } else {
        if (targetIndex !== lastTargetIndex || wasDragging) {
          lastTargetIndex = targetIndex;
          wasDragging = false;
          if (prefersReduced) {
            currentAngle = targetBaseAngle;
            activeTransition = null;
          } else {
            activeTransition = createPaletteTransition(
              currentAngle,
              targetBaseAngle,
              TEAMS.length,
              PALETTE_SECONDS_PER_STEP
            );
          }
        }

        if (activeTransition) {
          const step = advancePaletteTransition(activeTransition, dt);
          currentAngle = step.angle;
          if (step.done) {
            activeTransition = null;
          }
        }
      }

      // Position & elevate all 5 team stations smoothly
      for (const station of stations) {
        const tf = computePaletteStationTransform(
          station.index,
          TEAMS.length,
          currentAngle,
          RADIUS
        );
        station.group.position.set(tf.x, tf.elevationY, tf.z);
        station.group.scale.setScalar(tf.scale);
        station.group.rotation.y = -tf.angle * 0.15;

        if (!prefersReduced) {
          station.spinState = advanceStationSpin(
            station.spinState,
            station.index === targetIndex,
            dt
          );
          station.spinPart.rotation.y = station.spinState.angle;
          station.spinPart.position.y =
            1.08 + Math.sin(elapsed * 1.8 + station.index * 1.2) * 0.07;
        }
      }

      if (!prefersReduced) {
        hubCrown.rotation.y = elapsed * 0.65;
        hubCrown.rotation.x = Math.sin(elapsed * 0.5) * 0.25;
      }

      // Sync central hub crown color to the active team accent
      const activeHex = ACCENT_STYLE_MAP[TEAMS[targetIndex].accent].hex;
      targetHubColor.set(activeHex);
      (hubCrown.material as THREE.MeshStandardMaterial).color.lerp(
        targetHubColor,
        1 - Math.exp(-6 * dt)
      );

      renderer.render(scene, camera);
    };

    const tick = () => {
      rafId = 0;
      timerId = 0;
      if (disposed || !isInView || document.hidden) return;
      const now = performance.now();
      // Yield GPU during rapid page scrolling unless user is actively dragging or rotating turntable
      if (
        !isSoftwareGl &&
        !dragActive &&
        !activeTransition &&
        activeIndexRef.current === lastTargetIndex &&
        now < scrollPauseUntil
      ) {
        lastTime = now;
        scheduleNext();
        return;
      }
      renderFrame(now);
      scheduleNext();
    };

    const scheduleNext = () => {
      if (disposed || !isInView || document.hidden) return;
      if (isSoftwareGl) {
        scheduleAfterSoftwareDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    syncThemeRef.current = () => {
      if (!disposed) {
        renderFrame(performance.now());
      }
    };

    renderFrame(performance.now());
    scheduleNext();

    return () => {
      disposed = true;
      syncThemeRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (timerId) window.clearTimeout(timerId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener('scroll', handleScrollYield);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handleCanvasHover);
      renderer.domElement.removeEventListener('pointerleave', handleCanvasLeave);
      window.removeEventListener('pointermove', handleDragMove);
      window.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('wheel', handleWheel);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });

      accentMaterials.forEach((m) => m.dispose());
      dialTextures.forEach((t) => t.dispose());
      envTexture.dispose();
      grainTexture.dispose();
      shadowTexture.dispose();
      renderer.dispose();
      mount.innerHTML = '';
    };
  }, []);

  const activeTeam = TEAMS[activeIndex];

  return (
    <div
      ref={containerRef}
      data-testid="team-palette-3d"
      data-active-team={activeTeam.id}
      className="relative h-[370px] w-full overflow-hidden rounded-[28px] border border-[#E8EAED] bg-[#F8F9FA] transition-colors duration-200 dark:border-white/[0.1] dark:bg-[#080808] sm:h-[440px] lg:h-[500px]"
    >
      <div
        ref={canvasMountRef}
        className="h-full w-full"
        role="img"
        aria-label={`Interactive 3D revolving team palette currently focused on ${activeTeam.name}`}
      />

      {!webglReady && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
          <p className="font-mono text-xs font-semibold text-[#1A73E8] dark:text-[#8AB4F8]">
            {activeTeam.index} / 05
          </p>
          <p className="mt-2 font-display text-2xl font-bold text-[#202124] dark:text-[#F1F3F4]">
            {activeTeam.name}
          </p>
          <p className="mt-1 text-sm text-[#5F6368] dark:text-[#9AA0A6]">
            {activeTeam.tagline}
          </p>
        </div>
      )}

      {hoveredTeamName && (
        <div className="pointer-events-none absolute left-4 top-4 rounded-xl border border-[#E8EAED] bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#202124] dark:border-white/12 dark:bg-[#0A0A0A]/95 dark:text-[#F1F3F4]">
          {hoveredTeamName}
        </div>
      )}
    </div>
  );
};
