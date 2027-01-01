import assert from 'node:assert/strict';
import test from 'node:test';
import { buildTurqDotBundle } from './particleGeometry.ts';
import {
  clampScrollDelta,
  computeLitWordCount,
  computePinnedStep,
  computeStagePose,
  DESKTOP_KEYFRAMES,
  getPinnedActCenterProgress,
} from './scrollChoreography.ts';

test('computeLitWordCount maps scroll progress smoothly across word counts', () => {
  assert.equal(computeLitWordCount(0, 12), 1);
  assert.equal(computeLitWordCount(0.5, 12), 6);
  assert.equal(computeLitWordCount(1, 12), 12);
  assert.equal(computeLitWordCount(1.4, 12), 12);
  assert.equal(computeLitWordCount(0.5, 0), 0);
});

test('buildTurqDotBundle produces finite, deterministic, unit-length normals for all 4 forms', () => {
  const bundle = buildTurqDotBundle(1200, 120);
  const modes = [bundle.lattice, bundle.shield, bundle.mesh, bundle.astrolabe];

  for (const cloud of modes) {
    assert.equal(cloud.count, 1200);
    assert.equal(cloud.positions.length, 1200 * 3);
    assert.equal(cloud.normals.length, 1200 * 3);
    assert.equal(cloud.shades.length, 1200 * 2);

    for (let i = 0; i < 60; i++) {
      const idx = i * 3;
      const nx = cloud.normals[idx];
      const ny = cloud.normals[idx + 1];
      const nz = cloud.normals[idx + 2];
      const len = Math.hypot(nx, ny, nz);
      assert.ok(Number.isFinite(cloud.positions[idx]), 'position x finite');
      assert.ok(len > 0.9 && len < 1.1, `normal length near 1, got ${len}`);
    }
  }

  const repeat = buildTurqDotBundle(200, 40);
  const repeat2 = buildTurqDotBundle(200, 40);
  assert.deepEqual(repeat.lattice.positions, repeat2.lattice.positions);

  // Verify the sculpted 3D Turq Emblem spans both front and back beveled relief faces
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < bundle.lattice.count; i++) {
    const z = bundle.lattice.positions[i * 3 + 2];
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  assert.ok(minZ < -0.15 && maxZ > 0.15, `expected 3D sculpted emblem depth, got [${minZ}, ${maxZ}]`);
});

test('computePinnedStep partitions scroll progress across 4 acts with gentle transition blooms', () => {
  assert.equal(computePinnedStep(0, 4).index, 0);
  assert.equal(computePinnedStep(0.3, 4).index, 1);
  assert.equal(computePinnedStep(0.6, 4).index, 2);
  assert.equal(computePinnedStep(0.95, 4).index, 3);
  const boundaryBurst = computePinnedStep(0.24, 4).transitionBurst;
  assert.ok(boundaryBurst > 0.1 && boundaryBurst <= 0.24);
  assert.equal(computePinnedStep(0.125, 4).transitionBurst, 0);
});

test('getPinnedActCenterProgress targets the resting center of each pinned act', () => {
  assert.equal(getPinnedActCenterProgress(0, 4), 0.04);
  assert.equal(getPinnedActCenterProgress(1, 4), 0.375);
  assert.equal(getPinnedActCenterProgress(2, 4), 0.625);
  assert.equal(getPinnedActCenterProgress(3, 4), 0.96);
  assert.equal(getPinnedActCenterProgress(-2, 4), 0.04);
  assert.equal(getPinnedActCenterProgress(9, 4), 0.96);
});

test('computeStagePose smoothly choreographs 3D placement across all 5 chapters and tab states', () => {
  const sectionTops = [0, 900, 3200, 4100, 5000];

  const heroPose = computeStagePose({
    sectionTops,
    scrollY: 0,
    viewportHeight: 900,
    isCompact: false,
    heroShapeOverride: 'astrolabe',
    pinnedStepIndex: 0,
    pinnedSectionProgress: 0,
    pinnedBurst: 0,
    checkTabMode: 'apps',
  });
  assert.equal(heroPose.chapter, 'hero');
  assert.equal(heroPose.shape, 'astrolabe');
  assert.equal(heroPose.x, DESKTOP_KEYFRAMES[0].x);

  const securityPose = computeStagePose({
    sectionTops,
    scrollY: 3200,
    viewportHeight: 900,
    isCompact: false,
    heroShapeOverride: null,
    pinnedStepIndex: 3,
    pinnedSectionProgress: 1,
    pinnedBurst: 0,
    checkTabMode: 'apps',
  });
  assert.equal(securityPose.chapter, 'security');
  assert.ok(securityPose.x < 0.35, `expected left-side glide, got x=${securityPose.x}`);

  const checkAgentPose = computeStagePose({
    sectionTops,
    scrollY: 4100,
    viewportHeight: 900,
    isCompact: false,
    heroShapeOverride: null,
    pinnedStepIndex: 3,
    pinnedSectionProgress: 1,
    pinnedBurst: 0,
    checkTabMode: 'agent',
  });
  assert.equal(checkAgentPose.chapter, 'check');
  assert.equal(checkAgentPose.shape, 'mesh');

  const checkAppsPose = computeStagePose({
    sectionTops,
    scrollY: 4100,
    viewportHeight: 900,
    isCompact: false,
    heroShapeOverride: null,
    pinnedStepIndex: 3,
    pinnedSectionProgress: 1,
    pinnedBurst: 0,
    checkTabMode: 'apps',
  });
  assert.equal(checkAppsPose.shape, 'shield');
});

test('clampScrollDelta caps aggressive wheel deltas smoothly and handles non-finite input', () => {
  assert.equal(clampScrollDelta(450, 120), 120);
  assert.equal(clampScrollDelta(-680, 120), -120);
  assert.equal(clampScrollDelta(42, 120), 42);
  assert.equal(clampScrollDelta(Number.NaN, 120), 0);
});
