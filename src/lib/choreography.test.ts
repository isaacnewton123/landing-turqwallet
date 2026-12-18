import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BASE_LAYER_Y,
  CHAPTER_POSES,
  chapterIndexToProgress,
  dampFactor,
  getBreakpointMode,
  hasPoseSettled,
  progressToChapterIndex,
  resolveNextChapter,
  resolveResponsiveCamera,
  sampleChapterPose,
  stepProgressToVaultProgress,
  VAULT_LAYER_NAMES,
} from './choreography.ts';
import { CHAPTERS } from '../data/site.ts';

test('chapter count matches choreography pose count', () => {
  assert.equal(CHAPTERS.length, CHAPTER_POSES.length);
  assert.equal(CHAPTERS.length, 6);
});

test('progressToChapterIndex and chapterIndexToProgress round-trip cleanly', () => {
  for (let i = 0; i < CHAPTERS.length; i++) {
    const p = chapterIndexToProgress(i, CHAPTERS.length);
    assert.equal(progressToChapterIndex(p, CHAPTERS.length), i);
  }
  assert.equal(progressToChapterIndex(-0.5, CHAPTERS.length), 0);
  assert.equal(progressToChapterIndex(1.8, CHAPTERS.length), CHAPTERS.length - 1);
});

test('resolveNextChapter clamps safely at bounds', () => {
  assert.equal(resolveNextChapter(0, -1, 6), 0);
  assert.equal(resolveNextChapter(0, 1, 6), 1);
  assert.equal(resolveNextChapter(4, 1, 6), 5);
  assert.equal(resolveNextChapter(5, 1, 6), 5);
  assert.equal(resolveNextChapter(3, 0, 6), 3);
});

test('sampleChapterPose seats Chapter 01 tightly and interpolates midpoints smoothly', () => {
  const assembled = sampleChapterPose(0);
  assert.deepEqual(assembled.cameraPos, CHAPTER_POSES[0].cameraPos);
  const lidWorldY = BASE_LAYER_Y.Layer1A_OuterArmored_TitaniumLid + assembled.layerY.Layer1A_OuterArmored_TitaniumLid;
  const gasketWorldY = BASE_LAYER_Y.Layer1B_SkyBlue_SealingGasket + assembled.layerY.Layer1B_SkyBlue_SealingGasket;
  assert.ok(lidWorldY > gasketWorldY && lidWorldY - gasketWorldY < 0.2);

  // Midpoint between chapter 0 and chapter 1 (progress = 0.1)
  const mid = sampleChapterPose(0.1);
  assert.ok(mid.boltLift > 0 && mid.boltLift < CHAPTER_POSES[1].boltLift);
  assert.ok(
    mid.layerY.Layer1A_OuterArmored_TitaniumLid > CHAPTER_POSES[0].layerY.Layer1A_OuterArmored_TitaniumLid &&
      mid.layerY.Layer1A_OuterArmored_TitaniumLid < CHAPTER_POSES[1].layerY.Layer1A_OuterArmored_TitaniumLid,
  );
});

test('all six chapters maintain strict physical top-to-bottom world Y ordering', () => {
  for (let idx = 0; idx < CHAPTER_POSES.length; idx++) {
    const pose = CHAPTER_POSES[idx];
    for (let i = 0; i < VAULT_LAYER_NAMES.length - 1; i++) {
      const upperName = VAULT_LAYER_NAMES[i];
      const lowerName = VAULT_LAYER_NAMES[i + 1];
      const upperY = BASE_LAYER_Y[upperName] + pose.layerY[upperName];
      const lowerY = BASE_LAYER_Y[lowerName] + pose.layerY[lowerName];
      assert.ok(
        upperY > lowerY,
        `Chapter ${idx + 1}: expected ${upperName} (${upperY.toFixed(3)}) above ${lowerName} (${lowerY.toFixed(3)})`,
      );
    }
  }
});

test('resolveResponsiveCamera centers horizontally and shifts target downward on 390px mobile', () => {
  const hero = CHAPTER_POSES[0];
  assert.equal(getBreakpointMode(390), 'mobile');
  assert.equal(getBreakpointMode(820), 'tablet');
  assert.equal(getBreakpointMode(1440), 'desktop');

  const mobileCam = resolveResponsiveCamera(hero, { width: 390, height: 844 });
  assert.equal(mobileCam.cameraTarget[0], 0);
  assert.ok(mobileCam.cameraTarget[1] < hero.cameraTarget[1]);
  assert.ok(mobileCam.fov > hero.fov);
  assert.ok(mobileCam.cameraPos[2] > hero.cameraPos[2]);

  const desktopCam = resolveResponsiveCamera(hero, { width: 1440, height: 900 });
  assert.deepEqual(desktopCam.cameraTarget, hero.cameraTarget);
  assert.equal(desktopCam.fov, hero.fov);
});

test('dampFactor stays bounded in [0, 1) and increases with dt', () => {
  assert.equal(dampFactor(8, 0), 0);
  const d1 = dampFactor(8, 0.016);
  const d2 = dampFactor(8, 0.05);
  assert.ok(d1 > 0 && d1 < d2 && d2 < 1);
});

test('stepProgressToVaultProgress maps chapters 0..5 across [0..1] and clamps footer step at 1', () => {
  const totalSteps = 7; // 6 chapters + 1 finale footer
  assert.equal(stepProgressToVaultProgress(0, 6, totalSteps), 0);
  assert.ok(Math.abs(stepProgressToVaultProgress(1 / 6, 6, totalSteps) - 0.2) < 1e-9);
  assert.ok(Math.abs(stepProgressToVaultProgress(5 / 6, 6, totalSteps) - 1) < 1e-9);
  // Stepping from chapter 06 (5/6) to footer (6/6) holds vault steady at 1.0
  assert.equal(stepProgressToVaultProgress(1, 6, totalSteps), 1);
  assert.equal(stepProgressToVaultProgress(1.5, 6, totalSteps), 1);
});

test('hasPoseSettled returns true only when progress, camera, target, and fov are within epsilon', () => {
  assert.equal(hasPoseSettled(0.5, 0.5, 0, 0, 0), true);
  assert.equal(hasPoseSettled(0.5, 0.5001, 0.000001, 0.000001, 0.002), true);
  assert.equal(hasPoseSettled(0.5, 0.505, 0, 0, 0), false);
  assert.equal(hasPoseSettled(0.5, 0.5, 0.001, 0, 0), false);
  assert.equal(hasPoseSettled(0.5, 0.5, 0, 0.001, 0), false);
  assert.equal(hasPoseSettled(0.5, 0.5, 0, 0, 0.05), false);
});

