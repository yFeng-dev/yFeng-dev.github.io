(() => {
  const byId = id => document.getElementById(id);
  const cases = {
    all: {accepted: 3, targets: ['A', 'B', 'C', 'D'], output: ['A', 'B', 'C', 'D'], note: '三个草稿全部接受，再取末尾主模型分布的 D 作为 bonus token。本轮提交 4 个 token；D 的 KV 留待下一轮计算。'},
    middle: {accepted: 1, targets: ['A', 'X', 'C', 'D'], output: ['A', 'X'], note: 'A 接受；B 与主模型 X 不匹配，提交 X 作为纠正 token。C 依赖被拒绝的 B，即使该分支下也预测为 C，仍须丢弃。本轮提交 2 个 token。'},
    first: {accepted: 0, targets: ['X', 'B', 'C', 'D'], output: ['X'], note: '第一个草稿 A 就被拒绝，主模型改为 X。后续 B、C 及末尾分布都基于失效前缀，本轮只提交 X。'}
  };
  const titles = ['准备：已确认上下文 C', '草稿：MTP 顺序提出 A、B、C', '验证：主模型一次计算候选分支', '提交：只留下有效前缀'];
  let step = 0;
  let scenario = 'all';
  const token = (value, label, state = '') => `<span class="mtp-token ${state}">${value}<small>${label}</small></span>`;
  function render() {
    const current = cases[scenario];
    byId('mtp-step-title').textContent = titles[step];
    document.querySelectorAll('[data-mtp-stage]').forEach(el => {
      const active = Number(el.dataset.mtpStage) === step;
      el.classList.toggle('is-active', active);
      if (active) el.setAttribute('aria-current', 'step');
      else el.removeAttribute('aria-current');
    });
    byId('mtp-drafts').innerHTML = step === 0 ? '等待生成' : ['A', 'B', 'C'].map((value, i) => {
      if (step < 2) return token(value, `草稿 ${i + 1}`, 'pending');
      return i < current.accepted ? token(value, '接受') : i === current.accepted ? token(value, '拒绝', 'rejected') : token(value, '丢弃', 'discarded');
    }).join('');
    byId('mtp-targets').innerHTML = step < 2 ? '等待验证' : current.targets.map((value, i) => {
      if (i > current.accepted) return token(value, '分支失效', 'discarded');
      return token(value, i === 3 ? 'bonus' : i === current.accepted ? '纠正' : `位置 ${i + 1}`, i === current.accepted ? 'bonus' : '');
    }).join('');
    byId('mtp-committed').innerHTML = step < 3 ? '尚未提交' : current.output.map((value, i) => token(value, i < current.accepted ? '接受草稿' : current.accepted === 3 ? 'bonus' : '纠正', i === current.accepted ? 'bonus' : '')).join('');
    byId('mtp-note').textContent = step === 0 ? '从同一已确认上下文开始，点击“下一步”生成三个候选。' : step === 1 ? '三个候选来自较轻的 MTP 草稿计算，目前还不能作为最终输出。' : step === 2 ? '主模型的分布并行计算，接受逻辑沿前缀推进。后续分布基于原草稿分支，首个拒绝之后的结果不能继续使用。' : current.note;
    byId('mtp-next').disabled = step === 3;
    byId('mtp-next').textContent = step === 3 ? '本轮完成' : '下一步';
  }
  byId('mtp-next').addEventListener('click', () => {step = Math.min(3, step + 1); render();});
  byId('mtp-reset').addEventListener('click', () => {step = 0; render();});
  document.querySelectorAll('input[name="mtp-scenario"]').forEach(input => input.addEventListener('change', () => {scenario = input.value; step = 0; render();}));
  render();
})();
