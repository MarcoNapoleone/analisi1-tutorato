{
const opt=d=>({output:'htmlAndMathml',displayMode:d,throwOnError:false});
const tex=(el,s,d)=>{if(window.katex)katex.render(s,el,opt(d));else el.textContent=s;};
const T=(s,d)=>window.katex?katex.renderToString(s,opt(!!d)):s;
const big=t=>{t=t.replace(/\\[bB]ig([()])/g,'$1');let d=0;for(const ch of t){if(ch==='(')d++;else if(ch===')'&&--d<0)return t;}return d?t:t.replace(/\(/g,'\\left(').replace(/\)/g,'\\right)');};

for(const t of document.querySelectorAll('pre.sgn')){
  const lines=t.textContent.trim().split('\n');
  const pts=lines[0].split(';').map(s=>s.trim());
  let h='<tr><td>'+T('x')+'</td>'+pts.map((p,i)=>'<td>'+T(p)+'</td>'+(i<pts.length-1?'<td></td>':'')).join('')+'</tr>';
  for(const ln of lines.slice(1)){
    const k=ln.indexOf(':');const lab=ln.slice(0,k).trim();const cells=ln.slice(k+1).trim().split(/\s+/);
    h+='<tr><td>'+T(lab)+'</td>'+cells.map(c=>{const cl=c==='+'?'p':c==='-'?'n':'';const v=c==='.'?'':c==='nd'?'∄':c==='+'?'+':c==='-'?'−':T(c);return '<td class="'+cl+'">'+v+'</td>';}).join('')+'</tr>';
  }
  const tb=document.createElement('table');tb.className='sgn';tb.innerHTML=h;
  const w=document.createElement('div');w.className='scroll';w.appendChild(tb);t.replaceWith(w);
}
for(const e of document.querySelectorAll('span.m'))tex(e,e.closest('.steps')?'\\displaystyle '+big(e.textContent):e.textContent,false);
for(const e of document.querySelectorAll('div.M'))tex(e,e.textContent,true);

for(const ex of document.querySelectorAll('.ex')){
  const lis=[...ex.querySelectorAll('.steps>li')];if(!lis.length)continue;
  const bar=ex.querySelector('.bar');let k=0;
  const nx=document.createElement('button');nx.className='pri';
  const al=document.createElement('button');al.textContent='Mostra tutto';
  const rs=document.createElement('button');rs.textContent='Nascondi';
  const upd=()=>{lis.forEach((l,i)=>l.hidden=i>=k);nx.textContent=k>=lis.length?'Fatto':'Passo '+(k+1)+' di '+lis.length;nx.disabled=k>=lis.length;ex.dispatchEvent(new CustomEvent('step',{detail:k}));};
  nx.onclick=()=>{k=Math.min(lis.length,k+1);upd();};al.onclick=()=>{k=lis.length;upd();};rs.onclick=()=>{k=0;upd();};
  bar.prepend(nx,al,rs);upd();
}

function nice(span){const p=Math.pow(10,Math.floor(Math.log10(span/5)));for(const m of [1,2,5,10])if(span/(m*p)<=6)return m*p;return 10*p;}
function fmt(v){const a=Math.abs(v);if(a<1e-9)return '0';return (+v.toFixed(2)).toString().replace('.',',');}
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
function draw(fig){
  const svg=fig.querySelector('svg'),c=JSON.parse(fig.dataset.plot);
  const W=svg.clientWidth,H=svg.clientHeight;if(!W||!H)return;
  const on=n=>{const b=fig.parentNode.querySelector('input[data-l="'+n+'"]');return !b||b.checked;};
  const m={l:34,r:12,t:12,b:24},[x0,x1]=c.x,[y0,y1]=c.y;
  const X=x=>m.l+(x-x0)/(x1-x0)*(W-m.l-m.r),Y=y=>H-m.b-(y-y0)/(y1-y0)*(H-m.t-m.b);
  let s='';const sx=nice(x1-x0)*(W<520?2:1),sy=nice(y1-y0);
  for(let v=Math.ceil(x0/sx)*sx;v<=x1+1e-9;v+=sx)if(Math.abs(v)>1e-9||!c.gauss)s+=`<text x="${X(v)}" y="${Math.min(H-6,Math.max(m.t+12,Y(0)+16))}" text-anchor="middle">${fmt(v)}</text>`;
  for(let v=Math.ceil(y0/sy)*sy;v<=y1+1e-9;v+=sy)if(Math.abs(v)>1e-9)s+=`<text x="${Math.max(m.l-4,Math.min(W-30,X(0)-6))}" y="${Y(v)+4}" text-anchor="end">${fmt(v)}${c.gauss?'i':''}</text>`;
  s+=`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(0)}" y2="${Y(0)}" stroke="var(--mute)"/><line y1="${m.t}" y2="${H-m.b}" x1="${X(0)}" x2="${X(0)}" stroke="var(--mute)"/>`;
  s+=`<text class="lb" x="${W-m.r-4}" y="${Y(0)-6}" text-anchor="end">${c.gauss?'Re':'x'}</text><text class="lb" x="${X(0)+6}" y="${m.t+12}">${c.gauss?'Im':'y'}</text>`;
  s+=`<clipPath id="k${fig.id}"><rect x="${m.l}" y="${m.t}" width="${W-m.l-m.r}" height="${H-m.t-m.b}"/></clipPath><g clip-path="url(#k${fig.id})">`;
  if(on('asintoti')){for(const a of c.va||[])s+=`<line x1="${X(a)}" x2="${X(a)}" y1="${m.t}" y2="${H-m.b}" stroke="var(--red)" stroke-dasharray="6 5" stroke-width="1.5"/>`;
    for(const a of c.oa||[])s+=`<line x1="${X(x0)}" x2="${X(x1)}" y1="${Y(a[0]*x0+a[1])}" y2="${Y(a[0]*x1+a[1])}" stroke="var(--red)" stroke-dasharray="6 5" stroke-width="1.5"/>`;}
  for(const r of c.circ||[]){s+=`<ellipse cx="${X(0)}" cy="${Y(0)}" rx="${X(r)-X(0)}" ry="${Y(0)-Y(r)}" fill="none" stroke="var(--mute)" stroke-dasharray="4 4"/>`;}
  if(c.poly){const pp=c.pts.filter(p=>!p.aux);s+=`<polygon points="${pp.map(p=>X(p.x)+','+Y(p.y)).join(' ')}" fill="var(--blue)" fill-opacity=".08" stroke="var(--blue)" stroke-width="1.2"/>`;}
  if(c.f){const f=new Function('x','return '+c.f);let d='',pen=false,prev=null;const N=900;
    for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N;let y=f(x);if(!isFinite(y)||(c.va||[]).some(a=>Math.abs(x-a)<(x1-x0)/N*1.5)){pen=false;continue;}
      if(prev!==null&&Math.abs(y-prev)>(y1-y0)*3)pen=false;prev=y;const yy=Math.max(y0-(y1-y0),Math.min(y1+(y1-y0),y));d+=(pen?'L':'M')+X(x).toFixed(1)+','+Y(yy).toFixed(1);pen=true;}
    s+=`<path d="${d}" fill="none" stroke="var(--ink)" stroke-width="2.6" stroke-linejoin="round"/>`;}
  s+='</g>';
  for(const p of c.pts||[]){if(p.layer&&!on(p.layer))continue;const col=p.c||'var(--blue)';
    s+=`<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="5" fill="${p.open?'var(--bg)':col}" stroke="${col}" stroke-width="2"/>`;
    if(p.l)s+=`<text class="lb" x="${X(p.x)+(p.dx||8)}" y="${Y(p.y)+(p.dy||-8)}" text-anchor="${(p.dx||8)<0?'end':'start'}">${esc(p.l)}</text>`;}
  svg.innerHTML=s;
}
const figs=[...document.querySelectorAll('.fig[data-plot]')];
const ro=new ResizeObserver(en=>{for(const e of en)draw(e.target);});
for(const f of figs){ro.observe(f);for(const i of f.parentNode.querySelectorAll('input[data-l]'))i.onchange=()=>draw(f);}
}
