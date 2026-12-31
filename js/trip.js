/* رحلتك: picks from CITY.places (js/data.js). Everything runs in the page; the plan is kept in the address after #trip.
   Yanbu: a day stays in one of the three Yanbus, so it is not spent in the car */
(function(){
'use strict';
var C=window.CITY,d=document,pk=d.getElementById('picker');if(!C||!pk)return;
var s={w:'',i:[],d:'day',z:'any',x:{}},ZN={bahr:'ينبع البحر',sin:'ينبع الصناعية',nakhl:'ينبع النخل ورضوى',sea:'البحر والشرم'},SL={am:'الصبح',pm:'العصر',night:'بعد المغرب'};
function esc(t){return String(t==null?'':t).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function read(){var m=/^#trip-([a-z]*)-([a-z.]*)-(half|day|two)(?:-(any|bahr|sin|nakhl|sea))?$/.exec(location.hash);if(m){s.w=m[1];s.i=m[2]?m[2].split('.'):[];s.d=m[3];s.z=m[4]||'any'}}
function keep(){try{history.replaceState(null,'','#trip-'+s.w+'-'+s.i.join('.')+'-'+s.d+'-'+s.z)}catch(e){}}
function score(p){var n=p.o/100;if(s.w)n+=p.w.indexOf(s.w)>-1?3:-40;s.i.forEach(function(k){if(p.l.indexOf(k)>-1)n+=4});if(!s.i.length)n+=p.top||0;return n}
function pick(kind,slot,used,zone,g,lab,lock,prev){var b=null,bs=-9;C.places.forEach(function(p){if(p.k!==kind||!(p.g===g||(g==='sea'&&p.g==='bahr'&&(kind==='eat'||p.l.indexOf('sea')>-1)))||(lock&&p.z!==lock)||used[p.id]||s.x[p.id])return;var n=score(p)+(p.g===g?0:-2);if(n<0)return;
  if(slot&&p.s!=='any')n+=p.s===slot?3:slot==='night'&&p.s==='pm'?1:slot==='am'&&p.s==='pm'&&(g==='bahr'||g==='sin')?-1:-9;if(zone&&p.z===zone)n+=2.5;if(kind==='lm'&&prev&&prev.la)n-=Math.sqrt(Math.pow((p.la-prev.la)*111,2)+Math.pow((p.ln-prev.ln)*105,2))/10;if(kind==='eat'){var cf=/مقهى|محمصة|مخبز|حلا/.test(p.f);if(lab==='قهوة العصر')n+=cf?3:-2;if(lab==='الغداء')n+=cf?-4:p.f==='سوق'?-3:2}if(n>bs){bs=n;b=p}});return b}
function plan(){var used={},days=s.d==='two'?2:1,out=[];
 for(var g=0;g<days;g++){var D=[],z='',G=s.z==='any'?(g?'sin':'bahr'):(g?(s.z==='bahr'?'sin':'bahr'):s.z),W='',pv=null,add=function(k,sl,lab){var p=pick(k,sl,used,z,G,lab,W,pv);if(p){used[p.id]=1;if(k==='lm'){z=p.z;pv=p}D.push([lab,p])}};
  if(s.d==='half'){add('lm','am','البداية');add('lm','am','بعدها');add('eat','','الغداء')}
  else{if(G==='nakhl'){add('eat','','الفطور');add('lm','am',SL.am);add('lm','am','بعدها');add('lm','am','قبل الظهر');add('eat','','استراحة');add('lm','pm',SL.pm)}else if(G==='sea'){add('lm','am',SL.am);add('eat','','الغداء');add('lm','pm',SL.pm);add('eat','','قهوة العصر');add('lm','night',SL.night)}else{add('lm','am',SL.am);add('eat','','الغداء');add('lm','pm',SL.pm);add('lm','pm','قبل المغرب');add('eat','','قهوة العصر');add('lm','night',SL.night)}}
  D.g=G;out.push(D)}return out}
function im(p){return p.im?'<div class="im"><img src="img/'+esc(p.im)+'.jpg" alt="'+esc(p.al)+'" loading="lazy" decoding="async">'+(window.PCR&&PCR[p.im]?'<small class="pcr ov" data-u="'+PCR[p.im][1]+'">'+esc(PCR[p.im][0])+'</small>':'')+(/^ill-/.test(p.im)?'<i class="sty">صورة تعبيرية</i>':'')+'</div>':'<div class="im ty">'+esc(p.n.replace(/\s*\(.*$/,''))+'</div>'}
function why(p){var a=s.i.filter(function(k){return p.l.indexOf(k)>-1}).map(function(k){return C.likes[k]});return a.length?'لأنك تبي '+a.join(' و')+'. ':''}
function draw(){var P=plan(),n=0;
 d.getElementById('days').innerHTML=P.map(function(D,k){return'<h3 class="day">'+(P.length>1?(k?'اليوم الثاني: ':'اليوم الأول: '):'')+ZN[D.g]+'</h3>'+D.map(function(r){n++;var p=r[1];
  return'<article class="sp">'+im(p)+'<div><span class="w">'+esc(r[0])+'</span><h3>'+esc(p.n)+'</h3><p>'+esc(why(p)+p.t)+'</p><div class="a"><a href="'+esc(p.h)+'">'+(p.k==='lm'?'حكايته':'تفاصيله')+'</a><a href="'+esc(p.m)+'" target="_blank" rel="noopener">الخريطة</a><button type="button" data-x="'+esc(p.id)+'">بدّله</button></div></div></article>'}).join('')}).join('');
 d.getElementById('tn').textContent=n?'خطتك جاهزة، '+(n===1?'محطة واحدة':n===2?'محطتان':n<11?n+' محطات':n+' محطة'):'ما لقينا شي يجمع اختياراتك، خفف منها شوي';
 [].forEach.call(pk.querySelectorAll('[data-w]'),function(b){b.setAttribute('aria-pressed',String(s.w===b.dataset.w))});
 [].forEach.call(pk.querySelectorAll('[data-i]'),function(b){b.setAttribute('aria-pressed',String(s.i.indexOf(b.dataset.i)>-1))});
 [].forEach.call(pk.querySelectorAll('[data-d]'),function(b){b.setAttribute('aria-pressed',String(s.d===b.dataset.d))});
 [].forEach.call(pk.querySelectorAll('[data-z]'),function(b){b.setAttribute('aria-pressed',String(s.z===b.dataset.z))})}
d.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=b.dataset;
 if(x.w)s.w=s.w===x.w?'':x.w;else if(x.i){var k=s.i.indexOf(x.i);if(k<0)s.i.push(x.i);else s.i.splice(k,1)}else if(x.z)s.z=x.z;else if(x.d)s.d=x.d;else if(x.x){s.x[x.x]=1;draw();return}else return;s.x={};keep();draw()});
window.addEventListener('hashchange',function(){read();draw()});read();draw();
})();
