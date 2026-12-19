/* Shared, client-side planning tools. Quote amounts never enter the enquiry. */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const us = document.documentElement.lang === 'en-US';
  const currency = us ? 'USD' : 'GBP';
  const money = new Intl.NumberFormat(us ? 'en-US' : 'en-GB', {style:'currency', currency});
  const form = el('brief');
  const fields = form.elements;
  const status = el('response');
  const button = form.querySelector('button[type=submit]');
  const mail = el('mail');
  const chat = document.createElement('button');
  chat.type = 'button';
  chat.className = 'arrow';
  chat.textContent = 'Continue in chat';
  chat.hidden = true;
  chat.addEventListener('click', () => window.JeevanDesk.open());
  status.after(chat);
  let revision = 0;
  let pending = false;
  const view = document.body.dataset.view;
  const menu = document.querySelector('.menu');
  menu?.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', event => {
    if (menu && (!menu.contains(event.target) || event.target.closest('a'))) menu.open = false;
  });
  // Keep existing links into the previous hash-based navigation working.
  const base = us ? '/us/' : '/';
  const redirects = {journeys:'experiences/',membership:'membership/',how:'how-it-works/',faq:'faq/',manifesto:'manifesto/'};
  const fragment = location.hash.slice(1);
  if (view === 'home' && Object.prototype.hasOwnProperty.call(redirects, fragment)) {
    location.replace(base + redirects[fragment]);
    return;
  }
  if (view === 'home' && ['privacy','terms'].includes(fragment)) {
    location.replace('/' + fragment + '/');
    return;
  }
  const params = new URLSearchParams(location.search);
  const guide = Array.from(form.querySelectorAll('[name=guide]')).find(input => input.value === params.get('guide'));
  if (guide) {
    guide.closest('label').hidden = false;
    guide.checked = true;
  }
  // An itinerary is a preview until the traveler makes a choice.
  let selection = '';
  function showChoice(choice) {
    selection = choice;
    const picked = el('picked');
    picked.hidden = !choice;
    picked.textContent = choice;
    if (choice) {
      const change = document.createElement('a');
      change.href = view === 'destinations' ? '#finder' : '#route';
      change.textContent = 'Change';
      picked.append(change);
    }
    if (el('copied')) el('copied').textContent = '';
  }
  if (view === 'home') {
    const idea = params.get('idea');
    if (idea && idea.length <= 90) fields.place.value = idea;
  }
  if (view === 'destinations') {
    const finder = document.querySelector('.finder');
    const cards = Array.from(document.querySelectorAll('.tripcard'));
    const interests = Array.from(el('wants').querySelectorAll('input'));
    if (params.has('interest')) interests.forEach(box => { box.checked = params.getAll('interest').includes(box.value); });
    const limit = el('length');
    if (Array.from(limit.options).some(o => o.value === params.get('days'))) limit.value = params.get('days');
    const label = key => ({
      wildlife:'Wildlife & nature',food:'Food & local life',beach:'Time by the sea',
      history:'History & culture',outdoors:'The great outdoors',photography:'Photography',winter:'Snow & winter'
    })[key];
    function rank(changed) {
      const wish = interests.filter(input => input.checked).map(input => input.value);
      const days = Number(limit.value);
      const candidates = cards.map(card => {
        const tags = card.dataset.tags.split(' ');
        return {card, days:Number(card.dataset.days), matched:wish.filter(tag => tags.includes(tag))};
      }).filter(x => !days || x.days <= days);
      const best = Math.max(0,...candidates.map(x => x.matched.length));
      const matches = candidates.filter(x => x.matched.length === best);
      const exact = best === wish.length;
      for (const card of cards) {
        const match = matches.find(x => x.card === card);
        card.hidden = !match;
        const line = card.querySelector('.matches');
        line.hidden = !match || exact || !best;
        if (!line.hidden) line.textContent = 'Includes ' + match.matched.map(label).join(' · ');
      }
      const count = matches.length;
      const title = !exact ? (best ? 'Closest matches' : 'Trips that fit your time')
        : wish.length || days ? (count === 1 ? 'One matching itinerary' : count + ' matching itineraries') : 'All '+cards.length+' itineraries';
      el('result-title').textContent = title;
      const criteria = [...wish.map(label),days ? 'Up to ' + days + ' days' : 'Any length'].join(' · ');
      const message = exact ? 'Allow extra time for flights.' : best ? 'These trips match ' + best + ' of your ' + wish.length + ' interests. We can adapt the rest.' : 'These trips only match the time you have. Try a longer stay or ask us to shorten another route.';
      el('match').textContent = criteria + '. ' + message;
      if (el('adapt') && el('finder-plan')) {
        el('adapt').hidden=exact;
        el('finder-plan').hidden=!exact;
      }
      showChoice(wish.length || days ? criteria : '');
      if (changed) edited();
      if (changed) {
        const url = new URL(location.href);
        url.searchParams.delete('interest');
        for (const key of wish) url.searchParams.append('interest',key);
        if (days) url.searchParams.set('days',days);
        else url.searchParams.delete('days');
        url.hash = 'results';
        history.replaceState(null,'',url);
      }
    }
    el('clear').addEventListener('click', () => {
      interests.forEach(input => {input.checked = false;});
      limit.value = '0';
      rank(true);
    });
    finder.addEventListener('change', () => rank(true));
    finder.hidden = false;
    rank(false);
  }
  if (!['home','destinations','japan','compare','moment'].includes(view)) {
    const chooser = document.querySelector('.chooser');
    const options = Array.from(chooser.querySelectorAll('input'));
    const ideas = Array.from(document.querySelectorAll('.idea'));
    const requested = params.get('interest');
    const selected = options.find(option => option.value === requested);
    if (selected) selected.checked = true;
    function adapt() {
      const index = options.findIndex(option => option.checked);
      ideas.forEach((idea,n) => { idea.hidden = n !== Math.max(0, index); });
      const preview = el('preview-label');
      if (preview) preview.hidden = index >= 0;
      showChoice(index < 0 ? '' : ideas[index].querySelector('b').textContent);
      edited();
    }
    chooser.hidden = false;
    chooser.addEventListener('change',adapt);
    adapt();
    el('share').hidden = el('print').hidden = false;
    el('print').addEventListener('click', () => window.print());
    el('share').addEventListener('click', async () => {
      const link = new URL(location.pathname,location.origin);
      if (selection) link.searchParams.set('interest',options.find(input => input.checked).value);
      link.hash = 'route';
      try {
        await navigator.clipboard.writeText(link.href);
        el('copied').textContent = selection ? 'Link copied with your chosen activity. Your contact details stay private.' : 'Itinerary link copied. Your contact details stay private.';
      } catch {
        el('copied').textContent = 'Copy this route link: ' + link.href;
      }
    });
  }

  if (view === 'japan') {
    const chooser = document.querySelector('.chooser');
    const focusText = {
      tea: el('kyoto').textContent,
      craft: 'Take a morning for the pottery shops around Kiyomizu. If you want a hands-on workshop, check which pieces can come home with you and which would need to be fired and shipped.',
      apart: 'Give each other the morning off. One of you can join a cooking lesson while the other explores the bookshops. Agree a lunch spot before you head out and keep the afternoon for the two of you.'
    };
    chooser.querySelectorAll('input').forEach(radio => {
      if (params.get(radio.name) === radio.value) radio.checked = true;
    });
    const current = name => chooser.querySelector('input[name="' + name + '"]:checked')?.value;
    function updateRoute() {
      const extra = current('pace') === 'osaka';
      const day = current('focus') || 'tea';
      el('d1').textContent = extra ? 'Days 1–4 · 4 nights' : 'Days 1–5 · 5 nights';
      el('d2').textContent = extra ? 'Days 5–6 · 2 nights' : 'Days 6–7 · 2 nights';
      el('d3').textContent = extra ? 'Days 7–11 · 5 nights' : 'Days 8–13 · 6 nights';
      el('osaka').hidden = !extra;
      el('kyoto').textContent = focusText[day];
      el('uji').hidden = day !== 'tea';
      el('summary').querySelector('b').textContent = extra ? '13 nights · 4 bases · 3 hotel changes' : '13 nights · 3 bases · 2 hotel changes';
      el('summary').querySelector('p').textContent = extra
        ? 'Trade one night each in Tokyo and Kyoto for two evenings in Osaka. You’ll unpack once more and finish closer to Kansai International.'
        : 'Stay in Kyoto for six nights. You keep a spare morning in Tokyo and a day in Kyoto without another check-in.';
      el('intro').textContent = extra
        ? 'Four nights in Tokyo, two in a hot spring inn, five in Kyoto and two in Osaka. Finish the trip with two evenings for exploring the city’s food scene.'
        : el('intro').dataset.original;
      const pace = current('pace') && (extra ? 'Tokyo 4, Hakone 2, Kyoto 5, Osaka 2 nights' : 'Tokyo 5, Hakone 2, Kyoto 6 nights');
      const interest = current('focus') && ({tea:'Tea in Uji', craft:'Artisan studios', apart:'Different interests'})[day];
      showChoice([pace,interest].filter(Boolean).join(' · '));
    }
    el('intro').dataset.original = el('intro').textContent;
    chooser.hidden = false;
    chooser.addEventListener('change', updateRoute);
    updateRoute();
    el('share').hidden = el('print').hidden = false;
    el('print').addEventListener('click', () => window.print());
    el('share').addEventListener('click', async () => {
      const link = new URL(location.pathname, location.origin);
      if (current('pace')) link.searchParams.set('pace',current('pace'));
      if (current('focus')) link.searchParams.set('focus',current('focus'));
      link.hash = 'route';
      try {
        await navigator.clipboard.writeText(link.href);
        el('copied').textContent = 'Itinerary link copied. Your contact details stay private.';
      } catch {
        el('copied').textContent = 'Copy this route link: ' + link.href;
      }
    });
  }

  if (view === 'compare') {
    const calc = el('compare');
    const parts = calc.elements;
    const isValid = field => field.validity.valid && (field.value === '' || Number.isFinite(field.valueAsNumber));
    const format = cents => money.format(cents / 100);
    function total(k) {
      const inputs = ['base','air','ride','extras'].map(name => parts[name + k]);
      if (!isValid(parts.people) || !inputs.every(isValid)) return null;
      const [cost,air,ride,extras] = inputs.map(field => Math.round(Number(field.value) * 100));
      return cost * (parts['basis' + k].value === 'person' ? Number(parts.people.value) : 1) + air + ride + extras;
    }
    function recalculate() {
      const a = total('A'), b = total('B');
      el('totalA').textContent = a === null ? '—' : format(a);
      el('totalB').textContent = b === null ? '—' : format(b);
      el('difference').textContent = (a === null || b === null)
        ? 'Enter both prices and a valid party size. Use positive amounts or zero, with up to two decimal places.'
        : a === b ? 'Both quotes come to ' + format(a) + '. Compare the inclusions and change terms.'
        : 'Quote ' + (a < b ? 'A' : 'B') + ' is ' + format(Math.abs(a - b)) + ' lower for the whole party on the figures entered.';
    }
    calc.hidden = false;
    calc.addEventListener('submit', event => event.preventDefault());
    calc.addEventListener('input',recalculate);
    calc.addEventListener('change',recalculate);
    calc.addEventListener('reset', () => setTimeout(recalculate,0));
    el('example').hidden = false;
    el('example').addEventListener('click', () => {
      if (Array.from(calc.querySelectorAll('.money input')).some(input => input.value !== '') &&
          !window.confirm('Replace your figures with the worked example?')) return;
      calc.reset();
      parts.baseA.value = us ? '8500' : '6500';
      parts.baseB.value = us ? '7600' : '5800';
      parts.airB.value = us ? '2200' : '1800';
      recalculate();
      el('difference').focus({preventScroll:true});
      el('difference').scrollIntoView({block:'center'});
    });
  }

  fields.reply.placeholder = 'Email preferred';
  fields.reply.autocomplete = 'email';
  form.querySelector('.fine')?.prepend('With a phone number, check chat in this browser for your reply. ');
  function note(message, error) {
    status.textContent = message;
    status.classList.toggle('error', !!error);
    status.focus();
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.website.value || pending || button.hidden) return;
    const val = key => fields[key].value.trim();
    const name = val('first'), contact = val('reply'), place = val('place');
    if (!name || !place) return note('Add a first name and a destination or idea.',true);
    if (!/^[^\s@<>,;:"\\]+@[^\s@<>,;:"\\]+\.[^\s@<>,;:"\\]+$/.test(contact) && !(/^\+?[\d\s().-]+$/.test(contact) && /^\d{9,15}$/.test(contact.replace(/\D/g,'')))) {
      return note('Check the email address or phone number so we can reply.',true);
    }
    const data = {
      name, contact, plan:us ? 'A taste (US)' : 'A taste', time:val('dates') || 'Flexible', who:val('party'),
      place, budget:val('budget'), deadline:val('deadline'), airport:val('airport'),
      feel:'', wish:[place, form.dataset.moment, selection, guide?.checked && 'Guide: ' + guide.closest('label').querySelector('span').textContent, val('wish'), val('budget') && 'Party budget (' + currency + '): ' + val('budget'),
        val('airport') && 'From ' + val('airport'), val('deadline') && 'Decision by ' + val('deadline'),
        val('heard') && 'Source reported by customer: ' + val('heard'),
        val('reference') && 'Comparison or referral: ' + val('reference'),
        'Free idea via ' + view, window.JeevanRoute?.via && 'Shared link: ' + window.JeevanRoute.via].filter(Boolean).join(' | ')
    };
    const submitted = revision;
    pending = true;
    chat.hidden = true;
    button.disabled = true;
    mail.hidden = true;
    mail.removeAttribute('href');
    status.classList.remove('error');
    status.textContent = 'Saving your request…';
    try {
      const receipt = await window.JeevanDesk.submit(data);
      if (!/^JV-[A-Z0-9-]{4,32}$/.test(receipt?.ref)) throw new Error('Missing reference');
      const saved = 'Request saved · ' + receipt.ref + '. ';
      chat.hidden = false;
      if (submitted !== revision) {
        note(saved + 'Your latest edits haven’t been sent. Send them now or add a note in chat.');
        return;
      }
      button.hidden = true;
      note(saved + (contact.includes('@')
        ? 'We’ll email your free trip idea. You can add details in chat.'
        : 'Check chat in this browser for your free idea. You can add an email address in chat too.'));
    } catch {
      const content = [data.plan, data.wish, data.time, data.who, data.name, data.contact].join('\n');
      mail.href = 'mailto:hello@tryjeevan.com?subject=Free%20trip%20idea' +
        (submitted === revision ? '&body=' + encodeURIComponent(content) : '');
      mail.hidden = false;
      note('We couldn’t confirm receipt. Your answers are still here. Try again or email hello@tryjeevan.com.',true);
    } finally {
      pending = false;
      button.disabled = false;
    }
  });
  function edited() {
    revision++;
    if (pending) return;
    mail.hidden = true;
    mail.removeAttribute('href');
    chat.hidden = true;
    button.hidden = false;
    status.textContent = '';
    status.classList.remove('error');
  }
  form.addEventListener('input', edited);
  if (view === 'japan') document.querySelector('.chooser').addEventListener('change',edited);
  form.hidden = false;
})();

