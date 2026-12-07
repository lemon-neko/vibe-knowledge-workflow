# 三门问题 · 30 秒样片

[制作单](production.md)记录事实出处、讲解目标、分镜和音画设计。[`src/timeline.json`](src/timeline.json)是镜头、字幕与节奏的共同时间轴。图形是随帧号计算的 SVG/HTML，混音采样率为 48 kHz。

本目录同时作为共用渲染工程。默认命令导出《三门问题》，加入 `-- --film life-stock` 可预览、导出[人生 K 线样片](../docs/life-stock-workflow.md)。

## 本地复现

从仓库根目录开始。需要 Node.js 22.13+（22 系列）或 24+、Python 3 和 Chrome。Remotion 提供渲染器及 FFmpeg/ffprobe，字体由项目依赖提供。默认配乐是[霓虹兔的《Vibe知识大赏》](https://music.163.com/song?id=3446372562)。把本地音频放到 `music/assets/3446372562.mp3`，也可以将 `VIBE_BGM` 设为同一音频文件的路径。渲染前会核对音源与分镜节拍所依据的文件摘要。

```sh
cd monty-hall
npm ci
npm run lint
npm run plan
npm run review
npm run render
```

如果机器上已有 Chrome，可设置 `VIBE_CHROME` 为浏览器可执行文件的路径。需要拖动时间轴时，运行 `npm run prep` 后再运行 `npm run dev`。

导出后可按[样片审核流程](../docs/production-workflow.md#制作命令与质量门槛)生成七项评分和样片审核记录。

## 渲染产物

- `renders/beat-cut/monty-hall.mp4` 为 1920×1080、30 fps 的卡点成片，含内嵌中文字幕和所选配乐。
- `renders/beat-cut/monty-hall.srt` 为同一时间轴导出的字幕文件。
- `renders/beat-cut/final-*.png` 从卡点成片实际解码，用于检查关键画面和分段接缝。
- `renders/beat-cut/verification.json` 记录节拍、乱序抽帧检查、局部重渲、接缝帧和文件摘要。

完整实测先导出四个无声镜头，再修改 S03 的概率标签并重渲其 360 帧。FFmpeg 复用其余三段，合成统一配乐。验证程序对照成片与源分段的首尾帧，并检查成片的全程解码。

## 原版样片记录

2026-12-06 使用 Remotion 4.0.548 和 Chrome 158 导出的原版采用合成配乐。30 秒成片的三个接缝与各自源分段一致。[原版的复现步骤与源码](https://github.com/lemon-neko/vibe-knowledge-workflow/tree/e543f4b3b4063dc9a1de0b051c98f5c4bbd55e4f/monty-hall)
