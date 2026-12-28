// Baran Gulesen's rule from the web piece "Generation" (2012): 255 rectangles leave the centre.
// His code: line(0,0,size*(1-n/255),size*(1-n/155)), with rect or ellipse in place of line for another look.
// The sixteen pictures fit 255 and about 110.
// Each one turns by the same angle. One side reaches zero after 255 steps, the other much earlier,
// so it crosses the centre and grows out on the far side. That is the white fan.
const R=Math.PI/180;
// o: deg, n (how many), fast (how much faster the second side shrinks), shape; k = drawn so far
export function turns(x,cx,cy,S,o,k=1e9){
  const n=o.n,lw=Math.max(.6,S/260)*(o.w||1),a=Math.min(.95,.44+20/n),step=o.deg*R,end=Math.min(k,n);
  x.save();x.translate(cx,cy);x.lineWidth=lw;
  for(let i=0;i<end;i++){
    const w=S*(1-i/n),h=S*(1-i/n*o.fast),t=1-Math.min(1,150/(Math.PI+i*step)); // his colour rule: saturation 45000/angle on a scale of 300
    x.save();x.rotate(Math.PI+((i*o.deg)%360)*R);
    x.strokeStyle=`rgba(${240+15*t|0},${30+188*t|0},${34+184*t|0},${a*(1-.18*t)})`;x.beginPath();
    if(o.shape==='ellipse')x.ellipse(0,0,Math.abs(w)*.9,Math.abs(h)*.9,0,0,7);
    else if(o.shape==='line'){x.moveTo(0,0);x.lineTo(w,h)}
    else x.rect(0,0,w,h);
    x.stroke();x.restore()}
  x.restore();return end}
export function fit(c,max=2){const r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,max),w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}return[w,h,d]}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const seen=(el,f)=>new IntersectionObserver(e=>f(e[e.length-1].isIntersecting)).observe(el);

// ---- hero: draws itself once, then the angle drifts very slowly
const H=document.getElementById('hero');let hv=false,ht0=0,hr=0;
function hero(t){hr=0;if(!ht0)ht0=t;const[w,h]=fit(H),x=H.getContext('2d'),wide=w>h*1.05,S=Math.min(wide?h*.375:w*.345,w*.3),s=(t-ht0)/1000,n=255;
  const k=still?1e9:n*Math.pow(Math.min(1,s/7),1.35),dr=still?0:Math.max(0,s-7)*.0011;
  x.fillStyle='#050505';x.fillRect(0,0,w,h);turns(x,wide?w*.67:w*.5,wide?h*.53:h*.36,S,{deg:357.55+dr,n,fast:2.32,shape:'square'},Math.ceil(k));
  if(hv&&!still)hr=requestAnimationFrame(hero)}
seen(H,v=>{hv=v;if(v&&!hr)hr=requestAnimationFrame(hero)});

// ---- the six specimens
const G=[...document.querySelectorAll('#all button')],L=document.documentElement.lang,f1=v=>v.toLocaleString(L,{maximumFractionDigits:1})+'°';
const six=()=>G.forEach(b=>{const c=b.querySelector('canvas'),[w,h]=fit(c),x=c.getContext('2d');x.clearRect(0,0,w,h);turns(x,w/2,h/2,w*.335,{deg:+b.dataset.a,n:255,fast:2.32,shape:'square'})});

// ---- two drawings, one degree apart
const A=document.getElementById('ca'),B=document.getElementById('cb'),q=i=>document.getElementById(i),ang=q('ang'),num=q('num'),fast=q('fast'),play=q('play');
let shape='square',k=0,run=false,pv=false,rf=0,last=0;
const total=()=>+num.value;
function pair(){[[A,0],[B,1]].forEach(([c,d])=>{const[w,h]=fit(c,1.5),x=c.getContext('2d');x.fillStyle='#050505';x.fillRect(0,0,w,h);
    turns(x,w/2,h/2,w*.335,{deg:+ang.value+d,n:+num.value,shape,fast:+fast.value},k);
    x.fillStyle='rgba(255,255,255,.42)';x.font=`600 ${Math.round(w*.026)}px Gabarito,sans-serif`;x.textAlign='right';x.fillText('Baran Güleşen',w*.965,h*.965)});
  q('va').textContent=f1(+ang.value%360);q('vb').textContent=f1((+ang.value+1)%360);q('vang').textContent=f1(+ang.value);q('vnum').textContent=num.value;q('vfast').textContent=(+fast.value).toLocaleString(L,{minimumFractionDigits:1})+'×';q('cnt').textContent=Math.min(Math.floor(k),total());
  G.forEach(b=>b.setAttribute('aria-pressed',Math.abs(b.dataset.a-ang.value)<.05))}
function step(t){rf=0;if(!run)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;k+=dt*(k<5?2.4:k<18?10:58);if(k>=total()){k=1e9;run=false}pair();lab();if(run&&pv)rf=requestAnimationFrame(step)}
const lab=()=>{play.textContent=run?play.dataset.stop:play.dataset.go};
const go=()=>{if(!rf){last=performance.now();rf=requestAnimationFrame(step)}};
play.onclick=()=>{if(run)run=false;else{if(k>=total())k=0;run=true;go()}lab()};
q('one').onclick=()=>{run=false;k=k>=total()?1:Math.floor(k)+1;pair();lab()};
ang.oninput=()=>{pair()};num.oninput=fast.oninput=()=>{if(k>=total())k=1e9;pair()};
document.querySelectorAll('[name=sh]').forEach(r=>r.onchange=()=>{shape=r.value;pair()});
G.forEach(b=>b.onclick=()=>{ang.value=b.dataset.a;shape='square';document.querySelector('[value=square]').checked=true;fast.value=2.3;num.value=255;k=0;run=!still;if(still)k=1e9;pair();lab();if(run)go();q('how').scrollIntoView({behavior:still?'auto':'smooth',block:'start'})});
[A,B].forEach(c=>c.oncontextmenu=e=>e.preventDefault());
// "Create yours": every key press makes a new form, as in 2012
const fresh=()=>{const arms=1+Math.floor(Math.random()*12),bend=(.35+Math.random()*2.6)*(Math.random()<.5?-1:1);let d=360*(1+Math.floor(Math.random()*arms*1.55))/arms+bend;d=Math.min(572,Math.max(1,d));ang.value=d.toFixed(1);fast.value=(1.6+Math.random()*1.1).toFixed(1);num.value=255;first=false;k=still?1e9:12;run=!still;pair();lab();if(run)go()};
q('new').onclick=fresh;
addEventListener('keydown',e=>{if(!pv||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!/^[\p{L}\d]$/u.test(e.key)||document.querySelector('dialog').open)return;e.preventDefault();fresh()});
let first=true;seen(A,v=>{pv=v;if(v&&first){first=false;if(still)k=1e9;else run=true;pair();lab()}if(v&&run)go()});
const all=()=>{six();if(!first)pair();if(still&&hv)hero(1)};
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(all,120)});document.fonts.ready.then(all);six();
window.__t=()=>({k,run,ang:+ang.value,num:+num.value,shape,fast:+fast.value,total:total()});
