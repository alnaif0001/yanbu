/* shared engine for the city guides. Every block checks that its markup is on the page. */
(function(){
'use strict';
var d=document,de=d.documentElement;de.classList.remove('no-js');
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return(r||d).querySelector(s)}
function $$(s,r){return[].slice.call((r||d).querySelectorAll(s))}
function on(e,t,f,o){if(e)e.addEventListener(t,f,o)}

/* header */
var top=$('.top');function hd(){if(top)top.classList.toggle('solid',scrollY>40)}on(window,'scroll',hd,{passive:true});hd();

/* dialogs */
$$('[data-open]').forEach(function(b){on(b,'click',function(){$('#'+b.dataset.open).showModal()})});
$$('dialog').forEach(function(x){on(x,'click',function(e){if(e.target===x||e.target.closest('[data-close]'))x.close()})});

/* reveal */
if('IntersectionObserver' in window&&!RM){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -6% 0px'});$$('.rv').forEach(function(x){io.observe(x)})}
else $$('.rv').forEach(function(x){x.classList.add('in')});

/* hero slides */
var hero=$('.hero');
if(hero){var sl=$$('.sl img',hero),dt=$$('.dots button',hero),cap=$('.cap',hero),cur=0,tm=0;
 var show=function(n){sl[cur].classList.remove('on');dt[cur].removeAttribute('aria-current');cur=(n+sl.length)%sl.length;sl[cur].classList.add('on');dt[cur].setAttribute('aria-current','true');cap.innerHTML=$('#cap-'+cur).innerHTML};
 dt.forEach(function(b,n){on(b,'click',function(){show(n);clearInterval(tm)})});
 if(!RM&&sl.length>1)tm=setInterval(function(){if(!d.hidden)show(cur+1)},6500)}

/* secret of the day */
var dy=$('[data-daily]');
if(dy){var L=JSON.parse(dy.dataset.daily),di=Math.floor((Date.now()+108e5)/864e5)%L.length;
 var put=function(){$('.big',dy).textContent=L[di][0];$('h3',dy).textContent=L[di][1];$('p',dy).textContent=L[di][2]};put();
 on($('[data-more]',dy),'click',function(){di=(di+1)%L.length;put()})}

/* city map */
$$('.cmap').forEach(function(m){var P=$$('.pt',m),box=$('.mcardx',m);
 function sel(b){P.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});box.innerHTML=$('#m-'+b.dataset.k).innerHTML}
 P.forEach(function(b){on(b,'click',function(){sel(b);if(innerWidth<940)box.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'})})})});

/* then and now */
$$('.tn').forEach(function(t){var i=$('input',t);function s(){t.style.setProperty('--x',i.value+'%')}on(i,'input',s);s()});

/* filters: data-f on the bar names the grid */
$$('[data-f]').forEach(function(bar){var g=$('#'+bar.dataset.f),bs=$$('button',bar),q=$('input',bar),no=$('#'+bar.dataset.f+'-none'),c='all';
 function go(){var t=q?q.value.trim():'',n=0;$$('[data-c]',g).forEach(function(x){var ok=(c==='all'||x.dataset.c.split(' ').indexOf(c)>-1)&&(!t||x.textContent.indexOf(t)>-1);x.hidden=!ok;if(ok)n++});if(no)no.classList.toggle('on',!n)}
 bs.forEach(function(b){on(b,'click',function(){c=b.dataset.v;bs.forEach(function(x){x.setAttribute('aria-pressed',String(x===b))});go()})});on(q,'input',go)});

/* landmark panel, opened by a card or by its #id */
var pn=$('#panel');
if(pn){var bd=$('.bd',pn);
 var op=function(k){var t=$('#t-'+k);if(!t)return false;bd.innerHTML='';bd.appendChild(t.content.cloneNode(true));if(!pn.open)pn.showModal();pn.scrollTop=0;try{history.replaceState(null,'','#'+k)}catch(e){}return true};
 $$('[data-p]').forEach(function(b){on(b,'click',function(){op(b.dataset.p)})});
 on(pn,'close',function(){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}});
 var hs=function(){var k=location.hash.slice(1);if(/^[a-z0-9-]+$/.test(k))op(k)};on(window,'hashchange',hs);hs()}

/* secrets */
var sc=$$('.sc'),so=$('#sc-n');
if(sc.length){var cn=function(){so.textContent=$$('.sc[aria-expanded=true]').length};
 sc.forEach(function(b){on(b,'click',function(){b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'));cn()})});
 on($('#sc-all'),'click',function(){var o=$$('.sc[aria-expanded=true]').length<sc.length;sc.forEach(function(b){b.setAttribute('aria-expanded',String(o))});this.textContent=o?'سكّرها كلها':'افتحها كلها';cn()})}

/* film strip */
$$('[data-film]').forEach(function(b){on(b,'click',function(){var f=$('#strip');f.scrollBy({left:-(+b.dataset.film)*(f.firstElementChild.getBoundingClientRect().width+16),behavior:RM?'auto':'smooth'})})});

/* events: the state comes from today's date, so nobody has to edit the page */
$$('.ev').forEach(function(x){var b=$('.st0',x),t=new Date(Date.now()+108e5).toISOString().slice(0,10),s=x.dataset.start,e=x.dataset.end,k='',c='';
 if(e&&e<t){k='انتهى';c='past'}else if(s&&s>t){k='قريب';c='soon'}else if(s&&e){k='شغّال الحين';c='now'}else if(s){k='بدأ';c='now'}
 if(k){b.textContent=k;x.classList.add(c)}});
(function(){var l=$('.evl');if(!l)return;$$('.ev',l).map(function(x,n){return[x.classList.contains('now')?0:x.classList.contains('soon')?1:x.classList.contains('past')?3:2,n,x]}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1]}).forEach(function(a){l.appendChild(a[2])})})();

/* tour questions: one try, then the answer with its reason */
on(d,'click',function(e){var b=e.target.closest&&e.target.closest('.tqz button');if(!b)return;var q=b.closest('.tqz');if(q.classList.contains('done'))return;q.classList.add('done');$$('button',q).forEach(function(x,n){if(n==q.dataset.a)x.classList.add('yes');else if(x===b)x.classList.add('no')})});

/* counters: the final number is in the HTML, so no script means no loss */
if('IntersectionObserver' in window&&!RM)$$('[data-n]').forEach(function(x){var v=+x.dataset.n,dc=+x.dataset.d,end=x.textContent,o=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;o.disconnect();var t0=performance.now();
 (function f(t){var p=Math.min(1,Math.max(0,(t-t0)/1400));if(p>=1){x.textContent=end;return}x.textContent=(v*(1-Math.pow(1-p,3))).toLocaleString('en-US',{minimumFractionDigits:dc,maximumFractionDigits:dc});requestAnimationFrame(f)})(t0)},{threshold:.4});o.observe(x)});

/* routes */
var rt=$('.rts');
if(rt){var tb=$$('[role=tab]'),pl=$$('[role=tabpanel]',rt),ln=$$('.rt',rt),pp=$$('.rmap .pt',rt);
 var rs=function(k){tb.forEach(function(t,j){t.setAttribute('aria-selected',String(j===k));t.tabIndex=j===k?0:-1});pl.forEach(function(p,j){p.hidden=j!==k});ln.forEach(function(l,j){l.classList.toggle('on',j===k)});
  var ids=tb[k].dataset.ids.split(' ');pp.forEach(function(p){p.classList.toggle('dim',ids.indexOf(p.dataset.k)<0)});rt.classList.toggle('nomap',!ids[0])};
 tb.forEach(function(t,k){on(t,'click',function(){rs(k)});on(t,'keydown',function(e){var s={ArrowLeft:1,ArrowRight:-1}[e.key];if(s){var n=(k+s+tb.length)%tb.length;tb[n].focus();rs(n)}})});rs(0)}
})();

/* naif-counter: عدّاد زيارات GoatCounter، بدون كوكيز. يعمل على naifalduraywish.com وفروعه فقط */
(function(h){if(!/(^|\.)naifalduraywish\.com$/.test(h))return;window.goatcounter={path:function(p){return h+p.split('?')[0]}};var s=document.createElement('script');s.async=true;s.src='https://gc.zgo.at/count.js';s.setAttribute('data-goatcounter','https://naifalduraywish.goatcounter.com/count');document.head.appendChild(s)})(location.hostname);
