import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import {
  films,
  readProduction,
  requireApprovedSample,
  scoreAssessment,
} from "./production.mjs";

test("each registered film connects its director plan, timeline and sources", () => {
  for (const id of Object.keys(films)) readProduction(id);
});

test("editorial or factual blockers override the weighted score", () => {
  const catalog = JSON.parse(
    readFileSync(
      new URL("../../production/catalog.json", import.meta.url),
      "utf8",
    ),
  );
  const evidence = { revision: "sample-v1" };
  const review = {
    evidence,
    reviewer: "test",
    decision: "approve",
    blockers: [],
    scores: Object.fromEntries(
      Object.keys(catalog.rubric).map((key) => [
        key,
        { value: 8, note: "evidence" },
      ]),
    ),
    checks: Object.fromEntries(
      catalog.sampleChecks.map((key) => [
        key,
        { passed: true, note: "evidence" },
      ]),
    ),
  };
  assert.deepEqual(scoreAssessment(review, evidence), {
    score: 80,
    approved: true,
  });
  review.blockers = ["事实错误"];
  assert.deepEqual(scoreAssessment(review, evidence), {
    score: 80,
    approved: false,
  });
  review.blockers = [];
  review.checks.facts.passed = false;
  assert.equal(scoreAssessment(review, evidence).approved, false);
  assert.throws(
    () => scoreAssessment(review, { revision: "sample-v2" }),
    /旧版/,
  );
});

test("a cut longer than 30 seconds must register a sample before rendering", () => {
  const production = readProduction("jensen-huang");
  assert.doesNotThrow(() => requireApprovedSample(production));
  const expanded = {
    ...production,
    timeline: {
      ...production.timeline,
      totalFrames: production.timeline.totalFrames + 1,
    },
  };
  assert.throws(() => requireApprovedSample(expanded), /登记同一期/);
});
