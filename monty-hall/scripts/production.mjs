import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const studio = fileURLToPath(new URL("..", import.meta.url));
const root = resolve(studio, "..");
const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
const catalogFile = join(root, "production/catalog.json");
const catalog = readJson(catalogFile);
export const films = readJson(join(studio, "src/films.json"));
export const fileSha = (file) =>
  createHash("sha256").update(readFileSync(file)).digest("hex");

function requireText(values, context) {
  assert.ok(
    values.every((value) => typeof value === "string" && value.trim()),
    `${context}缺少必要说明`,
  );
}

export function readProduction(filmId) {
  assert.ok(Object.hasOwn(films, filmId), `未知作品：${filmId}`);
  const film = films[filmId];
  const planFile = join(root, "production", `${filmId}.json`);
  const timelineFile = join(studio, film.timeline);
  const plan = readJson(planFile);
  const timeline = readJson(timelineFile);
  const { shots, captions } = timeline;
  requireText(
    [
      plan.title,
      plan.question,
      plan.intuition,
      plan.turn,
      plan.payoff,
      plan.boundary,
      plan.sourceDoc,
      plan.comprehension.question,
      plan.comprehension.answer,
    ],
    filmId,
  );
  assert.ok(Object.hasOwn(catalog.series, plan.series), "未知栏目");
  const types = [plan.type, ...plan.secondaryTypes];
  assert.ok(
    new Set(types).size === types.length &&
      types.every((type) => Object.hasOwn(catalog.types, type)),
    "作品分类无效",
  );
  assert.ok(
    Object.hasOwn(catalog.treatments, plan.visual.treatment),
    "未知视觉风格",
  );
  requireText(
    [
      plan.visual.layout,
      plan.visual.typography,
      plan.visual.colors,
      plan.audio.purpose,
      plan.audio.readability,
    ],
    "视听设计",
  );
  assert.ok(
    Object.keys(plan.references).length,
    "请选择参考作品并说明借鉴方式",
  );
  for (const [id, application] of Object.entries(plan.references)) {
    assert.ok(Object.hasOwn(catalog.references, id), `未知参考作品：${id}`);
    requireText([application], id);
  }

  assert.deepEqual(
    Object.keys(plan.shots).sort(),
    shots.map(({ id }) => id).sort(),
    "导演单与时间轴的镜头编号不同",
  );
  for (const [id, shot] of Object.entries(plan.shots)) {
    requireText([shot.focus, shot.meaning], id);
    assert.ok(
      Object.hasOwn(catalog.motions, shot.motion),
      `${id} 缺少有效动效语义`,
    );
  }

  const sourceFile = resolve(root, plan.sourceDoc);
  const sourceDoc = readFileSync(sourceFile, "utf8");
  assert.ok(["sourced", "fiction"].includes(plan.sourceMode), "事实类型无效");
  if (plan.sourceMode === "sourced") {
    const knownFacts = new Set(
      [...sourceDoc.matchAll(/^\|\s*([A-Z]+\d+)\s*\|/gm)].map(
        (match) => match[1],
      ),
    );
    assert.ok(/https?:\/\//.test(sourceDoc), "出处表缺少来源链接");
    const usedFacts = [
      ...shots.flatMap(({ facts }) => facts ?? []),
      ...captions.flatMap(({ factId }) => (factId ? [factId] : [])),
    ];
    for (const id of usedFacts)
      assert.ok(knownFacts.has(id), `出处表缺少事实编号：${id}`);
    for (const caption of captions) {
      const covered =
        caption.factId ||
        shots.some(
          ({ from, to, facts }) =>
            from <= caption.from && to >= caption.to && facts?.length,
        );
      assert.ok(covered, `第 ${caption.from} 帧字幕未关联事实编号`);
    }
  } else {
    assert.ok(/虚构/.test(plan.boundary), "请在导演单注明虚构");
    assert.ok(
      !captions.some(({ factId }) => factId) &&
        !shots.some(({ facts }) => facts?.length),
      "虚构样片不可复用事实编号",
    );
  }

  const timelineSha256 = fileSha(timelineFile);
  const revision = createHash("sha256")
    .update(
      [
        fileSha(catalogFile),
        fileSha(planFile),
        timelineSha256,
        fileSha(sourceFile),
      ].join(""),
    )
    .digest("hex");
  return { film, plan, timeline, timelineSha256, revision };
}

function sampleEvidence(filmId, production) {
  const { film, timeline, timelineSha256, revision } = production;
  const { fps, totalFrames, shots } = timeline;
  assert.equal(totalFrames, 30 * fps, "样片必须为 30 秒");
  const output = join(studio, film.output);
  const verificationFile = join(output, "verification.json");
  assert.ok(existsSync(verificationFile), `请先导出 30 秒样片：${filmId}`);
  const verification = readJson(verificationFile);
  assert.deepEqual(
    [
      verification.film,
      verification.totalFrames,
      verification.fps,
      verification.width,
      verification.height,
      verification.timelineSha256,
    ],
    [filmId, totalFrames, fps, timeline.width, timeline.height, timelineSha256],
    "请用当前时间轴重新渲染样片",
  );
  assert.ok(verification.deterministicFrames.length > 0, "缺少乱序抽帧检查");
  assert.deepEqual(
    verification.joinedFrames,
    shots.flatMap(({ from, to }) => [from, to - 1]),
    "样片接缝检查不完整",
  );
  const videoSha256 = fileSha(join(output, `${filmId}.mp4`));
  const subtitleSha256 = fileSha(join(output, `${filmId}.srt`));
  assert.equal(
    verification.outputSha256,
    videoSha256,
    "样片视频与核验记录不同",
  );
  assert.equal(
    verification.subtitleSha256,
    subtitleSha256,
    "样片字幕与核验记录不同",
  );
  return { revision, videoSha256, subtitleSha256 };
}

export function scoreAssessment(assessment, evidence) {
  assert.deepEqual(
    assessment.evidence,
    evidence,
    "审核对应旧版导演单、时间轴或成片",
  );
  requireText([assessment.reviewer], "审核人");
  assert.ok(
    ["approve", "revise"].includes(assessment.decision),
    "请选择通过或退回",
  );
  assert.ok(Array.isArray(assessment.blockers), "缺少阻断问题列表");
  requireText(assessment.blockers, "阻断问题");
  assert.deepEqual(
    Object.keys(assessment.scores).sort(),
    Object.keys(catalog.rubric).sort(),
    "请评完七个维度",
  );
  assert.deepEqual(
    Object.keys(assessment.checks).sort(),
    [...catalog.sampleChecks].sort(),
    "请完成六项样片检查",
  );
  for (const { passed, note } of Object.values(assessment.checks)) {
    assert.equal(typeof passed, "boolean", "样片检查需要明确结论");
    requireText([note], "样片检查");
  }
  let score = 0;
  for (const [name, { weight }] of Object.entries(catalog.rubric)) {
    const { value, note } = assessment.scores[name];
    assert.ok(
      Number.isFinite(value) && value >= 0 && value <= 10,
      `${name} 分数应为 0–10`,
    );
    requireText([note], name);
    score += (value * weight) / 10;
  }
  return {
    score: Math.round(score * 10) / 10,
    approved:
      assessment.decision === "approve" &&
      !assessment.blockers.length &&
      Object.values(assessment.checks).every(({ passed }) => passed),
  };
}

function assessmentPath(filmId) {
  return join(root, "production/reviews", `${filmId}.json`);
}

export function requireApprovedSample(production) {
  if (production.timeline.totalFrames <= 30 * production.timeline.fps) return;
  const { sample } = production.film;
  assert.ok(
    sample && Object.hasOwn(films, sample),
    "扩片前请登记同一期的 30 秒样片",
  );
  const sampleProduction = readProduction(sample);
  for (const key of ["title", "series", "type", "sourceMode", "question"]) {
    assert.equal(
      sampleProduction.plan[key],
      production.plan[key],
      "样片与扩片须属于同一期",
    );
  }
  const evidence = sampleEvidence(sample, sampleProduction);
  const review = assessmentPath(sample);
  assert.ok(existsSync(review), `扩片前请完成样片审核：${sample}`);
  const result = scoreAssessment(readJson(review), evidence);
  assert.ok(result.approved, "样片审核未通过");
}

if (
  process.argv[1] &&
  pathToFileURL(realpathSync(process.argv[1])).href === import.meta.url
) {
  const { values } = parseArgs({
    options: {
      film: { type: "string" },
      quality: { type: "boolean" },
      draft: { type: "boolean" },
    },
  });
  assert.ok(!values.draft || values.quality, "--draft 需要 quality 命令");
  if (values.quality) {
    const filmId = values.film ?? "monty-hall";
    const evidence = sampleEvidence(filmId, readProduction(filmId));
    const path = assessmentPath(filmId);
    if (values.draft) {
      console.log(
        JSON.stringify(
          {
            evidence,
            reviewer: "",
            decision: "revise",
            blockers: [],
            scores: Object.fromEntries(
              Object.keys(catalog.rubric).map((key) => [
                key,
                { value: null, note: "" },
              ]),
            ),
            checks: Object.fromEntries(
              catalog.sampleChecks.map((key) => [
                key,
                { passed: null, note: "" },
              ]),
            ),
          },
          null,
          2,
        ),
      );
    } else if (existsSync(path)) {
      const result = scoreAssessment(readJson(path), evidence);
      console.log(JSON.stringify(result, null, 2));
      if (!result.approved) process.exitCode = 1;
    } else {
      console.error(`等待样片审核：${path}。用 --draft 生成审核表。`);
      process.exitCode = 1;
    }
  } else {
    for (const id of values.film ? [values.film] : Object.keys(films)) {
      const { plan, timeline } = readProduction(id);
      console.log(
        `${id} · ${catalog.series[plan.series].name} / ${catalog.types[plan.type].name} · ${timeline.shots.length} 镜 · 导演单通过`,
      );
    }
  }
}
