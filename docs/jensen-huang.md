# 黄仁勋 · 从洗碗到 AI 计算

30 秒竖屏人物志，覆盖 1963 至 2026 年的 17 个节点。主线从黄仁勋早年打工与求学，走到创办 NVIDIA、早期业务受挫，再到 GPU 进入深度学习。画中 K 线是用来强调叙事起伏的创作指数，标注「非股价」。

[导演单](../production/jensen-huang.json)把这一期收进「解构智能」栏目，记录技术转向的讲解目标、镜头动作和样片理解题。

## 行情版式

参考 Solunastra 的李世民 K 线。原片约 00:04 用大字提问，约 00:52 把事件贴到当前蜡烛线上，约 01:25 仍能同时看到年份、指数、阶段及最近纪事。黄仁勋版采用原创的深蓝画面与香槟金阶段条，顶部排列年份和叙事指数，中部跟拍局部走势，底部最多回看两个仍在视窗内的事件。金线取当前及前两个节点的收盘平均值。[Solunastra 原片](https://www.douyin.com/video/7699037304321828345)

新人物可以在时间轴上设置 `presentation: "market"` 启用此版式，用每镜的 `shortLabel` 填写阶段条上的短标题。运镜、动画和配乐继续由整数帧驱动。

## 分镜与卡点

| 时间 | 内容与画面 |
| --- | --- |
| 00:00–00:04.200 | 大字提问开场，再切入儿时赴美和在 Denny’s 洗碗的记录。开场字幕交代出生。 |
| 00:04.200–00:10.567 | 电气工程、在职求学、三人创办 NVIDIA、发布首款芯片。10.07 秒收紧到创业初期。 |
| 00:10.567–00:16.967 | 世嘉项目转折下探到 48，11.07 秒定格。随后跟拍 RIVA 128、GeForce 256 和 CUDA。 |
| 00:16.967–00:21.200 | 配乐重拍启动 AlexNet 段，镜头上追并拉开视窗，17.50 秒锁定 184。随后进入 DGX-1。 |
| 00:21.200–00:30.000 | GeForce RTX、H100、Blackwell，最后交代 2026 年 11 月复任。 |

## 事实出处

[样片时间轴](../monty-hall/src/life-stock/jensen-huang.json)的 `factId` 对应下表。童年赴美的具体年龄在校方材料中有差异，样片写作「童年」。世嘉项目的转折标作「创业初期」，横轴用约 1996 年作为示意位置。复任在 SEC 文件记为 11 月 22 日生效，新闻稿发布于 11 月 23 日，因此片中使用月份。

| 编号 | 画面事实 | 出处 |
| --- | --- | --- |
| H01 | 1963 年出生于台湾。 | [加州理工学院毕业典礼手册，第 7 页](https://commencement.caltech.edu/documents/28425/2024_COMMENCEMENT_PROGRAM_FINAL.pdf#page=7) |
| H02 | 年幼时与哥哥赴美，曾在肯塔基上寄宿学校。 | [斯坦福工程学院采访](https://engineering.stanford.edu/news/jen-hsun-huang-nvidia-co-founder-invests-next-generation-stanford-engineers) · [俄勒冈州立大学院友档案](https://engineering.oregonstate.edu/alumni-partners/oregon-stater-awards/searchable-awards-database/jen-hsun-huang-engineering-hall) |
| H03 | 15 岁到 Denny’s 打工，做过洗碗工。 | [NVIDIA 对谈报道](https://blogs.nvidia.com/blog/nvidia-dennys-trillion/) |
| H04 | 1984 年从俄勒冈州立大学电气工程专业毕业。 | [俄勒冈州立大学院友档案](https://engineering.oregonstate.edu/alumni-partners/oregon-stater-awards/searchable-awards-database/jen-hsun-huang-engineering-hall) |
| H05 | 在芯片行业任职期间完成斯坦福电气工程硕士，1992 年获学位。 | [斯坦福工程学院采访](https://engineering.stanford.edu/news/jen-hsun-huang-nvidia-co-founder-invests-next-generation-stanford-engineers) |
| H06 | 黄仁勋、Chris Malachowsky、Curtis Priem 在 Denny’s 讨论 PC 3D 图形芯片，1993 年共同创办 NVIDIA。 | [NVIDIA 对谈报道](https://blogs.nvidia.com/blog/nvidia-dennys-trillion/) · [NVIDIA 大事记](https://www.nvidia.com/en-us/about-nvidia/corporate-timeline/) |
| H07 | 1995 年推出首款产品 NV1，支持二维、三维图形和音频。 | [NVIDIA 1995 年大事记](https://www.nvidia.com/content/timeline/time_95.html) |
| H08 | NVIDIA 决定退出早期世嘉项目，一度濒临破产，世嘉方面给予支持。 | [黄仁勋台大演讲的 NVIDIA 报道](https://blogs.nvidia.com/blog/huang-ntu-commencement/) · [计算机历史博物馆口述史](https://www.youtube.com/watch?v=QEg6b58d7KU) |
| H09 | 1997 年推出支持 Direct3D 的 RIVA 128，公司渡过早期危机。 | [NVIDIA 1997 年大事记](https://www.nvidia.com/content/timeline/time_97.html) · [黄仁勋台大演讲的 NVIDIA 报道](https://blogs.nvidia.com/blog/huang-ntu-commencement/) |
| H10 | 1999 年推出 GeForce 256，硬件支持更多图形运算。 | [NVIDIA 1999 年大事记](https://www.nvidia.com/content/timeline/time_99.html) · [GeForce 256 技术回顾](https://blogs.nvidia.com/blog/first-gpu-gaming-ai/) |
| H11 | 2006 年推出 CUDA，使开发者能用 GPU 做通用并行计算。 | [CUDA 编程指南](https://docs.nvidia.com/cuda/archive/12.9.0/cuda-c-programming-guide/index.html) |
| H12 | 2012 年 AlexNet 由 Alex Krizhevsky、Ilya Sutskever、Geoffrey Hinton 发表，团队用两块 GTX 580 训练网络。 | [论文原文，第 2 页](https://papers.nips.cc/paper_files/paper/2012/file/c399862d3b9d6b76c8436e924a68c45b-Paper.pdf#page=2) |
| H13 | 黄仁勋于 2016 年将首台 DGX-1 交给 OpenAI。 | [黄仁勋 2024 年 GTC 演讲，08:13–08:35](https://www.nvidia.com/en-us/on-demand/session/gtc24-s62542/) |
| H14 | 2018 年发布 GeForce RTX，向游戏开发者提供实时光线追踪能力。 | [NVIDIA 发布公告](https://nvidianews.nvidia.com/news/10-years-in-the-making-nvidia-brings-real-time-ray-tracing-to-gamers-with-geforce-rtx) |
| H15 | 2022 年公布 Hopper 架构和 H100 GPU。 | [NVIDIA 发布公告](https://nvidianews.nvidia.com/news/nvidia-announces-hopper-architecture-the-next-generation-of-accelerated-computing) |
| H16 | 2024 年公布 Blackwell 计算平台，面向生成式 AI 等工作负载。 | [NVIDIA 发布公告](https://nvidianews.nvidia.com/news/nvidia-blackwell-platform-arrives-to-power-a-new-era-of-computing/) |
| H17 | 2026 年 11 月辞任 NVIDIA CEO，随后由董事会恢复职务。 | [辞任公告，SEC 存档](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000082/nvidiaannouncesceotransiti.htm) · [复任 8-K](https://www.sec.gov/Archives/edgar/data/1045810/000104581026000090/nvda-20261122.htm) |

## 本地复现

```sh
cd monty-hall
npm run review -- --film jensen-huang
npm run render -- --film jensen-huang
```

成片、独立字幕、成片解码关键帧与核验记录保存在 `monty-hall/renders/jensen-huang/`。音乐文件的准备方式见[项目复现说明](../monty-hall/README.md#本地复现)。
