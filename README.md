# 推理图谱

围绕 vLLM 与昇腾的推理学习网站，部署到 https://yfeng-dev.github.io/ 。

- `/mechanisms/`：推理机制目录，并列组织基础流程、调度详解与异步调度。
- `/prompt/`：基础流程，包含服务冷启动与一次请求的执行，保留原 URL 与章节锚点。
- `/mechanisms/scheduling/`：调度详解，包含队列、资源约束、KV 水位线、三轮演算、抢占与公共 Scheduler 的本地 recompute。
- `/mechanisms/async-scheduling/`：异步调度，包含时间线、输出占位、与 MTP 配合时的草稿占位及拒绝回退、昇腾 MRV2 执行路径。
- `/features/`：特性目录。
- `/features/pd/`：PD 分离、MooncakeConnectorV2、调度与执行器差异，以及 D 侧 RecomputeScheduler 的 KV 卸载与回 P 重算。
- `/features/afd/`：AFD 基础，Attention / FFN 职责、层级往返与三个仓库的配合。
- `/features/mtp/`：MTP 多 Token 预测，包含 DeepSeek 风格结构、训练与推理区别、草稿验证交互、拒绝回退与性能条件。页面为静态 HTML，样式和演示位于 `assets/mtp.css`、`assets/mtp.js`，源码节选沿用本站两仓固定提交。
- KV Cache 池化目前为待补充专题。

纯静态 HTML / CSS / JavaScript，无构建依赖。GitHub Pages 从 `main` 根目录发布。

本地预览：`python -m http.server 8765 --bind 127.0.0.1`。

## 内容维护

共享样式与渲染器位于 `assets/`。基础内容位于 `boot-core.js`、`boot-npu.js`、`npu-step.js`；PD 内容位于 `pd-boot.js`。AFD 基础页为 `features/afd/index.html`，源码节选在 `afd-content.js`，交互在 `afd-guide.js`，局部样式在 `afd.css`。源码片段分别放在 `basic-sources.js`、`pd-sources.js`。每个代码位置都对应下方固定提交的源文件和行号。

## 源码来源

本站教学代码节选自 Apache-2.0 许可的上游项目，版权归各项目贡献者所有：

- [vLLM](https://github.com/vllm-project/vllm/tree/5ddf53fb5287fe15b5d7e70732dfd92f81636e97)，提交 `5ddf53fb5287fe15b5d7e70732dfd92f81636e97`。
- [vLLM Ascend](https://github.com/vllm-project/vllm-ascend/tree/94f44dbb923a64313a40710ef523dd1a234ba4cc)，提交 `94f44dbb923a64313a40710ef523dd1a234ba4cc`。

页面中的源码链接固定在对应提交，不随上游主分支移动。

## 阅读组织

基础流程按冷启动、请求执行顺序阅读；每节提供前后导航。特性专题遵循 [专题编写约定](TOPIC_TEMPLATE.md)。页面顶部展示固定源码版本与示例范围。请直接维护本仓库静态文件，不重新运行最初的一次性迁移脚本。

AFD 基础页源码节选自 [AFD Plugin](https://github.com/vllm-project/afd-plugin/tree/87262baa6760fe70a71761e394a4373207dab913)，提交 `87262baa6760fe70a71761e394a4373207dab913`，Apache-2.0，版权归 AFD plugin 项目贡献者所有。该页采用独立源码基线，示例依赖版本见页首说明。

推理机制两篇深入内容采用静态 HTML 源码节选；样式与三轮演示位于 `assets/mechanisms.css`、`assets/mechanisms.js`。节选基线沿用上述两仓固定提交。更新内容时同步核对源码行号和轮次演算。

内容分工：基础流程的调度章节保留 SchedulerOutput 示例与 Executor / Worker 下发链路；队列顺序、预算裁剪、前缀复用、分块接纳、跳过与退出、抢占及多轮案例统一维护在调度详解。异步占位与在途结果归入异步调度。跨篇通过章节链接衔接，避免重复展开相同规则。
