const npuStep = [
  {
    "title": "提交请求",
    "owner": "API 进程 → EngineCore",
    "points": [
      {
        "ref": 0,
        "start": 579,
        "end": 582,
        "text": "AsyncLLM 把请求 ID 和模板编码后的 prompt token ID 放进 EngineCoreRequest。"
      },
      {
        "ref": 1,
        "start": 596,
        "end": 600,
        "text": "AsyncLLM 先登记输出队列，再把请求发给 Core。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/engine/input_processor.py",
        "start": 579,
        "end": 588,
        "label": "输入处理器构造引擎请求"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/async_llm.py",
        "start": 596,
        "end": 600,
        "label": "先登记队列，再跨进程提交"
      }
    ],
    "context": "HTTP 解析、聊天模板和输入分词见冷启动第 3 节的对象图。本章从准备好的模型输入交给 AsyncLLM 开始。"
  },
  {
    "title": "调度 token，并把计划交给昇腾 Worker",
    "owner": "EngineCore / Scheduler",
    "points": [
      {
        "ref": 22,
        "start": 76,
        "end": 85,
        "heading": "候选从哪里来：waiting 与 running",
        "text": "普通新请求先进入 waiting，默认 fcfs 策略从队尾加入、队头取出；获准执行后进入 running。running 中既有 decode，也可能有尚未算完的分块 prefill；在这个列表里，不代表本轮一定执行。"
      },
      {
        "ref": 23,
        "start": 414,
        "end": 423,
        "heading": "等待顺序：默认先来先服务，也可按优先级",
        "text": "配置 priority 策略时，等待请求按 priority 数值从小到大排序，同优先级按到达时间，仍相同再按请求 ID。下文采用默认 FCFS，未开启缓存感知重排等额外策略；不是每轮把所有请求按长度重新排序。"
      },
      {
        "ref": 15,
        "start": 156,
        "end": 160,
        "heading": "每轮先准备共享预算",
        "text": "max_num_scheduled_tokens 控制每轮调度量；未单独设置时取 max_num_batched_tokens。每轮还会初始化 input_budget = max_num_batched_tokens，给模型输入留出空间。这些是整批预算，不是每个请求各拿一份。"
      },
      {
        "ref": 24,
        "start": 805,
        "end": 810,
        "heading": "第一阶段：先推进 running 中的请求",
        "text": "按运行列表顺序逐条考察，在预算用完前，检查请求是否有待计算位置、执行时机是否允许。对每条可执行请求，立即算 token 数、申请 KV、扣预算，再看下一条；不是先选完所有请求再平均分配 token。"
      },
      {
        "ref": 13,
        "start": 837,
        "end": 841,
        "heading": "对当前请求：先算还差多少位置",
        "text": "普通同步生成中，待计算量 = 当前已有的 token 数 − 已计算的 token 数。当前已有包含 prompt 和已生成的输出。源码还计入推测解码候选（num_tokens_with_spec 中的 spec 部分）和异步输出占位（num_output_placeholders）；普通场景没有这些额外项。异步场景的 num_computed_tokens 还包含已调度、尚未回传的进度。"
      },
      {
        "ref": 14,
        "start": 337,
        "end": 343,
        "heading": "同一个差值，为什么 prefill 是多个、decode 通常是 1 个",
        "text": "假设 prompt 有 1000 个 token 且预算足够：首次是 1000 − 0 = 1000。prefill 算完后采样出 A，已有序列变成 1001，但 A 自身还没经过 forward，所以下一轮是 1001 − 1000 = 1。算完 A 再采样 B，下一轮又是 1002 − 1001 = 1。采样得到 token ID，不等于已经算出了它自身的 KV。"
      },
      {
        "ref": 16,
        "start": 842,
        "end": 846,
        "heading": "裁剪到本轮剩余预算",
        "text": "实际安排量受待计算量、长 prefill 阈值（启用时）和本轮剩余预算共同限制。普通场景 draft_slots 为 0；推测解码还需预留候选生成槽位。长 prefill 可以只推进一部分，decode 通常推进一个位置；具体数量由差值和剩余预算共同决定。"
      },
      {
        "ref": 19,
        "start": 850,
        "end": 855,
        "heading": "长度上限：不能越过 max_model_len",
        "text": "正在运行的请求还受序列长度上限约束。这里从 max_model_len 中减去已推进的位置，并为本步采样结果预留空间。多模态 encoder 预算、特殊模型的块对齐等也可能继续调整数量；它不是只做一次 min 就结束。"
      },
      {
        "ref": 20,
        "start": 912,
        "end": 920,
        "heading": "为这批新增位置申请 KV 块",
        "text": "调度器为本轮新增位置申请 KV 块，成功后才能进入执行计划。空间不足时可能抢占其他请求或推迟执行。block_size 表示缓存块能存多少位置，不等于每轮必须计算多少 token；普通 decode 可以只算 1 个位置。"
      },
      {
        "ref": 25,
        "start": 928,
        "end": 936,
        "heading": "运行请求缺 KV：可能抢占，再尝试推进",
        "text": "运行请求申请不到新增 KV 块时，调度器可能暂停其他运行请求。FCFS 从 running 尾部挑选；priority 挑优先级数值较大、较晚到达的请求。被抢占请求释放缓存块、重置计算进度并回到等待队列，后续再恢复；这不是取消请求。若本轮发生抢占，下面的普通等待请求接纳阶段会被跳过。"
      },
      {
        "ref": 21,
        "start": 1013,
        "end": 1016,
        "heading": "写入计划，并扣掉整批剩余预算",
        "text": "只有条件满足、KV 分配成功，才把请求及其本轮 token 数写入计划，并扣减共享预算。循环继续处理下一条 running 请求。预算是逐条消耗的，后面的请求可能只能算一部分，也可能本轮完全轮不到。"
      },
      {
        "ref": 26,
        "start": 1064,
        "end": 1067,
        "heading": "第二阶段：用剩余资源接纳 waiting 请求",
        "text": "没有发生抢占、服务未完全暂停时，才进入等待队列接纳阶段。默认继续按 FCFS 考察；若开启缓存感知接纳，可在配置窗口内重排。新请求仍要走“检查就绪 → 算 token 数 → 申请 KV → 加入计划”这条链。"
      },
      {
        "ref": 27,
        "start": 1094,
        "end": 1106,
        "heading": "先检查请求槽位，再取等待候选",
        "text": "普通计算请求必须同时有运行槽位和 token 预算。接纳上限默认跟随 max_num_seqs；也可用 max_num_active_seqs 单独限制。running 请求不会因为本轮没执行就自动腾出接纳槽位。"
      },
      {
        "ref": 28,
        "start": 1122,
        "end": 1128,
        "heading": "没就绪：跳过这一条，继续看后面",
        "text": "结构化输出 grammar 等条件未满足时，skip_request + continue 会暂存该请求，继续考察后面的候选；本轮结束后再放回相应队列。超过本轮 LoRA 种类限制也可能跳过。因此默认 FCFS 并不意味着一个尚未就绪的请求总会堵住所有后续请求。"
      },
      {
        "ref": 17,
        "start": 1368,
        "end": 1372,
        "heading": "候选就绪后：扣掉可复用的前缀，再算本轮量",
        "text": "等待队列中的请求先检查本地可复用的前缀 KV，再用当前 token 数减去可用的已计算位置。普通 Full Attention 中，1000 个 prompt token 若有前 768 个位置可复用，剩余待计算量就是 232，再按本轮预算裁剪。特殊模型若需要回放部分缓存位置，会先修正这个计数。"
      },
      {
        "ref": 18,
        "start": 1401,
        "end": 1412,
        "heading": "有些条件会停止接纳，而不是跳到下一条",
        "text": "允许 chunked prefill 时，长 prompt 可按剩余预算分轮处理。普通文本新请求若关闭分块 prefill，且待计算量超过剩余预算，这里会 break，结束本轮接纳；不会继续往后找更短的请求填空。这和上一处 continue 的行为不同。"
      },
      {
        "ref": 29,
        "start": 1532,
        "end": 1539,
        "heading": "等待请求缺 KV：结束本轮接纳循环",
        "text": "等待请求计算出本轮量后也要申请 KV 块。这里若分配失败，会 break；它与 running 路径中尝试抢占的处理不同。请求槽位、token 预算和 KV 容量三个条件都满足，候选才真正进入本轮计算。"
      },
      {
        "ref": 30,
        "start": 1620,
        "end": 1622,
        "heading": "接纳成功：移入 running，本轮就参与计算",
        "text": "从 waiting 移入 running 的同时，请求直接加入本轮调度计划，不会回到前面的 running 循环再调度一次。self.running 保存跨轮次的运行状态；本轮执行哪些请求，由这次生成的 SchedulerOutput 决定。"
      },
      {
        "ref": 0,
        "start": 257,
        "end": 260,
        "text": "假设预算为 512、最多接纳 4 条运行请求，允许分块 prefill，无前缀命中／额外阈值限制，KV 空间充足。running 已有 A、B 两条 decode；waiting 依次为 C（400 个 prompt token）、D（300 个）、E（20 个）。下表就是最终计划如何逐条形成：",
        "heading": "手算一轮：选请求和分 token 是同一个循环",
        "table": {
          "caption": "同一轮的请求选择与 token 预算",
          "headers": [
            "考察顺序",
            "请求状态",
            "本轮计算",
            "剩余预算",
            "接纳后的 running 数"
          ],
          "rows": [
            [
              "A",
              "已运行 · decode",
              "1",
              "511",
              "2"
            ],
            [
              "B",
              "已运行 · decode",
              "1",
              "510",
              "2"
            ],
            [
              "C",
              "等待 · prefill 400",
              "400",
              "110",
              "3"
            ],
            [
              "D",
              "等待 · prefill 300",
              "110",
              "0",
              "4"
            ],
            [
              "E",
              "等待 · prefill 20",
              "暂不安排",
              "0",
              "4"
            ]
          ]
        },
        "after": "SchedulerOutput 最终记录 A:1、B:1、C:400、D:110，总量 512。D 剩余 190 个 prompt token 留到后续轮次，E 即使更短也不会自动越过 D。这里统计的是输入计算位置，不是输出数量：D 尚未完成 prefill，不会因此输出 110 个新 token。"
      },
      {
        "ref": 1,
        "start": 719,
        "end": 722,
        "text": "vLLM 的 EngineCore 调用 Scheduler 生成本轮计划，把 scheduler_output 交给执行器。",
        "heading": "下发执行计划"
      },
      {
        "ref": 2,
        "start": 122,
        "end": 127,
        "text": "在单卡路径，UniProcExecutor 把方法名 \"execute_model\" 和计划一起传给 collective_rpc。",
        "heading": "uni · EngineCore 内直接调用"
      },
      {
        "ref": 3,
        "start": 109,
        "end": 109,
        "text": "run_method 直接在本进程的 driver_worker 上调用方法。这个包装器就是冷启动时在 Core 内创建的对象。"
      },
      {
        "ref": 4,
        "start": 499,
        "end": 501,
        "text": "run_method 用 getattr 找到包装器上名为 execute_model 的方法。"
      },
      {
        "ref": 5,
        "start": 508,
        "end": 508,
        "text": "run_method 调用找到的方法，把计划作为参数传进去。"
      },
      {
        "ref": 9,
        "start": 517,
        "end": 517,
        "text": "执行器把方法名、同一份调度计划及回复 rank 写入广播队列。",
        "heading": "mp · 把本轮计划广播给 Worker"
      },
      {
        "ref": 10,
        "start": 1194,
        "end": 1197,
        "text": "每个 Worker 子进程都从队列取出这条 RPC。TP=2 时，两个 rank 共同执行同一批 token。"
      },
      {
        "ref": 11,
        "start": 1205,
        "end": 1208,
        "text": "各子进程按方法名找到本地包装器的 execute_model。"
      },
      {
        "ref": 12,
        "start": 1214,
        "end": 1214,
        "text": "Worker 进程用收到的参数调用这个方法，两条路径在包装器处汇合。"
      },
      {
        "ref": 6,
        "start": 419,
        "end": 424,
        "text": "第 424 行是两仓的交接点。包装器调用 self.worker.execute_model，而 self.worker 的实际类型是 NPUWorker。",
        "heading": "两条路径都进入昇腾 Worker"
      },
      {
        "ref": 7,
        "start": 978,
        "end": 981,
        "text": "昇腾的 NPUWorker 继承 GPUWorker 并重写 execute_model，所以这里接到了 vLLM 传来的同一份计划。"
      },
      {
        "ref": 8,
        "start": 1012,
        "end": 1012,
        "text": "NPUWorker 把这批 token 的计划和中间张量交给 NPUModelRunner。"
      },
      {
        "ref": 31,
        "start": 1644,
        "end": 1646,
        "heading": "直接写入本轮 token 数，无需等到下一轮",
        "text": "这里立即设置 num_scheduled_tokens[request_id] 并扣掉本轮预算。例如本轮先安排 running 中的 A、B，再接纳 waiting 中的 C，最终本轮执行 A、B、C。若 C 尚未完成，下一轮才从 running 阶段继续考察它。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/output.py",
        "start": 245,
        "end": 260,
        "label": "SchedulerOutput 的新增与增量字段"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 719,
        "end": 722,
        "label": "vLLM 的 EngineCore 调用 Scheduler 生成本轮计划，把 scheduler_output 交给执行器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/uniproc_executor.py",
        "start": 122,
        "end": 127,
        "label": "在单卡路径，UniProcExecutor 把方法名 \"execute_model\" 和计划一起传给 collective_rpc"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/uniproc_executor.py",
        "start": 109,
        "end": 109,
        "label": "执行器把方法名交给 run_method，目标 driver_worker 就是冷启动时创建的 vLLM 包装器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/serial_utils.py",
        "start": 499,
        "end": 501,
        "label": "run_method 用 getattr 找到包装器上名为 execute_model 的方法"
      },
      {
        "repo": 0,
        "file": "vllm/v1/serial_utils.py",
        "start": 508,
        "end": 508,
        "label": "run_method 调用找到的方法，把计划作为参数传进去"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/worker_base.py",
        "start": 419,
        "end": 424,
        "label": "第 424 行是两仓的交接点"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 978,
        "end": 981,
        "label": "昇腾的 NPUWorker 继承 GPUWorker 并重写 execute_model，所以这里接到了 vLLM 传来的同一份计划"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/worker.py",
        "start": 1012,
        "end": 1012,
        "label": "NPUWorker 把这批 token 的计划和中间张量交给 NPUModelRunner"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 517,
        "end": 517,
        "label": "执行器把方法名、同一份调度计划及回复 rank 写入广播队列"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 1194,
        "end": 1197,
        "label": "每个 Worker 子进程都从队列取出这条 RPC"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 1205,
        "end": 1208,
        "label": "各子进程按方法名找到本地包装器的 execute_model"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 1214,
        "end": 1214,
        "label": "Worker 进程用收到的参数调用这个方法，两条路径在包装器处汇合"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 837,
        "end": 841,
        "label": "先算差值：还有多少位置没算"
      },
      {
        "repo": 0,
        "file": "vllm/v1/request.py",
        "start": 337,
        "end": 343,
        "label": "同一个差值，为什么 prefill 是多个、decode 通常是 1 个"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 156,
        "end": 160,
        "label": "整批预算：所有请求共享"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 842,
        "end": 846,
        "label": "裁剪到预算：一个 batch 可以混合 prefill 和 decode"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 1368,
        "end": 1372,
        "label": "命中前缀缓存：可复用的位置不用重算"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 1401,
        "end": 1412,
        "label": "是否允许把 prompt 拆成多轮"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 850,
        "end": 855,
        "label": "长度上限：不能越过 max_model_len"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 912,
        "end": 920,
        "label": "KV 空间：有计算预算，还要有地方存"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 1013,
        "end": 1016,
        "label": "写入计划，并扣掉整批剩余预算"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/request_queue.py",
        "start": 76,
        "end": 85,
        "label": "候选从哪里来：waiting 与 running"
      },
      {
        "repo": 0,
        "file": "vllm/v1/request.py",
        "start": 414,
        "end": 423,
        "label": "等待顺序：默认先来先服务，也可按优先级"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 805,
        "end": 810,
        "label": "第一阶段：先推进 running 中的请求"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 928,
        "end": 936,
        "label": "运行请求缺 KV：可能抢占，再尝试推进"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 1064,
        "end": 1067,
        "label": "第二阶段：用剩余资源接纳 waiting 请求"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 1094,
        "end": 1106,
        "label": "先检查请求槽位，再取等待候选"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 1122,
        "end": 1128,
        "label": "没就绪：跳过这一条，继续看后面"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 1532,
        "end": 1539,
        "label": "等待请求缺 KV：结束本轮接纳循环"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 1620,
        "end": 1622,
        "label": "接纳成功：移入 running，本轮就参与计算"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 1644,
        "end": 1646,
        "label": "等待请求直接记入本轮计划并扣预算"
      }
    ],
    "context": "vLLM Scheduler 先选请求、再给当前请求计算 token 数，逐条扣预算；Ascend Worker 执行最终计划。图中的 token 数是 forward 处理的位置数，不是输出数量。主线采用普通同步文本生成。"
  },
  {
    "title": "组成 NPU 输入批次",
    "owner": "Worker / NPUModelRunner V2",
    "points": [
      {
        "ref": 0,
        "start": 799,
        "end": 801,
        "text": "昇腾 NPUModelRunner 调用 super().execute_model，进入 vLLM 的通用执行循环。"
      },
      {
        "ref": 4,
        "start": 1963,
        "end": 1965,
        "text": "通用循环调用 self.prepare_inputs。self 仍是昇腾的 Runner，Python 会选择它覆盖的方法。"
      },
      {
        "ref": 5,
        "start": 1234,
        "end": 1234,
        "text": "回到昇腾 Runner，_prepare_inputs_impl 开始为本轮组装设备输入。"
      },
      {
        "ref": 1,
        "start": 1111,
        "end": 1116,
        "text": "还有未计算的 prompt 时，Runner 把本轮预填充片段装入输入缓冲。"
      },
      {
        "ref": 2,
        "start": 1123,
        "end": 1129,
        "text": "Ascend 调用 vLLM 的 prepare_pos_seq_lens：为每个输入 token 填入请求内的位置，为每个请求填入本轮序列长度。下面用同一批 A、B、C 演算。"
      },
      {
        "ref": 3,
        "start": 1143,
        "end": 1147,
        "text": "Ascend 调用 vLLM 的 combine_sampled_and_draft_tokens：接入 decode 的上次采样结果，并生成 logits_indices，标记稍后要选取哪些隐藏状态行来预测下一个 token。这里先准备行号，还没有计算 logits。"
      },
      {
        "ref": 6,
        "start": 1034,
        "end": 1036,
        "heading": "同一批次演算 ①：先确定每个请求占哪几行",
        "text": "假设 A、C 本轮完成剩余 prompt，B 做普通 decode；不启用推测解码，也不请求 prompt logprobs。本轮计算量为 [3, 1, 2]，把三个请求的输入拼成 6 行。",
        "table": {
          "caption": "请求的历史长度与本轮批次区间（位置、行号都从 0 开始）",
          "headers": [
            "请求",
            "已计算 token 数",
            "本轮计算 token 数",
            "批次区间 [start, end)"
          ],
          "rows": [
            [
              "A",
              "5",
              "3",
              "[0, 3) → 行 0、1、2"
            ],
            [
              "B",
              "10",
              "1",
              "[3, 4) → 行 3"
            ],
            [
              "C",
              "0",
              "2",
              "[4, 6) → 行 4、5"
            ]
          ]
        },
        "after": "query_start_loc = [0, 3, 4, 6]。它是本轮 token 数的累加边界；相邻边界之差是请求本轮的 query_len，不是这个请求的完整序列长度。"
      },
      {
        "ref": 7,
        "start": 377,
        "end": 390,
        "heading": "②：位置接着历史编号，序列长度加上本轮计算量",
        "text": "idx_mapping 先把当前批次中的请求映射到常驻请求状态，取出已计算长度。对请求内偏移 offset：positions[start + offset] = 已计算长度 + offset；seq_lens = 已计算长度 + (end − start)。",
        "table": {
          "caption": "每个 token 一个位置；每个请求一个序列长度",
          "headers": [
            "请求",
            "本轮 token 的 positions",
            "本轮 seq_lens"
          ],
          "rows": [
            [
              "A",
              "[5, 6, 7]",
              "5 + 3 = 8"
            ],
            [
              "B",
              "[10]",
              "10 + 1 = 11"
            ],
            [
              "C",
              "[0, 1]",
              "0 + 2 = 2"
            ]
          ]
        },
        "after": "拼接结果：positions = [5, 6, 7, 10, 0, 1]；seq_lens = [8, 11, 2]。例如 B 在批次行 3，但它的请求内位置是 10。A 的序列长度是 8，因果注意力仍让位置 5 只能看 0～5、位置 6 只能看 0～6。"
      },
      {
        "ref": 8,
        "start": 438,
        "end": 446,
        "heading": "③：logits_indices 选的是批次行号",
        "text": "普通生成每个请求取最后一个输入 token 的隐藏状态，用来预测下一个 token。此时每个请求的 num_logits = 1，行号就是 query_end − 1：得到 [2, 3, 5]。",
        "table": {
          "caption": "同一批 6 行：位置与 logits 行号的对应关系",
          "headers": [
            "批次行号",
            "请求",
            "请求内位置",
            "是否选取计算 logits"
          ],
          "rows": [
            [
              "0",
              "A",
              "5",
              "否"
            ],
            [
              "1",
              "A",
              "6",
              "否"
            ],
            [
              "2",
              "A",
              "7",
              "是 → 预测 A 的位置 8"
            ],
            [
              "3",
              "B",
              "10",
              "是 → 预测 B 的位置 11"
            ],
            [
              "4",
              "C",
              "0",
              "否"
            ],
            [
              "5",
              "C",
              "1",
              "是 → 预测 C 的位置 2"
            ]
          ]
        },
        "after": "行号不是 token ID，也不是请求内位置。内核通式选取 [query_end − num_logits, query_end)；推测解码需要验证多个候选 token 时，一个请求可能选取多行。"
      },
      {
        "ref": 9,
        "start": 1765,
        "end": 1766,
        "heading": "④：forward 后才按行号取隐藏状态并计算 logits",
        "text": "在逻辑上，这 6 个有效输入 token 经模型 forward 得到 [6, hidden_size] 的隐藏状态。取第 [2, 3, 5] 行，得到 [3, hidden_size]；经过词表输出头得到 [3, vocab_size] 的 logits，再分别为 A、B、C 采样下一个 token。",
        "after": "未选中的行仍参与了模型前向和 KV 计算，只是不在这个普通生成例子中送入采样用的词表输出头。实际设备缓冲可能另有图执行 padding，这里只画有效行。"
      }
    ],
    "refs": [
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/model_runner.py",
        "start": 796,
        "end": 806,
        "label": "Ascend 复用上游执行循环"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/model_runner.py",
        "start": 1111,
        "end": 1120,
        "label": "按已计算长度准备本轮 Prefill 输入"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/model_runner.py",
        "start": 1122,
        "end": 1130,
        "label": "准备绝对位置与序列长度"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/model_runner.py",
        "start": 1141,
        "end": 1150,
        "label": "接入上轮采样结果并准备 logits 行"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/gpu/model_runner.py",
        "start": 1963,
        "end": 1965,
        "label": "通用循环调用 self.prepare_inputs"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/model_runner.py",
        "start": 1234,
        "end": 1234,
        "label": "回到昇腾 Runner，_prepare_inputs_impl 开始为本轮组装设备输入"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/worker/v2/model_runner.py",
        "start": 1034,
        "end": 1036,
        "label": "将本轮 token 数累加成批内边界"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/gpu/input_batch.py",
        "start": 377,
        "end": 390,
        "label": "从请求状态与批内边界计算 positions 和 seq_lens"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/gpu/input_batch.py",
        "start": 438,
        "end": 446,
        "label": "选择每个请求末尾用于预测的隐藏状态行"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/gpu/model_runner.py",
        "start": 1765,
        "end": 1766,
        "label": "forward 后按 logits_indices 选行并计算 logits"
      }
    ],
    "context": "NPUModelRunner 继承并复用 vLLM 的执行循环。运行到设备相关步骤时，通过子类覆盖的方法准备昇腾输入。"
  },
  {
    "title": "定位 KV 写入槽",
    "owner": "Runner / AscendBlockTables",
    "points": [
      {
        "ref": 0,
        "start": 1708,
        "end": 1712,
        "text": "按本轮请求的索引取出块表，注意力据此读取历史 KV。"
      },
      {
        "ref": 1,
        "start": 109,
        "end": 112,
        "text": "物理槽索引 = 物理块号 × 块大小 + 块内偏移。它标记每层缓存中一个 token 的写入位置，不是内存字节地址，也不表示该处已经有有效 KV。"
      },
      {
        "ref": 2,
        "start": 516,
        "end": 529,
        "heading": "已有块续写，还是申请新块？先看容量",
        "text": "请求 A 已计算 6 个 token，块表为 [7, 3]：物理块 7 放位置 0～3，物理块 3 放位置 4、5，剩余两槽尚未写入有效 KV。假设这些是 A 的私有可写块，下面两种情况从同一个初始状态出发。",
        "table": {
          "caption": "块内的数字表示请求内 token 位置，不是 token ID",
          "headers": [
            "情况",
            "所需块数与新增量",
            "块表",
            "物理块 3 / 新块 9 的内容"
          ],
          "rows": [
            [
              "初始：已有 6 个 token",
              "已有 2 块，容量 8",
              "[7, 3]",
              "块3：[4, 5, 空, 空]"
            ],
            [
              "本轮只算位置 6",
              "ceil(7 / 4) = 2；新增 0 块",
              "[7, 3]",
              "写入后块3：[4, 5, 6, 空]"
            ],
            [
              "本轮算位置 6、7、8",
              "ceil(9 / 4) = 3；新增 1 块",
              "[7, 3, 9]",
              "写入后块3：[4, 5, 6, 7]；块9：[8, 空, 空, 空]"
            ]
          ]
        },
        "after": "公式：新增块数 = ceil(本轮所需总 token 槽数 / block_size) − 已有块数，不足时补齐。新增物理块 9 只是例子，块号无需与原有块连续。Scheduler 分配的是容量；此时新增位置的 KV 还没有算出来。"
      },
      {
        "ref": 1,
        "start": 109,
        "end": 112,
        "heading": "块表确定后：逐个 token 找到写入槽",
        "text": "沿用跨块情况 [7, 3, 9]：用请求内位置除以块大小，商是逻辑块索引，余数是块内偏移；再通过块表查物理块号。",
        "table": {
          "caption": "新 token 可以续写旧块，也可以落在新分配的块",
          "headers": [
            "请求内位置",
            "逻辑块索引 / 偏移",
            "查到物理块",
            "slot"
          ],
          "rows": [
            [
              "6",
              "6 // 4 = 1；6 % 4 = 2",
              "block_table[1] = 3",
              "3 × 4 + 2 = 14"
            ],
            [
              "7",
              "7 // 4 = 1；7 % 4 = 3",
              "block_table[1] = 3",
              "3 × 4 + 3 = 15"
            ],
            [
              "8",
              "8 // 4 = 2；8 % 4 = 0",
              "block_table[2] = 9",
              "9 × 4 + 0 = 36"
            ]
          ]
        },
        "after": "位置 6、7 续写物理块 3 的空槽，位置 8 写入新块 9。历史位置 4、5 的 KV 保持原样。"
      },
      {
        "ref": 3,
        "start": 1272,
        "end": 1279,
        "heading": "计算出 K、V 后，才真正写入缓存",
        "text": "模型前向产生本轮 token 的 K、V；Ascend 的 reshape_and_cache 按 slot_mapping 把它们写入对应层的 key_cache、value_cache。已分配块、已算出槽号、已写入有效 KV，是三个不同阶段。"
      },
      {
        "ref": 4,
        "start": 411,
        "end": 422,
        "heading": "一个 block 与请求：不混装，但可以共享前缀",
        "text": "普通全注意力下，一个 block 保存一段连续序列位置的 KV。A 的可写尾块即使只用了两槽，也不会把 B 的无关 token 塞进剩余两槽。开启 prefix caching 且前缀缓存键匹配时，A、B 可以通过各自的块表引用同一个物理前缀块。",
        "table": {
          "caption": "共享的是相同前缀的 KV，不是把两个请求的不同 token 混装",
          "headers": [
            "请求",
            "逻辑块 0：共同前缀",
            "逻辑块 1：各自后续"
          ],
          "rows": [
            [
              "A 的块表 [7, 3]",
              "指向物理块 7",
              "指向物理块 3，保存 A 的后续 KV"
            ],
            [
              "B 的块表 [7, 12]",
              "也指向物理块 7",
              "指向物理块 12，保存 B 的后续 KV"
            ]
          ]
        },
        "after": "所以不能把“一个物理块”理解成“永远只属于一个 request ID”。代码把命中的块加入当前请求的 req_blocks，touch 增加引用计数；多个请求复用的是同一份前缀内容。"
      },
      {
        "ref": 5,
        "start": 504,
        "end": 512,
        "heading": "共享尾块不能当作自己的空位直接续写",
        "text": "上面的原地续写例子以私有可写尾块为前提。该版本若命中了共享块中的部分前缀，会走写时复制（CoW）：分配私有块、安排复制已有前缀并更新映射，再在自己的块里续写，避免影响其他请求。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/worker/gpu/model_runner.py",
        "start": 1707,
        "end": 1721,
        "label": "批内块表与写入槽映射"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/ops/triton/block_table/compute_slot_mappings.py",
        "start": 109,
        "end": 117,
        "label": "Ascend 内核计算物理槽号"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/single_type_kv_cache_manager.py",
        "start": 516,
        "end": 529,
        "label": "按总 token 槽需求补齐请求的块数"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/attention/attention_v1.py",
        "start": 1272,
        "end": 1279,
        "label": "模型前向时按 slot_mapping 写入实际 K、V"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/single_type_kv_cache_manager.py",
        "start": 411,
        "end": 422,
        "label": "将命中的同一组前缀块加入当前请求的块表"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/single_type_kv_cache_manager.py",
        "start": 504,
        "end": 512,
        "label": "部分前缀命中时转向私有块后再续写"
      }
    ],
    "context": "先由 Scheduler 确保本轮有足够的 KV 块，再由 Worker 把每个 token 映射到写入槽；真正的 K、V 在模型前向时写入。以下按普通全注意力、单个 KV cache group 演示，块大小取 4，不含推测解码预留。"
  },
  {
    "title": "执行一次注意力前向",
    "owner": "模型层 → Ascend Attention → torch_npu / CANN",
    "points": [
      {
        "ref": 0,
        "start": 222,
        "end": 223,
        "text": "Qwen3 用投影权重把隐藏状态变成 Q、K、V。"
      },
      {
        "ref": 1,
        "start": 59,
        "end": 62,
        "text": "昇腾适配的 Qwen3 前向对 Q、K 加入位置信息，再计算注意力与输出投影。"
      },
      {
        "ref": 2,
        "start": 1272,
        "end": 1277,
        "text": "把本轮 K、V 写入 slot_mapping 指定的设备缓存位置。"
      },
      {
        "ref": 3,
        "start": 1337,
        "end": 1344,
        "text": "满足纯 Decode 等条件时选分页注意力，其余走融合注意力分支。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/model_executor/models/qwen3.py",
        "start": 222,
        "end": 232,
        "label": "Qwen3 的 QKV、旋转位置编码与注意力"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/patch/worker/patch_qwen3vl.py",
        "start": 58,
        "end": 65,
        "label": "Ascend 对接 Qwen3Attention.forward"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/attention/attention_v1.py",
        "start": 1271,
        "end": 1279,
        "label": "把本轮 K、V 写入给定槽"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/attention/attention_v1.py",
        "start": 1337,
        "end": 1345,
        "label": "按执行状态选择注意力实现"
      }
    ]
  },
  {
    "title": "从 logits 采样",
    "owner": "NPU Runner / Sampler → EngineCore",
    "points": [
      {
        "ref": 0,
        "start": 1765,
        "end": 1766,
        "text": "取需要采样的位置，将隐藏向量映射为词表上的 logits。"
      },
      {
        "ref": 1,
        "start": 1788,
        "end": 1790,
        "text": "常规自回归路径把 logits 和该批的采样参数交给 sampler。"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/worker/gpu/model_runner.py",
        "start": 1764,
        "end": 1769,
        "label": "按 logits_indices 选择隐藏向量"
      },
      {
        "repo": 0,
        "file": "vllm/v1/worker/gpu/model_runner.py",
        "start": 1788,
        "end": 1793,
        "label": "常规采样与推测解码的分支"
      }
    ]
  },
  {
    "title": "返回文字并检查结束",
    "owner": "Scheduler → AsyncLLM → HTTP 客户端",
    "points": [
      {
        "ref": 4,
        "start": 108,
        "end": 113,
        "text": "uni 的 Worker 对象就在 EngineCore 进程内。UniProcExecutor 调用本地方法取得结果；non_block 路径将普通结果放进 Future，或用 AsyncOutputFuture 等待异步结果。这里没有 Worker 子进程的响应队列。",
        "heading": "本地调用返回，同一进程内取得结果"
      },
      {
        "ref": 5,
        "start": 684,
        "end": 686,
        "text": "普通推理时，输出 rank 是最后一个 PP 阶段的 TP rank 0。TP=2、PP=1 时由 rank 0 回传模型结果，两张卡仍共同参与模型计算。",
        "heading": "普通推理：指定一个输出 rank 回包"
      },
      {
        "ref": 3,
        "start": 733,
        "end": 735,
        "text": "uni、multi 最终都向 EngineCore 提供模型执行结果。Core 调用同一个 Scheduler.update_from_output，更新本轮请求状态。"
      },
      {
        "ref": 0,
        "start": 3022,
        "end": 3027,
        "text": "调度器追加新 token，并检查请求是否应当停止。"
      },
      {
        "ref": 1,
        "start": 853,
        "end": 858,
        "text": "API 进程中的输出处理器把新 token 增量反分词，并识别跨 token 的 stop 字符串；匹配时更新结束原因。两种 Executor 都走这段处理。"
      },
      {
        "ref": 2,
        "start": 512,
        "end": 515,
        "text": "聊天服务把可见文本所在的响应块序列化为 SSE。"
      },
      {
        "ref": 2,
        "start": 520,
        "end": 520,
        "text": "输出流结束时发送 [DONE]。"
      },
      {
        "ref": 6,
        "start": 1220,
        "end": 1221,
        "text": "Worker 子进程完成方法调用后，由指定的输出 rank 将本轮结果交回 EngineCore。",
        "heading": "Worker 判断自己是否需要回包"
      },
      {
        "ref": 7,
        "start": 1159,
        "end": 1162,
        "text": "Worker 把正常结果包装为 SUCCESS，写入自己的 worker_response_mq。异步输出会先取得可返回的结果，再走这一步。",
        "heading": "Worker → 响应消息队列"
      },
      {
        "ref": 8,
        "start": 519,
        "end": 532,
        "text": "MultiprocExecutor 在 EngineCore 侧读取指定输出 rank 的响应队列。接收的是模型结果，不是已反分词的文字。",
        "heading": "响应消息队列 → MultiprocExecutor"
      },
      {
        "ref": 9,
        "start": 722,
        "end": 727,
        "text": "Core 等待 Executor 的结果；若 execute_model 返回 None，继续调用 sample_tokens 取得采样结果。multi 的 sample_tokens 同样通过 RPC 回传，uni 仍是本地调用。异步调度可能重叠执行，图中按一轮结果的逻辑顺序展开。",
        "heading": "Core 取得本轮模型／采样结果"
      },
      {
        "ref": 10,
        "start": 1906,
        "end": 1908,
        "text": "EngineCore 把各 API 客户端对应的 EngineCoreOutputs 放入输出队列。这是 Core → API 的通道，与 multi 的 Worker → Core 响应队列不是同一个队列。",
        "heading": "Core 输出进入发送队列"
      },
      {
        "ref": 11,
        "start": 2386,
        "end": 2390,
        "text": "Core 的输出线程编码结果，并通过对应客户端的 Socket 发给 API 进程。uni 与 multi 都需要这段 Core → API 的进程间通信。",
        "heading": "Core → API：编码并发送"
      },
      {
        "ref": 12,
        "start": 894,
        "end": 897,
        "text": "AsyncLLM 的输出处理循环通过 EngineCoreClient 异步接收 EngineCoreOutputs，随后交给输出处理器。",
        "heading": "AsyncLLM 接收 Core 输出"
      },
      {
        "ref": 13,
        "start": 920,
        "end": 926,
        "text": "同一个 output_processor.process_outputs 处理接收到的请求结果，完成下面的增量反分词与结束判断。",
        "heading": "调用输出处理器"
      },
      {
        "ref": 14,
        "start": 885,
        "end": 891,
        "text": "输出处理器生成 RequestOutput，放入请求自己的队列，供 AsyncLLM.generate 消费并交给聊天服务。",
        "heading": "输出进入请求队列"
      }
    ],
    "refs": [
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 3021,
        "end": 3028,
        "label": "追加 ID 并检查请求停止条件"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/output_processor.py",
        "start": 853,
        "end": 861,
        "label": "反分词与 stop 字符串判断"
      },
      {
        "repo": 0,
        "file": "vllm/entrypoints/openai/chat_completion/serving.py",
        "start": 512,
        "end": 520,
        "label": "序列化流式数据并发送结束事件"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 733,
        "end": 735,
        "label": "NPU 侧产生本轮结果后，vLLM 的 Core 把结果交回调度器，更新同一条请求"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/uniproc_executor.py",
        "start": 108,
        "end": 113,
        "label": "uni 把同一个本地 Worker 的结果交回 Core；异步结果可以先以 Future 返回"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 684,
        "end": 686,
        "label": "普通文本推理且未启用连接器聚合时，mp 由输出 rank 返回模型结果"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 1220,
        "end": 1221,
        "label": "Worker 判断自己是否需要回包"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 1159,
        "end": 1162,
        "label": "Worker → 响应消息队列"
      },
      {
        "repo": 0,
        "file": "vllm/v1/executor/multiproc_executor.py",
        "start": 519,
        "end": 532,
        "label": "响应消息队列 → MultiprocExecutor"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 722,
        "end": 727,
        "label": "Core 取得本轮模型／采样结果"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 1906,
        "end": 1908,
        "label": "Core 输出进入发送队列"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/core.py",
        "start": 2386,
        "end": 2390,
        "label": "Core → API：编码并发送"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/async_llm.py",
        "start": 894,
        "end": 897,
        "label": "AsyncLLM 接收 Core 输出"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/async_llm.py",
        "start": 920,
        "end": 926,
        "label": "调用输出处理器"
      },
      {
        "repo": 0,
        "file": "vllm/v1/engine/output_processor.py",
        "start": 885,
        "end": 891,
        "label": "输出进入请求队列"
      }
    ],
    "context": "先区分 Worker → EngineCore 的返回方式，再沿共同路径追到客户端。uni 的本地 Worker 返回、multi 的跨进程返回，都发生在 Host；返回的是 token ID 等结果，文字由 API 进程生成。展开各框可查看说明和对应代码。",
    "returnFlow": {
      "uni": [
        0
      ],
      "multi": [
        1,
        7,
        8,
        9
      ],
      "core": [
        10,
        2,
        3
      ],
      "ipc": [
        11,
        12
      ],
      "api": [
        13,
        14,
        4,
        15
      ],
      "http": [
        5,
        6
      ]
    }
  }
];
