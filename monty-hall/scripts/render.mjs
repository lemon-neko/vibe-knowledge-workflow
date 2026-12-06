import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { bundle } from "@remotion/bundler";
import {
  openBrowser,
  renderMedia,
  renderStill,
  selectComposition,
} from "@remotion/renderer";

const { shots, fps, totalFrames, width, height } = JSON.parse(
  readFileSync("src/timeline.json"),
);
const out = resolve("renders");
const cli = resolve("node_modules/@remotion/cli/remotion-cli.js");
const inputProps = { proofNote: "每种情况都是 1/3" };
const frames = [0, 96, 220, 365, 465, 600, 835];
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
const clock = (frame) => (frame / fps).toFixed(6);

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
    ...(scale ? ["-vf", "scale=640:360"] : []),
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
    id: "MontyHall",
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

  if (process.argv.includes("--review")) {
    for (const frame of frames) {
      writeFileSync(
        resolve(out, `review-${frame}.png`),
        await renderPicture(frame),
      );
      console.log(`Reviewed frame ${frame}`);
    }
  } else {
    const checkFrames = [60, 166, 345, 500, 659, 660, 899];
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
    console.log("Seven frames match byte-for-byte in reverse render order");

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
    for (const shot of shots) {
      const file = resolve(out, `${shot.id}.mp4`);
      await renderShot(
        shot,
        shot.id === "S03" ? { proofNote: "三种情况等可能" } : inputProps,
        file,
      );
      files[shot.id] = { file, sha256: readHash(file) };
    }
    const before = { ...files.S03 };
    await renderShot(shots[2], inputProps, resolve(out, "S03-updated.mp4"));
    files.S03 = {
      file: resolve(out, "S03-updated.mp4"),
      sha256: readHash(resolve(out, "S03-updated.mp4")),
    };
    assert.notEqual(before.sha256, files.S03.sha256);
    assert.notEqual(
      sha(picture(before.file, 180)),
      sha(picture(files.S03.file, 180)),
      "Proof revision must change the image",
    );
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
        Object.values(files)
          .map(({ file }) => `file ${file.split("/").at(-1)}`)
          .join("\n") +
        "\n",
    );
    const output = resolve(out, "monty-hall.mp4");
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
      "public/score.wav",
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
          durationSeconds: Number(format.duration),
          fps,
          totalFrames,
          width,
          height,
          streams: streams.map(({ codec_name, start_time, duration }) => ({
            codec_name,
            start_time,
            duration,
          })),
          deterministicFrames: checkFrames,
          joinedFrames: seams,
          rerenderedShot: "S03",
          unchangedShots: ["S01", "S02", "S04"],
          timings: times,
          proofOriginalSha256: before.sha256,
          proofUpdatedSha256: files.S03.sha256,
          segmentSha256: Object.fromEntries(
            Object.entries(files).map(([id, { sha256 }]) => [id, sha256]),
          ),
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
