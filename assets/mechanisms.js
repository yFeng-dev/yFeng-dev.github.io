// Teaching snapshots: synchronous FCFS, no prefix hits, KV capacity sufficient.
const scheduleRounds = [
  {running:'A、B',waiting:'C → D → E',used:512,rows:[['A','decode','1','511'],['B','decode','1','510'],['C','prefill 完成','400','110'],['D','prefill 分块','110','0'],['E','仍在 waiting','0','0']],after:'本轮计划：A:1、B:1、C:400、D:110。C 完成 prefill 并采样首 token；D 剩余 190 个 prompt 位置。running 变为 A/B/C/D，E 等待。'},
  {running:'A、B、C、D',waiting:'E',used:193,rows:[['A','decode（本轮后结束）','1','511'],['B','decode','1','510'],['C','decode','1','509'],['D','补完 prefill','190','319'],['E','接纳时 4 个槽位仍满','0','319']],after:'虽然还剩 319 个 token 的预算，接纳阶段的 4 个请求槽位仍然占满，E 继续等待。结果回收后 A 结束，D 采样首 token；随后 running 为 B/C/D。'},
  {running:'B、C、D',waiting:'E',used:23,rows:[['B','decode','1','511'],['C','decode','1','510'],['D','decode','1','509'],['E','接纳并完成 prefill','20','489']],after:'A 已结束，空出的请求槽位让 E 在本轮直接参与 prefill。计划 B:1、C:1、D:1、E:20，合计 23。预算没有用满，也不意味着调度器需要额外生成无需求的 token。'}
];
function showScheduleRound(index) {
  const view = document.getElementById('schedule-round-view');
  if (!view) return;
  const r = scheduleRounds[index];
  view.innerHTML = '<div class="round-summary"><div><strong>轮首 running</strong><span>'+r.running+'</span></div><div><strong>轮首 waiting</strong><span>'+r.waiting+'</span></div></div><div class="schedule-table-scroll" tabindex="0" role="region" aria-label="本轮预算演算"><table class="schedule-table"><caption>第 '+(index+1)+' 轮 · 使用 '+r.used+' / 512 个计算位置</caption><thead><tr><th scope="col">请求</th><th scope="col">本轮处理</th><th scope="col">计算位置数</th><th scope="col">剩余预算</th></tr></thead><tbody>'+r.rows.map(row=>'<tr><th scope="row">'+row[0]+'</th>'+row.slice(1).map(cell=>'<td>'+cell+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="round-explanation">'+r.after+'</p>';
  document.querySelectorAll('[data-schedule-round]').forEach(button=>button.setAttribute('aria-pressed',Number(button.dataset.scheduleRound)===index?'true':'false'));
}
document.querySelectorAll('[data-schedule-round]').forEach(button=>button.addEventListener('click',()=>showScheduleRound(Number(button.dataset.scheduleRound))));
showScheduleRound(0);
