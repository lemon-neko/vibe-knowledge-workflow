# 三门问题 · 30 秒样片

[制作单](production.md)记录事实出处、讲解目标、分镜和音画设计。[`src/timeline.json`](src/timeline.json)是镜头、字幕与节奏的共同时间轴。图形是随帧号计算的 SVG/HTML，混音采样率为 48 kHz。

## 本地复现

从仓库根目录开始。需要 Node.js 22.13+（22 系列）或 24+、Python 3 和 Chrome。Remotion 提供渲染器及 FFmpeg/ffprobe，字体由项目依赖提供。

```sh
cd monty-hall
npm ci
npm run lint
npm run review
npm run render
```

如果机器上已有 Chrome，可设置 `VIBE_CHROME` 为浏览器可执行文件的路径。需要拖动时间轴时，运行 `npm run prep` 后再运行 `npm run dev`。

## 渲染产物

- `renders/monty-hall.mp4` 为 1920×1080、30 fps 的 H.264/AAC 成片。内嵌中文字幕，音轨为原创合成配乐与音效。
- `renders/monty-hall.srt` 为同一时间轴导出的字幕文件。
- `renders/final-*.png` 从成片实际解码，用于检查关键画面和分段接缝。
- `renders/verification.json` 记录参数、乱序抽帧检查、局部重渲、接缝帧和文件摘要。

完整实测先导出四个无声镜头，再修改 S03 的概率标签并重渲其 360 帧。FFmpeg 复用其余三段，合成统一配乐。验证程序对照成片与源分段的首尾帧，并检查成片的全程解码。

## 本机实测记录

2026-12-06 使用 Remotion 4.0.548 和 Chrome 158 导出。成片为 30.000 秒、900 帧。7 个测试帧正序与逆序渲染的 PNG 逐字节相同，3 处剪接前后帧与各自源分段一致。S03 局部重渲用时约 34 秒。6 个声音锚点比对通过，解码后音轨峰值为 −8.2 dBFS。关键帧拼图为 `renders/keyframes.png`。
