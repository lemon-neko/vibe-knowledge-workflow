# Vibe 知识大赏视频制作工作流

从一个自然语言主题出发，逐步制作事实可追溯、画面能解释机制、可按帧复查的知识科普动画。

首版提供《三门问题》的完整示例，从出处、分镜与帧时间轴，到编程渲染、局部重渲和 MP4 导出。[下载 30 秒样片](https://github.com/lemon-neko/vibe-knowledge-workflow/releases/latest) · [查看示例源码与复现步骤](monty-hall/README.md)

## 当前进度

- [x] 完成三个参考项目的源码调研、技术选型和制作流程设计。
- [x] 确定《三门问题》的 30 秒样片分镜和验收标准。
- [x] 实现最难的一镜，验证中文字形、可读性和同帧一致性。
- [x] 本地导出四镜样片，核验关键帧、字幕、音画同步和局部重渲。

样片的源码、制作单和复现方式见[《三门问题》](monty-hall/README.md)。通用主题生产流程仍按设计文档推进。

## 设计文档

- [技术调研与架构设计](docs/technical-design.md)涵盖三个参考项目、SVG/Canvas 与 Remotion/HyperFrames 的比较、制作阶段和样片验收。
- [PDF 阅读版](docs/technical-design.pdf)是 2026-11-25 调研的归档。后续设计更新以 Markdown 为准。

首版计划采用 **Remotion + React/TypeScript + SVG/HTML**，以整数帧时间轴驱动画面、字幕和声音事件，使用 FFmpeg 混音和封装 MP4。

## 后续维护

1. 用 GitHub Issue 记录待办、验收条件和复查结果。影响制作流程或渲染的变更同步更新设计文档。
2. 每期保留出处表、论点、脚本、分镜、样式和时间轴。用稳定事实编号关联出处、文案和镜头，用稳定镜头编号记录抽帧和复查位置。
3. 顺序审核事实与脚本、分镜与关键静帧、30 秒样片。确认样片后再扩片。局部修改需要核对相邻接缝与完整导出。
4. 将源文件和验收记录纳入 Git。渲染文件、中间帧和依赖安装目录保存在本地。对外分发素材前确认字体、音乐与参考画面的许可。

## 许可证

仓库的原创代码和文档以及发布页的原创样片适用 [MIT 许可证](LICENSE)。第三方工具、字体和参考资料各自适用其原许可。运行渲染器时请查阅 [Remotion 授权条款](https://www.remotion.dev/docs/license/faq)。样片使用的 [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) 采用 SIL Open Font License。
