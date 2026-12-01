# 推理图谱

围绕 vLLM 与昇腾的推理学习网站，部署到 https://yfeng-dev.github.io/ 。

- `/prompt/`：基础流程，包含服务冷启动与一次请求的执行。
- `/features/`：特性目录。
- `/features/pd/`：PD 分离、MooncakeConnectorV2、调度与执行器差异。
- 池化、AFD 分离目前仅为目录中的待补充专题。

纯静态 HTML / CSS / JavaScript，无构建依赖。GitHub Pages 从 `main` 根目录发布。

本地预览：`python -m http.server 8765 --bind 127.0.0.1`。

## 内容维护

共享样式与渲染器位于 `assets/`。基础内容位于 `boot-core.js`、`boot-npu.js`、`npu-step.js`；PD 内容位于 `pd-boot.js`。源码片段分别放在 `basic-sources.js`、`pd-sources.js`。每个代码位置都对应下方固定提交的源文件和行号。

## 源码来源

本站教学代码节选自 Apache-2.0 许可的上游项目，版权归各项目贡献者所有：

- [vLLM](https://github.com/vllm-project/vllm/tree/5ddf53fb5287fe15b5d7e70732dfd92f81636e97)，提交 `5ddf53fb5287fe15b5d7e70732dfd92f81636e97`。
- [vLLM Ascend](https://github.com/vllm-project/vllm-ascend/tree/94f44dbb923a64313a40710ef523dd1a234ba4cc)，提交 `94f44dbb923a64313a40710ef523dd1a234ba4cc`。

页面中的源码链接固定在对应提交，不随上游主分支移动。

## 阅读组织

基础流程按冷启动、请求执行顺序阅读；每节提供前后导航。特性专题遵循 [专题编写约定](TOPIC_TEMPLATE.md)。页面顶部展示固定源码版本与示例范围。请直接维护本仓库静态文件，不重新运行最初的一次性迁移脚本。
