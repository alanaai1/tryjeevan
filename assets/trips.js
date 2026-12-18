/* Shared, client-side planning tools. Quote amounts never enter the enquiry. */
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const us = document.documentElement.lang === 'en-US';
  const currency = us ? 'USD' : 'GBP';
  const money = new Intl.NumberFormat(us ? 'en-US' : 'en-GB', {style:'currency', currency});
  const form = el('brief');
  const fields = form.elements;
  const view = document.body.dataset.view;
  const menu = document.querySelector('.menu');
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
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
  let selection = '';
  if (view === 'home') {
    const idea = new URLSearchParams(location.search).get('idea');
    if (idea && idea.length <= 90) fields.place.value = idea;
  }
  if (view === 'destinations') {
    const finder = document.querySelector('.finder');
    const cards = Array.from(document.querySelectorAll('.tripcard'));
    const interests = Array.from(el('wants').querySelectorAll('input'));
    const group = document.querySelector('.cards');
    function rank() {
      const wish = interests.filter(input => input.checked).map(input => input.value);
      const days = Number(el('length').value);
      const sorted = cards.map(card => {
        const tags = card.dataset.tags.split(' ');
        const score = wish.filter(tag => tags.includes(tag)).length;
        return {card,score, fits:!days || Number(card.dataset.days) <= days};
      }).sort((a,b) => Number(b.fits) - Number(a.fits) || b.score - a.score);
      const exact = sorted.filter(x => x.fits && x.score === wish.length);
      for (const item of sorted) {
        item.card.hidden = exact.length ? !exact.includes(item) : !item.fits;
        group.appendChild(item.card);
      }
      const message = !exact.length
        ? 'No route fits every interest in that time. Showing the closest options within your trip length. Ask us to adapt one.'
        : exact.length === 1 ? 'One itinerary matches.' : exact.length + ' itineraries match.';
      el('match').textContent = message + ' Allow extra time for flights.';
    }
    el('clear').addEventListener('click', () => {
      interests.forEach(input => {input.checked = false;});
      el('length').value = '0';
      rank();
    });
    finder.addEventListener('change',rank);
    finder.hidden = false;
    rank();
  }
  if (!['home','destinations','japan','compare'].includes(view)) {
    const chooser = document.querySelector('.chooser');
    const options = Array.from(chooser.querySelectorAll('input'));
    const ideas = Array.from(document.querySelectorAll('.idea'));
    const requested = new URLSearchParams(location.search).get('interest');
    const selected = options.find(option => option.value === requested);
    if (selected) selected.checked = true;
    function adapt() {
      let index = options.findIndex(option => option.checked);
      if (index < 0) index = 0;
      ideas.forEach((idea,n) => { idea.hidden = n !== index; });
      selection = ideas[index].querySelector('b').textContent;
      el('picked').textContent = fields.place.value + ' · ' + selection;
      el('copied').textContent = '';
      edited();
    }
    chooser.hidden = false;
    chooser.addEventListener('change',adapt);
    adapt();
    el('share').hidden = el('print').hidden = false;
    el('print').addEventListener('click', () => window.print());
    el('share').addEventListener('click', async () => {
      const link = new URL(location.pathname,location.origin);
      link.searchParams.set('interest',options.find(input => input.checked).value);
      link.hash = 'route';
      try {
        await navigator.clipboard.writeText(link.href);
        el('copied').textContent = 'Link copied with your chosen activity. Your enquiry details stay private.';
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
    const params = new URLSearchParams(location.search);
    chooser.querySelectorAll('input').forEach(radio => {
      if (params.get(radio.name) === radio.value) radio.checked = true;
    });
    const current = name => chooser.querySelector('input[name="' + name + '"]:checked').value;
    function updateRoute() {
      const extra = current('pace') === 'osaka';
      const day = current('focus');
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
      selection = (extra ? 'Tokyo 4, Hakone 2, Kyoto 5, Osaka 2' : 'Tokyo 5, Hakone 2, Kyoto 6') + ' nights · ' +
        ({tea:'Tea in Uji', craft:'Artisan studios', apart:'Different interests'})[day];
      el('picked').textContent = 'Your route · ' + selection;
      el('copied').textContent = '';
    }
    el('intro').dataset.original = el('intro').textContent;
    chooser.hidden = false;
    chooser.addEventListener('change', updateRoute);
    updateRoute();
    el('share').hidden = el('print').hidden = false;
    el('print').addEventListener('click', () => window.print());
    el('share').addEventListener('click', async () => {
      const link = new URL(location.pathname, location.origin);
      link.searchParams.set('pace',current('pace'));
      link.searchParams.set('focus',current('focus'));
      link.hash = 'route';
      try {
        await navigator.clipboard.writeText(link.href);
        el('copied').textContent = 'Route copied. The link only includes your pace and Kyoto activity.';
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

  // Same A taste Google Form and regional plan convention as the membership pages.
  const sheet = {"url": "https://docs.google.com/forms/d/e/1FAIpQLSfYg2KRhZKLrRndNoDxlwcCVD7AHPvt6hu9T3rZGKIL33V1Gg/formResponse", "fields": {"name": "entry.1282483086", "contact": "entry.66497721", "plan": "entry.2066754497", "feel": "entry.509969792", "time": "entry.1983410711", "who": "entry.1228722664", "wish": "entry.681106568"}};
  const status = el('response');
  const button = form.querySelector('button[type=submit]');
  function note(message, error) {
    status.textContent = message;
    status.classList.toggle('error', !!error);
    status.focus();
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (fields.website.value || button.disabled) return;
    const val = key => fields[key].value.trim();
    const name = val('first'), contact = val('reply'), place = val('place');
    if (!name || !place) return note('Add a first name and a destination or idea.',true);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact) && !(/^\+?[\d\s().-]+$/.test(contact) && /^\d{9,15}$/.test(contact.replace(/\D/g,'')))) {
      return note('Check the email address or phone number so we can reply.',true);
    }
    const data = {
      name, contact, plan:us ? 'A taste (US)' : 'A taste', time:val('dates') || 'Flexible', who:val('party'),
      feel:'', wish:[place, selection, val('wish'), val('budget') && 'Party budget (' + currency + '): ' + val('budget'),
        val('airport') && 'From ' + val('airport'), val('deadline') && 'Decision by ' + val('deadline'),
        val('heard') && 'Source reported by customer: ' + val('heard'),
        val('reference') && 'Comparison or referral: ' + val('reference'),
        'Free idea via ' + view].filter(Boolean).join(' | ')
    };
    const body = new URLSearchParams();
    for (const [key,id] of Object.entries(sheet.fields)) body.append(id,data[key] || '');
    button.disabled = true;
    const mail = el('mail');
    const content = [data.wish, data.time, data.who, data.name, data.contact].join('\n');
    mail.href = 'mailto:hello@tryjeevan.com?subject=Free%20trip%20idea&body=' + encodeURIComponent(content);
    status.textContent = 'Sending your request…';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);
    try {
      await fetch(sheet.url, {method:'POST',mode:'no-cors',credentials:'omit',referrerPolicy:'no-referrer',body,signal:controller.signal});
      mail.hidden = false;
      button.textContent = 'Request submitted';
      note('Request sent for delivery. We can’t verify receipt here. If you don’t hear back, email us your request. Nothing has been booked or charged.');
    } catch {
      button.disabled = false;
      mail.hidden = false;
      note('We couldn’t confirm delivery. Your details are still here. Try again or email hello@tryjeevan.com.',true);
    } finally {
      clearTimeout(timeout);
    }
  });
  function edited() {
    if (el('mail').hidden) return;
    el('mail').hidden = true;
    el('mail').href = 'mailto:hello@tryjeevan.com';
    button.disabled = false;
    button.textContent = 'Send my request →';
    status.textContent = '';
  }
  form.addEventListener('input', edited);
  if (view === 'japan') document.querySelector('.chooser').addEventListener('change',edited);
  form.hidden = false;
})();

