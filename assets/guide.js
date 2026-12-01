const isPDPage = document.body.dataset.page === 'pd';
const topology = {
  one:{
    label:"单机 · Atlas A2 · TP=PP=DP=1",
    command:"ASCEND_RT_VISIBLE_DEVICES=0 vllm serve Qwen/Qwen3-0.6B\n  --tensor-parallel-size 1 --host 127.0.0.1 --port 8000",
    caption:"本例 TP=PP=DP=1，默认选择 uni。API Server 与 EngineCore 是两个进程，NPUWorker 是 EngineCore 进程内的对象。", source:isPDPage?null:bootCore[4].refs[1], range:[1318,1319]
  },
  two:{
    label:"单机 · 两张可见的卡 · TP=2，PP=DP=1",
    command:"ASCEND_RT_VISIBLE_DEVICES=0,1 vllm serve Qwen/Qwen3-0.6B\n  --tensor-parallel-size 2 --distributed-executor-backend mp --host 127.0.0.1 --port 8000",
    caption:"本例一份模型跨两张卡，Core 通过 mp 向两个 Worker 子进程发任务。rank 0、rank 1 共同计算同一批 token。", source:isPDPage?null:bootCore[4].refs[6], range:[249,252]
  },
  pd:{
    label:"两个已启动的服务 · 示例端口 P 8100 / D 8200",
    command:"python examples/disaggregated_prefill_v1/load_balance_proxy_server_example.py\n  --host 127.0.0.1 --port 8000 --prefiller-hosts 127.0.0.1 --prefiller-ports 8100\n  --decoder-hosts 127.0.0.1 --decoder-ports 8200",
    caption:"P、D 各运行一套 vLLM + vllm-ascend，并配置 MooncakeConnectorV2（默认 pull）。此命令连接已就绪的两端 HTTP 服务；KV 数据和心跳／DONE 走各自通道。", source:isPDPage?pdBoot[0].refs[2]:null, range:[713,716]
  }
};
function processBox(name,detail,children=""){
  return '<div class="pbox"><b>'+name+'</b><small>'+detail+'</small>'+children+'</div>';
}
function channel(text){return '<div class="pchannel"><span>⇄</span>'+text+'</div>';}
function setTopology(id){
  const t=topology[id], device=(n)=>processBox('NPU '+n,'权重 · 激活 · 逐层 KV');
  const front=processBox('API 进程','HTTP · Tokenizer · AsyncLLM');
  const worker=(n)=>processBox('Worker 进程 '+n,'NPUWorker · Runner',device(n));
  let map;
  if(id==='one')map=front+channel('本机 IPC')+processBox('EngineCore 进程','Scheduler · UniProcExecutor',processBox('NPUWorker 对象','同一进程内调用 Runner'))+channel('设备算子')+device('0');
  if(id==='two')map=front+channel('本机 IPC')+processBox('EngineCore 进程','Scheduler · MultiprocExecutor')+channel('执行器 RPC')+'<div class="pair">'+worker(0)+worker(1)+'</div>';
  if(id==='pd')map=processBox('P 服务','独立的 API 与 Core',processBox('P 卡组','计算上下文，保留源块'))+channel('短请求 / 块信息')+processBox('HTTP 代理','客户端连接入口')+channel('原请求 / 输出流')+processBox('D 服务','独立的 API 与 Core',processBox('D 卡组','拉取 KV，执行 Decode'))+'<div class="directkv">KV 数据：P 设备 → D 设备（D Worker 发起 READ）<br>控制消息：D 调度器侧 → P 调度器侧（心跳 / DONE）</div>';
  $('command-label').textContent=t.label;
  $('launch-command').textContent=t.command.split('\n').join(' '+String.fromCharCode(92)+'\n');
  $('process-map').innerHTML=map;$('topo-caption').textContent=t.caption;
  $('topo-source').innerHTML=excerpt(t.source,deepSnippets[keyOf(t.source)],...t.range);
  document.querySelectorAll('[data-topo]').forEach(btn=>btn.setAttribute('aria-pressed',btn.dataset.topo===id));
}
document.querySelectorAll('[data-topo]').forEach(btn=>btn.onclick=()=>setTopology(btn.dataset.topo));

const chapters=isPDPage?{pd:{name:"PD 分离",intro:"MooncakeConnectorV2 默认 pull：D 拉取 KV、续租并汇总完成，P 调度器侧处理释放。",steps:pdBoot}}:{
  boot:{name:"服务冷启动",intro:"单机 A2、Qwen3-0.6B、默认 Worker。跟着 vllm serve 看 vLLM 怎样发现昇腾插件、创建 NPUWorker，再加载权重并就绪。",steps:[...bootCore,...bootNpu]},
  runtime:{name:"一次请求的执行",intro:"跟随 prompt 的 token ID，追踪一次前向、一次采样和一次流式返回。",steps:npuStep}
};
const chapterRoutes={
  boot:[[1,'命令入口'],[2,'插件与对象'],[4,'Core 启动'],[7,'权重与缓存'],[11,'服务就绪']],
  runtime:[[1,'提交输入'],[2,'调度与下发'],[5,'模型前向'],[6,'采样'],[7,'返回文本']],
  pd:[[1,'启动两端'],[2,'注册内存'],[3,'P 保留缓存'],[4,'D 拉取并生成'],[5,'完成与释放'],[6,'等待与调度'],[7,'uni / multi']]
};
const keyOf=r=>[r.repo,r.file,r.start,r.end].join('|');
function refLink(r){return 'https://github.com/vllm-project/'+repos[r.repo].slug+'/blob/'+repos[r.repo].sha+'/'+r.file+'#L'+r.start+'-L'+r.end;}
function pointExcerpt(step,point){
  const source=step.refs[point.ref];
  return excerpt(source,deepSnippets[keyOf(source)],point.start,point.end);
}
const traceRounds=[
  {name:"第一轮 · 分块预填充", filled:4,active:[0,1,2,3],out:"尚无可见输出",body:"A 获得四个 token 的预算。NPU 一次处理 A₀…A₃，为每层写入这四个位置的 K、V。请求还有两个输入位置，客户端继续等待。"},
  {name:"第二轮 · 首 token", filled:6,active:[4,5],out:"采样 Y₁",body:"补算 A₄、A₅，读取前四个位置的历史。A₅ 的隐藏向量经过词表输出头和采样得到 Y₁。此刻缓存里已有六个输入位置，Y₁ 自身的 KV 将在下一轮计算。"},
  {name:"第三轮 · Decode", filled:7,active:[6],out:"采样 Y₂",body:"本轮输入 Y₁，绝对位置 6。它的 K、V 写入物理块 3 的偏移 2，也就是槽 14。当前 Q 可以访问位置 0 至 6，采样得到 Y₂。"},
  {name:"第四轮 · 结束", filled:8,active:[7],out:"采样 EOS",body:"假设本次模型从 Y₂ 的隐藏向量采到 EOS。调度器结束请求并释放活跃块引用，前端送出结束原因。图中显示释放前的最后一次写入；已缓存前缀的后续保留取决于缓存策略。"}
];
function traceBox(){
  return '<figure class="kvtrace"><figcaption>手算一条序列的 KV 写入位置</figcaption><p>教学块大小为 4，逻辑块表为 [7, 3]。点击轮次，橙色格子表示该轮新写入的位置。</p><div class="traceBtns" role="group" aria-label="KV 演算轮次">'+traceRounds.map((r,i)=>'<button data-round="'+i+'">第 '+(i+1)+' 轮</button>').join('')+'</div><div id="trace-example" aria-live="polite"></div></figure>';
}
function setRound(n){
  const r=traceRounds[n], tokens=['A₀','A₁','A₂','A₃','A₄','A₅','Y₁','Y₂'];
  const blocks=[7,3].map((b,j)=>'<div class="kvpage"><b>物理块 '+b+'</b><div class="slots">'+Array.from({length:4},(_,k)=>{
    const i=4*j+k;return '<div class="slot '+(i<r.filled?'filled ':'')+(r.active.includes(i)?'writing':'')+'"><strong>'+(i<r.filled?tokens[i]:'空')+'</strong><small>槽 '+(b*4+k)+'</small></div>';
  }).join('')+'</div></div>').join('');
  const selected=[npuStep[2],npuStep[5],npuStep[3],npuStep[6]][n];
  const point=selected.points[[3,1,1,3][n]];
  $('trace-example').innerHTML='<div class="kvpages">'+blocks+'</div><h4>'+r.name+' · '+r.out+'</h4><p>'+r.body+'</p>'+pointExcerpt(selected,point);
  document.querySelectorAll('[data-round]').forEach(btn=>btn.setAttribute('aria-pressed',Number(btn.dataset.round)===n));
}
function apiProcessDiagram(step){
  const source=points=>points.map(point=>(point.heading?'<h5>'+esc(point.heading)+'</h5>':'')+'<p>'+esc(point.text)+'</p>'+pointExcerpt(step,point)).join('');
  const setup='<details class="api-layer api-setup"><summary><strong>启动时 · 创建对象并共享 tokenizer</strong><span>API Server 内的对象如何连接</span></summary><div class="api-proof">'+source(step.apiSetup)+'</div></details>';
  const layers=(items,upward)=>{
    const ordered=upward?[...items].reverse():items;
    return ordered.map(layer=>{
      const box='<details class="api-layer"><summary><strong>'+esc(layer.name)+'</strong> <code>'+esc(layer.impl)+'</code><span>'+esc(layer.role)+'</span></summary><div class="api-proof">'+source(layer.points)+'</div></details>';
      const edge=layer.edge?'<div class="api-edge">'+(upward?'↑':'↓')+' <code>'+esc(layer.edge)+'</code></div>':'';
      return upward?edge+box:box+edge;
    }).join('');
  };
  const process=(items,upward=false)=>'<div class="api-process"><h4>API Server 进程</h4>'+layers(items,upward)+'</div>';
  return '<div class="api-diagram">'+setup+'<p>左侧输入从上往下读，右侧输出从下往上读。展开方框查看对应源码。</p><div class="api-flow-scroll"><div class="api-flow-columns">'+
    '<figure class="api-flow"><figcaption>输入处理</figcaption><div class="api-peer">HTTP 客户端</div><div class="api-edge">↓ POST /v1/chat/completions</div>'+process(step.inputLayers)+
    '<div class="api-edge api-ipc">↓ 本机 IPC · EngineCoreRequest</div><div class="api-peer">EngineCore 进程<small>Scheduler 排批，执行器调用 Worker</small></div></figure>'+
    '<figure class="api-flow"><figcaption>输出处理 · 从下往上</figcaption><div class="api-peer">HTTP 客户端<small>收到生成文本</small></div><div class="api-edge">↑ text/event-stream</div>'+process(step.outputLayers,true)+
    '<div class="api-edge api-ipc">↑ 本机 IPC · EngineCoreOutputs</div><div class="api-peer">EngineCore 进程<small>返回新 token ID 等结果</small></div></figure>'+
    '</div></div></div>';
}
function pointTable(table){
  if(!table)return '';
  return '<div class="schedule-table-scroll" tabindex="0" role="region" aria-label="'+esc(table.caption)+'"><table class="schedule-table"><caption>'+esc(table.caption)+'</caption><thead><tr>'+table.headers.map(h=>'<th scope="col">'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+table.rows.map(row=>'<tr>'+row.map((cell,i)=>i===0?'<th scope="row">'+esc(cell)+'</th>':'<td>'+esc(cell)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function tpHostDiagram(){
  const workers=[0,1].map(rank=>'<div class="tp-worker-column"><div class="tp-edge">↕ RPC · 计划 / 结果</div><div class="tp-process"><strong>Worker '+rank+' 进程</strong><span>NPUWorker / NPUModelRunner</span><small>准备输入，调用设备算子</small></div></div>').join('');
  const devices=[0,1].map(rank=>'<div class="tp-device-column"><div class="tp-edge">↓ 下发到 NPU '+rank+'</div><div class="tp-device"><strong>NPU '+rank+'</strong><span>模型权重分片 · 本 rank 的 KV</span><small>执行矩阵乘、注意力等张量运算</small></div></div>').join('');
  return '<figure class="tp-host-diagram" aria-label="单机 TP 等于 2：Host 上一个 EngineCore 协调两个 Worker，各 Worker 控制一张 NPU">'+
    '<figcaption>单机 TP=2 · multiproc<small>PP=1，DP=1；两个 Worker 协作执行一份模型</small></figcaption>'+
    '<div class="tp-host"><div class="tp-boundary-label">HOST · CPU 与主机内存</div>'+
    '<div class="tp-process tp-api"><strong>API Server 进程</strong><span>HTTP / tokenizer / AsyncLLM</span></div>'+
    '<div class="tp-edge">↕ 本机 IPC · 请求 / 输出</div>'+
    '<div class="tp-process tp-core"><strong>EngineCore 进程</strong><span>Scheduler：选请求，生成本轮计划</span><span>MultiprocExecutor：向两个 Worker 下发计划</span></div>'+
    '<div class="tp-fanout" aria-hidden="true"></div><div class="tp-worker-grid">'+workers+'</div></div>'+
    '<div class="tp-device-grid">'+devices+'</div><div class="tp-card-link">NPU 0 ↔ NPU 1 · 卡间张量通信（如 AllReduce）</div>'+
    '<p><strong>“一个 Worker 对应一张卡”是控制关系。</strong>EngineCore 和两个 Worker 都是 Host 上的 CPU 进程；模型张量运算下发到 NPU。</p>'+
    '<p>本例一个 EngineCore 协调两个 Worker，无需为 EngineCore 单独占一张卡。RPC 传递执行计划，卡间通信交换模型计算中的张量。</p></figure>';
}
function scheduleDiagram(step){
  const proof=ids=>ids.map(i=>{
    const point=step.points[i];
    return '<div class="feature" data-schedule-proof="'+i+'">'+(point.heading?'<h5>'+esc(point.heading)+'</h5>':'')+'<p>'+esc(point.text)+'</p>'+pointTable(point.table)+(point.after?'<p>'+esc(point.after)+'</p>':'')+pointExcerpt(step,point)+'</div>';
  }).join('');
  const node=(title,description,ids,kind='',diagram='')=>'<details class="schedule-node '+kind+'"><summary><strong>'+title+'</strong><span>'+description+'</span><small>展开说明与源码</small></summary><div class="schedule-proof">'+diagram+proof(ids)+'</div></details>';
  const arrow=label=>'<div class="schedule-arrow"><span aria-hidden="true">↓</span> '+label+'</div>';
  const stage=(n,title,body)=>'<section class="schedule-phase"><h4><b>'+n+'</b>'+title+'</h4>'+body+'</section>';
  return '<div class="schedule-diagram" aria-label="每轮调度及 Worker 下发流程">'+
    '<p class="schedule-reading">沿箭头从上往下读。每个框可展开，对应说明、算例和代码都在框内。</p>'+
    stage('1','准备本轮候选和预算',node('waiting / running ＋ 共享 token 预算','默认先来先服务；请求槽位、token 预算、KV 空间分别约束本轮计算。',[0,1,2]))+
    arrow('先推进已有请求')+
    stage('2','遍历 running',
      node('取下一条运行请求','可能是 decode，也可能是尚未完成的分块 prefill。',[3])+
      arrow('有待计算位置，且当前可执行')+
      node('计算本轮 token 数','已有 token − 已推进位置，再按剩余预算、长度上限等裁剪。',[4,5,6,7],'schedule-calc')+
      arrow('申请新增位置所需的 KV')+
      node('KV 足够吗？','足够：加入本轮计划并扣预算。不足：可能抢占、重试或推迟。',[8,9,10])+
      '<p class="schedule-loop">↶ 继续考察下一条 running 请求，直到遍历结束或预算耗尽。</p>')+
    arrow('本轮没有发生抢占，且服务未完全暂停')+
    stage('3','用剩余资源接纳 waiting',
      node('还有槽位和 token 预算吗？','有：按队列规则取候选；没有：结束普通计算请求的接纳。',[11,12])+
      arrow('检查候选是否就绪')+
      node('grammar 等请求条件准备好了吗？','没准备好：跳过当前候选，继续考察后面；准备好：计算待处理量。',[13])+
      arrow('扣除可复用前缀，按剩余预算决定本轮量')+
      node('本轮能安排多少 token？','允许分块就截取一段；关闭分块且剩余预算不够时，停止本轮接纳。',[14,15],'schedule-calc')+
      arrow('申请 KV，再决定是否接纳')+
      node('分配成功：移入 running，直接加入本轮计划','本轮就参与计算，无需再经过 running 循环。成功后扣预算并考察下一条；分配失败则结束接纳。',[16,17,31])+
      '<p class="schedule-loop">↶ 接纳一条就扣一份预算；不会先选完请求再平均分配。</p>')+
    arrow('汇总本轮已选请求及 token 数')+
    stage('4','生成 SchedulerOutput',
      node('本轮算例：512 个 token 怎样分给请求','A:1 ＋ B:1 ＋ C:400 ＋ D:110；E 继续等待。展开逐行查看选择过程。',[18],'schedule-example')+
      node('EngineCore 把计划交给 Executor','计划同时记录每条请求的计算量和整批总量。',[19]))+
    arrow('由执行器选择调用路径')+
    stage('5','两条路径，汇合到同一个 NPUWorker',
      '<div class="schedule-paths"><div>'+node('UniProcExecutor','在 Core 进程内调用 driver_worker。',[20,21,22,23])+'</div><div>'+node('MultiprocExecutor','广播计划；各 Worker 子进程调用本地包装器。展开查看单机 TP=2 的 Host / NPU 框图。',[24,25,26,27],'',tpHostDiagram())+'</div></div>'+
      arrow('两条路径均调用包装器的 self.worker.execute_model')+
      node('NPUWorker → NPUModelRunner','进入 Ascend 的 execute_model，按 vLLM 给出的计划执行。',[28,29,30],'schedule-calc'))+
    '</div>';
}
function returnDiagram(step){
  const proof=ids=>ids.map(i=>{const p=step.points[i];return (p.heading?'<h5>'+esc(p.heading)+'</h5>':'')+'<p>'+esc(p.text)+'</p>'+pointExcerpt(step,p);}).join('');
  const node=(title,description,ids)=>'<details class="schedule-node"><summary><strong>'+esc(title)+'</strong><span>'+esc(description)+'</span><small>展开说明与源码</small></summary><div class="schedule-proof">'+proof(ids)+'</div></details>';
  const arrow=text=>'<div class="schedule-arrow"><span aria-hidden="true">↓</span> '+esc(text)+'</div>';
  const f=step.returnFlow;
  return '<div class="schedule-flow" aria-label="uni 与 multi 返回结果及共同输出流程">'+
    '<section class="schedule-stage"><h4>Worker 的结果怎样回到 EngineCore？</h4><div class="schedule-paths"><div>'+
    node('uni · 同一进程内返回','本地 Worker → UniProcExecutor → EngineCore',f.uni)+
    '</div><div>'+node('multi · 通过响应队列返回','Worker 子进程 → 响应消息队列 → MultiprocExecutor → EngineCore',f.multi)+
    '</div></div></section>'+arrow('两条路径在 EngineCore 汇合；接下来共用输出处理')+
    '<section class="schedule-stage">'+node('EngineCore / Scheduler · 更新请求并检查结束','取得采样结果 → 追加 token → 检查 EOS、长度等结束条件',f.core)+'</section>'+
    arrow('EngineCoreOutputs：请求 ID、新 token、结束状态等')+
    '<section class="schedule-stage">'+node('Core → API · 两种 Executor 都需要 IPC','Core 输出队列 → 输出线程编码 → Socket 发送',f.ipc)+'</section>'+
    arrow('API 进程接收结果，开始生成可见文字')+
    '<section class="schedule-stage">'+node('AsyncLLM / 输出处理器 · 反分词并检查 stop 字符串','接收输出 → 增量反分词 → RequestOutput → 请求队列',f.api)+'</section>'+
    arrow('AsyncLLM.generate 将请求输出交给聊天服务')+
    '<section class="schedule-stage">'+node('聊天服务 · 返回 HTTP / SSE','响应块序列化为 data 事件；流结束后发送 [DONE]',f.http)+'</section></div>';
}
function readingNav(id,index){
  const route=Object.entries(chapters).flatMap(([chapterId,chapter])=>chapter.steps.map((step,i)=>({href:'#'+chapterId+'-'+(i+1),title:step.title,chapterId,index:i})));
  const at=route.findIndex(item=>item.chapterId===id&&item.index===index);
  const previous=route[at-1],next=route[at+1];
  const link=(item,label,cls)=>'<a class="'+cls+'" href="'+item.href+'"><small>'+label+'</small><strong>'+esc(item.title)+'</strong></a>';
  return '<nav class="reading-pagination" aria-label="章节前后导航">'+
    link(previous||{href:isPDPage?'#feature-overview':'#reading-route',title:isPDPage?'流程对照':'阅读路线'},previous?'← 上一节':'← 回到开头','reading-prev')+
    '<span class="reading-position">'+(at+1)+' / '+route.length+'</span>'+
    link(next||{href:isPDPage?'#pd-tradeoffs':'../features/',title:isPDPage?'适用条件与代价':'浏览特性目录'},next?'下一节 →':'继续阅读 →','reading-next')+'</nav>';
}
function renderReadingContext(){
  $('source-revisions').innerHTML=repos.map(repo=>'<a href="https://github.com/vllm-project/'+repo.slug+'/tree/'+repo.sha+'" target="_blank" rel="noopener">'+esc(repo.name)+' <code>'+repo.sha.slice(0,8)+'</code></a>').join('');
  $('source-scope').innerHTML=(isPDPage?
    '<p><strong>实现范围：</strong>昇腾 NPU、MooncakeConnectorV2 默认 pull，P / D 分别为 producer / consumer。use_layerwise=true 的逐层 push 不在本页主线内。</p><p><strong>配对示例：</strong>普通文本、全注意力；P / D 的 TP 相同，PP=PCP=DCP=1，KV heads 不复制。实际并行布局以各段说明为准。</p>':
    '<p><strong>主线示例：</strong>Atlas A2、Qwen/Qwen3-0.6B，TP=PP=DP=1，默认 uni。双卡框图另采用 TP=2、PP=DP=1 和 mp。</p><p><strong>请求范围：</strong>普通文本聊天，说明同步计算主线；涉及异步执行和其他分支时，正文会单独注明。</p>')+
    '<p><strong>对照源码：</strong>代码片段、行号和链接均固定到上方提交。更新版本后的实现与默认配置可能不同；复制按钮取得相对文件路径与起始行号。</p>';
  if(!isPDPage)return;
  const notes=[
    {title:'先确认连接器模式',text:'本页使用默认 pull。use_layerwise=true 会选择 push 实现，因此请求交接与完成通知流程需要重新对照。',step:0,point:5},
    {title:'增加 KV 传输工作',text:'D 需要发起设备间 READ，把源 KV 写入自己的目标缓存。传输工作会占用通信资源；在当前实现中，接收完成之前请求仍要等待。',step:3,point:4},
    {title:'P 端需要暂留源块',text:'P 完成预填充后暂时保留待交接的 KV。这段保留会占用可用缓存；完成通知与租约机制负责推进后续释放。',step:2,point:1},
    {title:'两端需要一致的租约约定',text:'D 接收新请求时会验证远端租约时长，再登记心跳。部署时需要让 P、D 的配置与本页采用的路径一致。',step:2,point:4}
  ];
  $('pd-notes').innerHTML=notes.map(note=>'<details class="topic-note"><summary><strong>'+note.title+'</strong><span>'+note.text+'</span><small>展开对应代码</small></summary><div>'+pointExcerpt(pdBoot[note.step],pdBoot[note.step].points[note.point])+'</div></details>').join('');
}

function nodeArticle(step,id,i){
  const body=step.returnFlow?returnDiagram(step):id==='runtime'&&i===1?scheduleDiagram(step):step.points.map(point=>(point.heading?'<h4>'+esc(point.heading)+'</h4>':'')+'<div class="feature"><p>'+esc(point.text)+'</p>'+pointTable(point.table)+(point.after?'<p>'+esc(point.after)+'</p>':'')+pointExcerpt(step,point)+'</div>').join('');
  const related=id==='boot'&&i===1?'<p class="chapter-end"><a href="#boot-3">继续看 API Server 内部对象</a> · <a href="#boot-6">追踪 NPUWorker 怎样绑定卡</a></p>':
    id==='boot'&&i===4?'<p class="chapter-end"><a href="#runtime-2">收到请求后，谁调用这个 NPUWorker？</a></p>':
    id==='runtime'&&i===1?'<p class="chapter-end"><a href="#boot-2">回看冷启动时 self.worker 的创建位置</a></p>':'';
  return '<article class="deep-node" id="'+id+'-'+(i+1)+'"><div class="node-owner"><span>'+String(i+1).padStart(2,'0')+'</span>'+esc(step.owner)+'</div><h3>'+esc(step.title)+'</h3>'+(step.context?'<p class="step-context">'+esc(step.context)+'</p>':'')+(id==='pd'&&i===0?$('pd-channels-template').innerHTML:'')+(step.inputLayers?apiProcessDiagram(step):'')+body+
    related+(id==='runtime'&&i===3?traceBox():'')+readingNav(id,i)+'</article>';
}
let currentChapter, guideObserver;
function selectChapter(id,resetOutline=true){
  const chapter=chapters[id];currentChapter=id;
  document.querySelectorAll('[data-chapter]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.chapter===id));
  $('chapter-intro').textContent=chapter.intro;
  $('chapter-route').innerHTML=chapterRoutes[id].map(([n,label])=>'<a href="#'+id+'-'+n+'">'+label+'</a>').join('<span aria-hidden="true">→</span>');
  $('chapter-toc').innerHTML=chapter.steps.map((step,i)=>'<li><a href="#'+id+'-'+(i+1)+'">'+esc(step.title)+'</a></li>').join('');
  $('chapter-text').innerHTML=chapter.steps.map((step,i)=>nodeArticle(step,id,i)).join('');
  if(resetOutline)$('chapter-outline').open=!matchMedia('(max-width: 760px)').matches;
  if(id==='runtime'){document.querySelectorAll('[data-round]').forEach(btn=>btn.onclick=()=>setRound(Number(btn.dataset.round)));setRound(0);}
  if(guideObserver)guideObserver.disconnect();
  const tocLinks=[...$('chapter-toc').querySelectorAll('a')];
  guideObserver=new IntersectionObserver(entries=>{
    const seen=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);
    if(seen.length)tocLinks.forEach(a=>a.classList.toggle('selected',a.hash==='#'+seen[0].target.id));
  },{rootMargin:'0px 0px -68% 0px'});
  document.querySelectorAll('.deep-node').forEach(s=>guideObserver.observe(s));
}
function restoreNode(){
  if(location.hash==='#boundary'||location.hash==='#worker-dispatch')history.replaceState(null,'','#boot-2');
  const found=location.hash.match(/^#(boot|runtime|pd)-(\d+)$/);
  if(!found||!chapters[found[1]]?.steps[Number(found[2])-1])return;
  if(currentChapter!==found[1])selectChapter(found[1]);
  $(location.hash.slice(1)).scrollIntoView();
}
document.querySelectorAll('[data-chapter]').forEach(b=>b.onclick=()=>{
  const hash='#'+b.dataset.chapter+'-1';
  if(location.hash===hash)restoreNode();
  else location.hash=hash;
});
window.addEventListener('hashchange',restoreNode);
setTopology(isPDPage?'pd':'one');selectChapter(isPDPage?'pd':'boot');restoreNode();

renderReadingContext();
