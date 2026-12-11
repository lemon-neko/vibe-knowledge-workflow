# Vibe 知识大赏视频制作工作流

本文记录最初的渲染方案技术调研。当前的项目结构与动效贡献流程见 [Motion 创作工坊架构](motion-architecture.md)。

> 技术调研与架构设计 · 初稿 2026-11-25

2026-12-08 更新了[知识视频制作体系](production-workflow.md)。本页保留渲染选型和时间模型，选题分类、栏目、导演单及样片审核的现行入口以制作体系为准。新登记作品先检查导演单、出处编号与分镜，再交共用渲染管线。30 秒以上的扩片需要同一期样片的审核记录。

## 01　技术决策

**首版采用 Remotion + React/TypeScript + SVG/HTML，FFmpeg 负责混音与最终封装。** Codex 从自然语言主题出发逐步提交事实表、脚本和分镜。每镜使用主题专属的画面组件，Remotion 用同一份总时间轴提供预览、抽帧和按帧区间渲染。项目目录和人工确认记录负责交接，首版可以全程在本地通过文件与命令行运行。 [Remotion 帧时钟](https://www.remotion.dev/docs/use-current-frame) · [预览与分镜序列](https://www.remotion.dev/docs/sequence) · [区间渲染](https://www.remotion.dev/docs/renderer/render-media#framerange)

| 层 | 首版选择 | 需要自己做的部分 |
| --- | --- | --- |
| 内容 | 自然语言交给 Codex，审核结果以文件存档 | 出处与论点关联、逐阶段确认、分镜中的讲解设计 |
| 画面 | SVG 解释关系、流程和数量，HTML 排中文与字幕 | 每镜的知识表达、风格控制和少量共用图形 |
| 时间与渲染 | Remotion 驱动全片和镜头局部帧 | 把确认过的分镜、字幕和声音映射到整数帧 |
| 音频与交付 | librosa 提取节拍候选，FFmpeg/ffprobe 混音、封装、核验 | 确认音乐锚点和素材授权，检查导出及分段接缝 |

选 Remotion 的主要依据是它已有明确的帧范围和离散抽帧接口，便于验证「只改这一镜」与整段预览的画面一致。SVG 与字幕 DOM 让图中元素具名，方便查文字边界和数据标签。首版优先把一条 30 秒的制作链跑通。 [指定帧输出](https://www.remotion.dev/docs/renderer/render-frames) · [SVG 渲染模型](https://www.w3.org/TR/SVG/render.html)

**选型假设**为个人或符合免费资格的小团队。Remotion 官方条款把程序化调用渲染 API 或 CLI 纳入自动化定义，符合免费资格的主体可做自动化。公司规模、共同运营项目的主体或交付模式变化时，应按选用版本复核适用条款。若计划直接把它作为较大团队的商用自动化工具，且 Remotion 授权成本不可接受，开工前优先用同一份 30 秒分镜验证 HyperFrames。 [Remotion 条款](https://www.remotion.dev/docs/terms) · [授权 FAQ](https://www.remotion.dev/docs/license/faq) · [HyperFrames Apache 2.0 许可证](https://github.com/heygen-com/hyperframes/blob/main/LICENSE)

本报告的依据是 GitHub 源码、提交及官方文档。研究时固定了三份仓库快照。帧一致性、中文排版和分段拼接的运行数据由样片阶段产生。

## 02　三份项目源码说明了什么

### HeyChengC/vibe-knowledge-film

这是 Agent 制作手册加一套 Canvas 渲染工具。先立题和列事实、找一个可演示的形象、写分镜，再选择夜曲或寓言。脚手架创建 HTML 与待填的 `film.js`，作者为每镜编写绘图逻辑。规则要求先做最难的一镜，再给出约 30 秒样片并确认后扩片。仓库展示两个约 33 秒的开头。 [制作手册](https://github.com/HeyChengC/vibe-knowledge-film/blob/62d51508aad00003dc6209afa80c4b5dc540de59/SKILL.md#L71-L168) · [项目脚手架](https://github.com/HeyChengC/vibe-knowledge-film/blob/62d51508aad00003dc6209afa80c4b5dc540de59/scripts/new_film.py)

`vk.js` 提供 `seek(t)` 并等待字体加载，Python Playwright 在 Chrome 中按时间截图，FFmpeg 编 H.264。工具有单帧、拼图、局部片段、并行分段和乱序重复截图检查。`events()` 输出音效事件，`audio.py` 合成音效、可叠 BGM，再独立混音。迁移价值最高的是样片评审方法和时间轴约定。 [Canvas 时间接口](https://github.com/HeyChengC/vibe-knowledge-film/blob/62d51508aad00003dc6209afa80c4b5dc540de59/engine/vk.js#L232-L275) · [渲染脚本](https://github.com/HeyChengC/vibe-knowledge-film/blob/62d51508aad00003dc6209afa80c4b5dc540de59/engine/render.py) · [混音脚本](https://github.com/HeyChengC/vibe-knowledge-film/blob/62d51508aad00003dc6209afa80c4b5dc540de59/engine/audio.py)

### zhaosenlin12-creator/vibe-know--skill

README 致谢原 `vibe-knowledge-film` Skill。本次快照中的 `engine/vk.js`、`render.py`、`audio.py` 与 HeyChengC 快照的对应 Git blob 均相同。主要差异在完整长片工程和制作经验，例如把同一仪表贯穿各章、用事件表同步声画、让上一镜道具接续下一镜，以及按叙事关系划出版式空间。布局笔记提及的 `check_layout.py` 在所审查的 HEAD 提交中已删除，不能按文档假设它可调用。 [致谢和实例](https://github.com/zhaosenlin12-creator/vibe-know--skill/blob/74cd27291a1e1c1725f5c58867313d69f044cd67/README.md) · [长片经验](https://github.com/zhaosenlin12-creator/vibe-know--skill/blob/74cd27291a1e1c1725f5c58867313d69f044cd67/references/craft.md) · [布局笔记](https://github.com/zhaosenlin12-creator/vibe-know--skill/blob/74cd27291a1e1c1725f5c58867313d69f044cd67/references/layout.md) · [HEAD 提交差异](https://github.com/zhaosenlin12-creator/vibe-know--skill/commit/74cd27291a1e1c1725f5c58867313d69f044cd67)

### worlds3/vibe-knowledge

单页 HTML 集中存放章节、字幕和场景函数。`render(t)` 负责画面，交互预览可以跟随 BGM，导出则按帧编号计算时间，把 Canvas 作为 `VideoFrame` 输入 WebCodecs。音频用 `AudioEncoder` 编码，`mp4-muxer` 在浏览器内存中封装。示例动态检查编解码支持，部分路径会从 AAC 回退到 Opus。可迁移 BGM 能量分段、卡点与切点前后抽帧的方法。浏览器编码能力、前台运行、外链字体和内存封装会增加无人值守导出验证的成本。 [制作手册](https://github.com/worlds3/vibe-knowledge/blob/0d0249f3713a10051a01709dbf7844c6b1d376f7/skill/vibe-knowledge/SKILL.md) · [BGM 分析页](https://github.com/worlds3/vibe-knowledge/blob/0d0249f3713a10051a01709dbf7844c6b1d376f7/skill/vibe-knowledge/assets/analyze.html) · [示例导出源码](https://github.com/worlds3/vibe-knowledge/blob/0d0249f3713a10051a01709dbf7844c6b1d376f7/noise-to-world/index.html#L1250-L1348)

两个同源项目的引擎和方法文档标注 MIT，README 单独说明了他人成片参考素材的权利归属。worlds3 的快照根目录未查到许可证，BGM 有单独的上游来源说明。设计建议借用方法并创作新的脚本、画面与音乐素材。 [HeyChengC 许可说明](https://github.com/HeyChengC/vibe-knowledge-film/blob/62d51508aad00003dc6209afa80c4b5dc540de59/README.md#%E8%AE%B8%E5%8F%AF) · [worlds3 快照文件树](https://github.com/worlds3/vibe-knowledge/tree/0d0249f3713a10051a01709dbf7844c6b1d376f7)

## 03　SVG、Canvas、Remotion 与 HyperFrames

SVG、Canvas 决定**怎样画一帧**。Remotion、HyperFrames 决定**怎样定位、预览并导出一帧**。两层可以组合。

| 方案 | 适用场景 | 在本工作流中的用法 |
| --- | --- | --- |
| SVG | 可命名和测量的图形元素。适合结构图、路径、因果箭头、进度和数量对比 | 默认绘制知识图解。中文段落和字幕交给 HTML 排版。高密度粒子需要实测 |
| Canvas 2D | 大量相似粒子、高频栅格绘制、噪声场和已有绘制例程 | 用于少数高密度镜头。每帧按相同参数清屏重画，对关键语义保留可测的 HTML 标注 |
| Remotion | 团队要复用 React 组件、按帧取样、局部渲染和 Studio 预览 | 首选。用 `Sequence` 隔离镜头局部时钟，用根时间轴渲染相邻镜头及其转场 |
| HyperFrames | HTML/GSAP 作品积累较多，重视 CLI 检查、快照、无 React 的创作和 Apache 2.0 授权 | 备选。用暂停的 GSAP 时间线或可 seek 适配器，按独立 composition 做局部交付验证 |

SVG 保留可访问的图形树，Canvas 给到的是像素表面。Canvas 可把绘制集中处理，但粒子数量和浏览器表现要通过样片测量。两个宿主都能使用 SVG/HTML，也都需要把自定义动画绑定到可定位的帧或时间。 [W3C SVG](https://www.w3.org/TR/SVG/) · [WHATWG Canvas](https://html.spec.whatwg.org/multipage/canvas.html) · [Remotion Sequence](https://www.remotion.dev/docs/sequence) · [HyperFrames 确定性约定](https://hyperframes.heygen.com/concepts/determinism)

HyperFrames 的 CLI 已提供 `snapshot` 指定时点、跨镜头审阅拼图、`inspect` 布局诊断，和按入口 composition 输出 MP4 或 PNG 序列。文档中的 `snapshot --range` 是抽帧区间，`render --resume` 是失败后的续渲能力。若改用它，需要单独验证「改内容后重渲一个区间」以及与根 composition 转场的接缝。上游曾有多 composition 快照和成片不同的缺陷，Issue 已关闭，样片宜同时检查从导出 MP4 反抽的边界帧。 [HyperFrames CLI](https://hyperframes.heygen.com/packages/cli) · [快照缺陷与修复记录](https://github.com/heygen-com/hyperframes/issues/1047)

**可长期保留的是事实、分镜、风格和帧时间表。** 把这些数据保存在渲染器组件之外。场景源码可以使用宿主的原生 API，换宿主时复用已确认的资料与时间表，并按新宿主改写场景组件。三个参考项目成熟的是知识可视化方法和生产节奏，采集、编码和预览交给成熟宿主即可。

## 04　制作流程与中间产物

在一份影片目录里处理一个主题。输入一句自然语言即可，首次整理成 `brief.md`，记录目标观众、核心问题、样片时长、画幅、字幕或口播选择与已知素材。默认以中文无旁白样片验证画面叙事，横屏 1920×1080、30 fps。口播由项目需求决定。

| 阶段 | 可检查产物 | 通过条件 |
| --- | --- | --- |
| 1. 查证资料 | `facts.md` | 每条事实有稳定 ID、URL、原文页码或章节、来源时间和访问日、证据摘要、适用条件及查证状态。关键争议追原始材料和独立核对，证据不足时改写或撤下 |
| 2. 提炼论点 | `angle.md` | 用一句话写清要回答的问题、观众的直觉、反差、成立机制与边界。核心论点关联事实 ID |
| 3. 写脚本 | `script.md` | 每段写明旁白或字幕、屏上讲什么、关联事实 ID。比喻及示意数字显式标出。先确认事实和脚本 |
| 4. 排分镜 | `storyboard.md` | 每镜有镜头 ID、目标、暂定时长、字幕、物件、状态如何变化、观众应读出的关系、转场和事实 ID。审核时确认核心机制能看懂 |
| 5. 定风格 | `style.md`、最难镜的静帧 | 记录版心、安全区、字体、颜色的含义和图例，先审关键静帧。用一款有授权的本地中文字体，关键文字与图形留出字幕区 |
| 6. 定声画时间 | `music.json`、`timeline.json` | 固定音频文件后分析 BPM、节拍、起音和能量段。人工确认揭晓或转场锚点，锁定整数帧。字幕保留阅读时间，有旁白时先锁旁白 |
| 7. 写动画 | 每镜的 TSX、组件预览、关键帧拼图 | 镜头可独立审阅。每个主要动作回答一个知识问题，并通过切点、字幕和乱序抽帧检查 |
| 8. 样片与出片 | `sample.mp4`、`review/`、同版次的核验记录 | 先交 30 秒样片、字幕预览和接缝检查。样片确认后再扩展内容、分段渲染、混音和导出最终 MP4 |

**确认记录绑定产物版本。** 第一次确认事实、论点和脚本，第二次确认分镜、关键静帧和声画计划，第三次确认 30 秒样片。后续修改触及前序产物时，只更新相关产物并重新确认受影响的部分。确认样片后可先铺下一段，每段沿用同一套核验。

音乐分析是离线步骤。把解码后的音频摘要、BPM、带置信说明的候选时间和人工确认的锚点存档。BPM 只描述速度，片段强拍和段落变化以实际听审为准。将确认时刻一次性取整为帧，保留原秒数和取整偏差。音乐或音效使用项目自有或已授权素材。无 BGM 时照样定义叙事锚点和音效时刻。 [librosa 节拍](https://librosa.org/doc/0.11.0/generated/librosa.beat.beat_track.html) · [librosa 起音](https://librosa.org/doc/0.11.0/generated/librosa.onset.onset_detect.html)

## 05　时间、渲染与质量控制

**一条总时间轴。** `timeline.json` 包含分辨率、帧率、总帧数，以及镜头、字幕、音效、音乐锚点和转场范围。它是确认后可执行的唯一时间表。镜头字段最少为 `id / startFrame / endFrame / component / claimIds`。字幕存文本、显示区间和对应镜头。镜头主区间连续覆盖 `[0, totalFrames)`，转场显式记录参与镜头和有效范围。检查 `start < end`、引用有效和字幕无意外重叠。Remotion 的区间端点都包含，所以内部 `[a, b)` 映射到 `frameRange: [a, b - 1]`。 [Remotion 区间规范](https://www.remotion.dev/docs/renderer/render-media#framerange)

**同一帧可独立重算。** 用 `globalFrame` 与 `localFrame = globalFrame - startFrame` 计算动作，必要时用显式 seed 或预生成的模拟数据。动画状态仅从帧、冻结的输入和素材得到。预览播放速度、前一帧状态、系统时钟和网络请求均不参与计算。固定依赖锁文件、Chromium、字体、素材版本与编码配置。关键帧拼图用 `renderFrames`，乱序检查用同一浏览器实例逐次调用 `renderStill`，按不同顺序取相同帧，在**同一环境**比较解码后的 PNG 像素。 [Remotion 帧时钟](https://www.remotion.dev/docs/use-current-frame) · [按帧采样](https://www.remotion.dev/docs/renderer/render-frames) · [单帧渲染](https://www.remotion.dev/docs/renderer/render-still)

**局部重渲与最终导出。** 从根 composition 按连续区间渲无声视频分段，让转场状态与全片预览一致。按镜头或章切分固定范围，分段清单记录区间、输入版本和输出文件。改一镜只重做涵盖它的区段和受影响的转场区段。换全片字体或改动时间导致后续镜头移位时，按依赖扩大重渲范围。每段临时写出并由 `ffprobe` 核对帧数、分辨率、帧率、编码及时间基后再替换旧版。FFmpeg 在参数兼容时拼接画面，混音按全片时间独立生成，最终封装 H.264 / yuv420p + AAC MP4。拼接兼容性或信息核验失败时，从相同的根时间轴重新渲染完整的已批准范围，再封装。 [Remotion renderMedia](https://www.remotion.dev/docs/renderer/render-media) · [FFmpeg concat](https://ffmpeg.org/ffmpeg-formats.html#concat) · [ffprobe](https://ffmpeg.org/ffprobe.html)

| 检查对象 | 自动产出与检查 | 审阅判断 |
| --- | --- | --- |
| 事实和字幕 | 查所有事实 ID，按脚本生成 SRT 和同时间轴的内嵌字幕，检查出界、重叠、缺字与异常高阅读速率 | 核对数字、单位、术语和示意标识，缩小画面检查中文是否读得完 |
| 布局与讲解 | 每镜抽开始、中间、揭晓、结束帧，切点抽前后各一帧。拼图标帧号、时间码和镜头 ID | 检查信息是否被遮挡，静音观看能否看出变化原因 |
| 动画及音画 | 对运动和转场抽连续帧，检查异常空白、意外停帧和同帧像素重复性。另从最终 MP4 抽取接缝帧 | 1× 检查可读性与节拍，0.5× 看跳变。听辨关键声画是否齐、结尾是否截断 |
| 文件与局部更新 | 核对输出帧数、时长、A/V 流和解码错误。演练替换一个区段，确认未修改的分段摘要一致 | 核对修改区间及相邻接缝，确认整条仍按原顺序播放 |

交付物为最终 MP4、可独立使用的 SRT 和对应的出处表。关键帧、拼图、渲染清单与核验结果随项目保留，供修改和复查。

## 06　30 秒样片设计与验收

**提议样片《三门问题，为什么换门更容易赢？》** 在车等可能藏于三个门后、主持人知情，且总会打开一扇未选的羊门并给出换门机会的规则下，固定初选左门，列举三个等可能的藏车位置。初选正确的一行换门输，初选错误的两行换门赢。这个结论针对「总换」策略的整体胜率。若要讨论主持人打开指定门后的条件概率，还需说明主持人的开门偏好。事实表可把规则、枚举推导和适用条件分别标作 F01、F02、F03。 [概率建模原文](https://pub.math.leidenuniv.nl/~gillrd/essential_MHP.html) · [MIT 条件概率教材](https://ocw.mit.edu/courses/6-042j-mathematics-for-computer-science-spring-2015/mit6_042js15_textbook.pdf)

| 帧区间（30 fps） | 镜头目标 | 让画面承担的解释 |
| --- | --- | --- |
| S01 · [0, 120) · 0–4 秒 | 提出直觉「只剩两扇门，各一半？」 | 同一组门先出现三扇，初选加描边，然后打开一扇空门。疑问保留到揭晓 |
| S02 · [120, 300) · 4–10 秒 | 交代 F01 的主持人规则 | 用同一组门同时标记初选和主持人可打开的门，演示只开未选羊门 |
| S03 · [300, 660) · 10–22 秒 | 展开 F02 的三个等可能世界 | 画面展开成三行，车分别在左、中、右。逐行执行主持人的规则与换门，保留「赢」「输」文字 |
| S04 · [660, 900) · 22–30 秒 | 揭晓，并收束 F03 的适用条件 | 把两张「赢」卡归组，显示「总换赢 2/3，始终留赢 1/3」。保留小字「主持人总开未选羊门并允许换」 |

先做 S03 的静帧和动效。画面用深蓝底、浅色标签和本地 Noto Sans SC 字体，琥珀标初选，青色标换门路径，输赢用文字与符号共同编码。三行保留相同的门位和间距，让观众可以逐行比较。第 660 帧是暂定的声音揭晓锚点，音乐定稿后核对强拍并记录最终帧位。

样片验收要求 30 秒、900 个视频帧，覆盖第 0–899 帧。为每镜产出标时间码的关键帧拼图，另检查 119/120、299/300、659/660 三组边界。从成片反抽关键帧核对字幕和关键信息，跑一次 S03 局部替换，检查与 S02、S04 的接缝和独立混音。讲解验收用一个问题：「哪两种情况换门会赢，为什么？」观看者能从三行画面直接指出，样片才达到解释目标。

首版实施顺序是先确认事实和 S03 的讲解设计，再固定渲染环境做单镜帧一致性和中文字幕验证，最后交完整样片。样片确认是扩片和最终导出的前提。当前实现及验收入口见[项目首页](../README.md#视频工作流)。

### 核验版本

| 对象 | 证据与时间 |
| --- | --- |
| zhaosenlin12-creator | 一手源码，HEAD 2026-10-11。[74cd272](https://github.com/zhaosenlin12-creator/vibe-know--skill/commit/74cd27291a1e1c1725f5c58867313d69f044cd67) |
| worlds3 | 一手源码，初始提交 2026-10-15。[0d0249f](https://github.com/worlds3/vibe-knowledge/commit/0d0249f3713a10051a01709dbf7844c6b1d376f7) |
| HeyChengC | 一手源码，HEAD 2026-10-13。[62d5150](https://github.com/HeyChengC/vibe-knowledge-film/commit/62d51508aad00003dc6209afa80c4b5dc540de59) |

源码与官方文档访问于 2026-11-25。报告采用横纵分析法，顺着实现的演变理解分支差异，再按本工作流的验收条件比较方案。
