# 共用渲染工程

此目录为动效实验、知识动画和人物时间线提供同一套预览、逐帧渲染、局部重渲和合成命令。画面由整数帧驱动，字幕与拍点来自同一份时间轴。

## 本地运行

需要 Node.js 22.13+（22 系列）或 24+、Python 3 和 Chrome。Remotion 提供渲染器与 FFmpeg/ffprobe，中文字体由项目依赖提供。

按[音源配置](../music/default.json)准备对应的本地音频。将它放到仓库根目录的 `music/assets/3446372562.mp3`，或将 `VIBE_BGM` 设为同一音频的本机路径。渲染前会核对音源与拍点记录所依据的文件摘要。

从仓库根目录运行以下命令。

```sh
cd monty-hall
npm ci
npm run lint
npm run plan
npm run review
npm run render
```

预览和渲染默认使用内置样片。可从[作品登记](src/films.json)复制作品 ID，并在命令后加 `-- --film <作品ID>` 选择其他作品。指定本机 Chrome 可设置 `VIBE_CHROME` 为其可执行文件路径。在 Remotion Studio 预览带音乐的作品前，先运行 `npm run prep` 准备配乐和字幕。

## 动效实验

在当前目录运行 `npm run dev`，展开 **Motion-Lab**。实验可独立查看和渲染，无需准备配乐。要导出实验，可运行：

```sh
npm run lab:render -- MotionStableCamera renders/motion-lab/stable-camera.mp4
npm run lab:render -- MotionBeatImpact renders/motion-lab/beat-impact.mp4
npm run lab:render -- MotionCaptionHandoff renders/motion-lab/caption-handoff.mp4
```

如果要使用本机 Chrome，给动效导出命令加 `--browser-executable="<Chrome 的可执行文件路径>"`。使用 Node.js 22.13 或更新版本，可运行 `node --experimental-strip-types --test scripts/motion.test.mjs` 检查动效的时序与边界。

## 渲染与验收

各作品的输出目录以[作品登记](src/films.json)的 `output` 字段为准。

- `review-*.png` 是预览帧，`final-*.png` 从合成视频解码，用于复查关键画面与接缝。
- MP4 含画内字幕和配乐，SRT 从同一时间轴导出。
- `verification.json` 记录拍点、乱序抽帧一致性、分段接缝与文件摘要。

完整渲染后，可在渲染命令后加 `-- --film <作品ID> --shot <镜头ID>` 重做单镜并重新合成。全局样式、镜头时长或跨镜状态变更时，应扩大重渲范围并检查接缝。按[样片审核流程](../docs/production-workflow.md#制作命令与质量门槛)核对 30 秒样片，审核通过后再扩片。
