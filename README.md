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
