const pdBoot = [
  {
    "title": "启动 Mooncake V2 的 P、D 与代理",
    "owner": "P / D 的 vLLM → Ascend 插件 → MooncakeConnectorV2",
    "context": "本章采用网页固定提交中的 MooncakeConnectorV2 默认 pull 模式：P 预填充，D 主动读取 KV。use_layerwise=true 会选择逐层 push，不能照搬本章的代理顺序和完成通知流程。",
    "points": [
      {
        "ref": 0,
        "start": 110,
        "end": 110,
        "text": "两端都配置 kv_connector=\"MooncakeConnectorV2\"。P 是 kv_producer，D 是 kv_consumer；下表为单机示意值，HTTP 端口和 KV 控制端口是两套端口。",
        "heading": "两端使用 V2，角色分别是生产者和消费者",
        "table": {
          "caption": "同机示例配置：P、D 各运行自己的 API、Core 和 Worker",
          "headers": [
            "配置项",
            "P 端",
            "D 端"
          ],
          "rows": [
            [
              "kv_connector",
              "MooncakeConnectorV2",
              "MooncakeConnectorV2"
            ],
            [
              "kv_role",
              "kv_producer",
              "kv_consumer"
            ],
            [
              "engine_id",
              "0",
              "1"
            ],
            [
              "HTTP 端口",
              "8100",
              "8200"
            ],
            [
              "kv_port（控制通道）",
              "20001",
              "20002"
            ],
            [
              "kv_connector_extra_config.use_layerwise",
              "false（默认）",
              "false（默认）"
            ],
            [
              "kv_connector_extra_config.kv_lease_duration",
              "120 秒",
              "120 秒，必须与 P 一致"
            ]
          ]
        }
      },
      {
        "ref": 1,
        "start": 323,
        "end": 325,
        "text": "启动器为 D 填入消费者角色、自己的 KV 控制端口与 engine_id；P 对应设置为生产者。KV 数据传输端点另由 Worker 的握手元数据提供。"
      },
      {
        "ref": 2,
        "start": 709,
        "end": 716,
        "text": "默认 pull 模式沿用这个 HTTP 代理：先请求 P，再把原始请求和 P 返回的 kv_transfer_params 交给 D。代理不搬运 KV 张量。"
      },
      {
        "ref": 3,
        "start": 116,
        "end": 127,
        "text": "启动器把连接器名、角色和 extra config 编码为 --kv-transfer-config。模型和并行配置仍分别由两端的 vLLM 启动流程处理。",
        "heading": "连接器配置进入 vLLM 启动参数"
      },
      {
        "ref": 4,
        "start": 91,
        "end": 95,
        "text": "Ascend 插件向 vLLM 的 KVConnectorFactory 注册 V2 的类路径。后续实际加载的是 mooncake/connector.py，不再是旧的 mooncake_connector.py。",
        "heading": "vLLM 从工厂找到 Ascend 的 V2 实现"
      },
      {
        "ref": 5,
        "start": 320,
        "end": 324,
        "text": "MooncakeConnectorV2.__new__ 检查 use_layerwise：默认返回 MooncakePullConnector；设为 true 返回 MooncakePushConnector。这里的 V2 是 Mooncake 实现名称，仍接入 vLLM 的 KVConnectorBase_V1 接口。",
        "heading": "V2 入口选择 pull 或逐层 push"
      },
      {
        "ref": 6,
        "start": 252,
        "end": 255,
        "text": "vLLM Scheduler 与 Ascend NPUWorker 分别通过 vLLM 的连接器工厂，以 SCHEDULER 和 WORKER 角色实例化 Ascend 的 Mooncake V2 连接器；连接器内部再创建对应的调度器侧或 Worker 侧对象。调度器侧管理请求、元数据、心跳与完成通知；Worker 侧注册 NPU 内存并执行 KV 传输。P、D 两端各自都有这两种角色；SCHEDULER/WORKER 表示实例内部的职责，producer/consumer 表示 P/D 的 KV 生产与消费角色。",
        "heading": "同一连接器拆成调度器侧与 Worker 侧"
      }
    ],
    "refs": [
      {
        "repo": 1,
        "file": "examples/disaggregated_prefill_v1/launch_single_node_pd.py",
        "start": 110,
        "end": 110,
        "label": "两端使用 V2，角色分别是生产者和消费者"
      },
      {
        "repo": 1,
        "file": "examples/disaggregated_prefill_v1/launch_single_node_pd.py",
        "start": 323,
        "end": 325,
        "label": "启动器为 D 填入消费者角色、自己的 KV 控制端口与 engine_id；P 对应设置为生产者。KV 数据传输端点另由 Worker 的握手元数据提供。"
      },
      {
        "repo": 1,
        "file": "examples/disaggregated_prefill_v1/load_balance_proxy_server_example.py",
        "start": 709,
        "end": 716,
        "label": "默认 pull 模式沿用这个 HTTP 代理：先请求 P，再把原始请求和 P 返回的 kv_transfer_params 交给 D。代理不搬运 KV 张量。"
      },
      {
        "repo": 1,
        "file": "examples/disaggregated_prefill_v1/launch_single_node_pd.py",
        "start": 116,
        "end": 127,
        "label": "连接器配置进入 vLLM 启动参数"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/__init__.py",
        "start": 91,
        "end": 95,
        "label": "vLLM 从工厂找到 Ascend 的 V2 实现"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/connector.py",
        "start": 320,
        "end": 324,
        "label": "V2 入口选择 pull 或逐层 push"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/connector.py",
        "start": 252,
        "end": 255,
        "label": "同一连接器拆成调度器侧与 Worker 侧"
      }
    ]
  },
  {
    "title": "注册 KV 内存并发布握手元数据",
    "owner": "Ascend Worker / MooncakeBaseConnectorWorker → P 调度器侧元数据服务",
    "context": "HTTP 代理只传请求级的块 ID、远端引擎与控制地址；真正的设备基地址、块步长和传输端点由握手元数据提供。",
    "points": [
      {
        "ref": 0,
        "start": 671,
        "end": 677,
        "text": "Worker 为各层记录设备基地址、块步长、块字节长度和布局。逻辑块 ID 要结合这些信息，才能换算成实际传输地址。",
        "heading": "记录各层的 KV 物理布局"
      },
      {
        "ref": 1,
        "start": 682,
        "end": 684,
        "text": "收集实际 KV 内存区域，把指针和长度注册到 Mooncake Transfer Engine。P 的源缓存和 D 的目标缓存都要注册。",
        "heading": "向传输引擎注册内存"
      },
      {
        "ref": 2,
        "start": 504,
        "end": 520,
        "text": "P 的调度器侧收到本实例各 Worker 的握手信息后，启动控制服务，统一提供布局元数据，并处理租约心跳和完成通知。",
        "heading": "P 的控制服务集中发布 Worker 元数据"
      },
      {
        "ref": 3,
        "start": 1421,
        "end": 1430,
        "text": "D 的传输线程向 P 的控制地址发送 get_meta_msg，取得远端 Worker 布局；之后按 remote_engine_id 复用缓存的握手结果。",
        "heading": "D 查询 P 的控制服务"
      }
    ],
    "refs": [
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/base_worker.py",
        "start": 671,
        "end": 677,
        "label": "记录各层的 KV 物理布局"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/base_worker.py",
        "start": 682,
        "end": 684,
        "label": "向传输引擎注册内存"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 504,
        "end": 520,
        "label": "P 的控制服务集中发布 Worker 元数据"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py",
        "start": 1421,
        "end": 1430,
        "label": "D 查询 P 的控制服务"
      }
    ]
  },
  {
    "title": "P 保留 KV，代理交接，D 开始续租",
    "owner": "HTTP 代理 → P Scheduler → D Scheduler / 心跳线程",
    "context": "P 完成预填充后暂留源块；D 一旦进入调度器，就在等待分配或传输期间续租。KV 数据还没读完，源块就不能被复用。",
    "points": [
      {
        "ref": 0,
        "start": 872,
        "end": 874,
        "text": "代理给 P 构造非流式、max_tokens=1 的内部请求，让 P 完成预填充并返回交接信息。",
        "heading": "代理先向 P 发出短请求"
      },
      {
        "ref": 1,
        "start": 659,
        "end": 672,
        "text": "P 的 request_finished 计算可交接块，返回延迟释放标志，并在调度器侧登记租约。初始保留时间由 kv_lease_duration 决定。",
        "heading": "P 保留源块并登记租约"
      },
      {
        "ref": 2,
        "start": 674,
        "end": 684,
        "text": "交接信息包含各 KV group 的块 ID、P 控制地址、engine_id、原请求 ID、租约时长和 last_token_id。这里的 remote_port 指向 P 的控制服务，实际传输端点来自握手。",
        "heading": "P 返回请求级 KV 描述"
      },
      {
        "ref": 3,
        "start": 1021,
        "end": 1024,
        "text": "代理原样保留 kv_transfer_params 并放入发往 D 的请求，特别是 V2 的 remote_kv_lease_duration。",
        "heading": "代理把元数据带给 D"
      },
      {
        "ref": 4,
        "start": 459,
        "end": 470,
        "text": "D 在 on_new_request 中校验 P/D 的租约时长是否一致，再登记心跳。登记发生在 KV 分配前；还未进入 Scheduler、仍在 Core 输入队列中的请求不在续租范围。",
        "heading": "D 入队后登记心跳，不必等到开始模型计算"
      },
      {
        "ref": 5,
        "start": 423,
        "end": 436,
        "text": "kv_lease_duration 默认 120 秒，两端配置相同的整数且至少 6 秒。心跳间隔为 duration // 6，续租窗口为 duration × 2 // 3；默认分别是 20 秒、80 秒。",
        "heading": "心跳独立于 Scheduler 调度与模型前向",
        "after": "独立线程发送心跳。P 将到期时间延长到“原到期时间”和“收到心跳后再过 80 秒”中的较晚者；这不是每轮模型计算都加 120 秒。"
      }
    ],
    "refs": [
      {
        "repo": 1,
        "file": "examples/disaggregated_prefill_v1/load_balance_proxy_server_example.py",
        "start": 872,
        "end": 874,
        "label": "代理先向 P 发出短请求"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 659,
        "end": 672,
        "label": "P 保留源块并登记租约"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 674,
        "end": 684,
        "label": "P 返回请求级 KV 描述"
      },
      {
        "repo": 1,
        "file": "examples/disaggregated_prefill_v1/load_balance_proxy_server_example.py",
        "start": 1021,
        "end": 1024,
        "label": "代理把元数据带给 D"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 459,
        "end": 470,
        "label": "D 入队后登记心跳，不必等到开始模型计算"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 423,
        "end": 436,
        "label": "心跳独立于 Scheduler 调度与模型前向"
      }
    ]
  },
  {
    "title": "D 拉取 KV，收到完成报告后继续生成",
    "owner": "D Scheduler → D MooncakePullConnectorWorker → NPU / P KV",
    "context": "以普通全注意力、PP=PCP=DCP=1、P/D TP 相同且 KV heads 不复制为例：TP=2 时 D0 读取 P0 对应分片，D1 读取 P1。真实配对由 KV head 与并行布局决定，不由 uni/mp 的名字决定。",
    "points": [
      {
        "ref": 0,
        "start": 571,
        "end": 577,
        "text": "连接器向 vLLM Scheduler 报告可从远端补齐的 token 数，并返回异步加载标志。Scheduler 先为这些位置分配 D 端的目标块。",
        "heading": "报告远端命中与异步加载需求"
      },
      {
        "ref": 1,
        "start": 560,
        "end": 568,
        "text": "D 把请求、本地目标块和远端 token 数登记为待接收任务。随后 build_connector_meta 将它们随调度计划交给 Worker。",
        "heading": "登记本地目标块"
      },
      {
        "ref": 2,
        "start": 1513,
        "end": 1517,
        "text": "D Worker 根据 remote_engine_id 分组，把任务放入接收线程。默认 pull_transfer_mode=\"request\"，请求独立完成；\"batch\" 模式会按生产端引擎批量提交并等待批内完成。",
        "heading": "Worker 启动后台拉取"
      },
      {
        "ref": 3,
        "start": 619,
        "end": 626,
        "text": "对比本地与远端 KV head 区间，选择覆盖本地所需数据的远端 rank。TP 不对称、head 复制或上下文并行时，配对可以不止一对一。",
        "heading": "按 KV 布局选择远端分片"
      },
      {
        "ref": 4,
        "start": 1327,
        "end": 1333,
        "text": "传输线程按源地址、目标地址和字节长度调用 batch_transfer_sync_read。控制请求由 D 发起，KV 字节从 P 的设备缓存流向 D 的设备缓存。",
        "heading": "执行设备间 KV READ"
      },
      {
        "ref": 5,
        "start": 173,
        "end": 183,
        "text": "D Worker 将完成的请求放进 finished_recving；失败还会标记 failed_recving，不能把一次失败的读取当成有效缓存命中。",
        "heading": "Worker 上报接收结果"
      },
      {
        "ref": 6,
        "start": 160,
        "end": 167,
        "text": "D 使用 uni 时直接处理本地 Worker 报告；使用 mp 且启用 KV 聚合时，按所需完成报告数累计。示例 TP=2 需两个分片都完成，D0 完成而 D1 未完成时，请求继续等。",
        "heading": "uni 直接返回，mp 汇总各 Worker 完成状态"
      },
      {
        "ref": 7,
        "start": 3847,
        "end": 3852,
        "text": "远端 KV 未就绪的请求仍在等待队列中，调度器跳过它并考察其他请求。收到接收完成状态后才能继续推进。",
        "heading": "接收完成前不进入普通计算"
      },
      {
        "ref": 8,
        "start": 3838,
        "end": 3842,
        "text": "普通文本完整命中时，vLLM 留出最后一个 prompt 位置重算，以获取 logits 并采样首个可见 token。之后由 D 自回归生成。",
        "heading": "D 恢复模型计算"
      },
      {
        "ref": 9,
        "start": 1112,
        "end": 1117,
        "text": "代理打开 D 的响应流，转发 D 生成的文字。D 发送完成通知与后续生成可以并行；无需等整段回答结束才释放 P 的源 KV。",
        "heading": "D 的文字经代理返回客户端"
      }
    ],
    "refs": [
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/base_scheduler.py",
        "start": 571,
        "end": 577,
        "label": "报告远端命中与异步加载需求"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 560,
        "end": 568,
        "label": "登记本地目标块"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py",
        "start": 1513,
        "end": 1517,
        "label": "Worker 启动后台拉取"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py",
        "start": 619,
        "end": 626,
        "label": "按 KV 布局选择远端分片"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py",
        "start": 1327,
        "end": 1333,
        "label": "执行设备间 KV READ"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py",
        "start": 173,
        "end": 183,
        "label": "Worker 上报接收结果"
      },
      {
        "repo": 0,
        "file": "vllm/distributed/kv_transfer/kv_connector/utils.py",
        "start": 160,
        "end": 167,
        "label": "uni 直接返回，mp 汇总各 Worker 完成状态"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 3847,
        "end": 3852,
        "label": "接收完成前不进入普通计算"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 3838,
        "end": 3842,
        "label": "D 恢复模型计算"
      },
      {
        "repo": 1,
        "file": "examples/disaggregated_prefill_v1/load_balance_proxy_server_example.py",
        "start": 1112,
        "end": 1117,
        "label": "D 的文字经代理返回客户端"
      }
    ]
  },
  {
    "title": "V2 完成通知与 P 端释放",
    "owner": "D Worker → D Scheduler → P Scheduler → vLLM 释放块",
    "context": "V2 默认 pull 的关键链路：D 侧汇总接收完成 → 调度器侧发送 DONE → P 调度器侧填入 finished_sending → vLLM 回收块。不是 P Worker 主动发送 KV 后再逐卡通知释放。",
    "points": [
      {
        "ref": 0,
        "start": 691,
        "end": 700,
        "text": "D 调度器侧拿到接收完成报告后，移除该请求的心跳登记，按保存的 P 原请求 ID 安排一次完成通知。mp 在此之前完成 Worker 聚合；uni 直接使用本地报告。",
        "heading": "D 汇总完成后，由调度器侧发通知"
      },
      {
        "ref": 1,
        "start": 353,
        "end": 364,
        "text": "D 的控制线程向 P 发送 DONE_RECVING_MSG 和 P 原请求 ID，并等待 ACK。这个消息只传控制信息，不携带 KV 张量。",
        "heading": "D Scheduler → P Scheduler：DONE / ACK"
      },
      {
        "ref": 2,
        "start": 211,
        "end": 220,
        "text": "P 收到完成通知后，从租约集合中移除请求，并把 ID 加入待释放完成队列。控制线程只登记完成，不直接操作 vLLM 的块分配器。",
        "heading": "P 控制线程登记待释放请求"
      },
      {
        "ref": 3,
        "start": 3892,
        "end": 3893,
        "text": "vLLM Scheduler 处理 KV 输出时，先调用连接器的 update_connector_output。V2 在这个 hook 中把调度器侧收到的完成状态接入公共释放流程。",
        "heading": "回到 vLLM 的 Scheduler hook"
      },
      {
        "ref": 4,
        "start": 712,
        "end": 724,
        "text": "P 的 V2 调度器侧连接器取出 DONE 或租约到期产生的完成 ID，补入当前 KVConnectorOutput.finished_sending。uni/mp 都最终经过此 hook；P 的释放条件不是等待每个 P Worker 各报一次发送完成。",
        "heading": "V2 在 P 调度器侧补入 finished_sending"
      },
      {
        "ref": 5,
        "start": 3907,
        "end": 3910,
        "text": "随后 vLLM 遍历 finished_sending，对对应请求调用 _free_blocks，释放活跃引用。启用前缀缓存时，物理块内容是否继续作为缓存保留，由缓存策略决定。",
        "heading": "vLLM 真正回收请求的 KV 块"
      },
      {
        "ref": 6,
        "start": 241,
        "end": 252,
        "text": "租约到期且未续租的请求，也会进入同一个完成队列，随后走相同的 Scheduler 释放路径。租约续期负责保留源块，正常 DONE 负责在传输完成后及时归还。",
        "heading": "租约到期的回收路径"
      }
    ],
    "refs": [
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 691,
        "end": 700,
        "label": "D 汇总完成后，由调度器侧发通知"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 353,
        "end": 364,
        "label": "D Scheduler → P Scheduler：DONE / ACK"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 211,
        "end": 220,
        "label": "P 控制线程登记待释放请求"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 3892,
        "end": 3893,
        "label": "回到 vLLM 的 Scheduler hook"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 712,
        "end": 724,
        "label": "V2 在 P 调度器侧补入 finished_sending"
      },
      {
        "repo": 0,
        "file": "vllm/v1/core/sched/scheduler.py",
        "start": 3907,
        "end": 3910,
        "label": "vLLM 真正回收请求的 KV 块"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 241,
        "end": 252,
        "label": "租约到期的回收路径"
      }
    ]
  },
  {
    "title": "调度补充：等待 KV 时怎样推进请求",
    "owner": "vLLM Scheduler → 异步 KV 等待队列 → Mooncake V2",
    "context": "把远端缓存加载与模型计算分开看：这一轮可以只推进 KV 传输，等数据就绪后再计算新位置。",
    "points": [
      {
        "ref": 2,
        "start": 1094,
        "end": 1106,
        "heading": "先检查请求槽位，再取等待候选",
        "text": "普通计算请求必须同时有运行槽位和 token 预算。接纳上限默认跟随 max_num_seqs；也可用 max_num_active_seqs 单独限制。已有 KV 块的等待请求优先，再从普通／异步 KV 等待队列选候选。running 请求不会因为本轮没执行就自动腾出接纳槽位。"
      },
      {
        "ref": 3,
        "start": 1122,
        "end": 1128,
        "heading": "没就绪：跳过这一条，继续看后面",
        "text": "等待远端 KV、结构化输出 grammar 等条件未满足时，skip_request + continue 会暂存该请求，继续考察后面的候选；本轮结束后再放回相应队列。超过本轮 LoRA 种类限制也可能跳过。因此默认 FCFS 并不意味着一个尚未就绪的请求总会堵住所有后续请求。"
      },
      {
        "ref": 0,
        "start": 1368,
        "end": 1372,
        "heading": "候选就绪后：扣掉可复用的前缀，再算本轮量",
        "text": "等待队列中的请求先检查本地及外部可复用 KV，再用当前 token 数减去可用的已计算位置。普通 Full Attention 中，1000 个 prompt token 若有前 768 个位置可复用，剩余待计算量就是 232，再按本轮预算裁剪。特殊模型若需要回放部分缓存位置，会先修正这个计数。"
      },
      {
        "ref": 4,
        "start": 1107,
        "end": 1116,
        "heading": "PD 特例：计算预算用完，也可能先启动 KV 加载",
        "text": "配置允许时，即使已无运行槽位或 token 预算，仍可从 async_kv_waiting 启动异步 KV 加载；这时只推进传输，不代表加入了模型 forward。已持有 KV 的等待请求会优先被处理，以避免持块请求被新分配请求挡住。"
      },
      {
        "ref": 1,
        "start": 1349,
        "end": 1352,
        "heading": "PD 加载阶段：本轮新增计算量为 0",
        "text": "D 端异步加载远端 KV 的阶段，num_new_tokens 设为 0，表示本轮先处理缓存传输，不安排这条请求的新位置计算。KV 可用后，再根据请求进度计算需要补算的数量。"
      }
    ],
    "refs": [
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
        "start": 1349,
        "end": 1352,
        "label": "PD 补充：等待远端 KV 时，本轮可以算 0 个"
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
        "start": 1107,
        "end": 1116,
        "label": "PD 特例：计算预算用完，也可能先启动 KV 加载"
      }
    ]
  },
  {
    "title": "执行器补充：uni 与 multi 怎样交回传输状态",
    "owner": "Worker → Executor → EngineCore → Scheduler",
    "context": "PD 数据由连接器搬运；执行器交回的是传输完成状态。下面对照 uni 的直接返回与 multi 的聚合路径，再连接到前面的 P 端释放流程。",
    "points": [
      {
        "ref": 0,
        "start": 108,
        "end": 113,
        "text": "uni 的 Worker 对象就在 EngineCore 进程内。UniProcExecutor 调用本地方法取得结果；non_block 路径将普通结果放进 Future，或用 AsyncOutputFuture 等待异步结果。这里没有 Worker 子进程的响应队列。",
        "heading": "本地调用返回，同一进程内取得结果"
      },
      {
        "ref": 1,
        "start": 494,
        "end": 505,
        "text": "启用 KVOutputAggregator 时，Executor 将 output_rank 设为 None，让各 Worker 回包，再执行聚合。它保留指定输出 rank 的模型结果，并合并各 Worker 的连接器状态。",
        "heading": "PD 等连接器场景：收集各 Worker 的状态"
      },
      {
        "ref": 2,
        "start": 160,
        "end": 167,
        "text": "发送完成、接收完成按请求累计报告；达到连接器所需的完成报告数后，才把该请求加入聚合后的完成集合。不是任意一个 Worker 报告完成，就代表整体完成。",
        "heading": "KV 传输完成状态需要汇总"
      },
      {
        "ref": 3,
        "start": 254,
        "end": 267,
        "text": "聚合器构造新的 KVConnectorOutput，写回选定的 ModelRunnerOutput。这里汇总的是传输完成状态、统计和元数据，KV 张量本身仍通过连接器的数据通道传输。uni 则直接返回本地 Worker 的结果，不经过这段多 Worker 聚合。",
        "heading": "重建 connector output 后交回 Core"
      },
      {
        "ref": 4,
        "start": 712,
        "end": 724,
        "heading": "本页 Mooncake V2 pull：P 的释放通知来自调度器侧",
        "text": "D 先汇总 finished_recving，再由 D 调度器侧通知 P。P 的 V2 连接器在 Scheduler hook 中补入 finished_sending，随后释放块；因此不能把 P 的释放简化为各 P Worker 都报告发送完成。"
      }
    ],
    "refs": [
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
        "start": 494,
        "end": 505,
        "label": "PD 等连接器场景：收集各 Worker 的状态"
      },
      {
        "repo": 0,
        "file": "vllm/distributed/kv_transfer/kv_connector/utils.py",
        "start": 160,
        "end": 167,
        "label": "KV 传输完成状态需要汇总"
      },
      {
        "repo": 0,
        "file": "vllm/distributed/kv_transfer/kv_connector/utils.py",
        "start": 254,
        "end": 267,
        "label": "重建 connector output 后交回 Core"
      },
      {
        "repo": 1,
        "file": "vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py",
        "start": 712,
        "end": 724,
        "label": "Mooncake V2 pull 在 P 的调度器侧补入发送完成"
      }
    ]
  }
];
