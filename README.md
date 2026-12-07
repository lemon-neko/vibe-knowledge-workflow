# Vibe 知识大赏视频制作工作流

从一个自然语言主题出发，逐步制作事实可追溯、画面能解释机制、可按帧复查的知识科普动画。

## 制作入口

每期先选择栏目和题材，写明要改变的直觉、证据、分镜和视听设计。最难镜头先做静帧，随后用 30 秒样片核验，审核通过后再扩片。

- [知识视频制作体系](docs/production-workflow.md)定义从选题到成片的职责、交付物和审核命令。
- [内容目录](production/catalog.json)维护五种题材、三条栏目、视觉设计、动效语义和七项评分。
- [作品与方法参考](docs/creative-references.md)记录选题与设计案例，并链接原片或可追溯的拆解。
- [自然语言制作约定](AGENTS.md)供 Codex 接到选题时直接按流程执行。

## 视频工作流

| 模板 | 适用内容 | 示例 |
| --- | --- | --- |
| 知识科普 | 用机制图和逐步推演讲清一个现象 | 《三门问题》横屏 30 秒。[制作单与复现](monty-hall/README.md) · [原版样片](docs/sample/monty-hall.mp4?raw=true) |
| 人生 K 线 | 按年龄或年份串联人物经历，用涨跌、回撤和恢复讲一段人物故事 | 《林舟的一生》与《黄仁勋·从洗碗到 AI 计算》，各 30 秒竖屏。[制作流程](docs/life-stock-workflow.md) · [黄仁勋的分镜与出处](docs/jensen-huang.md) |

后续视频默认配乐为霓虹兔的《Vibe知识大赏》。[曲目设置](music/default.json)指定本地素材，镜头剪接和揭晓按每期选段的实测节拍安排。

## 项目结构

- [`production/`](production/)保存每期导演单及后续样片审核。
- [`monty-hall/src/films.json`](monty-hall/src/films.json)登记作品、时间轴和输出位置。两个模板各自维护分镜与画面组件。
- [`monty-hall/scripts/prepare.py`](monty-hall/scripts/prepare.py)核对镜头、字幕、拍点及音频版本，输出配乐和 `.srt`。
- [`monty-hall/scripts/render.mjs`](monty-hall/scripts/render.mjs)为两个模板统一提供抽帧预览、分镜渲染、局部重渲、合成与核验。

两个模板共用 `monty-hall/` 下的 Remotion 工程与依赖。`npm run plan` 核对导演单、镜头与出处；`npm run review` 和 `npm run render` 默认选择《三门问题》，加 `-- --film life-stock` 或 `-- --film jensen-huang` 选择人生 K 线。导出后用 `npm run quality` 核验样片审核。

## 设计文档

- [技术调研与架构设计](docs/technical-design.md)涵盖三个参考项目、SVG/Canvas 与 Remotion/HyperFrames 的比较、制作阶段和样片验收。
- [PDF 阅读版](docs/technical-design.pdf)是 2026-11-25 调研的归档。后续设计更新以 Markdown 为准。

样片采用 **Remotion + React/TypeScript + SVG/HTML**，以整数帧时间轴驱动画面、字幕和声音事件，使用 FFmpeg 混音和封装 MP4。

## 后续维护

1. 用 GitHub Issue 记录待办、验收条件和复查结果。影响制作流程或渲染的变更同步更新设计文档。
2. 每期保留出处表、论点、脚本、分镜、样式和时间轴。用稳定事实编号关联出处、文案和镜头，用稳定镜头编号记录抽帧和复查位置。
3. 顺序审核事实与脚本、分镜与关键静帧、30 秒样片。确认样片后再扩片。局部修改需要核对相邻接缝与完整导出。
4. 将源文件和验收记录纳入 Git。渲染文件、中间帧和依赖安装目录保存在本地。对外分发素材前确认字体、音乐与参考画面的许可。

## 许可证

仓库的原创代码和文档以及原创样片适用 [MIT 许可证](LICENSE)。第三方工具、字体和参考资料各自适用其原许可。运行渲染器时请查阅 [Remotion 授权条款](https://www.remotion.dev/docs/license/faq)。样片使用的 [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 采用 SIL Open Font License。
