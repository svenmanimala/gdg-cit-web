import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { TEAMS } from '../data/siteData';
import { buildTeamFocalSculpture, type SculptureMaterialSet } from './teamSculptures';

test('buildTeamFocalSculpture generates valid bounded composite 3D meshes for all 5 teams', () => {
  const mat = new THREE.MeshStandardMaterial();
  const mats: SculptureMaterialSet = {
    accentMat: mat,
    metalMat: mat,
    matteBaseMat: mat,
    darkGlassMat: mat,
    glowWhiteMat: mat,
    uiTileMat: mat,
    uiTileMutedMat: mat,
  };

  for (const team of TEAMS) {
    const group = buildTeamFocalSculpture(team.iconKey, mats);
    let meshCount = 0;
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        meshCount += 1;
        obj.geometry.dispose();
      }
    });
    assert.ok(
      meshCount >= 4,
      `Expected composite sculpture for ${team.id} to have >= 4 meshes, got ${meshCount}`
    );
  }

  mat.dispose();
});

test('palette phone sculpture includes rear camera module with 3 lenses and flash on the -Z back face', () => {
  const mat = new THREE.MeshStandardMaterial();
  const mats: SculptureMaterialSet = {
    accentMat: mat,
    metalMat: mat,
    matteBaseMat: mat,
    darkGlassMat: mat,
    glowWhiteMat: mat,
    uiTileMat: mat,
    uiTileMutedMat: mat,
  };

  const phone = buildTeamFocalSculpture('palette', mats);
  const cameraModule = phone.getObjectByName('rear-camera-module');
  assert.ok(cameraModule, 'Expected rear-camera-module group on phone sculpture');

  const island = phone.getObjectByName('rear-camera-island');
  assert.ok(island && island.position.z < -0.06, 'Expected rear camera island on -Z back face');

  for (const idx of [1, 2, 3]) {
    const lens = phone.getObjectByName(`rear-camera-lens-${idx}`);
    assert.ok(
      lens && lens.position.z < island.position.z,
      `Expected rear-camera-lens-${idx} to sit proud of rear camera island`
    );
  }

  const flash = phone.getObjectByName('rear-camera-flash');
  assert.ok(flash && flash.position.z < island.position.z, 'Expected LED flash on rear camera island');

  phone.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
    }
  });
  mat.dispose();
});
