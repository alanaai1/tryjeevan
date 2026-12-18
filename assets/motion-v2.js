(function(){
var rm=matchMedia('(prefers-reduced-motion:reduce)').matches;
function seen(el,fn,th){if(!el)return;if(!('IntersectionObserver' in window)){fn();return}var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){io.disconnect();fn()}},{threshold:th||.45});io.observe(el)}
/* one day */
var P=document.getElementById('odP'),W=document.getElementById('odW'),S=P&&P.closest('.oneday'),busy=false;
var words=['Next year','When work calms down','When the kids are older','One day'];
function play(){if(busy||!P)return;busy=true;S.classList.remove('done');var i=0;(function step(){P.classList.remove('cut');W.textContent=words[i];P.classList.toggle('sm',words[i].length>9);setTimeout(function(){P.classList.add('cut');setTimeout(function(){i++;if(i<words.length)step();else{S.classList.add('done');busy=false}},i==words.length-1?500:750)},i?650:400)})()}
if(P){if(rm){P.classList.add('cut');S.classList.add('done')}else{seen(S,play,.5);P.addEventListener('click',play);P.addEventListener('keydown',function(e){if(e.key=='Enter'||e.key==' '){e.preventDefault();play()}})}}
/* keep watch */
var M=document.getElementById('hxMe'),D=document.getElementById('hxDays');
if(M&&D){var cells=[].slice.call(D.querySelectorAll('i')),WT=M.closest('.hx-watch'),F=document.getElementById('hxFig'),T=document.getElementById('hxTxt'),G=document.getElementById('hxTag');
var ideas={cold:{g:[18,19,20,21,22],img:'lapland',tag:'\u2193 flights just dropped',t:"You're free 12 to 16 Feb and Lapland just got cheaper. Northern lights by husky sled?"},
fear:{g:[12,13],img:'skydive',tag:'\u2600 clear skies forecast',t:"You're free the weekend of 9 May. Time to face it: your first jump, strapped to an instructor we trust?"},
food:{g:[25,26,27,28],img:'amalfi',tag:'\u2193 hotel rate just dropped',t:"You're free 19 to 22 March. Four days eating your way down the Amalfi coast?"},
quiet:{g:[4,5,6,7,8],img:'wadi',tag:'\u2193 flights just dropped',t:"You're free the first week of October. Wadi Rum: three nights, nobody for miles?"}};
var free=[5,6,12,13,26,27,33,34];
function paint(k,first){var d=ideas[k];WT.classList.add('swap');cells.forEach(function(c){c.className=''});free.forEach(function(n){cells[n].className='f'});
d.g.forEach(function(n,j){setTimeout(function(){cells[n].className='g'},(first?500:150)+j*110)});
setTimeout(function(){F.style.backgroundImage='url(/img/s/'+d.img+'.jpg)';T.textContent=d.t;G.textContent=d.tag;WT.classList.remove('swap')},(first?500:150)+d.g.length*110+150)}
M.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;[].forEach.call(M.querySelectorAll('button'),function(x){x.classList.toggle('on',x===b)});paint(b.dataset.k)});
cells.forEach(function(c){c.className=''});free.forEach(function(n){cells[n].className='f'});WT.classList.add('swap');seen(WT,function(){paint('cold',true)},.4)}
/* phone */
var ph=document.querySelector('.hx-seq');if(ph){var kids=[].slice.call(ph.querySelectorAll('.ph-body>*'));if(rm)kids.forEach(function(k){k.classList.add('show')});else seen(ph,function(){kids.forEach(function(k,i){setTimeout(function(){k.classList.add('show')},300+i*750)})},.35)}
})();