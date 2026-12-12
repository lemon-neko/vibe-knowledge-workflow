<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/motion-foundry-dark.png">
    <source media="(prefers-color-scheme: light)" srcset="docs/brand/motion-foundry-light.png">
    <img src="docs/brand/motion-foundry-light.png" width="560" alt="Motion Foundry">
  </picture>
</p>

<p align="center"><strong>Motion 创作工坊</strong> · 让原创动效从实验走进作品</p>

从一个表达问题出发，设计一个原创动作，先把它做成可逐帧拆解的实验，再放进一部真实作品。每个经过成片验证的动作都能留下源代码、使用说明和预览，供下一部作品继续发展。

知识科普、人物志和数据叙事是工坊的首批创作方向。知识事实有出处，图形解释过程，镜头引导视线，声音为转折和停顿提供时机。

## 动态样片 · 谁在向右走？

下载 [wave.html](monty-hall/studio/wave.html) 后用浏览器打开。无需安装依赖。18 秒竖屏机制实验，默认静音，点击「开启声音」试听合成音效。六个段落可跳转。此实验不占用正式栏目选题。

画面用离散采样的正弦波说明相位差。第 13 列的横坐标固定，先观察它，再比较同步运动和相邻列延迟两帧的运动。由同步切换至延迟的过渡段会插值，示意图不模拟材料动力学。

在 `monty-hall` 安装依赖后可以检查画面数据并渲染。最后一步需要本机 FFmpeg。

```sh
node scripts/wave-check.mjs
node scripts/wave-audio.mjs
npm run lab:render -- WaveProof renders/wave-silent.mp4
ffmpeg -i renders/wave-silent.mp4 -i renders/wave-score.wav -c:v copy -c:a aac -shortest renders/wave-proof.mp4
```

修改 `src/lab/wave-frame.js` 时，同步替换离线页内的 wave 函数。检查脚本会比对两份函数，验证 540 帧的坐标和相位。工作台里五个参数实验各带三个关键帧按钮，可直接暂停查看。

## 本地动效工作台

在 `monty-hall` 运行 `npm ci` 和 `npm run studio`，打开 `studio/index.html`。修改源码后重新构建并刷新。工作台复用 Remotion 实验组件，无需配乐。用 `npm run studio:test` 检查八项实验的抽帧稳定性。

| 实验 | 观察重点 | 数量参数 |
|---|---|---|
| MotionAggregate | 散点如何重排成方阵 | 每边点数 |
| MotionBranch | 同源路径如何分开 | 路径数 |
| MotionMatrix | 行列如何确定交点 | 方阵边长 |
| MotionWave | 距离如何影响到达时间 | 每边点数 |
| MotionLayers | 重叠结构如何分层 | 层数 |

五项新实验位于 `src/lab/Mechanisms.tsx`，仅作示意，尚未接入成片。数量 3–13，展开范围 60–120%，颜色采用六位十六进制。每项在当前浏览器保留一组参数，跨设备请保存导出命令。复制的命令在 monty-hall 运行，需要 Chrome，重复导出前注意同名文件。原有三项保持固定参数。作品登记页列出已有项目和审片命令。

## 从哪里开始

| 你的任务 | 入口 |
| --- | --- |
| 看动效、试节奏 | 在 `monty-hall` 运行 `npm ci` 和 `npm run dev`，在 Remotion Studio 打开 **Motion-Lab** |
| 做一个原创动效 | 按[架构与创作流程](docs/motion-architecture.md)写清表达问题，先做短实验 |
| 用自然语言启动一部作品 | 从[制作体系](docs/production-workflow.md)和[内容目录](production/catalog.json)开始，按[创作约定](AGENTS.md)交付 |
| 导出或修改一段视频 | 查看[本地渲染指南](monty-hall/README.md)，支持抽取关键帧、局部重渲、字幕和 MP4 |

## 第一批动效

- **稳定跟拍**让镜头跟随时间线的叙事焦点，数据可在镜头内连续变化。
- **关键落拍**用短暂聚焦、光扫和回落，把强拍变成可感知的转折。
- **字幕交接**在固定阅读区先收前一行，再亮出后一行，兼顾流畅度和可读性。

这三项都有可独立播放的实验，适合用在人物时间线等作品中。实现复用 Remotion、React、TypeScript、SVG 和 FFmpeg。动画以整数帧计算，实验和作品使用同一渲染工程。

## L0–L5 作品分层

| 层级 | 每层要回答的问题 |
| --- | --- |
| **L0 工程底座** | 时间轴、抽帧、局部重渲和导出能否重复运行？ |
| **L1 知识事实** | 关键事实来自哪里，在哪些条件下成立？ |
| **L2 视听表达** | 画面和声音分别帮助观众看懂什么？ |
| **L3 叙事设计** | 观众怎样从疑问走到理解？ |
| **L4 情绪与认知** | 在哪里留出预测、反差、停顿和阅读时间？ |
| **L5 思想价值** | 观众可以怎样重新理解一个熟悉的处境？ |

## 许可证

仓库的原创代码、文档和原创样片适用 [MIT 许可证](LICENSE)。第三方工具、字体和素材各自适用其原许可。运行渲染器请查阅 [Remotion 授权条款](https://www.remotion.dev/docs/license/faq)。[Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 采用 SIL Open Font License。
