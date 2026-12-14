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
const PAGE=document.body.dataset.page;

/* ── 내비게이션 */
const nav=$('nav'),menu=$('menu');
const onNav=()=>nav.classList.toggle('solid',scrollY>40||!$('hero'));
addEventListener('scroll',onNav,{passive:true});onNav();
menu.addEventListener('click',()=>{const o=nav.classList.toggle('open');menu.setAttribute('aria-expanded',o);menu.textContent=o?'✕':'☰'});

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

/* ── 데이터 */
const NEED={works:['works','platform','folders','films','episodes','abstract','artists'],registered:['works'],platform:['platform','folders'],'virtual-artists':['artists'],archive:['archive','episodes','abstract','folders','films'],red:['red'],writing:['compare'],about:['timeline']};
const files=NEED[PAGE]||[];
if(files.length)Promise.all(files.map(f=>fetch(src(`data/${f}.json`)).then(r=>r.json()))).then(a=>{const D={};files.forEach((f,i)=>D[f]=a[i]);boot(D)}).catch(e=>console.error('data',e));
else boot({});

function boot(D){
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
  const total=S.reduce((a,s)=>a+s.items.length+(s.more||0),0);$('wtotal').textContent=total;
  /* 연표 막대 */
  const Y0=2023.2,Y1=2027,X=y=>((y-Y0)/(Y1-Y0)*100).toFixed(2)+'%';
  const yrs=[2024,2025,2026].map(y=>`<i class="gy" style="left:${X(y)}"><span>${y}</span></i>`).join('')+`<i class="gy g23" style="left:0"><span>2023</span></i><i class="gcut" style="left:${X(2024.78)}"><span>${T('2024.10 결별','2024.10 break')}</span></i>`;
  $('gantt').innerHTML=`<div class="gaxis">${yrs}</div>`+S.map((s,i)=>`<button type="button" class="grow" data-s="${s.id}"><span class="gl">${String(i+1).padStart(2,'0')} ${esc(T(s.n[0],s.n[1]))}<small>${s.items.length+(s.more||0)}</small></span><span class="gtrack"><i style="left:${X(s.y[0])};width:calc(${X(s.y[1])} - ${X(s.y[0])})"></i></span></button>`).join('');
  $('gantt').style.setProperty('--rows',S.length);
  $('gantt').addEventListener('click',e=>{const b=e.target.closest('.grow');if(b)document.getElementById('s-'+b.dataset.s).scrollIntoView({behavior:smooth,block:'start'})});
  /* 연작 */
  $('series').innerHTML=S.map((s,i)=>`<section class="ser" id="s-${s.id}"><header><span class="n">${String(i+1).padStart(2,'0')}</span><h2>${esc(T(s.n[0],s.n[1]))}</h2><time>${s.per}</time><p>${esc(T(s.note[0],s.note[1]))}</p><span class="cnt">${s.items.length+(s.more||0)}${T('점',' works')}</span>${s.link?`<a class="btn" href="${s.link}">${T('자세히','More')} →</a>`:''}</header>
   <div class="sg">${s.items.map((x,j)=>{const inner=`<span class="im"><img src="${src(x.f)}" alt="" loading="lazy"></span><b>${esc(x.t)}</b><time>${esc(x.d||'')}</time>`;return x.href?`<a class="sc" href="${x.href}">${inner}</a>`:`<button class="sc" type="button" data-s="${i}" data-j="${j}">${inner}</button>`}).join('')}${s.more?`<a class="sc more" href="${s.link}"><span class="im"><b>+${s.more}</b></span><b>${T('나머지 작품','The rest')}</b></a>`:''}</div></section>`).join('');
  $('series').addEventListener('click',e=>{const b=e.target.closest('button.sc');if(!b)return;const x=S[+b.dataset.s].items[+b.dataset.j];open(src(x.f),`${x.t}${x.d?' · '+x.d:''}`,[x.m,x.p].filter(Boolean).join('\n\n'))});
  /* 지금 보고 있는 연작 표시 */
  const so=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const id=e.target.id.slice(2);document.querySelectorAll('.grow').forEach(b=>b.classList.toggle('on',b.dataset.s===id))}}),{rootMargin:'-40% 0px -55% 0px'});
  document.querySelectorAll('.ser').forEach(x=>so.observe(x))}

 /* 저작권 등록 4점 */
 if($('regw')){$('regw').innerHTML=D.works.works.filter(x=>x.k==='reg').map((x,i)=>`<article class="work split${i%2?' rev':''}"><figure><img src="${src(x.f)}" alt="${esc(tx(x,'t'))}" loading="lazy" style="cursor:zoom-in" data-i="${i}"></figure><div><span class="reg">${T('등록','Registered')} ${esc(x.r)}</span><h3>${esc(tx(x,'t'))}</h3><div class="m">${esc(tx(x,'m'))}</div><p class="txt">${esc(tx(x,'p'))}</p></div></article>`).join('');
  $('regw').addEventListener('click',e=>{const im=e.target.closest('img');if(im)open(im.src,im.alt,'')})}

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
 if($('filmg'))$('filmg').innerHTML=D.films.map(x=>`<article class="film"><div class="scr">${x.v?`<video src="${src(x.v)}" poster="${src(x.f)}" controls muted playsinline preload="none"></video>`:`<img src="${src(x.f)}" alt="" loading="lazy">`}</div><div class="m">${esc(x.d)} · ${esc(tx(x,'m'))}</div><h3>${esc(tx(x,'t'))}</h3><p>${esc(tx(x,'c'))}</p></article>`).join('');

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
