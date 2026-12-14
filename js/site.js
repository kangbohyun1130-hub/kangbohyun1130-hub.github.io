/* 강보현 KANG BOHYUN — site.js : 모든 페이지가 함께 쓰는 동작과 페이지별 모듈 */
{
const $=s=>document.getElementById(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const ROOT=document.documentElement.dataset.root||'';
const EN=document.documentElement.lang==='en';
const tx=(o,k)=>EN&&o[k+'_en']?o[k+'_en']:o[k];
const T=(ko,en)=>EN?en:ko;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const smooth=RM?'auto':'smooth';
const src=f=>ROOT+f;
const th=f=>f&&f.startsWith('img/')&&!f.startsWith('img/t/')?'img/t/'+f.slice(4):f;
const PAGE=document.body.dataset.page;

/* ── 크게 보기 */
const lb=$('lb');
const open=(f,t,p)=>{$('lbI').src=f;$('lbI').alt=t||'';$('lbT').textContent=t||'';$('lbP').textContent=p||'';try{lb.showModal()}catch(e){lb.setAttribute('open','')}};
$('lbX').addEventListener('click',()=>lb.close());
lb.addEventListener('click',e=>{if(e.target===lb)lb.close()});

/* ── 드러나기 */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{rootMargin:'0px 0px -10% 0px'});
const watch=()=>document.querySelectorAll('.rv:not(.in)').forEach(el=>io.observe(el));watch();

/* ── 커서의 태양 */
const sun=$('sun');
if(matchMedia('(hover:hover)').matches&&!RM){let tx2=0,ty=0,x=0,y=0,run=false;
 addEventListener('pointermove',e=>{tx2=e.clientX;ty=e.clientY;sun.classList.add('on');if(!run){run=true;requestAnimationFrame(step)}},{passive:true});
 document.addEventListener('pointerleave',()=>sun.classList.remove('on'));
 function step(){x+=(tx2-x)*.12;y+=(ty-y)*.12;sun.style.transform=`translate(${x}px,${y}px)`;if(Math.abs(tx2-x)+Math.abs(ty-y)>.5)requestAnimationFrame(step);else run=false}}

/* ── 큰 이름을 화면 폭에 맞추기 */
const fit=()=>document.querySelectorAll('.word').forEach(el=>{el.style.fontSize='';const fs=parseFloat(getComputedStyle(el).fontSize);if(el.scrollWidth>el.clientWidth+1)el.style.fontSize=(fs*el.clientWidth/el.scrollWidth*.985)+'px'});
fit();document.fonts&&document.fonts.ready.then(fit);let fitT=0;addEventListener('resize',()=>{clearTimeout(fitT);fitT=setTimeout(fit,120)});

/* ── 네 구석의 메뉴 */
const EMBED=window.self!==window.top;
if(EMBED)document.documentElement.classList.add('embed');
const menu=$('menu'),cmenu=$('cmenu');
const setMenu=o=>{cmenu.hidden=!o;menu.setAttribute('aria-expanded',o);menu.textContent=o?T('닫기','Close'):T('목록','Index');document.documentElement.classList.toggle('menu-open',o);if(o)cmenu.querySelector('a')?.focus()};
menu.addEventListener('click',()=>setMenu(cmenu.hidden));$('menuX').addEventListener('click',()=>{setMenu(false);menu.focus()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&!cmenu.hidden){setMenu(false);menu.focus()}});
const cprog=$('cprog');
const onProg=()=>{const h=document.documentElement.scrollHeight-innerHeight;cprog.style.transform=`scaleX(${h>0?cl(scrollY/h,0,1):0})`};
addEventListener('scroll',onProg,{passive:true});onProg();

/* ── 방문할수록 빨개진다: 페이지를 넘길 때마다 2% */
const RK='kbh_red';let redN=0;try{redN=+localStorage.getItem(RK)||0;if(!EMBED){redN=Math.min(50,redN+1);localStorage.setItem(RK,redN)}}catch(e){}
const paintRed=()=>{const pc=redN*2;$('redacc').style.opacity=pc/100;$('cred').textContent=T(`빨강 ${pc}%`,`Red ${pc}%`);$('redTxt').textContent=T(`페이지를 넘길 때마다 빨강이 2%씩 쌓인다. 지금 ${pc}%.`,`Every page you turn adds 2% red. Now ${pc}%.`)};
paintRed();$('redReset').addEventListener('click',()=>{redN=0;try{localStorage.setItem(RK,0)}catch(e){}paintRed()});

/* ── 노이즈로 흩어지는 페이지 전환 */
const nz=$('nz'),nctx=nz.getContext('2d');let nzImg=null,nzThr=null;
const nzSize=()=>{const s=6;nz.width=Math.ceil(innerWidth/s);nz.height=Math.ceil(innerHeight/s);nzImg=nctx.createImageData(nz.width,nz.height);nzThr=new Float32Array(nz.width*nz.height);for(let i=0;i<nzThr.length;i++)nzThr[i]=Math.random()};
const nzFrame=k=>{const d=nzImg.data;for(let i=0,j=0;i<nzThr.length;i++,j+=4){if(nzThr[i]<k){const r=Math.random();if(r<.07){d[j]=224;d[j+1]=40;d[j+2]=28}else{const v=r*r*230|0;d[j]=v;d[j+1]=v*.96|0;d[j+2]=v*.92|0}d[j+3]=255}else d[j+3]=0}nctx.putImageData(nzImg,0,0)};
const nzRun=(dir,ms,done)=>{nzSize();nz.classList.add('on');const t0=performance.now();const step=t=>{const p=cl((t-t0)/ms,0,1),k=dir>0?p:1-p;nzFrame(k);if(p<1)requestAnimationFrame(step);else{if(dir<0)nz.classList.remove('on');done&&done()}};requestAnimationFrame(step)};
if(!RM&&!EMBED){let came=false;try{came=sessionStorage.getItem('kbh_nz')==='1';sessionStorage.removeItem('kbh_nz')}catch(e){}
 if(came){nzSize();nzFrame(1);nz.classList.add('on');requestAnimationFrame(()=>nzRun(-1,520))}
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);if(u.origin!==location.origin||!/\.html$|\/$/.test(u.pathname))return;if(u.pathname===location.pathname&&u.hash)return;
  e.preventDefault();try{sessionStorage.setItem('kbh_nz','1')}catch(e){}nzRun(1,380,()=>{location.href=u.href})});
 addEventListener('pageshow',e=>{if(e.persisted)nz.classList.remove('on')})}

/* ── 가로로 흐르는 벽 */
const walls=[];
const hwMode=()=>innerWidth>=900&&!RM;
const hwLayout=()=>walls.forEach(w=>{const on=hwMode();w.el.classList.toggle('native',!on);if(!on){w.el.style.height='';w.tr.style.transform='';return}
 const span=Math.max(0,w.tr.scrollWidth-innerWidth+parseFloat(getComputedStyle(w.tr).paddingLeft));w.span=span;w.el.style.height=(span+innerHeight)+'px';hwScroll()});
const hwScroll=()=>{if(!hwMode())return;walls.forEach(w=>{const r=w.el.getBoundingClientRect(),run=w.el.offsetHeight-innerHeight,p=run>0?cl(-r.top/run,0,1):0;w.tr.style.transform=`translate3d(${-p*w.span}px,0,0)`;w.bar.style.transform=`scaleX(${p})`})};
const hwInit=()=>{document.querySelectorAll('[data-hw]').forEach(el=>{if(el._hw)return;el._hw=1;walls.push({el,tr:el.querySelector('.hw-track'),bar:el.querySelector('.hw-bar b'),span:0})});hwLayout()};
addEventListener('scroll',hwScroll,{passive:true});let hwT=0;addEventListener('resize',()=>{clearTimeout(hwT);hwT=setTimeout(hwLayout,120)});
const hwGo=(id,behavior)=>{const t=document.getElementById(id);if(!t)return false;const w=walls.find(w=>w.tr.contains(t));if(!w||!hwMode())return false;
 const x=t.offsetLeft-parseFloat(getComputedStyle(w.tr).paddingLeft),run=w.el.offsetHeight-innerHeight,y=w.el.getBoundingClientRect().top+scrollY+(w.span?cl(x/w.span,0,1)*run:0);scrollTo({top:y,behavior});return true};
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&hwGo(a.getAttribute('href').slice(1),smooth))e.preventDefault()});
addEventListener('load',()=>{hwLayout();if(location.hash)setTimeout(()=>hwGo(location.hash.slice(1),'auto'),60)});

/* ── 글자 해체: 큰 제목에 커서를 대면 글자가 글자 질감으로 풀린다 */
if(matchMedia('(hover:hover)').matches&&!RM){
 const words=['prompt','image','signifier','red','태양','빨강','기표','error'];
 const tex=`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='120' height='36'><style>text{font:600 6px monospace;fill:#e9e4da}</style>${[0,1,2,3,4,5].map(i=>`<text x='${i%2?-14:0}' y='${6+i*6}'>${Array(6).fill(words[i%words.length]).join(' ')}</text>`).join('')}</svg>`)}")`;
 document.documentElement.style.setProperty('--tex',tex);
 const targets=[...document.querySelectorAll('.chero h1,main .h2,.ser h2,.hero .word,.pw .pword,.hcase b')];
 targets.forEach(el=>{if(el.closest('.paper'))return;el.setAttribute('aria-label',el.textContent.trim());
  const walk=n=>{[...n.childNodes].forEach(c=>{if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(w=>{if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w));return}const ws=document.createElement('span');ws.className='dw';ws.setAttribute('aria-hidden','true');[...w].forEach(ch=>{const s=document.createElement('span');s.className='dc';s.textContent=ch;ws.appendChild(s)});f.appendChild(ws)});c.replaceWith(f)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};
  walk(el);el.classList.add('dis')});
 fit();
 let px=-1e4,py=-1e4,raf=0;
 const upd=()=>{raf=0;targets.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<-50||r.top>innerHeight+50||px<r.left-160||px>r.right+160||py<r.top-160||py>r.bottom+160){if(el._d){el.querySelectorAll('.dc.d').forEach(c=>c.classList.remove('d'));el._d=0}return}
  el._d=1;el.querySelectorAll('.dc').forEach(c=>{const b=c.getBoundingClientRect(),dx=b.left+b.width/2-px,dy=b.top+b.height/2-py,d=Math.hypot(dx,dy),R=Math.max(70,b.height*.9);
   if(d<R){const k=1-d/R;c.classList.add('d');c.style.setProperty('--dx',(dx/d||0)*k*14+'px');c.style.setProperty('--dy',(dy/d||0)*k*14+'px')}else c.classList.remove('d')})})};
 addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(upd)},{passive:true});
 addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(upd)},{passive:true})}

/* ── 케이스 목록: 따라다니는 그림 */
const fl=$('float');
if(fl&&matchMedia('(hover:hover)').matches){
 document.querySelectorAll('.case[data-img]').forEach(a=>{a.addEventListener('pointerenter',()=>{fl.style.backgroundImage=`url(${a.dataset.img})`;fl.classList.add('on')});a.addEventListener('pointerleave',()=>fl.classList.remove('on'))});
 addEventListener('pointermove',e=>{if(fl.classList.contains('on'))fl.style.transform=`translate(${e.clientX+24}px,${e.clientY-fl.offsetHeight/2}px)`},{passive:true});
}

/* ── 홈 첫 화면: 흰 화면이 빨개진다 */
const hv=$('hv');
if(hv){const hc=$('hc');
 if(RM){hv.remove();hc.textContent='200'}else{hv.play().catch(()=>{});
  const tick=()=>{if(hv.duration)hc.textContent=Math.min(200,Math.floor(hv.currentTime/hv.duration*200)+1);requestAnimationFrame(tick)};tick()}}

/* ── 붉은 막: 문질러 걷어낸다 */
const cur=$('curtain');
if(cur&&!RM&&!EMBED){let seen=false;try{seen=sessionStorage.getItem('kbh_curtain')==='1'}catch(e){}
 if(!seen){const ui=$('curtainUi'),hero=$('hero'),g=cur.getContext('2d');cur.hidden=false;ui.hidden=false;document.documentElement.classList.add('veiled');
  const GX=32,GY=20,grid=new Uint8Array(GX*GY);let done=false,cleared=0,dpr=Math.min(devicePixelRatio||1,2),W=0,H=0,last=null;
  const paint=()=>{W=hero.clientWidth;H=hero.clientHeight;cur.width=W*dpr;cur.height=H*dpr;g.setTransform(dpr,0,0,dpr,0,0);
   const bg=g.createLinearGradient(0,0,W,0);for(let i=0;i<=24;i++){const t=i/24,f=.5+.5*Math.sin(t*Math.PI*14);bg.addColorStop(t,`rgb(${120+f*70|0},${8+f*10|0},${8+f*6|0})`)}
   g.globalCompositeOperation='source-over';g.fillStyle=bg;g.fillRect(0,0,W,H);
   const sh=g.createLinearGradient(0,0,0,H);sh.addColorStop(0,'rgba(0,0,0,.35)');sh.addColorStop(.3,'rgba(0,0,0,0)');sh.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=sh;g.fillRect(0,0,W,H);
   for(let i=0;i<2200;i++){g.fillStyle=`rgba(${Math.random()>.5?255:0},0,0,${Math.random()*.08})`;g.fillRect(Math.random()*W,Math.random()*H,1.5,1.5)}
   g.globalCompositeOperation='destination-out';grid.fill(0);cleared=0};
  paint();
  const R=()=>Math.max(60,Math.min(W,H)*.11);
  const dab=(x,y)=>{const r=R(),gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.6,'rgba(0,0,0,.85)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();
   for(let cy=Math.max(0,((y-r*.6)/H*GY)|0);cy<=Math.min(GY-1,((y+r*.6)/H*GY)|0);cy++)for(let cx=Math.max(0,((x-r*.6)/W*GX)|0);cx<=Math.min(GX-1,((x+r*.6)/W*GX)|0);cx++){const k=cy*GX+cx;if(!grid[k]){grid[k]=1;cleared++}}
   if(cleared/grid.length>.42)lift()};
  const stroke=(x,y)=>{if(last){const dx=x-last[0],dy=y-last[1],n=Math.ceil(Math.hypot(dx,dy)/12);for(let i=1;i<=n;i++)dab(last[0]+dx*i/n,last[1]+dy*i/n)}else dab(x,y);last=[x,y]};
  const pos=e=>{const r=cur.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
  cur.addEventListener('pointermove',e=>{if(done)return;if(e.pointerType==='mouse'||e.buttons){ui.classList.add('fade');stroke(...pos(e))}});
  cur.addEventListener('pointerdown',e=>{last=null;cur.setPointerCapture(e.pointerId);stroke(...pos(e))});
  cur.addEventListener('pointerup',()=>{last=null});cur.addEventListener('pointerleave',()=>{last=null});
  function lift(){if(done)return;done=true;try{sessionStorage.setItem('kbh_curtain','1')}catch(e){}cur.classList.add('lift');ui.remove();document.documentElement.classList.remove('veiled');
   const hv2=$('hv');if(hv2){hv2.currentTime=0;hv2.play().catch(()=>{})}setTimeout(()=>cur.remove(),1300)}
  $('curtainSkip').addEventListener('click',lift);
  addEventListener('keydown',e=>{if(!done&&(e.key==='Enter'||e.key==='Escape'))lift()});
  addEventListener('scroll',()=>{if(!done&&scrollY>60)lift()},{passive:true});
  addEventListener('resize',()=>{if(!done)paint()})}}

/* ── 무한 줌: 스크롤하면 작품 속 작품으로 들어간다 */
const zoom=$('zoom');
if(zoom){const fr=[...zoom.querySelectorAll('.zf')],N=fr.length,K=4.2;let lastI=-1;
 const zr=()=>{const r=zoom.getBoundingClientRect(),run=zoom.offsetHeight-innerHeight,p=run>0?cl(-r.top/run,0,1):0,z=RM?Math.round(p*(N-1)):p*(N-1);
  fr.forEach((f,i)=>{const e=z-i,s=Math.pow(K,e);if(s>K*1.6||s<1/(K*K*1.2)){f.style.visibility='hidden';return}f.style.visibility='visible';f.style.transform=`translate(-50%,-50%) scale(${s})`;f.style.opacity=e>0?cl(1-(e-.55)/.45,0,1):1});
  const ci=cl(Math.round(z),0,N-1);if(ci!==lastI){lastI=ci;const f=fr[ci];$('zi').textContent=ci+1;$('zt').textContent=f.dataset.t;$('zd').textContent=f.dataset.d;$('za').href=f.dataset.h}};
 addEventListener('scroll',zr,{passive:true});addEventListener('resize',zr);zr()}

/* ── 바탕화면 모드: 사이트 전체를 컴퓨터 바탕화면처럼 */
const dskBtn=$('dskBtn');
if(dskBtn&&!EMBED){const ICON={index:'img/t/w07_red.jpg',works:'img/t/w26_ep25.jpg',red:'img/t/w25_red100.jpg',registered:'img/t/w01_fu.jpg',platform:'img/t/plat/youtube.jpg',installations:'img/t/stake_wide.jpg','virtual-artists':'img/t/w11_enzo.jpg',archive:'img/t/mj/s16.jpg',gallery:'img/t/shv3_0.jpg',writing:'img/t/w10_intermedia.jpg',about:'img/t/w10_intermedia.jpg'};
 let os=null,z=200,n=0;
 const items=()=>{const seen=new Set(),L=[];document.querySelectorAll('.cm-big a,.cm-cases a').forEach(a=>{const u=new URL(a.href,location.href),k=u.pathname.split('/').pop().replace('.html','')||'index';if(seen.has(k))return;seen.add(k);L.push({k,href:a.getAttribute('href'),t:(a.querySelector('span')||a).childNodes[0].textContent.trim()})});return L};
 const clock=()=>{if(!os)return;const d=new Date();os.querySelector('.os-clock').textContent=d.toLocaleTimeString(EN?'en-GB':'ko-KR',{hour:'2-digit',minute:'2-digit'})};
 const winOpen=(it)=>{let w=os.querySelector(`.os-win[data-k="${it.k}"]`);if(w){w.hidden=false;w.style.zIndex=++z;return}
  w=document.createElement('section');w.className='os-win';w.dataset.k=it.k;w.setAttribute('aria-label',it.t);const k=n++%6;
  w.style.left=Math.min(innerWidth*.18+k*28,innerWidth-340)+'px';w.style.top=(40+k*26)+'px';w.style.zIndex=++z;
  w.innerHTML=`<div class="os-bar"><span>${esc(it.t)}</span><span class="os-btns"><button type="button" data-a="min" aria-label="${T('내리기','Minimise')}">–</button><button type="button" data-a="max" aria-label="${T('크게','Maximise')}">□</button><button type="button" data-a="x" aria-label="${T('닫기','Close')}">✕</button></span></div><iframe src="${it.href}" title="${esc(it.t)}" loading="lazy"></iframe>`;
  os.querySelector('.os-desk').appendChild(w);
  const tb=document.createElement('button');tb.type='button';tb.className='os-tb';tb.dataset.k=it.k;tb.textContent=it.t;os.querySelector('.os-tasks').appendChild(tb);
  tb.addEventListener('click',()=>{if(w.hidden||+w.style.zIndex<z){w.hidden=false;w.style.zIndex=++z}else w.hidden=true});
  w.addEventListener('pointerdown',()=>{w.style.zIndex=++z});
  w.querySelector('.os-btns').addEventListener('click',e=>{const a=e.target.closest('button')?.dataset.a;if(a==='x'){w.remove();tb.remove()}if(a==='min')w.hidden=true;if(a==='max')w.classList.toggle('max')});
  const bar=w.querySelector('.os-bar');let d=null;
  bar.addEventListener('pointerdown',e=>{if(e.target.closest('button')||w.classList.contains('max'))return;d={x:e.clientX,y:e.clientY,l:w.offsetLeft,t:w.offsetTop};bar.setPointerCapture(e.pointerId);w.classList.add('drag')});
  bar.addEventListener('pointermove',e=>{if(!d)return;w.style.left=cl(d.l+e.clientX-d.x,-w.offsetWidth+80,innerWidth-80)+'px';w.style.top=cl(d.t+e.clientY-d.y,0,innerHeight-80)+'px'});
  bar.addEventListener('pointerup',()=>{d=null;w.classList.remove('drag')});bar.addEventListener('dblclick',()=>w.classList.toggle('max'))};
 const osOn=()=>{if(os)return;os=document.createElement('div');os.className='os';os.setAttribute('role','application');os.setAttribute('aria-label',T('바탕화면 모드','Desktop mode'));
  os.innerHTML=`<div class="os-desk"><div class="os-icons"></div></div><div class="os-task"><b class="os-start">KANG BOHYUN<i>.</i></b><div class="os-tasks"></div><button type="button" class="os-off">${T('바탕화면 모드 끄기','Exit desktop mode')}</button><span class="os-clock"></span></div>`;
  document.body.appendChild(os);document.documentElement.classList.add('os-mode');
  const L=items();os.querySelector('.os-icons').innerHTML=L.map((it,i)=>`<button type="button" class="os-ico" data-i="${i}"><i><img src="${src(ICON[it.k]||'img/t/w07_red.jpg')}" alt=""></i><span>${esc(it.t)}</span></button>`).join('');
  os.querySelector('.os-icons').addEventListener('click',e=>{const b=e.target.closest('.os-ico');if(b)winOpen(L[+b.dataset.i])});
  os.querySelector('.os-off').addEventListener('click',osOff);clock();os._t=setInterval(clock,20000);
  const here=L.find(it=>it.k===PAGE);if(here)winOpen(here);
  try{sessionStorage.setItem('kbh_desk','1')}catch(e){}dskBtn.setAttribute('aria-pressed','true')};
 function osOff(){if(!os)return;clearInterval(os._t);os.remove();os=null;document.documentElement.classList.remove('os-mode');try{sessionStorage.removeItem('kbh_desk')}catch(e){}dskBtn.setAttribute('aria-pressed','false')}
 dskBtn.addEventListener('click',()=>{setMenu(false);os?osOff():osOn()});
 let was=false;try{was=sessionStorage.getItem('kbh_desk')==='1'}catch(e){}if(was)osOn()}

/* ── 데이터 */
const NEED={works:['works','platform','folders','films','episodes','abstract','artists'],registered:['works'],platform:['platform','folders'],'virtual-artists':['artists'],archive:['archive','episodes','abstract','folders','films'],red:['red'],writing:['compare'],about:['timeline']};
const files=NEED[PAGE]||[];
if(files.length)Promise.all(files.map(f=>fetch(src(`data/${f}.json`)).then(r=>r.json()))).then(a=>{const D={};files.forEach((f,i)=>D[f]=a[i]);boot(D)}).catch(e=>console.error('data',e));
else boot({});

function boot(D){
 setTimeout(hwInit,0);
 /* 작업 목록: 연작별로 나눈 전체 목록 */
 if($('series')){const W=D.works,by=Object.fromEntries([...W.works,...W.inst].map(x=>[x.id,x]));
  const it=(x,o={})=>({f:x.f,t:tx(x,'t'),d:tx(x,'d')||x.d,p:tx(x,'p')||tx(x,'c')||'',...o});
  const NEWX=['ㄲ','符','Gen Human v1','가족 추상','사진(고양이)','빨강 해체 (강보현의 빨강)'];
  const S=[
   {id:'inst',n:['설치 구상','Installations'],per:'2024 → 2026.11',y:[2024.6,2026.95],note:['컨퍼런스 전후의 스케치를 2026년 11월에 3D로 렌더했다.','Sketches from around the 2024 conference, rendered in 3D in November 2026.'],link:'installations.html',items:W.inst.map(x=>it(x,{href:'installations.html#'+x.id}))},
   {id:'red',n:['빨강','Red'],per:'2024.2 – 9',y:[2024.1,2024.75],note:['200번 생성한 빨강, 그리고 100장을 겹친 빨강.','Red generated two hundred times; then one hundred reds overlaid.'],link:'red.html',items:['red','redp'].map(k=>it(by[k],{href:'red.html'}))},
   {id:'reg',n:['저작권 등록 편집저작물','Registered compilations'],per:'2024.1 – 3',y:[2024.0,2024.25],note:['등록할 수 없다는 답을 지나 편집저작물로 등록한 네 점.','Four works registered as compilations after a refusal.'],link:'registered.html',items:['fu','gen','cat','fam'].map(k=>it(by[k],{href:'registered.html'}))},
   {id:'solo',n:['단독 작업','Single works'],per:'2023.12 – 2024',y:[2023.92,2024.6],note:['연작에 묶이지 않은 한 점들. 조커의 〈사진〉, ㄲ, 원, 인터미디어, 현대 비너스.','Works that stand alone: the Joker Photo, ㄲ, the circle, the intermedia piece, the modern Venus.'],items:['joker','kk','circle','inter','venus'].map(k=>it(by[k],{m:tx(by[k],'m')}))},
   {id:'new',n:['new 폴더의 실험','Experiments in the new folder'],per:'2023.12 – 2024.1',y:[2023.92,2024.08],note:['등록 작업과 같은 폴더에 남은 실험. 오감 연작, new1–4, 성공팔이.','Experiments left in the same folder as the registered works: the five senses, new1–4, Selling Success.'],items:D.folders.new.items.filter(x=>!x.link&&!NEWX.includes(x.t)).map(x=>it(x))},
   {id:'film',n:['영상','Films'],per:'2024.1',y:[2024.0,2024.08],note:['한 달 동안 네 편.','Four films in one month.'],link:'archive.html#films',items:D.films.map(x=>it(x,{p:tx(x,'c'),href:'archive.html#films'}))},
   {id:'platform',n:['플랫폼 연작','Platform series'],per:'2023.9 – 11',y:[2023.69,2023.86],note:['웹사이트 화면 위에 인물과 한 단어. 바로가기로 연다.','A figure and one word over a website screen, opened by shortcut.'],link:'platform.html',items:D.platform.map(x=>({f:x.f,t:`${x.t} — ${x.w}`,d:x.d,p:tx(x,'note'),href:'platform.html#'+(x.g==='series'?x.k:'opensea')}))},
   {id:'howto',n:['How to 연작','How to series'],per:'2023.9 – 12',y:[2023.68,2023.95],note:['\'그리는 법\'을 말하는 제목, 글자로 짜인 화면.','Titles that promise a "how to", screens woven from letters.'],items:D.folders.old.items.filter(x=>!x.link).map(x=>it(x))},
   {id:'exh',n:['기획전 출품','Exhibition'],per:'2023.7',y:[2023.5,2023.58],note:['협회의 기획전에 걸린 한 점.','One work on the wall of an association\'s exhibition.'],link:'archive.html#origin',items:[{f:'img/w13_exhibit.jpg',t:T('전시장의 출품작','On the wall'),d:'2023.7',href:'archive.html#origin'},{f:'img/w24_tree.jpg',t:T('원본 이미지','The original'),d:'2023.7',href:'archive.html#origin'}]},
   {id:'va',n:['가상의 작가','Virtual artists'],per:'2023.6 – 2024.2',y:[2023.42,2024.15],note:['ChatGPT가 쓴 두 작가, 99점.','Two artists written by ChatGPT, 99 works.'],link:'virtual-artists.html',items:[...D.artists.enzo.slice(0,5).map(x=>({f:x.f,t:x.t,d:'Enzo Bellini',href:'virtual-artists.html'})),...D.artists.luna.slice(0,5).map(x=>({f:x.f,t:x.t,d:'Luna Leopold',href:'virtual-artists.html'}))],more:89},
   {id:'ep',n:['에피소드 연작','Episodes'],per:'2023.4 – 6',y:[2023.25,2023.5],note:['에피소드마다 이미지 세 점과 짧은 시. 25편 75점.','Three images and a short poem per episode: 25 episodes, 75 images.'],link:'archive.html#episodes',items:D.episodes.map(e=>({f:e.items[0].f,t:`Ep.${e.n} ${e.name}`,d:'2023',href:'archive.html#episodes'}))},
   {id:'abs',n:['추상화 컬렉션','Abstraction collection'],per:'2023.6',y:[2023.42,2023.5],note:['감정, 철학서, 클래식 곡의 제목을 붙인 추상 20점.','Twenty abstractions named after emotions, books and music.'],link:'archive.html#episodes',items:D.abstract.map(x=>({f:x.f,t:x.t,d:tx(x,'g')}))}];
  window.__S=S;const total=S.reduce((a,s)=>a+s.items.length+(s.more||0),0);$('wtotal').textContent=total;
  /* 연표 막대 */
  const Y0=2023.2,Y1=2027,X=y=>((y-Y0)/(Y1-Y0)*100).toFixed(2)+'%';
  const yrs=[2024,2025,2026].map(y=>`<i class="gy" style="left:${X(y)}"><span>${y}</span></i>`).join('')+`<i class="gy g23" style="left:0"><span>2023</span></i><i class="gcut" style="left:${X(2024.78)}"><span>${T('2024.10 결별','2024.10 break')}</span></i>`;
  $('gantt').innerHTML=`<div class="gaxis">${yrs}</div>`+S.map((s,i)=>`<button type="button" class="grow" data-s="${s.id}"><span class="gl">${String(i+1).padStart(2,'0')} ${esc(T(s.n[0],s.n[1]))}<small>${s.items.length+(s.more||0)}</small></span><span class="gtrack"><i style="left:${X(s.y[0])};width:calc(${X(s.y[1])} - ${X(s.y[0])})"></i></span></button>`).join('');
  $('gantt').style.setProperty('--rows',S.length);
  $('gantt').addEventListener('click',e=>{const b=e.target.closest('.grow');if(b)document.getElementById('s-'+b.dataset.s).scrollIntoView({behavior:smooth,block:'start'})});
  /* 연작 */
  $('series').innerHTML=S.map((s,i)=>`<section class="ser" id="s-${s.id}"><header><span class="n">${String(i+1).padStart(2,'0')}</span><h2>${esc(T(s.n[0],s.n[1]))}</h2><time>${s.per}</time><p>${esc(T(s.note[0],s.note[1]))}</p><span class="cnt">${s.items.length+(s.more||0)}${T('점',' works')}</span>${s.link?`<a class="btn" href="${s.link}">${T('자세히','More')} →</a>`:''}</header>
   <div class="sg">${s.items.map((x,j)=>{const inner=`<span class="im"><img src="${src(th(x.f))}" alt="" loading="lazy"></span><b>${esc(x.t)}</b><time>${esc(x.d||'')}</time>`;return x.href?`<a class="sc" href="${x.href}">${inner}</a>`:`<button class="sc" type="button" data-s="${i}" data-j="${j}">${inner}</button>`}).join('')}${s.more?`<a class="sc more" href="${s.link}"><span class="im"><b>+${s.more}</b></span><b>${T('나머지 작품','The rest')}</b></a>`:''}</div></section>`).join('');
  $('series').addEventListener('click',e=>{const b=e.target.closest('button.sc');if(!b)return;const x=S[+b.dataset.s].items[+b.dataset.j];open(src(x.f),`${x.t}${x.d?' · '+x.d:''}`,[x.m,x.p].filter(Boolean).join('\n\n'))});
  /* 지금 보고 있는 연작 표시 */
  const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const id=e.target.id.slice(2);document.querySelectorAll('.grow').forEach(b=>b.classList.toggle('on',b.dataset.s===id))}}),{rootMargin:'-40% 0px -55% 0px'});
  document.querySelectorAll('.ser').forEach(x=>so.observe(x))}

 /* 저작권 등록 4점 */
 if($('regw')){$('regw').innerHTML=D.works.works.filter(x=>x.k==='reg').map(x=>`<article class="hw-panel ip"><figure><img src="${src(x.f)}" alt="${esc(tx(x,'t'))}" loading="lazy" style="cursor:zoom-in"></figure><div class="ip-t"><span class="reg">${T('등록','Registered')} ${esc(x.r)}</span><h3>${esc(tx(x,'t'))}</h3><div class="m">${esc(tx(x,'m'))}</div><p class="txt">${esc(tx(x,'p'))}</p></div></article>`).join('');
  $('regw').addEventListener('click',e=>{const im=e.target.closest('figure img');if(im)open(im.src,im.alt,'')})}

 /* 바탕화면 */
 if($('deskA')){const P=D.platform.filter(p=>p.g==='series').sort((a,b)=>a.lnk<b.lnk?-1:1),desk=$('deskA');let z=10,n=0;
  $('icons').innerHTML=P.map((p,i)=>`<button class="ico" type="button" data-i="${i}" aria-label="${esc(p.icon)}"><i><img src="${src(p.f)}" alt=""></i>${esc(p.icon)}</button>`).join('');
  const win=i=>{const p=P[i];let w=desk.querySelector(`.win[data-i="${i}"]`);
   if(!w){w=document.createElement('div');w.className='win';w.dataset.i=i;w.setAttribute('role','dialog');w.setAttribute('aria-label',p.file);
    w.innerHTML=`<div class="bar"><span>${esc(p.file)} · ${esc(p.w)}</span><button type="button" aria-label="${T('닫기','Close')}">✕</button></div><img src="${src(p.f)}" alt="${esc(p.t)} — ${esc(p.w)}">`;
    const W=desk.clientWidth,H=desk.clientHeight,k=n++%5;w.style.left=Math.min(W*.3+k*24,W*.42)+'px';w.style.top=Math.min(H*.06+k*22,H*.3)+'px';desk.appendChild(w);
    w.querySelector('.bar button').addEventListener('click',ev=>{ev.stopPropagation();w.remove()});
    w.querySelector('img').addEventListener('dblclick',()=>open(src(p.f),`${p.t} — ${p.w} · ${p.d}`,tx(p,'note')));
    const bar=w.querySelector('.bar');let sx,sy,ox,oy,on=false;
    w.addEventListener('pointerdown',()=>{w.style.zIndex=++z});
    bar.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;on=true;sx=e.clientX;sy=e.clientY;ox=w.offsetLeft;oy=w.offsetTop;bar.setPointerCapture(e.pointerId)});
    bar.addEventListener('pointermove',e=>{if(!on)return;w.style.left=cl(ox+e.clientX-sx,-w.offsetWidth*.6,desk.clientWidth-60)+'px';w.style.top=cl(oy+e.clientY-sy,0,desk.clientHeight-40)+'px'});
    bar.addEventListener('pointerup',()=>{on=false})}
   w.style.zIndex=++z};
  $('icons').addEventListener('click',e=>{const b=e.target.closest('.ico');if(b)win(+b.dataset.i)});
  win(P.findIndex(p=>p.k==='youtube'));
  const how=D.folders.old.items.filter(x=>!x.link);
  $('howg').innerHTML=how.map((x,i)=>`<button class="wcard" type="button" data-i="${i}"><div class="im" style="aspect-ratio:1/1"><img src="${src(x.f)}" alt="" loading="lazy"></div><div class="t"><h3>${esc(tx(x,'t'))}</h3><time>${esc(x.d)}</time></div><p>${esc(tx(x,'c'))}</p></button>`).join('');
  $('howg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=how[+b.dataset.i];open(src(x.f),`${tx(x,'t')} · ${x.d}`,tx(x,'c'))})}

 /* 가상 작가 */
 if($('vgrid')){const AR=D.artists,NAMES=new RegExp('('+AR.names.map(n=>n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')','g');
  const V={enzo:AR.enzo,luna:AR.luna},LBL={enzo:['Enzo Bellini',T('이탈리아어 원문','Original Italian')],luna:['Luna Leopold',T('일본어 원문','Original Japanese')]};let vk='enzo',vi=0;
  const INTRO_EN={enzo:'Hello, I am Enzo Bellini. Born in Tuscany, I studied at the Accademia di Belle Arti in Rome. My world begins with a subtle perception of space and the endless wish to expand it, inspired by Kusama\'s repetition, Kapoor\'s depth and Chagall\'s dreamlike colour.',luna:'Hello, I am Luna Leopold, a contemporary artist who loves pop art and cute characters. Through cityscapes and the characters living in them I explore contemporary society, lately mixing digital culture with retro feeling.'};
  const showV=i=>{vi=i;const x=V[vk][i];$('vpI').src=src(x.f);$('vpI').alt=x.t;$('vpN').textContent=`${LBL[vk][0]} · ${i+1} / ${V[vk].length}`;$('vpT').textContent=x.t;
   $('vpP').innerHTML='Prompt: '+esc(x.p).replace(NAMES,'<mark>$1</mark>');
   $('vpK').textContent=EN?'':(x.ko||'');$('vpO').hidden=!x.o;$('vpO').open=EN;$('vpO').querySelector('summary').textContent=LBL[vk][1];$('vpOt').textContent=x.o||'';
   [...$('vgrid').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===i))};
  const showVK=k=>{vk=k;const n=AR.count[k],t=V[k].length;
   $('vmA').innerHTML=T(`${LBL[k][0]}의 프롬프트 ${t}개 가운데 <b style="color:var(--sun)">${n}개</b>가 실존 작가의 이름을 빌린다.`,`Of ${LBL[k][0]}'s ${t} prompts, <b style="color:var(--sun)">${n}</b> borrow the names of real artists.`);$('vmB').style.width=(n/t*100)+'%';
   $('vintro').textContent=EN?INTRO_EN[k]:(AR.intro[k]||'');
   $('vgrid').innerHTML=V[k].map((x,i)=>`<button type="button" data-i="${i}" aria-label="${esc(x.t)}"><img src="${src(x.f)}" alt="" loading="lazy"></button>`).join('');
   ['vt0','vt1'].forEach((id,j)=>{const on=(j===0)===(k==='enzo');$(id).setAttribute('aria-pressed',on);$(id).setAttribute('aria-selected',on)});showV(0)};
  $('vt0').addEventListener('click',()=>showVK('enzo'));$('vt1').addEventListener('click',()=>showVK('luna'));
  $('vgrid').addEventListener('click',e=>{const b=e.target.closest('button');if(b)showV(+b.dataset.i)});
  $('vpI').addEventListener('click',()=>{const x=V[vk][vi];open(src(x.f),x.t,'Prompt: '+x.p+(!EN&&x.ko?'\n\n'+x.ko:''))});
  showVK('enzo')}

 /* 보관함 릴 */
 if($('reel')){const reel=$('reel'),rr=$('rr'),A=D.archive;rr.max=A.length-1;
  reel.innerHTML=A.map((x,i)=>`<figure><img src="${src(x.f)}" alt="${esc(tx(x,'t'))}" loading="${i<2?'eager':'lazy'}"><figcaption><b>${esc(tx(x,'d'))}</b><span>${esc(tx(x,'t'))}</span></figcaption></figure>`).join('');
  const figs=[...reel.children];
  const go=i=>{const f=figs[i];reel.scrollTo({left:f.offsetLeft-reel.offsetLeft-(reel.clientWidth-f.offsetWidth)/2,behavior:smooth})};
  const set=i=>{rr.value=i;$('rdate').textContent=tx(A[i],'d')};set(0);
  rr.addEventListener('input',()=>{const i=+rr.value;set(i);go(i)});
  let t0=0;reel.addEventListener('scroll',()=>{clearTimeout(t0);t0=setTimeout(()=>{const c=reel.scrollLeft+reel.clientWidth/2+reel.offsetLeft;let b=0,bd=1e9;figs.forEach((f,i)=>{const d=Math.abs(f.offsetLeft+f.offsetWidth/2-c);if(d<bd){bd=d;b=i}});set(b)},60)},{passive:true});
  reel.addEventListener('click',e=>{const f=e.target.closest('figure');if(!f)return;const x=A[figs.indexOf(f)];open(src(x.f),`${tx(x,'d')}`,tx(x,'t'))});
  let pl=0;$('rplay').addEventListener('click',()=>{if(pl){clearInterval(pl);pl=0;$('rplay').textContent='▶';return}$('rplay').textContent='❚❚';pl=setInterval(()=>{let i=+rr.value+1;if(i>=A.length)i=0;set(i);go(i)},1600)})}

 /* 에피소드 */
 if($('epbar')){const E=D.episodes;let ei=0;
  $('epbar').innerHTML=E.map((e,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===0}" aria-label="Ep.${e.n} ${esc(e.name)}">${e.n}</button>`).join('');
  const show=i=>{ei=(i+E.length)%E.length;const e=E[ei];$('epT').textContent=`Ep.${e.n} ${e.name}`;$('epS').textContent=tx(e,'sub')||T('2023 · Midjourney · 이미지 3점','2023 · Midjourney · three images');
   $('ep3').innerHTML=e.items.map((x,j)=>`<figure><button type="button" data-j="${j}" aria-label="${esc(x.t)}"><img src="${src(x.f)}" alt="${esc(x.t)}" loading="lazy"></button><h4>〈${esc(x.t)}〉</h4>${x.poem.length?`<p class="poem" lang="ko">${esc(x.poem.join('\n'))}</p>`:''}</figure>`).join('');
   [...$('epbar').children].forEach((b,j)=>b.setAttribute('aria-pressed',j===ei));const b=$('epbar').children[ei];$('epbar').scrollTo({left:b.offsetLeft-$('epbar').clientWidth/2,behavior:smooth})};
  $('epbar').addEventListener('click',e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)});
  $('epPrev').addEventListener('click',()=>show(ei-1));$('epNext').addEventListener('click',()=>show(ei+1));
  $('ep3').addEventListener('click',e=>{const b=e.target.closest('button[data-j]');if(!b)return;const x=E[ei].items[+b.dataset.j];open(src(x.f),`Ep.${E[ei].n} 〈${x.t}〉 · 2023`,x.poem.join('\n'))});
  show(0);
  const AB=D.abstract,G=[['all','전체','All'],['감정','감정','Emotion'],['철학','철학','Philosophy'],['클래식','클래식','Classical']];
  $('absf').innerHTML=G.map((g,i)=>`<button class="chip" type="button" data-g="${g[0]}" aria-pressed="${i===0}">${T(g[1],g[2])}</button>`).join('');
  const sa=g=>{const L=AB.filter(x=>g==='all'||x.g===g);$('absg').innerHTML=L.map(x=>`<button type="button" data-f="${esc(src(x.f))}" data-t="${esc(x.t)}"><img src="${src(x.f)}" alt="${esc(x.t)}" loading="lazy"><span>${esc(tx(x,'g'))} · ${esc(x.t)}</span></button>`).join('');[...$('absf').children].forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===g))};
  $('absf').addEventListener('click',e=>{const b=e.target.closest('button');if(b)sa(b.dataset.g)});
  $('absg').addEventListener('click',e=>{const b=e.target.closest('button');if(b)open(b.dataset.f,b.dataset.t,'2023 · Midjourney')});sa('all')}

 /* 폴더 */
 if($('fxg')){const F=D.folders;let fk='old';
  const show=k=>{fk=k;const f=F[k];$('fpath').textContent=`${T('바탕 화면','Desktop')} › ${T('예술','art')} › ${f.label}   ${f.range}`;$('fnote').textContent=tx(f,'note');
   $('fxg').innerHTML=f.items.map((x,i)=>`<button type="button" data-i="${i}"><img src="${src(x.f)}" alt="" loading="lazy"><b>${esc(tx(x,'t'))}</b><span>${esc(x.d)}</span><em>${esc(tx(x,'c'))}</em></button>`).join('');
   $('fo').setAttribute('aria-selected',k==='old');$('fn').setAttribute('aria-selected',k==='new')};
  $('fo').addEventListener('click',()=>show('old'));$('fn').addEventListener('click',()=>show('new'));
  $('fxg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=F[fk].items[+b.dataset.i];if(x.link){location.href=x.link;return}open(src(x.f),`${tx(x,'t')} · ${x.d}`,tx(x,'c'))});show('old')}

 /* 영상 */
 if($('filmg'))$('filmg').innerHTML=D.films.map(x=>`<article class="hw-panel film"><div class="scr">${x.v?`<video src="${src(x.v)}" poster="${src(x.f)}" controls muted playsinline preload="none"></video>`:`<img src="${src(x.f)}" alt="" loading="lazy">`}</div><div class="m">${esc(x.d)} · ${esc(tx(x,'m'))}</div><h3>${esc(tx(x,'t'))}</h3><p>${esc(tx(x,'c'))}</p></article>`).join('');

 /* 빨강 해체 기록 */
 if($('logl')){const RW=D.red.words,rv=$('rv'),log=$('log');$('loghead').textContent=D.red.head;if($('wcount'))$('wcount').textContent=RW.length;
  $('logl').innerHTML=RW.map(w=>`<li>${esc(w)}</li>`).join('');const lis=[...$('logl').children];let last=-2;
  const paint=()=>{const d=rv.duration||84,t=rv.currentTime||0,k=Math.min(RW.length-1,Math.floor(t/d*RW.length));$('rn').textContent=Math.min(200,Math.round(t/d*200));
   if(k===last)return;last=k;lis.forEach((l,i)=>{l.classList.toggle('w',i<=k);l.classList.toggle('now',i===k)});const n=lis[k];if(n){const top=n.offsetTop-log.clientHeight/2;if(Math.abs(log.scrollTop-top)>40)log.scrollTo({top,behavior:smooth})}};
  let rf=0;const loop=()=>{paint();if(!rv.paused)rf=requestAnimationFrame(loop)};
  rv.addEventListener('play',()=>{cancelAnimationFrame(rf);loop()});rv.addEventListener('seeked',paint);rv.addEventListener('timeupdate',paint);
  if(!RM){const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>.5)rv.play().catch(()=>{});else if(!e.isIntersecting)rv.pause()}),{threshold:[0,.5]});o.observe(rv)}}

 /* 세 갈래 */
 if($('tri')){const lab=[T('같은 시기 한국 생성형 AI 예술','Korean generative AI art'),'『AI와 예술』 2024','『포스트 AI』 2026'];
  const col=(c,cls,l)=>`<div class="${cls}" data-l="${esc(l)}"><p>${esc(EN?c[1]:c[0])}</p><small class="s">${esc(c[2])}</small></div>`;
  $('tri').insertAdjacentHTML('beforeend',D.compare.map(r=>`<div class="kk">${esc(tx(r,'k'))}</div>${col(r.a,'x',lab[0])}${col(r.b,'y',lab[1])}${col(r.c,'z',lab[2])}`).join(''))}

 /* 곡면 스크린: 작업 전체를 휘어진 화면에 띄운다 */
 if($('cvr')&&window.__S){const ring=$('cvr'),stage=$('cv'),all=[];window.__S.forEach((s,si)=>s.items.forEach((x,j)=>all.push({...x,si,j,sn:T(s.n[0],s.n[1])})));
  const ROWS=innerWidth<700?2:3,per=Math.ceil(all.length/ROWS),step=360/per;
  const cs=()=>parseFloat(getComputedStyle(stage).getPropertyValue('--cw'))||170;
  ring.innerHTML=all.map((x,i)=>`<${x.href?'a':'button'} class="cvc" ${x.href?`href="${x.href}"`:'type="button"'} data-i="${i}" aria-label="${esc(x.t)} — ${esc(x.sn)}"><img src="${src(th(x.f))}" alt="" loading="lazy" draggable="false"><span><b>${esc(x.t)}</b><i>${esc(x.sn)}</i></span></${x.href?'a':'button'}>`).join('');
  const cards=[...ring.children];let rot=0,vel=0,R=0,auto=!RM,drag=null,moved=0;
  const layout=()=>{const w=cs(),gap=w*.1;R=per*(w+gap)/(2*Math.PI);cards.forEach((c,i)=>{const col=i%per,row=(i/per)|0;c._a=col*step;c._y=(row-(ROWS-1)/2)*(w*1.22)})};
  const render=()=>{ring.style.transform=`translateZ(${R*.55}px)`;cards.forEach(c=>{let a=((c._a+rot)%360+540)%360-180;const vis=Math.abs(a)<78;c.style.visibility=vis?'visible':'hidden';if(vis)c.style.transform=`translate(-50%,-50%) translateY(${c._y}px) rotateY(${a}deg) translateZ(${-R}px)`})};
  layout();render();addEventListener('resize',()=>{layout();render()});
  const tick=()=>{if(!drag){if(Math.abs(vel)>.01){rot+=vel;vel*=.94}else if(auto)rot-=.04}render();requestAnimationFrame(tick)};requestAnimationFrame(tick);
  stage.addEventListener('pointerdown',e=>{drag={x:e.clientX,t:performance.now()};moved=0;auto=false;vel=0;stage.setPointerCapture(e.pointerId)});
  stage.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x;drag.x=e.clientX;moved+=Math.abs(dx);rot+=dx*.09;vel=dx*.09});
  stage.addEventListener('pointerup',e=>{const was=moved;drag=null;if(was<6){const c=document.elementFromPoint(e.clientX,e.clientY)?.closest('.cvc');if(c){if(c.tagName==='A')location.href=c.href;else{const x=all[+c.dataset.i];open(src(x.f),`${x.t}${x.d?' · '+x.d:''}`,[x.m,x.p].filter(Boolean).join('\n\n'))}}}});
  ring.addEventListener('click',e=>{if(e.target.closest('.cvc'))e.preventDefault()});
  ring.addEventListener('keydown',e=>{const c=e.target.closest('.cvc');if(c&&e.key==='Enter'){e.preventDefault();c.tagName==='A'?location.href=c.href:open(src(all[+c.dataset.i].f),all[+c.dataset.i].t,'')}});
  ring.addEventListener('focusin',e=>{const c=e.target.closest('.cvc');if(c){auto=false;rot=-c._a;render()}});
  $('cvL').addEventListener('click',()=>{auto=false;vel=1.6});$('cvR').addEventListener('click',()=>{auto=false;vel=-1.6})}

 /* 17,000장 무한 캔버스 */
 if($('inf')){const cv=$('inf'),g=cv.getContext('2d'),A=D.archive,TW=445,TH=290,COLS=6,ROWS=Math.ceil(A.length/COLS),WW=COLS*TW,WH=ROWS*TH,imgs=A.map(x=>{const m=new Image();m.src=src(x.f);m.onload=()=>dirty=true;return m});
  let ox=0,oy=0,vx=0,vy=0,drag=null,dirty=true,dpr=Math.min(devicePixelRatio||1,2),moved=0;
  const size=()=>{cv.width=cv.clientWidth*dpr;cv.height=cv.clientHeight*dpr;dirty=true};size();addEventListener('resize',size);
  const md=(a,b)=>((a%b)+b)%b;
  const draw=()=>{const W=cv.clientWidth,H=cv.clientHeight;g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#050505';g.fillRect(0,0,W,H);
   const sx=md(ox,WW),sy=md(oy,WH);for(let y=-sy-TH;y<H+TH;y+=TH)for(let x=-sx-TW;x<W+TW;x+=TW){const cx=Math.floor((x+ox)/TW+1e-6),cy=Math.floor((y+oy)/TH+1e-6),k=(md(cy,ROWS)*COLS+md(cx+cy*2,COLS))%A.length,m=imgs[k];
    if(m.complete&&m.naturalWidth)g.drawImage(m,x+3,y+3,TW-6,TH-6);else{g.fillStyle='#151413';g.fillRect(x+3,y+3,TW-6,TH-6)}
    g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x+3,y+TH-30,TW-6,27);g.fillStyle='#e9e4da';g.font='600 12px Archivo, sans-serif';g.fillText(tx(A[k],'d'),x+12,y+TH-12)}
   const c=pick(W/2,H/2);$('infd').textContent=tx(A[c],'d');$('inft').textContent=tx(A[c],'t')};
  const pick=(px,py)=>{const cx=Math.floor((px+ox)/TW),cy=Math.floor((py+oy)/TH);return (md(cy,ROWS)*COLS+md(cx+cy*2,COLS))%A.length};
  const loop=()=>{if(!drag&&(Math.abs(vx)+Math.abs(vy)>.05)){ox-=vx;oy-=vy;vx*=.93;vy*=.93;dirty=true}else if(!drag&&!RM&&auto){ox+=.25;dirty=true}if(dirty){draw();dirty=false}requestAnimationFrame(loop)};let auto=true;requestAnimationFrame(loop);
  cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};moved=0;auto=false;vx=vy=0;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);ox-=dx;oy-=dy;vx=dx;vy=dy;dirty=true});
  cv.addEventListener('pointerup',e=>{drag=null;if(moved<6){const r=cv.getBoundingClientRect(),x=A[pick(e.clientX-r.left,e.clientY-r.top)];open(src(x.f),tx(x,'d'),tx(x,'t'))}});
  cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-TW,0],ArrowRight:[TW,0],ArrowUp:[0,-TH],ArrowDown:[0,TH]}[e.key];if(k){e.preventDefault();auto=false;ox+=k[0];oy+=k[1];dirty=true}})}

 /* 빨강 해체 직접 해보기 */
 if($('mk')){const c=$('mk'),g=c.getContext('2d'),RW=D.red.words,S=512,off=document.createElement('canvas');off.width=off.height=256;const og=off.getContext('2d');let n=0,timer=0;
  const reset=()=>{n=0;g.fillStyle='#fff';g.fillRect(0,0,S,S);$('mkn').textContent=0;$('mkw').innerHTML='';$('mkend').hidden=true};
  const gen=()=>{og.clearRect(0,0,256,256);const h=(350+Math.random()*30)%360;og.fillStyle=`hsl(${h},${70+Math.random()*30}%,${28+Math.random()*24}%)`;og.fillRect(0,0,256,256);
   for(let i=0;i<14;i++){const x=Math.random()*256,y=Math.random()*256,r=20+Math.random()*120,gr=og.createRadialGradient(x,y,0,x,y,r),hh=(345+Math.random()*40)%360;gr.addColorStop(0,`hsla(${hh},${60+Math.random()*40}%,${20+Math.random()*45}%,.9)`);gr.addColorStop(1,`hsla(${hh},80%,40%,0)`);og.fillStyle=gr;og.fillRect(0,0,256,256)}
   for(let i=0;i<600;i++){og.fillStyle=`rgba(${Math.random()*80|0},0,0,${Math.random()*.25})`;og.fillRect(Math.random()*256,Math.random()*256,2,2)}};
  const one=()=>{if(n>=200)return;n++;gen();$('mkp').getContext('2d').drawImage(off,0,0,96,96);g.globalAlpha=.02;g.drawImage(off,0,0,S,S);g.globalAlpha=1;$('mkn').textContent=n;
   const wi=Math.min(RW.length-1,Math.floor((n-1)*RW.length/200)),prev=n>1?Math.min(RW.length-1,Math.floor((n-2)*RW.length/200)):-1;
   if(wi!==prev){const li=document.createElement('li');li.textContent=RW[wi];$('mkw').prepend(li);if($('mkw').children.length>14)$('mkw').lastChild.remove()}
   if(n>=200){stop();$('mkend').hidden=false}};
  const stop=()=>{clearInterval(timer);timer=0;$('mkauto').textContent=T('자동','Auto')};
  reset();$('mk1').addEventListener('click',one);c.addEventListener('click',one);$('mk10').addEventListener('click',()=>{for(let i=0;i<10;i++)one()});
  $('mkauto').addEventListener('click',()=>{if(timer){stop();return}timer=setInterval(one,RM?400:90);$('mkauto').textContent=T('멈춤','Stop')});
  $('mkr').addEventListener('click',()=>{stop();reset()})}

 /* 두 갈래: 작업의 흐름과 같은 시기 생성형 AI 예술 */
 if($('duo')){const duo=$('duo'),ev=(x,cls)=>`<div class="dev ${cls}"><time>${esc(x[0])}</time><b>${esc(EN?x[2]:x[1])}</b>${(EN?x[4]:x[3]).trim()?`<p>${esc(EN?x[4]:x[3])}</p>`:''}</div>`;
  const lin=c=>c.length?`<div class="dlin"><span>${T('계보','Lineage')}</span>${c.map(x=>`<em title="${esc(EN?x[4]:x[3])}">${esc(EN?x[2]:x[1])}</em>`).join('')}</div>`:'';
  let after=false;
  duo.insertAdjacentHTML('beforeend',D.timeline.map((r,i)=>{if(r.cut){after=true;return `<div class="dcut" id="dcut"><span>${esc(tx(r,'cut'))}</span></div>`}
   return `<div class="drow${after?' post':''}" data-i="${i}"><div class="dcol a" data-l="${T('강보현','Kang Bohyun')}">${r.a.map(x=>ev(x,'a')).join('')}${lin(r.c)}</div><div class="dper"><span>${esc(tx(r,'t'))}</span></div><div class="dcol b" data-l="${T('같은 시기','Same years')}">${r.b.length?r.b.map(x=>ev(x,'b')).join(''):`<div class="dnone">—</div>`}</div></div>`}).join(''));
  const svg=$('duoSvg'),NS='http://www.w3.org/2000/svg';let pr,pg,len1=0,len2=0;
  const draw=()=>{const W=duo.clientWidth,H=duo.scrollHeight,mid=duo.querySelector('.dper');if(!mid||innerWidth<760){svg.innerHTML='';return}
   const m=mid.getBoundingClientRect(),d=duo.getBoundingClientRect(),cx=m.left-d.left+m.width/2,cut=$('dcut'),cy=cut.offsetTop+cut.offsetHeight/2,top=duo.querySelector('.drow').offsetTop;
   svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',W);svg.setAttribute('height',H);
   const rx=cx-9,gx=cx+9,far=8;
   svg.innerHTML=`<path class="lg" d="M${gx} ${top} L${gx} ${H-20}"/><path class="lr" d="M${rx} ${top} L${rx} ${cy-24} C${rx} ${cy+50},${far} ${cy-10},${far} ${cy+70} L${far} ${H-20}"/>`;
   pg=svg.querySelector('.lg');pr=svg.querySelector('.lr');len1=pr.getTotalLength();len2=pg.getTotalLength();
   [pr,pg].forEach((p,j)=>{const L=j?len2:len1;p.style.strokeDasharray=L;});
   duo.querySelectorAll('.drow').forEach(r=>{const y=r.offsetTop+28,post=r.classList.contains('post');
    if(r.querySelector('.dev.a')){const c=document.createElementNS(NS,'circle');c.setAttribute('cx',post?far:rx);c.setAttribute('cy',y);c.setAttribute('r',5);c.setAttribute('class','pr');svg.appendChild(c)}
    if(r.querySelector('.dev.b')){const c=document.createElementNS(NS,'circle');c.setAttribute('cx',gx);c.setAttribute('cy',y);c.setAttribute('r',4);c.setAttribute('class','pg');svg.appendChild(c)}});
   prog()};
  const prog=()=>{if(!pr)return;const r=duo.getBoundingClientRect(),k=RM?1:cl((innerHeight*.75-r.top)/r.height,0,1);pr.style.strokeDashoffset=len1*(1-k);pg.style.strokeDashoffset=len2*(1-k)};
  addEventListener('scroll',prog,{passive:true});let dt=0;addEventListener('resize',()=>{clearTimeout(dt);dt=setTimeout(draw,150)});
  draw();document.fonts&&document.fonts.ready.then(draw);addEventListener('load',draw);
  duo.addEventListener('pointerover',e=>{const r=e.target.closest('.drow');duo.querySelectorAll('.drow').forEach(x=>x.classList.toggle('on',x===r));duo.classList.toggle('hl',!!r)});
  duo.addEventListener('pointerleave',()=>{duo.classList.remove('hl')});
  $('duoF').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const f=b.dataset.f;duo.classList.toggle('only-a',f==='a');duo.classList.toggle('only-b',f==='b');[...$('duoF').children].forEach(x=>x.setAttribute('aria-pressed',x===b))})}

}

/* ── 프롬프트 조합기 */
if($('slots')){
 const SL=[{k:'obj',l:['대상','Subject'],h:['표상되는 단어','a word that can be pictured'],o:[['고양이','a cat'],['없음','none']]},{k:'el',l:['요소','Element'],h:['대상을 구체화하는 다른 대상','another subject that defines it'],o:[['나무','a tree'],['없음','none']]},
  {k:'rel',l:['대상의 관계','Relation'],h:['구도와 형태','composition and form'],o:[['나무 위','on the tree'],['나무 아래','under the tree'],['없음','none']]},{k:'mod',l:['외적으로 꾸미는 말','Outer modifiers'],h:['색과 형태','color and form'],o:[['회색 줄무늬, 초록 눈','grey stripes, green eyes'],['없음','none']]},
  {k:'sty',l:['스타일','Style'],h:['큰 미적 변화','a large aesthetic shift'],o:[['없음','none'],['유화','oil painting'],['수채화','watercolor'],['반 고흐 풍','in the style of Van Gogh'],['입체주의','Cubism']]},
  {k:'kw',l:['2022년식 품질 키워드','2022-style quality keywords'],h:['',''],o:[['넣지 않음','none'],['trending on artstation, highly detailed','trending on artstation, highly detailed']]},
  {k:'met',l:['추상적 비유','Abstract metaphor'],h:['죽음에 대하여','about death'],o:[['쓰지 않음','none'],['어둠이 휘몰아치는 장면','a swirl of darkness']]}];
 const I=EN?1:0,S={obj:0,el:0,rel:0,mod:0,sty:1,kw:0,met:0};
 $('slots').innerHTML=SL.map(s=>`<div class="slot"><b>${s.l[I]}${s.h[I]?`<small>${s.h[I]}</small>`:''}</b><div class="seg" role="group" aria-label="${s.l[I]}">${s.o.map((o,j)=>`<button type="button" data-k="${s.k}" data-v="${j}" aria-pressed="${S[s.k]===j}">${esc(o[I])}</button>`).join('')}</div></div>`).join('');
 const compose=()=>{const g=k=>SL.find(s=>s.k===k).o[S[k]][I];const obj=S.obj===0,el=S.el===0,rel=S.rel!==2,mod=S.mod===0,met=S.met===1,kw=S.kw===1,sty=S.sty,styN=g('sty');let t='';
  if(met)t=T('어둠이 깊게 휘몰아치고, 그림자가 모든 것을 감싸는 장면','a scene where darkness swirls deep and shadow wraps everything');
  else if(EN){const cat=obj?`${mod?'<em>a grey-striped, green-eyed</em> ':'a '}cat`:'';if(obj&&el&&rel)t=`${cat} lying <em>${S.rel===0?'on':'under'} a tree</em>`;else if(obj&&el)t=`${cat} and a tree`;else if(obj)t=cat;else if(el)t='a tree'}
  else{const cat=obj?`${mod?'<em>회색 줄무늬에 초록색 눈을 가진</em> ':''}고양이`:'';if(obj&&el&&rel)t=`<em>${S.rel===0?'나무 위에':'나무 아래에'}</em> 엎드려 있는 ${cat}`;else if(obj&&el)t=`${cat}와 나무`;else if(obj)t=cat;else if(el)t='나무'}
  if(sty)t+=(t?', ':'')+styN;if(kw)t+=(t?', ':'')+'trending on artstation, highly detailed';$('ptxt').innerHTML=t||T('(빈 프롬프트)','(empty prompt)');
  const V=[];const add=(c,a,b)=>V.push([c,T(a,b)]);
  if(met)add('no','비유만으로는 대상이 없어 형태로 표상할 수 없다.','A metaphor alone has no subject; it cannot be pictured as form.');
  else if(!obj&&!el)add('no','대상이 없다. 표상되지 않는 말로 만든 이미지는 데이터의 편향이다.','No subject. An image from words that cannot be pictured is the bias of the data.');
  else if(obj&&!el&&!rel&&!mod)add('mid','대상만 넣으면 현실의 이상이 그려질 뿐이다.','A subject alone only draws the ideal of reality.');
  else if(obj)add('ok','하나 이상의 대상이 있다.','There is at least one subject.');else add('mid','고양이 없이 나무만 남았다.','Only the tree remains.');
  if(!met){if(obj&&el&&rel)add('ok','관계가 구도를 설명한다. 나무 위와 아래는 시점과 색이 전혀 다른 그림이 된다.','The relation explains the composition: on or under the tree makes a different viewpoint and color.');else if(el&&!rel)add('mid','요소는 있지만 관계가 없다. 구도는 모델이 정한다.','An element but no relation: the model decides the composition.');else add('mid','요소가 없다. 대상을 구체화할 다른 대상이 필요하다.','No element: another subject is needed to define it.');
   add(mod?'ok':'mid',mod?'색과 형태를 꾸미는 말이 미감을 만든다. 고를 때 그 일치를 본다.':'꾸미는 말이 없다. 미감은 모델의 평균에 맡겨진다.',mod?'Words for color and form make the aesthetic; choosing checks the match.':'No modifiers: the aesthetic is left to the model\'s average.');
   if(obj&&el&&rel&&mod)add('ok','네 가지가 결합했다. 특정 이미지를 모사할 수 있는 좋은 프롬프트.','All four combine: a good prompt that can depict one specific image.');else add('no','일부만 넣어도 이미지는 나온다. 그것은 프롬프트가 아니라 모델의 편향이다.','An image appears with only some of them. That shows the model\'s bias, not a prompt.')}
  if(sty===3||sty===4)add('no','작가 이름과 사조는 모사를 방해한다.','Painters\' names and movements get in the way of depiction.');else if(sty)add('ok',`'${styN}'는 큰 미적 변화를 주는 스타일이다.`,`'${styN}' is a style: a large aesthetic shift.`);
  if(kw)add('no','2022년의 품질 키워드. 지금의 모델에는 필요 없다.','A 2022 quality keyword. Today\'s models do not need it.');
  $('pv').innerHTML=V.map(([c,x])=>`<li class="${c}"><i>${c==='ok'?'✓':c==='no'?'✕':'–'}</i><span>${esc(x)}</span></li>`).join('')};
 $('slots').addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;S[b.dataset.k]=+b.dataset.v;b.parentNode.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));compose()});compose()}

/* ── 설치: 방울과 굿 소리 (켜야만 난다) */
const sndBtn=$('snd');
if(sndBtn){let ac=null,on=false,drone=null,beat=0,lastBell=0;const stakeV=document.querySelector('#stake video');
 const bell=(f,v=.18)=>{const t=ac.currentTime,o=ac.createGain();o.gain.value=v;o.connect(ac.destination);[[1,1],[2.76,.5],[5.4,.28],[8.93,.12]].forEach(([r,a])=>{const s=ac.createOscillator(),gg=ac.createGain();s.type='sine';s.frequency.value=f*r;gg.gain.setValueAtTime(a,t);gg.gain.exponentialRampToValueAtTime(.0001,t+1.6/r+.25);s.connect(gg).connect(o);s.start(t);s.stop(t+2)})};
 const hit=(v=.5)=>{const t=ac.currentTime,len=.18,b=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3);
  const s=ac.createBufferSource(),bp=ac.createBiquadFilter(),gg=ac.createGain();s.buffer=b;bp.type='bandpass';bp.frequency.value=900+Math.random()*900;bp.Q.value=1.4;gg.gain.value=v;s.connect(bp).connect(gg).connect(ac.destination);s.start(t);
  const o=ac.createOscillator(),og=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(55,t+.25);og.gain.setValueAtTime(v*.9,t);og.gain.exponentialRampToValueAtTime(.0001,t+.35);o.connect(og).connect(ac.destination);o.start(t);o.stop(t+.4)};
 const scale=[523,587,698,784,880,1046,1174];
 const shV=document.querySelector('#shaman video');
 const startDrone=()=>{if(shV){shV.muted=false;shV.play().catch(()=>{});return}if(drone)return;const m=ac.createGain();m.gain.value=0;m.connect(ac.destination);const os=[55,82.5,110.7].map((f,i)=>{const o=ac.createOscillator();o.type=i?'sawtooth':'sine';o.frequency.value=f;const lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=320;o.connect(lp).connect(m);o.start();return o});
  m.gain.linearRampToValueAtTime(.06,ac.currentTime+2);drone={m,os};const go=()=>{if(!drone)return;hit(.35+Math.random()*.25);if(Math.random()<.35)setTimeout(()=>drone&&hit(.25),120+Math.random()*120);beat=setTimeout(go,280+Math.random()*520)};go()};
 const stopDrone=()=>{if(shV)shV.muted=true;if(!drone)return;clearTimeout(beat);const d=drone;drone=null;d.m.gain.linearRampToValueAtTime(0,ac.currentTime+.8);setTimeout(()=>d.os.forEach(o=>o.stop()),900)};
 const visShaman=new IntersectionObserver(es=>es.forEach(e=>{if(!on)return;e.isIntersecting&&e.intersectionRatio>.5?startDrone():stopDrone()}),{threshold:[0,.5,1]});
 const sh=$('shaman');
 const setOn=v=>{on=v;sndBtn.setAttribute('aria-pressed',v);sndBtn.textContent=v?T('소리 끄기','Sound off'):T('소리 켜기','Sound on');if(stakeV)stakeV.muted=!v;if(!v)stopDrone();else if(sh){const r=sh.getBoundingClientRect();if(r.left<innerWidth*.7&&r.right>innerWidth*.3&&r.top<innerHeight&&r.bottom>0)startDrone()}};
 sndBtn.addEventListener('click',()=>{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();ac.resume();setOn(!on);if(on)bell(scale[3],.2)});
 document.querySelectorAll('#stake,#shaman').forEach(el=>el.addEventListener('pointermove',e=>{if(!on)return;const t=performance.now();if(t-lastBell<140)return;lastBell=t;bell(scale[(Math.random()*scale.length)|0],.12)}));
 /* 가로 벽 안에서 샤먼 패널이 화면 가운데 올 때 굿 소리 */
 addEventListener('scroll',()=>{if(!on||!sh)return;const r=sh.getBoundingClientRect(),mid=r.left<innerWidth*.7&&r.right>innerWidth*.3&&r.top<innerHeight&&r.bottom>0;mid?startDrone():stopDrone()},{passive:true})}

/* ── 설치: 렌더 크게 보기 */
document.querySelectorAll('.ith').forEach(b=>b.addEventListener('click',()=>open(b.dataset.f,b.dataset.t,b.dataset.p)));
document.querySelectorAll('.ivid').forEach(v=>{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)v.play().catch(()=>{});else v.pause()}),{threshold:.3});o.observe(v)});

/* ── 플랫폼: OpenSea 판 바꾸기, 작품 크게 보기 */
if($('vbtn')){const ims=[...$('ver').querySelectorAll('img')];$('vbtn').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const v=+b.dataset.v;ims.forEach((m,j)=>m.classList.toggle('on',j===v));[...$('vbtn').children].forEach(x=>x.setAttribute('aria-pressed',x===b))});
 $('ver').addEventListener('click',()=>{const m=$('ver').querySelector('img.on');if(m)open(m.src,m.alt,'')})}
document.querySelectorAll('.pimg').forEach(b=>b.addEventListener('click',()=>open(b.dataset.f,b.dataset.t,'')));

/* ── 『포스트 AI』 장 */
if($('chl')){const C=[['파리행 저녁 8시 25분 급행열차','The 8:25 p.m. Express to Paris','이중 소거와 나쁜 프롬프트','Double erasure and the bad prompt'],['창작 기술 시대의 작품','The Work in the Age of Creative Technology','흩어진 저자성의 불안','The anxiety of scattered authorship'],['인공지능 창작, 물의 소유','AI Creation, Owning Water','승인의 장치','The apparatus of approval'],['Hallucination Fantasy','Hallucination Fantasy','알지만 믿는 태도','Knowing, yet believing'],['인공지능으로 꿈','Dreaming with AI','브레인롯과 다다의 귀환','Brainrot and the return of Dada'],['딥페이크 법의 욕망','The Desire of Deepfake Law','처벌 대신 욕망 리터러시','Desire literacy instead of punishment'],['민주적인 귀족, AI 창작','Democratic Aristocracy','자격증·전시·강의의 위계','The hierarchy of certificates, shows and classes'],['사랑 업로딩','Uploading Love','완벽한 사랑이라는 환상','The fantasy of perfect love'],['셋, 4','Three, 4','영광스러운 멍청함','Glorious stupidity'],['라틴어 여섯','Latin Six','AI 컴패니언과 타자의 소거','AI companions and the erasure of the other']];
 $('chl').innerHTML=C.map((c,i)=>`<div><span>${T(i+1+'장','Ch. '+(i+1))}</span><b>${esc(T(c[0],c[1]))}</b>${esc(T(c[2],c[3]))}</div>`).join('')}

/* ── 연대기 장면 */
const story=$('story');
if(story){const scenes=[...$('scenes').children],edge=$('edge'),dots=$('dots');dots.innerHTML=scenes.map(()=>'<i></i>').join('');const dl=[...dots.children];
 const tick=()=>{const vh=innerHeight,r=story.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;const sp=cl(-r.top/(story.offsetHeight-vh),0,1)*(scenes.length-1);let eX=-1;
  scenes.forEach((s,i)=>{if(!i)return;const k=cl((sp-(i-1)-.42)/.42,0,1);s.style.clipPath=k>=1?'none':`inset(0 0 0 ${(1-k)*100}%)`;if(k>0&&k<1)eX=(1-k)*100});
  edge.style.left=eX<0?'100%':`calc(${eX}% - 35px)`;const on=Math.round(sp);dl.forEach((d,i)=>d.classList.toggle('on',i===on))};
 let raf=0;addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;tick()})},{passive:true});tick()}

/* ── 설치 캐러셀 */
const car=$('car');
if(car){const step=d=>{const f=car.querySelector('figure');car.scrollBy({left:d*(f.offsetWidth+14),behavior:smooth})};$('cPrev').addEventListener('click',()=>step(-1));$('cNext').addEventListener('click',()=>step(1));
 car.addEventListener('keydown',e=>{if(e.key==='ArrowRight')step(1);if(e.key==='ArrowLeft')step(-1)});car.addEventListener('click',e=>{const im=e.target.closest('img');if(im)open(im.src,'Shaman / 呪術師',im.nextElementSibling?.textContent||'')})}

window.__site={open,src,T,tx,EN};
}
