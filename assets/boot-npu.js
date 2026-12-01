const bootNpu = [
  {
    "title": "绑定 NPU 与通信组",
    "owner": "EngineCore 进程内的 NPUWorker · 单卡 uni 路径",
    "points": [
      {
        "ref": 0,
        "start": 602,
        "end": 605,
        "text": "Worker 把 local_rank 映射到可见卡，并设为当前 NPU。"
      },
      {
        "ref": 2,
        "start": 1407,
        "end": 1409,
        "text": "Worker 用 rank、并行规模和 HCCL 后端初始化通信环境。"
      },
      {
        "ref": 4,
        "start": 690,
        "end": 692,
        "text": "在选定设备上建立工作区，再创建模型 Runner。"
      }
    ],
    "refs": [
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 602,
        "end": 605,
        "label": "逻辑 rank 映射与 NPU 选卡"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 625,
        "end": 630,
        "label": "记录启动显存基线"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 1404,
        "end": 1409,
        "label": "用 HCCL 初始化分布式环境"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 1417,
        "end": 1424,
        "label": "建立模型并行组"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 688,
        "end": 692,
        "label": "在选定设备上创建工作区与 Runner"
      }
    ]
  },
  {
    "title": "加载模型与权重",
    "owner": "NPUModelRunner · vLLM 模型加载器",
    "points": [
      {
        "ref": 0,
        "start": 352,
        "end": 354,
        "text": "Ascend Runner 复用 vLLM 的模型加载流程。"
      },
      {
        "ref": 2,
        "start": 139,
        "end": 145,
        "text": "加载器在目标设备和 dtype 上创建模型结构。"
      },
      {
        "ref": 3,
        "start": 567,
        "end": 567,
        "text": "默认加载器逐项取出 checkpoint 权重，交给模型写入参数。"
      }
    ],
    "refs": [
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/model_runner.py",
        "start": 349,
        "end": 355,
        "label": "Ascend Runner 进入通用加载流程"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/gpu/model_runner.py",
        "start": 419,
        "end": 428,
        "label": "选 loader 并载入模型"
      },
      {
        "repo": 0,
        "file": "vllm/model_executor/model_loader/base_loader.py",
        "start": 139,
        "end": 147,
        "label": "在目标设备和 dtype 下创建网络"
      },
      {
        "repo": 0,
        "file": "vllm/model_executor/model_loader/default_loader.py",
        "start": 565,
        "end": 570,
        "label": "模型接收 checkpoint 张量流"
      },
      {
        "repo": 0,
        "file": "vllm/model_executor/model_loader/base_loader.py",
        "start": 174,
        "end": 180,
        "label": "权重加载后的算子格式处理"
      }
    ]
  },
  {
    "title": "估算 KV 显存预算",
    "owner": "EngineCore 查询 · NPUWorker 测量",
    "points": [
      {
        "ref": 1,
        "start": 813,
        "end": 813,
        "text": "Worker 用合成输入做一次前向，测量运行时内存开销。"
      },
      {
        "ref": 2,
        "start": 824,
        "end": 827,
        "text": "普通注意力路径将权重、峰值激活增量和非 PyTorch 增量计入非 KV 占用。"
      },
      {
        "ref": 3,
        "start": 847,
        "end": 847,
        "text": "从目标显存预算中扣掉非 KV 占用，得到初步的 KV 可用字节数。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 337,
        "end": 342,
        "label": "引擎向执行器查询可用容量"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 806,
        "end": 813,
        "label": "在内存采样范围内试运行"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 821,
        "end": 827,
        "label": "累加非 KV 的内存占用"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 847,
        "end": 850,
        "label": "从目标内存扣除占用"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 779,
        "end": 785,
        "label": "显式 KV 容量分支"
      }
    ]
  },
  {
    "title": "分配并绑定 KV 缓存",
    "owner": "EngineCore 规划 · NPUModelRunner 分配和绑定",
    "points": [
      {
        "ref": 0,
        "start": 352,
        "end": 354,
        "text": "Core 按层规格和可用字节数计算各 Worker 的 KV 配置。",
        "heading": "规划容量并进入昇腾分配流程"
      },
      {
        "ref": 1,
        "start": 1316,
        "end": 1319,
        "text": "Worker 按配置初始化设备侧 KV 存储。"
      },
      {
        "ref": 5,
        "start": 91,
        "end": 92,
        "text": "昇腾插件将 vLLM 的 allocate_kv_cache 入口接到 allocate_kv_cache_main。"
      },
      {
        "ref": 6,
        "start": 1556,
        "end": 1560,
        "text": "分配入口先创建原始缓存存储，再把它交给后续的视图构造函数。"
      },
      {
        "ref": 7,
        "start": 1290,
        "end": 1293,
        "text": "按层取得 KV 规格，用块数乘每块字节数，计算这一层需要的存储大小。",
        "heading": "分配该层的底层内存"
      },
      {
        "ref": 8,
        "start": 1307,
        "end": 1314,
        "text": "当普通注意力满足这条合并存储分支的条件时，为该层分配字节存储，并以 layer_name 为键保存。int8 在这里表示原始字节。"
      },
      {
        "ref": 9,
        "start": 2003,
        "end": 2013,
        "text": "根据底层容量和页步长计算块数，再请注意力后端给出计算所需的形状。",
        "heading": "确定 K/V 的张量形状"
      },
      {
        "ref": 10,
        "start": 110,
        "end": 112,
        "text": "默认布局为 [2, 块数, 每块 token 数, KV head 数, head 维度]，首维区分 K 和 V。例如 [2, 100, 16, 8, 128] 对应 K、V 各一份 [100, 16, 8, 128] 视图。"
      },
      {
        "ref": 11,
        "start": 765,
        "end": 775,
        "text": "view(dtype) 把字节解释成缓存的数据类型，as_strided 设置形状和步长，最后返回 K、V 两个视图。视图共享已分配的存储，块间步长也覆盖了可能存在的页对齐空间。",
        "heading": "建立视图并保存到层名下"
      },
      {
        "ref": 12,
        "start": 2079,
        "end": 2086,
        "text": "构造得到的 k_cache 和 v_cache 存入 kv_caches[layer_name]。"
      },
      {
        "ref": 4,
        "start": 72,
        "end": 77,
        "text": "用 layer_name 找到模型中的注意力层。普通 attention 层把这对 Tensor 保存为 layer.kv_cache，后续前向计算通过它读写 KV。",
        "heading": "绑定到注意力层"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 352,
        "end": 356,
        "label": "由预算和层规格生成每卡 KV 配置"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 1312,
        "end": 1319,
        "label": "Worker 按配置初始化实际缓存"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/gpu/model_runner.py",
        "start": 778,
        "end": 785,
        "label": "为批内请求建立块表"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/patch/worker/patch_attn_utils.py",
        "start": 91,
        "end": 101,
        "label": "接入 Ascend 分配和绑定入口"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/patch/worker/patch_bind_kv_cache.py",
        "start": 71,
        "end": 77,
        "label": "把缓存视图交给对应注意力层"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/patch/worker/patch_attn_utils.py",
        "start": 91,
        "end": 92,
        "label": "昇腾插件将 vLLM 的 allocate_kv_cache 入口接到 allocate_kv_cache_main"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/attn_utils.py",
        "start": 1556,
        "end": 1560,
        "label": "分配入口先创建原始缓存存储，再把它交给后续的视图构造函数"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/attn_utils.py",
        "start": 1290,
        "end": 1293,
        "label": "按层取得 KV 规格，用块数乘每块字节数，计算这一层需要的存储大小"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/attn_utils.py",
        "start": 1307,
        "end": 1314,
        "label": "当普通注意力满足这条合并存储分支的条件时，为该层分配字节存储，并以 layer_name 为键保存"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/attn_utils.py",
        "start": 2003,
        "end": 2013,
        "label": "根据底层容量和页步长计算块数，再请注意力后端给出计算所需的形状"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/attention/attention_v1.py",
        "start": 110,
        "end": 112,
        "label": "默认布局为 [2, 块数, 每块 token 数, KV head 数, head 维度]，首维区分 K 和 V"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/attn_utils.py",
        "start": 765,
        "end": 775,
        "label": "view(dtype) 把字节解释成缓存的数据类型，as_strided 设置形状和步长，最后返回 K、V 两个视图"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/attn_utils.py",
        "start": 2079,
        "end": 2086,
        "label": "构造得到的 k_cache 和 v_cache 存入 kv_caches[layer_name]"
      }
    ],
    "context": "缓存视图是底层 NPU 内存的 Tensor 表示，描述形状、数据类型和访问步长。下面沿普通注意力的合并 K/V 存储分支，追到每层的 kv_cache 属性。"
  },
  {
    "title": "预热与捕获执行图",
    "owner": "NPUWorker · 编译与图捕获",
    "points": [
      {
        "ref": 1,
        "start": 1107,
        "end": 1109,
        "text": "对配置的预热规模跑虚拟批次，准备对应的执行路径。"
      },
      {
        "ref": 1,
        "start": 1115,
        "end": 1117,
        "text": "启用图模式时，Worker 捕获可在后续前向中复用的执行图。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 407,
        "end": 410,
        "label": "先初始化缓存，再要求预热"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 1107,
        "end": 1117,
        "label": "逐规模试跑、算子预热与条件图捕获"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/model_runner.py",
        "start": 742,
        "end": 750,
        "label": "Ascend 图捕获的设备适配"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 1183,
        "end": 1187,
        "label": "恢复随机种子并返回计时"
      }
    ]
  },
  {
    "title": "完成握手并接单",
    "owner": "EngineCore 进程 → API 进程",
    "points": [
      {
        "ref": 0,
        "start": 204,
        "end": 207,
        "text": "Core 用最终的 KV 配置构造调度器。"
      },
      {
        "ref": 1,
        "start": 1585,
        "end": 1589,
        "text": "初始化在 yield 期间完成，随后 Core 准备 READY 消息。"
      },
      {
        "ref": 4,
        "start": 136,
        "end": 137,
        "text": "引擎就绪后，API 构建应用并把引擎客户端绑定到服务状态。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 200,
        "end": 212,
        "label": "使用最终 KV 配置构造调度器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 1582,
        "end": 1592,
        "label": "初始化跨过 yield 后才发送 READY"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/utils.py",
        "start": 1406,
        "end": 1417,
        "label": "前端等待引擎完成启动"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core_client.py",
        "start": 884,
        "end": 892,
        "label": "接收初始化后的配置"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/launchers/api_server/entry.py",
        "start": 132,
        "end": 143,
        "label": "初始化 HTTP 应用并启动服务"
      }
    ]
  }
];
