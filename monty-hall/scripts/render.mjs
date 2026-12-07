import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} from "@remotion/renderer";

import { readProduction, requireApprovedSample } from "./production.mjs";

const { values } = parseArgs({
  options: {
    film: { type: "string", default: "monty-hall" },
    review: { type: "boolean", default: false },
    shot: { type: "string" },
  },
});
const filmId = values.film;
const production = readProduction(filmId);
if (!values.review) requireApprovedSample(production);
const { film, timeline, timelineSha256 } = production;
const {
  sourceUrl,
  sha256: sourceSha256,
  estimatedBpm,
} = JSON.parse(readFileSync("../music/default.json"));
const { shots, music, fps, totalFrames, width, height } = timeline;
const { rerender } = film;
assert.ok(!values.review || !values.shot, "Use --shot with render.");
const shotId = values.shot ?? rerender?.shot;
const revisedShot = shots.find(({ id }) => id === shotId);
assert.ok(!shotId || revisedShot, `Unknown shot: ${shotId}`);
const out = resolve(film.output);
const cli = resolve("node_modules/@remotion/cli/remotion-cli.js");
const inputProps = {};
const accents = music.cues.filter(({ accent }) => accent);
const holds = accents.flatMap(({ frame, accent }) => [
  ...(accent.leadFrames ? [[frame - accent.leadFrames, frame - 1]] : []),
  [
    frame + accent.riseFrames,
    frame + accent.riseFrames + accent.holdFrames - 1,
  ],
]);
const accentFrames = holds
  .flat()
  .concat(
    accents.flatMap(({ frame, accent }) => [
      ...(accent.prepareFrame === undefined
        ? []
        : [accent.prepareFrame, frame - accent.leadFrames - 1]),
      frame,
      frame + Math.floor(accent.riseFrames / 2),
      ...(accent.prepareFrame === undefined
        ? []
        : [
            Math.min(
              frame + accent.riseFrames + accent.holdFrames + 4,
              totalFrames - 1,
            ),
          ]),
    ]),
  );
const frames = [
  ...new Set([
    0,
    Math.min(Math.floor(fps / 2), totalFrames - 1),
    ...shots.flatMap(({ from, to }) => [
      from,
      Math.floor((from + to) / 2),
      to - 1,
    ]),
    ...music.cues.map(({ frame }) => Math.min(frame + 12, totalFrames - 1)),
    ...accentFrames,
  ]),
].sort((a, b) => a - b);
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const readHash = (file) => sha(readFileSync(file));
const tool = (name, args) =>
  execFileSync(process.execPath, [cli, name, ...args], {
    maxBuffer: 8 * 1024 * 1024,
  });
const probe = (file) =>
  JSON.parse(
    tool("ffprobe", [
      "-v",
      "error",
      "-show_streams",
      "-show_format",
      "-of",
      "json",
      file,
    ]),
  );
const clock = (frame) => (Math.max(0, frame - 0.1) / fps).toFixed(6);

function picture(file, frame, scale = false) {
  const png = tool("ffmpeg", [
    "-v",
    "error",
    "-ss",
    clock(frame),
    "-i",
    file,
    "-map",
    "0:v:0",
    "-frames:v",
    "1",
    ...(scale ? ["-vf", width > height ? "scale=640:-2" : "scale=-2:640"] : []),
    "-c:v",
    "png",
    "-f",
    "image2pipe",
    "pipe:1",
  ]);
  assert.ok(png.length > 1000, `No image at frame ${frame} of ${file}`);
  return png;
}

function assertVideo(file, count) {
  const { streams, format } = probe(file);
  const v = streams.find(({ codec_type }) => codec_type === "video");
  assert.deepEqual(
    [
      v.codec_name,
      v.width,
      v.height,
      v.pix_fmt,
      v.r_frame_rate,
      Number(v.nb_frames),
    ],
    ["h264", width, height, "yuv420p", `${fps}/1`, count],
  );
  assert.ok(Math.abs(Number(v.duration) - count / fps) < 1 / fps);
  return { v, streams, format };
}

execFileSync("python3", ["scripts/prepare.py", "--film", filmId], {
  stdio: "inherit",
});
mkdirSync(out, { recursive: true });
const serveUrl = await bundle({
  entryPoint: resolve("src/index.ts"),
  rspack: true,
});
const browserExecutable = process.env.VIBE_CHROME ?? null;
const browser = await openBrowser("chrome", { browserExecutable });
const base = { serveUrl, puppeteerInstance: browser };
try {
  const composition = await selectComposition({
    ...base,
    id: film.composition,
    inputProps,
  });
  const renderPicture = async (frame) => {
    const { buffer } = await renderStill({
      ...base,
      composition,
      inputProps,
      imageFormat: "png",
      frame,
      scale: 0.5,
    });
    assert.ok(buffer?.length > 1000);
    return buffer;
  };

  if (values.review) {
    for (const frame of frames) {
      writeFileSync(
        resolve(out, `review-${frame}.png`),
        await renderPicture(frame),
      );
      console.log(`Reviewed frame ${frame}`);
    }
  } else {
    const checkFrames = [
      ...new Set([
        ...music.cues.map(({ frame }) => frame),
        ...accentFrames,
        ...shots.map(({ to }) => to - 1),
      ]),
    ];
    const first = new Map();
    for (const frame of checkFrames)
      first.set(frame, sha(await renderPicture(frame)));
    for (const frame of [...checkFrames].reverse()) {
      assert.equal(
        sha(await renderPicture(frame)),
        first.get(frame),
        `Frame ${frame} changed with seek order`,
      );
    }
    for (const [start, end] of holds) {
      assert.equal(
        first.get(start),
        first.get(end),
        `The picture moved during hold ${start}–${end}`,
      );
    }
    for (const { frame, accent } of accents) {
      assert.notEqual(
        first.get(frame - (accent.leadFrames ? 1 : 0)),
        first.get(frame + accent.riseFrames),
        `No change across accent at ${frame}`,
      );
    }
    console.log(
      `${checkFrames.length} frames match byte-for-byte in reverse render order`,
    );

    const files = {};
    const times = {};
    async function renderShot(shot, props, file) {
      const started = performance.now();
      const selected = await selectComposition({
        ...base,
        id: composition.id,
        inputProps: props,
      });
      await renderMedia({
        ...base,
        composition: selected,
        inputProps: props,
        codec: "h264",
        imageFormat: "png",
        frameRange: [shot.from, shot.to - 1],
        outputLocation: file,
        muted: true,
        concurrency: 4,
        x264Preset: "veryfast",
        crf: 18,
      });
      const { v } = assertVideo(file, shot.to - shot.from);
      times[shot.id] = {
        frames: shot.to - shot.from,
        seconds: (performance.now() - started) / 1000,
        timeBase: v.time_base,
      };
      console.log(
        `Rendered ${shot.id} · ${shot.to - shot.from} frames · ${times[shot.id].seconds.toFixed(1)}s`,
      );
    }
    const unchanged = shots.filter(({ id }) => id !== shotId);
    for (const shot of unchanged) {
      const file = resolve(out, `${shot.id}.mp4`);
      if (values.shot) {
        assert.ok(
          existsSync(file),
          `Missing ${shot.id}.mp4. Run a full render first.`,
        );
        const { v } = assertVideo(file, shot.to - shot.from);
        times[shot.id] = { frames: shot.to - shot.from, timeBase: v.time_base };
      } else {
        await renderShot(shot, inputProps, file);
      }
      files[shot.id] = { file, sha256: readHash(file) };
    }
    let beforeSha256;
    if (revisedShot) {
      const updated = resolve(out, `${shotId}.mp4`);
      if (values.shot) {
        if (existsSync(updated)) beforeSha256 = readHash(updated);
      } else {
        const before = resolve(out, `${shotId}-before.mp4`);
        await renderShot(revisedShot, rerender.before, before);
        beforeSha256 = readHash(before);
      }
      await renderShot(revisedShot, inputProps, updated);
      files[shotId] = { file: updated, sha256: readHash(updated) };
      if (!values.shot) {
        const shotMidpoint = Math.floor(
          (revisedShot.to - revisedShot.from) / 2,
        );
        assert.notEqual(
          sha(picture(resolve(out, `${shotId}-before.mp4`), shotMidpoint)),
          sha(picture(updated, shotMidpoint)),
          "The revised shot must change the image",
        );
      }
    }
    for (const { file, sha256 } of Object.values(files))
      assert.equal(readHash(file), sha256);
    assert.equal(
      new Set(Object.values(times).map(({ timeBase }) => timeBase)).size,
      1,
    );

    const concat = resolve(out, "shots.ffconcat");
    writeFileSync(
      concat,
      "ffconcat version 1.0\n" +
        shots
          .map(
            ({ id, from, to }) =>
              `file ${files[id].file.split("/").at(-1)}\nduration ${((to - from) / fps).toFixed(6)}`,
          )
          .join("\n") +
        "\n",
    );
    const output = resolve(out, `${filmId}.mp4`);
    tool("ffmpeg", [
      "-v",
      "error",
      "-y",
      "-f",
      "concat",
      "-safe",
      "0",
      "-i",
      concat,
      "-i",
      `public/score-${filmId}.wav`,
      "-map",
      "0:v:0",
      "-map",
      "1:a:0",
      "-c:v",
      "copy",
      "-c:a",
      "aac",
      "-b:a",
      "160k",
      "-movflags",
      "+faststart",
      output,
    ]);
    const { streams, format } = assertVideo(output, totalFrames);
    const a = streams.find(({ codec_type }) => codec_type === "audio");
    assert.deepEqual([a.codec_name, a.sample_rate], ["aac", "48000"]);
    assert.ok(Math.abs(Number(a.duration) - totalFrames / fps) < 1 / fps);
    assert.ok(Math.abs(Number(format.duration) - totalFrames / fps) < 1 / fps);
    tool("ffmpeg", [
      "-v",
      "error",
      "-xerror",
      "-i",
      output,
      "-c:v",
      "rawvideo",
      "-c:a",
      "pcm_s16le",
      "-f",
      "null",
      "-",
    ]);

    const seams = [];
    for (const shot of shots) {
      for (const frame of [shot.from, shot.to - 1]) {
        assert.equal(
          sha(picture(output, frame)),
          sha(picture(files[shot.id].file, frame - shot.from)),
          `Joined frame ${frame} differs from source segment`,
        );
        seams.push(frame);
      }
    }
    for (const frame of [...new Set([...frames, ...seams])]) {
      writeFileSync(
        resolve(out, `final-${frame}.png`),
        picture(output, frame, true),
      );
    }
    writeFileSync(
      resolve(out, "verification.json"),
      JSON.stringify(
        {
          film: filmId,
          durationSeconds: Number(format.duration),
          fps,
          totalFrames,
          width,
          height,
          music: { sourceUrl, sourceSha256, estimatedBpm, ...music },
          streams: streams.map(({ codec_name, start_time, duration }) => ({
            codec_name,
            start_time,
            duration,
          })),
          deterministicFrames: checkFrames,
          ...(holds.length ? { visualHolds: holds } : {}),
          joinedFrames: seams,
          renderMode: values.shot ? "shot" : "full",
          rerenderedShot: shotId,
          unchangedShots: shotId ? unchanged.map(({ id }) => id) : undefined,
          timings: times,
          rerenderOriginalSha256: beforeSha256,
          rerenderUpdatedSha256: files[shotId]?.sha256,
          segmentSha256: Object.fromEntries(
            Object.entries(files).map(([id, { sha256 }]) => [id, sha256]),
          ),
          timelineSha256,
          subtitleSha256: readHash(resolve(out, `${filmId}.srt`)),
          outputSha256: readHash(output),
        },
        null,
        2,
      ) + "\n",
    );
    console.log(`Verified ${output}`);
  }
} finally {
  await browser.close({ silent: true });
}
