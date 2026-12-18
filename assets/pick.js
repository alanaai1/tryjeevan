// The shortlist stays on this device. Only whitelisted answer IDs enter a shared URL.
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const items = JSON.parse(get('choices').textContent);
  const us = document.documentElement.lang === 'en-US', home = us ? '/us/' : '/';
  const questions = [
    ['What would you get up early for?', 'Pick the one you’d tell a friend about over dinner.', [
      ['sea','A swim before breakfast','coast'], ['food','A market stall with a line out front','thailand'],
      ['wild','A glimpse of wildlife','kenya'], ['walk','A trail with a view','canada'],
      ['history','An old town before the crowds','peru']]],
    ['When can you get away?', 'We’ll pick a month within your window. A little flexibility helps.', [
      ['mar','March to May','italy'],['jun','June to August','lake'],['sep','September to November','karst'],
      ['dec','December to February','finland'],['any','My dates are open','karst']]],
    ['How long have you got?', 'Count days at your destination. Leave the flights there and back out of it.', [
      ['5','Up to five days','tokyo'],['7','Up to a week','portugal'],['10','Up to ten days','costa-rica'],
      ['14','Two weeks or more','japan'],['any','I’m flexible','kenya']]],
    ['How full is a perfect day?', 'You can always change your mind.', [
      ['1','One good table and nowhere else to be','greece'],
      ['2','A plan for the morning, then we’ll see','crater'],
      ['3','Out early, home in time for dinner','peru']]]
  ];
  const panel=get('pick-panel'), picture=get('pick-photo'), caption=get('pick-caption');
  const byId = id => items.find(t => t.id === id);
  const seasons = {mar:[3,4,5],jun:[6,7,8],sep:[9,10,11],dec:[12,1,2],any:[]};
  const months = 'January February March April May June July August September October November December'.split(' ');
  const keys = ['wish','season','time','tempo'];
  const setImg = t => {
    if (picture.getAttribute('src')===t.pic) return;
    picture.alt=t.alt;
    picture.src=t.pic;
    caption.textContent=t.location;
  };
  function rank([wish,season,time,tempo]) {
    const window = seasons[season];
    return items.filter(t => (time==='any'||t.days<=Number(time)) &&
      (!window.length||window.some(m=>t.months.includes(m))) && t.tags.includes(wish))
      .map(t=> {
        const close = t.days/(Number(time)||12);
        const inSeason = window.includes(t.months[0]) ? 0.5 : 0;
        const score = (t.tags[0]===wish?3:0) + 4*close + 4-2*Math.abs(Number(tempo)-t.pace) + inSeason;
        return {...t,score};
      }).sort((a,b)=>b.score-a.score);
  }
  let answers = [], chosen;
  const title = (s) => '<h2 tabindex="-1" id="pick-question">'+s+'</h2>';
  function sync(url) {
    document.querySelectorAll('a[data-edition],a.switch[hreflang]').forEach(a=>{
      const link=new URL(a.href);
      link.search=url.search;
      a.href=link.href;
    });
  }
  function selectedUrl() {
    const url=new URL(location.href);
    url.search='';url.hash='';
    answers.forEach((a,i)=>url.searchParams.set(keys[i],a));
    if (chosen) url.searchParams.set('pick',chosen.id);
    return url;
  }
  function save() {
    const url=selectedUrl();
    history.pushState(null,'',url);
    sync(url);
    render(true);
  }
  function restore(focus) {
    const url=new URL(location.href);
    answers=[];chosen=null;
    for (const [i,key] of keys.entries()) {
      const value=url.searchParams.get(key);
      if (!questions[i][2].some(c=>c[0]===value)) break;
      answers.push(value);
    }
    if (answers.length===questions.length) {
      const matches=rank(answers);
      chosen=matches.find(x=>x.id===url.searchParams.get('pick'))||matches[0];
      if(!chosen) answers=[];
    }
    sync(selectedUrl());render(focus);
  }
  const button = (id,text) => '<button type="button" id="'+id+'" class="pick-quiet">'+text+'</button>';
  function step(n) {
    const [question,sub,options]=questions[n];
    setImg(byId(n===0?'coast':questions[0][2].find(c=>c[0]===answers[0])[2]));
    panel.innerHTML='<div class="pick-line"><span class="j-label">'+(n+1)+' &nbsp; / &nbsp; 4</span><div class="pick-meter"><i style="width:'+25*(n+1)+'%"></i></div></div>'+
      title(question)+'<p>'+sub+'</p><div class="pick-options">'+options.map(([id,label])=>
      '<button type="button" data-option="'+id+'">'+label+'<span aria-hidden="true">→</span></button>').join('')+'</div><div class="pick-controls">'+
      (n?button('pick-back','Back'):button('pick-lucky','Surprise me'))+(n?button('pick-reset','Start again'):'<span>No email needed</span>')+'</div>';
    panel.querySelectorAll('[data-option]').forEach((el,i)=>{
      const [id,,photo]=options[i];
      if(!n) for(const ev of ['mouseenter','focus']) el.addEventListener(ev,()=>setImg(byId(photo)));
      el.onclick=()=>{
        answers.push(id);
        if(answers.length===4) chosen=rank(answers)[0];
        save();
      };
    });
    if(n) get('pick-back').onclick=()=>{answers.pop();save();};
    else get('pick-lucky').onclick=()=>{
      chosen=items[Math.floor(Math.random()*items.length)];
      answers=[chosen.tags[0],'any','any',String(chosen.pace)];save();
    };
  }
  const headerPlan = get('nav')?.querySelector('.jv-plan');
  const initialPlan = headerPlan?.href;
  function result() {
    const t=chosen;
    const [,season,time,tempo]=answers;
    const ideal=(seasons[season].length?seasons[season]:t.months).find(m=>t.months.includes(m));
    const month=months[(t.months.find(m=>seasons[season].includes(m))||ideal)-1];
    const related = {phuket:'Explore more beach trips',karst:'See our coastal Vietnam trip'};
    const route = related[t.id] || (t.route ? 'See the '+t.route+'-day itinerary' : (t.sample?'Explore the longer route':'Explore this experience'));
    const text = t.location+' · '+t.title+' · '+t.days+' days in '+month+' · '+['','slow pace','free afternoons','active days'][+tempo];
    const plan = t.id==='phuket'||t.id==='beach'||t.id==='greece'||t.id==='cape-town'||t.id==='portugal';
    const story=plan?'five-places-to-slow-down-together':'five-travel-upgrades-worth-paying-for';
    const storyTitle=plan?'Five places to slow down together':'Five travel upgrades worth paying for';
    const guide='<a href="'+(t.guide?'/guides/'+t.guide:'/inspiration/'+story)+'/'+(us?'':'?market=uk')+'">'+(t.guideTitle||storyTitle)+'</a>';
    const others=rank(answers).filter(x=>x.id!==t.id);
    const seen = new Set([t.location]);
    const unique = others.filter(x=>{if(seen.has(x.location))return false;seen.add(x.location);return true;});
    const next=unique.concat(others.filter(x=>!unique.includes(x))).slice(0,2);
    const aim = ['','An easy pace','A little room for spontaneity','Full days out'][+tempo];
    const tip = t.hint;
    setImg(t);
    if (headerPlan) {
      const next = new URL(initialPlan);
      next.searchParams.set('idea',text);
      headerPlan.href=next.href;
    }
    panel.innerHTML='<div class="pick-line"><span class="j-label">Our pick &nbsp; / &nbsp; '+t.location+'</span>'+button('pick-reset','Start again')+'</div>'+
      title(t.title)+'<p class="pick-tag">'+t.days+' days in '+month+' &nbsp; · &nbsp; '+aim+'</p><p>'+t.desc+'</p>'+
      '<p class="pick-tip"><b>Our advice</b> '+tip+'</p>'+
      '<details class="pick-plan" style="margin:0 0 1.5rem;border-block:1px solid #c4cfca;padding:0"><summary style="font-weight:600;font-size:1rem;padding:13px 0;cursor:pointer">How we’d spend '+t.days+' days</summary><p style="font-size:1rem;margin:0 0 16px">'+t.split+'</p></details><p class="pick-handover">We can plan this around your dates, from the first flight to the last ride home. One idea is free. Full planning and booking come with <a href="'+home+'membership/">membership</a>.</p><div class="pick-cta"><a class="button" href="'+home+'?idea='+encodeURIComponent(text)+'#start">Get my free trip idea</a>'+
      '<a href="'+home+t.path+'">'+route+'</a></div><div class="pick-controls">'+button('pick-edit','Edit answers')+button('pick-share','Copy this pick')+'</div>'+
      '<span id="pick-status" role="status"></span>';
    get('pick-extras').innerHTML=(guide?'<div class="pick-guide"><span class="j-label">'+(t.guide?'Before you book':'More inspiration')+'</span>'+guide+'</div>':'')+
      (next.length?'<div class="pick-others"><h2>Also worth a look</h2>'+next.map(x=>'<button type="button" data-swap="'+x.id+'"><img src="'+x.pic+'" alt="" loading="lazy"><span><b>'+x.location+' · '+x.days+' days</b>'+x.title+' →</span></button>').join('')+'</div>':'');
    get('pick-extras').querySelectorAll('[data-swap]').forEach(el=>el.onclick=()=>{chosen=byId(el.dataset.swap);save();});
    get('pick-edit').onclick=()=>{
      const block = get('pick-extras');
      block.innerHTML='<div class="pick-options edit"><h2 tabindex="-1">Change an answer</h2>'+answers.map((a,i)=>'<button data-edit="'+i+'">'+questions[i][2].find(c=>c[0]===a)[1]+'<span>Change</span></button>').join('')+'</div>';
      block.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{chosen=null;answers=answers.slice(0,+b.dataset.edit);save();});
      block.querySelector('h2').focus();
      block.scrollIntoView({block:'nearest'});
    };
    get('pick-share').onclick=async()=>{
      const status=get('pick-status');
      try {await navigator.clipboard.writeText(selectedUrl().href);status.textContent='Link copied. Send it to your travel companion.';}
      catch {const input=document.createElement('input');input.readOnly=true;input.value=selectedUrl().href;input.setAttribute('aria-label','Link to this trip');status.replaceChildren(input);input.select();}
    };
  }
  function render(focus) {
    get('pick-extras').replaceChildren();
    if (chosen) result();
    else {
      if (headerPlan) headerPlan.href=initialPlan;
      step(answers.length);
    }
    if(get('pick-reset')) get('pick-reset').onclick=()=>{chosen=null;answers=[];save();};
    if(focus) {
      get('pick-question').focus({preventScroll:true});
      get('picker').scrollIntoView({block:'start'});
    }
  }
  window.addEventListener('popstate',()=>restore(true));
  restore(false);
})();
