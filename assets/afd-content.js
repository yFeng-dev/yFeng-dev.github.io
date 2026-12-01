const repos = [{"name": "AFD Plugin", "slug": "afd-plugin", "sha": "87262baa6760fe70a71761e394a4373207dab913"}];
const afdSnippets = {
  "split": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/model_executor/models/deepseek_v2.py",
      "start": 331,
      "end": 338
    },
    "lines": [
      "            else:",
      "                self.mlp = RemoteFFNProxy(layer_idx=layer_idx)",
      "",
      "        elif afd_role == \"ffn\":",
      "            self.self_attn = native.PPMissingLayer()",
      "            if self.compute_gate_on_attention and not self.is_moe_layer:",
      "                self.mlp = native.PPMissingLayer()",
      "            elif self.is_moe_layer:"
    ]
  },
  "a-owner": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/v1/worker/npu/attention_model_runner_v2.py",
      "start": 208,
      "end": 215
    },
    "lines": [
      "class AFDNPUAttentionModelRunnerV2(AFDMetadataProviderMixin, NPUModelRunnerV2):",
      "    \"\"\"Thin AFD seam over native vLLM-Ascend ModelRunnerV2.",
      "",
      "    Native V2 retains request state, input preparation, Attention/KV handling,",
      "    sampling, and output ownership. The inherited AFD metadata methods are",
      "    pure connector/context plumbing and are reused without porting V1's",
      "    execution, dummy, or graph lifecycle methods.",
      "    \"\"\""
    ]
  },
  "f-kv": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/v1/worker/npu/ffn_worker.py",
      "start": 129,
      "end": 136
    },
    "lines": [
      "    def get_kv_cache_spec(self) -> dict[str, KVCacheSpec]:",
      "        return {}",
      "",
      "    def initialize_from_config(self, kv_cache_config: KVCacheConfig) -> None:",
      "        self.cache_config.num_gpu_blocks = kv_cache_config.num_blocks",
      "        self.model_runner.initialize_kv_cache(kv_cache_config)",
      "        self.model_runner.initialize_afd_connector()",
      "        self.start_ffn_server_loop()"
    ]
  },
  "f-execute": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/v1/worker/npu/ffn_worker.py",
      "start": 145,
      "end": 152
    },
    "lines": [
      "    def execute_model(",
      "        self,",
      "        scheduler_output: SchedulerOutput,",
      "    ) -> ModelRunnerOutput | AsyncModelRunnerOutput | None:",
      "        raise RuntimeError(",
      "            \"AFD NPU FFN workers are connector-driven; scheduler-driven \"",
      "            \"execute_model() is not supported.\",",
      "        )"
    ]
  },
  "a-send": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/model_executor/ffn/remote.py",
      "start": 121,
      "end": 131
    },
    "lines": [
      "    def _send_and_receive(",
      "        self,",
      "        hidden_states: torch.Tensor,",
      "        **send_kwargs: torch.Tensor,",
      "    ) -> torch.Tensor:",
      "        stage_idx = self._send(hidden_states, **send_kwargs)",
      "        hidden_states = maybe_apply_dbo_yield(",
      "            hidden_states,",
      "            role=\"attention\",",
      "        )",
      "        return self._receive(hidden_states, stage_idx)"
    ]
  },
  "f-recv": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/v1/worker/npu/ffn_model_runner.py",
      "start": 307,
      "end": 317
    },
    "lines": [
      "                payload = self.connector.recv_attn_output(",
      "                    ubatch_idx=stage_idx,",
      "                    layer_idx=layer_idx,",
      "                    max_num_tokens=self.max_num_tokens,",
      "                    recv_input_ids=recv_input_ids,",
      "                    recv_routing=recv_routing,",
      "                )",
      "                context = payload.context",
      "                metadata = context.metadata",
      "                states = context.states",
      "                hidden_states = payload.hidden_states"
    ]
  },
  "f-compute": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/v1/worker/npu/ffn_model_runner.py",
      "start": 348,
      "end": 358
    },
    "lines": [
      "                    rank_ffn_output = self.model.compute_ffn_output(",
      "                        hidden_states=hidden_states,",
      "                        layer_idx=layer_idx,",
      "                        **ffn_kwargs,",
      "                    )",
      "                    _send_ffn_output(",
      "                        self.connector,",
      "                        rank_ffn_output,",
      "                        context,",
      "                        stage_idx=stage_idx,",
      "                    )"
    ]
  },
  "a-recv": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/model_executor/ffn/remote.py",
      "start": 146,
      "end": 152
    },
    "lines": [
      "    def _receive(self, hidden_states: torch.Tensor, stage_idx: int) -> torch.Tensor:",
      "        \"\"\"Receive the FFN output; a connector may write it into",
      "        ``hidden_states``.\"\"\"",
      "        return self._afd_metadata().connector.recv_ffn_output(",
      "            ref_tensor=hidden_states,",
      "            ubatch_idx=stage_idx,",
      "        )"
    ]
  },
  "entry": {
    "source": {
      "repo": 0,
      "file": "pyproject.toml",
      "start": 50,
      "end": 51
    },
    "lines": [
      "[project.entry-points.\"vllm.general_plugins\"]",
      "afd = \"afd_plugin:register_afd\""
    ]
  },
  "select": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/compat/patches/config_validation.py",
      "start": 196,
      "end": 201
    },
    "lines": [
      "    vllm_config.parallel_config.worker_cls = afd_worker_qualname_for_platform_default(",
      "        afd_config.role,",
      "        platform_worker_qualname,",
      "        is_cuda=current_platform.is_cuda(),",
      "        device_type=current_platform.device_type,",
      "    )"
    ]
  },
  "role-map": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/validation.py",
      "start": 330,
      "end": 335
    },
    "lines": [
      "def expected_npu_worker_qualname(role: str) -> str:",
      "    if role == \"attention\":",
      "        return NPU_ATTENTION_WORKER_FQCN",
      "    if role == \"ffn\":",
      "        return NPU_FFN_WORKER_FQCN",
      "    raise ValueError(f\"unknown AFD role {role!r}\")"
    ]
  },
  "inherit": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/v1/worker/npu/attention_worker.py",
      "start": 41,
      "end": 48
    },
    "lines": [
      "class AFDNPUAttentionWorker(NPUWorker):",
      "    \"\"\"Attention worker that creates an AFD-aware vLLM-Ascend runner.\"\"\"",
      "",
      "    afd_expected_role = \"attention\"",
      "",
      "    def __init__(self, *args: Any, **kwargs: Any) -> None:",
      "        apply_afd_ascend_patches_if_needed()",
      "        super().__init__(*args, **kwargs)"
    ]
  },
  "make-runner": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/v1/worker/npu/attention_worker.py",
      "start": 81,
      "end": 84
    },
    "lines": [
      "        self.model_runner = AFDNPUAttentionModelRunnerV2(",
      "            self.vllm_config,",
      "            self.device,",
      "        )"
    ]
  },
  "f-loop": {
    "source": {
      "repo": 0,
      "file": "afd_plugin/v1/worker/npu/ffn_worker.py",
      "start": 240,
      "end": 256
    },
    "lines": [
      "        while not event.is_set():",
      "            control_plane = self.model_runner.connector.control_plane",
      "            assert control_plane is not None",
      "            payload = control_plane.recv_dp_metadata_list()",
      "            dp_metadata_list = payload.dp_metadata_list",
      "            is_attn_graph_capturing = payload.is_graph_capturing",
      "            is_warmup = payload.is_warmup",
      "            is_profile = payload.is_profile",
      "            is_graph_replaying = payload.is_graph_replaying",
      "",
      "            self.model_runner.execute_ffn_step(",
      "                dp_metadata_list=dp_metadata_list,",
      "                is_graph_capturing=is_attn_graph_capturing,",
      "                is_warmup=is_warmup,",
      "                is_profile=is_profile,",
      "                is_graph_replaying=is_graph_replaying,",
      "            )"
    ]
  }
};
