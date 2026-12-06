import * as THREE from 'three';
import type { TeamItem } from '../data/siteData';

export interface SculptureMaterialSet {
  accentMat: THREE.Material;
  metalMat: THREE.Material;
  matteBaseMat: THREE.Material;
  darkGlassMat: THREE.Material;
  glowWhiteMat: THREE.Material;
  uiTileMat: THREE.Material;
  uiTileMutedMat: THREE.Material;
}

/**
 * Builds a stylized, low-poly composite 3D sculptural totem for each of the 5 GDG teams.
 */
export function buildTeamFocalSculpture(
  iconKey: TeamItem['iconKey'],
  mats: SculptureMaterialSet
): THREE.Group {
  const root = new THREE.Group();

  if (iconKey === 'cpu') {
    // AI/ML & Robotics: friendly architectural robot totem with glowing eyes & antenna
    const torso = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.54, 0.36),
      mats.matteBaseMat
    );
    torso.position.y = -0.04;

    const chestBadge = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.14, 0.06),
      mats.accentMat
    );
    chestBadge.position.set(0, -0.02, 0.18);

    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.44, 0.42),
      mats.accentMat
    );
    head.position.y = 0.48;

    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.24, 0.06),
      mats.darkGlassMat
    );
    visor.position.set(0, 0.48, 0.2);

    const leftEye = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      mats.glowWhiteMat
    );
    leftEye.position.set(-0.12, 0.48, 0.235);

    const rightEye = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 12),
      mats.glowWhiteMat
    );
    rightEye.position.set(0.12, 0.48, 0.235);

    const antennaStem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.024, 0.2, 10),
      mats.metalMat
    );
    antennaStem.position.y = 0.78;

    const antennaOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 12, 12),
      mats.accentMat
    );
    antennaOrb.position.y = 0.9;

    const leftArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.08, 0.24, 6, 10),
      mats.metalMat
    );
    leftArm.position.set(-0.4, -0.02, 0);
    leftArm.rotation.z = 0.18;

    const rightArm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.08, 0.24, 6, 10),
      mats.metalMat
    );
    rightArm.position.set(0.4, -0.02, 0);
    rightArm.rotation.z = -0.18;

    const leftFoot = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.16, 0.28),
      mats.accentMat
    );
    leftFoot.position.set(-0.16, -0.4, 0.04);

    const rightFoot = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 0.16, 0.28),
      mats.accentMat
    );
    rightFoot.position.set(0.16, -0.4, 0.04);

    root.add(
      torso,
      chestBadge,
      head,
      visor,
      leftEye,
      rightEye,
      antennaStem,
      antennaOrb,
      leftArm,
      rightArm,
      leftFoot,
      rightFoot
    );
    return root;
  }

  if (iconKey === 'globe') {
    // Web Development & DevOps: dark code mascot framed by green "< >" brackets
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.36, 20, 16),
      mats.darkGlassMat
    );
    head.scale.set(1.12, 0.96, 0.85);
    head.position.y = 0.18;

    const facePlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.24, 0.14),
      mats.matteBaseMat
    );
    facePlate.position.set(0, 0.14, 0.24);

    const leftEye = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 10, 10),
      mats.darkGlassMat
    );
    leftEye.position.set(-0.1, 0.16, 0.31);

    const rightEye = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 10, 10),
      mats.darkGlassMat
    );
    rightEye.position.set(0.1, 0.16, 0.31);

    const leftEar = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.26, 4),
      mats.darkGlassMat
    );
    leftEar.position.set(-0.24, 0.48, 0);
    leftEar.rotation.z = 0.35;

    const rightEar = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.26, 4),
      mats.darkGlassMat
    );
    rightEar.position.set(0.24, 0.48, 0);
    rightEar.rotation.z = -0.35;

    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.3, 0.36, 16),
      mats.darkGlassMat
    );
    body.position.y = -0.26;

    // Code "< >" chevrons flanking the emblem
    const barGeom = new THREE.BoxGeometry(0.52, 0.11, 0.11);
    const leftTop = new THREE.Mesh(barGeom, mats.accentMat);
    leftTop.position.set(-0.62, 0.24, -0.08);
    leftTop.rotation.z = 0.65;

    const leftBottom = new THREE.Mesh(barGeom, mats.accentMat);
    leftBottom.position.set(-0.62, -0.06, -0.08);
    leftBottom.rotation.z = -0.65;

    const rightTop = new THREE.Mesh(barGeom, mats.accentMat);
    rightTop.position.set(0.62, 0.24, -0.08);
    rightTop.rotation.z = -0.65;

    const rightBottom = new THREE.Mesh(barGeom, mats.accentMat);
    rightBottom.position.set(0.62, -0.06, -0.08);
    rightBottom.rotation.z = 0.65;

    root.add(
      head,
      facePlate,
      leftEye,
      rightEye,
      leftEar,
      rightEar,
      body,
      leftTop,
      leftBottom,
      rightTop,
      rightBottom
    );
    return root;
  }

  if (iconKey === 'shield') {
    // Cybersecurity & Blockchain: security padlock surrounded by linked ledger blocks
    const lockBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.56, 0.28),
      mats.accentMat
    );
    lockBody.position.y = -0.08;

    const shackle = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.055, 10, 24, Math.PI),
      mats.metalMat
    );
    shackle.position.y = 0.2;

    const keyhole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.045, 0.08, 12),
      mats.darkGlassMat
    );
    keyhole.rotation.x = Math.PI / 2;
    keyhole.position.set(0, -0.06, 0.14);

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.024, 8, 32),
      mats.metalMat
    );
    orbitRing.rotation.x = Math.PI * 0.35;
    orbitRing.position.y = 0.05;

    const nodeGeom = new THREE.BoxGeometry(0.16, 0.16, 0.16);
    const nodeAngles = [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3];
    for (const a of nodeAngles) {
      const block = new THREE.Mesh(nodeGeom, mats.matteBaseMat);
      block.position.set(
        Math.cos(a) * 0.62,
        0.05 + Math.sin(a) * 0.28,
        Math.sin(a) * 0.52
      );
      block.rotation.set(0.4, a, 0.2);
      root.add(block);
    }

    root.add(lockBody, shackle, keyhole, orbitRing);
    return root;
  }

  if (iconKey === 'megaphone') {
    // Marketing & Curation: architectural megaphone horn with acoustic wave rings
    const horn = new THREE.Mesh(
      new THREE.ConeGeometry(0.42, 0.86, 24, 1, false),
      mats.accentMat
    );
    horn.rotation.z = Math.PI / 2;
    horn.position.set(0.06, 0.12, 0);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.42, 0.042, 10, 28),
      mats.metalMat
    );
    rim.rotation.y = Math.PI / 2;
    rim.position.set(-0.37, 0.12, 0);

    const handle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.065, 0.44, 12),
      mats.metalMat
    );
    handle.position.set(0.18, -0.24, 0);
    handle.rotation.z = -0.22;

    const wave1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.24, 0.025, 8, 24),
      mats.accentMat
    );
    wave1.rotation.y = Math.PI / 2;
    wave1.position.set(-0.56, 0.12, 0);

    const wave2 = new THREE.Mesh(
      new THREE.TorusGeometry(0.36, 0.022, 8, 24),
      mats.accentMat
    );
    wave2.rotation.y = Math.PI / 2;
    wave2.position.set(-0.72, 0.12, 0);

    root.add(horn, rim, handle, wave1, wave2);
    return root;
  }

  // Social Media & UX Design ('palette'): sleek mobile device frame with modular UI layout cards
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 1.12, 0.12),
    mats.metalMat
  );
  chassis.position.y = 0.08;

  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.98, 0.04),
    mats.darkGlassMat
  );
  screen.position.set(0, 0.08, 0.055);

  const heroTile = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.24, 0.03),
    mats.accentMat
  );
  heroTile.position.set(0, 0.34, 0.082);

  const leftCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.28, 0.03),
    mats.uiTileMat
  );
  leftCard.position.set(-0.13, 0.03, 0.082);

  const rightCard = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.28, 0.03),
    mats.uiTileMutedMat
  );
  rightCard.position.set(0.13, 0.03, 0.082);

  const footerBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.14, 0.03),
    mats.uiTileMat
  );
  footerBar.position.set(0, -0.26, 0.082);

  // Rear triple-camera module on the -Z back face of the phone
  const rearCameraModule = new THREE.Group();
  rearCameraModule.name = 'rear-camera-module';

  const cameraIsland = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.38, 0.032),
    mats.darkGlassMat
  );
  cameraIsland.name = 'rear-camera-island';
  cameraIsland.position.set(0.13, 0.38, -0.074);
  rearCameraModule.add(cameraIsland);

  const lensRingGeom = new THREE.CylinderGeometry(0.068, 0.072, 0.026, 20);
  const lensGlassGeom = new THREE.CylinderGeometry(0.048, 0.048, 0.028, 20);
  const lensPupilGeom = new THREE.CylinderGeometry(0.019, 0.019, 0.012, 16);

  const lensPositions: readonly [number, number][] = [
    [0.21, 0.475],
    [0.21, 0.285],
    [0.045, 0.38],
  ];

  lensPositions.forEach(([lx, ly], idx) => {
    const ring = new THREE.Mesh(lensRingGeom, mats.uiTileMat);
    ring.name = `rear-camera-ring-${idx + 1}`;
    ring.rotation.x = Math.PI / 2;
    ring.position.set(lx, ly, -0.098);

    const glass = new THREE.Mesh(lensGlassGeom, mats.darkGlassMat);
    glass.name = `rear-camera-lens-${idx + 1}`;
    glass.rotation.x = Math.PI / 2;
    glass.position.set(lx, ly, -0.1);

    const pupil = new THREE.Mesh(lensPupilGeom, mats.accentMat);
    pupil.name = `rear-camera-pupil-${idx + 1}`;
    pupil.rotation.x = Math.PI / 2;
    pupil.position.set(lx, ly, -0.11);

    rearCameraModule.add(ring, glass, pupil);
  });

  const flashLed = new THREE.Mesh(
    new THREE.CylinderGeometry(0.028, 0.028, 0.014, 16),
    mats.glowWhiteMat
  );
  flashLed.name = 'rear-camera-flash';
  flashLed.rotation.x = Math.PI / 2;
  flashLed.position.set(0.045, 0.505, -0.092);

  const lidarDot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.012, 14),
    mats.uiTileMutedMat
  );
  lidarDot.name = 'rear-camera-sensor';
  lidarDot.rotation.x = Math.PI / 2;
  lidarDot.position.set(0.045, 0.255, -0.091);

  rearCameraModule.add(flashLed, lidarDot);

  root.add(
    chassis,
    screen,
    heroTile,
    leftCard,
    rightCard,
    footerBar,
    rearCameraModule
  );
  return root;
}
