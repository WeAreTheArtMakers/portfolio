// Museum scans redrawn as one turning line. The lines are not a picture: they are computed for every pixel, so they stay sharp at any distance.
const VS=`#version 300 es
layout(location=0) in vec3 a;layout(location=1) in vec3 n;uniform mat4 M;uniform mat3 R;uniform float S;out vec3 p,q;void main(){p=a*S;q=R*n;gl_Position=M*vec4(p,1.);}`;
const FS=`#version 300 es
precision highp float;in vec3 p,q;uniform float N,A,T,W;uniform vec3 C,L;out vec4 o;const float P=6.2831853;
void main(){vec2 d=p.xz-C.xy;float r=max(length(d),1e-4),g=r*N+A*atan(d.y,d.x)/P-T;
vec2 dx=dFdx(d),dy=dFdy(d);vec2 G=vec2(dot(d,dx)/r*N+A*(d.x*dx.y-d.y*dx.x)/(r*r*P),dot(d,dy)/r*N+A*(d.x*dy.y-d.y*dy.x)/(r*r*P));
float w=length(G),e=abs(fract(g)-.5),x=(.5-e)/max(w,1e-5),l=1.-smoothstep(W-.6,W+.6,x);
l=mix(l,min(1.,2.*W*w),smoothstep(.3,.55,w));
vec3 n=normalize(q);float k=max(0.,dot(n,normalize(vec3(-.5,.62,.62)))),b=max(0.,dot(n,normalize(vec3(.85,.1,.15)))),f=pow(1.-abs(n.z),3.);
vec3 c=L*(.13+.98*k)+vec3(.42,.55,.85)*b*.42;
o=vec4(c*l+vec3(.018,.019,.024)+vec3(.05,.055,.07)*f*(.3+k+b),1.);}`;
export async function mount(cv,pieces,on={}){
  const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'low-power'});if(!gl||!window.DecompressionStream)throw Error('no webgl2');
  const sh=(t,s)=>{const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));return x},pr=gl.createProgram();
  gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('link');gl.useProgram(pr);
  const U=n=>gl.getUniformLocation(pr,n),u=Object.fromEntries([...'MRSNATWCL'].map(k=>[k,U(k)]));gl.enable(gl.DEPTH_TEST);gl.clearColor(.018,.019,.024,1);
  const still=matchMedia('(prefers-reduced-motion:reduce)'),cache={};
  const s={yaw:0,pitch:0,zoom:1,N:60,A:1,T:0,run:!still.matches,cur:null,tyaw:0,tpitch:0,tzoom:1,ox:0,oy:0};let raf=0,last=0,drag=null,idle=0,seen=true;
  async function load(id){if(cache[id])return cache[id];const r=await fetch(pieces[id].src);if(!r.ok)throw Error(r.status);
    let b=new Uint8Array(await r.arrayBuffer());if(b[0]===31&&b[1]===139)b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    const h=new DataView(b.buffer),V=h.getUint32(0,true),F=h.getUint32(4,true),S=h.getFloat32(8,true);let o=12;const pos=new Int16Array(b.buffer,o,V*3);o+=V*6;const nor=new Int8Array(b.buffer.slice(o,o+V*4));o+=V*4;o+=(4-o%4)%4;const ix=new Uint32Array(b.buffer,o,F*3);
    const vao=gl.createVertexArray();gl.bindVertexArray(vao);const B=(t,d)=>{gl.bindBuffer(t,gl.createBuffer());gl.bufferData(t,d,gl.STATIC_DRAW)};
    B(gl.ARRAY_BUFFER,pos);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.SHORT,true,6,0);B(gl.ARRAY_BUFFER,nor);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.BYTE,true,4,0);B(gl.ELEMENT_ARRAY_BUFFER,ix);
    return cache[id]={vao,n:F*3,S}}
  function draw(){const m=cache[s.cur];if(!m)return;const P=pieces[s.cur],dpr=Math.min(devicePixelRatio||1,2),w=Math.round(cv.clientWidth*dpr),h=Math.round(cv.clientHeight*dpr);if(!w||!h)return;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch);
    // model is z-up, front is -y; view is y-up, front is +z
    const R=[[cy,sy,0],[-sp*sy,sp*cy,cp],[cp*sy,-cp*cy,sp]],as=w/h,t=Math.tan(.21),ox=s.ox*(as>1?1:0),oy=as>1?0:s.oy,fit=Math.max(P.h/(1-Math.abs(oy)),P.w/as/(1-Math.abs(ox)))/s.zoom,D=fit/t,y=P.y*(1-1/s.zoom)*.9;
    const f=1/t,zn=Math.max(.05,D-3),zf=D+3,A=(zf+zn)/(zn-zf),B=2*zf*zn/(zn-zf);
    const c=j=>[R[0][j]*f/as-ox*R[2][j],R[1][j]*f-oy*R[2][j],R[2][j]*A,-R[2][j]],off=[0,-y*cp];
    gl.uniformMatrix4fv(u.M,false,[...c(0),...c(1),...c(2),ox*D,off[1]*f+oy*D,-D*A+B,D]);gl.uniformMatrix3fv(u.R,false,[0,1,2].flatMap(j=>[R[0][j],R[1][j],R[2][j]]));
    gl.uniform1f(u.S,m.S);gl.uniform1f(u.N,s.N);gl.uniform1f(u.A,s.A);gl.uniform1f(u.T,s.T%1);gl.uniform1f(u.W,Math.max(.62,.72*dpr*Math.min(1.5,Math.sqrt(s.zoom))));gl.uniform3f(u.C,P.c[0],P.c[1],0);gl.uniform3f(u.L,.97,.92,.82);
    gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}
  function tick(now){raf=0;const dt=Math.min(50,now-last)/1000;last=now;const k=1-Math.exp(-dt*9);s.yaw+=(s.tyaw-s.yaw)*k;s.pitch+=(s.tpitch-s.pitch)*k;s.zoom+=(s.tzoom-s.zoom)*k;
    if(s.run){s.T+=dt*.22;if(!drag&&now-idle>1600)s.tyaw+=dt*.24}
    draw();const mv=Math.abs(s.tyaw-s.yaw)+Math.abs(s.tpitch-s.pitch)+Math.abs(s.tzoom-s.zoom);if(seen&&!document.hidden&&(s.run||drag||mv>1e-4))ask()}
  function ask(){if(!raf){raf=requestAnimationFrame(t=>{if(t-last>200)last=t-16;tick(t)})}}
  const pts=new Map();let pinch=0;const lim=(v,a,b)=>Math.min(b,Math.max(a,v));
  cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY];pinch=0;cv.classList.add('hold');ask()});
  cv.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);idle=performance.now();
    if(pts.size>1){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)s.tzoom=lim(s.tzoom*d/pinch,1,5);pinch=d}
    else{s.tyaw+=(e.clientX-drag[0])*.008;s.tpitch=lim(s.tpitch+(e.clientY-drag[1])*.006,-.75,1.1);drag=[e.clientX,e.clientY]}ask()});
  const up=e=>{pts.delete(e.pointerId);pinch=0;const q=[...pts.values()][0];drag=q?[...q]:null;idle=performance.now();if(!drag)cv.classList.remove('hold');ask()};for(const t of['pointerup','pointercancel'])cv.addEventListener(t,up);
  cv.addEventListener('keydown',e=>{const k={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowUp:[0,-.12],ArrowDown:[0,.12]}[e.key];if(k){s.tyaw+=k[0];s.tpitch=lim(s.tpitch+k[1],-.75,1.1);idle=performance.now();e.preventDefault();ask()}else if('+=-'.includes(e.key)){api.zoom(e.key==='-'?.8:1.25)}});
  new ResizeObserver(ask).observe(cv);new IntersectionObserver(([e])=>{seen=e.isIntersecting;if(seen)ask()}).observe(cv);document.addEventListener('visibilitychange',ask);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();on.fail?.()});
  let want=0;const api={state:s,redraw:ask,zoom(f){s.tzoom=lim(s.tzoom*f,1,5);idle=performance.now();ask()},set(k,v){s[k]=v;ask()},
    async show(id){const mine=++want;on.load?.(id);await load(id);if(mine!==want)return false;const P=pieces[id];s.cur=id;s.N=P.N;s.A=P.A;s.yaw=s.tyaw=P.yaw||0;s.pitch=s.tpitch=P.pitch||0;s.zoom=s.tzoom=1;idle=performance.now()+1500;ask();on.ready?.(id);return true}};
  if(still.matches)s.run=false;return api}
