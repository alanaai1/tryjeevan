
const IMG={hero:'1561499534-6266affc5614',pool:'1703135387362-4b749023e1e1',family:'1568392862895-f949b6a93d60',room:'1785047365486-63780ac72627',
  maldives:'1743356174523-b04efcc66b46',kenya:'1547471080-7cc2caa01a7e',yacht:'1550558996-560f3515cafd',japan:'1586434722766-b46308f072ed',amalfi:'1631970283998-871d73a06140',lapland:'1792442454185-fbe1a58474b4',flight:'f1',stay:'s1',table:'t1',day:'d1',secret:'c1',stars:'x1',earth:'x2',walker:'x3',crowd:'y1',city:'y2',everest:'y3',pamplona:'y4',monks:'y5',kungfu:'y6',cowboys:'y7',face:'w1',sky:'v1'};
const KEY=Object.fromEntries(Object.entries(IMG).map(([k,v])=>[v,k]));
const U=id=>`/img/${KEY[id]}.jpg`;
document.querySelectorAll('[data-img]').forEach(i=>i.src=U(IMG[i.dataset.img],2000));

const gbp=n=>'$'+n.toLocaleString('en-US');
const esc=v=>v.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

const st={brief:null};
const $=id=>document.getElementById(id);

/* router */
const OWN=document.body.dataset.page||'home';const PAGES=[OWN,'start','received'];
const MOVED={"home": "/us/", "journeys": "/us/experiences/", "membership": "/us/membership/", "how": "/us/how-it-works/", "faq": "/us/faq/", "manifesto": "/us/manifesto/", "privacy": "/privacy/", "terms": "/terms/"};
const OVER=['membership','manifesto'];
let cur='home';
function navState(){$('nav').classList.toggle('solid',!OVER.includes(cur)||window.scrollY>60);}
function route(){
  let h=location.hash.replace('#','');if(h!==OWN&&MOVED[h]){location.replace(MOVED[h]);return;}if(h==='start' && !applyForm){location.replace(MOVED.home+'#start');return;}
  if(h==='received' && (!applyForm || !st.brief))h=OWN;
  if(!PAGES.includes(h))h=OWN;
  if(h!=='received')st.brief=null;
  cur=h;
  PAGES.forEach(p=>$('p-'+p)?.classList.toggle('on',p===h));
  $('mbar').classList.toggle('off',['start','received','privacy','terms','faq'].includes(h));
  if(applyForm)prepareReceipt(h==='received'?st.brief:null);
  window.scrollTo(0,0);navState();
}
window.addEventListener('hashchange',route);
document.querySelectorAll('form.go').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();choosePlan(freePlan);$('f-name').value=f.querySelector('input').value;location.hash='start';}));
window.addEventListener('scroll',navState,{passive:true});

/* about you */
document.querySelectorAll('.pick').forEach(b=>b.addEventListener('click',()=>{const o=b.dataset.opts.split('|');b.textContent=o[(o.indexOf(b.textContent)+1)%o.length];b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');}));
const PAY={"Member": "https://buy.stripe.com/8x28wRalG2Kj0mqfQT7bW01", "All in": ""};
// Keep the choice explicit. A cold link must never create a checkout.
const freePlan = 'A taste';
const applyForm = $('applyForm');
let formRevision = 0;
const prices = document.documentElement.lang==='en-US' ? ['$149','$1,490'] : ['£95','£950'];
const planNotes = {
  'A taste':'One free idea by email or in chat. No card required.',
  'Member':prices[0]+' a month. Three ideas within two days of joining and sharing your preferences. Travel costs extra.',
  'All in':prices[1]+' a month. Ask about a dedicated planner. Starts only by written agreement.'
};
function planAction(plan) {
  return plan === freePlan ? 'Request my free idea' : plan === 'Member' ? 'Continue to membership' : 'Ask about All in';
}
function choosePlan(plan) {
  if (!applyForm) return;
  formRevision++;
  st.brief = null;
  const choice = Object.hasOwn(planNotes,plan) ? plan : freePlan;
  $('f-plan').textContent = choice;
  $('planNote').textContent = planNotes[choice];
  $('formError').textContent = '';
  $('fallback').hidden = true;
  $('fallback').removeAttribute('href');
  const btn = applyForm.querySelector('button[type=submit]');
  if (!btn.disabled) btn.textContent = planAction(choice);
}
function prepareReceipt(data) {
  const paid = data && data.plan === 'Member' && !!PAY.Member;
  $('payBox').hidden = !paid;
  $('payBtn').removeAttribute('href');
  if (paid) {
    // A matching reference helps the desk locate the trip. It never proves payment.
    const checkout = new URL(PAY.Member);
    if (/^JV-[A-F0-9]{12}$/.test(data.ref)) checkout.searchParams.set('client_reference_id',data.ref);
    $('payBtn').href=checkout.href;
  }
  $('gotName').textContent = data ? 'Thank you, '+data.name+'.' : '';
  $('delivery').textContent = data ? 'Request saved · '+data.ref+'. ' +
    (data.plan===freePlan ? 'You asked for one free idea. No payment is needed.' :
     paid ? 'Your request is in. To start a membership, complete checkout below.' :
     'You asked about All in. We’ll agree the details in writing before anything starts.') : '';
  $('p-received').querySelector('.deliveryNote').textContent = !data ? '' :
    data.contact.includes('@') ? 'We’ll reply by email. You can add details in chat.' :
    'Check chat in this browser for your reply. You can add an email address in chat too.';
  if (data) {
    $('gotName').tabIndex = -1;
    $('gotName').focus({preventScroll:true});
  }
}
function mailLink(d){
  const body=[d.plan,d.name,d.contact,d.wish,d.time,d.who,d.feel].join('\n');
  return 'mailto:hello@tryjeevan.com?subject='+encodeURIComponent('Jeevan — '+d.plan)+'&body='+encodeURIComponent(body);
}
if(applyForm){
  $('f-contact').placeholder='email preferred';
  $('f-contact').autocomplete='email';
  $('f-contact').setAttribute('aria-label','Email or phone number');
  $('formNote').prepend('With a phone number, check this chat for your reply. Leave out passport, health and payment details. ');
  $('p-received').querySelector('.got .hand').textContent = 'We have your request';
  const chat = document.createElement('button');
  chat.type='button';
  chat.className='btn line light2';
  chat.textContent='Continue in chat';
  chat.addEventListener('click',()=>window.JeevanDesk.open());
  $('editBrief').before(chat,' ');
  choosePlan(freePlan);
  document.querySelectorAll('a[href="#start"]').forEach(a=>a.addEventListener('click',()=>{
    if(a.id!=='editBrief') choosePlan(a.dataset.plan || freePlan);
  }));
  applyForm.querySelectorAll('.pick').forEach(b=>b.addEventListener('click',()=>choosePlan($('f-plan').textContent)));
  applyForm.addEventListener('input',()=>choosePlan($('f-plan').textContent));
  applyForm.addEventListener('submit', async e=>{
    e.preventDefault();
    const btn=applyForm.querySelector('button[type=submit]');
    if(btn.disabled || $('f-hp').value)return;
    const d={name:$('f-name').value.trim(),feel:$('f-feel').textContent,time:$('f-time').textContent,who:$('f-who').textContent,wish:$('f-wish').value.trim(),contact:$('f-contact').value.trim(),plan:$('f-plan').textContent};
    const err = msg => {$('formError').textContent=msg;};
    if(!d.name)return err('Please add a first name.');
    if(!(/^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[^\s@<>,;:"\\]+$/.test(d.contact) || (/^\+?[\d\s().-]+$/.test(d.contact) && /^\d{9,15}$/.test(d.contact.replace(/\D/g,'')))))return err('Please check your email address or phone number.');
    if(!Object.hasOwn(planNotes,d.plan))return err('Please choose a plan.');
    const submitted = formRevision;
    const plan = d.plan + (document.documentElement.lang==='en-US' ? ' (US)' : '');
    st.brief=null;
    const controls=Array.from(applyForm.querySelectorAll('input,button'));
    controls.forEach(i=>i.disabled=true);
    btn.textContent='Saving…';
    err('');
    $('fallback').hidden=true;
    try{
      const receipt = await window.JeevanDesk.submit({...d,plan});
      if(!/^JV-[A-Z0-9-]{4,32}$/.test(receipt?.ref)) throw new Error('Missing reference');
      if(cur==='start' && location.hash==='#start' && submitted===formRevision){
        st.brief={...d,ref:receipt.ref};
        location.hash='received';
      } else if(submitted!==formRevision){
        err('Your earlier request was saved · '+receipt.ref+'. Your latest choices haven’t been sent.');
      }
    } catch {
      if(submitted===formRevision){
        $('fallback').href=mailLink({...d,plan});
        $('fallback').hidden=false;
        err('We couldn’t confirm receipt. Your answers are still here. Try again or email your request.');
      }
    } finally {
      controls.forEach(i=>i.disabled=false);
      btn.textContent=planAction($('f-plan').textContent);
    }
  });
}
const drawer=$('siteMenu');
if(drawer){
  drawer.addEventListener('keydown',e=>{
    if(e.key==='Escape'){drawer.open=false;drawer.querySelector('summary').focus();}
  });
  document.addEventListener('click',e=>{if(!drawer.contains(e.target)||e.target.closest('a'))drawer.open=false;});
}


/* ---------- sound (all synthesised, no files) ---------- */
const A={ctx:null,out:null,on:false,noise:null};
function ac(){if(!A.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;A.ctx=new C();A.out=A.ctx.createGain();A.out.gain.value=.9;A.out.connect(A.ctx.destination);const b=A.ctx.createBuffer(1,A.ctx.sampleRate*2,A.ctx.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.noise=b;}if(A.ctx.state==='suspended')A.ctx.resume();return A.ctx;}
function setSound(on){A.on=on;if(on){if(!ac())A.on=false;}else if(A.ctx)A.ctx.suspend();const b=$('sndBtn');b.setAttribute('aria-pressed',A.on);b.textContent=A.on?'Sound on':'Sound off';}
function env(g,t,a,peak,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);}
function tone(type,f,t,a,peak,d,f2){const c=A.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+a+d);env(g,t,a,peak,d);o.connect(g).connect(A.out);o.start(t);o.stop(t+a+d+.05);}
function hiss(t,d,peak,type,f,q,f2){const c=A.ctx,n=c.createBufferSource(),fl=c.createBiquadFilter(),g=c.createGain();n.buffer=A.noise;n.loop=true;fl.type=type;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q||1;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+d*.35);g.gain.exponentialRampToValueAtTime(.0001,t+d);n.connect(fl).connect(g).connect(A.out);n.start(t);n.stop(t+d+.05);}
const S={
  beat(v=1){if(!A.on)return;const t=A.ctx.currentTime;tone('sine',62,t,.01,.9*v,.26,34);tone('sine',54,t+.24,.01,.6*v,.24,30);},
  cut(){if(!A.on)return;hiss(A.ctx.currentTime,.5,.12,'bandpass',300,1.2,2600);},
  tick(){if(!A.on)return;hiss(A.ctx.currentTime,.06,.08,'highpass',4200,1);},
  hit(){if(!A.on)return;const t=A.ctx.currentTime;tone('sine',70,t,.01,1,1.6,26);hiss(t,1.4,.2,'lowpass',900,.7,120);[110,165,220,331].forEach((f,i)=>tone('sine',f,t,.02,.12/(i+1),2.6));},
  everest(){if(!A.on)return;const t=A.ctx.currentTime;hiss(t,2.2,.22,'bandpass',420,2.5,900);hiss(t+.5,1.9,.12,'bandpass',900,3,500);},
  pamplona(){if(!A.on)return;const t=A.ctx.currentTime;hiss(t,1.9,.16,'lowpass',240,.8);for(let i=0;i<9;i++)tone('sine',70,t+i*(.2-i*.012),.008,.55,.12,38);},
  monks(){if(!A.on)return;const t=A.ctx.currentTime;[[1,.3],[2.76,.14],[5.4,.07],[8.93,.03]].forEach(([m,g])=>tone('sine',196*m,t,.006,g,3.2/m+.6));},
  kungfu(){if(!A.on)return;const t=A.ctx.currentTime;[0,.16].forEach(o=>tone('square',880,t+o,.002,.08,.05));[98,147,196.5,262].forEach((f,i)=>tone('sine',f,t+.34,.01,.2/(i+1),2.4));hiss(t+.34,.5,.1,'bandpass',1800,.6);},
  cowboys(){if(!A.on)return;const t=A.ctx.currentTime;[164.8,196,246.9,329.6].forEach((f,i)=>{tone('triangle',f,t+i*.16,.004,.24,.9);tone('sawtooth',f,t+i*.16,.004,.04,.35);});}
};
let drone=null;
function droneOn(){if(!A.on||drone)return;const c=A.ctx,g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=160;g.gain.value=.0001;const os=[55,55.6,82.4].map(fr=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=fr;o.connect(f);o.start();return o;});f.connect(g).connect(A.out);g.gain.exponentialRampToValueAtTime(.16,c.currentTime+6);f.frequency.exponentialRampToValueAtTime(520,c.currentTime+40);drone={g,os};}
function droneOff(){if(!drone)return;const d=drone;drone=null;try{d.g.gain.cancelScheduledValues(A.ctx.currentTime);d.g.gain.setTargetAtTime(.0001,A.ctx.currentTime,.4);setTimeout(()=>d.os.forEach(o=>o.stop()),2500);}catch(e){}}
$('sndBtn').addEventListener('click',()=>{setSound(!A.on);S.tick();});

/* ---------- cursor ring ---------- */
(function(){const r=$('ring');if(!r||matchMedia('(hover:none),(pointer:coarse)').matches)return;let x=0,y=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;r.classList.add('show');r.classList.toggle('big',!!e.target.closest('a,button,.pick,.mini,.chip,input'));},{passive:true});
  document.addEventListener('pointerleave',()=>r.classList.remove('show'));
  (function f(){const g=window.__pull;r.classList.toggle('pull',!!g);x+=((g?g.x:tx)-x)*.22;y+=((g?g.y:ty)-y)*.22;r.style.translate=x+'px '+y+'px';requestAnimationFrame(f);})();})();

/* ---------- the globe ---------- */
(function(){
  if(!$('globe'))return;const D=Math.PI/180,W=$('world');
  const MASK=atob('////////////////////////////////////////gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAACAAAD2AAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAGvwf+/+AAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAFy8B////+AAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAD4H////8AAADIAAAAAAAAAAAAAAAABgAAAAAAAAAMAD////8AAAAAAAAAAAAAcAAAAAAABgAAAAAAEABAAAD///+AAAAAAAAAAAB//4AAcoAABgAAAAAPgAGAAAB///8AAAAAAAAwAA///4DAHAAABgAAAAAc/QwbMAB///oAAAAAAABgH//////wf+AABgAPwAAAD4EP/AAP/+IAAAADwAAAP//////////ABgB////+HwTCDwAP//gAAAB/+AAn3//////////9/8B////////3E+A//wAAAAD//5///////////////vn////x///4B9Af8AEwAAP/+P///////////////gD////////2F8AP4AHwAAfz/v///////////////gD////////AAeAHwAAAAB/P/////////////////gD///////8AHAADgAAAAH+P//////////////z/hgB/4H////4APwAAAAAAAH/P//////////////hgBgAHAB////8AP7AAAAAAADfH////////////8AHABgAEAAf////gH/gAAAAAOAuP////////////wAPABgAQAAP////8H/wAAAAAGBwP////////////gAeABgAAAAD/////f/8AAAAAzB//////////////oAcABgAAAAB///////+AAAAB3n//////////////+AIABgAAAAB///////6AAAAAH///////////////6AAABgAAAAA//////4HAAAAAA///////////////6AAABgAAAAAP///H/+HgAAAAH///////////////yAAABgAAAAAP//////QAAAAAB///////////////gAAABgAAAAAP///2f/AAAAAAB/z/yf3/////////CAAABgAAAAAP///3/gAAAAAA9wZ/gHz////////+HAAABgAAAAAP/////gAAAAAA/wMfnHx////////wAAAABgAAAAAP////+AAAAAAA/ACZ//5////////gEAAABgAAAAAP////8AAAAAAA/AAM//4///////5gEAAABgAAAAAH////8AAAAAAA+AkA//9///////5wIAAABgAAAAAD////8AAAAAAAA/gAA/////////ww4AAABgAAAAAB////wAAAAAAAP/gAA/////////4HgAAABgAAAAAA////gAAAAAAA//4IB/////////4IAAAABgAAAAAAX///AAAAAAAA//+fN/////////4AAAAABgAAAAAAH//hAAAAAAAB//////3///////4AAAAABgAAAAAAL/wBgAAAAAAD//////z///////4AAAAABgAAAAAAF/wAgAAAAAAH////8/4P//////wAAAAABgAAAAAAC/gAAAAAAAAP////+f8AP/////gAAAAABgAAAAAAAfgAAAAAAAAf////+P/4H/////AAAAAABgAAAAAAAPgDYAAAAAAf/////P/4D////4AAAAAABgAAAAAAAPwwMAAAAAAf/////v/4B/8f+AAAAAAABgAAAAAAAH5wAwAAAAAf/////n/wA/wP8gAAAAAABgAAAAAAAB/wAAAAAAAf/////z/gA/gH+AIAAAAABgAAAAAAAAbwAAAAAAAf/////z+AAfAH/AIAAAAABgAAAAAAAAB+AAAAAAAf/////7wAAeAB/AIAAAAABgAAAAAAAAAOAAAAAAAf/////9AAAOAB/AAAAAAABgAAAAAAAAAGAwAAAAAf/////+AAAOABPACAAAAABgAAAAAAAAACD/wAAAAH//////8AAMAAGAEAAAAABgAAAAAAAAABv/4AAAAH//////4AABABAAHAAAAABgAAAAAAAAAAH/8AAAAD//////4AABAAgADAAAAABgAAAAAAAAAAH//gAAAA/H////wAAAAAwDAAAAAABgAAAAAAAAAAH//wAAAAAA////gAAAADYHAAAAAABgAAAAAAAAAAP//8AAAAAA////AAAAAB4fAAAAAABgAAAAAAAAAAf//8AAAAAA///+AAAAAA4/AAAAAABgAAAAAAAAAAf//+AAAAAA//78AAAAAA4/AGAAAABgAAAAAAAAAAf///gAAAAA///4AAAAAAceYC4AAABgAAAAAAAAAAf///+AAAAAf//wAAAAAAMCID/AAABgAAAAAAAAAA/////AAAAAP//wAAAAAAEAQAfgAABgAAAAAAAAAAf////gAAAAP//wAAAAAADQAAPwAABgAAAAAAAAAAP////gAAAAH//wAAAAAAAIAAfQAABgAAAAAAAAAAP////AAAAAH//wAAAAAAAACAAIAABgAAAAAAAAAAH///+AAAAAH//4AAAAAAAAAAAAAABgAAAAAAAAAAH///8AAAAAH//4IAAAAAAAAPCAAABgAAAAAAAAAAD///8AAAAAP//4YAAAAAAAB/DAAABgAAAAAAAAAAB///8AAAAAP//44AAAAAAAD/jAAABgAAAAAAAAAAAf//8AAAAAP//h4AAAAAAAH//gAABgAAAAAAAAAAAP//8AAAAAP//B4AAAAAAAH//gAABgAAAAAAAAAAAP//4AAAAAH/+BwAAAAAAA///4AABgAAAAAAAAAAAP//4AAAAAH/+BwAAAAAAD///4AABgAAAAAAAAAAAf//AAAAAAD//BgAAAAAAH///8AABgAAAAAAAAAAAf/8AAAAAAD/8BgAAAAAAH///+AABgAAAAAAAAAAAf/8AAAAAAD/8AAAAAAAAH///+AABgAAAAAAAAAAAf/8AAAAAAB/4AAAAAAAAD////AABgAAAAAAAAAAAf/4AAAAAAB/4AAAAAAAAD////AABgAAAAAAAAAAAf/wAAAAAAA/wAAAAAAAAB///+AABgAAAAAAAAAAAf/gAAAAAAA/gAAAAAAAAB+B/+AABgAAAAAAAAAAA//AAAAAAAAQAAAAAAAAABgAf8AABgAAAAAAAAAAA/+AAAAAAAAAAAAAAAAAAAAAP8AABgAAAAAAAAAAB/8AAAAAAAAAAAAAAAAAAAAAH4AAJgAAAAAAAAAAB/4AAAAAAAAAAAAAAAAAAAAAAAAANgAAAAAAAAAAB/gAAAAAAAAAAAAAAAAAAAAAAAAAJgAAAAAAAAAAB+AAAAAAAAAAAAAAAAAAAAAAAwAAhgAAAAAAAAAAA+AAAAAAAAAAAAAAAAAAAAAAAAABBgAAAAAAAAAAB8AAAAAAAAAAAAAAAAAAAAAAAAAGBgAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAGBgAAAAAAAAAAB8AAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAD4AAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAADwAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAB4AAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAA8AAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAAAAAAAAAAAAAAAAAAAAAACIAAAQAAABgAAAAAAAAAAADwAAAAAAAAAAAH8AAf/////8oAABgAAAAAAAAAAAHwAAAAAAAAACH///D////////gABgAAAAAAAAAAA/wAAAAAL//+///////////////4BgAAAAAAADwAA/wAAAAP////++//3//////////+BgAAAAAgAD/4//gAAAB/////////3//////////4BgAAB/////////gAAAf////////////////////ABgAAf//////////AAB/////////////////////gB4AH////////////A////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////'),MW=240,MH=120;
  const land=(lat,lon)=>{let x=Math.floor((lon+180)/360*MW)%MW;if(x<1)x=1;const y=Math.min(MH-1,Math.floor((90-lat)/180*MH));if(y<2)return 0;const i=y*MW+x;return (MASK.charCodeAt(i>>3)>>(7-(i&7)))&1;};
  const vec=(lat,lon)=>{const c=Math.cos(lat*D);return [c*Math.sin(lon*D),Math.sin(lat*D),c*Math.cos(lon*D)];};
  const P=[];for(let lat=-86;lat<=86;lat+=1.5){const n=Math.max(1,Math.round(360/1.5*Math.cos(lat*D)));for(let k=0;k<n;k++){const lon=-180+360*k/n;if(land(lat,lon))P.push(vec(lat,lon));}}
  const CATS={edge:'Edge',wild:'Wild',still:'Still',craft:'Craft',feast:'Feast'};
  const initialTrip = document.querySelector('.jv-plan')?.href;
  const globePlan = p => {
    const dest = new URL(initialTrip);
    dest.searchParams.set('idea',p.n+' · '+p.pl);
    return dest.href;
  };
  const selectedTrip = p => {
    const href=p?globePlan(p):initialTrip;
    for(const a of document.querySelectorAll('a.jv-plan,#mbar a'))a.href=href;
  };
  const RAW=`edge|Run with the bulls|Pamplona, Spain|42.82|-1.64|pamplona|You hear them before you see them.
edge|Walk to Everest Base Camp|Khumbu, Nepal|27.99|86.93|everest|Thin air. Huge grin.
edge|Meet the biggest wave on earth|Nazaré, Portugal|39.6|-9.07|face|It is taller than your house.
edge|Jump out of a plane|Lauterbrunnen, Switzerland|46.59|7.91|skydive|The door opens at 4,000 metres.
edge|Summit Kilimanjaro|Kilimanjaro, Tanzania|-3.07|37.35|kili|Summit day starts at midnight.
wild|Work a cattle ranch|Texas, USA|31.5|-99.3|cowboys|Twelve hours in the saddle.
wild|Live with eagle hunters|Bayan-Ölgii, Mongolia|48.97|89.97|sky|The eagle lands on your arm.
wild|Dance with the Maasai|Maasai Mara, Kenya|-1.5|35.1|maasai|They jump higher than you thought possible.
wild|Sleep under the northern lights|Lapland, Finland|66.5|25.7|lapland|The sky turns green. Nobody speaks.
wild|Swim into a hidden cove|Nusa Penida, Indonesia|-8.73|115.54|secret|No road goes there.
wild|Island hop by outrigger|Palawan, Philippines|11.2|119.4|day|Three islands before lunch.
wild|Anchor in a glowing bay|Sardinia, Italy|40.9|9.5|room|The water looks lit from below.
still|Ten days of silence|Chiang Mai, Thailand|18.8|98.98|monks|Day three is the hard one.
still|Sleep in the desert|Wadi Rum, Jordan|29.57|35.42|wadi|More stars than you knew existed.
still|Do nothing, properly|Santorini, Greece|36.4|25.43|pool|Nothing to do. Finally.
still|Live over the water|Maldives|3.2|73.22|maldives|Breakfast arrives by boat.
still|Wake up to the sea|Zanzibar, Tanzania|-6.16|39.2|stay|Open the curtains. It is all yours.
craft|Train at a kung fu school|Dengfeng, China|34.5|112.9|kungfu|5am. A cold courtyard.
craft|Learn to sail an ocean|Canary Islands, Spain|28.1|-15.4|hero|By Friday, you are the skipper.
craft|Wear a kimono in Kyoto|Kyoto, Japan|35.01|135.77|japan|Dressed by a master.
feast|Dinner where the land ends|Cape Town, South Africa|-33.92|18.42|table|It outlasts the sunset.
feast|A long lunch above the sea|Positano, Italy|40.63|14.48|amalfi|Lunch runs until dinner.
feast|Sail the islands with friends|Hvar, Croatia|43.17|16.44|yacht|Jump off the bow. Repeat.
feast|Get lost in Tokyo|Tokyo, Japan|35.7|139.8|crowd|Ten million people. One perfect ramen.
feast|Show them the sea|Algarve, Portugal|37.1|-8.67|family|Their first wave. Your best day.
wild|Paddle the Amazon|Manaus, Brazil|-3.1|-60.0|amazon|The jungle is louder at night.
wild|Ride with gauchos|Rio Grande do Sul, Brazil|-29.8|-55.8|gaucho|Ride all day. Eat by the fire.
edge|Walk the Inca Trail|Machu Picchu, Peru|-13.16|-72.55|machu|Four days on foot. Then this.
edge|Float over Cappadocia|Göreme, Turkey|38.64|34.83|capp|Up before the sun. A hundred balloons.
edge|Raft the Grand Canyon|Arizona, USA|36.1|-112.1|canyon|Hold on. Then laugh about it.
wild|Paddle a glacier lake|Banff, Canada|51.33|-116.18|banff|Yes, the water really is that colour.
wild|Walk on the sky|Salar de Uyuni, Bolivia|-20.13|-67.49|uyuni|The ground becomes a mirror.
wild|Swim the Great Barrier Reef|Queensland, Australia|-16.9|146.0|reef|A whole city, underwater.
wild|Watch Uluru turn red|Northern Territory, Australia|-25.34|131.04|uluru|The rock glows. You go quiet.`;
  const PINS=RAW.split('\n').map((l,i)=>{const a=l.split('|');return {i,c:a[0],n:a[1],pl:a[2],lat:+a[3],lon:+a[4],k:a[5]||null,s:a[6]||'',v:vec(+a[3],+a[4])};});
  setTimeout(()=>PINS.forEach((p,i)=>setTimeout(()=>{new Image().src='/img/s/'+p.k+'.jpg';},i*90)),2600);
  const NC=new Set(PINS.map(p=>p.pl.split(', ').pop())).size;
  $('wCount').textContent=PINS.length+' ideas · '+NC+' countries';
  function globe2d(cv){const g=cv.getContext('2d');
  const GR=[];for(let lat=-60;lat<=60;lat+=30){const l=[];for(let lon=-180;lon<=180;lon+=6)l.push(vec(lat,lon));GR.push(l);}for(let lon=-180;lon<180;lon+=30){const l=[];for(let lat=-84;lat<=84;lat+=6)l.push(vec(lat,lon));GR.push(l);}
  const DUST=[];for(let i=0;i<90;i++){const u=Math.random()*2-1,th=Math.random()*6.283,r=Math.sqrt(1-u*u),d=1.1+Math.random()*.55;DUST.push([r*Math.cos(th)*d,u*d,r*Math.sin(th)*d,.5+Math.random()]);}
  const slerp=(a,b,t)=>{const d=Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])),o=Math.acos(d),so=Math.sin(o)||1,k1=Math.sin((1-t)*o)/so,k2=Math.sin(t*o)/so,l=1+.2*Math.sin(Math.PI*t);return [(a[0]*k1+b[0]*k2)*l,(a[1]*k1+b[1]*k2)*l,(a[2]*k1+b[2]*k2)*l];};
  const cs=getComputedStyle(document.documentElement),INK=cs.getPropertyValue('--ink').trim()||'#1d2623',PAPER=cs.getPropertyValue('--paper').trim()||'#f4efe7';
  let w=0,h=0,dpr=1,R0=0,R=0,cx=0,cy=0,ry=-.9,rx=.32,brx=.32,vy=0,ox=0,oy=0,mx=0,my=0,px=-9999,py=-9999,drag=false,moved=0,lx=0,ly=0,hov=null,sel=null,tRy=null,tRx=null,T=0,vis=true,cat='all',fly=null,lastRead='';
  const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const lit=p=>cat==='all'||p.c===cat;
  function size(){const r=W.getBoundingClientRect();w=r.width;h=r.height;dpr=Math.min(2,devicePixelRatio||1);cv.width=w*dpr;cv.height=h*dpr;const m=w<820;R0=m?Math.min(w*.46,h*.27):Math.min(w*.3,h*.4);cx=w/2;cy=m?h*.36:h*.47;}
  function proj(v,cy_,sy_,cx_,sx_){const x=v[0]*cy_+v[2]*sy_,z=-v[0]*sy_+v[2]*cy_,y=v[1]*cx_-z*sx_,z2=v[1]*sx_+z*cx_;return [cx+R*x,cy-R*y,z2];}
  function newFly(){const f=PINS.filter(p=>lit(p)&&p.z>.1);if(f.length<2){fly=null;return;}const a=f[Math.floor(Math.random()*f.length)];let b=a,n=0;while(b===a&&n++<9)b=f[Math.floor(Math.random()*f.length)];fly={a:a.v,b:b.v,t:0};}
  function frame(){
    requestAnimationFrame(frame);if(!vis||cur!=='home'||!w)return;T++;
    if(!drag){if(tRy!==null){let d=tRy-ry;d=Math.atan2(Math.sin(d),Math.cos(d));ry+=d*.07;brx+=(tRx-brx)*.07;if(Math.abs(d)<.002){tRy=null;}}else{ry+=vy;vy*=.95;if(!still&&!sel&&!hov)ry+=.0014;}}
    ox+=(mx*.4-ox)*.05;oy+=(my*.24-oy)*.05;rx=brx+oy;
    const sc=Math.min(1,Math.max(0,scrollY/h));R=R0*(1+sc*.45);
    const a=ry+ox,cy_=Math.cos(a),sy_=Math.sin(a),cx_=Math.cos(rx),sx_=Math.sin(rx);
    g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);g.globalAlpha=1;
    // dust behind and in front, slower spin for depth
    const a2=a*.55+T*.0006,c2=Math.cos(a2),s2=Math.sin(a2);g.fillStyle=INK;
    for(const d of DUST){const q=proj(d,c2,s2,cx_,sx_);g.globalAlpha=(q[2]<0?.1:.3)*(1-sc);g.beginPath();g.arc(q[0]+ox*-30*d[3],q[1]+oy*-30*d[3],d[3]*(q[2]<0?.8:1.3),0,7);g.fill();}
    // halo + shadow
    const hl=g.createRadialGradient(cx,cy,R*.96,cx,cy,R*1.28);hl.addColorStop(0,'rgba(20,28,25,.1)');hl.addColorStop(1,'rgba(20,28,25,0)');g.globalAlpha=1;g.fillStyle=hl;g.beginPath();g.arc(cx,cy,R*1.28,0,7);g.fill();
    g.globalAlpha=.9;g.fillStyle=PAPER;g.beginPath();g.arc(cx,cy,R,0,7);g.fill();
    g.globalAlpha=.25;g.strokeStyle=INK;g.lineWidth=1;g.stroke();
    g.globalAlpha=.09;g.lineWidth=.8;GR.forEach(l=>{g.beginPath();let pen=false;for(const v of l){const q=proj(v,cy_,sy_,cx_,sx_);if(q[2]<0){pen=false;continue;}if(pen)g.lineTo(q[0],q[1]);else{g.moveTo(q[0],q[1]);pen=true;}}g.stroke();});
    g.fillStyle=INK;const k=R/330,rr=130,rr2=rr*rr;
    for(let i=0;i<P.length;i++){const q=proj(P[i],cy_,sy_,cx_,sx_);let x=q[0],y=q[1],z=q[2],s;
      if(z<0){g.globalAlpha=.07;s=.8*k;}else{g.globalAlpha=.22+z*.6;s=(.8+z*1.1)*k;const dx=x-px,dy=y-py,d2=dx*dx+dy*dy;if(d2<rr2){const d=Math.sqrt(d2)||1,f=1-d/rr;x+=dx/d*f*f*26;y+=dy/d*f*f*26;s*=1+f*2.1;}}
      g.beginPath();g.arc(x,y,s,0,7);g.fill();}
    // a journey drawing itself between two lights
    if(!fly||fly.t>1.5)newFly();
    if(fly){fly.t+=.011;const t1=Math.min(1,fly.t),t0=Math.max(0,fly.t-.45);g.strokeStyle=INK;g.lineWidth=1.2;g.globalAlpha=.75;g.beginPath();let pen=false,last=null;for(let i=0;i<=30;i++){const t=t0+(t1-t0)*i/30;const q=proj(slerp(fly.a,fly.b,t),cy_,sy_,cx_,sx_);if(q[2]<-.05){pen=false;continue;}if(pen)g.lineTo(q[0],q[1]);else{g.moveTo(q[0],q[1]);pen=true;}last=q;}g.stroke();if(last&&fly.t<1){g.globalAlpha=1;g.fillStyle=INK;g.beginPath();g.arc(last[0],last[1],2.6,0,7);g.fill();}}
    // the lights
    for(const p of PINS){const q=proj(p.v,cy_,sy_,cx_,sx_);p.x=q[0];p.y=q[1];p.z=q[2];if(q[2]<.03)continue;const on=sel===p||hov===p,L=lit(p),e=Math.min(1,q[2]*3);
      if(!L){g.globalAlpha=.18*e;g.fillStyle=INK;g.beginPath();g.arc(q[0],q[1],1.6,0,7);g.fill();continue;}
      const ph=((T+p.i*41)%330)/110;if(ph<1||on){const f=on?((T%70)/70):ph;g.globalAlpha=(1-f)*.55*e;g.strokeStyle=INK;g.lineWidth=1.1;g.beginPath();g.arc(q[0],q[1],5+f*(on?26:16),0,7);g.stroke();}
      g.globalAlpha=e;g.fillStyle=PAPER;g.beginPath();g.arc(q[0],q[1],on?10:5.6,0,7);g.fill();g.fillStyle=INK;g.beginPath();g.arc(q[0],q[1],on?7:3.4,0,7);g.fill();}
    g.globalAlpha=1;
    const tip=$('pinTip');if(hov){tip.style.left=Math.min(w-230,hov.x+18)+'px';tip.style.top=Math.max(84,hov.y-190)+'px';}
    // live readout of where the cursor is on the earth
    let txt='';const X_=(px-cx)/R,Y_=-(py-cy)/R,r2=X_*X_+Y_*Y_;
    if(hov)txt=hov.pl.toUpperCase();else if(r2<1){const Z_=Math.sqrt(1-r2),v1=Y_*cx_+Z_*sx_,z1=-Y_*sx_+Z_*cx_,v0=X_*cy_-z1*sy_,v2=X_*sy_+z1*cy_,la=Math.asin(Math.max(-1,Math.min(1,v1)))/D,lo=Math.atan2(v0,v2)/D;txt=Math.abs(la).toFixed(2)+'°'+(la<0?'S':'N')+'  '+Math.abs(lo).toFixed(2).padStart(6,'0')+'°'+(lo<0?'W':'E');}
    if(txt!==lastRead){lastRead=txt;$('wRead').textContent=txt||' ';}
  }
  function pick(e){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=22*22;for(const p of PINS){if(p.z<.05||!lit(p))continue;const d=(p.x-x)**2+(p.y-y)**2;if(d<bd){bd=d;best=p;}}return best;}
  const SCALE=[220,261.63,293.66,329.63,392,440,523.25,587.33];
  function blip(p){if(!A.on||!A.ctx)return;if(p.k&&S[p.k]){S[p.k]();return;}try{tone('sine',SCALE[p.i%SCALE.length]*(p.lat>30?2:1),A.ctx.currentTime,.004,.07,.5);}catch(e){}}
  function setHov(p){if(p===hov)return;hov=p;cv.classList.toggle('pin',!!p);const tip=$('pinTip');tip.classList.toggle('on',!!p);if(p){tip.firstElementChild.textContent=p.n;tip.lastElementChild.textContent=p.pl;$('tipImg').src='/img/s/'+p.k+'.jpg';blip(p);}}
  function select(p){sel=p;selectedTrip(p);tRy=-p.lon*D-ox;tRx=Math.max(-.75,Math.min(.75,p.lat*D*.8));vy=0;
    const im=$('pinImg');im.style.opacity=0;im.onload=()=>{im.style.opacity=1;};im.src='/img/s/'+p.k+'.jpg';im.alt=p.n;im.hidden=false;if(im.complete&&im.naturalWidth)im.style.opacity=1;
    $('pinPlace').textContent=p.pl;$('pinLine').textContent=p.n;$('pinSub').textContent=p.s;$('pinSub').hidden=!p.s;
    $('pinCard').classList.add('on');blip(p);}
  function clear(){sel=null;selectedTrip(null);$('pinCard').classList.remove('on');}
  $('wcats').innerHTML=['all'].concat(Object.keys(CATS)).map(c=>`<button data-c="${c}"${c==='all'?' class="on"':''}>${c==='all'?'All':CATS[c]}<i>${c==='all'?PINS.length:PINS.filter(p=>p.c===c).length}</i></button>`).join('');
  $('wcats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;cat=b.dataset.c;document.querySelectorAll('#wcats button').forEach(x=>x.classList.toggle('on',x===b));if(sel&&!lit(sel))clear();fly=null;if(A.on)S.tick();});
  $('wLucky').addEventListener('click',()=>{const f=PINS.filter(p=>lit(p)&&p!==sel);select(f[Math.floor(Math.random()*f.length)]);});
  $('pinClose').addEventListener('click',clear);
  $('pinGo').addEventListener('click',()=>{if(sel)location.assign(globePlan(sel));});
  W.addEventListener('pointermove',e=>{const r=W.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;if(e.pointerType==='mouse'){mx=px/w*2-1;my=py/h*2-1;}
    if(drag){const dx=e.clientX-lx,dy=e.clientY-ly;moved+=Math.abs(dx)+Math.abs(dy);ry+=dx*.006;vy=dx*.006;brx=Math.max(-.9,Math.min(.9,brx+dy*.004));lx=e.clientX;ly=e.clientY;tRy=null;}else setHov(e.target===cv?pick(e):null);},{passive:true});
  W.addEventListener('pointerleave',()=>{px=py=-9999;mx=my=0;setHov(null);});
  cv.addEventListener('pointerdown',e=>{drag=true;moved=0;lx=e.clientX;ly=e.clientY;cv.classList.add('drag');try{cv.setPointerCapture(e.pointerId);}catch(_){}} );
  const up=e=>{if(!drag)return;drag=false;cv.classList.remove('drag');if(moved<7){const p=pick(e);if(p)select(p);else if(sel)clear();}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=false;cv.classList.remove('drag');});
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;}).observe(W);
  addEventListener('resize',size);addEventListener('hashchange',()=>setTimeout(size,50));size();setTimeout(size,300);frame();
  }
  /* ---------- the globe, true 3D (three.js). Falls back to globe2d ---------- */
  function globe3d(cv){
    const T3=window.THREE,V=(x,y,z)=>new T3.Vector3(x,y,z),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const rn=new T3.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
    rn.setClearColor(0,0);rn.outputEncoding=T3.sRGBEncoding;
    const cs=getComputedStyle(document.documentElement),INK=cs.getPropertyValue('--ink').trim()||'#1d2623',PAPER=cs.getPropertyValue('--paper').trim()||'#f4efe7';
    const col=c=>new T3.Color(c).convertSRGBToLinear();
    const COL={edge:'#ff5a1f',wild:'#17a34a',still:'#2f6bff',craft:'#ee9500',feast:'#ff2e8a'},CK=Object.keys(COL),WARM=col('#ff8a3d'),INKC=col(INK),ON=[.85,.85,.85,.85,.85];
    const scene=new T3.Scene(),cam=new T3.PerspectiveCamera(36,1,.1,80),G=new T3.Group(),ORB=new T3.Group();scene.add(G,ORB);
    scene.add(new T3.HemisphereLight(0xffffff,0xcfd6d2,.82));scene.fog=new T3.Fog(col(PAPER),1,10);let gratM,dustM;
    const sun=new T3.DirectionalLight(0xffffff,.5);sun.position.set(-2.6,2.4,3);scene.add(sun);
    const disc=(stops,rgb)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),gr=x.createRadialGradient(128,128,0,128,128,128);stops.forEach(s=>gr.addColorStop(s[0],'rgba('+(rgb||'20,28,25')+','+s[1]+')'));x.fillStyle=gr;x.fillRect(0,0,256,256);const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return t;};
    // the ball
    G.add(new T3.Mesh(new T3.SphereGeometry(1,96,64),new T3.MeshStandardMaterial({color:col('#c9e4e6'),roughness:.9,metalness:0})));
    // land as raised studs; mountains stand taller
    const MT=[[32,86,10,.075],[40,75,6,.045],[48,90,5,.03],[-10,-76,6,.05],[-30,-69,7,.055],[42,-110,9,.04],[62,-148,5,.04],[46,9,4,.04],[38,47,6,.035],[-2,36,6,.035],[9,39,5,.035],[72,-40,10,.035],[32,-5,4,.03],[64,13,5,.025],[-5,141,4,.04],[20,-100,5,.03]].map(m=>({v:vec(m[0],m[1]),s:m[2],a:m[3]}));
    const ht=v=>{let s=.011+.008*(.5+.5*Math.sin(v[0]*23)*Math.cos(v[1]*19+v[2]*17));for(const m of MT){const d=Math.acos(Math.max(-1,Math.min(1,v[0]*m.v[0]+v[1]*m.v[1]+v[2]*m.v[2])))/D;s+=m.a*Math.exp(-d*d/(2*m.s*m.s));}return s;};
    const hex=new T3.CylinderGeometry(.0098,.0098,1,6,1);hex.translate(0,.5,0);
    const lm=new T3.MeshStandardMaterial({color:0xffffff,roughness:.75,metalness:0});
    const U3={uHit:{value:V(9,9,9)},uGrow:{value:still?1:0},uLift:{value:0},uPow:{value:1},uCols:{value:CK.map(k=>col(COL[k]))},uOn:{value:ON},uSoft:{value:col(PAPER).lerp(col(INK),.5)},uT:{value:0},uRip:{value:V(9,9,9)},uRipT:{value:9}};
    lm.onBeforeCompile=s=>{Object.assign(s.uniforms,U3);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uHit;uniform float uGrow;uniform float uLift;uniform float uPow;attribute float aCat;attribute float aStr;attribute vec3 aBio;varying vec3 vBio;uniform vec3 uRip;uniform float uRipT;uniform vec3 uCols[5];uniform float uOn[5];varying vec3 vTop;varying float vGl;varying float vH;').replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
vec3 io=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;float ih=length(instanceMatrix[1].xyz);
float gr=clamp(uGrow*2.4-(io.y*.5+.5)*1.4,0.,1.);gr=gr*gr*(3.-2.*gr);
float nr=smoothstep(.3,0.,distance(io,uHit));
int ci=int(aCat+.5);float on=aStr*uOn[ci];vTop=uCols[ci];vGl=on;vBio=aBio;
float rp=exp(-pow((distance(io,uRip)-uRipT*.9)/.06,2.))*max(0.,1.-uRipT/1.5);
transformed.y*=gr*(pow(ih/.015,uPow-1.)*(1.+.9*on)+uLift*.11*nr*nr/ih+rp*.04/ih);transformed.xz*=1.+.42*uLift*nr*nr;vH=position.y;`);
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vH;varying vec3 vTop;varying float vGl;varying vec3 vBio;uniform vec3 uSoft;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(vBio*.55,mix(vBio,vTop,vGl*.28),smoothstep(0.,.85,vH));').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vTop*vGl*.16*smoothstep(.15,1.,vH);');};
    const land3=new T3.InstancedMesh(hex,lm,P.length),m4=new T3.Matrix4(),q=new T3.Quaternion(),UP=V(0,1,0),sv=V(1,1,1);
    P.forEach((v,i)=>{const n=V(v[0],v[1],v[2]);q.setFromUnitVectors(UP,n);sv.set(1,ht(v),1);m4.compose(n.clone().multiplyScalar(.996),q,sv);land3.setMatrixAt(i,m4);});
    {const ac=new Float32Array(P.length),as=new Float32Array(P.length);P.forEach((v,i)=>{let bd=-2,bp=null;for(const p of PINS){const d=v[0]*p.v[0]+v[1]*p.v[1]+v[2]*p.v[2];if(d>bd){bd=d;bp=p;}}const a=Math.acos(Math.min(1,bd))/D,t=Math.max(0,Math.min(1,(9.5-a)/7.5));ac[i]=CK.indexOf(bp.c);as[i]=t*t*(3-2*t);});hex.setAttribute('aCat',new T3.InstancedBufferAttribute(ac,1));hex.setAttribute('aStr',new T3.InstancedBufferAttribute(as,1));}
    // land has colour: jungle, grass, sand, forest, ice
    let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
    const LL=v=>[Math.asin(Math.max(-1,Math.min(1,v[1])))/D,Math.atan2(v[0],v[2])/D];
    const desert=(la,lo)=>(la>14&&la<33&&lo>-17&&lo<60)||(la>-31&&la<-19&&lo>117&&lo<142)||(la>37&&la<47&&lo>88&&lo<112)||(la>26&&la<38&&lo>-117&&lo<-103)||(la>-28&&la<-18&&lo>14&&lo<25)||(la>-27&&la<-15&&lo>-72&&lo<-68);
    const bio=(la,lo)=>{const a=Math.abs(la);if(la<-60||la>72||(la>60&&lo>-56&&lo<-18))return '#f2f6f6';if(desert(la,lo))return '#e8b862';if(a<12)return '#12a150';if(a<24)return '#58b040';if(a<38)return '#93b34c';if(a<52)return '#3fa05c';if(a<64)return '#2a7d56';return '#a9bdb0';};
    {const ab=new Float32Array(P.length*3);P.forEach((v,i)=>{const l=LL(v),c=col(bio(l[0]+(rnd()-.5)*9,l[1]+(rnd()-.5)*7)),k=.9+rnd()*.2;ab[i*3]=c.r*k;ab[i*3+1]=c.g*k;ab[i*3+2]=c.b*k;});hex.setAttribute('aBio',new T3.InstancedBufferAttribute(ab,3));}
    // palms and pines that sway, and rise when the cursor is near
    const lifeMat=(mat,sway)=>{mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U3);
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform vec3 uHit;uniform float uGrow;uniform float uLift;uniform float uT;uniform vec3 uRip;uniform float uRipT;').replace('#include <begin_vertex>',`vec3 transformed=vec3(position);
vec3 io=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
float gr=clamp(uGrow*2.75-(io.y*.5+.5)*1.4-.35,0.,1.);gr=gr*gr*(3.-2.*gr);
float nr=smoothstep(.3,0.,distance(io,uHit));
float rp=exp(-pow((distance(io,uRip)-uRipT*.9)/.06,2.))*max(0.,1.-uRipT/1.5);
transformed.x+=sin(uT*1.7+io.x*31.+io.y*17.)*${sway}*position.y*position.y;transformed.z+=cos(uT*1.3+io.z*29.)*${sway}*.6*position.y*position.y;
transformed*=gr*(1.+.75*uLift*nr*nr+rp*.9);`);};return mat;};
    function palmGeo(){const p=[],c=[],tri=(a,b,d,k)=>{p.push(a[0],a[1],a[2],b[0],b[1],b[2],d[0],d[1],d[2]);for(let i=0;i<3;i++)c.push(k[0],k[1],k[2]);};
      const TR=[.36,.22,.1],LF=[[.05,.5,.16],[.1,.62,.2],[.03,.4,.14]],lean=.16,r0=.055,r1=.032;
      for(let k=0;k<4;k++){const a0=k/4*6.283,a1=(k+1)/4*6.283,b0=[Math.cos(a0)*r0,0,Math.sin(a0)*r0],b1=[Math.cos(a1)*r0,0,Math.sin(a1)*r0],t0=[lean+Math.cos(a0)*r1,1,Math.sin(a0)*r1],t1=[lean+Math.cos(a1)*r1,1,Math.sin(a1)*r1];tri(b0,t0,b1,TR);tri(b1,t0,t1,TR);}
      const top=[lean,1,0];
      for(let k=0;k<7;k++){const a=k/7*6.283+.3,dx=Math.cos(a),dz=Math.sin(a),w=.14,m=[top[0]+dx*.36,1.14,dz*.36],e=[top[0]+dx*.74,.84,dz*.74],ml=[m[0]+dz*w,m[1],m[2]-dx*w],mr=[m[0]-dz*w,m[1],m[2]+dx*w];tri(top,ml,mr,LF[k%3]);tri(ml,e,mr,LF[(k+1)%3]);}
      const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('color',new T3.Float32BufferAttribute(c,3));g.computeVertexNormals();return g;}
    const palms=[],pines=[];
    P.forEach(v=>{const l=LL(v),la=l[0],lo=l[1];
      if(Math.abs(la)<25&&!desert(la,lo)){const dense=(la>6&&la<25&&lo>-93&&lo<-58)||(la>-11&&la<21&&lo>93&&lo<130)||(la>-25&&la<-1&&lo>-52&&lo<-33)||(la>-26&&la<-11&&lo>42&&lo<51)||(la>3&&la<12&&lo>-15&&lo<12)||(la>7&&la<22&&lo>72&&lo<81);if(rnd()<(dense?.62:.08))palms.push(v);}
      else if(la>47&&la<68&&rnd()<.1)pines.push(v);});
    function plant(geo,mat,list,h0,h1){const im=new T3.InstancedMesh(geo,mat,list.length),qq=new T3.Quaternion(),qs=new T3.Quaternion(),s3=V(1,1,1);
      list.forEach((v,i)=>{const n=V(v[0]+(rnd()-.5)*.014,v[1]+(rnd()-.5)*.014,v[2]+(rnd()-.5)*.014).normalize();qq.setFromUnitVectors(UP,n);qs.setFromAxisAngle(UP,rnd()*6.283);qq.multiply(qs);const k=h0+rnd()*(h1-h0);s3.set(k,k,k);m4.compose(n.multiplyScalar(.996+ht(v)*.9),qq,s3);im.setMatrixAt(i,m4);});im.frustumCulled=false;G.add(im);return im;}
    plant(palmGeo(),lifeMat(new T3.MeshStandardMaterial({vertexColors:true,side:T3.DoubleSide,roughness:.85,metalness:0,flatShading:true}),'.2'),palms,.05,.085);
    {const pg=new T3.ConeGeometry(.24,1,6,1);pg.translate(0,.5,0);plant(pg,lifeMat(new T3.MeshStandardMaterial({color:col('#1f6f4c'),roughness:.9,metalness:0,flatShading:true}),'.05'),pines,.034,.058);}
    // clouds drift a little faster than the ground turns
    const CLD=new T3.Group();G.add(CLD);
    {const list=[];for(let i=0;i<13;i++){const la=-50+rnd()*105,lo=-180+rnd()*360,n=3+Math.floor(rnd()*4);for(let j=0;j<n;j++)list.push([la+(rnd()-.5)*3,lo+(j-n/2)*3.4+(rnd()-.5),.03+rnd()*.03*(1-Math.abs(j-(n-1)/2)/n)]);}
      const im=new T3.InstancedMesh(new T3.SphereGeometry(1,12,9),new T3.MeshStandardMaterial({color:0xffffff,roughness:1,metalness:0,transparent:true,opacity:.94}),list.length),qc=new T3.Quaternion(),sc=V(1,1,1);
      list.forEach((c,i)=>{const v=vec(c[0],c[1]),n=V(v[0],v[1],v[2]);qc.setFromUnitVectors(UP,n);sc.set(c[2]*1.5,c[2]*.5,c[2]);m4.compose(n.multiplyScalar(1.2),qc,sc);im.setMatrixAt(i,m4);});im.frustumCulled=false;CLD.add(im);}
    land3.frustumCulled=false;G.add(land3);
    // graticule
    {const a=[];const seg=(u,v)=>{a.push(u[0],u[1],u[2],v[0],v[1],v[2]);};for(let lat=-60;lat<=60;lat+=30)for(let lon=-180;lon<180;lon+=4)seg(vec(lat,lon),vec(lat,lon+4));for(let lon=-180;lon<180;lon+=30)for(let lat=-84;lat<84;lat+=4)seg(vec(lat,lon),vec(lat+4,lon));
      const ge=new T3.BufferGeometry();ge.setAttribute('position',new T3.Float32BufferAttribute(a,3));const l=new T3.LineSegments(ge,gratM=new T3.LineBasicMaterial({color:col(INK),transparent:true,opacity:.1}));l.scale.setScalar(1.002);G.add(l);}
    // the lights: a needle, a head, a beacon ring
    const ndl=new T3.CylinderGeometry(.0024,.0024,1,5,1);ndl.translate(0,.5,0);const hd=new T3.SphereGeometry(.0115,14,10),rg=new T3.RingGeometry(.86,1,40),hull=new T3.SphereGeometry(.0185,14,10),hm=new T3.MeshBasicMaterial({color:col(PAPER),side:T3.BackSide}),nm=new T3.MeshBasicMaterial({color:col(INK)});rg.rotateX(-Math.PI/2);
    for(const p of PINS){const n=V(p.v[0],p.v[1],p.v[2]),o=new T3.Group();p.hp=ht(p.v);o.position.copy(n).multiplyScalar(1+p.hp*.6);o.quaternion.setFromUnitVectors(UP,n);
      p.cc=col(COL[p.c]);p.ci=CK.indexOf(p.c);p.m=new T3.MeshBasicMaterial({color:p.cc.clone(),transparent:true});p.rm=new T3.MeshBasicMaterial({color:p.cc,transparent:true,side:T3.DoubleSide,depthWrite:false});
      p.nd=new T3.Mesh(ndl,nm);p.hd=new T3.Mesh(hd,p.m);p.hd.add(new T3.Mesh(hull,hm));p.g3=o;p.rg=new T3.Mesh(rg,p.rm);o.add(p.nd,p.hd,p.rg);G.add(o);p.n3=n;p.e=1;p.o=0;p.pr=0;p.wp=V(0,0,0);p.z=-1;}
    // things you find where you would expect them
    const mx4=new T3.Matrix4(),fX=V(0,0,0),fY=V(0,0,0),fZ=V(0,0,0);
    const face=(o,up,fw)=>{fY.copy(up).normalize();fZ.copy(fw).addScaledVector(fY,-fw.dot(fY)).normalize();fX.crossVectors(fY,fZ);mx4.makeBasis(fX,fY,fZ);o.quaternion.setFromRotationMatrix(mx4);};
    const box=(w,h,d,mat,x,y,z)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);return m;};
    const wm=new T3.MeshStandardMaterial({color:col('#fff3d6'),roughness:.9,metalness:0}),om=new T3.MeshStandardMaterial({color:col('#ee9500'),roughness:.8,metalness:0}),dm=new T3.MeshStandardMaterial({color:col(INK),roughness:.8,metalness:0});
    const BAL=[];
    // a small plane for each journey
    const mkPlane=()=>{const g=new T3.Group();g.add(box(.006,.006,.03,wm,0,0,0),box(.036,.0016,.009,dm,0,0,.002),box(.015,.0016,.005,dm,0,0,-.013),box(.0016,.008,.006,dm,0,.004,-.013));g.scale.setScalar(1.8);g.material={color:new T3.Color()};return g;};
    // walkers: a polar bear on the Greenland ice, penguins in Antarctica
    const WALK=[];{const bear=new T3.Group();bear.add(box(.5,.42,.9,wm,0,.52,0),box(.34,.3,.36,wm,0,.64,.58),box(.14,.1,.1,dm,0,.58,.79),box(.09,.09,.06,wm,-.12,.83,.5),box(.09,.09,.06,wm,.12,.83,.5));
      const legs=[[-.17,.3],[.17,.3],[-.17,-.3],[.17,-.3]].map(c=>{const l=new T3.Group();l.position.set(c[0],.34,c[1]);l.add(box(.15,.36,.17,wm,0,-.16,0));bear.add(l);return l;});
      bear.scale.setScalar(.095);G.add(bear);WALK.push({o:bear,legs,la:76.5,lo:-41,dla:3.2,dlo:11,sp:.0035,ph:0,wad:0});
      for(let i=0;i<3;i++){const p=new T3.Group();p.add(box(.3,.5,.26,dm,0,.3,0),box(.2,.34,.06,wm,0,.28,.12),box(.22,.2,.22,dm,0,.64,0),box(.08,.05,.1,om,0,.62,.15),box(.09,.04,.14,om,-.08,.02,.04),box(.09,.04,.14,om,.08,.02,.04));
        p.scale.setScalar(.055);G.add(p);WALK.push({o:p,legs:[],la:-76,lo:20,dla:1.2+i*.5,dlo:5+i*2,sp:.003,ph:i*2.1,wad:1});}}
    {const gm=new T3.MeshStandardMaterial({color:col('#2f8f55'),roughness:.8,metalness:0}),croc=new T3.Group();
      croc.add(box(.36,.16,1,gm,0,.2,0),box(.22,.12,.6,gm,0,.18,-.78),box(.11,.08,.4,gm,0,.16,-1.26),box(.3,.15,.4,gm,0,.21,.68),box(.2,.09,.4,gm,0,.17,1.04),box(.08,.08,.08,wm,-.1,.32,.62),box(.08,.08,.08,wm,.1,.32,.62),box(.04,.05,.04,dm,-.1,.33,.665),box(.04,.05,.04,dm,.1,.33,.665));
      const cl=[[-.24,.3],[.24,.3],[-.24,-.3],[.24,-.3]].map(c=>{const l=new T3.Group();l.position.set(c[0],.16,c[1]);l.add(box(.13,.16,.15,gm,0,-.08,0));croc.add(l);return l;});
      croc.scale.setScalar(.075);G.add(croc);WALK.push({o:croc,legs:cl,la:-15.5,lo:132,dla:1.6,dlo:4.5,sp:.003,ph:1,wad:0});}
    const wp1=V(0,0,0),wp2=V(0,0,0);
    function walkers(){for(const k of WALK){const a=T*k.sp+k.ph,v=vec(k.la+k.dla*Math.sin(a),k.lo+k.dlo*Math.cos(a)),u=vec(k.la+k.dla*Math.sin(a+.03),k.lo+k.dlo*Math.cos(a+.03));
      wp1.set(v[0],v[1],v[2]);wp2.set(u[0]-v[0],u[1]-v[1],u[2]-v[2]);face(k.o,wp1,wp2);k.o.position.copy(wp1).multiplyScalar(.996+ht(v));
      if(k.wad)k.o.rotateZ(Math.sin(T*.22+k.ph)*.16);k.legs.forEach((l,i)=>{l.rotation.x=Math.sin(T*.2+(i%3?Math.PI:0))*.5;});}}
    // soft edge glow behind the ball, shadow under it
    const halo=new T3.Sprite(new T3.SpriteMaterial({map:disc([[0,.5],[.68,.5],[.74,.32],[.86,.09],[1,0]],'255,255,255'),color:WARM.clone(),opacity:.5,fog:false,transparent:true,depthTest:true,depthWrite:false}));halo.renderOrder=-2;scene.add(halo);
    const shd=new T3.Mesh(new T3.PlaneGeometry(3.8,3.8),new T3.MeshBasicMaterial({map:disc([[0,.34],[.3,.22],[.65,.06],[1,0]]),fog:false,transparent:true,depthWrite:false}));shd.rotation.x=-Math.PI/2;shd.position.y=-1.34;shd.renderOrder=-1;scene.add(shd);
    // dust with real depth
    {const n=120,a=new Float32Array(n*3);for(let i=0;i<n;i++){const u=Math.random()*2-1,th=Math.random()*6.2832,r=Math.sqrt(1-u*u),d=1.25+Math.random()*1.3;a[i*3]=r*Math.cos(th)*d;a[i*3+1]=u*d;a[i*3+2]=r*Math.sin(th)*d;}
      const ge=new T3.BufferGeometry();ge.setAttribute('position',new T3.BufferAttribute(a,3));ORB.add(new T3.Points(ge,dustM=new T3.PointsMaterial({color:col(INK),size:.02,map:disc([[0,1],[.5,1],[.62,0],[1,0]],'255,255,255'),transparent:true,opacity:.42,depthWrite:false})));}
    // journeys: arcs that fly above the surface
    const SEG=56,RAD=5;
    const ARCS=[0,1,2].map(i=>({t:-.4-i*.7,mesh:null,curve:null,am:new T3.MeshBasicMaterial({color:col(INK),transparent:true,opacity:.9}),head:mkPlane()}));ARCS.forEach(a=>{a.head.visible=false;G.add(a.head);});
    function dropArc(a){if(a.mesh){G.remove(a.mesh);a.mesh.geometry.dispose();a.mesh=null;}a.head.visible=false;}
    function newArc(a){dropArc(a);const f=PINS.filter(lit);if(f.length<2){a.t=-1;return;}
      let p1,p2,ang=0,n=0;do{p1=f[Math.floor(Math.random()*f.length)];p2=f[Math.floor(Math.random()*f.length)];ang=p1.n3.angleTo(p2.n3);}while((p1===p2||ang<.2||ang>2.4)&&n++<16);
      if(p1===p2||ang<.05){a.t=-1;return;}
      const pts=[],so=Math.sin(ang)||1;for(let i=0;i<=24;i++){const t=i/24,k1=Math.sin((1-t)*ang)/so,k2=Math.sin(t*ang)/so,l=1.09+Math.max(p1.hp,p2.hp)*.6+(.04+.22*ang/Math.PI)*Math.sin(Math.PI*t);pts.push(V((p1.v[0]*k1+p2.v[0]*k2)*l,(p1.v[1]*k1+p2.v[1]*k2)*l,(p1.v[2]*k1+p2.v[2]*k2)*l));}
      a.curve=new T3.CatmullRomCurve3(pts);a.am.color.copy(p1.cc);a.head.material.color.copy(p1.cc);a.mesh=new T3.Mesh(new T3.TubeGeometry(a.curve,SEG,.0036,RAD,false),a.am);a.mesh.geometry.setDrawRange(0,0);a.mesh.frustumCulled=false;G.add(a.mesh);a.t=0;}

    const SN=150,spk=[],sP=new Float32Array(SN*3),sC=new Float32Array(SN*3),sA=new Float32Array(SN),sG=new T3.BufferGeometry();
    for(let i=0;i<SN;i++)spk.push({t:1+Math.random(),life:1,p:null,d:[0,0,0],r:0});
    sG.setAttribute('position',new T3.BufferAttribute(sP,3));sG.setAttribute('aC',new T3.BufferAttribute(sC,3));sG.setAttribute('aA',new T3.BufferAttribute(sA,1));
    const sM=new T3.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uS:{value:10}},vertexShader:'attribute vec3 aC;attribute float aA;varying vec3 vC;varying float vA;uniform float uS;void main(){vC=aC;vA=aA;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=uS*(.5+aA)/-mv.z;gl_Position=projectionMatrix*mv;}',fragmentShader:'varying vec3 vC;varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;gl_FragColor=vec4(vC,vA*smoothstep(.5,.25,d));}'});
    const sPts=new T3.Points(sG,sM);sPts.frustumCulled=false;G.add(sPts);PINS.forEach(p=>{p.raw=new T3.Color(COL[p.c]);});
    function sparks(ge){const L=PINS.filter(lit);
      for(let i=0;i<SN;i++){const s=spk[i];s.t+=K.rr/s.life;
        if(s.t>=1){if(!L.length||ge<.9){sA[i]=0;continue;}const p=L[Math.floor(Math.random()*L.length)];s.p=p;s.t=0;s.life=110+Math.random()*150;s.r=.1+Math.random()*.16;s.d=[p.v[0]+(Math.random()-.5)*.09,p.v[1]+(Math.random()-.5)*.09,p.v[2]+(Math.random()-.5)*.09];sC[i*3]=p.raw.r;sC[i*3+1]=p.raw.g;sC[i*3+2]=p.raw.b;}
        if(!s.p){sA[i]=0;continue;}const k=1.1+s.p.hp+s.t*s.r;sP[i*3]=s.d[0]*k;sP[i*3+1]=s.d[1]*k;sP[i*3+2]=s.d[2]*k;sA[i]=Math.sin(Math.PI*s.t)*(lit(s.p)?.95:0);}
      sG.attributes.position.needsUpdate=sG.attributes.aC.needsUpdate=sG.attributes.aA.needsUpdate=true;}
    let w=0,h=0,R0=0,ry=-.9,brx=.24,vy=0,ox=0,oy=0,mx=0,my=0,px=-9999,py=-9999,drag=false,moved=0,lx=0,ly=0,hov=null,sel=null,tRy=null,tRx=null,T=0,vis=true,cat='all',lastRead='',grow=still?1:0,zs=1,lift=0,mob=false,pS=0,ch=-2,RT=0,OT=0,lastM=-1,lastT=-1,Rpx=300,vx=0,spin=1,mvT=0,ap=still?1:0,t00=performance.now(),lastG=-1;
    function lit(p){return cat==='all'||p.c===cat;}
    function size(){const r=W.getBoundingClientRect();w=r.width;h=r.height;if(!w||!h)return;rn.setPixelRatio(Math.min(2,devicePixelRatio||1));rn.setSize(w,h,false);mob=w<820;R0=mob?Math.min(w*.42,h*.25):Math.min(w*.26,h*.33);cam.aspect=w/h;sM.uniforms.uS.value=.016*h/(2*Math.tan(cam.fov*D/2))*rn.getPixelRatio();}
    const ray=new T3.Raycaster(),ndc=new T3.Vector2(),SPH=new T3.Sphere(V(0,0,0),1),hv=V(0,0,0),qi=new T3.Quaternion(),t1=V(0,0,0),t2=V(0,0,0),far=V(9,9,9);
    // the journey: scroll moves you through five chapters of the same world
    const TRK=$('wtrack'),DEF={pw:1,sp:.0014,gr:.1,du:.42,rr:1,as:1},K=Object.assign({},DEF),C0=.14,CW=.146;
    const CH=[{k:'edge',f:[27.99,86.93],l:'For when you want your heart in your throat.',pw:1.3,sp:.00025,gr:.1,du:.42,rr:1,as:1},
      {k:'wild',f:[-1.05,29.66],l:'Go where the animals and the weather are in charge.',pw:1.05,sp:.0003,gr:.05,du:.95,rr:1,as:1.3},
      {k:'still',f:[34.21,135.58],l:'Stop. Properly, for once.',pw:.5,sp:.00006,gr:.1,du:.18,rr:.45,as:.35},
      {k:'craft',f:[23.13,-82.38],l:'Learn it from people who gave it their lives.',pw:1,sp:.00025,gr:.34,du:.3,rr:1,as:1},
      {k:'feast',f:[43.4,11.3],l:'Eat, drink, dance. Join the party the locals throw.',pw:1.15,sp:.0004,gr:.08,du:.6,rr:2.8,as:1.6}];
    const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
    const journey=!still&&!!TRK;if(journey){TRK.classList.add('j3');document.documentElement.classList.add('snapj');for(let k=0;k<7;k++){const s=document.createElement('i');s.className='wsnap';s.style.top=(k*100)+'vh';TRK.appendChild(s);}}
    function scr(el,txt){clearInterval(el._s);if(still){el.textContent=txt;return;}const C='ABCDEFGHJKLMNPQRSTUVWXYZ0123456789/+=-';let f=0;el._s=setInterval(()=>{f+=1.3;let o='';for(let i=0;i<txt.length;i++)o+=i<f||txt[i]===' '?txt[i]:C[Math.floor(Math.random()*C.length)];el.textContent=o;if(f>=txt.length)clearInterval(el._s);},30);}
    function setCh(n){ch=n;const c=CH[n];cat=c?c.k:'all';W.style.setProperty('--c',c?COL[c.k]:INK);
      document.querySelectorAll('#wcats button').forEach(x=>x.classList.toggle('on',x.dataset.c===cat));
      if(sel&&!lit(sel))clear();ARCS.forEach((a,i)=>{dropArc(a);a.t=-.2-i*.5;});
      if(!c)return;
      $('wName').textContent=CATS[c.k];$('wLine').textContent=c.l;
      const el=$('wchap');el.classList.remove('in');void el.offsetWidth;el.classList.add('in');
      if(!sel){tRy=-c.f[1]*D;tRx=Math.max(-.8,Math.min(.8,c.f[0]*D*.85-.1));vy=0;}
      if(A.on&&A.ctx)try{const t=A.ctx.currentTime,f=[220,261.63,196,293.66,329.63][n];tone('sine',f,t,.02,.07,1.4);tone('sine',f*1.5,t+.09,.02,.04,1.2);}catch(e){}}
    const LAB=[];{const box=$('wlabs');for(let i=0;i<4;i++){const b=document.createElement('button');b.className='wlab';b.setAttribute('aria-hidden','true');b.tabIndex=-1;b.addEventListener('click',()=>{if(b._p)select(b._p);});box.appendChild(b);LAB.push(b);}}
    function labels(m){
      if(m<.6){for(const b of LAB)if(b._p){b._p=null;b.classList.remove('on');}return;}
      for(const b of LAB){const q=b._p;if(!q)continue;if(q.z<.3||!lit(q)||q===sel){b._p=null;b.classList.remove('on');}else b.style.transform='translate('+(q.x+28).toFixed(1)+'px,'+(q.y-13).toFixed(1)+'px)';}
      if(T%45||drag)return;
      const x0=mob?8:w*.26,x1=w-(mob?190:330),max=mob?1:2,shown=LAB.filter(b=>b._p).map(b=>b._p);if(shown.length>=max)return;
      const cand=PINS.filter(q=>lit(q)&&q.z>.55&&q!==sel&&q!==hov&&q.x>x0&&q.x<x1&&q.y>(mob?110:130)&&q.y<(mob?h*.5:h-250)&&!shown.includes(q)).sort((a,b)=>b.z-a.z);
      for(const q of cand){if(shown.length>=max)break;if(shown.some(s=>Math.abs(s.y-q.y)<40&&Math.abs(s.x-q.x)<260))continue;const b=LAB.find(b=>!b._p);if(!b)break;b._p=q;b.textContent=q.n;b.style.transform='translate('+(q.x+28).toFixed(1)+'px,'+(q.y-13).toFixed(1)+'px)';b.classList.add('on');shown.push(q);}
    }
    function frame(){
      requestAnimationFrame(frame);if(!vis||cur!=='home'||!w)return;T++;
      let p=0;if(journey){const tr=TRK.getBoundingClientRect();p=Math.max(0,Math.min(1,-tr.top/Math.max(1,tr.height-h)));}
      pS+=(p-pS)*.09;if(Math.abs(p-pS)<.0004)pS=p;
      const m=sm(.04,.13,pS)*(1-sm(.87,.96,pS)),out=sm(.88,1,pS),q6=pS*6,tv=1-sm(.24,.42,Math.abs(q6-Math.round(q6)));
      const n=!journey?-1:Math.round(q6)-1;if(n!==ch)setCh(n);if(Math.abs(tv-lastT)>.01||(tv===1&&lastT!==1)){lastT=tv;W.style.setProperty('--t',tv.toFixed(3));}
      const c=CH[ch]||DEF;for(const k in DEF)K[k]+=(c[k]-K[k])*.05;
      if(Math.abs(m-lastM)>.004||(m===0&&lastM!==0)){lastM=m;W.style.setProperty('--m',m.toFixed(3));W.classList.toggle('travel',m>.5);W.classList.toggle('end',pS>.5);}
      $('wBar').style.transform='scaleX('+pS.toFixed(4)+')';
      if(!drag){if(tRy!==null){let d=tRy-ry;d=Math.atan2(Math.sin(d),Math.cos(d));ry+=d*.06;brx+=(tRx-brx)*.06;if(Math.abs(d)<.002)tRy=null;}else{ry+=vy;vy*=.955;brx=Math.max(-1,Math.min(1,brx+vx));vx*=.9;brx+=(.24-brx)*.01;spin+=((sel||hov||px>-999?0:1)-spin)*.12;if(!still)ry+=K.sp*.6*spin;}}
      ox+=(mx-ox)*.07;oy+=(my-oy)*.07;U3.uT.value=T*.016;U3.uRipT.value+=.02;CLD.rotation.y+=.0005;
      for(const b of BAL){b.piv.rotateOnAxis(b.ax,b.sp);b.o.position.copy(b.n).multiplyScalar(b.r+.007*Math.sin(T*.02+b.ph));}walkers();
      if(performance.now()-t00>1500){if(ap<1)ap=Math.min(1,ap+.011);if(grow<1&&ap>.3)grow=Math.min(1,grow+.0075);}const ae=ap*ap*(3-2*ap),ge=1-Math.pow(1-grow,3);U3.uGrow.value=ge;
      if(Math.abs(ae-lastG)>.003||(ae===1&&lastG!==1)){lastG=ae;W.style.setProperty('--g',ae.toFixed(3));}
      zs+=((sel?1.14:drag?.965:1)-zs)*.09;
      const R=(R0*(1-m)+(mob?w*.66:h*.54)*m)*(1-.4*out)*zs*(.7+.3*ge)*Math.max(.03,ae),d=(Rpx=R,Math.sqrt(1+Math.pow(h/(2*R*Math.tan(cam.fov*D/2)),2)));
      const cxF=.5+(mob?0:.17)*m,cyF=(mob?.36:.455)+(mob?.38:.07)*m-.03*out+(1-ae)*.42;
      cam.setViewOffset(w,h,(.5-cxF)*w,(.5-cyF)*h,w,h);cam.updateProjectionMatrix();
      cam.position.set(ox*.42,.17+.2*m+.3*out-oy*.26,1).normalize().multiplyScalar(d);cam.lookAt(0,0,0);cam.updateMatrixWorld();
      scene.fog.near=d-.95;scene.fog.far=d+1.5;U3.uPow.value=K.pw;gratM.opacity=K.gr;dustM.opacity=K.du;
      G.rotation.set(brx,ry-(1-ge)*1.7,0);G.updateMatrixWorld(true);
      OT+=.0006+Math.max(0,K.du-.42)*.003;ORB.rotation.set(brx*.6,ry*.5+OT,0);
      for(let i=0;i<5;i++)ON[i]+=((cat==='all'?.85:CK[i]===cat?1:0)-ON[i])*.06;
      halo.material.color.lerp(CH[ch]?PINS.find(q=>q.c===cat).cc:WARM,.05);halo.material.opacity=(.42+.25*m)*ae;
      const hs=d/Math.sqrt(d*d-1)*2/.7;halo.scale.set(hs,hs,1);shd.material.opacity=.6*(1-m)*(1-out*.5)*ae;
      // where the cursor touches the earth: land rises there, and the corner reads the coordinates
      let txt='',hit=false;
      if(px>-999){ndc.set(px/w*2-1,1-py/h*2);ray.setFromCamera(ndc,cam);if(ray.ray.intersectSphere(SPH,hv)){hit=true;qi.copy(G.quaternion).invert();hv.applyQuaternion(qi);U3.uHit.value.lerp(hv,U3.uHit.value.x>5?1:.25);
        const la=Math.asin(Math.max(-1,Math.min(1,hv.y)))/D,lo=Math.atan2(hv.x,hv.z)/D;txt=Math.abs(la).toFixed(2)+'°'+(la<0?'S':'N')+'  '+Math.abs(lo).toFixed(2).padStart(6,'0')+'°'+(lo<0?'W':'E');}}
      lift+=((hit?1:0)-lift)*.08;U3.uLift.value=lift;if(!hit&&lift<.01)U3.uHit.value.copy(far);
      if(hov)txt=hov.pl.toUpperCase();
      if(txt!==lastRead){lastRead=txt;$('wRead').textContent=txt||' ';}
      // the lights
      RT+=K.rr;
      for(const p of PINS){const on=sel===p||hov===p,L=lit(p);p.e+=((L?1:0)-p.e)*.12;p.o+=((on?1:0)-p.o)*.16;p.pr+=((px>-999&&p.z>.1&&!drag?Math.max(0,1-Math.hypot(p.x-px,p.y-py)/170):0)-p.pr)*.14;
        p.g3.position.copy(p.n3).multiplyScalar(1+p.hp*Math.pow(p.hp/.015,K.pw-1)*(.7+.9*ON[p.ci]));p.m.color.copy(INKC).lerp(p.cc,p.e);
        const len=(.03+.08*p.e+.11*p.o+.07*p.pr)*ge+.001;p.nd.scale.y=len;p.hd.position.y=len;p.hd.scale.setScalar((.5+.5*p.e)*(1+1.9*p.o+.8*p.pr));p.m.opacity=.25+.75*p.e;
        const ph=((RT+p.i*41)%330)/110;if(L&&(ph<1||on)){const f=on?((T%70)/70):ph;p.rg.visible=true;p.rg.position.y=len;p.rg.scale.setScalar(.013+f*(on?.085:.05));p.rm.opacity=(1-f)*.6;}else p.rg.visible=false;
        p.hd.getWorldPosition(p.wp);t1.copy(p.n3).applyQuaternion(G.quaternion);t2.copy(cam.position).sub(p.wp).normalize();p.z=t1.dot(t2);t2.copy(p.wp).project(cam);p.x=(t2.x+1)/2*w;p.y=(1-t2.y)/2*h;}
      const tip=$('pinTip');if(hov){tip.style.left=Math.min(w-230,hov.x+18)+'px';tip.style.top=Math.max(84,hov.y-190)+'px';}
      {const cr=cv.getBoundingClientRect();window.__pull=hov&&!drag?{x:cr.left+hov.x,y:cr.top+hov.y}:null;}
      labels(ae>.98&&!sel&&!hov?1:0);sparks(ge);
      // journeys
      for(const a of ARCS){a.t+=.009*K.as;if(!a.mesh){if(a.t>=0)newArc(a);continue;}
        const e1=Math.min(1,a.t),e0=Math.max(0,a.t-.5),s0=Math.floor(e0*SEG),s1=Math.floor(e1*SEG);a.mesh.geometry.setDrawRange(s0*RAD*6,Math.max(0,s1-s0)*RAD*6);
        a.head.visible=a.t<1;if(a.t<1){a.head.position.copy(a.curve.getPoint(e1));face(a.head,a.head.position,a.curve.getTangent(Math.min(.999,e1)));}if(a.t>1.5){dropArc(a);a.t=-.3-Math.random()*.6;}}
      rn.render(scene,cam);
    }
    size();rn.render(scene,cam); // if this throws, the caller falls back to 2D before anything is wired
    function pick(e){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;const ms=e.pointerType==='mouse';let best=null,bd=(ms?52:30)**2;for(const p of PINS){if(p.z<.05||!lit(p))continue;let d=(p.x-x)**2+(p.y-y)**2;if(ms&&p===hov)d=d<70*70?d*.15:d;if(d<bd){bd=d;best=p;}}return best;}
    const SCALE=[220,261.63,293.66,329.63,392,440,523.25,587.33];
    function blip(p){if(!A.on||!A.ctx)return;if(p.k&&S[p.k]){S[p.k]();return;}try{tone('sine',SCALE[p.i%SCALE.length]*(p.lat>30?2:1),A.ctx.currentTime,.004,.07,.5);}catch(e){}}
    function setHov(p){if(p===hov)return;hov=p;cv.classList.toggle('pin',!!p);const tip=$('pinTip');tip.classList.toggle('on',!!p);if(p){tip.firstElementChild.textContent=p.n;tip.lastElementChild.textContent=p.pl;$('tipImg').src='/img/s/'+p.k+'.jpg';blip(p);}}
    function select(p){sel=p;selectedTrip(p);tRy=-p.lon*D;tRx=Math.max(-.8,Math.min(.8,p.lat*D*.85-.1));vy=0;
      const im=$('pinImg');im.style.opacity=0;im.onload=()=>{im.style.opacity=1;};im.src='/img/s/'+p.k+'.jpg';im.alt=p.n;im.hidden=false;if(im.complete&&im.naturalWidth)im.style.opacity=1;
      $('pinPlace').textContent=p.pl;$('pinPlace').style.color=COL[p.c];U3.uRip.value.copy(p.n3);U3.uRipT.value=0;$('pinLine').textContent=p.n;$('pinSub').textContent=p.s;$('pinSub').hidden=!p.s;
      $('pinCard').classList.add('on');blip(p);}
    function clear(){sel=null;selectedTrip(null);$('pinCard').classList.remove('on');}
    $('wcats').innerHTML=['all'].concat(Object.keys(CATS)).map(c=>`<button data-c="${c}" style="--cc:${COL[c]||INK}"${c==='all'?' class="on"':''}><u></u>${c==='all'?'All':CATS[c]}<i>${c==='all'?PINS.length:PINS.filter(p=>p.c===c).length}</i></button>`).join('');
    $('wcats').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const i=CH.findIndex(c=>c.k===b.dataset.c);
      if(journey){const tr=TRK.getBoundingClientRect();scrollTo({top:scrollY+tr.top+(i<0?0:(i+1)/6)*(tr.height-h),behavior:'smooth'});}
      else{cat=b.dataset.c;document.querySelectorAll('#wcats button').forEach(x=>x.classList.toggle('on',x===b));if(sel&&!lit(sel))clear();ARCS.forEach((a,k)=>{dropArc(a);a.t=-.2-k*.5;});}
      if(A.on)S.tick();});
    $('wLucky').addEventListener('click',()=>{const f=PINS.filter(p=>lit(p)&&p!==sel);select(f[Math.floor(Math.random()*f.length)]);});
    $('pinClose').addEventListener('click',clear);
    $('pinGo').addEventListener('click',()=>{if(sel)location.assign(globePlan(sel));});
    W.addEventListener('pointermove',e=>{const r=W.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top;if(e.pointerType==='mouse'){mx=px/w*2-1;my=py/h*2-1;}
      if(drag){const dx=e.clientX-lx,dy=e.clientY-ly;const kx=1/Math.max(110,Rpx);moved+=Math.abs(dx)+Math.abs(dy);ry+=dx*kx;vy=vy*.45+Math.max(-.09,Math.min(.09,dx*kx))*.55;brx=Math.max(-1,Math.min(1,brx+dy*kx*.8));vx=vx*.45+Math.max(-.05,Math.min(.05,dy*kx*.8))*.55;mvT=performance.now();lx=e.clientX;ly=e.clientY;tRy=null;}else setHov(e.target===cv?pick(e):null);},{passive:true});
    W.addEventListener('pointerleave',()=>{px=py=-9999;mx=my=0;setHov(null);});
    cv.addEventListener('pointerdown',e=>{drag=true;moved=0;vy=vx=0;spin=0;lx=e.clientX;ly=e.clientY;cv.classList.add('drag');try{cv.setPointerCapture(e.pointerId);}catch(_){}} );
    const up=e=>{if(!drag)return;drag=false;cv.classList.remove('drag');if(performance.now()-mvT>90)vy=vx=0;if(moved<7){const p=pick(e);if(p)select(p);else{if(sel)clear();const r=cv.getBoundingClientRect();ndc.set((e.clientX-r.left)/w*2-1,1-(e.clientY-r.top)/h*2);ray.setFromCamera(ndc,cam);if(ray.ray.intersectSphere(SPH,t1)){qi.copy(G.quaternion).invert();U3.uRip.value.copy(t1.applyQuaternion(qi));U3.uRipT.value=0;}}}if(e.pointerType!=='mouse'){px=py=-9999;}};
    cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>{drag=false;cv.classList.remove('drag');});
    new IntersectionObserver(es=>{vis=es[0].isIntersecting;}).observe(W);
    addEventListener('resize',size);addEventListener('hashchange',()=>setTimeout(size,50));setTimeout(size,300);frame();
    window.__g3={PINS,select,get state(){return {grow,ry,brx,lift,ch,cat,pS,labs:LAB.filter(b=>b._p).map(b=>b._p.n),hov:hov&&hov.n,sel:sel&&sel.n};}};
  }
  let started=false;
  const go2=()=>{if(started)return;started=true;W.style.setProperty('--g',1);globe2d($('globe'));};
  const go3=()=>{if(started)return;started=true;const cv=$('globe');try{globe3d(cv);}catch(e){console.warn('3D globe unavailable, using 2D',e);W.style.setProperty('--g',1);const n=cv.cloneNode(false);cv.replaceWith(n);globe2d(n);}};
  let gl=false;try{const t=document.createElement('canvas');gl=!!(t.getContext('webgl2')||t.getContext('webgl'));}catch(e){}
  if(!gl)go2();else{const boot=()=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';s.onload=()=>{window.THREE?go3():go2();};s.onerror=go2;document.head.appendChild(s);setTimeout(go2,6000);};const idle=()=>(window.requestIdleCallback||setTimeout)(boot,{timeout:1200});document.readyState==='complete'?idle():addEventListener('load',idle);}
})();

route();

/* ---------- polish layer ---------- */
(function(){
  document.documentElement.classList.add('js');
  document.querySelectorAll('[data-split]').forEach(h=>{let n=0;h.innerHTML=h.textContent.trim().split(' ').map(w=>'<span class="w">'+[...w].map(c=>'<span class="c" style="--i:'+(n++)+'">'+c+'</span>').join('')+'</span>').join(' ');});
  const sel='.stack .label,.stack h2,.stack p,.partners h2,.partners .lede,.stop,.price .top,.price .num,.price .end,.x,.three>div,.inner .shout,.inner .lead,.photo.mid:not(.stack *) h2,.photo.mid:not(.stack *) p,.photo.mid:not(.stack *) .go,.fmark,.pcta';
  document.querySelectorAll(sel).forEach(el=>{el.classList.add('rv');const sib=[...el.parentElement.children].filter(e=>e.classList.contains('rv')||e===el);el.style.setProperty('--d',Math.min(sib.indexOf(el),5));});
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');if(e.target.matches('.price .num'))count(e.target);io.unobserve(e.target);}}),{threshold:.18});
  document.querySelectorAll('.rv,.route').forEach(el=>io.observe(el));
  function count(el){const c=el.querySelector('.cnt');if(!c||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const to=+c.dataset.to,t0=performance.now();(function f(t){const k=Math.min((t-t0)/1300,1);c.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f);})(t0);}
  const nav=document.getElementById('nav');let ly=0,tick=false;const imgs=[...document.querySelectorAll('.stack .photo img.bg')];
  function onScroll(){const y=window.scrollY;if(nav)nav.classList.toggle('hide',y>ly&&y>500);ly=y;const vh=innerHeight;imgs.forEach(im=>{const r=im.parentElement.getBoundingClientRect();if(r.bottom<0||r.top>vh)return;im.style.translate='0 '+(r.top*-.09).toFixed(1)+'px';});tick=false;}
  addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(onScroll);}},{passive:true});
})();
/* ===== D: the life line, left to right ===== */
(function(){
  const TR=$('ltrack'),S=$('life');if(!S)return;
  const NS='http://www.w3.org/2000/svg',svg=$('lifeSvg'),path=$('lifePath'),defs=$('lifeDefs'),gI=$('lifeImgs'),str=$('lifeStraight'),
    dYou=$('dYou'),dDie=$('dDie'),tip=$('lTip'),intro=$('lIntro'),mo=$('lMo'),pan=$('lPan');
  const M=[['flight','The view from a plane window above the clouds','The flight you nearly didn’t book.'],
    ['summit','Hikers on a ridge watching the sunrise','The climb your legs said no to.'],
    ['cliff','A man diving from a rock into the sea','The jump you almost didn’t make.'],
    ['lake','Friends leaping from a rock into a lake','The afternoon nobody checked the time.'],
    ['kenya','A lone acacia tree at sunset on the savanna','The sunset you stopped the car for.'],
    ['fire','A campfire burning at night','The fire you talked beside till dawn.']];
  const EXP=[2,4,2.6,2,5,2],ASP=[[1,1],[1.04,.96],[.9,1.08],[1.1,.92],[1,1],[1,1]];
  const STOPS=[[0,[255,90,31]],[.2,[255,46,138]],[.4,[238,149,0]],[.6,[23,163,74]],[.82,[47,107,255]],[1,[29,38,35]]];
  const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cl=x=>Math.min(1,Math.max(0,x)),sm=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},lerp=(a,b,t)=>a+(b-a)*t;
  let W=0,VH=0,SW=0,EDGE=0,P=[],cum=[],mxx=[],L=0,you,dieEnd,st=[],cur=0,px=0,raf=0,lastW=-1,lastT=0,introT=reduce?1:0,introAt=0,seen=reduce;
  function sup(i,th,R){const n=EXP[i],c=Math.abs(Math.cos(th)),s=Math.abs(Math.sin(th));const r=R/Math.pow(Math.pow(c,n)+Math.pow(s,n),1/n);return[r*Math.cos(th)*ASP[i][0],r*Math.sin(th)*ASP[i][1]];}
  function spline(Q){const out=[],map=[],f=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
    for(let i=0;i<Q.length-1;i++){const a=Q[Math.max(0,i-1)],b=Q[i],c=Q[i+1],d=Q[Math.min(Q.length-1,i+2)];map[i]=out.length;
      const n=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/3));for(let j=0;j<n;j++){const t=j/n;out.push([f(a[0],b[0],c[0],d[0],t),f(a[1],b[1],c[1],d[1],t)]);}}
    map[Q.length-1]=out.length;out.push(Q[Q.length-1].slice());return[out,map];}
  function build(){
    W=S.clientWidth;VH=S.clientHeight;const mob=W<820;EDGE=W*(mob?.24:.16);
    const R=mob?Math.min(W*.2,VH*.105):Math.min(VH*.125,W*.08,116),gap=mob?Math.max(236,W*.64):Math.max(310,W*.25),amp=VH*(mob?.1:.14),cy=VH*.5,off=VH*(mob?.13:.135),top=mob?78:92;
    you={x:EDGE,y:cy};
    st=M.map((m,i)=>({cx:EDGE+gap*(mob?1.05:1.3)+i*gap,cy:cy+(i%2?off:-off)-R*.35,R}));
    dieEnd={x:st[5].cx+gap*(mob?1:1.1),y:cy};SW=Math.max(W,dieEnd.x+EDGE);
    TR.style.height=(VH*(mob?3.5:3.2))+'px';pan.style.width=SW+'px';
    svg.setAttribute('width',SW);svg.setAttribute('height',VH);svg.setAttribute('viewBox','0 0 '+SW+' '+VH);
    defs.innerHTML='';gI.innerHTML='';mo.innerHTML='';
    st.forEach((s,i)=>{const p=document.createElement('p');p.className='lmo';let n=0;p.innerHTML=M[i][2].split(' ').map(w=>'<span class="w" style="--i:'+(n++)+'">'+w+'</span>').join(' ');
      const tw=gap*(mob?.78:.72),tl=s.cx-tw/2,tt=s.cy+s.R*ASP[i][1]+16;
      p.style.width=tw+'px';p.style.left=tl+'px';p.style.top=tt+'px';mo.appendChild(p);s.tx=p;const th=p.offsetHeight;
      s.ob={cx:s.cx,cy:s.cy,rx:s.R*ASP[i][0]*1.03,ry:s.R*ASP[i][1]*1.03};
      s.tob={cx:s.cx,cy:tt+th/2,rx:tw/2*1.08+10,ry:th/2*1.2+12};});
    let rnd=7;const rand=()=>(rnd=(rnd*16807)%2147483647)/2147483647;
    const Q=[[you.x,you.y]];
    function wig(A,B,k,side,obs){const q0=Q.length,d=Math.hypot(B.x-A.x,B.y-A.y),n=Math.max(10,Math.round(d*(1+k*.9)/26)),ph=rand()*6.28,sway=VH*.07*side;
      for(let j=1;j<=n;j++){const t=j/n,sn=Math.sin(Math.PI*t),e=Math.pow(sn,1.1),a=ph+6.283*k*t,
        q=[lerp(A.x,B.x,t)+e*amp*.75*Math.sin(a),lerp(A.y,B.y,t)+sway*sn*sn+e*amp*Math.cos(a)+e*amp*.35*Math.sin(a*2.3)],ramp=Math.min(1,Math.min(j,n-j)/4);
        for(const c of obs){const ox=(q[0]-c.cx)/c.rx,oy=(q[1]-c.cy)/c.ry,dd=Math.hypot(ox,oy);if(dd<1&&dd>0){const f=lerp(1,1/dd,ramp);q[0]=c.cx+ox*f*c.rx;q[1]=c.cy+oy*f*c.ry;}}
        if(j<n)q[1]=Math.min(VH-14,Math.max(top,q[1]));Q.push(q);}
      for(let it=0;it<4;it++)for(let j=q0;j<Q.length-1;j++){const a=Q[j-1],b=Q[j],c=Q[j+1];b[0]=(a[0]+b[0]*2+c[0])/4;b[1]=(a[1]+b[1]*2+c[1])/4;}}
    let prev=you;
    const g=document.createElementNS(NS,'linearGradient');g.id='lifeG';g.setAttribute('gradientUnits','userSpaceOnUse');g.setAttribute('x1',you.x);g.setAttribute('x2',dieEnd.x);g.setAttribute('y1',0);g.setAttribute('y2',0);
    STOPS.forEach(s=>{const o=document.createElementNS(NS,'stop');o.setAttribute('offset',s[0]);o.setAttribute('stop-color','rgb('+s[1]+')');g.appendChild(o);});defs.appendChild(g);
    st.forEach((s,i)=>{
      const nx=i<5?{x:st[i+1].cx,y:st[i+1].cy}:dieEnd,dir=i%2?-1:1,dp=Math.hypot(prev.x-s.cx,prev.y-s.cy),dn=Math.hypot(nx.x-s.cx,nx.y-s.cy);
      const a0=Math.atan2(prev.y-s.cy,prev.x-s.cx)+dir*Math.acos(Math.min(1,s.R/dp)),a1=Math.atan2(nx.y-s.cy,nx.x-s.cx)-dir*Math.acos(Math.min(1,s.R/dn));
      const sweep=(((a1-a0)*dir)%6.283+6.283)%6.283+6.283,e0=sup(i,a0,s.R),obs=[s.ob,s.tob];if(i)obs.push(st[i-1].ob,st[i-1].tob);
      wig(prev,{x:s.cx+e0[0],y:s.cy+e0[1]},i?2+(i%2):3,i%2?-1:1,obs);s.w0=Q.length-1;
      const n=Math.round(sweep/(Math.PI/24));for(let j=1;j<=n;j++){const q=sup(i,a0+dir*sweep*j/n,s.R);Q.push([s.cx+q[0],s.cy+q[1]]);}
      s.w1=Q.length-1;s.won=s.w0+Math.round(n*6.283/sweep);prev={x:Q[s.w1][0],y:Q[s.w1][1]};
      let d='';for(let j=0;j<96;j++){const q=sup(i,j/96*6.283,s.R-1);d+=(j?'L':'M')+(s.cx+q[0]).toFixed(1)+' '+(s.cy+q[1]).toFixed(1);}
      const cp=document.createElementNS(NS,'clipPath');cp.id='lc'+i;const pp=document.createElementNS(NS,'path');pp.setAttribute('d',d+'Z');cp.appendChild(pp);defs.appendChild(cp);
      const gg=document.createElementNS(NS,'g');gg.setAttribute('clip-path','url(#lc'+i+')');
      const im=document.createElementNS(NS,'image'),w=s.R*2*ASP[i][0]*1.02,hh=s.R*2*ASP[i][1]*1.02;
      im.setAttribute('href','/img/s/'+M[i][0]+'.jpg');im.setAttribute('x',s.cx-w/2);im.setAttribute('y',s.cy-hh/2);im.setAttribute('width',w);im.setAttribute('height',hh);
      im.setAttribute('preserveAspectRatio','xMidYMid slice');const ti=document.createElementNS(NS,'title');ti.textContent=M[i][1];im.appendChild(ti);gg.appendChild(im);gI.appendChild(gg);s.im=im;
    });
    wig(prev,dieEnd,3,-1,[st[5].ob,st[5].tob,{cx:dieEnd.x,cy:dieEnd.y+42,rx:mob?84:128,ry:26}]);
    const r=spline(Q);P=r[0];st.forEach(s=>{s.i0=r[1][s.w0];s.i1=r[1][s.w1];s.ion=r[1][s.won];});
    let d='M'+P[0][0].toFixed(1)+' '+P[0][1].toFixed(1);cum=[0];mxx=[P[0][0]];
    for(let j=1;j<P.length;j++){d+='L'+P[j][0].toFixed(1)+' '+P[j][1].toFixed(1);cum[j]=cum[j-1]+Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]);mxx[j]=Math.max(mxx[j-1],P[j][0]);}
    L=cum[cum.length-1];path.setAttribute('d',d);path.setAttribute('stroke','url(#lifeG)');path.setAttribute('stroke-width',mob?3:4);
    path.style.strokeDasharray=L+' '+L;
    dYou.style.transform='translate('+you.x+'px,'+you.y+'px)';
    frame(0,true);
  }
  function idxAt(len){let a=0,b=cum.length-1;while(a<b){const m=(a+b)>>1;if(cum[m]<len)a=m+1;else b=m;}return a;}
  function frame(now,force){
    raf=0;now=now||performance.now();const dt=Math.min(.05,Math.max(.001,(now-lastT)/1000));lastT=now;
    if(seen&&introT<1)introT=cl((now-introAt-250)/1000);const ie=sm(0,1,introT);
    const rc=TR.getBoundingClientRect(),u=cl(-rc.top/Math.max(1,rc.height-VH));
    const tx=lerp(you.x,dieEnd.x,cl((u-.05)/.85));let a=0,b=mxx.length-1;while(a<b){const m=(a+b)>>1;if(mxx[m]<tx)a=m+1;else b=m;}
    const tgt=reduce?L:u<=.05?0:u>=.9?L:cum[a];
    if(force||reduce)cur=tgt;else{cur+=(tgt-cur)*(1-Math.exp(-dt*6));if(Math.abs(tgt-cur)<.6)cur=tgt;}
    path.style.strokeDashoffset=(L-cur).toFixed(1);
    const k=idxAt(cur),pt=P[k],pT=reduce?u*(SW-W):Math.min(SW-W,Math.max(0,mxx[k]-W*(W<820?.5:.6)));
    if(force||reduce)px=pT;else{px+=(pT-px)*(1-Math.exp(-dt*9));if(Math.abs(pT-px)<.3)px=pT;}
    pan.style.transform='translate3d('+(-px).toFixed(1)+'px,0,0)';
    const dx=Math.min(dieEnd.x,px+W-EDGE);
    dDie.style.transform='translate('+dx.toFixed(1)+'px,'+dieEnd.y.toFixed(1)+'px)';dDie.style.opacity=sm(.7,1,introT).toFixed(2);
    str.setAttribute('x1',you.x+16);str.setAttribute('y1',you.y);str.setAttribute('x2',lerp(you.x+16,dx-16,ie));str.setAttribute('y2',you.y);str.style.opacity=(.5*(1-sm(.03,.12,u))).toFixed(2);
    intro.style.opacity=(sm(.7,1,introT)*(1-sm(.02,.08,u))).toFixed(2);
    const f=cl((pt[0]-you.x)/(dieEnd.x-you.x));let c=STOPS[0][1];
    for(let i=1;i<STOPS.length;i++)if(f<=STOPS[i][0]){const A=STOPS[i-1],B=STOPS[i],g=(f-A[0])/(B[0]-A[0]);c=A[1].map((v,j)=>Math.round(lerp(v,B[1][j],g)));break;}
    tip.style.transform='translate('+pt[0].toFixed(1)+'px,'+pt[1].toFixed(1)+'px)';tip.style.opacity=cur>4&&cur<L-4?1:0;tip.style.background='rgb('+c+')';tip.style.boxShadow='0 0 0 7px rgba('+c+',.18)';
    st.forEach(q=>{q.im.classList.toggle('on',k>=q.ion);q.tx.classList.toggle('on',k>=q.i0+((q.ion-q.i0)>>1));});
    dDie.classList.toggle('hit',cur>=L-6);
    if(cur!==tgt||px!==pT||(seen&&introT<1))raf=requestAnimationFrame(frame);
  }
  const kick=()=>{if(!raf)raf=requestAnimationFrame(frame);};
  addEventListener('scroll',kick,{passive:true});
  const re=()=>{if(S.clientWidth&&S.clientWidth!==lastW){lastW=S.clientWidth;build();}};
  addEventListener('resize',re);addEventListener('hashchange',()=>setTimeout(re,60));
  if(!reduce)new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){seen=true;introAt=performance.now();o.disconnect();kick();}},{threshold:.4}).observe(S);
  lastW=S.clientWidth;build();kick();window.__life={get s(){return{cur,L,SW,W,px}}};
})();
