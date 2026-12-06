import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { shouldRunAnimationLoop } from '../utils/perfUtils';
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
import { GdgMark } from './GdgMark';

interface HeroSculptureCanvasProps {
  theme: ThemeMode;
  activeTrackIndex?: number;
}

/**
 * Helper to create a beveled rounded-pill extruded 3D bar for the GDG "< >" sculpture.
 */
function createBeveledArmGeometry(length: number, width: number, depth: number): THREE.ExtrudeGeometry {
  const r = width / 2;
  const shape = new THREE.Shape();
  shape.absarc(-length / 2 + r, 0, r, Math.PI / 2, (Math.PI * 3) / 2, false);
  shape.lineTo(length / 2 - r, -r);
  shape.absarc(length / 2 - r, 0, r, -Math.PI / 2, Math.PI / 2, false);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geom.center();
  return geom;
}

export const HeroSculptureCanvas: React.FC<HeroSculptureCanvasProps> = ({
  theme,
  activeTrackIndex = 0,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const themeRef = useRef<ThemeMode>(theme);
  const trackIndexRef = useRef<number>(activeTrackIndex);
  const syncThemeRef = useRef<(() => void) | null>(null);
  const [webglReady, setWebglReady] = useState<boolean>(true);
  const [contextLost, setContextLost] = useState<boolean>(false);

  themeRef.current = theme;
  trackIndexRef.current = activeTrackIndex;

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
    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 0.35, 7.2);
    camera.lookAt(0, 0, 0);
    renderer.setSize(width, height, false);

    renderer.toneMappingExposure = 0.92;

    // 3-Point Balanced Studio Lighting Rig (keeps Google brand hues rich & saturated)
    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x0f172a, 0.54);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff8ee, 1.15);
    keyLight.position.set(5, 7, 6);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 0.55);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0xfbbc04, 0.38, 14);
    accentPoint.position.set(3.2, -2.1, 3.2);
    scene.add(accentPoint);

    // Composite Multi-Part Hero Sculpture Group
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);

    const armGeom = createBeveledArmGeometry(1.75, 0.44, 0.34);

    const redMat = new THREE.MeshStandardMaterial({
      color: 0xd9261c,
      roughness: 0.28,
      metalness: 0.12,
      envMapIntensity: 0.56,
      bumpMap: grainTexture,
      bumpScale: 0.006,
    });
    const blueMat = new THREE.MeshStandardMaterial({
      color: 0x1967d2,
      roughness: 0.26,
      metalness: 0.14,
      envMapIntensity: 0.6,
      bumpMap: grainTexture,
      bumpScale: 0.006,
    });
    const greenMat = new THREE.MeshStandardMaterial({
      color: 0x168a39,
      roughness: 0.28,
      metalness: 0.12,
      envMapIntensity: 0.56,
      bumpMap: grainTexture,
      bumpScale: 0.006,
    });
    const yellowMat = new THREE.MeshStandardMaterial({
      color: 0xe69c00,
      roughness: 0.25,
      metalness: 0.16,
      envMapIntensity: 0.6,
      bumpMap: grainTexture,
      bumpScale: 0.006,
    });

    const brushedMetalMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.84,
      roughness: 0.26,
      envMapIntensity: 0.78,
      bumpMap: grainTexture,
      bumpScale: 0.01,
    });

    const coreCeramicMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.1,
      roughness: 0.56,
      envMapIntensity: 0.5,
    });

    // Left "<" Chevron Sub-group (Blue overlaps in front of Red on the left side)
    const leftChevron = new THREE.Group();
    leftChevron.position.set(-1.12, 0, 0);
    const redArm = new THREE.Mesh(armGeom, redMat);
    redArm.position.set(0.1, 0.42, -0.14);
    redArm.rotation.z = 0.62;
    const blueArm = new THREE.Mesh(armGeom, blueMat);
    blueArm.position.set(0.1, -0.42, 0.14);
    blueArm.rotation.z = -0.62;
    const leftPivotCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.24, 24),
      brushedMetalMat
    );
    leftPivotCap.rotation.x = Math.PI / 2;
    leftPivotCap.position.set(-0.56, 0, 0);
    leftChevron.add(redArm, blueArm, leftPivotCap);
    heroGroup.add(leftChevron);

    // Right ">" Chevron Sub-group (Green overlaps in front of Yellow on the right side)
    const rightChevron = new THREE.Group();
    rightChevron.position.set(1.12, 0, 0);
    const greenArm = new THREE.Mesh(armGeom, greenMat);
    greenArm.position.set(-0.1, 0.42, 0.14);
    greenArm.rotation.z = -0.62;
    const yellowArm = new THREE.Mesh(armGeom, yellowMat);
    yellowArm.position.set(-0.1, -0.42, -0.14);
    yellowArm.rotation.z = 0.62;
    const rightPivotCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, 0.24, 24),
      brushedMetalMat
    );
    rightPivotCap.rotation.x = Math.PI / 2;
    rightPivotCap.position.set(0.56, 0, 0);
    rightChevron.add(greenArm, yellowArm, rightPivotCap);
    heroGroup.add(rightChevron);

    // Central Architectural Kinetic Core
    const coreGroup = new THREE.Group();
    const innerPrism = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.46, 0),
      brushedMetalMat
    );
    const coreRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.68, 0.045, 16, 48),
      coreCeramicMat
    );
    coreRing.rotation.x = Math.PI / 3;
    coreGroup.add(innerPrism, coreRing);
    heroGroup.add(coreGroup);

    // Outer Architectural Orbital Gimbal Rings
    const outerRingGeom = new THREE.TorusGeometry(2.38, 0.022, 10, 64);
    const outerRing = new THREE.Mesh(outerRingGeom, brushedMetalMat);
    outerRing.rotation.x = Math.PI * 0.42;
    outerRing.rotation.y = 0.25;
    heroGroup.add(outerRing);

    const innerOrbitGeom = new THREE.TorusGeometry(1.88, 0.016, 10, 48);
    const innerOrbit = new THREE.Mesh(innerOrbitGeom, coreCeramicMat);
    innerOrbit.rotation.x = -Math.PI * 0.34;
    innerOrbit.rotation.z = 0.4;
    heroGroup.add(innerOrbit);

    // 4 Floating Micro-Prism Satellites in Google Brand Colors
    const satGeom = new THREE.OctahedronGeometry(0.14, 0);
    const satMats = [blueMat, redMat, yellowMat, greenMat];
    const satellites: THREE.Mesh[] = satMats.map((mat, i) => {
      const m = new THREE.Mesh(satGeom, mat);
      const a = (i / 4) * Math.PI * 2;
      m.position.set(Math.cos(a) * 2.38, Math.sin(a) * 0.5, Math.sin(a) * 2.38);
      heroGroup.add(m);
      return m;
    });

    // Grounded Radial Contact Shadow Disc
    const shadowPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(4.8, 4.8),
      new THREE.MeshBasicMaterial({
        map: shadowTexture,
        transparent: true,
        depthWrite: false,
        opacity: 0.4,
      })
    );
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -2.05;
    scene.add(shadowPlane);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer parallax & tap impulse state
    const pointer = { x: 0, y: 0 };
    let spinImpulse = 0;
    let isInView = true;
    let disposed = false;
    let rafId = 0;
    let timerId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };

    const handlePointerLeave = () => {
      pointer.x = 0;
      pointer.y = 0;
    };

    const handlePointerDown = () => {
      spinImpulse = 0.9;
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      if (prefersReduced) {
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(container);

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const nextInView = Boolean(entries[0]?.isIntersecting);
        const becameVisible = nextInView && !isInView;
        isInView = nextInView;
        if (becameVisible && !disposed && !document.hidden) {
          lastTime = performance.now();
          renderFrame(lastTime);
        }
        if (
          shouldRunAnimationLoop(isInView, document.hidden, prefersReduced) &&
          !disposed &&
          !rafId &&
          !timerId
        ) {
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
      } else if (
        shouldRunAnimationLoop(isInView, document.hidden, prefersReduced) &&
        !disposed &&
        !rafId &&
        !timerId
      ) {
        lastTime = performance.now();
        scheduleNext();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    let lastTime = performance.now();
    let elapsed = 0;
    let currentRotY = 0;
    let lastIsDark: boolean | null = null;
    let scrollPauseUntil = 0;

    const handleScrollYield = () => {
      scrollPauseUntil = performance.now() + 130;
    };
    window.addEventListener('scroll', handleScrollYield, { passive: true });

    const renderFrame = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      // Sync material & opaque clear tone only when theme changes
      const isDark = themeRef.current === 'dark';
      if (isDark !== lastIsDark) {
        lastIsDark = isDark;
        syncStageClearColor(renderer, isDark);
        coreCeramicMat.color.setHex(isDark ? 0x1e293b : 0xcbd5e1);
        brushedMetalMat.color.setHex(isDark ? 0xcbd5e1 : 0x64748b);
        (shadowPlane.material as THREE.MeshBasicMaterial).opacity = isDark ? 0.58 : 0.34;
        hemiLight.intensity = isDark ? 0.48 : 0.56;
      }

      spinImpulse = THREE.MathUtils.damp(spinImpulse, 0, 4.5, dt);
      const trackTilt = (trackIndexRef.current - 1.5) * 0.18;
      const targetRotY = pointer.x * 0.42 + Math.sin(elapsed * 0.55) * 0.24 + trackTilt;
      const targetRotX = -pointer.y * 0.26 + Math.cos(elapsed * 0.42) * 0.08;

      currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 4.2, dt) + spinImpulse * dt * 3.8;
      heroGroup.rotation.y = currentRotY;
      heroGroup.rotation.x = THREE.MathUtils.damp(heroGroup.rotation.x, targetRotX, 4.2, dt);
      heroGroup.position.y = Math.sin(elapsed * 1.1) * 0.1;

      innerPrism.rotation.y = elapsed * 0.9;
      innerPrism.rotation.x = elapsed * 0.55;
      coreRing.rotation.z = -elapsed * 0.45;
      outerRing.rotation.z = elapsed * 0.22;
      innerOrbit.rotation.y = -elapsed * 0.32;

      for (let i = 0; i < satellites.length; i++) {
        const angle = elapsed * 0.55 + (i / satellites.length) * Math.PI * 2;
        satellites[i].position.set(
          Math.cos(angle) * 2.38,
          Math.sin(angle * 2) * 0.52,
          Math.sin(angle) * 2.38
        );
        satellites[i].rotation.y = elapsed * 1.3 + i;
      }

      renderer.render(scene, camera);
    };

    const tick = () => {
      rafId = 0;
      timerId = 0;
      if (disposed || !shouldRunAnimationLoop(isInView, document.hidden, prefersReduced)) return;
      const now = performance.now();
      // Yield GPU during active page scrolling so scroll stays locked at 60fps
      if (!isSoftwareGl && now < scrollPauseUntil) {
        lastTime = now;
        scheduleNext();
        return;
      }
      renderFrame(now);
      scheduleNext();
    };

    const scheduleNext = () => {
      if (disposed || !shouldRunAnimationLoop(isInView, document.hidden, prefersReduced)) return;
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

    // Initial immediate frame so first paint is crisp
    renderFrame(performance.now());
    if (shouldRunAnimationLoop(isInView, document.hidden, prefersReduced)) {
      scheduleNext();
    }

    return () => {
      disposed = true;
      syncThemeRef.current = null;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (timerId) window.clearTimeout(timerId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      window.removeEventListener('scroll', handleScrollYield);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      armGeom.dispose();
      outerRingGeom.dispose();
      innerOrbitGeom.dispose();
      satGeom.dispose();
      leftPivotCap.geometry.dispose();
      rightPivotCap.geometry.dispose();
      innerPrism.geometry.dispose();
      coreRing.geometry.dispose();
      shadowPlane.geometry.dispose();

      redMat.dispose();
      blueMat.dispose();
      greenMat.dispose();
      yellowMat.dispose();
      brushedMetalMat.dispose();
      coreCeramicMat.dispose();
      (shadowPlane.material as THREE.Material).dispose();
      envTexture.dispose();
      grainTexture.dispose();
      shadowTexture.dispose();

      renderer.dispose();
      mount.innerHTML = '';
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="hero-3d-stage"
      className="relative h-[360px] w-full overflow-hidden rounded-[28px] border border-[#E8EAED] bg-[#F8F9FA] transition-colors duration-200 dark:border-white/[0.1] dark:bg-[#080808] sm:h-[430px] lg:h-[470px]"
    >
      {/* Isolated WebGL mount container */}
      <div
        ref={canvasMountRef}
        className="h-full w-full"
        aria-label="Interactive 3D Google Developer Groups kinetic emblem"
        role="img"
      />

      {/* Graceful fallback if WebGL is unavailable or context lost */}
      {(!webglReady || contextLost) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#F8F9FA] dark:bg-[#080808]">
          <GdgMark size={72} />
          <p className="font-display text-sm font-bold text-[#202124] dark:text-[#F1F3F4]">
            GDG / CITech — Think it. Build it.
          </p>
        </div>
      )}
    </div>
  );
};
