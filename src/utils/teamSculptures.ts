import * as THREE from 'three';
import type { TeamItem } from '../data/siteData';

export interface SculptureMaterialSet {
  accentMat: THREE.MeshStandardMaterial;
  metalMat: THREE.MeshStandardMaterial;
  matteBaseMat: THREE.MeshStandardMaterial;
  darkGlassMat: THREE.MeshStandardMaterial;
  glowWhiteMat: THREE.MeshStandardMaterial;
  uiTileMat: THREE.MeshStandardMaterial;
  uiTileMutedMat: THREE.MeshStandardMaterial;
}

/**
 * Creates a centered 2D rounded rectangle THREE.Shape for beveled extrusions.
 */
function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.9, hh * 0.9);

  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Helper to extrude a centered 2D shape cleanly with studio bevels.
 */
function createCenteredExtrude(
  shape: THREE.Shape,
  depth: number,
  bevelThickness = 0.025,
  bevelSize = 0.02,
  bevelSegments = 2
): THREE.ExtrudeGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevelThickness > 0 && bevelSize > 0,
    bevelThickness,
    bevelSize,
    bevelSegments: Math.min(2, bevelSegments),
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

/**
 * 01 AI/ML & Robotics: Clean standalone 3D Robot figurine (just the robot).
 */
function buildRobotSculpture(mats: SculptureMaterialSet): THREE.Group {
  const robot = new THREE.Group();

  // Head (rounded beveled casing)
  const headGeo = createCenteredExtrude(createRoundedRectShape(0.56, 0.4, 0.1), 0.28, 0.03, 0.025);
  const head = new THREE.Mesh(headGeo, mats.accentMat);
  head.position.set(0, 0.34, 0);
  robot.add(head);

  // Dark glass visor recess on front of head
  const visorGeo = createCenteredExtrude(createRoundedRectShape(0.42, 0.2, 0.065), 0.04, 0.01, 0.01);
  const visor = new THREE.Mesh(visorGeo, mats.darkGlassMat);
  visor.position.set(0, 0.34, 0.16);
  robot.add(visor);

  // Expressive glowing robotic eyes
  const eyeGeo = new THREE.CapsuleGeometry(0.036, 0.032, 6, 12);
  const leftEye = new THREE.Mesh(eyeGeo, mats.glowWhiteMat);
  leftEye.position.set(-0.095, 0.34, 0.195);
  const rightEye = new THREE.Mesh(eyeGeo, mats.glowWhiteMat);
  rightEye.position.set(0.095, 0.34, 0.195);
  robot.add(leftEye, rightEye);

  // Ear pods (brushed metal)
  const earGeo = new THREE.CylinderGeometry(0.075, 0.075, 0.08, 16);
  earGeo.rotateZ(Math.PI / 2);
  const leftEar = new THREE.Mesh(earGeo, mats.metalMat);
  leftEar.position.set(-0.325, 0.34, 0);
  const rightEar = new THREE.Mesh(earGeo, mats.metalMat);
  rightEar.position.set(0.325, 0.34, 0);
  robot.add(leftEar, rightEar);

  // Top antenna stem & glowing tip
  const antennaStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.026, 0.16, 12),
    mats.metalMat
  );
  antennaStem.position.set(0, 0.63, 0);
  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.062, 16, 16), mats.accentMat);
  antennaTip.position.set(0, 0.73, 0);
  robot.add(antennaStem, antennaTip);

  // Neck joint
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.1, 16), mats.metalMat);
  neck.position.set(0, 0.08, 0);
  robot.add(neck);

  // Torso (clean architectural ceramic/matte body with glossy accent chest core)
  const torsoGeo = createCenteredExtrude(createRoundedRectShape(0.48, 0.44, 0.09), 0.24, 0.03, 0.024);
  const torso = new THREE.Mesh(torsoGeo, mats.matteBaseMat);
  torso.position.set(0, -0.17, 0);
  robot.add(torso);

  const chestPanelGeo = createCenteredExtrude(
    createRoundedRectShape(0.26, 0.18, 0.04),
    0.03,
    0.01,
    0.008
  );
  const chestPanel = new THREE.Mesh(chestPanelGeo, mats.accentMat);
  chestPanel.position.set(0, -0.14, 0.145);
  robot.add(chestPanel);

  const chestCore = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 0.025), mats.glowWhiteMat);
  chestCore.position.set(0, -0.14, 0.17);
  robot.add(chestCore);

  // Articulated shoulders, arms & hands
  const shoulderGeo = new THREE.SphereGeometry(0.072, 14, 14);
  const armGeo = new THREE.CapsuleGeometry(0.056, 0.22, 6, 12);
  const handGeo = new THREE.SphereGeometry(0.06, 14, 14);

  for (const side of [-1, 1] as const) {
    const shoulder = new THREE.Mesh(shoulderGeo, mats.metalMat);
    shoulder.position.set(side * 0.31, -0.02, 0);

    const arm = new THREE.Mesh(armGeo, mats.accentMat);
    arm.position.set(side * 0.36, -0.18, 0);
    arm.rotation.z = side * 0.18;

    const hand = new THREE.Mesh(handGeo, mats.metalMat);
    hand.position.set(side * 0.39, -0.34, 0);

    robot.add(shoulder, arm, hand);
  }

  // Legs & grounded feet
  const legGeo = new THREE.CapsuleGeometry(0.064, 0.16, 6, 12);
  const footGeo = createCenteredExtrude(createRoundedRectShape(0.16, 0.08, 0.03), 0.2, 0.015, 0.012);

  for (const side of [-1, 1] as const) {
    const leg = new THREE.Mesh(legGeo, mats.metalMat);
    leg.position.set(side * 0.13, -0.49, 0);

    const foot = new THREE.Mesh(footGeo, mats.accentMat);
    foot.position.set(side * 0.13, -0.62, 0.03);

    robot.add(leg, foot);
  }

  robot.scale.setScalar(0.92);
  robot.position.y = 0.04;
  return robot;
}

/**
 * Helper to create a crisp extruded 3D HTML angle bracket ('<' or '>').
 */
function createHtmlChevronGeometry(direction: -1 | 1): THREE.ExtrudeGeometry {
  const s = new THREE.Shape();
  const thickness = 0.096;
  const w = 0.25;
  const h = 0.38;

  if (direction === -1) {
    // '<' pointing left
    s.moveTo(w, h);
    s.lineTo(-w, 0);
    s.lineTo(w, -h);
    s.lineTo(w + thickness, -h + thickness * 0.72);
    s.lineTo(-w + thickness * 1.48, 0);
    s.lineTo(w + thickness, h - thickness * 0.72);
    s.closePath();
  } else {
    // '>' pointing right
    s.moveTo(-w, h);
    s.lineTo(w, 0);
    s.lineTo(-w, -h);
    s.lineTo(-w - thickness, -h + thickness * 0.72);
    s.lineTo(w - thickness * 1.48, 0);
    s.lineTo(-w - thickness, h - thickness * 0.72);
    s.closePath();
  }

  return createCenteredExtrude(s, 0.12, 0.024, 0.02, 3);
}

/**
 * Helper to create the iconic GitHub Octocat head + pointed cat ears silhouette.
 */
function createOctocatHeadShape(): THREE.Shape {
  const s = new THREE.Shape();
  // Start at bottom center of cat head and trace smoothly counter-clockwise
  s.moveTo(0, -0.25);
  // Right cheek up toward right ear
  s.bezierCurveTo(0.24, -0.25, 0.36, -0.12, 0.35, 0.08);
  // Right pointed cat ear
  s.quadraticCurveTo(0.37, 0.23, 0.31, 0.34);
  s.quadraticCurveTo(0.21, 0.31, 0.14, 0.23);
  // Top crown between ears
  s.quadraticCurveTo(0, 0.27, -0.14, 0.23);
  // Left pointed cat ear
  s.quadraticCurveTo(-0.21, 0.31, -0.31, 0.34);
  s.quadraticCurveTo(-0.37, 0.23, -0.35, 0.08);
  // Left cheek back to bottom center
  s.bezierCurveTo(-0.36, -0.12, -0.24, -0.25, 0, -0.25);
  return s;
}

/**
 * 02 Web Development & DevOps: 3D integration of HTML (< >) and the GitHub Octocat logo.
 */
function buildHtmlGithubSculpture(mats: SculptureMaterialSet): THREE.Group {
  const emblem = new THREE.Group();

  // Outer sleek HTML5-inspired beveled frame ring connecting the icon together
  const leftBracket = new THREE.Mesh(createHtmlChevronGeometry(-1), mats.accentMat);
  leftBracket.position.set(-0.56, 0.04, 0);
  leftBracket.rotation.y = 0.14;

  const rightBracket = new THREE.Mesh(createHtmlChevronGeometry(1), mats.accentMat);
  rightBracket.position.set(0.56, 0.04, 0);
  rightBracket.rotation.y = -0.14;
  emblem.add(leftBracket, rightBracket);

  // Central GitHub Octocat Head (sleek dark obsidian silhouette with cat ears)
  const octocatHeadGeo = createCenteredExtrude(createOctocatHeadShape(), 0.18, 0.032, 0.025, 4);
  const octocatHead = new THREE.Mesh(octocatHeadGeo, mats.darkGlassMat);
  octocatHead.position.set(0, 0.08, 0);
  emblem.add(octocatHead);

  // Expressive Octocat face plate + oval eyes on BOTH front (+Z) and back (-Z) so it reads cleanly during 360° spin
  const facePlateGeo = createCenteredExtrude(
    createRoundedRectShape(0.42, 0.22, 0.1),
    0.025,
    0.008,
    0.008,
    3
  );
  const eyeGeo = new THREE.CapsuleGeometry(0.036, 0.048, 6, 12);

  for (const side of [1, -1] as const) {
    const face = new THREE.Mesh(facePlateGeo, mats.matteBaseMat);
    face.position.set(0, 0.04, side * 0.125);

    const eyeL = new THREE.Mesh(eyeGeo, mats.darkGlassMat);
    eyeL.position.set(-0.095, 0.045, side * 0.145);

    const eyeR = new THREE.Mesh(eyeGeo, mats.darkGlassMat);
    eyeR.position.set(0.095, 0.045, side * 0.145);

    const glintL = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), mats.glowWhiteMat);
    glintL.position.set(-0.082, 0.068, side * 0.175);

    const glintR = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), mats.glowWhiteMat);
    glintR.position.set(0.108, 0.068, side * 0.175);

    emblem.add(face, eyeL, eyeR, glintL, glintR);
  }

  // Octocat rounded torso base + signature curled S-tail
  const torso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 0.24, 20),
    mats.darkGlassMat
  );
  torso.position.set(0, -0.24, 0);
  emblem.add(torso);

  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.14, -0.32, 0),
    new THREE.Vector3(-0.32, -0.34, 0.04),
    new THREE.Vector3(-0.42, -0.22, 0.06),
    new THREE.Vector3(-0.52, -0.26, 0.04),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 24, 0.034, 10, false), mats.darkGlassMat);
  emblem.add(tail);

  // Subtle HTML closing slash bar integrated cleanly underneath-right as a metallic accent
  const slashGeo = createCenteredExtrude(createRoundedRectShape(0.065, 0.34, 0.028), 0.08, 0.015, 0.012);
  const slash = new THREE.Mesh(slashGeo, mats.metalMat);
  slash.position.set(0.32, -0.31, 0.02);
  slash.rotation.z = -0.34;
  emblem.add(slash);

  emblem.position.y = 0.06;
  return emblem;
}

/**
 * 03 Cybersecurity & Blockchain: Clean 3D Padlock surrounded by an interlinked Blockchain pattern.
 */
function buildLockBlockchainSculpture(mats: SculptureMaterialSet): THREE.Group {
  const group = new THREE.Group();

  // Central Padlock Group
  const lockGroup = new THREE.Group();

  // Beveled Padlock Body
  const bodyGeo = createCenteredExtrude(createRoundedRectShape(0.6, 0.48, 0.095), 0.24, 0.036, 0.03, 3);
  const lockBody = new THREE.Mesh(bodyGeo, mats.accentMat);
  lockBody.position.set(0, -0.12, 0);
  lockGroup.add(lockBody);

  // Metallic U-Shackle Arch
  const shackleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.165, 0.08, 0),
    new THREE.Vector3(-0.165, 0.32, 0),
    new THREE.Vector3(-0.11, 0.46, 0),
    new THREE.Vector3(0, 0.5, 0),
    new THREE.Vector3(0.11, 0.46, 0),
    new THREE.Vector3(0.165, 0.32, 0),
    new THREE.Vector3(0.165, 0.08, 0),
  ]);
  const shackle = new THREE.Mesh(
    new THREE.TubeGeometry(shackleCurve, 22, 0.06, 10, false),
    mats.metalMat
  );
  lockGroup.add(shackle);

  // Keyhole detail on both front (+Z) and back (-Z)
  const keyTopGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.04, 18);
  keyTopGeo.rotateX(Math.PI / 2);
  const keySlotGeo = new THREE.BoxGeometry(0.056, 0.14, 0.04);

  for (const side of [1, -1] as const) {
    const keyTop = new THREE.Mesh(keyTopGeo, mats.darkGlassMat);
    keyTop.position.set(0, -0.07, side * 0.155);

    const keySlot = new THREE.Mesh(keySlotGeo, mats.darkGlassMat);
    keySlot.position.set(0, -0.165, side * 0.155);

    lockGroup.add(keyTop, keySlot);
  }

  group.add(lockGroup);

  // Interlinked Blockchain Pattern encircling the padlock (6 cubes + 6 connecting chain bars)
  const chainGroup = new THREE.Group();
  chainGroup.rotation.x = 0.36;
  chainGroup.rotation.z = -0.16;
  chainGroup.position.y = -0.02;

  const blockCount = 6;
  const ringRadius = 0.66;
  const blockGeo = createCenteredExtrude(createRoundedRectShape(0.165, 0.165, 0.032), 0.13, 0.02, 0.016, 2);
  const blockPositions: THREE.Vector3[] = [];

  for (let i = 0; i < blockCount; i++) {
    const angle = (i / blockCount) * Math.PI * 2;
    const pos = new THREE.Vector3(Math.cos(angle) * ringRadius, 0, Math.sin(angle) * ringRadius);
    blockPositions.push(pos);

    const block = new THREE.Mesh(blockGeo, i % 2 === 0 ? mats.metalMat : mats.matteBaseMat);
    block.position.copy(pos);
    block.rotation.y = -angle;
    chainGroup.add(block);
  }

  // Link rods joining each adjacent block in the chain
  const upVec = new THREE.Vector3(0, 1, 0);
  const linkDir = new THREE.Vector3();
  for (let i = 0; i < blockCount; i++) {
    const a = blockPositions[i];
    const b = blockPositions[(i + 1) % blockCount];
    linkDir.subVectors(b, a);
    const dist = linkDir.length();
    const linkGeo = new THREE.CylinderGeometry(0.024, 0.024, Math.max(0.05, dist - 0.16), 10);
    const linkMesh = new THREE.Mesh(linkGeo, mats.accentMat);
    linkMesh.position.copy(a).add(b).multiplyScalar(0.5);
    linkMesh.quaternion.setFromUnitVectors(upVec, linkDir.normalize());
    chainGroup.add(linkMesh);
  }

  group.add(chainGroup);
  group.position.y = 0.04;
  return group;
}

/**
 * 04 Marketing & Curation: Editorial Signal Beacon & Acoustic Rings (kept unchanged).
 */
function buildMarketingSculpture(mats: SculptureMaterialSet): THREE.Group {
  const group = new THREE.Group();
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.78, 24), mats.accentMat);
  cone.rotation.z = -Math.PI / 2.4;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 20, 16), mats.metalMat);
  cap.position.set(-0.28, -0.06, 0);
  const wave1 = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.032, 12, 32), mats.accentMat);
  wave1.position.set(0.38, 0.14, 0);
  wave1.rotation.y = Math.PI / 2;
  const wave2 = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.025, 12, 32), mats.accentMat);
  wave2.position.set(0.56, 0.2, 0);
  wave2.rotation.y = Math.PI / 2;
  group.add(cone, cap, wave1, wave2);
  return group;
}

/**
 * 05 Social Media & UX Design: Minimalist 3D Smartphone with blank geometric UI squares inside the screen.
 */
function buildPhoneWireframeSculpture(mats: SculptureMaterialSet): THREE.Group {
  const phone = new THREE.Group();

  // Outer sleek beveled phone body (metallic slate chassis)
  const chassisGeo = createCenteredExtrude(
    createRoundedRectShape(0.64, 1.12, 0.11),
    0.075,
    0.022,
    0.018,
    3
  );
  const chassis = new THREE.Mesh(chassisGeo, mats.metalMat);
  phone.add(chassis);

  // Subtle colored accent edge bumper around the chassis
  const bumperGeo = createCenteredExtrude(
    createRoundedRectShape(0.665, 1.145, 0.12),
    0.036,
    0.012,
    0.01,
    3
  );
  const bumper = new THREE.Mesh(bumperGeo, mats.accentMat);
  phone.add(bumper);

  // Front blank glass display panel
  const screenGeo = createCenteredExtrude(
    createRoundedRectShape(0.54, 0.98, 0.075),
    0.016,
    0.005,
    0.005,
    2
  );
  const screen = new THREE.Mesh(screenGeo, mats.darkGlassMat);
  screen.position.z = 0.056;
  phone.add(screen);

  // Minimal earpiece / camera pill at top of screen
  const pillGeo = createCenteredExtrude(createRoundedRectShape(0.14, 0.032, 0.015), 0.01, 0.003, 0.003, 2);
  const pill = new THREE.Mesh(pillGeo, mats.metalMat);
  pill.position.set(0, 0.42, 0.072);
  phone.add(pill);

  // Blank UI Wireframe Squares inside the screen (no text, no icons — pure geometric square blocks)
  const largeSquareGeo = createCenteredExtrude(
    createRoundedRectShape(0.205, 0.205, 0.026),
    0.024,
    0.006,
    0.006,
    2
  );
  const medSquareGeo = createCenteredExtrude(
    createRoundedRectShape(0.128, 0.128, 0.02),
    0.022,
    0.005,
    0.005,
    2
  );

  // Row 1: Two crisp blank squares
  const sqTopLeft = new THREE.Mesh(largeSquareGeo, mats.accentMat);
  sqTopLeft.position.set(-0.12, 0.24, 0.082);
  const sqTopRight = new THREE.Mesh(largeSquareGeo, mats.glowWhiteMat);
  sqTopRight.position.set(0.12, 0.24, 0.082);

  // Row 2: Three crisp smaller blank squares
  const sqMidLeft = new THREE.Mesh(medSquareGeo, mats.glowWhiteMat);
  sqMidLeft.position.set(-0.16, 0.01, 0.082);
  const sqMidCenter = new THREE.Mesh(medSquareGeo, mats.uiTileMat);
  sqMidCenter.position.set(0, 0.01, 0.082);
  const sqMidRight = new THREE.Mesh(medSquareGeo, mats.glowWhiteMat);
  sqMidRight.position.set(0.16, 0.01, 0.082);

  // Row 3: Two crisp blank squares
  const sqBotLeft = new THREE.Mesh(largeSquareGeo, mats.uiTileMat);
  sqBotLeft.position.set(-0.12, -0.22, 0.082);
  const sqBotRight = new THREE.Mesh(largeSquareGeo, mats.accentMat);
  sqBotRight.position.set(0.12, -0.22, 0.082);

  phone.add(
    sqTopLeft,
    sqTopRight,
    sqMidLeft,
    sqMidCenter,
    sqMidRight,
    sqBotLeft,
    sqBotRight
  );

  // Clean rear camera square island on the back of the phone so 360° rotation feels complete
  const rearIslandGeo = createCenteredExtrude(
    createRoundedRectShape(0.21, 0.21, 0.04),
    0.02,
    0.006,
    0.006,
    2
  );
  const rearIsland = new THREE.Mesh(rearIslandGeo, mats.darkGlassMat);
  rearIsland.position.set(-0.13, 0.31, -0.062);
  phone.add(rearIsland);

  const lensGeo = new THREE.CylinderGeometry(0.036, 0.036, 0.018, 16);
  lensGeo.rotateX(Math.PI / 2);
  const lensTop = new THREE.Mesh(lensGeo, mats.metalMat);
  lensTop.position.set(-0.165, 0.345, -0.075);
  const lensBot = new THREE.Mesh(lensGeo, mats.metalMat);
  lensBot.position.set(-0.095, 0.275, -0.075);
  phone.add(lensTop, lensBot);

  // Slight studio tilt for crisp three-dimensional silhouette read
  phone.rotation.x = -0.08;
  phone.position.y = 0.05;
  return phone;
}

/**
 * Dispatches the bespoke composite 3D sculptural totem for each of the 5 GDG teams.
 */
export function buildTeamFocalSculpture(
  iconKey: TeamItem['iconKey'],
  mats: SculptureMaterialSet
): THREE.Group {
  switch (iconKey) {
    case 'cpu':
      return buildRobotSculpture(mats);
    case 'globe':
      return buildHtmlGithubSculpture(mats);
    case 'shield':
      return buildLockBlockchainSculpture(mats);
    case 'megaphone':
      return buildMarketingSculpture(mats);
    case 'palette':
    default:
      return buildPhoneWireframeSculpture(mats);
  }
}
