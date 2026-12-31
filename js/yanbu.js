/* Yanbu only: the cross-section on the home page, the sea calendar and the dives, the searchlight on the secrets, the five strings */
(function(){
'use strict';
var d=document,$=function(i){return d.getElementById(i)},all=function(s,r){return[].slice.call((r||d).querySelectorAll(s))},RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var press=function(L,b){L.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))})};
/* reef to summit */
var c=$('cut');
if(c){var P=JSON.parse(c.dataset.cut),W=JSON.parse(c.dataset.way),r=c.querySelector('input'),fl=c.querySelector('.fl'),bs=all('.mo button',c),KM=+r.max,town=W[2][0]-1,
 at=function(k){for(var i=1;i<P.length;i++)if(P[i][0]>=k){var a=P[i-1],b=P[i],t=(k-a[0])/((b[0]-a[0])||1);return a[1]+(b[1]-a[1])*t}return P[P.length-1][1]},
 go=function(){var k=+r.value,h=at(k),n=0,m=1e9;W.forEach(function(w,i){var q=Math.abs(w[0]-k);if(q<m){m=q;n=i}});var sea=k<town;if(k>=KM-.3)h=2282;
  fl.style.left=k/KM*100+'%';fl.style.top=(262-Math.max(0,h)/2282*222)/430*100+'%';fl.classList.toggle('sea',sea);
  $('cu-h').textContent=sea?'0':Math.round(h).toLocaleString('en-US');$('cu-u').textContent=sea?'أنت على وجه الماء':'مترًا فوق البحر';$('cu-k').textContent=Math.round(k);
  var near=m<(n===3?2:n===4?6:n===5?9:n===1||n===2?.9:4);$('cu-t').textContent=near?W[n][1]:k<town?'بحر مفتوح':k<_n?'سهل بين البحر والجبل':'طلوع رضوى';$('cu-p').textContent=near?W[n][2]:k<town?'ماء عميق بين الشعاب والساحل.':k<_n?'رمل مستوٍ كيلومترات. هذا اللي يفصل ينبع عن ينبع.':'من هنا تبدأ الأرض ترتفع كيلومترين.';press(bs,near?bs[n]:null)};
 var _n=W[4][0];r.addEventListener('input',go);bs.forEach(function(b){b.addEventListener('click',function(){var to=+b.dataset.k,from=+r.value,t0=0;if(RM){r.value=to;go();return}
  (function f(t){t0=t0||t;var p=Math.min(1,(t-t0)/900);r.value=from+(to-from)*(1-Math.pow(1-p,3));go();if(p<1)requestAnimationFrame(f)})(performance.now())})});go()}
/* calendar */
var a=$('cal');
if(a){var M=JSON.parse(a.dataset.months),mb=all('[data-m]',a),gi=all('.gant i',a),set=function(n){press(mb,mb[n]);$('ca-d').textContent=M[n][0]+'°';$('ca-n').textContent=M[n][1]+'°';$('ca-s').textContent=M[n][2]+'°';$('ca-w').textContent='الريح: '+M[n][3];$('ca-t').textContent=M[n][4];gi.forEach(function(x){x.classList.toggle('me',+x.dataset.i===n)})};
 mb.forEach(function(b,n){b.addEventListener('click',function(){set(n)})});set(new Date(Date.now()+108e5).getUTCMonth())}
/* dives */
var v=$('dives');
if(v){var db=all('[data-d]',v),card=v.querySelector('.dcard');db.forEach(function(b){b.addEventListener('click',function(){press(db,b);card.innerHTML=$('d-'+b.dataset.d).innerHTML})})}
/* searchlight: follows the pointer, sweeps by itself on a phone, and stops over whatever has the focus */
var x=d.querySelector('.p-secrets .sx');
if(x){x.classList.add('lit');var tx=.5,ty=.18,px=.5,py=.18,own=0,run=0,put=function(){x.style.setProperty('--mx',(px*100).toFixed(2)+'%');x.style.setProperty('--my',Math.round(py*x.offsetHeight)+'px')},
 to=function(X,Y){var q=x.getBoundingClientRect();tx=(X-q.left)/q.width;ty=(Y-q.top)/q.height;own=Date.now()},
 step=function(t){var q=x.getBoundingClientRect(),seen=q.bottom>0&&q.top<innerHeight;if(seen){if(Date.now()-own>2600&&!RM){tx=.5+.42*Math.sin(t/2300);ty=(innerHeight*(.45+.16*Math.sin(t/3700))-q.top)/q.height}px+=(tx-px)*.09;py+=(ty-py)*.09;put()}requestAnimationFrame(step)};
 x.addEventListener('pointermove',function(e){to(e.clientX,e.clientY)});x.addEventListener('pointerdown',function(e){to(e.clientX,e.clientY)});x.addEventListener('focusin',function(e){var q=e.target.getBoundingClientRect();if(e.target.matches(':focus-visible'))to(q.left+q.width/2,q.top+q.height/2)});put();
 if(RM){x.classList.remove('lit')}else requestAnimationFrame(step)}
/* strings: a plucked string made in the page (Karplus and Strong's method), nothing is downloaded */
var y=$('sim');
if(y){var ctx=null,F=[146.83,174.61,196,220,261.63],B=[],sb=all('[data-s]',y),
 buf=function(n){if(B[n])return B[n];var R=ctx.sampleRate,N=Math.round(R/F[n]),L=Math.round(R*2.2),b=ctx.createBuffer(1,L,R),o=b.getChannelData(0),i;for(i=0;i<N;i++)o[i]=Math.random()*2-1;for(i=1;i<N;i++)o[i]=(o[i]+o[i-1])/2;for(i=N;i<L;i++)o[i]=(o[i-N]+o[i-N+1])*.4985;for(i=0;i<400;i++)o[L-1-i]*=i/400;return B[n]=b},
 pluck=function(n){try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();var s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf(n);g.gain.value=.55;s.connect(g);g.connect(ctx.destination);s.start()}catch(e){}
  var l=y.querySelector('.s'+(n+1));l.classList.remove('go');void l.getBoundingClientRect();l.classList.add('go')};
 sb.forEach(function(b,n){b.addEventListener('pointerdown',function(e){e.preventDefault();b.focus({preventScroll:true});pluck(n)});b.addEventListener('pointerenter',function(e){if(e.buttons)pluck(n)});b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();if(!e.repeat)pluck(n)}})});
 d.addEventListener('keydown',function(e){var n='12345'.indexOf(e.key);if(n<0||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(e.target.tagName))return;var q=y.getBoundingClientRect();if(q.bottom>0&&q.top<innerHeight)pluck(n)})}
})();
