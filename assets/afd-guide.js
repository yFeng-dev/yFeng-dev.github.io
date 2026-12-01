document.querySelectorAll('[data-afd-source]').forEach(el => {
  const {source, lines} = afdSnippets[el.dataset.afdSource];
  el.innerHTML = excerpt(source, lines, source.start, source.end);
});
const afdNotes = [
  '① A 侧先完成这一层 Attention，并准备好 FFN 所需的输入。历史 KV 仍由 A 侧管理。',
  '② A 侧发送激活；F 侧按层号和微批编号接收，得到这一次 FFN 计算的输入。',
  '③ F 侧执行对应层的 MLP / MoE 计算，并把输出交给 connector 返回。',
  '④ A 侧接回结果，继续模型后续计算。下一个被拆分的层会再次走这一圈。'
];
let afdStage = 0;
function showAFDStage() {
  document.querySelectorAll('[data-stage]').forEach(el => {
    const active = Number(el.dataset.stage) === afdStage;
    el.classList.toggle('is-active', active);
    if (active) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
  $('afd-stage-note').textContent = afdNotes[afdStage];
  $('afd-next').textContent = afdStage === 3 ? '再走一层 ↻' : '下一步 →';
}
$('afd-next').addEventListener('click', () => {afdStage = (afdStage + 1) % 4; showAFDStage();});
$('afd-reset').addEventListener('click', () => {afdStage = 0; showAFDStage();});
showAFDStage();
