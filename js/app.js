/* FlowSense v1.1 — app logic. Content lives in en.js / es.js. Built by The DOM Studio Web. */
{
const $=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;

let S={lang:'en',tone:'technical',skin:'control',done:[],best:0,fluid:'dilbit',voice:false,sound:true,uq:'m3h',up:'kPa',cases:[]};
try{Object.assign(S,JSON.parse(localStorage.getItem('flowsense')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('flowsense',JSON.stringify(S))}catch(e){}};
const C=()=>FS[S.lang];
const t=k=>C().ui[k]??FS.en.ui[k];
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const fmt=(n,d=0)=>Number(n).toLocaleString(S.lang=='es'?'es-AR':'en-CA',{maximumFractionDigits:d,minimumFractionDigits:d});
const canv=(c)=>{const x=c.getContext('2d');const o={c,x,W:0,H:0};const size=()=>{const r=Math.min(devicePixelRatio||1,2);o.W=c.clientWidth;o.H=c.clientHeight;c.width=o.W*r;c.height=o.H*r;x.setTransform(r,0,0,r,0,0);if(o.redraw)o.redraw()};new ResizeObserver(size).observe(c);size();return o};

/* ---------- Fluids (typical values at 15 °C) ---------- */
const F=[
 {id:'water',rho:999,mu:1.14,b:.022,c:'#4aa8ff',c2:'#cfeaff',pv:1.7,gas:.15,visc:.1},
 {id:'lpg',rho:507,mu:.11,b:.008,c:'#bfe2ee',c2:'#ffffff',pv:730,gas:1,visc:0},
 {id:'dil',rho:700,mu:.55,b:.012,c:'#f2d36b',c2:'#fff5c9',pv:60,gas:.35,visc:.05},
 {id:'light',rho:840,mu:6,b:.03,c:'#d98a2b',c2:'#ffd49a',pv:35,gas:.2,visc:.3},
 {id:'dilbit',rho:925,mu:280,b:.045,c:'#7a4a1e',c2:'#c98a4e',pv:50,gas:.1,visc:.65},
 {id:'bit',rho:1010,mu:2e5,b:.0815,c:'#2a1a10',c2:'#6b4a30',pv:1,gas:0,visc:1}];
const FL=id=>F.find(f=>f.id==id)||F[0];
const muAt=(f,T)=>f.id=='water'?.02414*10**(247.8/(T+133.15)):f.mu*Math.exp(-f.b*(T-15)); /* cP; water has its own fit */
const LPGR=[541.8,528.6,515,500.1,484.4,467.5,448.9,428,403.6,373.3]; /* liquid propane, kg/m³, every 10 °C from -10 to 80 */
const rhoAt=(f,T)=>{if(f.id!='lpg')return f.rho;const x=Math.max(0,Math.min(9,(T+10)/10)),i=Math.min(8,Math.floor(x));return LPGR[i]+(LPGR[i+1]-LPGR[i])*(x-i)};
const apiOf=f=>141.5/(f.rho/999)-131.5;

/* ---------- Units (calculations run in m³/h and kPa; only the display converts) ---------- */
const UQ={m3h:{l:'m³/h',k:1},bbl:{l:'bbl/d',k:24/.158987}};
const UP={kPa:{l:'kPa',k:1},psi:{l:'psi',k:1/6.894757},bar:{l:'bar',k:.01}};
if(!UQ[S.uq])S.uq='m3h';if(!UP[S.up])S.up='kPa';
const numQ=q=>{const v=q*UQ[S.uq].k,s=S.uq=='m3h'?1:Math.abs(v)<10000?10:100;return fmt(Math.round(v/s)*s)};
const numP=(p,d)=>{const v=p*UP[S.up].k,a=Math.abs(v);return fmt(v,d??(S.up=='kPa'?0:a<1?3:a<10?2:a<100?1:0))};
const uQ=()=>UQ[S.uq].l,uP=()=>UP[S.up].l;
/* content tokens: {v72} volume in m³, {q1000} flow in m³/h, {p400} pressure in kPa */
const numV=v=>S.uq=='bbl'?fmt(v/.158987):fmt(v,v%1?1:0),uV=()=>S.uq=='bbl'?'bbl':'m³';
const tx=s=>String(s).replace(/\{([vqp])([\d.]+)\}/g,(m,k,n)=>k=='v'?numV(+n)+' '+uV():k=='p'?numP(+n)+' '+uP():(S.uq=='m3h'?fmt(+n,n%1?1:0):numQ(+n))+' '+uQ());
function renderUnits(){document.querySelectorAll('.units').forEach(el=>{
 const g=(lab,set,key)=>`<div class="ug" role="group" aria-label="${esc(t('units')+': '+lab)}"><small>${esc(lab)}</small><div class="seg">${Object.entries(set).map(([k,u])=>`<button data-k="${key}" data-v="${k}" aria-pressed="${S[key]==k}">${u.l}</button>`).join('')}</div></div>`;
 el.innerHTML=g(t('flow'),UQ,'uq')+g(t('press'),UP,'up');
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{S[b.dataset.k]=b.dataset.v;save();renderUnits();
  el.querySelector(`[data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`).focus({preventScroll:true});updLab();if(G&&G.redraw)G.redraw()})})}

/* ---------- Skins ---------- */
const SK={control:['#0f1516','#ff5a36'],blueprint:['#e9f0f8','#1b5fa8'],field:['#ffffff','#ffc400']};
function renderSkins(){$('skins').innerHTML=Object.entries(SK).map(([k,[a,b]])=>`<button aria-pressed="${k==S.skin}" data-s="${k}" title="${esc(t('skins')[k])}" aria-label="${esc(t('skin')+': '+t('skins')[k])}"><span style="background:linear-gradient(135deg,${a} 50%,${b} 50%)"></span></button>`).join('');
 $('skins').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.skin=b.dataset.s;save();applySkin()})}
function applySkin(){document.documentElement.dataset.skin=S.skin;document.querySelector('meta[name=theme-color]').content=SK[S.skin][0];renderSkins();if(lab.f)updLab()}

/* ---------- Hero animation ---------- */
{const o=canv($('flow'));const P=[];for(let i=0;i<150;i++)P.push({l:i%6,x:Math.random(),y:Math.random(),r:1+Math.random()*3});
 const draw=()=>{const {x,W,H}=o;if(H<30)return setTimeout(()=>requestAnimationFrame(draw),400);x.clearRect(0,0,W,H);const lh=H/6;
  F.forEach((f,i)=>{const y=i*lh+5,h=lh-10;x.globalAlpha=f.id=='lpg'?.3:.92;x.fillStyle=f.c;x.beginPath();x.roundRect(6,y,W-12,h,h/2);x.fill();
   const g=x.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#fff0');g.addColorStop(.35,'#ffffff40');g.addColorStop(1,'#fff0');x.globalAlpha=1;x.fillStyle=g;x.fill();
   x.fillStyle=i>3?'#f6e7d6':'#0a0f10';x.font='600 13px Barlow';x.fillText(t('fluids')[f.id]+' · '+Math.round(apiOf(f))+'°API',18,y+h/2+4)});
  P.forEach(q=>{const f=F[q.l],y=q.l*lh+5,h=lh-10,sp=Math.max(.06,3.2-Math.log10(f.mu*1.5)*.75);if(!still)q.x+=sp*.0012*(1-Math.abs(q.y-.5)*1.6);if(q.x>1)q.x=0;
   x.fillStyle=f.id=='lpg'?'#ffffffcc':f.id=='bit'?'#6b4a30':'#ffffff66';x.beginPath();x.arc(6+q.x*(W-12),y+4+q.y*(h-8),f.id=='lpg'?q.r+1:q.r*.8,0,7);x.fill()});
  if(!still&&!document.hidden)requestAnimationFrame(draw);else setTimeout(()=>requestAnimationFrame(draw),500)};draw()}

/* ---------- Learn ---------- */
function renderLearn(){const L=C().lessons;$('lesson').classList.add('hide');$('modList').classList.remove('hide');$('hero').classList.remove('hide');
 const card=(m,i)=>`<button class="card mod" data-m="${i}"><small>${m.lvl=='b'?'B':'I'}${L.filter((x,j)=>j<=i&&x.lvl==m.lvl).length} · ${m.min} ${t('min')}</small><h3>${esc(m.t)}</h3><span>${esc(m.s)}</span>${S.done.includes(m.id)?`<span class="tick">✓ ${t('done')}</span>`:''}</button>`;
 $('modList').innerHTML=`<h2 class="lvlh">${t('basic')}</h2><div class="grid">${L.map((m,i)=>m.lvl=='b'?card(m,i):'').join('')}</div><h2 class="lvlh" style="margin-top:28px">${t('inter')}</h2><div class="grid">${L.map((m,i)=>m.lvl=='i'?card(m,i):'').join('')}</div>`;
 $('modList').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>openLesson(+b.dataset.m))}
function openLesson(i){const L=C().lessons,m=L[i],el=$('lesson');$('modList').classList.add('hide');$('hero').classList.add('hide');el.classList.remove('hide');
 el.innerHTML=`<button id="bk">${t('back')}</button><h2 style="margin-top:18px">${esc(m.t)}</h2><p class="sub">${esc(m.s)}</p>${m.p.map(x=>`<p>${esc(x)}</p>`).join('')}
 <div class="formula">${esc(m.f)}</div><h3>${t('example')}</h3><div class="exs">${m.ex.map(([h,b])=>`<div><b>${esc(h)}</b>${esc(b)}</div>`).join('')}</div>
 <div class="field"><b>${t('field')}.</b> ${esc(m.fi)}</div><div class="qz card" id="qz"></div><div class="row">${i<L.length-1?`<button class="pri" id="nx">${t('next')}</button>`:''}</div>`;
 $('bk').onclick=()=>{renderLearn();scrollTo({top:0})};if($('nx'))$('nx').onclick=()=>openLesson(i+1);quiz(m);scrollTo({top:0})}
function quiz(m){const qs=shuffle(m.q).slice(0,3).map(q=>{const o=shuffle(q[1].map((x,j)=>[x,j==q[2]]));return{q:q[0],o,e:q[3]}});let got=0,ans=0;
 const el=$('qz');el.innerHTML=`<h3>${t('check')} <span class="pill" id="qs">0/3</span></h3>`+qs.map((q,k)=>`<p class="q">${k+1}. ${esc(q.q)}</p><div class="opts" data-k="${k}">${q.o.map(([o],j)=>`<button data-j="${j}">${String.fromCharCode(65+j)}. ${esc(o)}</button>`).join('')}</div><p class="expl hide" id="e${k}"></p>`).join('')+`<div class="row"><button id="qn">↻ ${t('checkNew')}</button></div>`;
 el.querySelectorAll('.opts').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=+g.dataset.k,j=+b.dataset.j,q=qs[k];if(g.dataset.d)return;g.dataset.d=1;
  const ok=q.o[j][1];b.classList.add(ok?'r':'w');if(!ok)g.querySelector(`[data-j="${q.o.findIndex(x=>x[1])}"]`).classList.add('r');got+=ok;ans++;
  const e=$('e'+k);e.textContent=q.e;e.classList.remove('hide');$('qs').textContent=`${got}/3`;
  if(ans==3&&got>=2&&!S.done.includes(m.id)){S.done.push(m.id);save()}}));
 $('qn').onclick=()=>quiz(m)}

/* ---------- Pipe Lab ---------- */
const DIA=[2,4,6,8,12,16,20,24,30,36,42];
const qOf=s=>{const v=3*Math.pow(4000/3,s/100),r=v<100?1:v<1000?5:10;return Math.round(v/r)*r}; /* slider → m³/h, 3 to 4,000 */
const IDS={2:52.5,4:102.3,6:154.1,8:202.7,12:304.9,16:387.4,20:489,24:590.6,30:743,36:895.4,42:1041.4}; /* inside diameter in mm: standard wall, 12.7 mm for 42″ */
const IDm=d=>IDS[d]/1000;
function calc(f,Din,q,T){const D=IDm(Din),A=Math.PI*D*D/4,Q=q/3600,v=Q/A,mu=muAt(f,T)/1000,rho=rhoAt(f,T),Re=rho*v*D/mu;
 const fr=Re<2300?64/Re:.25/Math.log10(4.5e-5/(3.7*D)+5.74/Re**.9)**2;return{v,Re,dp:fr*(1000/D)*rho*v*v/2/1000,mu:mu*1000,D}}
let lab={};
function renderLab(){$('fluids').innerHTML=F.map(f=>`<button aria-pressed="${f.id==S.fluid}" data-f="${f.id}"><i style="background:${f.c}"></i>${esc(t('fluids')[f.id])}</button>`).join('');
 $('fluids').querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{S.fluid=b.dataset.f;save();renderLab()});updLab()}
function updLab(){const f=FL(S.fluid),Din=DIA[+$('dia').value],q=qOf(+$('q').value),T=+$('t').value,Tw=Math.max(T,0),r=calc(f,Din,q,f.id=='water'?Tw:T),w=calc(F[0],Din,q,Tw);
 $('diaO').textContent=`${Din}″ · ID ${fmt(r.D*1000)} mm`;$('qO').textContent=`${numQ(q)} ${uQ()}`;$('tO').textContent=`${T} °C`;
 const reg=r.Re<2300?t('lam'):r.Re<4000?t('tra'):t('tur');lab={r,f,reg};
 $('reads').innerHTML=[[t('vel'),fmt(r.v,2)+' m/s'],[t('re'),fmt(r.Re)],[t('reg'),reg],[t('visc'),fmt(r.mu,r.mu<10?2:0)+' cP'],[t('dp'),numP(r.dp,S.up=='kPa'&&r.dp<10?2:undefined)+' '+uP()+'/km'],[t('dp100'),numP(r.dp*100)+' '+uP()],[t('api'),fmt(apiOf(f),1)+'°']].map(([a,b])=>`<div><small>${a}</small><b>${b}</b></div>`).join('');
 const ratio=r.dp/w.dp,mx=Math.max(ratio,1);
 $('cmp').innerHTML=`<small style="color:var(--mut)">${t('vsW')}</small><div class="b"><span>${t('fluids').water}</span><div style="width:${Math.max(2,100/mx)}%"></div>1×</div><div class="b"><span>${esc(t('fluids')[f.id])}</span><div style="width:${Math.max(2,100*ratio/mx)}%;background:var(--acc)"></div>${fmt(ratio,ratio<10?1:0)}×</div>`;
 const N=[];if(f.id=='water'&&T<=0)N.push(t('ice'));if(f.id=='lpg')N.push(t('nolpg').replace('{p}',numP(f.pv*Math.exp(.03*(T-15))+100)+' '+uP()));else if(f.id=='bit'&&r.mu>5000)N.push(t('nobit'));
 if(r.v>5)N.push(t('fast'));else if(f.id!='lpg'&&!(f.id=='bit'&&r.mu>5000)&&r.dp*100>10000)N.push(t('hiDp').replace('{p}',numP(10000)+' '+uP()));
 if(r.Re>=2300&&r.Re<5000)N.push(t('approx'));const n=N.join(' ');
 $('note').classList.toggle('hide',!n);$('note').textContent=n}
['dia','q','t'].forEach(i=>$(i).addEventListener('input',updLab));
{const o=canv($('pipe'));const ps=[];for(let i=0;i<90;i++)ps.push({x:Math.random(),y:Math.random()*2-1});
 const draw=()=>{if(lab.f&&!$('v-lab').classList.contains('hide')){const {x,W,H}=o,{f,r}=lab,lamF=r.Re<2300,top=30,h=H-60,mid=top+h/2;x.clearRect(0,0,W,H);
  x.fillStyle='#55656788';x.fillRect(0,top-8,W,8);x.fillRect(0,top+h,W,8);x.fillStyle=f.c;x.globalAlpha=f.id=='lpg'?.35:.9;x.fillRect(0,top,W,h);x.globalAlpha=1;
  const prof=y=>lamF?1-y*y:Math.max(0,1-Math.abs(y)**7),Lp=Math.min(170,W*.3),sp=Math.min(4,.4+Math.log10(1+r.v*10));
  x.strokeStyle='#ffffffdd';x.lineWidth=2;x.beginPath();for(let k=-1;k<=1.001;k+=.05){const py=mid+k*h/2*.92,px=40+prof(k)*Lp;k<=-1?x.moveTo(40,py):x.lineTo(px,py)}x.stroke();
  for(let k=-.9;k<=.91;k+=.3){const py=mid+k*h/2*.92;x.beginPath();x.moveTo(40,py);x.lineTo(40+prof(k)*Lp,py);x.stroke()}
  x.fillStyle=f.id=='bit'||f.id=='dilbit'?'#f4e6d4aa':'#06090a88';ps.forEach(p=>{if(!still){p.x+=.004*sp*prof(p.y)+.0004;if(!lamF)p.y+=(Math.random()-.5)*.06;p.y=Math.max(-.95,Math.min(.95,p.y));if(p.x>1)p.x=0}x.beginPath();x.arc(p.x*W,mid+p.y*h/2*.92,2.2,0,7);x.fill()});
  x.fillStyle=css('--dInk');x.font='600 14px Barlow';x.fillText(`${lab.reg} · Re ${fmt(r.Re)}`,12,20)}
  requestAnimationFrame(draw)};requestAnimationFrame(draw)}

/* ---------- Trainer: fluid orb ---------- */
const orb={amp:.05,tAmp:.05,f:FL('water'),g:FL('water'),mix:1,pulse:0};
{const o=canv($('orb'));let T=0;const gp=[];for(let i=0;i<60;i++)gp.push({a:Math.random()*7,r:Math.random(),s:.3+Math.random(),z:Math.random()});
 const lerpC=(a,b,k)=>{const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*k).toString(16).padStart(2,'0')).join('')};
 const draw=()=>{if(!$('v-trainer').classList.contains('hide')){const {x,W,H}=o,cx=W/2,cy=H/2,R=Math.min(W,H)*.27;
  orb.mix=Math.min(1,orb.mix+.02);orb.amp+=(orb.tAmp+orb.pulse-orb.amp)*.08;orb.pulse*=.9;
  const f=orb.f,g=orb.g,k=orb.mix,c1=lerpC(g.c,f.c,k),c2=lerpC(g.c2,f.c2,k),visc=g.visc+(f.visc-g.visc)*k,gas=g.gas+(f.gas-g.gas)*k;
  T+=still?0:(.025-visc*.018);x.clearRect(0,0,W,H);
  const glow=x.createRadialGradient(cx,cy,R*.6,cx,cy,R*1.9);glow.addColorStop(0,c1+'55');glow.addColorStop(1,c1+'00');x.fillStyle=glow;x.fillRect(0,0,W,H);
  for(let L=2;L>=0;L--){x.beginPath();const sc=1+L*.07,a=orb.amp*(1+L*.4);
   for(let i=0;i<=72;i++){const th=i/72*Math.PI*2,r=R*sc*(1+a*(Math.sin(3*th+T*2.1+L)*.5+Math.sin(5*th-T*1.4)*.3+Math.sin(2*th+T*.7+L*2)*.4)+(1-visc)*.02*Math.sin(9*th+T*4));
    const px=cx+Math.cos(th)*r,py=cy+Math.sin(th)*r*(1+visc*.04);i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath();
   if(L){x.fillStyle=c1+(L==2?'22':'44');x.fill()}else{const gr=x.createRadialGradient(cx-R*.35,cy-R*.4,R*.1,cx,cy,R*1.2);gr.addColorStop(0,c2);gr.addColorStop(.55,c1);gr.addColorStop(1,lerpC(c1,'#000000',.45));x.fillStyle=gr;x.fill();
    x.fillStyle='#ffffff30';x.beginPath();x.ellipse(cx-R*.32,cy-R*.42,R*.28,R*.14,-.6,0,7);x.fill()}}
  gp.forEach(p=>{if(Math.random()>gas+.05&&p.z<.97)return;if(!still){p.r+=.004*p.s*(.4+gas)+orb.amp*.01;if(p.r>1){p.r=0;p.a=Math.random()*7}}
   const rr=R*(1+p.r*.9),px=cx+Math.cos(p.a+T*.3)*rr,py=cy+Math.sin(p.a+T*.3)*rr-p.r*R*.5*gas;x.fillStyle=`rgba(255,255,255,${(1-p.r)*(.15+gas*.5)})`;x.beginPath();x.arc(px,py,1.5+p.s*2.5*gas+1,0,7);x.fill()})}
  requestAnimationFrame(draw)};requestAnimationFrame(draw)}
function orbFluid(id){const nf=FL(id||'water');if(nf===orb.f)return;orb.g=orb.f;orb.f=nf;orb.mix=0}
let talkTimer;
function orbTalk(text){clearTimeout(talkTimer);orb.tAmp=.16;const ms=Math.min(9000,600+text.length*42);talkTimer=setTimeout(()=>orb.tAmp=.05,ms)}

/* ---------- Trainer: conversation ---------- */
const norm=s=>' '+s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9°/.\- ]+/g,' ').replace(/\s+/g,' ')+' ';
const KB2LES={density:'m1',api:'m1',dilbit:'m1',diluent:'m1',bitumen:'m1',viscosity:'m2',temperature:'m2',velocity:'m3',units:'m3',reynolds:'m4',pressure:'m5',gradient:'m5',pumps:'m5',linepack:'i1',balance:'i1',surge:'i2',column:'i2',npw:'i2',lpg:'i3',batch:'i4',cpm:'i5',rttm:'i5',csa:'i7',testing:'i7',records:'i7',api1175:'i5',scada:'i5',falsealarm:'i6',role:'i6',water:'m1',midstream:'m1'};
const INTENT={en:{ex:['example','for instance','show me','calculate','numbers'],more:['more','tell me more','why','deeper','explain','go on','continue']},es:{ex:['ejemplo','calcula','numeros','mostrame'],more:['mas','por que','porque','profundiza','explica','segui','contame']}};
let tr={mode:'ask',last:null,q:null,qi:0,qs:0,list:[],used:{}};
const speak=s=>{if(!S.voice||!window.speechSynthesis)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s.replace(/[•·→≈]/g,' '));u.lang=S.lang=='es'?'es-AR':'en-CA';u.rate=1.02;u.onboundary=()=>{orb.pulse=.12};u.onend=()=>orb.tAmp=.05;speechSynthesis.speak(u)}catch(e){}};
function bot(s,fl){$('chat').insertAdjacentHTML('beforeend',`<div class="msg">${esc(s)}</div>`);$('chat').scrollTop=1e6;if(fl)orbFluid(fl);orbTalk(s);speak(s)}
function me(s){$('chat').insertAdjacentHTML('beforeend',`<div class="msg u">${esc(s)}</div>`);$('chat').scrollTop=1e6;orb.pulse=.08}
function chips(arr){$('chips').innerHTML=arr.map((c,i)=>`<button data-c="${i}">${esc(c[0])}</button>`).join('');$('chips').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>arr[+b.dataset.c][1]())}
const kbById=id=>C().kb.find(k=>k.id==id);
const label=e=>{const w=e.k[0];return w.length<=4?w.toUpperCase():w.charAt(0).toUpperCase()+w.slice(1)};
function topicChips(ids){chips(ids.map(kbById).filter(Boolean).map(e=>[label(e),()=>ask(label(e))]))}
const tn=()=>C().tone[S.tone];
function answer(e){const T=tn(),casual=C().casual.includes(S.tone);tr.last=e.id;
 bot(`${rnd(T.open)} ${e.a}${casual&&e.fun?'\n\n'+e.fun:''}`,e.fl);
 const rel=(e.rel||[]).filter(r=>r!=='leak');topicChips(rel.length?rel:['density','viscosity','cpm'])}
function ask(text){me(text);const n=norm(text),I=INTENT[S.lang];
 if(tr.mode=='quiz'&&tr.q){const m=n.trim().match(/^([abc])$/);if(m)return quizAns(m[1].charCodeAt(0)-97);const j=tr.q.o.findIndex(([o])=>norm(o).trim().split(' ').filter(w=>w.length>3).some(w=>n.includes(' '+w+' ')));if(j>=0)return quizAns(j)}
 let best=null,sc=0;C().kb.forEach(e=>{let s=0;e.k.forEach(k=>{const kk=norm(k).trim();if(kk&&n.includes(kk.length<6?' '+kk+' ':' '+kk))s+=kk.length+2});if(s>sc){sc=s;best=e}});
 const wantEx=I.ex.some(w=>n.includes(' '+w)),wantMore=I.more.some(w=>n.includes(' '+w+' '));
 if((wantEx||wantMore)&&tr.last&&(!best||sc<6||best.id==tr.last)){const les=C().lessons.find(l=>l.id==KB2LES[tr.last]);if(les){const T=tn();
   if(wantEx){const [h,b]=rnd(les.ex);bot(`${rnd(T.open)} ${h}: ${b}`)}else{const key=les.id+(S.lang);tr.used[key]=(tr.used[key]||0)+1;bot(`${rnd(T.open)} ${les.p[tr.used[key]%les.p.length]}\n\n${t('field')}: ${les.fi}`)}
   return topicChips((kbById(tr.last)?.rel)||[])}}
 if(best&&best.id=='quiz')return startQuiz();
 if(best)return answer(best);
 bot(t('notFound'));topicChips(shuffle(['density','viscosity','reynolds','linepack','surge','lpg','cpm','falsealarm']).slice(0,4))}
function startQuiz(){setMode('quiz');tr.list=shuffle(C().lessons.flatMap(l=>l.q.map(q=>({q,l})))).slice(0,5);tr.qi=0;tr.qs=0;nextQ()}
function nextQ(){const it=tr.list[tr.qi],o=shuffle(it.q[1].map((x,j)=>[x,j==it.q[2]]));tr.q={o,e:it.q[3],l:it.l};
 bot(`${tr.qi?tn().ask+'\n':''}(${tr.qi+1}/5 · ${it.l.t})\n${it.q[0]}\n${o.map(([x],j)=>String.fromCharCode(65+j)+'. '+x).join('\n')}`,'light');
 chips(o.map(([x],j)=>[String.fromCharCode(65+j)+'. '+x,()=>{me(String.fromCharCode(65+j));quizAns(j)}]))}
function quizAns(j){const q=tr.q;if(!q)return;const ok=q.o[j]?.[1];if(ok)tr.qs++;tr.q=null;
 bot(`${rnd(ok?tn().ok:tn().no)} ${ok?'':'('+q.o.find(x=>x[1])[0]+') '}${q.e}`,ok?'water':'bit');tr.qi++;
 if(tr.qi<tr.list.length)setTimeout(nextQ,700);else{bot(tn().end.replace('{s}',tr.qs).replace('{n}',tr.list.length));setMode('ask');topicChips(['quiz','cpm','linepack'])}}
function setMode(m){tr.mode=m;$('mAsk').setAttribute('aria-pressed',m=='ask');$('mQuiz').setAttribute('aria-pressed',m=='quiz');if(m=='ask')tr.q=null}
function trainerHome(){$('tones').innerHTML=Object.entries(t('tones')).map(([k,v])=>`<button aria-pressed="${k==S.tone}" data-t="${k}">${esc(v)}</button>`).join('');
 $('tones').querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{S.tone=b.dataset.t;save();$('tones').querySelectorAll('[data-t]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.t==S.tone));orb.pulse=.15});
 $('chat').innerHTML='';setMode('ask');tr.last=null;bot(t('trHi'),'water');topicChips(['density','viscosity','reynolds','linepack','lpg','quiz'])}
$('mAsk').onclick=()=>{setMode('ask');bot(t('trHi'))};$('mQuiz').onclick=startQuiz;
$('sendF').onsubmit=e=>{e.preventDefault();const v=$('say').value.trim();if(!v)return;$('say').value='';ask(v)};
$('voice').onclick=()=>{S.voice=!S.voice;save();$('voice').setAttribute('aria-pressed',S.voice);if(!S.voice)try{speechSynthesis.cancel()}catch(e){}};
{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(SR){$('mic').classList.remove('hide');$('mic').onclick=()=>{try{const r=new SR();r.lang=S.lang=='es'?'es-AR':'en-CA';orb.tAmp=.12;r.onresult=e=>{orb.tAmp=.05;ask(e.results[0][0].transcript)};r.onend=()=>orb.tAmp=.05;r.onerror=()=>{orb.tAmp=.05;$('mic').classList.add('hide')};r.start()}catch(e){$('mic').classList.add('hide')}}}}

/* ---------- Leak Detection Cases: SCADA trends ---------- */
function series(code){const N=60,t0=36,n=a=>a*(Math.random()-.5),s={pa:[],pb:[],qi:[],qo:[]};let pm=null,vp=null;
 for(let i=0;i<N;i++){const a=i>=t0,d=i-t0;let pa=6000,pb=1500,qi=1000,qo=1000,m=3700;
  switch(code){
   case'thermal':qo=1000-6*i/N;break;
   case'leak':if(a){const k=1-Math.exp(-d/2);pa-=180*k;pb-=380*k;qi+=30*k;qo-=40*k}break;
   case'meter':if(a)qo=0;break;
   case'batch':if(i>18)pa+=(i-18)*16;break;
   case'lpg':pb=1500-i*3;vp=1300;break;
   case'lpg2':pb=1480-i*2.6;vp=1300;if(a)qo+=n(160);break;
   case'surge':if(a){pb+=900*Math.exp(-d/5)*Math.cos(d*1.3);qo=Math.max(0,1000-d*250);qi=1000-d*25;if(d>3)pa+=500*Math.exp(-(d-3)/5)*Math.cos((d-3)*1.3)}break;
   case'pack':{const k=Math.min(1,Math.max(0,(i-16)/40));pa=4500+1500*k;pb=900+600*k;qo=700+300*k}break;
   case'npw':if(a){pb-=260;qo-=30}if(i>=t0+5){pa-=160;qi+=20}break;
   case'batchErr':if(i>24)pa+=(i-24)*9+n(60);break;
   case'trip':if(a){const k=1-Math.exp(-d/2);pa-=2500*k;pb-=500*k;qi-=380*k;qo-=380*(1-Math.exp(-Math.max(0,d-1)/2))}break;
   case'dra':if(a)pa+=480*(1-Math.exp(-d/3));break;
   case'seep':qo=997;pb=1500-i*.3;break;
   case'xmtr':if(a)m-=420;break;
   }
  s.pa.push(pa+n(20));s.pb.push(pb+n(14));s.qi.push(qi+n(5));s.qo.push(qo+n(5));if(['xmtr','seep'].includes(code)){(pm=pm||[]).push(m+n(14))}}
 s.pm=pm;s.vp=vp;return s}
function drawTrend(o,s,upto){const {x,W,H}=o;x.clearRect(0,0,W,H);const ink=css('--dInk');const pads=[[8,H*.5-6],[H*.5+6,H-8]],L=S.uq=='bbl'?54:40;
 const panel=(keys,cols,[y0,y1],num,ex)=>{const all=keys.flatMap(k=>s[k]||[]).concat(ex||[]);let lo=Math.min(...all),hi=Math.max(...all);if(hi-lo<50){hi+=25;lo-=25}const pad=(hi-lo)*.12;lo-=pad;hi+=pad;
  const Y=v=>y1-(v-lo)/(hi-lo)*(y1-y0),X=i=>L+i/59*(W-L-10);x.strokeStyle=ink+'22';x.lineWidth=1;for(let g=0;g<=4;g++){const yy=y0+g*(y1-y0)/4;x.beginPath();x.moveTo(L,yy);x.lineTo(W-10,yy);x.stroke()}
  x.fillStyle=ink+'99';x.font='11px "IBM Plex Mono"';x.fillText(num(hi),2,y0+10);x.fillText(num(lo),2,y1);
  if(ex&&s.vp){x.setLineDash([5,4]);x.strokeStyle='#ff3b2f';x.beginPath();x.moveTo(L,Y(s.vp));x.lineTo(W-10,Y(s.vp));x.stroke();x.setLineDash([])}
  keys.forEach((k,j)=>{const a=s[k];if(!a)return;x.strokeStyle=cols[j];x.lineWidth=2;x.beginPath();for(let i=0;i<=upto;i++){i?x.lineTo(X(i),Y(a[i])):x.moveTo(X(i),Y(a[i]))}x.stroke()})};
 panel(['pa','pb','pm'],['#ffb020','#5fd0d6','#c58bff'],pads[0],numP,s.vp?[s.vp]:null);panel(['qi','qo'],['#2fbf8f','#ff6b8b'],pads[1],numQ);
 x.font='600 11px Barlow';[['P↑','#ffb020'],['P↓','#5fd0d6'],['Qin','#2fbf8f'],['Qout','#ff6b8b']].forEach(([l,c],i)=>{x.fillStyle=c;x.fillText(l,W-44,14+i*13+(i>1?H*.5:0))})}
function mimicSVG(s,i){const v=k=>s[k]?(k[0]=='q'?numQ:numP)(s[k][i]):'—',mid=s.pm?`<circle cx="200" cy="70" r="7" fill="#c58bff"/><text x="200" y="100" text-anchor="middle" fill="currentColor" font-size="12">MV ${v('pm')} ${uP()}</text>`:'';
 return `<svg viewBox="0 0 400 130" style="color:var(--dInk)" role="img" aria-label="Pipeline mimic"><rect x="10" y="40" width="70" height="60" rx="8" fill="none" stroke="#ffb020" stroke-width="2"/><rect x="320" y="40" width="70" height="60" rx="8" fill="none" stroke="#5fd0d6" stroke-width="2"/>
 <line x1="80" y1="70" x2="320" y2="70" stroke="#8aa" stroke-width="9" stroke-linecap="round"/><line x1="80" y1="70" x2="320" y2="70" stroke="${s.qi[i]>10?'#2fbf8f':'#555'}" stroke-width="3" stroke-dasharray="8 8"><animate attributeName="stroke-dashoffset" from="16" to="0" dur=".6s" repeatCount="indefinite"/></line>${mid}
 <text x="10" y="30" fill="currentColor" font-size="11">${esc(t('upst'))}</text><text x="390" y="30" text-anchor="end" fill="currentColor" font-size="11">${esc(t('dnst'))}</text>
 <text x="45" y="66" text-anchor="middle" fill="#ffb020" font-size="13" font-family="IBM Plex Mono">${v('pa')}</text><text x="45" y="84" text-anchor="middle" fill="#2fbf8f" font-size="12" font-family="IBM Plex Mono">${v('qi')}</text>
 <text x="355" y="66" text-anchor="middle" fill="#5fd0d6" font-size="13" font-family="IBM Plex Mono">${v('pb')}</text><text x="355" y="84" text-anchor="middle" fill="#ff6b8b" font-size="12" font-family="IBM Plex Mono">${v('qo')}</text>
 <text x="200" y="124" text-anchor="middle" fill="currentColor" opacity=".6" font-size="10">${uP()} · ${uQ()}</text></svg>`}

/* ---------- Leak Detection Cases: quick alarms ---------- */
let G=null,tm=null,anim=null,AC=null;
function beep(type){if(!S.sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const seq=type=='alarm'?[[880,.12],[660,.12],[880,.12],[660,.12]]:type=='ok'?[[660,.08],[990,.14]]:[[180,.3]];let tt=AC.currentTime;
 seq.forEach(([f,d])=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type=='bad'?'sawtooth':'square';o.frequency.value=f;g.gain.value=.05;o.connect(g).connect(AC.destination);o.start(tt);o.stop(tt+d);tt+=d+.02})}catch(e){}}
function bossSay(arr,mood){$('bossN').textContent=C().boss.name;$('bossT').textContent=typeof arr=='string'?arr:rnd(arr);
 const m=mood??(G?G.st:10),a=m<40?0:m<70?4:8;$('bL').setAttribute('y1',25-a*.0+ (a?-1:0));$('bL').setAttribute('y2',25+a*.4);$('bR').setAttribute('y1',25+a*.4);$('bR').setAttribute('y2',25-(a?1:0));
 $('mouth').setAttribute('d',m<40?'M27 37q5 3 10 0':m<70?'M27 38h10':'M27 39q5 -4 10 0')}
function hud(){$('stI').style.width=G.st+'%';$('stV').textContent=Math.round(G.st)+'%';$('scV').textContent=G.s}
function casesHome(){clearInterval(tm);cancelAnimationFrame(anim);G=null;$('stI').style.width='0';$('stV').textContent='0%';$('scV').textContent='0';bossSay(C().boss.start,10);
 const L=C().cases,ok=c=>S.cases.includes(c.id);
 $('caseBody').innerHTML=`<div class="row"><button class="pri" id="take">☎ ${t('csTake')}</button><label class="row" style="margin:0"><input type="checkbox" id="snd" ${S.sound?'checked':''} style="width:22px;height:22px"> ${t('sound')}</label></div>
 <h3 class="ch">${t('csList')} <small>${L.filter(ok).length}/${L.length} ${t('csDone')}</small></h3>
 <div class="files">${L.map((c,i)=>`<button data-n="${i}"><small>${i+1}</small><b>${esc(c.t)}</b>${ok(c)?`<span aria-label="${esc(t('csSolved'))}">✓</span>`:''}</button>`).join('')}</div>
 <h3 class="ch">${t('csQuick')} <small>${t('best')}: ${S.best}</small></h3><p class="cp">${t('csQuickP')}</p><button id="go">▶ ${t('start')}</button>`;
 $('snd').onchange=e=>{S.sound=e.target.checked;save()};
 $('caseBody').querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>openCase(+b.dataset.n));
 $('take').onclick=()=>openCase(nextCase(-1));
 $('go').onclick=()=>{G={list:shuffle(C().events.map((e,i)=>i)).slice(0,10),i:0,s:0,k:0,st:10,log:[]};beep('ok');evt()}}

/* ---------- Leak Detection Cases: case files ---------- */
const WIN=[['5 min',8],['15 min',12],['30 min',16],['1 h',20],['3 h',30],['6 h',40],['24 h',60]]; /* window, alarm limit in m³ (training values) */
const CASE_T=150; /* seconds per case */
function nextCase(i){const L=C().cases,n=L.length;for(let k=1;k<=n;k++){const j=(i+k)%n;if(!S.cases.includes(L[j].id)&&j!=i)return j}return(i+1)%n}
function openCase(i){clearInterval(tm);cancelAnimationFrame(anim);const c=C().cases[i];
 G={case:i,s:0,st:10,left:CASE_T,a1:null,a2:null,o:shuffle(c.act.map((x,j)=>j)),redraw:drawCase};
 beep('alarm');bossSay(C().boss.start);drawCase();$('caseBody').scrollIntoView({block:'start'});
 tm=setInterval(()=>{G.left--;caseClock();if(G.left<=5&&G.left>0)beep('bad');if(G.left<=0){if(G.a1==null)G.a1=-1;G.a2=-1;G.st=Math.min(100,G.st+45);beep('bad');bossSay(C().boss.timeout);caseEnd()}},1000)}
const mmss=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
function caseClock(){$('cl').textContent=mmss(G.left);$('tb').style.width=G.left/CASE_T*100+'%'}
function caseEnd(){clearInterval(tm);const c=C().cases[G.case];if(G.a1==c.cls&&G.a2==c.ok&&!S.cases.includes(c.id)){S.cases.push(c.id);save()}drawCase();$('caseWhy').focus({preventScroll:true});$('caseWhy').scrollIntoView({block:'nearest'})}
function caseAns(step,j){const c=C().cases[G.case],ok=j==(step==1?c.cls:c.ok);if(step==1)G.a1=j;else G.a2=j;
 if(ok){G.s+=step==1?100:150;G.st=Math.max(0,G.st-5);beep('ok')}else{G.st=Math.min(100,G.st+35);beep('bad')}
 bossSay(ok?(G.left>CASE_T/2?C().boss.fast:C().boss.slow):C().boss.wrong);
 if(step==2){if(G.a1==c.cls&&ok)G.s+=G.left;caseEnd()}else{drawCase();$('q2').focus({preventScroll:true});$('q2').scrollIntoView({block:'nearest'})}}
function winHTML(w){return`<h4>${t('csWin')} (${uV()})</h4><div class="wins">${WIN.map(([n,lim],i)=>{const v=w[i],al=v!=null&&v>lim;
 return`<div class="wi${al?' al':''}"><b>${n}</b><div class="wb"><i style="width:${v==null?0:Math.min(100,v/lim*50)}%"></i></div><span>${v==null?'—':numV(v)} / ${numV(lim)}</span><em>${v==null?t('csNo'):al?'⚠ '+t('csAl'):t('csOk')}</em></div>`}).join('')}</div><p class="cp">${t('csLim')}</p>`}
function drawCase(){const c=C().cases[G.case],end=G.a2!=null,step2=G.a1!=null,f=s=>esc(tx(s));
 const opts=(list,ans,right,step)=>`<div class="opts">${list.map(([x,j],k)=>`<button data-s="${step}" data-j="${j}" ${ans!=null?'disabled':''} class="${ans!=null&&j==right?'r':ans===j?'w':''}">${String.fromCharCode(65+k)}. ${f(x)}${ans===j?` <b>${j==right?'✓ '+t('csRight'):'✗ '+t('csWrong')}</b>`:''}</button>`).join('')}</div>`;
 $('caseBody').innerHTML=`<div class="hud"><button id="cb">${t('csAll')}</button><span>⏱ <b id="cl"></b></span></div><div class="timer"><i id="tb"></i></div>
 <h3 class="ct">${G.case+1}. ${esc(c.t)}</h3><div class="alarm"><small>☎ ${t('csCall')}</small>${f(c.call)}</div><p>${f(c.ctx)}</p>
 <div class="ev">${c.w?`<div>${winHTML(c.w)}</div>`:''}${c.d?`<div class="tw"><table><thead><tr>${c.d[0].map(x=>`<th>${f(x)}</th>`).join('')}</tr></thead><tbody>${c.d.slice(1).map(r=>`<tr>${r.map((x,i)=>i?`<td>${f(x)}</td>`:`<th scope="row">${f(x)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`:''}</div>
 <h4>${t('csQ1')}</h4>${opts(t('csCls').map((x,j)=>[x,j]),G.a1,c.cls,1)}
 ${step2?`<h4 id="q2" tabindex="-1">${t('csQ2')}</h4>${opts(G.o.map(j=>[c.act[j],j]),G.a2,c.ok,2)}`:''}
 ${end?`<div class="why" id="caseWhy" tabindex="-1">${G.left<=0?`<p><b>${t('time')}</b></p>`:''}<h4>${t('csWhy')}</h4><p>${f(c.why)}</p><h4>${t('csRep')}</h4><ul>${c.rep.map(x=>`<li>${f(x)}</li>`).join('')}</ul><p class="les">${f(c.les)}</p><p class="cp">${t('csOp')}</p></div><div class="row"><button class="pri" id="nx">${t('csNext')}</button></div>`:''}`;
 $('tb').style.width=G.left/CASE_T*100+'%';caseClock();hud();
 $('cb').onclick=()=>{casesHome();$('console').scrollIntoView({block:'start'})};if(end)$('nx').onclick=()=>openCase(nextCase(G.case));
 $('caseBody').querySelectorAll('.opts button:not(:disabled)').forEach(b=>b.onclick=()=>caseAns(+b.dataset.s,+b.dataset.j))}

function evt(){const e=C().events[G.list[G.i]],dur=Math.max(13,22-G.i),s=series(e[4]),o=shuffle(e[1].map((x,j)=>[x,j==e[2]]));let left=dur,upto=30,done=false;
 $('caseBody').innerHTML=`<div class="hud"><span>${t('ev')} <b>${G.i+1}/10</b></span><span>${t('streak')} <b>×${1+G.k}</b></span><span>⏱ <b id="tl">${left}</b>s</span></div>
 <div class="scada"><div id="mimic"></div><canvas id="trend"></canvas></div><div class="alarm blink">⚠ <span id="al">${esc(tx(e[0]))}</span></div><div class="timer"><i id="tb"></i></div>
 <div class="opts" style="margin-top:12px">${o.map(([x],j)=>`<button data-j="${j}">${String.fromCharCode(65+j)}. ${esc(x)}</button>`).join('')}</div><p class="expl" id="ex" style="color:inherit;opacity:.85"></p><div class="row"><button class="pri hide" id="nx">→</button></div>`;
 $('console').classList.remove('shake');void $('console').offsetWidth;$('console').classList.add('shake');beep('alarm');
 const tc=canv($('trend'));const loop=()=>{if(upto<59&&!done)upto+=.12;drawTrend(tc,s,Math.floor(upto));$('mimic').innerHTML=mimicSVG(s,Math.floor(upto));if(!done||upto<59)anim=requestAnimationFrame(loop)};cancelAnimationFrame(anim);loop();
 tc.redraw=()=>drawTrend(tc,s,Math.floor(upto)); /* resizing clears the canvas */
 G.redraw=()=>{const i=Math.floor(upto);if(!$('trend'))return;$('al').textContent=tx(e[0]);tc.redraw();$('mimic').innerHTML=mimicSVG(s,i)};
 const fin=j=>{if(done)return;done=true;clearInterval(tm);const ok=j>=0&&o[j][1],fast=left>dur/2;upto=59;
  $('caseBody').querySelectorAll('[data-j]').forEach(b=>{b.disabled=true;const jj=+b.dataset.j;if(o[jj][1])b.classList.add('r');else if(jj===j)b.classList.add('w')});
  if(ok){G.s+=(20+left*8)*(1+G.k);G.k=Math.min(G.k+1,4);G.st=Math.max(0,G.st+(fast?-8:6));beep('ok');bossSay(fast?C().boss.fast:C().boss.slow)}
  else{G.k=0;G.st+=j<0?25:22;beep('bad');bossSay(j<0?C().boss.timeout:C().boss.wrong)}
  if(G.st>=70&&G.st<100&&!ok)setTimeout(()=>bossSay(C().boss.high),1600);
  G.st=Math.min(100,G.st);G.log.push([e[0],ok,e[3]]);$('ex').textContent=(j<0?t('time')+' ':'')+e[3];hud();
  $('nx').classList.remove('hide');$('nx').focus({preventScroll:true});$('nx').onclick=()=>{G.i++;G.st>=100?end(true):G.i<G.list.length?evt():end(false)}};
 $('caseBody').querySelectorAll('[data-j]').forEach(b=>b.onclick=()=>fin(+b.dataset.j));
 requestAnimationFrame(()=>$('tb').style.width='100%');tm=setInterval(()=>{left--;$('tl').textContent=left;$('tb').style.width=left/dur*100+'%';if(left<=3&&left>0)beep('bad');if(left<=0)fin(-1)},1000);hud()}
function end(fired){clearInterval(tm);if(G.s>S.best){S.best=G.s;save()}const rk=t('rank')[Math.min(3,Math.floor(G.s/1500))];bossSay(fired?C().boss.fired:C().boss.end);
 $('caseBody').innerHTML=`<h3 style="font-size:34px;margin-top:12px">${t('endT')}</h3><div class="hud"><span>${t('score')} <b>${G.s}</b></span><span>${t('best')} <b>${S.best}</b></span><span>${t('stress')} <b>${Math.round(G.st)}%</b></span></div><p style="font-size:24px;font-weight:700">${fired?'⛔ ':''}${esc(rk)}</p>
 <div class="recap">${G.log.map(([q,ok,ex])=>`<div>${ok?'✅':'❌'} ${esc(tx(q))}<br><span style="opacity:.75">${esc(ex)}</span></div>`).join('')}</div><div class="row"><button class="pri" id="go">↻ ${t('start')}</button><button id="cb">${t('csAll')}</button></div>`;
 $('go').onclick=()=>{casesHome();$('go').click()};$('cb').onclick=casesHome}

/* ---------- Routing & language ---------- */
function applyLang(){document.documentElement.lang=S.lang;$('lang').value=S.lang;
 document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=t(e.dataset.ph));
 renderSkins();renderUnits();renderLearn();renderLab();trainerHome();casesHome();$('voice').setAttribute('aria-pressed',S.voice)}
$('lang').onchange=e=>{S.lang=e.target.value;save();applyLang()};
const VIEWS=['learn','lab','trainer','cases'];
function route(){const h=(location.hash||'#learn').slice(1),v=h=='shift'?'cases':h, /* #shift: old links */
 ok=VIEWS.includes(v)?v:'learn';
 VIEWS.forEach(k=>$('v-'+k).classList.toggle('hide',k!==ok));document.querySelectorAll('#topnav a,#tabbar a').forEach(a=>a.toggleAttribute('aria-current',a.hash=='#'+ok));
 if(ok!='cases'&&G){clearInterval(tm);cancelAnimationFrame(anim);casesHome()}if(ok!='trainer')try{speechSynthesis.cancel()}catch(e){}scrollTo({top:0})}
addEventListener('hashchange',route);
window.claude?.hot?.snapshot?.(()=>S);
applySkin();applyLang();route();
try{if('serviceWorker' in navigator&&location.protocol=='https:'&&!/claude/.test(location.hostname))navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}
}
