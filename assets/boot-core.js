const bootCore = [
  {
    "title": "进入服务入口",
    "owner": "主机 CPU · CLI / API 进程",
    "points": [
      {
        "ref": 1,
        "start": 42,
        "end": 43,
        "text": "终端里的 vllm 命令从 CLI 的 main 函数进入。"
      },
      {
        "ref": 0,
        "start": 153,
        "end": 156,
        "text": "本例只有一个 API 进程接收 HTTP 请求。serve 在当前进程启动事件循环，后面的 EngineCore 负责模型调度。"
      },
      {
        "ref": 3,
        "start": 175,
        "end": 176,
        "text": "先绑定监听地址，再用这个 socket 初始化服务。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/entrypoints/cli/serve.py",
        "start": 147,
        "end": 156,
        "label": "单 API 分支直接进入 run_server"
      },
      {
        "repo": 0,
        "file": "pyproject.toml",
        "start": 42,
        "end": 44,
        "label": "安装时声明 vllm 命令入口"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/cli/main.py",
        "start": 106,
        "end": 117,
        "label": "CLI 解析、校验与分发"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/launchers/api_server/entry.py",
        "start": 173,
        "end": 176,
        "label": "绑定端口并继续构造服务"
      }
    ]
  },
  {
    "title": "从昇腾插件入口追到 NPUWorker 实例",
    "owner": "API 进程选择平台 → EngineCore 进程创建 Worker（单卡 uni）",
    "points": [
      {
        "ref": 1,
        "start": 506,
        "end": 509,
        "text": "安装 vllm-ascend 后，vLLM 可通过 Python 入口发现昇腾平台和 KV 连接器。"
      },
      {
        "ref": 6,
        "start": 250,
        "end": 250,
        "text": "首次读取 current_platform 时，vLLM 查询已安装包的 vllm.platform_plugins 入口组。"
      },
      {
        "ref": 7,
        "start": 77,
        "end": 77,
        "text": "vLLM 调用 ascend 入口。插件的 register() 返回 NPUPlatform 的字符串路径。"
      },
      {
        "ref": 8,
        "start": 315,
        "end": 321,
        "text": "vLLM 的模块 __getattr__ 在第 318 行解析类路径，末尾的 () 创建平台实例。第 321 行把缓存的对象作为 current_platform 返回。"
      },
      {
        "ref": 3,
        "start": 2272,
        "end": 2274,
        "text": "vLLM 从当前平台读取设备类型，写入引擎配置。"
      },
      {
        "ref": 4,
        "start": 2179,
        "end": 2179,
        "text": "vLLM 把正在构造的配置交给 current_platform，此处调用的是 NPUPlatform.check_and_update_config。"
      },
      {
        "ref": 9,
        "start": 418,
        "end": 418,
        "text": "昇腾插件用 _DEFAULT_WORKER_CLS 保存 NPUWorker 的完整类路径。"
      },
      {
        "ref": 10,
        "start": 431,
        "end": 431,
        "text": "A2 的硬件配置把这个常量用作 default_worker_cls。"
      },
      {
        "ref": 5,
        "start": 1735,
        "end": 1744,
        "text": "A2 默认配置下，worker_cls 从 \"auto\" 变为 \"vllm_ascend.worker.worker.NPUWorker\"。这个字段告诉稍后启动的执行器要创建哪个类。"
      },
      {
        "ref": 11,
        "start": 166,
        "end": 166,
        "heading": "稍后，在 EngineCore 进程里创建对象",
        "text": "API 前端启动 Core 后，Core 把含有 worker_cls 的 vllm_config 交给执行器。"
      },
      {
        "ref": 12,
        "start": 68,
        "end": 68,
        "text": "本例的单卡执行器调用包装器的 init_worker。包装器在这里开始消费启动配置。"
      },
      {
        "ref": 13,
        "start": 327,
        "end": 331,
        "text": "WorkerWrapperBase.init_worker 读出 parallel_config.worker_cls，把类路径交给 resolve_obj_by_qualname。"
      },
      {
        "ref": 14,
        "start": 121,
        "end": 123,
        "text": "解析函数从最后一个点拆开路径，导入 vllm_ascend.worker.worker 模块，再用 getattr 取出模块里的 NPUWorker 类。"
      },
      {
        "ref": 15,
        "start": 380,
        "end": 382,
        "text": "回到 init_worker，第 382 行调用 NPUWorker 的构造函数，把实例保存在 self.worker。后续初始化设备和执行模型都通过这个对象进入昇腾实现。"
      },
      {
        "ref": 16,
        "start": 397,
        "end": 401,
        "text": "对象建好后，执行器调用包装器的 init_device。这里的 self.worker.init_device() 已经在调用刚创建的昇腾 Worker。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/engine/arg_utils.py",
        "start": 2919,
        "end": 2927,
        "label": "将模型与执行参数汇入 VllmConfig"
      },
      {
        "repo": 1,
        "file": "setup.py",
        "start": 506,
        "end": 513,
        "label": "昇腾插件的两个入口组"
      },
      {
        "repo": 0,
        "file": "vllm/engine/arg_utils.py",
        "start": 3290,
        "end": 3295,
        "label": "CLI 构造阶段加载通用插件"
      },
      {
        "repo": 0,
        "file": "vllm/engine/arg_utils.py",
        "start": 2269,
        "end": 2276,
        "label": "从平台生成设备配置"
      },
      {
        "repo": 0,
        "file": "vllm/config/vllm.py",
        "start": 2177,
        "end": 2181,
        "label": "通用配置回调平台"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/platform.py",
        "start": 1735,
        "end": 1744,
        "label": "按硬件选择 Worker 类"
      },
      {
        "repo": 0,
        "file": "vllm/platforms/__init__.py",
        "start": 250,
        "end": 250,
        "label": "首次读取 current_platform 时，vLLM 查询已安装包的 vllm.platform_plugins 入口组"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/__init__.py",
        "start": 77,
        "end": 77,
        "label": "vLLM 调用 ascend 入口"
      },
      {
        "repo": 0,
        "file": "vllm/platforms/__init__.py",
        "start": 315,
        "end": 321,
        "label": "vLLM 的模块 __getattr__ 在第 318 行解析类路径，末尾的 () 创建平台实例"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/device/hardware_profile.py",
        "start": 418,
        "end": 418,
        "label": "昇腾插件用 _DEFAULT_WORKER_CLS 保存 NPUWorker 的完整类路径"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/device/hardware_profile.py",
        "start": 431,
        "end": 431,
        "label": "A2 的硬件配置把这个常量用作 default_worker_cls"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 166,
        "end": 166,
        "label": "沿着 worker_cls 往下追，要跨到 EngineCore 进程：API 前端启动 Core 后，Core 把含有这个字段的 vllm_config 交给执行器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/uniproc_executor.py",
        "start": 68,
        "end": 68,
        "label": "本例的单卡执行器调用包装器的 init_worker"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/worker_base.py",
        "start": 327,
        "end": 331,
        "label": "WorkerWrapperBase.init_worker 读出 parallel_config.worker_cls，把类路径交给 resolve_obj_by_qualname"
      },
      {
        "repo": 0,
        "file": "vllm/utils/import_utils.py",
        "start": 121,
        "end": 123,
        "label": "解析函数从最后一个点拆开路径，导入 vllm_ascend.worker.worker 模块，再用 getattr 取出模块里的 NPUWorker 类"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/worker_base.py",
        "start": 380,
        "end": 382,
        "label": "回到 init_worker，第 382 行调用 NPUWorker 的构造函数，把实例保存在 self.worker"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/worker_base.py",
        "start": 397,
        "end": 401,
        "label": "对象建好后，执行器调用包装器的 init_device"
      }
    ],
    "context": "这一节沿 worker_cls 追到 NPUWorker 实例，提前展开 Core 启动后的对象创建。第 4、5 节再按启动顺序说明进程和执行器怎样就绪。"
  },
  {
    "title": "API Server 创建 AsyncLLM",
    "owner": "API Server 进程 · HTTP 接口、AsyncLLM 与引擎客户端",
    "points": [],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/engine/async_llm.py",
        "start": 170,
        "end": 174,
        "label": "在前端创建渲染器与输入处理器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/async_llm.py",
        "start": 182,
        "end": 189,
        "label": "构造输出处理器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/async_llm.py",
        "start": 191,
        "end": 204,
        "label": "创建异步引擎客户端"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/launchers/api_server/entry.py",
        "start": 132,
        "end": 143,
        "label": "引擎就绪后开放 HTTP 服务"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/launchers/api_server/entry.py",
        "start": 94,
        "end": 96,
        "label": "API Server 创建 AsyncLLM"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/openai/chat_completion/api_router.py",
        "start": 59,
        "end": 63,
        "label": "FastAPI 把请求体解析成 ChatCompletionRequest，路由从应用状态取出聊天处理器。"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/openai/chat_completion/api_router.py",
        "start": 67,
        "end": 67,
        "label": "路由调用聊天处理器，传入解析后的请求。"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/openai/chat_completion/api_router.py",
        "start": 82,
        "end": 85,
        "label": "流式模式下，HTTP 层用 StreamingResponse 向客户端发送事件流。"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/openai/chat_completion/serving.py",
        "start": 288,
        "end": 288,
        "label": "聊天服务将模板渲染和编码交给 OnlineRenderer。"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/openai/chat_completion/serving.py",
        "start": 411,
        "end": 415,
        "label": "在本例中，OpenAIServingChat.engine_client 指向 AsyncLLM。服务调用 generate，传入模型输入、采样参数和请求 ID。"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/openai/chat_completion/serving.py",
        "start": 430,
        "end": 434,
        "label": "流式模式下，聊天服务读取结果生成器，将模型输出转成 OpenAI 聊天响应块。"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/async_llm.py",
        "start": 595,
        "end": 600,
        "label": "登记请求和输出队列后，AsyncLLM 通过 self.engine_core 提交任务。这个属性指向 API 进程内的异步通信客户端。"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/async_llm.py",
        "start": 896,
        "end": 896,
        "label": "后台任务等待引擎客户端返回一批输出，再交给输出处理器按请求分发。"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/async_llm.py",
        "start": 811,
        "end": 818,
        "label": "每个 generate() 等自己的队列，拿到结果就 yield 给聊天服务。"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core_client.py",
        "start": 1374,
        "end": 1377,
        "label": "单实例路径把请求标记为 ADD，经本机 IPC 提交，并确保接收输出的任务已启动。"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/launchers/api_server/app_state.py",
        "start": 90,
        "end": 93,
        "label": "API Server 创建 OnlineRenderer 时传入 engine_client.renderer，因此聊天服务复用 AsyncLLM 的模型渲染器和 tokenizer。"
      },
      {
        "repo": 0,
        "file": "vllm/renderers/base.py",
        "start": 1450,
        "end": 1453,
        "label": "对每段对话应用模型的聊天模板。角色、消息内容和生成提示一起决定模型看到的输入。"
      },
      {
        "repo": 0,
        "file": "vllm/renderers/base.py",
        "start": 1461,
        "end": 1461,
        "label": "对模板生成的 prompt 调用 tokenize_prompts_async。"
      },
      {
        "repo": 0,
        "file": "vllm/renderers/base.py",
        "start": 792,
        "end": 793,
        "label": "如果模板已经给出 prompt_token_ids，渲染器复用已有 ID；收到文本 prompt 时才进入编码分支。"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/output_processor.py",
        "start": 851,
        "end": 855,
        "label": "每条请求的 detokenizer 用新生成的 token ID 更新文本并检查停止条件。"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core_client.py",
        "start": 1310,
        "end": 1314,
        "label": "异步客户端从接收队列取得 Core 输出，将它返回给等待中的 AsyncLLM。"
      }
    ],
    "apiSetup": [
      {
        "ref": 4,
        "start": 94,
        "end": 96,
        "text": "API Server 启动时，根据模型配置创建 AsyncLLM 对象。"
      },
      {
        "ref": 0,
        "start": 170,
        "end": 173,
        "text": "AsyncLLM 创建模型的 renderer，并将它传给 InputProcessor。renderer 持有该模型的 tokenizer。"
      },
      {
        "ref": 15,
        "start": 90,
        "end": 93,
        "text": "OnlineRenderer 接入同一个 renderer，供聊天请求使用。"
      },
      {
        "ref": 1,
        "start": 183,
        "end": 186,
        "text": "OutputProcessor 保存 renderer.tokenizer 的引用，供后续生成结果的增量解码使用。"
      },
      {
        "ref": 2,
        "start": 196,
        "end": 200,
        "text": "API Server 进程里的 AsyncLLM 创建异步引擎客户端，用它向 EngineCore 递交请求。",
        "heading": "启动时：建立引擎客户端"
      }
    ],
    "inputLayers": [
      {
        "name": "接收 HTTP 请求",
        "impl": "FastAPI",
        "role": "解析请求体，交给聊天服务。",
        "points": [
          {
            "ref": 5,
            "start": 59,
            "end": 63,
            "text": "FastAPI 把请求体解析成 ChatCompletionRequest，路由从应用状态取出聊天处理器。"
          },
          {
            "ref": 6,
            "start": 67,
            "end": 67,
            "text": "路由调用聊天处理器，传入解析后的请求。"
          }
        ],
        "edge": "handler.create_chat_completion(…)"
      },
      {
        "name": "模板与输入分词",
        "impl": "OpenAIServingChat / OnlineRenderer",
        "role": "messages → 聊天模板 → prompt_token_ids",
        "points": [
          {
            "ref": 16,
            "start": 1450,
            "end": 1453,
            "text": "OpenAIServingChat 调用 OnlineRenderer 处理 messages。渲染器把用户角色、正文和生成提示按模型的聊天模板排好。",
            "heading": "请求到达后 · 应用聊天模板"
          },
          {
            "ref": 17,
            "start": 1461,
            "end": 1461,
            "text": "在这里调用 tokenize_prompts_async，把模板生成的文本编码成 prompt_token_ids。模板已返回 ID 时，直接沿用已有 ID。",
            "heading": "输入分词 · 文本变成 token ID"
          },
          {
            "ref": 9,
            "start": 411,
            "end": 415,
            "text": "self.engine_client 在本例中是 AsyncLLM。generate 收到带有 prompt_token_ids 的 engine_input、采样参数和请求 ID。",
            "heading": "交给 AsyncLLM"
          }
        ],
        "edge": "engine_client.generate(engine_input, …)"
      },
      {
        "name": "登记并提交",
        "impl": "AsyncLLM",
        "role": "建立该请求的输出队列，将任务交给引擎客户端。",
        "points": [
          {
            "ref": 11,
            "start": 595,
            "end": 600,
            "text": "AsyncLLM 登记请求及其输出队列，再通过 self.engine_core 提交任务。self.engine_core 指向本进程里的引擎通信客户端。",
            "heading": "接到 generate 调用后 · 登记并提交任务"
          }
        ],
        "edge": "engine_core.add_request_async(…)"
      },
      {
        "name": "发送引擎请求",
        "impl": "EngineCoreClient",
        "role": "将 EngineCoreRequest 发往 Core。",
        "points": [
          {
            "ref": 14,
            "start": 1374,
            "end": 1377,
            "text": "单实例路径把请求标记为 ADD，经本机 IPC 提交，并确保接收输出的任务已启动。",
            "heading": "运行时：跨进程发送请求"
          }
        ],
        "edge": null
      }
    ],
    "outputLayers": [
      {
        "name": "接收引擎结果",
        "impl": "EngineCoreClient",
        "role": "从进程间通道接回 EngineCoreOutputs。",
        "points": [
          {
            "ref": 20,
            "start": 1310,
            "end": 1314,
            "text": "异步客户端从接收队列取得 Core 输出，将它返回给等待中的 AsyncLLM。"
          }
        ],
        "edge": "engine_core.get_output_async()"
      },
      {
        "name": "解码与按请求返回",
        "impl": "AsyncLLM / OutputProcessor",
        "role": "新 token ID → 文本 → 该请求的 RequestOutput",
        "points": [
          {
            "ref": 12,
            "start": 896,
            "end": 896,
            "text": "后台任务从引擎客户端接回一批结果，交给 OutputProcessor 处理。",
            "heading": "等待 EngineCore 的输出"
          },
          {
            "ref": 19,
            "start": 851,
            "end": 855,
            "text": "OutputProcessor 调用该请求的 detokenizer，用模型新生成的 token ID 更新文本并检查停止条件。这一步在生成结果回来时执行。",
            "heading": "输出解码 · 新 token ID 变成文本"
          },
          {
            "ref": 13,
            "start": 811,
            "end": 818,
            "text": "每个 generate 等自己的结果队列，取得 RequestOutput 后 yield 给聊天服务。await 等待期间，API 进程可以处理其他请求。",
            "heading": "按请求返回 RequestOutput"
          }
        ],
        "edge": "generate() 逐段 yield RequestOutput"
      },
      {
        "name": "包装聊天响应",
        "impl": "OpenAIServingChat",
        "role": "把文本等结果组织为 OpenAI 聊天响应块。",
        "points": [
          {
            "ref": 10,
            "start": 430,
            "end": 434,
            "text": "聊天服务读取 AsyncLLM 返回的 RequestOutput，将其中的文本等结果组织成 OpenAI 聊天响应块，交给 HTTP 路由发送。",
            "heading": "收到 RequestOutput 后 · 包装聊天响应"
          }
        ],
        "edge": "聊天响应生成器"
      },
      {
        "name": "发送 HTTP 响应",
        "impl": "FastAPI",
        "role": "把响应块写入客户端的 SSE 连接。",
        "points": [
          {
            "ref": 7,
            "start": 82,
            "end": 85,
            "text": "流式模式下，HTTP 层用 StreamingResponse 向客户端发送事件流。"
          }
        ],
        "edge": null
      }
    ],
    "context": "先展开顶部的启动说明，了解对象如何创建。左右两图展示服务就绪后同一条请求的输入与输出，左侧向下读，右侧向上读。"
  },
  {
    "title": "API Server 怎样拉起 EngineCore",
    "owner": "单机单 API 实例 · API Server 进程 ↔ EngineCore 子进程",
    "points": [
      {
        "ref": 5,
        "start": 731,
        "end": 735,
        "text": "API Server 初始化 AsyncLLM 的引擎客户端时，客户端进入 launch_core_engines，准备启动本机 Core。",
        "heading": "谁发起启动？"
      },
      {
        "ref": 6,
        "start": 1382,
        "end": 1389,
        "text": "launch_core_engines 创建进程管理器，传入 vLLM 配置、执行器类型和握手地址。"
      },
      {
        "ref": 0,
        "start": 303,
        "end": 306,
        "text": "管理器先构造 Python Process 对象，指定子进程入口 EngineCoreProc.run_engine_core。"
      },
      {
        "ref": 7,
        "start": 352,
        "end": 352,
        "text": "第 352 行 proc.start() 才真正启动子进程。此后 API Server 和 EngineCore 各自在自己的进程里执行。"
      },
      {
        "ref": 1,
        "start": 1619,
        "end": 1624,
        "text": "EngineCore → API Server：子进程运行起来后，通过本机 ZeroMQ 发送 HELLO，等待初始化信息。此时还没有宣告模型就绪。",
        "heading": "两个进程怎样确认对方就绪？"
      },
      {
        "ref": 8,
        "start": 1563,
        "end": 1569,
        "text": "API Server → EngineCore：回复 EngineHandshakeMetadata，包含后续通信地址，以及当前模式需要的并行配置。"
      },
      {
        "ref": 2,
        "start": 1582,
        "end": 1589,
        "text": "EngineCore → API Server：HELLO 握手后进入初始化。执行器、Worker、模型和 KV 缓存就绪，代码从 yield 返回，才构造 READY 消息。"
      },
      {
        "ref": 9,
        "start": 1609,
        "end": 1609,
        "text": "EngineCore 把 READY 发回 API Server。下一节从执行器开始，展开 HELLO 和 READY 之间发生的事。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/engine/utils.py",
        "start": 301,
        "end": 309,
        "label": "进程入口为 EngineCoreProc.run_engine_core"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 1618,
        "end": 1630,
        "label": "核心发出 HELLO 并等待初始化消息"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 1581,
        "end": 1592,
        "label": "初始化上下文结束后构造 READY"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core_client.py",
        "start": 739,
        "end": 746,
        "label": "多模态预热与模型加载可重叠"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/utils.py",
        "start": 1406,
        "end": 1417,
        "label": "前端等待核心启动"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core_client.py",
        "start": 731,
        "end": 735,
        "label": "API Server 初始化 AsyncLLM 的引擎客户端时，客户端进入 launch_core_engines，准备启动本机 Core"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/utils.py",
        "start": 1382,
        "end": 1389,
        "label": "launch_core_engines 创建进程管理器，传入 vLLM 配置、执行器类型和握手地址"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/utils.py",
        "start": 352,
        "end": 352,
        "label": "第 352 行 proc.start() 才真正启动子进程"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/utils.py",
        "start": 1563,
        "end": 1569,
        "label": "API Server → EngineCore：回复 EngineHandshakeMetadata，包含后续通信地址，以及当前模式需要的并行配置"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 1609,
        "end": 1609,
        "label": "EngineCore 把 READY 发回 API Server"
      }
    ],
    "context": "下面回到冷启动的时间顺序。HELLO 表示 Core 已进入握手。READY 在后续模型与缓存初始化完成后发出。"
  },
  {
    "title": "创建 Worker：uni 同进程，mp 按 rank 启进程",
    "owner": "EngineCore · UniProcExecutor 或 MultiprocExecutor",
    "points": [
      {
        "ref": 1,
        "start": 1318,
        "end": 1319,
        "text": "单机单卡且未指定执行后端时，vLLM 选择 uni。",
        "heading": "uni · 单卡示例"
      },
      {
        "ref": 7,
        "start": 54,
        "end": 54,
        "text": "单卡 UniProcExecutor 在 EngineCore 进程内创建 vLLM 的 WorkerWrapperBase 包装器。"
      },
      {
        "ref": 9,
        "start": 56,
        "end": 59,
        "text": "单卡执行器把 vllm_config 和 rank 放进 Worker 的构造参数。"
      },
      {
        "ref": 0,
        "start": 68,
        "end": 69,
        "text": "执行器先调用 init_worker 创建前面追踪的 NPUWorker，再调用 init_device，让它绑定设备。"
      },
      {
        "ref": 6,
        "start": 249,
        "end": 252,
        "text": "在多进程后端的逐个启动分支，每个本地 rank 拉起一个 Worker。",
        "heading": "mp · 双卡 TP=2 示例"
      },
      {
        "ref": 10,
        "start": 794,
        "end": 794,
        "text": "每个子进程按自己的 local_rank 和全局 rank 创建包装器。TP=2 时，两个 NPUWorker 分属两个进程，各负责一张卡上的模型分片。"
      },
      {
        "ref": 11,
        "start": 815,
        "end": 815,
        "text": "Worker 子进程初始化各自的设备。"
      },
      {
        "ref": 12,
        "start": 823,
        "end": 823,
        "text": "在常规启动分支，每个子进程加载自己的模型分片。"
      },
      {
        "ref": 6,
        "start": 259,
        "end": 263,
        "text": "Core 先拉起所有本地 Worker，再统一等待 READY。两个 rank 都就绪后，这个 TP 实例才能协同执行。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/executor/uniproc_executor.py",
        "start": 65,
        "end": 75,
        "label": "单卡 Worker 的初始化调用顺序"
      },
      {
        "repo": 0,
        "file": "vllm/config/parallel.py",
        "start": 1315,
        "end": 1319,
        "label": "单 rank 默认选择 uni"
      },
      {
        "repo": 0,
        "file": "vllm/config/parallel.py",
        "start": 1274,
        "end": 1281,
        "label": "多 rank 的默认后端决策"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/abstract.py",
        "start": 82,
        "end": 89,
        "label": "按后端取得执行器类"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 164,
        "end": 168,
        "label": "EngineCore 实例化执行器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/worker_base.py",
        "start": 325,
        "end": 334,
        "label": "根据类路径解析 Worker"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 246,
        "end": 263,
        "label": "启动各 rank，再等待全部就绪"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/uniproc_executor.py",
        "start": 54,
        "end": 54,
        "label": "单卡 UniProcExecutor 在 EngineCore 进程内创建 vLLM 的 WorkerWrapperBase 包装器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/worker_base.py",
        "start": 380,
        "end": 383,
        "label": "vLLM 实例化这个类"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/uniproc_executor.py",
        "start": 56,
        "end": 59,
        "label": "单卡执行器把 vllm_config 和 rank 放进 Worker 的构造参数"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 794,
        "end": 794,
        "label": "每个子进程按自己的 local_rank 和全局 rank 创建包装器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 815,
        "end": 815,
        "label": "Worker 子进程初始化各自的设备"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 823,
        "end": 823,
        "label": "在常规启动分支，每个子进程加载自己的模型分片"
      }
    ],
    "context": "uni 和 mp 决定 Core 怎样调用 Worker。下面分别沿单卡和双卡 TP=2 的启动分支看。"
  }
];
