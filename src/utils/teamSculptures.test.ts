import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { TEAMS } from '../data/siteData';
import { buildTeamFocalSculpture, type SculptureMaterialSet } from './teamSculptures';

function createDummyMaterials(): SculptureMaterialSet {
  return {
    accentMat: new THREE.MeshPhysicalMaterial({ color: 0x4285f4 }),
    metalMat: new THREE.MeshStandardMaterial({ color: 0xcbd5e1 }),
    matteBaseMat: new THREE.MeshStandardMaterial({ color: 0xffffff }),
    darkGlassMat: new THREE.MeshPhysicalMaterial({ color: 0x111827 }),
    glowWhiteMat: new THREE.MeshStandardMaterial({ color: 0xf8fafc }),
    uiTileMat: new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }),
    uiTileMutedMat: new THREE.MeshStandardMaterial({ color: 0x94a3b8 }),
  };
}

test('buildTeamFocalSculpture generates valid bounded composite 3D meshes for all 5 teams', () => {
  const mats = createDummyMaterials();

  for (const team of TEAMS) {
    const group = buildTeamFocalSculpture(team.iconKey, mats);
    let meshCount = 0;
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        meshCount += 1;
      }
    });

    assert.ok(meshCount >= 4, `Expected composite model (>= 4 meshes) for ${team.name}, got ${meshCount}`);

    group.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(group);
    const size = new THREE.Vector3();
    box.getSize(size);

    assert.ok(Number.isFinite(size.x) && size.x > 0.3 && size.x < 2.2, `${team.name} width out of range: ${size.x}`);
    assert.ok(Number.isFinite(size.y) && size.y > 0.3 && size.y < 2.0, `${team.name} height out of range: ${size.y}`);
    assert.ok(Number.isFinite(size.z) && size.z > 0.1 && size.z < 2.2, `${team.name} depth out of range: ${size.z}`);
    // Ensure lowest vertex sits cleanly above the pedestal disc top (spinPart is at y=1.08, pedestal top at y=0.265 -> min.y > -0.78)
    assert.ok(box.min.y > -0.78, `${team.name} clips pedestal: min.y=${box.min.y}`);
  }
});
