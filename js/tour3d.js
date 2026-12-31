/* الجولة: the city's real ground in 3D. Heights and satellite picture come from map/ (made by tools/terrain.py).
   The words of every stop are in the page itself (.tstop); this file only shows them beside the ground. */
import * as T from './three.module.min.js';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const box=$('#t3'),cv=$('#t3 canvas'),panel=$('.t3-p'),labs=$('.t3-l'),RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const C=JSON.parse($('#t3-data').textContent),KEY='tour-'+C.city,phone=()=>innerWidth<860;
const html=panel.innerHTML,stat=t=>{$('.t3-load').textContent=t};
let seen=[];try{seen=JSON.parse(localStorage.getItem(KEY))||[]}catch(e){}
const keep=id=>{if(!seen.includes(id)){seen.push(id);try{localStorage.setItem(KEY,JSON.stringify(seen))}catch(e){}}};
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

/* ---------- files ---------- */
async function picture(url){
  try{const b=await(await fetch(url)).blob(),u=URL.createObjectURL(b);return await still(u)}catch(e){return still(url)}}
const still=u=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=u});
function texture(im,ani){const t=new T.Texture(im);t.colorSpace=T.NoColorSpace;t.anisotropy=ani;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.flipY=false;t.needsUpdate=true;return t}

/* ---------- ground ---------- */
let M,S,H,N,EX=C.lift||1.6,size,R,scene,cam,ground,uni,line=null,dirty=true,flow=0,flowTo=0;
const hAt=(u,v)=>{const x=clamp(u*N-.5,0,N-1.001),y=clamp(v*N-.5,0,N-1.001),i=x|0,j=y|0,f=x-i,g=y-j;
  return (H[j*N+i]*(1-f)+H[j*N+i+1]*f)*(1-g)+(H[(j+1)*N+i]*(1-f)+H[(j+1)*N+i+1]*f)*g};
const pos=(u,v,up=0)=>new T.Vector3((u-.5)*size,(hAt(u,v)-M.lo)/1000*EX+up,(v-.5)*size);
const warp=t=>Math.sign(t)*(.42*Math.abs(t)+.58*Math.pow(Math.abs(t),2.3));

const dense=(t,c)=>{const w=warp(t*2-1);return c+w*(w<0?c:1-c)};
function build(wide,near,fl,ani,nr2,nr3){
  const n=phone()?360:520,g=new T.BufferGeometry(),P=new Float32Array((n+1)*(n+1)*3),I=[];
  for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const u=mix(i/n,dense(i/n,.42),.45),v=mix(j/n,dense(j/n,.62),.45),k=(j*(n+1)+i)*3;P[k]=(u-.5)*size;P[k+1]=(hAt(u,v)-M.lo)/1000;P[k+2]=(v-.5)*size}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+1,c=a+n+1,d=c+1;I.push(a,c,b,b,c,d)}
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
  const col=new T.Color(C.sky).convertLinearToSRGB();
  uni={wide:{value:texture(wide,ani)},near:{value:texture(near,ani)},fl:{value:texture(fl,ani)},nr:{value:M.near},nc:{value:new T.Vector2(...M.nc)},near2:{value:texture(nr2,ani)},nr2:{value:M.near2},nc2:{value:new T.Vector2(...M.nc2)},near3:{value:texture(nr3,ani)},nr3:{value:M.near3},nc3:{value:new T.Vector2(...M.nc3)},size:{value:size},uF:{value:0},uT:{value:0},ex:{value:EX},fog:{value:new T.Vector3(col.r,col.g,col.b)},water:{value:new T.Vector3(...C.water)}};
  const mat=new T.ShaderMaterial({uniforms:uni,vertexShader:`uniform float size,ex;varying vec2 q;varying vec3 nn;varying float d;
void main(){q=position.xz/size+.5;nn=normalize(vec3(normal.x*ex,normal.y,normal.z*ex));vec4 e=modelViewMatrix*vec4(position,1.);d=-e.z;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform sampler2D wide,near,near2,near3,fl;uniform float nr,nr2,nr3,uF,uT;uniform vec2 nc,nc2,nc3;uniform vec3 fog,water;varying vec2 q;varying vec3 nn;varying float d;
vec3 over(vec3 c,sampler2D t,vec2 p){vec2 m=abs(p-.5);float e=1.-smoothstep(.44,.5,max(m.x,m.y));vec3 n=texture2D(t,clamp(p,0.,1.)).rgb;return mix(c,n,e);}
void main(){vec3 c=texture2D(wide,q).rgb;c=over(c,near,(q-nc)/nr+.5);c=over(c,near2,(q-nc2)/nr2+.5);c=over(c,near3,(q-nc3)/nr3+.5);
float s=dot(normalize(nn),normalize(vec3(-.62,.62,.48)));c*=mix(1.,.38+.98*max(s,0.),.62);
if(uF>0.){float f=texture2D(fl,q).r;float a=smoothstep(.04,.16,f)*(1.-smoothstep(uF*1.35-.18,uF*1.35,f));a*=.82+.18*sin(uT*3.+(q.x+q.y)*260.);float thin=1.-smoothstep(9.,24.,d);a*=mix(1.,smoothstep(.12,.55,texture2D(fl,q).g)*.86,thin);c=mix(c,water,clamp(a*1.25,0.,.94));c=mix(c,c*vec3(.72,.78,.86),uF*(1.-a)*.5);}
float g=smoothstep(${(C.half*2.6).toFixed(1)},${(C.half*6).toFixed(1)},d);gl_FragColor=vec4(mix(c,fog,g),1.);}`});
  ground=new T.Mesh(g,mat);ground.scale.y=EX;scene.add(ground);
  /* the cut edge, like a museum model */
  const ed=[],ei=[],E=(i,j)=>{const k=(j*(n+1)+i)*3,a=ed.length/3;ed.push(P[k],P[k+1]*1,P[k+2],P[k],-C.half*.045,P[k+2]);return a};
  [[...Array(n+1)].map((_,i)=>[i,n]),[...Array(n+1)].map((_,i)=>[n,n-i]),[...Array(n+1)].map((_,i)=>[n-i,0]),[...Array(n+1)].map((_,i)=>[0,i])].forEach(s=>{let p=-1;s.forEach(([i,j])=>{const a=E(i,j);if(p>=0)ei.push(p,p+1,a,a,p+1,a+1);p=a})});
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array(ed),3));sg.setIndex(ei);
  const sm=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{a:{value:new T.Color(C.rock[0])},b:{value:new T.Color(C.rock[1])}},vertexShader:'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 a,b;varying vec3 w;void main(){float k=.5+.5*sin(w.y*26.+sin(w.x*.9+w.z*.7)*1.6);vec3 c=mix(a,b,k*.55);gl_FragColor=vec4(pow(c,vec3(.4545)),1.);}`});
  const sk=new T.Mesh(sg,sm);sk.scale.y=EX;scene.add(sk);ground.userData.sk=sk;
}
function lift(x){EX=x;ground.scale.y=x;ground.userData.sk.scale.y=x;uni.ex.value=x;if(cur.r)draw(cur.r,true);goal.t.copy(at(goal.id)||goal.t);dirty=true}

/* ---------- camera ---------- */
const view={t:new T.Vector3(),d:C.half*2.2,a:200,e:38},goal={t:new T.Vector3(),d:C.half*2.2,a:200,e:38,id:null};
let fly=null,idle=true,last=0,free=0;
const at=id=>{const p=M.places[id];return p?pos(p[0],p[1]):null};
function place(){
  const e=view.e*Math.PI/180,a=view.a*Math.PI/180,p=new T.Vector3(view.t.x+view.d*Math.cos(e)*Math.sin(a),view.t.y+view.d*Math.sin(e),view.t.z-view.d*Math.cos(e)*Math.cos(a)*1);
  /* a: compass side the camera stands on. 180 = south of the place, looking north */
  const u=p.x/size+.5,v=p.z/size+.5;if(u>0&&u<1&&v>0&&v<1)p.y=Math.max(p.y,(hAt(u,v)-M.lo)/1000*EX+.28);
  cam.position.copy(p);cam.lookAt(view.t);
  const w=cv.clientWidth,h=cv.clientHeight,r=panel.getBoundingClientRect(),b=box.getBoundingClientRect();
  if(phone())cam.setViewOffset(w,h,0,Math.min(h*.24,r.height/2),w,h);else cam.setViewOffset(w,h,Math.min(w*.16,r.width/2+8),0,w,h);
}
const near360=(a,b)=>a+(((b-a+180)%360+360)%360-180);
function go(o,ms=1900){free=0;goal.t.copy(o.t);goal.d=o.d;goal.a=near360(view.a,o.a);goal.e=o.e;goal.id=o.id||null;
  if(RM||!ms){view.t.copy(goal.t);view.d=goal.d;view.a=goal.a;view.e=goal.e;fly=null}else fly={f:{t:view.t.clone(),d:view.d,a:view.a,e:view.e},s:performance.now(),ms};dirty=true}
function walk(curve,o){ /* follow the line, then settle at the stop */
  const L=curve.getLength(),ms=clamp(L*420,5200,15000);if(RM||L<.4)return go(o);
  goal.t.copy(o.t);goal.d=o.d;goal.a=o.a;goal.e=o.e;goal.id=o.id;fly={c:curve,f:{t:view.t.clone(),d:view.d,a:view.a,e:view.e},s:performance.now(),ms,h:view.a,L};dirty=true}
function step(now){
  if(fly){
    const k=clamp((now-fly.s)/fly.ms,0,1);
    if(fly.c){
      const e=k*k*(3-2*k),p=fly.c.getPointAt(e),q=fly.c.getPointAt(Math.min(1,e+.12)),b=fly.c.getPointAt(Math.max(0,e-.05));
      const hd=Math.atan2(q.x-b.x,-(q.z-b.z))*180/Math.PI+180;fly.h=near360(fly.h,hd)*.035+fly.h*.965;
      const i=ease(clamp(k/.22,0,1)),o=ease(clamp((k-.74)/.26,0,1)),dd=clamp(fly.L*.2,Math.min(goal.d,3.2),11);
      view.t.copy(fly.f.t).lerp(p,i).lerp(goal.t,o);view.d=mix(mix(fly.f.d,dd,i),goal.d,o);
      view.a=mix(mix(fly.f.a,near360(fly.f.a,fly.h),i),near360(fly.h,goal.a),o);view.e=mix(mix(fly.f.e,26,i),goal.e,o);
      mark(e);
    }else{const e=ease(k);view.t.copy(fly.f.t).lerp(goal.t,e);const up=Math.min(6,view.t.distanceTo(fly.f.t)*.25)*Math.sin(Math.PI*e);view.d=mix(fly.f.d,goal.d,e)+up;view.a=mix(fly.f.a,goal.a,e);view.e=mix(fly.f.e,goal.e,e)}
    if(k>=1){fly=null;view.a=((view.a%360)+360)%360}dirty=true;
  }else if(idle&&!RM){view.a+=.045;dirty=true}
}

/* ---------- route line ---------- */
function draw(r,again){
  if(line){scene.remove(line.m);line.m.geometry.dispose()}line=null;if(!r)return;
  const segs=M.routes[r.id].map(s=>new T.CatmullRomCurve3(s.map(p=>pos(p[0],p[1],.02)))),all=M.routes[r.id].flatMap((s,i)=>i?s.slice(1):s).map(p=>pos(p[0],p[1],.035)),home=at(C.home);
  while(all.length>9&&all[0].distanceTo(home)<0)all.shift();while(all.length>9&&all[all.length-1].distanceTo(home)<0)all.pop();
  const c=new T.CatmullRomCurve3(all),n=Math.min(700,all.length*6),g=new T.TubeGeometry(c,n,1,5,false),P=g.attributes.position,Q=g.attributes.normal,B=new Float32Array(P.count*3);
  for(let i=0;i<P.count;i++){B[i*3]=P.getX(i)-Q.getX(i);B[i*3+1]=P.getY(i)-Q.getY(i);B[i*3+2]=P.getZ(i)-Q.getZ(i)}
  g.setAttribute('position',new T.BufferAttribute(B,3));
  const m=new T.ShaderMaterial({uniforms:{r:{value:.05},k:{value:0},hot:{value:new T.Color(C.hot).convertLinearToSRGB()},dim:{value:new T.Color('#ffffff')}},vertexShader:'uniform float r;varying float u;void main(){u=uv.x;gl_Position=projectionMatrix*modelViewMatrix*vec4(position+normal*r+vec3(0.,r,0.),1.);}',fragmentShader:'uniform float k;uniform vec3 hot,dim;varying float u;void main(){bool on=u<=k;if(!on&&fract(u*90.)>.55)discard;gl_FragColor=vec4(on?hot:dim,1.);}'});
  const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;scene.add(mesh);
  const lens=segs.map(s=>s.getLength()),sum=lens.reduce((a,b)=>a+b,0);let x=0;const ends=[0,...lens.map(l=>(x+=l)/sum)];
  line={m:mesh,segs,ends,km:sum};mark(1);profile(r)}
let markAt=0;
function mark(e){if(!line||!cur.r)return;const a=line.ends[Math.max(0,cur.i-1)],b=line.ends[cur.i];markAt=cur.i?mix(a,b,e):0;line.m.material.uniforms.k.value=markAt+.002;const d=$('.t3-e i',panel);if(d)d.style.right=markAt*100+'%'}
function profile(r){
  const s=$('.t3-e',panel);if(!s)return;const pts=M.routes[r.id].flatMap((x,i)=>i?x.slice(1):x),h=pts.map(p=>hAt(p[0],p[1])),lo=Math.min(...h),hi=Math.max(...h),n=h.length;
  const y=v=>46-(v-lo)/Math.max(60,hi-lo)*38,d=h.map((v,i)=>`${(100-i/(n-1)*100).toFixed(2)} ${y(v).toFixed(1)}`).join('L');
  $('svg',s).innerHTML=`<path d="M100 52L${d}L0 52Z" fill="currentColor" opacity=".22"/><path d="M${d}" fill="none" stroke="currentColor" stroke-width="1.6" vector-effect="non-scaling-stroke"/>`;
  $('b',s).textContent=`من ${Math.round(lo)} إلى ${Math.round(hi)} مترًا فوق البحر`;}

/* ---------- names on the ground ---------- */
const L=Object.entries(C.names).map(([k,v])=>{const b=document.createElement('button');b.type='button';b.className='lb';b.textContent=v;b.dataset.at=k;labs.append(b);return{k,b,x:0,y:0,on:false}});
let tick=0;const nor=$('.t3-north b');
function names(){
  const w=cv.clientWidth,h=cv.clientHeight,used=[],top=phone()?70:80,lim=phone()?h-panel.offsetHeight:h,act=cur.r?cur.r.stops.map(s=>s.at):[],now=cur.r?act[cur.i]:null;
  const v=new T.Vector3();
  L.map(l=>({l,p:l.k===now?0:act.includes(l.k)?1:C.minor.includes(l.k)?3:2})).sort((a,b)=>a.p-b.p).forEach(({l,p})=>{
    let ok=!(find.on&&!find.show.includes(l.k))&&(p<3||now===l.k);
    if(ok){v.copy(at(l.k));v.y+=.03;const g=v.clone();v.project(cam);const x=(v.x+1)/2*w,y=(1-v.y)/2*h;ok=v.z<1&&x>30&&x<w-30&&y>top&&y<lim-6;
      if(ok&&p>0){const o=cam.position,n=26;for(let i=1;i<n&&ok;i++){const t=i/n*.97,px=mix(o.x,g.x,t)/size+.5,pz=mix(o.z,g.z,t)/size+.5,py=mix(o.y,g.y,t);if(px>0&&px<1&&pz>0&&pz<1&&(hAt(px,pz)-M.lo)/1000*EX>py+.02)ok=false}}
      if(ok){const W=l.b.offsetWidth||90,r=[x-W/2,y-46,x+W/2,y-8];if(!phone()&&r[2]>w-panel.offsetWidth-24&&r[0]<w)ok=false;if(used.some(q=>r[0]<q[2]+4&&r[2]>q[0]-4&&r[1]<q[3]+3&&r[3]>q[1]-3))ok=false;if(ok){used.push(r);l.b.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`}}}
    l.b.classList.toggle('on',ok);l.b.classList.toggle('now',l.k===now);l.b.tabIndex=ok?0:-1});
}

/* ---------- panel ---------- */
const cur={r:null,i:0},stopEl=(r,i)=>$(`.tstop[data-r="${r}"][data-i="${i}"]`);
const put=h=>{panel.innerHTML=h;panel.scrollTop=0;dirty=true};
function home(){cur.r=null;cur.i=0;find.on=false;idle=true;draw(null);water(0);put(html);count();go({t:at(C.home).lerp(at('nakhl'),phone()?.25:.4),d:phone()?92:78,a:212,e:phone()?30:24},1600)}
function count(){$$('[data-route]',panel).forEach(b=>{const r=C.routes.find(x=>x.id===b.dataset.route),n=r.stops.filter((s,i)=>seen.includes(r.id+i)).length;$('small',b).textContent=n?`شفت ${n} من ${r.stops.length}`:`${r.stops.length} محطات`})}
const look=s=>({t:at(s.at),d:s.cam[0]*(phone()?1.25:1),a:s.cam[1],e:s.cam[2],id:s.at});
function show(r,i,jump){
  idle=false;find.on=false;const was=cur.r===r?cur.i:-1;cur.r=r;cur.i=i;const s=r.stops[i],el=stopEl(r.id,i).cloneNode(true);el.removeAttribute('id');$$('img',el).forEach(x=>{x.loading='eager'});
  const wrap=document.createElement('div');wrap.innerHTML=`<div class="t3-h"><button type="button" class="t3-b" data-home>كل الدروب</button><span></span></div><div class="t3-e"><svg viewBox="0 0 100 52" preserveAspectRatio="none" aria-hidden="true"></svg><i></i><b></b></div>`;
  $('span',wrap).textContent=`${r.t} · ${i+1} من ${r.stops.length}`;wrap.append(el);
  const nv=document.createElement('div');nv.className='t3-n';nv.innerHTML=(i?'<button type="button" class="btn line" data-go="-1">اللي قبلها</button>':'')+(i<r.stops.length-1?'<button type="button" class="btn" data-go="1">امشِ للمحطة الجاية</button>':'<button type="button" class="btn" data-end>وش عرفت من هالدرب؟</button>');
  wrap.append(nv);panel.replaceChildren(...wrap.childNodes);panel.scrollTop=0;if(was<0)draw(r);else profile(r);
  keep(r.id+i);const o=look(s);if(!jump&&was>=0&&was===i-1&&line)walk(line.segs[i-1],o);else{go(o,was<0?2600:1700);mark(1)}
  if(!/السيل|الأزرق/.test(el.textContent))water(0);$('[data-water]').classList.toggle('hint',/زر السيل/.test(el.textContent));dirty=true}
function end(){const r=cur.r;put(`<div class="t3-h"><button type="button" class="t3-b" data-home>كل الدروب</button><span></span></div><h2></h2><ol class="t3-k"></ol><div class="t3-n"><button type="button" class="btn" data-home>درب ثاني</button><button type="button" class="btn line" data-find>جرّب: وين هو؟</button></div>`);
  $('span',panel).textContent=r.t;$('h2',panel).textContent='اللي صرت تعرفه';r.stops.forEach(s=>{const li=document.createElement('li');li.textContent=s.k;$('ol',panel).append(li)});const b=new T.Box3();r.stops.forEach(s=>b.expandByPoint(at(s.at)));const c=b.getCenter(new T.Vector3()),z=b.getSize(new T.Vector3());go({t:c,d:Math.max(7,Math.max(z.x,z.z)*(phone()?2.6:1.7)),a:200,e:44},2200)}
function water(x){flowTo=x;$('[data-water]').setAttribute('aria-pressed',x?'true':'false');if(!x)flow=0;if(RM)flow=x;dirty=true}

/* ---------- where is it? ---------- */
const find={on:false,q:[],n:0,ok:0,show:[]};
const DIR=['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'];
function ask(){const id=find.q[find.n];find.wait=true;find.show=[C.home];
  if(!id){const n=find.q.length;put(`<div class="t3-h"><button type="button" class="t3-b" data-home>كل الدروب</button></div><h2></h2><p></p><div class="t3-n"><button type="button" class="btn" data-find>من جديد</button></div>`);$('h2',panel).textContent=find.ok===n?'حافظ الأرض كلها':'صار لك خريطة في راسك';$('p',panel).textContent=`عرفت ${find.ok} من ${n} من أول ضغطة. واللي فاتك شفت مكانه الحين.`;find.show=C.find.concat(C.home);find.wait=false;dirty=true;return}
  put(`<div class="t3-h"><button type="button" class="t3-b" data-home>كل الدروب</button><span>${find.n+1} من ${find.q.length}</span></div><h2></h2><p>لف المجسم ودوّر عليه، ثم اضغط على مكانه. الاسم الوحيد الظاهر يساعدك تعرف الاتجاه.</p>`);$('h2',panel).textContent='وين '+C.names[id]+'؟';
  go({t:new T.Vector3(0,.1,0),d:C.half*(phone()?3.1:2.6),a:180,e:64},1400)}
function guess(p){const id=find.q[find.n],g=at(id),dx=g.x-p.x,dz=g.z-p.z,km=Math.hypot(dx,dz),ok=km<C.half*.075;if(ok)find.ok++;find.wait=false;find.show=[id,C.home];
  const d=DIR[Math.round(((Math.atan2(dx,-dz)*180/Math.PI+360)%360)/45)%8],pn=panel;
  put(`<div class="t3-h"><button type="button" class="t3-b" data-home>كل الدروب</button><span>${find.n+1} من ${find.q.length}</span></div><h2></h2><p></p><p class="k"></p><div class="t3-n"><button type="button" class="btn" data-next>${find.n+1<find.q.length?'اللي بعده':'خلصت'}</button></div>`);
  $('h2',pn).textContent=ok?'هذا هو':C.names[id]+' هنا';$('p',pn).textContent=ok?`ضغطت على بعد ${km.toFixed(1)} كم منه.`:`هو ${d} المكان اللي ضغطته، على ${km.toFixed(0)} كم.`;
  let k='';C.routes.forEach(r=>r.stops.forEach(s=>{if(s.at===id&&!k)k=s.k}));$('.k',pn).textContent=k||C.about[id]||'';go({t:g,d:C.half*.42,a:195,e:34,id},1700)}
function ray(x,y){const r=cv.getBoundingClientRect(),v=new T.Vector3((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2,.5).unproject(cam).sub(cam.position).normalize(),p=cam.position.clone();let s=.12;
  for(let i=0;i<900;i++){p.addScaledVector(v,s);const u=p.x/size+.5,w=p.z/size+.5;if(p.y<-3)return null;if(u<0||u>1||w<0||w>1)continue;if((hAt(u,w)-M.lo)/1000*EX>=p.y){return p}s=Math.max(.02,(p.y-(hAt(u,w)-M.lo)/1000*EX)*.4)}return null}

/* ---------- hands ---------- */
const pts=new Map();let moved=0,pin=0;
cv.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;pin=0;cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.abs(dx)+Math.abs(dy);
  if(pts.size===2){const [a,b]=[...pts.values()],was=Math.hypot(a[0]-b[0],a[1]-b[1]);pts.set(e.pointerId,[e.clientX,e.clientY]);const [c,d]=[...pts.values()],n=Math.hypot(c[0]-d[0],c[1]-d[1]);zoom(was/n);view.e=clamp(view.e+dy*.06,12,88)}
  else{pts.set(e.pointerId,[e.clientX,e.clientY]);idle=false;fly=null;view.a-=dx*.28;if(e.pointerType==='mouse')view.e=clamp(view.e+dy*.22,12,88)}dirty=true});
const up=e=>{if(pts.has(e.pointerId)&&pts.size===1&&moved<9&&e.type==='pointerup'&&find.on&&find.wait){const p=ray(e.clientX,e.clientY);if(p)guess(p)}pts.delete(e.pointerId)};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const zoom=k=>{idle=false;fly=null;view.d=clamp(view.d*k,1.6,C.half*4);dirty=true};
cv.addEventListener('wheel',e=>{if(!e.ctrlKey&&!box.matches(':focus-within')&&!pts.size&&document.activeElement!==cv)return;e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
cv.addEventListener('keydown',e=>{const k={ArrowLeft:()=>view.a+=8,ArrowRight:()=>view.a-=8,ArrowUp:()=>view.e=clamp(view.e+5,12,88),ArrowDown:()=>view.e=clamp(view.e-5,12,88),'+':()=>zoom(.85),'=':()=>zoom(.85),'-':()=>zoom(1.18)}[e.key];if(k){idle=false;fly=null;k();e.preventDefault();dirty=true}});
box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.route)show(C.routes.find(r=>r.id===d.route),0);
  else if('home' in d)home();else if('end' in d)end();
  else if(d.go){const i=cur.i+ +d.go;if(fly&&fly.c&&+d.go>0){go(look(cur.r.stops[cur.i]),300);mark(1)}else show(cur.r,i)}
  else if('find' in d){find.on=true;find.n=0;find.ok=0;cur.r=null;idle=false;draw(null);water(0);find.q=C.find.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]).slice(0,6);ask()}
  else if('next' in d){find.n++;ask()}
  else if('water' in d){water(flowTo?0:1);b.classList.remove('hint')}
  else if('top' in d){idle=false;const o={t:view.t.clone(),d:view.d,a:view.a,e:view.e};if(view.e>70)go({...o,e:32},900);else go({...o,d:Math.max(view.d,C.half*.7),a:180,e:86},1100)}
  else if('true' in d){const on=EX===1;lift(on?(C.lift||1.6):1);b.setAttribute('aria-pressed',on?'false':'true')}
  else if('in' in d)zoom(.78);else if('out' in d)zoom(1.28);
  else if(d.at&&!find.on){let hit=null;if(cur.r)cur.r.stops.forEach((s,i)=>{if(s.at===d.at&&!hit)hit=[cur.r,i]});if(!hit)C.routes.forEach(r=>r.stops.forEach((s,i)=>{if(s.at===d.at&&!hit)hit=[r,i]}));if(hit)show(hit[0],hit[1],true);else{idle=false;go({t:at(d.at),d:C.half*.3,a:view.a,e:28,id:d.at})}}
});

/* ---------- start ---------- */
function fit(){const w=box.clientWidth,h=box.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,phone()?1.6:2));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}
function frame(now){
  requestAnimationFrame(frame);if(document.hidden||off)return;step(now);
  if(flowTo&&flow<1){flow=Math.min(1,flow+.006);dirty=true}if(flow>0)dirty=dirty||now-last>40;
  if(!dirty)return;dirty=false;last=now;uni.uF.value=flow;uni.uT.value=now/1000;place();if(line)line.m.material.uniforms.r.value=clamp(view.d*.003,.009,.12);
  if(nor)nor.style.transform=`rotate(${(180-view.a).toFixed(1)}deg)`;R.render(scene,cam);if(++tick%2===0||!fly)names()}
let off=false;
export async function start(opt={}){
  stat('نجهّز الأرض...');
  M=opt.map||await(await fetch(C.dir+'map.json')).json();
  const get=opt.picture||picture;let n=0;const p=async f=>{const r=await get(C.dir+f);stat(`نجهّز الأرض... ${++n} من 6`);return r};
  const [dem,wide,nr,fl,nr2,nr3]=await Promise.all(['dem.png','wide.jpg','near.jpg','flow.png','near2.jpg','near3.jpg'].map(p));
  size=M.half*2;N=dem.width;
  if(opt.dem)H=opt.dem;else{const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(dem,0,0);const d=x.getImageData(0,0,N,N).data;H=new Float32Array(N*N);for(let i=0;i<N*N;i++)H[i]=M.lo+(d[i*4]*256+d[i*4+1])/65535*(M.hi-M.lo)}
  R=opt.renderer||new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.outputColorSpace=T.LinearSRGBColorSpace;R.setClearColor(new T.Color(C.sky).convertLinearToSRGB(),1);
  scene=new T.Scene();cam=new T.PerspectiveCamera(38,1,.05,C.half*12);build(wide,nr,fl,Math.min(8,R.capabilities.getMaxAnisotropy()),nr2,nr3);
  box.classList.add('go');stat('');addEventListener('resize',fit);fit();count();view.t.set(0,.1,0);home();
  if('IntersectionObserver' in window)new IntersectionObserver(e=>{off=!e[0].isIntersecting;dirty=true}).observe(box);
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();fail()});requestAnimationFrame(frame);
  return {view,goal,cur,find,show,home,end,water,ask,guess,ray,frame,place,go,lift,C,M,R,scene,cam,render(t=0){fly=null;view.t.copy(goal.t);view.d=goal.d;view.a=goal.a;view.e=goal.e;flow=flowTo;uni.uF.value=flow;place();if(line){line.m.material.uniforms.r.value=clamp(view.d*.003,.009,.12)}R.render(scene,cam);names()}}}
function fail(){box.classList.remove('go');box.classList.add('no');stat('جهازك ما قدر يفتح المجسم. كل المحطات مكتوبة تحت بصورها ومصادرها.')}
if(!window.T3TEST)start().catch(fail);
