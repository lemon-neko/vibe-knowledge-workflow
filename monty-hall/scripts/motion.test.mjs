import assert from "node:assert/strict";
import { test } from "node:test";
import {
  handoffOpacity,
  sampleCamera,
  sampleImpact,
} from "../src/motion/presets.ts";

test("camera holds at each endpoint and gives the same pose when scrubbed backwards", () => {
  const previous = { x: 0, y: 0, span: 8 };
  const target = { x: 10, y: 20, span: 4 };
  const moves = [{ from: 30, to: 90, previous, target }];
  assert.deepEqual(sampleCamera(120, moves, previous), target);
  assert.deepEqual(sampleCamera(60, moves, previous), { x: 5, y: 10, span: 6 });
  assert.deepEqual(sampleCamera(30, moves, previous), previous);
  assert.deepEqual(sampleCamera(0, moves, previous), previous);
});

test("impact keeps its beat-relative shape across frame rates", () => {
  assert.deepEqual(sampleImpact(57, 60, 30), { push: 0, sweep: 0 });
  assert.equal(sampleImpact(67, 60, 30).push, 1);
  assert.deepEqual(sampleImpact(134, 120, 60), sampleImpact(67, 60, 30));
  assert.deepEqual(sampleImpact(88, 60, 30), { push: 0, sweep: 1 });
});

test("caption handoff preserves both endpoints without two readable lines overlapping", () => {
  assert.deepEqual(handoffOpacity(0), { outgoing: 1, incoming: 0 });
  assert.deepEqual(handoffOpacity(1), { outgoing: 0, incoming: 1 });
  for (let step = 0; step <= 100; step += 1) {
    const { outgoing, incoming } = handoffOpacity(step / 100);
    assert.ok(Math.min(outgoing, incoming) < 0.04);
  }
});
