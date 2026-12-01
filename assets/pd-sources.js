const deepSnippets = {
  "0|vllm/distributed/kv_transfer/kv_connector/utils.py|160|167": [
    "            for req_id in req_ids or ():",
    "                remaining_count = remaining_count_dict.get(",
    "                    req_id, self._expected_finished_count",
    "                )",
    "                remaining_count_dict[req_id] = remaining_count - 1",
    "                if remaining_count_dict[req_id] == 0:",
    "                    finished_set.add(req_id)",
    "                    del remaining_count_dict[req_id]"
  ],
  "0|vllm/distributed/kv_transfer/kv_connector/utils.py|254|267": [
    "        # select output of the worker specified by output_rank",
    "        output = outputs[output_rank]",
    "",
    "        assert output is not None",
    "        output.kv_connector_output = KVConnectorOutput(",
    "            finished_sending=finished_sending or None,",
    "            finished_recving=finished_recving or None,",
    "            kv_connector_stats=aggregated_kv_connector_stats or None,",
    "            kv_cache_events=combined_kv_cache_events or None,",
    "            kv_connector_worker_meta=aggregated_kv_connector_worker_meta or None,",
    "            invalid_block_ids=invalid_block_ids,",
    "            failed_recving=failed_recving,",
    "            mrope_position_deltas=mrope_position_deltas or None,",
    "            expected_finished_count=self._expected_finished_count,"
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
  "0|vllm/v1/core/sched/scheduler.py|1107|1116": [
    "                elif (",
    "                    take_async_kv",
    "                    and self.scheduler_config.max_num_inflight_kv_loads",
    "                    and self._pause_state == PauseState.UNPAUSED",
    "                ):",
    "                    # No running slot or token budget left: start async KV loads",
    "                    # only, which take neither until their KV has arrived.",
    "                    request_queue = self.async_kv_waiting",
    "                else:",
    "                    break"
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
  "0|vllm/v1/core/sched/scheduler.py|1349|1352": [
    "                if load_kv_async:",
    "                    # KVTransfer: loading remote KV, do not allocate for new work.",
    "                    assert num_external_computed_tokens > 0",
    "                    num_new_tokens = 0"
  ],
  "0|vllm/v1/core/sched/scheduler.py|1368|1372": [
    "                    # Number of tokens to be scheduled.",
    "                    # We use `request.num_tokens` instead of",
    "                    # `request.num_prompt_tokens` to consider the resumed",
    "                    # requests, which have output tokens.",
    "                    num_new_tokens = request.num_tokens - num_computed_tokens"
  ],
  "0|vllm/v1/core/sched/scheduler.py|3838|3842": [
    "        if num_replay_tokens > 0:",
    "            request.num_computed_tokens -= num_replay_tokens",
    "        elif request.num_computed_tokens == request.num_tokens:",
    "            request.num_computed_tokens = request.num_tokens - 1",
    "        self.finished_recving_kv_req_ids.remove(request.request_id)"
  ],
  "0|vllm/v1/core/sched/scheduler.py|3847|3852": [
    "        if request.status == RequestStatus.WAITING_FOR_REMOTE_KVS:",
    "            # Check whether async loading requests are finished.",
    "            request_id = request.request_id",
    "            if request_id not in self.finished_recving_kv_req_ids:",
    "                logger.debug(\"%s is still in WAITING_FOR_REMOTE_KVS state.\", request_id)",
    "                return False"
  ],
  "0|vllm/v1/core/sched/scheduler.py|3892|3893": [
    "        if self.connector is not None:",
    "            self.connector.update_connector_output(kv_connector_output)"
  ],
  "0|vllm/v1/core/sched/scheduler.py|3907|3910": [
    "        for req_id in kv_connector_output.finished_sending or ():",
    "            logger.debug(\"Finished sending KV transfer for request %s\", req_id)",
    "            assert req_id in self.requests",
    "            self._free_blocks(self.requests[req_id])"
  ],
  "0|vllm/v1/executor/multiproc_executor.py|494|505": [
    "        aggregators = [a for a in (kv_output_aggregator, ec_output_aggregator) if a]",
    "        aggregate: Callable[[Any], Any]",
    "        if aggregators:",
    "            output_rank = None",
    "",
    "            def _aggregate(outputs: Any) -> Any:",
    "                # Each aggregator merges its own connector's output onto",
    "                # outputs[output_rank] in place and returns it, so chaining is safe.",
    "                rank = unique_reply_rank or 0",
    "                result = outputs[rank]",
    "                for a in aggregators:",
    "                    result = a.aggregate(outputs, output_rank=rank)"
  ],
  "0|vllm/v1/executor/uniproc_executor.py|108|113": [
    "        try:",
    "            result = run_method(self.driver_worker, method, args, kwargs)",
    "            if isinstance(result, AsyncModelRunnerOutput):",
    "                return AsyncOutputFuture(result, single_value)",
    "            future = Future[Any]()",
    "            future.set_result(result if single_value else [result])"
  ],
  "1|examples/disaggregated_prefill_v1/launch_single_node_pd.py|110|110": [
    "    kv_connector: str = \"MooncakeConnectorV2\""
  ],
  "1|examples/disaggregated_prefill_v1/launch_single_node_pd.py|116|127": [
    "    def build_kv_transfer_config(self) -> str:",
    "        return json.dumps(",
    "            {",
    "                \"kv_connector\": self.kv_connector,",
    "                \"kv_role\": self.kv_role,",
    "                \"kv_port\": self.kv_port,",
    "                \"engine_id\": self.engine_id,",
    "                \"kv_connector_extra_config\": {",
    "                    \"use_ascend_direct\": True,",
    "                    \"prefill\": {\"dp_size\": 1, \"tp_size\": self.tp_size},",
    "                    \"decode\": {\"dp_size\": 1, \"tp_size\": self.tp_size},",
    "                },"
  ],
  "1|examples/disaggregated_prefill_v1/launch_single_node_pd.py|323|325": [
    "        kv_role=\"kv_consumer\",",
    "        kv_port=args.decode_kv_port,",
    "        engine_id=\"1\","
  ],
  "1|examples/disaggregated_prefill_v1/load_balance_proxy_server_example.py|1021|1024": [
    "    response_json = response.json()",
    "    kv_transfer_params = response_json.get(\"kv_transfer_params\", {})",
    "    if kv_transfer_params:",
    "        req_data[\"kv_transfer_params\"] = kv_transfer_params"
  ],
  "1|examples/disaggregated_prefill_v1/load_balance_proxy_server_example.py|1112|1117": [
    "        decoder_client = await runtime.get_client(ServerRole.DECODE, instance_info.decoder_key)",
    "        preopened_gen = stream_service_response(",
    "            decoder_client,",
    "            api,",
    "            req_data,",
    "            request_id=instance_info.request_id,"
  ],
  "1|examples/disaggregated_prefill_v1/load_balance_proxy_server_example.py|709|716": [
    "def parse_args() -> argparse.Namespace:",
    "    parser = argparse.ArgumentParser()",
    "    parser.add_argument(\"--port\", type=int, default=8000)",
    "    parser.add_argument(\"--host\", type=str, default=\"localhost\")",
    "    parser.add_argument(\"--prefiller-hosts\", type=str, nargs=\"+\", default=[\"localhost\"])",
    "    parser.add_argument(\"--prefiller-ports\", type=int, nargs=\"+\", default=[8001])",
    "    parser.add_argument(\"--decoder-hosts\", type=str, nargs=\"+\", default=[\"localhost\"])",
    "    parser.add_argument(\"--decoder-ports\", type=int, nargs=\"+\", default=[8002])"
  ],
  "1|examples/disaggregated_prefill_v1/load_balance_proxy_server_example.py|872|874": [
    "    payload[\"stream\"] = False",
    "    payload[\"max_tokens\"] = 1",
    "    payload[\"min_tokens\"] = 1"
  ],
  "1|vllm_ascend/distributed/kv_transfer/__init__.py|91|95": [
    "    KVConnectorFactory.register_connector(",
    "        \"MooncakeConnectorV2\",",
    "        \"vllm_ascend.distributed.kv_transfer.kv_p2p.mooncake.connector\",",
    "        \"MooncakeConnectorV2\",",
    "    )"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/base_scheduler.py|571|577": [
    "        if params is not None and params.get(\"do_remote_prefill\"):",
    "            token_ids = request.prompt_token_ids or []",
    "            actual = self._state_prefill_token_count(len(token_ids))",
    "            params[\"num_computed_tokens\"] = num_computed_tokens",
    "            count = max(actual - num_computed_tokens, 0)",
    "            if count > 0:",
    "                return count, True"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/base_worker.py|671|677": [
    "                layer_block_sizes.append(layer_block_size)",
    "                group_indices.append(self.layer_name_to_group_index[layer_name])",
    "                kv_caches_base_addr.append(base_addrs)",
    "                block_strides_per_layer.append(block_strides)",
    "                block_lens_per_layer.append(block_lens)",
    "                block_shapes_per_layer.append(block_shapes)",
    "                block_size_scales_per_layer.append(block_size_scales)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/base_worker.py|682|684": [
    "        register_regions = collect_configured_register_regions(self.kv_cache_config, kv_caches)",
    "        validate_register_region_count(register_regions)",
    "        global_te.register_buffer(register_regions.ptrs, register_regions.lengths)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/connector.py|252|255": [
    "        if role == KVConnectorRole.SCHEDULER:",
    "            self.connector_scheduler = MooncakePullConnectorScheduler(vllm_config, str(self.engine_id), kv_cache_config)",
    "        elif role == KVConnectorRole.WORKER:",
    "            self.connector_worker = MooncakePullConnectorWorker(vllm_config, str(self.engine_id), kv_cache_config)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/connector.py|320|324": [
    "    ) -> MooncakeBaseConnector:",
    "        assert vllm_config.kv_transfer_config is not None",
    "        extra_config = vllm_config.kv_transfer_config.kv_connector_extra_config",
    "        connector_cls = MooncakePushConnector if extra_config.get(\"use_layerwise\", False) else MooncakePullConnector",
    "        return connector_cls(vllm_config, role, kv_cache_config)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|211|220": [
    "    def _mark_finished_locked(self, request_id: str) -> bool:",
    "        # request_finished registers the request before exposing its transfer",
    "        # parameters to D. Unknown IDs are therefore stale or duplicate DONEs;",
    "        # the control loop still ACKs them so D can stop retrying.",
    "        if request_id not in self.delayed_free_requests and request_id not in self.renewed_requests:",
    "            return False",
    "        self.delayed_free_requests.pop(request_id, None)",
    "        self.renewed_requests.pop(request_id, None)",
    "        self.finished_requests.put(request_id)",
    "        return True"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|241|252": [
    "    def _retrieve_expired_requests_locked(self) -> list[tuple[str, float]]:",
    "        now = time.monotonic()",
    "        expired: list[tuple[str, float]] = []",
    "        # Each queue has one fixed duration. Renewals only move to the tail",
    "        # when the deadline increases, keeping both queues expiry-ordered.",
    "        for requests in (self.delayed_free_requests, self.renewed_requests):",
    "            while requests:",
    "                request_id, expiry = next(iter(requests.items()))",
    "                if now < expiry:",
    "                    break",
    "                self._mark_finished_locked(request_id)",
    "                expired.append((request_id, now - expiry))"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|353|364": [
    "    def _send_done_recving(self, remote_host: str, remote_port: int, request_id: str) -> None:",
    "        path = make_zmq_path(\"tcp\", remote_host, remote_port)",
    "        sock = self._get_remote_socket(path)",
    "        try:",
    "            ensure_zmq_send(",
    "                sock,",
    "                self.encoder.encode((DONE_RECVING_MSG, request_id)),",
    "                path,",
    "            )",
    "            response = ensure_zmq_recv(sock, path)",
    "            if response != ACK_MSG:",
    "                raise RuntimeError(f\"Unexpected Mooncake scheduler completion response: {response!r}\")"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|423|436": [
    "        self._kv_lease_duration = self.kv_transfer_config.get_from_extra_config(",
    "            \"kv_lease_duration\", DEFAULT_KV_LEASE_DURATION",
    "        )",
    "        if type(self._kv_lease_duration) is not int or self._kv_lease_duration < 6:",
    "            raise ValueError(\"Mooncake kv_lease_duration must be an integer of at least 6 seconds\")",
    "",
    "        logger.debug(",
    "            \"MooncakeHeartbeat event=config engine_id=%s kv_role=%s \"",
    "            \"initial_lease_s=%d renewal_window_s=%d heartbeat_interval_s=%d\",",
    "            self.engine_id,",
    "            self.kv_transfer_config.kv_role,",
    "            self._kv_lease_duration,",
    "            self._kv_lease_duration * 2 // 3,",
    "            self._kv_lease_duration // 6,"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|459|470": [
    "            endpoint = (params[\"remote_host\"], params[\"remote_port\"])",
    "            remote_duration = params.get(\"remote_kv_lease_duration\")",
    "            producer_config = (params[\"remote_engine_id\"], remote_duration)",
    "            # Reuse successful validation while this P's instance and lease",
    "            # configuration stay unchanged. Checking the advertised duration",
    "            # also covers restarts that reuse an explicitly configured engine ID.",
    "            if type(remote_duration) is not int or self._validated_producer_leases.get(endpoint) != producer_config:",
    "                self._validate_remote_lease_duration(remote_duration, *endpoint)",
    "                self._validated_producer_leases[endpoint] = producer_config",
    "            self._heartbeat_thread.add_request(",
    "                request.request_id, params[\"remote_host\"], params[\"remote_port\"], params[\"remote_request_id\"]",
    "            )"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|504|520": [
    "        if not self.kv_transfer_config.is_kv_producer or not metadata or self._sending_thread is not None:",
    "            return",
    "",
    "        ready_event = threading.Event()",
    "        self._sending_thread = MooncakeSchedulerSendingThread(",
    "            self.side_channel_host,",
    "            self.side_channel_port,",
    "            self.engine_id,",
    "            metadata,",
    "            self.tp_size,",
    "            self.pp_size,",
    "            self.pcp_size,",
    "            self.dcp_size,",
    "            self.ascend_config.kvpp_config.size > 1,",
    "            ready_event,",
    "            kv_lease_duration=self._kv_lease_duration,",
    "        )"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|560|568": [
    "                if num_external_tokens > 0:",
    "                    self._reqs_need_recv[request.request_id] = (",
    "                        request,",
    "                        blocks.get_unhashed_block_ids_all_groups(),",
    "                        blocks.get_block_ids(),",
    "                        num_external_tokens,",
    "                    )",
    "                    if not params.get(\"do_virtual\", False):",
    "                        self._reqs_recv_info[request.request_id] = remote"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|659|672": [
    "        computed_block_ids = self._get_transfer_block_ids(block_ids, prompt_len)",
    "        num_computed_blocks = sum(len(group_block_ids) for group_block_ids in computed_block_ids)",
    "        delay_free_blocks = num_computed_blocks > 0",
    "        if delay_free_blocks:",
    "            logger.info(",
    "                \"Delaying free of %d blocks for request %s\",",
    "                num_computed_blocks,",
    "                request.request_id,",
    "            )",
    "            delay_start_time = time.monotonic()",
    "            self._reqs_need_send[request.request_id] = delay_start_time",
    "            if self._sending_thread is None:",
    "                raise RuntimeError(\"Mooncake scheduler metadata has not been initialized\")",
    "            self._sending_thread.add_delayed_request(request.request_id)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|674|684": [
    "        return delay_free_blocks, {",
    "            \"do_remote_prefill\": True,",
    "            \"do_remote_decode\": False,",
    "            \"remote_block_ids\": computed_block_ids,",
    "            \"remote_num_prompt_tokens\": prompt_len,",
    "            \"remote_engine_id\": self.engine_id,",
    "            \"remote_request_id\": request.request_id,",
    "            \"remote_host\": self.side_channel_host,",
    "            \"remote_port\": self.side_channel_port,",
    "            \"remote_kv_lease_duration\": self._kv_lease_duration,",
    "            \"last_token_id\": request.output_token_ids[-1],"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|691|700": [
    "        # D side: this output has already aggregated completion from all",
    "        # workers. Send one scheduler-to-scheduler ACK for the request.",
    "        for req_id in connector_output.finished_recving or ():",
    "            if self._heartbeat_thread is not None:",
    "                self._heartbeat_thread.remove_request(req_id)",
    "            remote = self._reqs_recv_info.pop(req_id, None)",
    "            if remote is not None:",
    "                if self._recving_thread is None:",
    "                    raise RuntimeError(\"Producer Mooncake scheduler received a receive-completion event\")",
    "                self._recving_thread.add_request(*remote)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_scheduler.py|712|724": [
    "        # P side: feed scheduler-received ACKs into vLLM's standard delayed",
    "        # free path. Scheduler._update_from_kv_xfer_finished reads this same",
    "        # KVConnectorOutput immediately after this hook returns.",
    "        finished_sending = (",
    "            self._sending_thread.get_and_clear_finished_requests() if self._sending_thread is not None else set()",
    "        )",
    "        if finished_sending:",
    "            for req_id in finished_sending:",
    "                self._reqs_need_send.pop(req_id, None)",
    "            if connector_output.finished_sending is None:",
    "                connector_output.finished_sending = finished_sending",
    "            else:",
    "                connector_output.finished_sending.update(finished_sending)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py|1327|1333": [
    "        transfer_start_time = time.perf_counter()",
    "        ret = self.engine.batch_transfer_sync_read(session_id, src_list, dst_list, length_list)",
    "        if ret < 0:",
    "            raise RuntimeError(",
    "                \"Mooncake KV transfer failed for remote \"",
    "                f\"PP/PCP/TP rank {remote_pp_rank}/{remote_pcp_rank}/{remote_tp_rank}, ret={ret}\"",
    "            )"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py|1421|1430": [
    "        path = make_zmq_path(\"tcp\", remote_host, remote_port)",
    "        with zmq_ctx(zmq.REQ, path) as sock:  # type: ignore[attr-defined]",
    "            sock.setsockopt(zmq.SNDTIMEO, 1000)  # type: ignore[attr-defined]",
    "            sock.setsockopt(zmq.RCVTIMEO, 1000)  # type: ignore[attr-defined]",
    "            ensure_zmq_send(",
    "                sock,",
    "                self.encoder.encode((b\"get_meta_msg\",)),",
    "                path,",
    "            )",
    "            metadata_bytes = ensure_zmq_recv(sock, path)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py|1513|1517": [
    "                requests = request_groups.setdefault(request_metadata.remote_engine_id, {})",
    "                requests[request_id] = request_metadata",
    "",
    "            for remote_engine_id, requests in request_groups.items():",
    "                self._recving_thread.add_requests(remote_engine_id, requests)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py|173|183": [
    "    def get_and_clear_finished_requests(self) -> KVConnectorTransferResults:",
    "        \"\"\"Drain completion and failure together for each finished request.\"\"\"",
    "        results = KVConnectorTransferResults()",
    "        while True:",
    "            try:",
    "                request_id, failed = self.finished_requests.get_nowait()",
    "            except queue.Empty:",
    "                return results",
    "            results.finished_recving.add(request_id)",
    "            if failed:",
    "                results.failed_recving.add(request_id)"
  ],
  "1|vllm_ascend/distributed/kv_transfer/kv_p2p/mooncake/pull_worker.py|619|626": [
    "            remote_head_interval = self._get_head_interval(remote_head_tp_rank, remote_head_tp_size, total_num_kv_heads)",
    "            head_start = max(local_head_interval[0], remote_head_interval[0])",
    "            head_end = min(local_head_interval[1], remote_head_interval[1])",
    "            if head_start >= head_end:",
    "                continue",
    "            group_workers = range(remote_rank_start, remote_rank_start + remote_dcp_size)",
    "            ranks_by_head_piece.setdefault((head_start, head_end), []).extend(",
    "                sorted(group_workers, key=lambda rank: worker_rank_to_dcp_rank(rank, remote_pcp_size, remote_dcp_size))"
  ]
};
