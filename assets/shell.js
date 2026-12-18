// Each menu is a native disclosure. Keep the same links accessible without JS.
(() => {
  'use strict';
  const header = document.querySelector('.jv-head');
  if (!header) return;
  const items = [...header.querySelectorAll('details')];
  function close(except) {
    for (const item of items) if (item !== except) item.open = false;
  }
  header.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = items.find(item => item.open);
    if (open) { close(); open.querySelector('summary').focus(); }
  });
  document.addEventListener('click', e => close(e.target.closest('a') ? null : e.target.closest('.jv-head details')));
  document.addEventListener('focusin', e => close(e.target.closest('.jv-head details')));
  matchMedia('(max-width:965px)').addEventListener('change', () => close());

  const skip = document.querySelector('.jv-skip');
  if (skip) skip.addEventListener('click', e => {
    const page = document.querySelector('main.page.on');
    if (page) {
      e.preventDefault();
      page.tabIndex = -1;
      page.focus({preventScroll:true});
      page.scrollIntoView();
    }
  });
  // Shared guides and policies have one canonical URL. Carry only the market,
  // without cookies, saved form data or location-based redirects.
  const shared = header.dataset.shared === 'true';
  const market = new URLSearchParams(location.search).get('market');
  const uk = shared ? market === 'uk' : header.dataset.market === 'uk';
  if (shared && uk) {
    document.querySelectorAll('a[data-pick]').forEach(a => { a.textContent = 'Pick a holiday for me'; });
    document.querySelectorAll('a[data-local]').forEach(a => {
      a.setAttribute('href', a.getAttribute('href').replace(/^\/us\//, '/'));
    });
    header.querySelector('.jv-market span').textContent = 'UK';
    header.querySelector('.jv-market summary').setAttribute('aria-label','Change region, United Kingdom');
    header.querySelectorAll('[data-edition]').forEach(a => {
      if (a.dataset.edition === 'uk') a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
  }
  if (uk) {
    for (const a of document.querySelectorAll('a[href^="/guides/"],a[href^="/inspiration/"],a[href^="/terms/"],a[href^="/privacy/"]')) {
      if (a.hasAttribute('data-edition')) continue;
      const url = new URL(a.href);
      url.searchParams.set('market','uk');
      a.href = url.href;
    }
  }
  // Preserve only non-personal choices on the corresponding regional page.
  if (!shared) {
    document.querySelectorAll('a[data-edition],a.switch[hreflang]').forEach(a => {
      const dest = new URL(a.href), from = new URLSearchParams(location.search);
      for (const key of ['interest','days','pace','focus','guide']) {
        for (const v of from.getAll(key)) {
          if (/^[a-z0-9-]{1,85}$/.test(v)) dest.searchParams.append(key,v);
        }
      }
      a.href = dest.href;
    });
  }
})();
// A public link identifies a creative, never an individual visitor. No browser storage.
(() => {
  'use strict';
  const here=location.pathname;
  const onHub=/^\/go\/(uk\/)?$/.test(here);
  const m=here.match(/^\/go\/(?:uk\/)?(japan|kenya|vietnam|costa-rica|canada|thailand)\/$/);
  const page=onHub?'hub':m?m[1]:'other';
  const params=new URLSearchParams(location.search);
  const isCheck=params.get('check')==='1';
  const off=isCheck||navigator.globalPrivacyControl===true||navigator.doNotTrack==='1';
  const channel={instagram:'ig',tiktok:'tt'}[params.get('utm_source')];
  const code=params.get('via')||(channel?channel+'-'+params.get('utm_content'):'');
  const via=!off&&/^(ig|tt)-(bio|snow|baths|herd|photos|baby|dog|boats|canoe|sunset)$/.test(code)?code:'';
  if(!via&&!onHub&&!m)return;
  const head=document.querySelector('.jv-head');
  const uk=head?.dataset.shared==='true'?params.get('market')==='uk':head?.dataset.market==='uk'||(!head&&document.documentElement.lang==='en-GB');
  const tag=via?'/go/'+(uk?'uk/':'')+via.replace('-','/')+'/':here;
  const once=new Set();
  const count=action=>{
    if(off||once.has(action)||location.hostname!=='tryjeevan.com'||typeof fetch!=='function')return;
    once.add(action);
    try{
      fetch('/api/moments/count',{method:'POST',body:JSON.stringify([uk?'uk':'us',via||'plain',page,action]),credentials:'omit',
        headers:{'Content-Type':'application/json'},referrerPolicy:'no-referrer',cache:'no-store',keepalive:true,mode:'same-origin',redirect:'error'}).catch(()=>{});
    }catch{}
  };
  if(via||isCheck){
    for(const a of document.querySelectorAll('a[href^="/"]')){
      const dest=new URL(a.href);
      if(dest.origin!==location.origin||!dest.pathname.endsWith('/')||/^\/(api|privacy|terms)\//.test(dest.pathname))continue;
      if(via)dest.searchParams.set('via',via);
      if(isCheck)dest.searchParams.set('check','1');
      a.href=dest.href;
    }
  }
  // Keep the customer's own referral answer separate from a link someone could have forwarded.
  window.JeevanRoute={tag,count,via};
  const brief=document.querySelector('form#brief');
  if(brief)brief.addEventListener('input',e=>{if(e.isTrusted&&e.target.name!=='website')count('start')});
  if(page!=='other'){
    const seen=()=>{if(document.visibilityState==='visible'&&!document.prerendering)count('view')};
    seen();document.addEventListener('visibilitychange',seen);
  }
})();

// Private Jeevan chat. Only the secure, server-issued cookie can reopen a conversation.
(() => {
  'use strict';
  if (window.JeevanDesk) return;
  // Keep delivery wording consistent on static and legacy pages.
  for (const block of document.querySelectorAll('#start p,.plan-info p,#p-membership li,#p-faq p')) {
    for (const node of block.childNodes) if (node.nodeType===3) node.data=node.data.replace(/by (?:text or email|email or text)/gi,'by email or in chat');
  }
  const head = document.querySelector('.jv-head');
  const market = (head?.dataset.shared==='true' ? new URLSearchParams(location.search).get('market')==='uk' :
    (head?.dataset.market==='uk' || (!head && document.documentElement.lang==='en-GB'))) ? 'uk' : 'us';
  const page = location.pathname;
  const id = () => crypto.randomUUID();
  let queue = Promise.resolve();
  function serial(work) {
    const pending = queue.then(work);
    queue = pending.catch(()=>{});
    return pending;
  }
  async function api(path, data={}) {
    const c = new AbortController();
    const t = setTimeout(()=>c.abort(),10000);
    try {
      const response = await fetch('/api/desk/'+path,{method:'POST',mode:'same-origin',
        cache:'no-store',credentials:'same-origin',redirect:'error',referrerPolicy:'strict-origin',
        headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:c.signal});
      const result = await response.json();
      if (!response.ok) throw Error(result.error||'unavailable');
      return result;
    } finally { clearTimeout(t); }
  }
  let session = false;
  // Remember only whether this tab has an active chat across page changes.
  const active = () => { try { return sessionStorage.getItem('jv-active')==='1'; } catch { return false; } };
  function remember(value){
    try { if(value) sessionStorage.setItem('jv-active','1'); else sessionStorage.removeItem('jv-active'); } catch {}
  }
  async function save(event) {
    return serial(async()=>{
      if (!session) await api('start');
      let result;
      try { result = await api('send',{market,page:window.JeevanRoute?.tag||page,...event}); }
      catch (e) { session=false; throw e; }
      if (!result.saved || !/^JV-[A-F0-9]{12}$/.test(result.ref)) throw Error('unconfirmed');
      session=true;remember(true);
      if(event.kind==='brief'||event.kind==='chat')window.JeevanRoute?.count(event.kind);
      return result;
    });
  }
  const host=document.createElement('div');
  host.id='jeevan-desk';
  const root=host.attachShadow({mode:'open'});
  const icon=(d,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
  const speech=icon('M20.5 11.6c0 5-3.7 8.4-8.5 8.4-1.5 0-2.9-.3-4.1-.9L3 20.5 4.6 16a8.5 8.5 0 1 1 15.9-4.4Z M8.7 10h6.6m-6.6 3.7h4.2',23);
  const closeIcon=icon('M6 6l12 12M6 18 18 6',23);
  const mark=head?.querySelector('.jv-mark svg')?.cloneNode(true);
  const privacy='/privacy/'+(market==='uk'?'?market=uk':'');
  root.innerHTML=`<link rel="stylesheet" href="/assets/desk.css?v=1">
    <button id="ask" type="button" aria-label="Ask Jeevan" aria-haspopup="dialog">${speech}<span>Ask Jeevan</span></button>
    <dialog aria-labelledby="headline">
      <header><div><h2 id="headline">Ask Jeevan</h2><p>Dot · AI travel assistant · Checks hourly</p></div>
        <button id="close" type="button" aria-label="Close chat" autofocus>${closeIcon}</button></header>
      <div id="scroll">
        <div id="intro"><h3>What are you trying to decide?</h3>
          <p>Tell me what you’d love to do, or where you’re stuck. You can start with just a question.</p>
        </div>
        <div id="quick" hidden><p>Quick answers</p></div>
        <div id="quickAnswer" aria-live="polite"></div>
        <div id="log" role="log" aria-label="Your conversation" aria-live="polite"></div>
        <form id="emailForm" hidden><label for="email">Get replies by email</label>
          <div><input id="email" type="email" required maxlength="125" placeholder="Your email address" autocomplete="email">
          <button>Save</button></div><p id="mailState">For this trip only. No newsletter.</p></form>
      </div>
      <footer>
        <p id="feedback" role="status" hidden></p>
        <div id="tools" hidden><span id="ref"></span><button id="addMail">Add email</button><button id="forget">New chat</button></div>
        <p id="details">Replies appear here in this browser. You can add an email after sending.</p>
        <form id="write"><textarea id="question" rows="1" maxlength="1500" required placeholder="Ask about your trip…" aria-label="Your trip question"></textarea>
          <button id="send" aria-label="Send message">${icon('M12 20V4m-7 7 7-7 7 7',22)}</button></form>
        <p class="small">Leave out health, passport and payment details. <a href="${privacy}">Privacy</a> · <a href="mailto:hello@tryjeevan.com">Email us</a></p>
      </footer>
    </dialog>`;
  if (mark) root.querySelector('header').prepend(mark);
  const get=s=>root.getElementById(s);
  const ask=get('ask'),box=root.querySelector('dialog'),question=get('question'),log=get('log'),scroll=get('scroll');
  host.style.visibility='hidden';
  const css=root.querySelector('link');
  css.onload=()=>host.style.visibility='';
  css.onerror=()=>host.remove();
  document.body.appendChild(host);
  let ref='',events=[],rendered='',readId=0,editKey=id(),emailKey=id(),busy=false;
  function compact(){
    const bar=document.getElementById('mbar');
    const lift=bar && bar.offsetHeight ? bar.offsetHeight : 0;
    ask.style.setProperty('--lift',lift+'px');
    ask.classList.toggle('compact',scrollY>100 || lift>0 || ['#start','#received'].includes(location.hash));
  }
  compact();
  window.addEventListener('scroll',compact,{passive:true});
  window.addEventListener('resize',compact);
  function notice(message='') {
    get('feedback').textContent=message;
    get('feedback').hidden=!message;
  }
  function bottom(){scroll.scrollTop=scroll.scrollHeight;}
  function bubble(container,style,label,value,link) {
    const b=document.createElement('div');b.className='bubble '+style;
    if (label) {
      const tag=document.createElement('p');tag.className='tag';tag.textContent=label;b.append(tag);
    }
    b.append(document.createTextNode(value));
    if (link?.href && /^\/(?!\/)/.test(link.href)) {
      const a=document.createElement('a');a.href=link.href;a.textContent=link.label;b.append(a);
    }
    container.append(b);
    return b;
  }
  function tip(question,previous=[],path=page,region=market){
    try{return window.jeevanTip?.({question,previous,path,market:region});}catch{return null;}
  }
  function showPreview(q) {
    const reply=tip(q);
    if (!reply) return;
    const answer=get('quickAnswer');answer.replaceChildren();
    bubble(answer,'','Quick answer',reply.text,reply);
    for(const b of get('quick').querySelectorAll('button')) b.setAttribute('aria-pressed',String(b.textContent===q));
    bottom();
  }
  const tips=document.createElement('script');
  tips.src='/assets/desk-tips.js?v=2';
  tips.onload=()=>{
    const specific=/^\/(us\/)?(canada|costa-rica|finland|italy|japan|kenya|peru|thailand|vietnam)\/$/.test(page);
    for (const q of [specific?'What would you change about this trip?':'Help me choose a destination','How do I compare two quotes?','How much does planning cost?']) {
      if (!tip(q)) continue;
      const b=document.createElement('button');b.type='button';b.textContent=q;
      b.insertAdjacentHTML('beforeend',icon('M5 12h14m-6-6 6 6-6 6',17));b.addEventListener('click',()=>showPreview(q));
      get('quick').append(b);
    }
    get('quick').hidden=!!ref || !get('quick').querySelector('button');
    if (events.length) {rendered='';paint({events,ref});}
  };
  function paint(result) {
    ref=result.ref||'';remember(!!ref);
    events=result.events;
    const key=ref+'|'+events.length;
    if (rendered===key) return;
    rendered=key;
    get('intro').hidden=!!ref;
    get('quick').hidden=!!ref||!get('quick').querySelector('button');
    get('quickAnswer').hidden=!!ref;
    get('tools').hidden=!ref;
    get('ref').textContent=ref;
    get('details').textContent=ref?'Chat stays on this browser for 7 days after you send.':'Replies appear here in this browser. You can add an email after sending.';
    get('addMail').textContent=events.some(e=>e.kind==='contact'||(e.kind==='brief'&&e.body.includes('your email')))?'Update email':'Add email';
    const previous=[];
    log.replaceChildren();
    for (const e of events){
      if (e.kind==='chat') {
        bubble(log,'user','',e.body);
        const hint=tip(e.body,previous,e.page||'/',e.market||market);
        if (hint) bubble(log,'','Quick answer',hint.text,hint);
        previous.push(e.body);
      } else if(e.kind==='reply') {
        bubble(log,'','Dot · Jeevan',e.body);
      } else bubble(log,'note','',e.body);
    }
    if (ref && events.at(-1)?.kind!=='reply') {
      const urgent = previous.length && /\b(urgent|emergency|danger|stranded|missed my flight|injured)\b/i.test(previous.at(-1));
      bubble(log,'note','',urgent ? 'Saved. This chat is checked hourly. For urgent help, contact local emergency services or your travel provider directly.' : 'Saved for Dot’s next check. You can leave this page and come back later.');
    }
    if (ref) bottom();
    if (!box.open && events.at(-1)?.kind==='reply') {
      ask.classList.add('unread');ask.setAttribute('aria-label','Read the reply from Jeevan');
    }
  }
  async function refresh() {
    const here=++readId;
    try {
      const result=await api('read');
      if (here===readId && Array.isArray(result.events)) {
        paint(result);
        if(get('feedback').dataset.load==='yes'){notice();get('feedback').dataset.load='';}
      }
    } catch {
      if(here===readId && box.open && !busy && get('feedback').hidden){
        notice('Can’t load replies right now. Reopen chat to try again or email us.');get('feedback').dataset.load='yes';
      }
    }
  }
  function open() {
    if (!box.open) box.showModal();
    window.JeevanRoute?.count('open');
    ask.classList.remove('unread');ask.setAttribute('aria-label','Ask Jeevan');
    if (!tips.isConnected) document.head.append(tips);
    if (ref) bottom();
    refresh();
  }
  window.JeevanDesk={open,async submit(data){
    const result=await save({kind:'brief',key:id(),data});
    ref=result.ref;
    refresh();
    return result;
  }};
  ask.onclick=open;
  for (const link of document.querySelectorAll('a[data-ask]')) {
    link.addEventListener('click',event=>{
      if(event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey ||
         event.button>0 || typeof box.showModal!=='function')return;
      event.preventDefault();
      open();
      if (busy) return;
      if (!question.value.trim()) {
        question.value=link.dataset.ask;
        question.oninput();
      }
      question.focus({preventScroll:true});
      question.setSelectionRange(question.value.length,question.value.length);
    });
  }
  get('close').onclick=()=>box.close();
  box.addEventListener('click',e=>{
    if(e.target!==box)return;
    const r=box.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
  });
  box.addEventListener('close',()=>{
    if (location.hash==='#chat') history.replaceState(null,'',location.pathname+location.search);
    compact();
  });
  get('addMail').onclick=()=>{
    get('emailForm').hidden=!get('emailForm').hidden;
    if(!get('emailForm').hidden){bottom();get('email').focus();}
  };
  function lock(v) {
    busy=v;
    for(const el of root.querySelectorAll('form button,#forget,#addMail,textarea,input'))el.disabled=v;
  }
  async function send(contact) {
    const text=question.value.trim();
    if (busy || (!contact&&!text)) return;
    lock(true);get('feedback').dataset.load='';notice('Saving…');
    try {
      const receipt=await save(contact?{kind:'contact',key:emailKey,email:get('email').value.trim()}:{kind:'chat',key:editKey,text});
      ref=receipt.ref;
      if (contact){
        get('email').value='';emailKey=id();get('emailForm').hidden=true;
      } else {
        question.value='';question.style.height='';editKey=id();
      }
      notice('Saved · '+ref);
      await refresh();
      if (ref && rendered.startsWith(ref+'|')) notice();
    } catch (e) {
      notice(e.message==='cookies'?'Allow the chat cookie to save here, or email us instead.':
        e.message==='slow_down'?'Please wait a minute and send again.':
        e.message==='invalid'?'Please check your details and try again.':
        'We couldn’t confirm receipt. Your message is still here. Retry or email us.');
    } finally {lock(false);}
  }
  get('emailForm').onsubmit=e=>{e.preventDefault();send(true);};
  get('write').onsubmit=e=>{e.preventDefault();send(false);};
  get('email').oninput=()=>emailKey=id();
  question.oninput=()=>{editKey=id();question.style.height='auto';question.style.height=question.scrollHeight+'px';};
  question.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer:coarse)').matches){e.preventDefault();send(false);}};
  get('forget').onclick=async()=>{
    if (busy || !confirm('Start a new chat? You’ll lose access to this thread on this browser. Jeevan will still have the request.'))return;
    lock(true);
    try {
      await serial(()=>api('reset'));
      ++readId;session=false;notice();get('quickAnswer').replaceChildren();
      get('emailForm').hidden=true;get('email').value='';question.value='';editKey=id();emailKey=id();
      paint({events:[]});scroll.scrollTop=0;
    } catch {notice('Couldn’t start a new chat. Please try again.');}finally{lock(false);}
  };
  setInterval(()=>{if((box.open||ref)&&!document.hidden&&!busy)refresh();},30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(box.open||ref))refresh();});
  window.addEventListener('hashchange',()=>{compact();if(location.hash==='#chat')open();});
  if(location.hash==='#chat')open();else if (active()) refresh();
})();
