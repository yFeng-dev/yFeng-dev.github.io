const deepSnippets = {
  "0|pyproject.toml|42|44": [
    "[project.scripts]",
    "vllm = \"vllm.entrypoints.cli.main:main\"",
    ""
  ],
  "0|vllm/config/parallel.py|1274|1281": [
    "        if self.distributed_executor_backend is None and self.world_size_across_dp > 1:",
    "            # We use multiprocessing by default if world_size fits on the",
    "            # current node and we aren't in a ray placement group.",
    "",
    "            from vllm.v1.executor import ray_utils",
    "",
    "            backend: DistributedExecutorBackend = \"mp\"",
    "            ray_found = ray_utils.ray_is_available()"
  ],
  "0|vllm/config/parallel.py|1315|1319": [
    "            self.distributed_executor_backend = backend",
    "            logger.debug(\"Defaulting to use %s for distributed inference\", backend)",
    "",
    "        if self.distributed_executor_backend is None and self.world_size == 1:",
    "            self.distributed_executor_backend = \"uni\""
  ],
  "0|vllm/config/vllm.py|2177|2181": [
    "                \"to True to enable.\"",
    "            )",
    "        current_platform.check_and_update_config(self)",
    "",
    "        # After the platform hook, which has the last word on async scheduling."
  ],
  "0|vllm/engine/arg_utils.py|2269|2276": [
    "        logging_config = self.create_logging_config()",
    "        configure_logging_if_needed(logging_config)",
    "",
    "        current_platform.pre_register_and_update()",
    "",
    "        device_config = DeviceConfig(device=cast(Device, current_platform.device_type))",
    "",
    "        current_platform.validate_environ(self.fail_on_environ_validation)"
  ],
  "0|vllm/engine/arg_utils.py|2919|2927": [
    "        config = VllmConfig(",
    "            model_config=model_config,",
    "            cache_config=cache_config,",
    "            parallel_config=parallel_config,",
    "            scheduler_config=scheduler_config,",
    "            device_config=device_config,",
    "            load_config=load_config,",
    "            offload_config=offload_config,",
    "            attention_config=attention_config,"
  ],
  "0|vllm/engine/arg_utils.py|3290|3295": [
    "        # Initialize plugin to update the parser, for example, The plugin may",
    "        # add a new kind of quantization method to --quantization argument or",
    "        # a new device to --device argument.",
    "        load_general_plugins()",
    "        if not async_args_only:",
    "            parser = EngineArgs.add_cli_args(parser)"
  ],
  "0|vllm/entrypoints/cli/main.py|106|117": [
    "            new_cmds = cmd_module.cmd_init()",
    "        for cmd in new_cmds:",
    "            cmd.subparser_init(subparsers).set_defaults(dispatch_function=cmd.cmd)",
    "            cmds[cmd.name] = cmd",
    "    args = parser.parse_args()",
    "    if args.subparser in cmds:",
    "        cmd = cmds[args.subparser]",
    "        configure_logging_from_args(args)",
    "        cmd.validate(args)",
    "",
    "    if hasattr(args, \"dispatch_function\"):",
    "        args.dispatch_function(args)"
  ],
  "0|vllm/entrypoints/cli/serve.py|147|156": [
    "        if is_multi_port:",
    "            run_dp_supervisor(args)",
    "        elif args.api_server_count < 1:",
    "            run_headless(args)",
    "        elif args.api_server_count > 1 or rust_frontend_path:",
    "            run_multi_api_server(args)",
    "        else:",
    "            # Single API server (this process).",
    "            args.api_server_count = None",
    "            uvloop.run(run_server(args))"
  ],
  "0|vllm/entrypoints/launchers/api_server/app_state.py|90|93": [
    "    state.online_renderer = OnlineRenderer(",
    "        model_config=engine_client.model_config,",
    "        renderer=engine_client.renderer,",
    "        request_logger=request_logger,"
  ],
  "0|vllm/entrypoints/launchers/api_server/entry.py|132|143": [
    "    supported_tasks = await engine_client.get_supported_tasks()",
    "    model_config = engine_client.model_config",
    "",
    "    logger.info(\"Supported tasks: %s\", supported_tasks)",
    "    app = build_app(args, supported_tasks, model_config)",
    "    await init_app_state(engine_client, app.state, args, supported_tasks)",
    "",
    "    logger.info(\"Starting vLLM server on %s\", listen_address)",
    "",
    "    return await serve_http(",
    "        app,",
    "        sock=sock,"
  ],
  "0|vllm/entrypoints/launchers/api_server/entry.py|173|176": [
    "    signal.signal(signal.SIGTERM, _interrupt_init)",
    "",
    "    listen_address, sock = setup_server(args, reuse_port=False)",
    "    await run_server_worker(listen_address, sock, args, **uvicorn_kwargs)"
  ],
  "0|vllm/entrypoints/launchers/api_server/entry.py|94|96": [
    "        async_llm = AsyncLLM.from_vllm_config(",
    "            vllm_config=vllm_config,",
    "            usage_context=usage_context,"
  ],
  "0|vllm/entrypoints/openai/chat_completion/api_router.py|59|63": [
    "async def create_chat_completion(request: ChatCompletionRequest, raw_request: Request):",
    "    metrics_header_format = raw_request.headers.get(",
    "        ENDPOINT_LOAD_METRICS_FORMAT_HEADER_LABEL, \"\"",
    "    )",
    "    handler = chat(raw_request)"
  ],
  "0|vllm/entrypoints/openai/chat_completion/api_router.py|67|67": [
    "    generator = await handler.create_chat_completion(request, raw_request)"
  ],
  "0|vllm/entrypoints/openai/chat_completion/api_router.py|82|85": [
    "    return StreamingResponse(",
    "        content=with_sse_keep_alive(generator, float(keep_alive_interval)),",
    "        media_type=\"text/event-stream\",",
    "    )"
  ],
  "0|vllm/entrypoints/openai/chat_completion/serving.py|288|288": [
    "        return await self.online_renderer.render_chat(request, tok_params=tok_params)"
  ],
  "0|vllm/entrypoints/openai/chat_completion/serving.py|411|415": [
    "                generator = self.engine_client.generate(",
    "                    engine_input,",
    "                    sampling_params,",
    "                    sub_request_id,",
    "                    lora_request=lora_request,"
  ],
  "0|vllm/entrypoints/openai/chat_completion/serving.py|430|434": [
    "        if request.stream:",
    "            return self.chat_completion_stream_generator(",
    "                request,",
    "                result_generator,",
    "                request_id,"
  ],
  "0|vllm/entrypoints/openai/chat_completion/serving.py|512|520": [
    "                    data = chunk.model_dump_json(",
    "                        exclude_unset=True, exclude_none=not chunk.choices",
    "                    )",
    "                yield f\"data: {data}\\n\\n\"",
    "        except Exception as e:",
    "            logger.exception(\"Error serializing chat completion stream.\")",
    "            data = self.create_streaming_error_response(e)",
    "            yield f\"data: {data}\\n\\n\"",
    "        yield \"data: [DONE]\\n\\n\""
  ],
  "0|vllm/model_executor/model_loader/base_loader.py|139|147": [
    "        target_device = torch.device(load_device)",
    "        with set_default_torch_dtype(model_config.dtype):",
    "            with target_device:",
    "                time_before_load = time.perf_counter()",
    "                model = self.create_model(",
    "                    vllm_config=vllm_config,",
    "                    model_config=model_config,",
    "                    prefix=prefix,",
    "                )"
  ],
  "0|vllm/model_executor/model_loader/base_loader.py|174|180": [
    "                # Process weights into kernel format. Note that when using online",
    "                # quantization, weights are (typically) quantized as they are loaded.",
    "                if _has_online_quant(model):",
    "                    finalize_layerwise_processing(model, model_config)",
    "",
    "                process_weights_after_loading(model, model_config, target_device)",
    "                log_online_quantization_time(vllm_config)"
  ],
  "0|vllm/model_executor/model_loader/default_loader.py|565|570": [
    "        self._init_mm_encoder_only_weight_filter(model, model_config)",
    "",
    "        loaded_weights = model.load_weights(self.get_all_weights(model_config, model))",
    "",
    "        self.counter_after_loading_weights = time.perf_counter()",
    "        logger.info_once("
  ],
  "0|vllm/model_executor/models/qwen3.py|222|232": [
    "        qkv, _ = self.qkv_proj(hidden_states)",
    "        q, k, v = qkv.split([self.q_size, self.kv_size, self.kv_size], dim=-1)",
    "        if self.qk_norm:",
    "            q_by_head = self.q_norm(q.view(*q.shape[:-1], -1, self.head_dim))",
    "            q = q_by_head.view(q.shape)",
    "            k_by_head = self.k_norm(k.view(*k.shape[:-1], -1, self.head_dim))",
    "            k = k_by_head.view(k.shape)",
    "        q, k = self.rotary_emb(positions, q, k)",
    "        attn_output = self.attn(q, k, v)",
    "        output, _ = self.o_proj(attn_output)",
    "        return output"
  ],
  "0|vllm/platforms/__init__.py|250|250": [
    "    platform_plugins = load_plugins_by_group(PLATFORM_PLUGINS_GROUP)"
  ],
  "0|vllm/platforms/__init__.py|315|321": [
    "        global _current_platform",
    "        if _current_platform is None:",
    "            platform_cls_qualname = resolve_current_platform_cls_qualname()",
    "            _current_platform = resolve_obj_by_qualname(platform_cls_qualname)()",
    "            global _init_trace",
    "            _init_trace = \"\".join(traceback.format_stack())",
    "        return _current_platform"
  ],
  "0|vllm/renderers/base.py|1450|1453": [
    "        rendered = [",
    "            self.render_messages_async(conversation, chat_params)",
    "            for conversation in conversations",
    "        ]"
  ],
  "0|vllm/renderers/base.py|1461|1461": [
    "        tok_prompts = await self.tokenize_prompts_async(dict_prompts, tok_params)"
  ],
  "0|vllm/renderers/base.py|792|793": [
    "        if \"prompt_token_ids\" not in prompt and \"prompt_embeds\" not in prompt:",
    "            if not isinstance(prompt.get(\"prompt\"), str):"
  ],
  "0|vllm/utils/import_utils.py|121|123": [
    "    module_name, obj_name = qualname.rsplit(\".\", 1)",
    "    module = importlib.import_module(module_name)",
    "    return getattr(module, obj_name)"
  ],
  "0|vllm/v1/core/sched/output.py|245|260": [
    "class SchedulerOutput:",
    "    # list of the requests that are scheduled for the first time.",
    "    # We cache the request's data in each worker process, so that we don't",
    "    # need to re-send it every scheduling step.",
    "    scheduled_new_reqs: list[NewRequestData]",
    "    # list of the requests that have been scheduled before.",
    "    # Since the request's data is already cached in the worker processes,",
    "    # we only send the diff to minimize the communication cost.",
    "    scheduled_cached_reqs: CachedRequestData",
    "",
    "    # req_id -> num_scheduled_tokens",
    "    # Number of tokens scheduled for each request.",
    "    num_scheduled_tokens: dict[str, int]",
    "    # Total number of tokens scheduled for all requests.",
    "    # Equal to sum(num_scheduled_tokens.values())",
    "    total_num_scheduled_tokens: int"
  ],
  "0|vllm/v1/core/sched/request_queue.py|76|85": [
    "class FCFSRequestQueue(deque[Request], RequestQueue):",
    "    \"\"\"A first-come-first-served queue that supports deque operations.\"\"\"",
    "",
    "    def add_request(self, request: Request) -> None:",
    "        \"\"\"Add a request to the queue according to FCFS policy.\"\"\"",
    "        self.append(request)",
    "",
    "    def pop_request(self) -> Request:",
    "        \"\"\"Pop a request from the queue according to FCFS policy.\"\"\"",
    "        return self.popleft()"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1013|1016": [
    "            req_to_new_blocks[request_id] = new_blocks",
    "            num_scheduled_tokens[request_id] = num_new_tokens",
    "            token_budget -= num_new_tokens",
    "            input_budget -= num_new_tokens + draft_slots"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1064|1067": [
    "        # Next, schedule the WAITING requests.",
    "        if not preempted_reqs and self._pause_state != PauseState.PAUSED_ALL:",
    "            if self.cache_aware_window and not defer_prefills:",
    "                self._reorder_waiting_by_cached_prefix()"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1094|1106": [
    "            while True:",
    "                # Paused streaming sessions (WAITING_FOR_STREAMING_REQ) are not",
    "                # in `running` but still hold a model-runner request slot.",
    "                num_running = len(self.running) + self.num_waiting_for_streaming_input",
    "                loads_only = (",
    "                    num_running >= self.max_num_active_reqs or token_budget <= 0",
    "                )",
    "                if not loads_only:",
    "                    # Requests holding KV blocks are always drained first, and are",
    "                    # the only ones admitted under PAUSED_NEW (e.g. async KV loads).",
    "                    request_queue = self.kv_holding_waiting",
    "                    if not request_queue and self._pause_state == PauseState.UNPAUSED:",
    "                        request_queue = self._next_waiting_queue(take_async_kv)"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1122|1128": [
    "                request = request_queue.peek_request()",
    "                request_id = request.request_id",
    "",
    "                ready_to_schedule = self._handle_blocked_waiting_request(request)",
    "                if not ready_to_schedule:",
    "                    skip_request(request_queue)",
    "                    continue"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1368|1372": [
    "                    # Number of tokens to be scheduled.",
    "                    # We use `request.num_tokens` instead of",
    "                    # `request.num_prompt_tokens` to consider the resumed",
    "                    # requests, which have output tokens.",
    "                    num_new_tokens = request.num_tokens - num_computed_tokens"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1401|1412": [
    "                    # chunked prefill has to be enabled explicitly to allow",
    "                    # pooling requests to be chunked",
    "                    if (",
    "                        not self.scheduler_config.enable_chunked_prefill",
    "                        and num_new_tokens > request_token_budget",
    "                        and not self.is_mm_encoder_only",
    "                    ):",
    "                        # If chunked_prefill is disabled,",
    "                        # we can stop the scheduling here.",
    "                        break",
    "",
    "                    num_new_tokens = min(num_new_tokens, request_token_budget)"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1532|1539": [
    "                if new_blocks is None:",
    "                    # The request cannot be scheduled.",
    "",
    "                    # NOTE: we need to untouch the request from the encode cache",
    "                    # manager",
    "                    if request.has_encoder_inputs:",
    "                        self.encoder_cache_manager.free(request)",
    "                    break"
  ],
  "0|vllm/v1/core/sched/scheduler.py|156|160": [
    "        self.max_num_scheduled_tokens = (",
    "            self.scheduler_config.max_num_scheduled_tokens",
    "            if self.scheduler_config.max_num_scheduled_tokens is not None",
    "            else self.scheduler_config.max_num_batched_tokens",
    "        )"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1620|1622": [
    "                request = request_queue.pop_request()",
    "                self.deferred_waiting.discard(request)",
    "                self.running.append(request)"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1644|1646": [
    "                num_scheduled_tokens[request_id] = num_new_tokens",
    "                token_budget -= num_new_tokens",
    "                input_budget -= num_new_tokens + draft_slots"
  ],
  "0|vllm/v1/core/sched/scheduler.py|3021|3028": [
    "        stopped = False",
    "        for num_new, output_token_id in enumerate(new_token_ids, 1):",
    "            request.append_output_token_ids(output_token_id)",
    "",
    "            # Check for stop and update request state.",
    "            # This must be called before we make the EngineCoreOutput.",
    "            stopped = check_stop(request, self.max_model_len)",
    "            if stopped:"
  ],
  "0|vllm/v1/core/sched/scheduler.py|805|810": [
    "        # First, schedule the RUNNING requests.",
    "        req_index = 0",
    "        while req_index < len(self.running) and token_budget > 0:",
    "            request = self.running[req_index]",
    "            if input_budget <= draft_slots:",
    "                break"
  ],
  "0|vllm/v1/core/sched/scheduler.py|837|841": [
    "            num_new_tokens = (",
    "                request.num_tokens_with_spec",
    "                + request.num_output_placeholders",
    "                - request.num_computed_tokens",
    "            )"
  ],
  "0|vllm/v1/core/sched/scheduler.py|842|846": [
    "            if 0 < long_prefill_token_threshold < num_new_tokens:",
    "                num_new_tokens = long_prefill_token_threshold",
    "            num_new_tokens = min(",
    "                num_new_tokens, token_budget, input_budget - draft_slots",
    "            )"
  ],
  "0|vllm/v1/core/sched/scheduler.py|850|855": [
    "            num_new_tokens = min(",
    "                num_new_tokens,",
    "                self.max_model_len",
    "                - request.num_computed_tokens",
    "                - self.num_sampled_tokens_per_step,",
    "            )"
  ],
  "0|vllm/v1/core/sched/scheduler.py|912|920": [
    "                    new_blocks = self.kv_cache_manager.allocate_slots(",
    "                        request,",
    "                        num_new_tokens,",
    "                        num_lookahead_tokens=self.num_lookahead_tokens,",
    "                    )",
    "",
    "                    if new_blocks is not None:",
    "                        # The request can be scheduled.",
    "                        break"
  ],
  "0|vllm/v1/core/sched/scheduler.py|928|936": [
    "                    # The request cannot be scheduled.",
    "                    # Preempt the lowest-priority request.",
    "                    if self.policy == SchedulingPolicy.PRIORITY:",
    "                        preempted_req = max(",
    "                            self.running,",
    "                            key=lambda r: (r.priority, r.arrival_time),",
    "                        )",
    "                    else:",
    "                        preempted_req = self.running[-1]"
  ],
  "0|vllm/v1/core/single_type_kv_cache_manager.py|411|422": [
    "        # Touch the computed blocks to make sure they won't be evicted.",
    "        if self.enable_caching:",
    "            self.block_pool.touch(new_computed_blocks)",
    "        else:",
    "            assert not any(new_computed_blocks), (",
    "                \"Computed blocks should be empty when prefix caching is disabled\"",
    "            )",
    "",
    "        # Skip blocks are padded with null blocks.",
    "        req_blocks.extend([self._null_block] * num_skipped_blocks)",
    "        # Add the remaining computed blocks.",
    "        req_blocks.extend(new_computed_blocks)"
  ],
  "0|vllm/v1/core/single_type_kv_cache_manager.py|504|512": [
    "        cow_blocks: list[KVCacheBlock] = []",
    "        if request_id in self._partial_hit_reqs:",
    "            # Partial hit: redirect the shared tail to a private CoW block.",
    "            # Replacing in place keeps the length-based allocation below",
    "            # correct; the extra block was reserved by",
    "            # get_num_blocks_to_allocate.",
    "            block_idx, source_block = self._partial_hit_reqs.pop(request_id)",
    "            cow_block = self.block_pool.get_new_blocks(1)[0]",
    "            self._apply_cow(request_id, block_idx, source_block, cow_block)"
  ],
  "0|vllm/v1/core/single_type_kv_cache_manager.py|516|529": [
    "        req_blocks = self.req_to_blocks[request_id]",
    "        # The nulls are new block-table entries the worker must append too.",
    "        null_blocks = [self._null_block] * max(",
    "            self._num_unbacked_leading_blocks(num_tokens_main_model) - len(req_blocks),",
    "            0,",
    "        )",
    "        req_blocks.extend(null_blocks)",
    "        num_required_blocks = cdiv(num_tokens, self.block_size)",
    "        num_new_blocks = num_required_blocks - len(req_blocks)",
    "        if num_new_blocks <= 0:",
    "            return null_blocks + cow_blocks",
    "        else:",
    "            new_blocks = self.block_pool.get_new_blocks(num_new_blocks)",
    "            req_blocks.extend(new_blocks)"
  ],
  "0|vllm/v1/engine/async_llm.py|170|174": [
    "        self.renderer = renderer = renderer_from_config(self.vllm_config)",
    "",
    "        # Convert EngineInput --> EngineCoreRequest.",
    "        self.input_processor = InputProcessor(self.vllm_config, renderer)",
    ""
  ],
  "0|vllm/v1/engine/async_llm.py|182|189": [
    "        # Converts EngineCoreOutputs --> RequestOutput.",
    "        self.output_processor = OutputProcessor(",
    "            renderer.tokenizer,",
    "            collect_stats=self.collect_stats,",
    "            stream_interval=self.vllm_config.scheduler_config.stream_interval,",
    "            tracing_enabled=tracing_endpoint is not None,",
    "            admission_stats=self.admission_stats,",
    "        )"
  ],
  "0|vllm/v1/engine/async_llm.py|191|204": [
    "        # EngineCore (starts the engine in background process).",
    "        # Hand the renderer to the client so it can start the frontend MM",
    "        # warmup only after engine-core fork (the why is in",
    "        # BaseRenderer.start_mm_warmup_in_background). The warmup is joined",
    "        # by reset_mm_cache / warmup / shutdown.",
    "        self.engine_core = EngineCoreClient.make_async_mp_client(",
    "            vllm_config=vllm_config,",
    "            executor_class=executor_class,",
    "            collect_stats=self.collect_stats,",
    "            client_addresses=client_addresses,",
    "            client_count=client_count,",
    "            client_index=client_index,",
    "            renderer=renderer,",
    "        )"
  ],
  "0|vllm/v1/engine/async_llm.py|595|600": [
    "",
    "        # Register locally before the first await so concurrent tasks see this request.",
    "        self.output_processor.add_request(request, prompt, parent_req, index, queue)",
    "",
    "        # Add the EngineCoreRequest to EngineCore (separate process).",
    "        await self.engine_core.add_request_async(request)"
  ],
  "0|vllm/v1/engine/async_llm.py|596|600": [
    "        # Register locally before the first await so concurrent tasks see this request.",
    "        self.output_processor.add_request(request, prompt, parent_req, index, queue)",
    "",
    "        # Add the EngineCoreRequest to EngineCore (separate process).",
    "        await self.engine_core.add_request_async(request)"
  ],
  "0|vllm/v1/engine/async_llm.py|811|818": [
    "                out = q.get_nowait() or await q.get()",
    "",
    "                # Note: both OutputProcessor and EngineCore handle their",
    "                # own request cleanup based on finished.",
    "                assert isinstance(out, RequestOutput)",
    "                finished = out.finished",
    "                if out is not STREAM_FINISHED:",
    "                    yield out"
  ],
  "0|vllm/v1/engine/async_llm.py|894|897": [
    "                while True:",
    "                    # 1) Pull EngineCoreOutputs from the EngineCore.",
    "                    outputs = await engine_core.get_output_async()",
    "                    num_outputs = len(outputs.outputs)"
  ],
  "0|vllm/v1/engine/async_llm.py|896|896": [
    "                    outputs = await engine_core.get_output_async()"
  ],
  "0|vllm/v1/engine/async_llm.py|920|926": [
    "                        # 2) Process EngineCoreOutputs.",
    "                        processed_outputs = output_processor.process_outputs(",
    "                            outputs_slice,",
    "                            outputs.timestamp,",
    "                            iteration_stats,",
    "                            weight_version=outputs.weight_version,",
    "                        )"
  ],
  "0|vllm/v1/engine/core.py|1581|1592": [
    "            # Register engine with front-end.",
    "            addresses = self.startup_handshake(",
    "                handshake_socket, local_client, headless, parallel_config_to_update",
    "            )",
    "            yield addresses",
    "",
    "            # Send ready message.",
    "            ready_msg = {",
    "                \"status\": \"READY\",",
    "                \"local\": local_client,",
    "                \"headless\": headless,",
    "            }"
  ],
  "0|vllm/v1/engine/core.py|1582|1592": [
    "            addresses = self.startup_handshake(",
    "                handshake_socket, local_client, headless, parallel_config_to_update",
    "            )",
    "            yield addresses",
    "",
    "            # Send ready message.",
    "            ready_msg = {",
    "                \"status\": \"READY\",",
    "                \"local\": local_client,",
    "                \"headless\": headless,",
    "            }"
  ],
  "0|vllm/v1/engine/core.py|1609|1609": [
    "            handshake_socket.send(msgspec.msgpack.encode(ready_msg))"
  ],
  "0|vllm/v1/engine/core.py|1618|1630": [
    "        # Send registration message.",
    "        handshake_socket.send(",
    "            msgspec.msgpack.encode(",
    "                {",
    "                    \"status\": \"HELLO\",",
    "                    \"local\": local_client,",
    "                    \"headless\": headless,",
    "                }",
    "            )",
    "        )",
    "",
    "        # Receive initialization message.",
    "        logger.debug(\"Waiting for init message from front-end.\")"
  ],
  "0|vllm/v1/engine/core.py|164|168": [
    "",
    "        # Setup Model.",
    "        self.model_executor = executor_class(vllm_config)",
    "        self._pooler_config_logged = False",
    "        if executor_fail_callback is not None:"
  ],
  "0|vllm/v1/engine/core.py|166|166": [
    "        self.model_executor = executor_class(vllm_config)"
  ],
  "0|vllm/v1/engine/core.py|1906|1908": [
    "        # Put EngineCoreOutputs into the output queue.",
    "        for output in outputs.items() if outputs else ():",
    "            self.output_queue.put_nowait(output)"
  ],
  "0|vllm/v1/engine/core.py|200|212": [
    "        scheduler_block_size, hash_block_size = resolve_kv_cache_block_sizes(",
    "            kv_cache_config, vllm_config",
    "        )",
    "",
    "        self.scheduler: SchedulerInterface = Scheduler(",
    "            vllm_config=vllm_config,",
    "            kv_cache_config=kv_cache_config,",
    "            structured_output_manager=self.structured_output_manager,",
    "            include_finished_set=include_finished_set,",
    "            collect_stats=self.collect_stats,",
    "            block_size=scheduler_block_size,",
    "            hash_block_size=hash_block_size,",
    "        )"
  ],
  "0|vllm/v1/engine/core.py|2386|2390": [
    "                buffer = reuse_buffers.pop() if reuse_buffers else bytearray()",
    "                buffers = encoder.encode_into(outputs, buffer)",
    "                tracker = self._send_msg_tracking_payload(",
    "                    sockets[client_index], buffers",
    "                )"
  ],
  "0|vllm/v1/engine/core.py|337|342": [
    "                )",
    "            else:",
    "                # Profiles the peak memory usage of the model to determine how",
    "                # much memory can be allocated for kv cache.",
    "                available_gpu_memory = self.model_executor.determine_available_memory()",
    "                self.available_gpu_memory_for_kv_cache = available_gpu_memory[0]"
  ],
  "0|vllm/v1/engine/core.py|352|356": [
    "        kv_cache_configs = get_kv_cache_configs(",
    "            vllm_config, layer_configs, available_gpu_memory, global_kv_cache_groups",
    "        )",
    "        for kv_cache_config in kv_cache_configs:",
    "            kv_cache_config.kv_cache_layout = vllm_config.cache_config.kv_cache_layout"
  ],
  "0|vllm/v1/engine/core.py|407|410": [
    "        self.model_executor.initialize_from_config(kv_cache_configs)",
    "        compilation_times = []",
    "        if not envs.VLLM_ELASTIC_EP_SCALE_UP_LAUNCH:",
    "            compilation_times = self.model_executor.compile_or_warm_up_model()"
  ],
  "0|vllm/v1/engine/core.py|719|722": [
    "        scheduler_output = self.scheduler.schedule(self._should_throttle_prefills())",
    "        if scheduler_output.total_num_scheduled_tokens > 0:",
    "            self.num_executed_steps += 1",
    "        future = self.model_executor.execute_model(scheduler_output, non_block=True)"
  ],
  "0|vllm/v1/engine/core.py|722|727": [
    "        future = self.model_executor.execute_model(scheduler_output, non_block=True)",
    "        grammar_output = self.scheduler.get_grammar_bitmask(scheduler_output)",
    "        with self.log_error_detail(scheduler_output):",
    "            model_output = self._wait_for_output(future)",
    "            if model_output is None:",
    "                model_output = self.model_executor.sample_tokens(grammar_output)"
  ],
  "0|vllm/v1/engine/core.py|733|735": [
    "        engine_core_outputs = self.scheduler.update_from_output(",
    "            scheduler_output, model_output",
    "        )"
  ],
  "0|vllm/v1/engine/core_client.py|1310|1314": [
    "        assert self.outputs_queue is not None",
    "        outputs = await self.outputs_queue.get()",
    "        if isinstance(outputs, Exception):",
    "            raise self._format_exception(outputs) from None",
    "        return outputs"
  ],
  "0|vllm/v1/engine/core_client.py|1374|1377": [
    "    async def add_request_async(self, request: EngineCoreRequest) -> None:",
    "        request.client_index = self.client_index",
    "        await self._send_input(EngineCoreRequestType.ADD, _with_packed_prompt(request))",
    "        self._ensure_output_queue_task()"
  ],
  "0|vllm/v1/engine/core_client.py|731|735": [
    "                with launch_core_engines(",
    "                    vllm_config, executor_class, collect_stats, addresses",
    "                ) as engine_launch:",
    "                    self.resources.coordinator = engine_launch.coordinator",
    "                    self.resources.engine_manager = engine_launch.engine_manager"
  ],
  "0|vllm/v1/engine/core_client.py|739|746": [
    "                    # Engine-core processes have now all been forked/started",
    "                    # (CoreEngineProcManager.proc.start()). It is now safe to",
    "                    # launch the frontend background MM warmup: it must not",
    "                    # run while fork() is in flight (a live thread holding a",
    "                    # lock would deadlock the forked child), but the",
    "                    # engine-core model load (minutes) that follows is exactly",
    "                    # what the warmup should overlap with.",
    "                    self._start_mm_warmup()"
  ],
  "0|vllm/v1/engine/core_client.py|884|892": [
    "    def _apply_ready_response(self, payload: bytes) -> None:",
    "        \"\"\"Decode an EngineCoreReadyResponse and sync any post-initialization",
    "        config changes (e.g. auto-fitted max_model_len) back to the frontend.\"\"\"",
    "        vllm_config = self.vllm_config",
    "        response = (",
    "            msgspec.msgpack.decode(payload, type=EngineCoreReadyResponse)",
    "            if payload",
    "            else None",
    "        )"
  ],
  "0|vllm/v1/engine/input_processor.py|579|588": [
    "        return EngineCoreRequest(",
    "            request_id=request_id,",
    "            prompt_token_ids=prompt_token_ids,",
    "            prompt_embeds=prompt_embeds,",
    "            prompt_is_token_ids=prompt_is_token_ids,",
    "            mm_features=mm_features,",
    "            sampling_params=sampling_params,",
    "            pooling_params=pooling_params,",
    "            arrival_time=arrival_time,",
    "            lora_request=lora_request,"
  ],
  "0|vllm/v1/engine/output_processor.py|851|855": [
    "                # 2) Detokenize the token ids into text and perform stop checks.",
    "                num_prev_tokens = req_state.detokenizer.num_output_tokens()",
    "                stop_string = req_state.detokenizer.update(",
    "                    new_token_ids, finish_reason == FinishReason.STOP",
    "                )"
  ],
  "0|vllm/v1/engine/output_processor.py|853|861": [
    "                stop_string = req_state.detokenizer.update(",
    "                    new_token_ids, finish_reason == FinishReason.STOP",
    "                )",
    "                if stop_string:",
    "                    finish_reason = FinishReason.STOP",
    "                    stop_reason = stop_string",
    "                    self._trim_surplus_tokens(",
    "                        req_state, engine_core_output, num_prev_tokens",
    "                    )"
  ],
  "0|vllm/v1/engine/output_processor.py|885|891": [
    "            ):",
    "                if streaming_chunk_boundary:",
    "                    request_output.finished = False",
    "",
    "                if req_state.queue is not None:",
    "                    # AsyncLLM: put into queue for handling by generate().",
    "                    req_state.queue.put(request_output)"
  ],
  "0|vllm/v1/engine/utils.py|1382|1389": [
    "        # Start local engines.",
    "        if local_engine_count:",
    "            local_engine_manager = CoreEngineProcManager(",
    "                vllm_config=vllm_config,",
    "                executor_class=executor_class,",
    "                collect_stats=collect_stats,",
    "                handshake_address=handshake_address,",
    "                client_handshake_address=client_handshake_address,"
  ],
  "0|vllm/v1/engine/utils.py|1406|1417": [
    "        launch = CoreEngineLaunch(",
    "            local_engine_manager, coordinator, addresses, tensor_queue",
    "        )",
    "        yield launch",
    "        wait_for_engine_startup(",
    "            handshake_socket,",
    "            engines_to_handshake,",
    "            parallel_config,",
    "            dp_size > 1 and vllm_config.model_config.is_moe,",
    "            vllm_config.cache_config,",
    "            launch,",
    "        )"
  ],
  "0|vllm/v1/engine/utils.py|1563|1569": [
    "            init_message = msgspec.msgpack.encode(",
    "                EngineHandshakeMetadata(",
    "                    addresses=launch.addresses,",
    "                    parallel_config=parallel_config_payload,",
    "                )",
    "            )",
    "            handshake_socket.send_multipart((eng_identity, init_message), copy=False)"
  ],
  "0|vllm/v1/engine/utils.py|301|309": [
    "            # Start EngineCore in background process.",
    "            local_dp_ranks.append(local_index)",
    "            self.processes.append(",
    "                context.Process(",
    "                    target=EngineCoreProc.run_engine_core,",
    "                    name=f\"EngineCore_DP{global_index}\" if is_dp else \"EngineCore\",",
    "                    kwargs=common_kwargs",
    "                    | {\"dp_rank\": global_index, \"local_dp_rank\": local_index},",
    "                )"
  ],
  "0|vllm/v1/engine/utils.py|352|352": [
    "                        proc.start()"
  ],
  "0|vllm/v1/executor/abstract.py|82|89": [
    "        elif distributed_executor_backend == \"mp\":",
    "            from vllm.v1.executor.multiproc_executor import MultiprocExecutor",
    "",
    "            executor_class = MultiprocExecutor",
    "        elif distributed_executor_backend == \"uni\":",
    "            from vllm.v1.executor.uniproc_executor import UniProcExecutor",
    "",
    "            executor_class = UniProcExecutor"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|1159|1162": [
    "        else:",
    "            result = (WorkerProc.ResponseStatus.SUCCESS, output)",
    "        if (response_mq := self.worker_response_mq) is not None:",
    "            response_mq.enqueue(result)"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|1194|1197": [
    "        while True:",
    "            with get_watch_dog().disable():",
    "                rpc_request = self.rpc_broadcast_mq.dequeue(indefinite=True)",
    "            self._execute_worker_rpc(rpc_request)"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|1205|1208": [
    "        method, args, kwargs, output_rank = rpc_request",
    "        try:",
    "            if isinstance(method, str):",
    "                func = getattr(self.worker, method)"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|1214|1214": [
    "            output = func(*args, **kwargs)"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|1220|1221": [
    "            if output_rank is None or self.rank == output_rank:",
    "                self.handle_output(output)"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|246|263": [
    "            if self._can_start_workers_concurrently(inherited_fds):",
    "                # Start workers in parallel to overlap their slow spawn imports.",
    "                self._start_workers_concurrently(start_worker, unready_workers)",
    "            else:",
    "                for local_rank in range(self.local_world_size):",
    "                    unready_worker_handle = start_worker(local_rank)",
    "                    unready_workers.append(unready_worker_handle)",
    "                    if inherited_fds is not None:",
    "                        death_writer = unready_worker_handle.death_writer",
    "                        assert death_writer is not None",
    "                        inherited_fds.append(death_writer.fileno())",
    "                        inherited_fds.append(unready_worker_handle.ready_pipe.fileno())",
    "",
    "            # Workers must be created before wait_for_ready to avoid",
    "            # deadlock, since worker.init_device() does a device sync.",
    "",
    "            # Wait for all local workers to be ready.",
    "            self.workers = WorkerProc.wait_for_ready(unready_workers)"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|517|517": [
    "        self.rpc_broadcast_mq.enqueue((send_method, args, kwargs, output_rank))"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|519|532": [
    "        response_mqs: Sequence[MessageQueue] = self.response_mqs",
    "        if output_rank is not None:",
    "            response_mqs = (response_mqs[output_rank],)",
    "",
    "        def get_response():",
    "            responses = []",
    "            has_failure = False",
    "",
    "            for mq in response_mqs:",
    "                dequeue_timeout = (",
    "                    None if deadline is None else max(0.0, deadline - time.monotonic())",
    "                )",
    "                try:",
    "                    status, result = mq.dequeue(timeout=dequeue_timeout)"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|684|686": [
    "    def _get_output_rank(self) -> int:",
    "        # Only returns ModelRunnerOutput from TP rank=0 and PP rank=-1",
    "        # (the first TP worker of the last PP stage)."
  ],
  "0|vllm/v1/executor/multiproc_executor.py|794|794": [
    "        wrapper = WorkerWrapperBase(rpc_rank=local_rank, global_rank=rank)"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|815|815": [
    "        self.worker.init_device()"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|823|823": [
    "            self.worker.load_model()"
  ],
  "0|vllm/v1/executor/uniproc_executor.py|108|113": [
    "        try:",
    "            result = run_method(self.driver_worker, method, args, kwargs)",
    "            if isinstance(result, AsyncModelRunnerOutput):",
    "                return AsyncOutputFuture(result, single_value)",
    "            future = Future[Any]()",
    "            future.set_result(result if single_value else [result])"
  ],
  "0|vllm/v1/executor/uniproc_executor.py|109|109": [
    "            result = run_method(self.driver_worker, method, args, kwargs)"
  ],
  "0|vllm/v1/executor/uniproc_executor.py|122|127": [
    "        output = self.collective_rpc(",
    "            \"execute_model\",",
    "            args=(scheduler_output,),",
    "            non_block=non_block,",
    "            single_value=True,",
    "        )"
  ],
  "0|vllm/v1/executor/uniproc_executor.py|54|54": [
    "        self.driver_worker = WorkerWrapperBase(rpc_rank=0)"
  ],
  "0|vllm/v1/executor/uniproc_executor.py|56|59": [
    "        kwargs = dict(",
    "            vllm_config=self.vllm_config,",
    "            local_rank=local_rank,",
    "            rank=rank,"
  ],
  "0|vllm/v1/executor/uniproc_executor.py|65|75": [
    "        # Set net device env vars for the worker if VLLM_GPU_NIC_PCIE_MAPPING is set",
    "        set_worker_net_device(local_rank, self.vllm_config)",
    "",
    "        self.driver_worker.init_worker(all_kwargs=[kwargs])",
    "        self.driver_worker.init_device()",
    "",
    "        if envs.VLLM_ELASTIC_EP_SCALE_UP_LAUNCH:",
    "            self.driver_worker.elastic_ep_execute(\"load_model\")",
    "        else:",
    "            self.driver_worker.load_model()",
    "        current_platform.update_block_size_for_backend(self.vllm_config)"
  ],
  "0|vllm/v1/executor/uniproc_executor.py|68|68": [
    "        self.driver_worker.init_worker(all_kwargs=[kwargs])"
  ],
  "0|vllm/v1/request.py|337|343": [
    "    @property",
    "    def num_tokens(self) -> int:",
    "        return len(self._all_token_ids)",
    "",
    "    @property",
    "    def num_tokens_with_spec(self) -> int:",
    "        return len(self._all_token_ids) + len(self.spec_token_ids)"
  ],
  "0|vllm/v1/request.py|414|423": [
    "    def __lt__(self, other: \"Request\") -> bool:",
    "        \"\"\"Compare two requests based on priority, arrival time, and request ID.",
    "        Used in priority scheduling.",
    "        \"\"\"",
    "        if self.priority != other.priority:",
    "            return self.priority < other.priority",
    "        if self.arrival_time != other.arrival_time:",
    "            return self.arrival_time < other.arrival_time",
    "        if self.request_id != other.request_id:",
    "            return self.request_id < other.request_id"
  ],
  "0|vllm/v1/serial_utils.py|499|501": [
    "    elif isinstance(method, str):",
    "        try:",
    "            func = getattr(obj, method)"
  ],
  "0|vllm/v1/serial_utils.py|508|508": [
    "    return func(*args, **kwargs)"
  ],
  "0|vllm/v1/worker/gpu/input_batch.py|377|390": [
    "    num_computed_tokens = tl.load(num_computed_tokens_ptr + req_state_idx)",
    "",
    "    start = tl.load(query_start_loc_ptr + req_id)",
    "    end = tl.load(query_start_loc_ptr + req_id + 1)",
    "    query_len = end - start",
    "",
    "    seq_len = num_computed_tokens + query_len",
    "    tl.store(seq_lens_ptr + req_id, seq_len)",
    "",
    "    for i in tl.range(0, query_len, BLOCK_SIZE):",
    "        block = i + tl.arange(0, BLOCK_SIZE)",
    "        mask = block < query_len",
    "        pos = num_computed_tokens + block",
    "        tl.store(pos_ptr + start + block, pos, mask=mask)"
  ],
  "0|vllm/v1/worker/gpu/input_batch.py|438|446": [
    "    # Compute the logits indices.",
    "    block = tl.arange(0, BLOCK_SIZE)",
    "    query_end = tl.load(query_start_loc_ptr + batch_idx + 1)",
    "    logits_start = query_end - num_logits",
    "    tl.store(",
    "        logits_indices_ptr + cu_num_logits_start + block,",
    "        logits_start + block,",
    "        mask=block < num_logits,",
    "    )"
  ],
  "0|vllm/v1/worker/gpu/model_runner.py|1707|1721": [
    "        # Block tables: num_kv_cache_groups x [num_reqs_padded, max_num_blocks].",
    "        block_tables = self.block_tables.gather_block_tables(",
    "            input_batch.idx_mapping,",
    "            num_reqs_padded=input_batch.num_reqs_after_padding,",
    "            num_computed_tokens=self.req_states.num_computed_tokens.gpu,",
    "        )",
    "        # Slot mappings: [num_kv_cache_groups, num_tokens_padded].",
    "        # Kernel pads beyond num_tokens with PAD_SLOT_ID.",
    "        slot_mappings = self.block_tables.compute_slot_mappings(",
    "            input_batch.idx_mapping,",
    "            input_batch.query_start_loc,",
    "            input_batch.positions,",
    "            num_tokens_padded=input_batch.num_tokens_after_padding,",
    "        )",
    "        return block_tables, slot_mappings"
  ],
  "0|vllm/v1/worker/gpu/model_runner.py|1764|1769": [
    "        else:",
    "            sample_hidden_states = hidden_states[input_batch.logits_indices]",
    "            logits = self.model_state.compute_sample_logits(sample_hidden_states)",
    "",
    "        if self.masked_token_ids is not None:",
    "            logits.index_fill_(-1, self.masked_token_ids, float(\"-inf\"))"
  ],
  "0|vllm/v1/worker/gpu/model_runner.py|1765|1766": [
    "            sample_hidden_states = hidden_states[input_batch.logits_indices]",
    "            logits = self.model_state.compute_sample_logits(sample_hidden_states)"
  ],
  "0|vllm/v1/worker/gpu/model_runner.py|1788|1793": [
    "        elif input_batch.num_draft_tokens == 0 or self.rejection_sampler is None:",
    "            assert self.sampler is not None",
    "            sampler_output = self.sampler(logits, input_batch)",
    "        else:",
    "            # Rejection sampling for spec decoding.",
    "            assert self.rejection_sampler is not None"
  ],
  "0|vllm/v1/worker/gpu/model_runner.py|1963|1965": [
    "            input_batch = self.prepare_inputs(",
    "                scheduler_output, batch_req_state, batch_desc, num_active_loras",
    "            )"
  ],
  "0|vllm/v1/worker/gpu/model_runner.py|419|428": [
    "        with DeviceMemoryProfiler() as m:",
    "            model_loader = get_model_loader(self.vllm_config.load_config)",
    "            logger.info_once(\"Loading model from scratch...\")",
    "",
    "            # Capture warmup providers selected while constructing the model.",
    "            with self.jit_warmup_registry.activate():",
    "                self.model = model or model_loader.load_model(",
    "                    vllm_config=self.vllm_config,",
    "                    model_config=self.vllm_config.model_config,",
    "                )"
  ],
  "0|vllm/v1/worker/gpu/model_runner.py|778|785": [
    "        self.block_tables = BlockTables(",
    "            block_sizes=[g.block_size for g in kv_cache_groups],",
    "            max_num_reqs=self.max_num_reqs,",
    "            max_num_batched_tokens=self.max_num_tokens,",
    "            max_num_blocks_per_group=max_num_blocks_per_group,",
    "            device=self.device,",
    "            slot_mapping_enabled=[g.uses_slot_mapping for g in kv_cache_groups],",
    "            dcp_sharded=[g.dcp_sharded for g in kv_cache_groups],"
  ],
  "0|vllm/v1/worker/worker_base.py|325|334": [
    "        current_platform.register_triton_kernel_overrides()",
    "",
    "        parallel_config = vllm_config.parallel_config",
    "        if isinstance(parallel_config.worker_cls, str):",
    "            worker_class: type[WorkerBase] = resolve_obj_by_qualname(",
    "                parallel_config.worker_cls",
    "            )",
    "        else:",
    "            raise ValueError(",
    "                \"passing worker_cls is no longer supported. \""
  ],
  "0|vllm/v1/worker/worker_base.py|327|331": [
    "        parallel_config = vllm_config.parallel_config",
    "        if isinstance(parallel_config.worker_cls, str):",
    "            worker_class: type[WorkerBase] = resolve_obj_by_qualname(",
    "                parallel_config.worker_cls",
    "            )"
  ],
  "0|vllm/v1/worker/worker_base.py|380|382": [
    "        with set_current_vllm_config(self.vllm_config):",
    "            # To make vLLM config available during worker initialization",
    "            self.worker = worker_class(**kwargs)"
  ],
  "0|vllm/v1/worker/worker_base.py|380|383": [
    "        with set_current_vllm_config(self.vllm_config):",
    "            # To make vLLM config available during worker initialization",
    "            self.worker = worker_class(**kwargs)",
    "            self._worker_extension_cls = worker_extension_cls"
  ],
  "0|vllm/v1/worker/worker_base.py|397|401": [
    "    def init_device(self):",
    "        assert self.vllm_config is not None",
    "        with set_current_vllm_config(self.vllm_config):",
    "            # To make vLLM config available during device initialization",
    "            self.worker.init_device()  # type: ignore"
  ],
  "0|vllm/v1/worker/worker_base.py|419|424": [
    "    def execute_model(",
    "        self, scheduler_output: SchedulerOutput",
    "    ) -> ModelRunnerOutput | AsyncModelRunnerOutput | None:",
    "        self._apply_mm_cache(scheduler_output)",
    "",
    "        return self.worker.execute_model(scheduler_output)"
  ],
  "1|setup.py|506|513": [
    "    entry_points={",
    "        \"vllm.platform_plugins\": [\"ascend = vllm_ascend:register\"],",
    "        \"vllm.general_plugins\": [",
    "            \"ascend_kv_connector = vllm_ascend:register_connector\",",
    "            \"ascend_model_loader = vllm_ascend:register_model_loader\",",
    "            \"ascend_service_profiling = vllm_ascend:register_service_profiling\",",
    "            \"ascend_model = vllm_ascend:register_model\",",
    "        ],"
  ],
  "1|vllm_ascend/__init__.py|77|77": [
    "    return \"vllm_ascend.platform.NPUPlatform\""
  ],
  "1|vllm_ascend/attention/attention_v1.py|110|112": [
    "        if envs_vllm.VLLM_KV_CACHE_LAYOUT in (\"LBHNC\", \"HND\"):",
    "            return (2, num_blocks, num_kv_heads, block_size, head_size)",
    "        return (2, num_blocks, block_size, num_kv_heads, head_size)"
  ],
  "1|vllm_ascend/attention/attention_v1.py|1271|1279": [
    "            slots_to_cache = slots[: attn_metadata.num_actual_tokens] if not encoder_decoder else slots.to(torch.int32)",
    "            DeviceOperator.reshape_and_cache(",
    "                key=key_to_cache,",
    "                value=value_to_cache,",
    "                key_cache=self.key_cache,",
    "                value_cache=self.value_cache,",
    "                slot_mapping=slots_to_cache,",
    "                use_bnsd=self.use_bnsd_kv_cache,",
    "            )"
  ],
  "1|vllm_ascend/attention/attention_v1.py|1272|1279": [
    "            DeviceOperator.reshape_and_cache(",
    "                key=key_to_cache,",
    "                value=value_to_cache,",
    "                key_cache=self.key_cache,",
    "                value_cache=self.value_cache,",
    "                slot_mapping=slots_to_cache,",
    "                use_bnsd=self.use_bnsd_kv_cache,",
    "            )"
  ],
  "1|vllm_ascend/attention/attention_v1.py|1337|1345": [
    "            if (",
    "                attn_metadata.attn_state == AscendAttentionState.DecodeOnly",
    "                and self.sliding_window is None",
    "                and using_paged_attention(num_tokens, self.vllm_config, self.head_size)",
    "            ):",
    "                output = self.forward_paged_attention(query, attn_metadata, output)",
    "            else:",
    "                output = self.forward_fused_infer_attention(query, key, value, attn_metadata, output, kv_cache)",
    ""
  ],
  "1|vllm_ascend/device/hardware_profile.py|418|418": [
    "_DEFAULT_WORKER_CLS = \"vllm_ascend.worker.worker.NPUWorker\""
  ],
  "1|vllm_ascend/device/hardware_profile.py|431|431": [
    "            default_worker_cls=_DEFAULT_WORKER_CLS,"
  ],
  "1|vllm_ascend/ops/triton/block_table/compute_slot_mappings.py|109|117": [
    "        relative_block_indices = tl.where(valid & is_local, block_indices - block_idx_base, 0)",
    "        block_numbers = tl.gather(block_table_window, relative_block_indices, 0).to(tl.int32)",
    "",
    "        slot_ids = block_numbers * kv_block_size + block_offsets",
    "        if CP_SIZE != 1:",
    "            slot_ids = tl.where(is_local, slot_ids, PAD_ID)",
    "        slot_ids = tl.where(is_real_req, slot_ids, PAD_ID)",
    "",
    "        tl.store(slot_mapping_ptr + offset, slot_ids, mask=valid)"
  ],
  "1|vllm_ascend/patch/worker/patch_attn_utils.py|91|101": [
    "# vLLM #51718 made this the live allocation symbol used by init_kv_cache.",
    "vllm.v1.worker.gpu.attn_utils.allocate_kv_cache = allocate_kv_cache_main",
    "",
    "# vLLM #57169's packed-KV heuristic reads Ascend layerwise alias layouts",
    "# (`layer_stride == 0`) as block-outermost packing and drops the kernel-block",
    "# split, so correct the selection before `init_attn_backend` consumes it.",
    "vllm.v1.worker.gpu.attn_utils.prepare_kernel_block_sizes = prepare_ascend_kernel_block_sizes",
    "",
    "# vLLM main (#53781) routes init_kv_cache through bind_kv_cache_to_layers,",
    "# which Ascend overrides with direct raw-allocation binding.",
    "vllm.v1.worker.gpu.attn_utils.bind_kv_cache_to_layers = bind_kv_cache_to_layers"
  ],
  "1|vllm_ascend/patch/worker/patch_attn_utils.py|91|92": [
    "# vLLM #51718 made this the live allocation symbol used by init_kv_cache.",
    "vllm.v1.worker.gpu.attn_utils.allocate_kv_cache = allocate_kv_cache_main"
  ],
  "1|vllm_ascend/patch/worker/patch_bind_kv_cache.py|71|77": [
    "    unpacking_layers = (DeepseekV41CacheLayer, AscendStep5CSATailRing, AscendStep5SparseSummaryCacheLayer)",
    "    for layer_name, kv_cache in kv_caches.items():",
    "        layer = forward_context[layer_name]",
    "        if isinstance(layer, unpacking_layers):",
    "            layer.bind_kv_cache(kv_cache)",
    "        else:",
    "            layer.kv_cache = kv_cache"
  ],
  "1|vllm_ascend/patch/worker/patch_qwen3vl.py|58|65": [
    "        k = k_by_head.view(k.shape)",
    "        q, k = self.rotary_emb(positions, q, k)",
    "    attn_output = self.attn(q, k, v)",
    "    output, _ = self.o_proj(attn_output)",
    "    return output",
    "",
    "",
    "Qwen3Attention.forward = forward_with_split_qkv_rmsnorm_mrope"
  ],
  "1|vllm_ascend/platform.py|1735|1744": [
    "    parallel_config = vllm_config.parallel_config",
    "    if parallel_config and parallel_config.worker_cls == \"auto\":",
    "        hardware_profile = get_current_hardware_profile()",
    "        if ascend_config.xlite_graph_config.enabled and hardware_profile.supports(",
    "            HardwareCapability.STANDARD_WORKER_PATCHES",
    "        ):",
    "            logger.info(\"openEuler Xlite enabled. See: https://atomgit.com/openeuler/GVirt/tree/master/xlite\")",
    "            parallel_config.worker_cls = \"vllm_ascend.xlite.xlite_worker.XliteWorker\"",
    "        else:",
    "            parallel_config.worker_cls = hardware_profile.default_worker_cls"
  ],
  "1|vllm_ascend/worker/v2/attn_utils.py|1290|1293": [
    "        elif type(example_spec) is FullAttentionSpec and not enable_sfa(vllm_config):",
    "            for layer_name in shared_names:",
    "                layer_spec = layer_kv_cache_spec[layer_name]",
    "                layer_size = kv_cache_config.num_blocks * layer_spec.page_size_bytes"
  ],
  "1|vllm_ascend/worker/v2/attn_utils.py|1307|1314": [
    "                use_dcp = getattr(getattr(vllm_config, \"parallel_config\", None), \"decode_context_parallel_size\", 1) > 1",
    "                if (",
    "                    (backend is None or not backend.is_sparse())",
    "                    and not use_dcp",
    "                    and not requires_contiguous_pa_kv_cache(layer, vllm_config, layer_spec)",
    "                ):",
    "                    kv_cache_raw_tensors[layer_name] = _allocate_int8_cache_tensor(layer_size, alignment, device)",
    "                    continue"
  ],
  "1|vllm_ascend/worker/v2/attn_utils.py|1556|1560": [
    "    raw_tensors = _allocate_kv_cache(",
    "        kv_cache_config,",
    "        shared_layers=shared_layers,",
    "        device=device,",
    "    )"
  ],
  "1|vllm_ascend/worker/v2/attn_utils.py|2003|2013": [
    "            num_blocks = total_bytes // page_stride_bytes",
    "            num_blocks_per_kv_block = kv_cache_spec.num_states // kernel_block_size",
    "            kernel_num_blocks = num_blocks * num_blocks_per_kv_block",
    "            kv_cache_shape = group.backend.get_kv_cache_shape(",
    "                kernel_num_blocks,",
    "                kernel_block_size,",
    "                kv_cache_spec.num_kv_heads,",
    "                kv_cache_spec.head_size,",
    "                (getattr(kv_cache_spec, \"cache_dtype_str\", None) or \"auto\") if kv_cache_spec.is_draft else cache_dtype,",
    "            )",
    "            packed_sfa_main_cache = enable_sfa(vllm_config) and kv_cache_spec_uses_packed_sfa_main_cache(kv_cache_spec)"
  ],
  "1|vllm_ascend/worker/v2/attn_utils.py|2079|2086": [
    "                    k_cache, v_cache = _reshape_combined_attention_kv_cache(",
    "                        raw_cache,",
    "                        kv_cache_shape,",
    "                        k_dtype,",
    "                        page_stride_bytes,",
    "                        num_blocks_per_kv_block,",
    "                    )",
    "                kv_caches[layer_name] = (k_cache, v_cache)"
  ],
  "1|vllm_ascend/worker/v2/attn_utils.py|765|775": [
    "    dense_strides = [math.prod(kv_cache_shape[dim + 1 :]) for dim in range(len(kv_cache_shape))]",
    "    combined_cache = torch.as_strided(",
    "        raw_cache.view(dtype),",
    "        size=kv_cache_shape,",
    "        stride=(",
    "            hidden_size,",
    "            kernel_stride_bytes // dtype_size,",
    "            *dense_strides[2:],",
    "        ),",
    "    )",
    "    return combined_cache[0], combined_cache[1]"
  ],
  "1|vllm_ascend/worker/v2/model_runner.py|1034|1036": [
    "        query_start_loc_np = np.empty(self.max_num_reqs + 2, dtype=np.int32)",
    "        query_start_loc_np[0] = 0",
    "        np.cumsum(num_scheduled_tokens_np, out=query_start_loc_np[1 : num_reqs + 1])"
  ],
  "1|vllm_ascend/worker/v2/model_runner.py|1111|1120": [
    "        if np.any(batch_req_state.num_computed_prefill_tokens_np < batch_req_state.prefill_len_np):",
    "            prepare_prefill_inputs(",
    "                self.input_buffers.input_ids,",
    "                self.req_states.next_prefill_tokens,",
    "                idx_mapping,",
    "                query_start_loc,",
    "                self.req_states.all_token_ids.gpu,",
    "                self.req_states.prefill_len.gpu,",
    "                self.req_states.num_computed_tokens.gpu,",
    "            )"
  ],
  "1|vllm_ascend/worker/v2/model_runner.py|1122|1130": [
    "        # Prepare positions and seq_lens.",
    "        prepare_pos_seq_lens(",
    "            idx_mapping,",
    "            query_start_loc,",
    "            self.req_states.num_computed_tokens.gpu,",
    "            self.input_buffers.positions,",
    "            self.input_buffers.seq_lens,",
    "        )",
    "        seq_lens = self.input_buffers.seq_lens[:num_reqs_padded]"
  ],
  "1|vllm_ascend/worker/v2/model_runner.py|1141|1150": [
    "        # Some input token ids are directly read from the last sampled tokens",
    "        # and draft tokens. Also, get the logits indices to sample tokens from.",
    "        logits_indices = combine_sampled_and_draft_tokens(",
    "            self.input_buffers.input_ids,",
    "            idx_mapping,",
    "            self.req_states.last_sampled_tokens,",
    "            query_start_loc,",
    "            seq_lens,",
    "            self.req_states.prefill_len.gpu,",
    "            self.req_states.draft_tokens,"
  ],
  "1|vllm_ascend/worker/v2/model_runner.py|1234|1234": [
    "        return self._prepare_inputs_impl(scheduler_output, batch_req_state, batch_desc)"
  ],
  "1|vllm_ascend/worker/v2/model_runner.py|349|355": [
    "        start_nz_warm_thread(\"thread\")",
    "        try:",
    "            aux_layers = get_pd_dspark_aux_layer_ids(self.vllm_config)",
    "            with track_host_offload_owners() as owners:",
    "                try:",
    "                    super().load_model(load_dummy_weights, *args, **kwargs)",
    "                except BaseException:"
  ],
  "1|vllm_ascend/worker/v2/model_runner.py|742|750": [
    "        # EncoderRunner uses vLLM's generic graph_capture(), whose communicator",
    "        # type check expects the CUDA symbol. Temporarily bind that symbol to",
    "        # NPUCommunicator, as is already done for decoder ACL graph capture.",
    "        with torch_cuda_wrapper(), communicator_switch():",
    "            if \"profile_only\" not in inspect.signature(GPUModelRunner.capture_model).parameters:",
    "                if profile_only:",
    "                    raise NotImplementedError(\"Graph memory profiling is unavailable in this vLLM version.\")",
    "                return super().capture_model()",
    "            return super().capture_model(profile_only=profile_only)"
  ],
  "1|vllm_ascend/worker/v2/model_runner.py|796|806": [
    "        with dp_coordination_context:",
    "            d2h_retire(self, getattr(scheduler_output, \"preempted_req_ids\", None))",
    "            try:",
    "                output = super().execute_model(",
    "                    scheduler_output,",
    "                    intermediate_tensors=intermediate_tensors,",
    "                    dummy_run=dummy_run,",
    "                    skip_attn_for_dummy_run=skip_attn_for_dummy_run,",
    "                    is_profile=is_profile,",
    "                    context_len=context_len,",
    "                    valid_dummy_state_slots=valid_dummy_state_slots,"
  ],
  "1|vllm_ascend/worker/worker.py|1012|1012": [
    "        output = self.model_runner.execute_model(scheduler_output, intermediate_tensors)"
  ],
  "1|vllm_ascend/worker/worker.py|1107|1117": [
    "        for size in sorted(warmup_sizes, reverse=True):",
    "            logger.info(\"Compile and warming up model for size %d\", size)",
    "            self.model_runner._dummy_run(size)",
    "",
    "        from vllm_ascend.model_executor.warmup.kernel_warmup import kernel_warmup",
    "",
    "        kernel_warmup(self)",
    "",
    "        npugraph_memory_bytes = 0",
    "        if not self.model_config.enforce_eager:",
    "            npugraph_memory_bytes = self.model_runner.capture_model()"
  ],
  "1|vllm_ascend/worker/worker.py|1183|1187": [
    "        # Reset the seed to ensure that the random state is not affected by",
    "        # the model initialization and profiling.",
    "        set_random_seed(self.model_config.seed)",
    "        return CompilationTimes(",
    "            language_model=self.vllm_config.compilation_config.compilation_time,"
  ],
  "1|vllm_ascend/worker/worker.py|1312|1319": [
    "        ensure_kv_transfer_initialized(self.vllm_config, kv_cache_config)",
    "        # Restrict the discardable kv_cache pool to backing cache allocations.",
    "        # Persistent metadata created during initialize_kv_cache must stay",
    "        # outside this pool so sleep/wake does not drop its contents.",
    "        self.model_runner.initialize_kv_cache(",
    "            kv_cache_config,",
    "            kv_cache_allocation_context=self._maybe_get_memory_pool_context(tag=\"kv_cache\"),",
    "        )"
  ],
  "1|vllm_ascend/worker/worker.py|1404|1409": [
    "    def _init_worker_distributed_environment(self) -> None:",
    "        \"\"\"Initialize the distributed environment.\"\"\"",
    "        init_batch_invariance()",
    "        init_distributed_environment(",
    "            self.parallel_config.world_size, self.rank, self.distributed_init_method, self.local_rank, \"hccl\"",
    "        )"
  ],
  "1|vllm_ascend/worker/worker.py|1417|1424": [
    "        with set_current_vllm_config(group_config):",
    "            ensure_model_parallel_initialized(",
    "                self.parallel_config.tensor_parallel_size,",
    "                self.parallel_config.pipeline_parallel_size,",
    "                self.parallel_config.prefill_context_parallel_size,",
    "                self.parallel_config.decode_context_parallel_size,",
    "            )",
    "        init_ascend_model_parallel(self.parallel_config, self.vllm_config.engram_config)"
  ],
  "1|vllm_ascend/worker/worker.py|602|605": [
    "        visible_device_index = current_platform.logical_device_id_to_visible_device_id(self.local_rank)",
    "        device = torch.device(f\"{current_platform.device_type}:{visible_device_index}\")",
    "",
    "        torch.npu.set_device(device)"
  ],
  "1|vllm_ascend/worker/worker.py|625|630": [
    "        # take current memory snapshot",
    "        self.init_snapshot = MemorySnapshot(device=device)",
    "        self.requested_memory = self.init_snapshot.total_memory * self._get_gpu_memory_utilization()",
    "        if self.init_snapshot.free_memory < self.requested_memory:",
    "            GiB = lambda b: round(b / GiB_bytes, 2)",
    "            raise ValueError("
  ],
  "1|vllm_ascend/worker/worker.py|688|692": [
    "    def _init_workspace_and_model_runner(self) -> None:",
    "        # Initialize workspace manager",
    "        num_ubatches = 1",
    "        init_workspace_manager(self.device, num_ubatches)",
    "        self.model_runner = self._make_model_runner()"
  ],
  "1|vllm_ascend/worker/worker.py|779|785": [
    "        # Fast path: user has explicitly specified KV cache size via",
    "        # --kv-cache-memory. Still run profile_run() to compile the model,",
    "        # but skip the memory profiling calculation entirely.",
    "        if kv_cache_memory_bytes := self.cache_config.kv_cache_memory_bytes:",
    "            with set_current_vllm_config(self.vllm_config):",
    "                self.model_runner.profile_run(randomize_inputs=randomize_inputs)",
    "            logger.info("
  ],
  "1|vllm_ascend/worker/worker.py|806|813": [
    "        with (",
    "            memory_profiling(",
    "                self.init_snapshot,",
    "                weights_memory=int(self.model_runner.model_memory_usage),",
    "            ) as profile_result,",
    "            set_current_vllm_config(self.vllm_config),",
    "        ):",
    "            self.model_runner.profile_run(randomize_inputs=randomize_inputs)"
  ],
  "1|vllm_ascend/worker/worker.py|821|827": [
    "        # Override torch_peak_increase with the pre-graph-capture value to",
    "        # avoid double-counting graph pool memory as activation memory.",
    "        profile_result.torch_peak_increase = profile_torch_peak - profile_result.before_profile.torch_peak",
    "        if self.vllm_config.attention_config.hisparse_config is None:",
    "            profile_result.non_kv_cache_memory = (",
    "                profile_result.non_torch_increase + profile_result.torch_peak_increase + profile_result.weights_memory",
    "            )"
  ],
  "1|vllm_ascend/worker/worker.py|847|850": [
    "        self.available_kv_cache_memory_bytes = self.requested_memory - profile_result.non_kv_cache_memory",
    "        self.available_kv_cache_memory_bytes = self._scale_kv_cache_memory_for_multi_group(",
    "            self.available_kv_cache_memory_bytes,",
    "        )"
  ],
  "1|vllm_ascend/worker/worker.py|978|981": [
    "    def execute_model(",
    "        self,",
    "        scheduler_output: \"SchedulerOutput\",",
    "    ) -> ModelRunnerOutput | AsyncModelRunnerOutput | None:"
  ]
};
