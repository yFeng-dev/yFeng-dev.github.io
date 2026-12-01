const $ = id => document.getElementById(id);
const glyphs = {
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  layers:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  github:'<path d="M9 21c-4 1-4-2-6-2m15 3v-4c0-1-.3-2-1-2.5 4-.5 5-2.5 5-5.5 0-1.5-.5-2.7-1.5-3.7.2-1 .2-2.3-.3-3.3-1.4 0-3 1-4 1.7a13 13 0 0 0-6.4 0C8.5 4 7 3 5.5 3c-.5 1-.6 2.3-.3 3.3C4.3 7.3 4 8.5 4 10c0 3 1.2 5 5 5.5-.7.5-1 1.4-1 2.5v4"/>',
  play:'<path d="m7 4 13 8-13 8z" fill="currentColor" stroke="none"/>',pause:'<path d="M7 4h3v16H7zM14 4h3v16h-3z" fill="currentColor" stroke="none"/>',
  next:'<path d="m8 6 6 6-6 6m10-12v12"/>',prev:'<path d="m16 6-6 6 6 6M6 6v12"/>',
  git:'<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><path d="M6 7v10m12-8c0 5-7 7-12 7"/>',
  chip:'<rect x="5" y="5" width="14" height="14" rx="2"/><rect x="8.5" y="8.5" width="7" height="7" rx="1"/><path d="M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3"/>',
  split:'<rect x="2" y="9" width="5" height="6" rx="1"/><rect x="16" y="2" width="6" height="6" rx="1"/><rect x="16" y="16" width="6" height="6" rx="1"/><path d="M7 12h4V5h5m-5 7v7h5"/>',
  terminal:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m6 9 3 3-3 3m6 0h5"/>',
  tokens:'<path d="M3 5h12v5H3zM3 14h7v5H3zM14 14h7v5h-7zM18 5h3v5h-3"/>',
  sliders:'<path d="M3 6h8m6 0h4M3 12h3m6 0h9M3 18h9m6 0h3"/><circle cx="14" cy="6" r="2.5"/><circle cx="9" cy="12" r="2.5"/><circle cx="15" cy="18" r="2.5"/>',
  repeat:'<path d="m16 3 4 4-4 4M4 12V9a2 2 0 0 1 2-2h14M8 21l-4-4 4-4m12-1v3a2 2 0 0 1-2 2H4"/>',
  wave:'<path d="M2 12h3l2-7 3 14 4-16 3 15 2-6h3"/>',external:'<path d="M13 4h7v7m0-7L10 14m0-9H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/>',
  braces:'<path d="M9 3H7c-2 0-2 2-2 4v2c0 2-1 3-3 3 2 0 3 1 3 3v2c0 2 0 4 2 4h2m6-18h2c2 0 2 2 2 4v2c0 2 1 3 3 3-2 0-3 1-3 3v2c0 2 0 4-2 4h-2"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10h.01"/>'
};
const icon = name => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+glyphs[name]+'</svg>';
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function copyLocationButton(source,start=source.start){
  const location=source.file+':'+start;
  return '<button type="button" class="copy-location" data-copy-location="'+esc(location)+'" title="复制 '+esc(location)+'" aria-label="复制源码位置 '+esc(location)+'">'+icon('copy')+'</button>';
}
async function copySourceLocation(button){
  const location=button.dataset.copyLocation;
  button.disabled=true;
  let copied=false;
  try{
    if(navigator.clipboard?.writeText){
      await navigator.clipboard.writeText(location);
      copied=true;
    }
  }catch(error){
    // Local files and browser permissions may require the legacy copy path.
  }
  if(!copied){
    const field=document.createElement('textarea');
    field.value=location;
    field.readOnly=true;
    field.className='copy-fallback';
    field.setAttribute('aria-label','源码位置');
    document.body.append(field);
    field.select();
    try{copied=document.execCommand('copy');}catch(error){}
    field.remove();
  }
  button.disabled=false;
  button.focus({preventScroll:true});
  button.innerHTML=icon(copied?'check':'copy');
  button.title=copied?'已复制 '+location:'请手动复制 '+location;
  $('copy-status').textContent=copied?'已复制 '+location:'剪贴板不可用，请从文本框复制源码位置。';
  if(!copied){
    const field=document.createElement('input');
    field.value=location;
    field.readOnly=true;
    field.className='copy-manual';
    field.setAttribute('aria-label','手动复制源码位置');
    button.after(field);
    field.focus();
    field.select();
    field.addEventListener('blur',()=>field.remove(),{once:true});
  }
  setTimeout(()=>{button.innerHTML=icon('copy');button.title='复制 '+location;},1800);
}
document.addEventListener('click',event=>{
  const button=event.target.closest('button[data-copy-location]');
  if(button)copySourceLocation(button);
});
function drawChip(){
  const out=[];
  const project=(u,v,z)=>[254+(u-v)*.91,185+(u+v)*.34-z];
  const pts=points=>points.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ');
  const line=(p,stroke,width=1,dash='')=>out.push('<polyline fill="none" points="'+pts(p)+'" stroke="'+stroke+'" stroke-width="'+width+'" '+(dash?'stroke-dasharray="'+dash+'"':'')+'/>');
  const poly=(p,fill,stroke)=>out.push('<polygon points="'+pts(p)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.1" stroke-linejoin="round"/>');
  function slab(x,y,w,h,z,depth,top,front,side,stroke){
    const p=(a,b,d)=>project(x+a,y+b,z-d);
    poly([p(0,h,0),p(w,h,0),p(w,h,depth),p(0,h,depth)],front,stroke);
    poly([p(w,0,0),p(w,h,0),p(w,h,depth),p(w,0,depth)],side,stroke);
    poly([p(0,0,0),p(w,0,0),p(w,h,0),p(0,h,0)],top,stroke);
  }
  out.push('<defs><radialGradient id="glow"><stop stop-color="#7fa99b" stop-opacity=".19"/><stop offset="1" stop-color="#7fa99b" stop-opacity="0"/></radialGradient></defs><ellipse cx="255" cy="155" rx="183" ry="93" fill="url(#glow)"/>');
  for(const x of [-75,75])for(const y of [-75,75])line([project(x,y,124),project(x,y,0)],'#7a8f83',.8,'3 5');
  slab(-85,-85,170,170,8,8,'#324a44','#253d37','#22352f','#83a69b');
  for(let i=-77;i<=77;i+=12){line([project(i,-83,8),project(i,83,8)],'#57776c',.6);line([project(-83,i,8),project(83,i,8)],'#57776c',.6);}
  slab(-76,-76,152,152,39,6,'#638d7e','#354f47','#2c4840','#abd2b7');
  for(let x=-66;x<66;x+=23)for(let y=-66;y<66;y+=23)slab(x,y,19,19,42,2,'#7da897','#426358','#45675b','#b3d0b6');
  slab(-85,-85,170,170,82,8,'#364541','#26352e','#202e29','#9aaca1');
  for(let i=-63;i<68;i+=12){
    for(const sign of [-1,1]){
      line([project(i,sign*37,83),project(i,sign*53,83),project(i+5,sign*59,83),project(i+5,sign*75,83)],'#a6ad8a',1);
      line([project(sign*37,i,83),project(sign*53,i,83),project(sign*60,i+5,83),project(sign*76,i+5,83)],'#a6ad8a',1);
    }
  }
  slab(-45,-45,90,90,91,7,'#a86042','#644330','#654433','#e5a37c');
  for(let i=-37;i<=37;i+=7){slab(i,46,3,8,89,2,'#efb18b','#a46d52','#a46d52','#eab38f');slab(46,i,8,3,89,2,'#efb18b','#a46d52','#a46d52','#eab38f');}
  slab(-38,-38,76,76,104,12,'#fa926b','#b95636','#cf6946','#ffb28e');
  const [tx,ty]=project(0,0,104);
  out.push('<text x="'+tx+'" y="'+(ty+4)+'" transform="rotate(20 '+tx+' '+ty+')" text-anchor="middle" fill="#5b3127" font-family="Consolas,monospace" font-weight="bold" font-size="18" letter-spacing="2">NPU</text>');
  const guide=(points,color,label,x,y)=>{line(points,color,1);const end=points[points.length-1];out.push('<circle cx="'+end[0]+'" cy="'+end[1]+'" r="2.7" fill="'+color+'"/><text x="'+x+'" y="'+y+'" fill="'+color+'" font-family="Consolas,monospace" font-size="13">'+label+'</text>');};
  guide([[25,47],[105,47],[148,74],project(-58,14,82)],'#f5b18c','Model runner',25,39);
  guide([[383,83],[345,83],project(57,-37,82)],'#c6d2c8','Forward',386,87);
  guide([[400,164],[363,164],project(74,7,42)],'#b4dbc5','KV cache',401,168);
  const path='M 15 173 H 57 L 90 152 H 117 L 151 133';
  out.push('<path d="'+path+'" fill="none" stroke="#ee9673" stroke-width="1.3" stroke-dasharray="4 4"/><text x="17" y="193" fill="#e6b09b" font-family="Consolas,monospace" font-size="13">Token IDs</text>');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)out.push('<circle class="trace" r="3.2" fill="#ffbe95"><animateMotion dur="3.2s" repeatCount="indefinite" path="'+path+'"/></circle>');
  $('chip').innerHTML=out.join('');
}

function highlight(line){
  return line.split(/(#.*$|"(?:[^"\\]|\\.)*"|\b(?:if|else|elif|await|return|def|for|in|None|True|False|from|import|try|except|yield|with|async)\b)/g).map((s,i)=>{
    if(!(i%2))return esc(s);
    const cls=s.startsWith('#')?'comment':s.startsWith('"')?'str':'kw';
    return '<span class="'+cls+'">'+esc(s)+'</span>';
  }).join('');
}
function excerpt(source, lines, start, end){
  const repo=repos[source.repo];
  const selected=lines.slice(start-source.start,end-source.start+1);
  const indent=Math.min(...selected.filter(l=>l.trim()).map(l=>l.match(/^\s*/)[0].length));
  const code=selected.map((line,i)=>'<span class="ln">'+(start+i)+'</span>'+highlight(line.slice(indent))).join('\n');
  const href='https://github.com/vllm-project/'+repo.slug+'/blob/'+repo.sha+'/'+source.file+'#L'+start+'-L'+end;
  const label=repo.name+' / '+source.file+' · L'+start+(end===start?'':'–'+end);
  return '<figure class="inline-source"><pre><code>'+code+'</code></pre><figcaption><a target="_blank" rel="noopener" href="'+href+'" title="'+esc(source.file)+'">'+esc(label)+' '+icon('external')+'</a>'+copyLocationButton(source,start)+'</figcaption></figure>';
}
if($('chip'))drawChip();
