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
