// the face opens under the finger, then the camera goes into the eye: a run of rendered frames, scrubbed by drag, slider or arrow keys
const S=document.querySelector('#fc'),C=S.querySelector('canvas'),X=C.getContext('2d'),R=S.querySelector('input'),N=+S.dataset.n,B=S.dataset.b+(Math.min(innerWidth,innerHeight)<700?'s/':''),I=[],still=matchMedia('(prefers-reduced-motion:reduce)').matches;let p=0,q=0,go=0,auto=0,D=null,ld=0,shown=-1;
const im=i=>I[i]||(I[i]=Object.assign(new Image,{decoding:'async',src:B+String(i+1).padStart(3,'0')+'.webp',onload(){this.ok=1;if(i==want())shown=-1;tick()}}));
const want=()=>Math.round(p*(N-1));
const ready=()=>{const a=Math.round(q*(N-1));for(let k=0;k<14&&a+k<N;k++)if(!I[a+k]||!I[a+k].ok)return 0;return 1};
function near(i){for(let k=0;k<N;k++){for(const j of[i-k,i+k])if(I[j]&&I[j].ok)return j}return-1}
function draw(){const i=near(want());if(i<0||i==shown)return;shown=i;X.drawImage(I[i],0,0,C.width,C.height)}
function tick(){if(!go){go=1;requestAnimationFrame(f)}}
let l=0;function f(t){go=0;const dt=Math.min(.05,(t-l)/1e3||0);l=t;if(auto&&ready()){q=Math.min(1,q+dt*24/(N-1));if(q==1)auto=0;R.value=q*100;p=q}else p+=(q-p)*(1-Math.exp(-dt*(still?99:10)));if(Math.abs(q-p)<.002)p=q;draw();if(auto||p!=q)tick()}
const all=()=>{if(ld)return;ld=1;let i=0;const s=()=>{for(let k=0;k<6&&i<N;k++)im(i++);if(i<N)setTimeout(s,60)};setTimeout(s,150)};
const set=v=>{all();auto=0;q=Math.min(1,Math.max(0,v));R.value=q*100;tick()};
im(0);R.oninput=()=>set(R.value/100);
C.addEventListener('pointerdown',e=>{if(e.button)return;D={x:e.clientX,q};C.setPointerCapture(e.pointerId);all()});
C.addEventListener('pointermove',e=>{if(D)set(D.q+(e.clientX-D.x)/(C.clientWidth*.55))});for(const n of['pointerup','pointercancel'])C.addEventListener(n,()=>D=null);
new IntersectionObserver((e,o)=>{if(!e[0].isIntersecting)return;o.disconnect();all();if(!still)setTimeout(()=>{if(q==0&&!D){auto=1;tick()}},1600)},{threshold:.5}).observe(C);
window.__fc=()=>({p,q,ok:I.filter(i=>i&&i.ok).length});
