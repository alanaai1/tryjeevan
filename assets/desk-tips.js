// Instant, on-device suggestions from Jeevan’s published routes. No visitor text
// goes into the answers or links. Questions outside this set are left for Dot.
(() => {
  'use strict';

  const routes = [
    {
      slug:'costa-rica', highlight:'a cloud forest walk in Monteverde', name:'Costa Rica', days:10,
      match:/\b(costa rica|arenal|la fortuna|monteverde|manuel antonio)\b/,
      idea:'I’d give a guide your first morning in Monteverde. On the second walk, go at your own pace and see how many birds you can find just by listening.',
      short:'For a shorter Costa Rica trip, pick one forest stop before the beach. Choose La Fortuna for hot springs or Monteverde for quiet mornings looking for birds.',
      extras:[
        [/\b(honeymoon|beach|sea|coast|relax|slow\w*)\b/, 'If a swim before breakfast matters, stay within walking distance of Playa Espadilla Norte. Keep a full day free for the beach outside the national park.', 'ten-day-wildlife-beach-honeymoon'],
        [/\b(car|drive|driving|transfers?|budget|save)\b/, 'Compare the whole cost of a rental car with private transfers. Include the short rides from your lodge to dinner and the trailheads, which are easy to miss.', 'rental-car-or-private-transfers']
      ]
    },
    {
      slug:'japan', highlight:'two nights at a hot spring inn in Hakone', name:'Japan', days:14,
      match:/\b(japan|tokyo|kyoto|hakone|osaka|ryokan|onsen)\b/,
      idea:'I’d give Hakone two nights between Tokyo and Kyoto. You get a whole day at the hot spring inn without packing a bag. I’d only add a hotel in Osaka if you want evenings there.',
      short:'With less time in Japan, I’d start with Tokyo and Kyoto. If a hot spring inn is the highlight, trade a city night for Hakone and check the dinner deadline before choosing a train.',
      extras:[
        [/\b(rail|pass|trains?|budget|save)\b/, 'Before buying a rail pass, price each train you’ll actually take. A flight home from Osaka can remove the cost of travelling all the way back to Tokyo.', 'japan-rail-pass-tokyo-hakone-kyoto'],
        [/\b(onsen|ryokan|bath|honeymoon)\b/, 'Ask the inn to price two options, a bath attached to your room and a private time slot in a shared bath. If one long soak is enough, the room upgrade may be worth skipping.', 'hakone-ryokan-private-onsen'],
        [/\b(food|osaka)\b/, 'For two evenings of eating out in Osaka, I’d borrow a night each from Tokyo and Kyoto. You keep both nights in Hakone and finish the trip close to Kansai airport.', '?pace=osaka#route'],
        [/\b(family|different interests|kids|apart)\b/, 'In Kyoto, give everyone a morning to choose their own activity. One group could try a cooking class, the other could browse bookshops. Pick a lunch spot together before heading out.', '?focus=apart#route']
      ]
    },
    {
      slug:'italy', highlight:'a swim before breakfast in Positano', name:'Italy', days:9,
      match:/\b(italy|rome|positano|amalfi|naples|fornillo)\b/,
      idea:'I’d keep three nights in Positano. That leaves one full day to walk down to Fornillo and another for a boat trip if the sea is calm.',
      short:'For a shorter Amalfi Coast trip, stay in one town. Three nights give you two full days, enough for one day on the water and another to explore on foot.',
      extras:[
        [/\b(steps|stairs|walking|hill|famil\w*|kids)\b/, 'In Positano, ask how many steps there are from the car drop-off to your room and from your room to the beach. The second climb can matter more if you swim every day.', '?interest=2#route'],
        [/\b(honeymoon|beach|hotel|sea|coast|amalfi)\b/, 'If you want a swim before breakfast, check the actual walk to the water. If you prefer long evenings on your terrace, a higher room in Positano could be worth the climb.', 'positano-or-amalfi-honeymoon'],
        [/\b(food|eat|dinner|lunch)\b/, 'I’d keep lunch plans loose in Naples. Split a pizza at the first place, then try a second one on the way back along Spaccanapoli.', '?interest=0#route']
      ]
    },
    {
      slug:'kenya', highlight:'a quiet morning watching wildlife in the Mara', name:'Kenya', days:9,
      match:/\b(kenya|nairobi|nakuru|maasai mara|masai mara)\b/,
      idea:'I’d keep four nights in the Maasai Mara. With three full days you can return to a favourite stretch of river and sit with one herd for a while.',
      short:'For a short Kenya safari, I’d keep one camp in the Mara and leave Lake Nakuru for another trip. Compare flight and road options from your Nairobi hotel all the way to camp.',
      extras:[
        [/\b(photo\w*|lens|camera|private|budget|save)\b/, 'I’d price a private vehicle for just one Mara morning. Ask about window height and room for a long lens, then pick one place where you can wait for the light.', '?interest=0#route'],
        [/\b(famil\w*|kids|children|slow\w*|relax\w*)\b/, 'Pick a Mara camp close enough to come back for lunch. Ask whether you can shorten the morning drive and leave one afternoon free for anyone who wants a rest.', '?interest=2#route'],
        [/\b(fly|flying|drive|driving|transfer)\b/, 'Compare the whole journey from Nairobi to camp. For a flight, add the airport transfer, airstrip pickup and luggage allowance before comparing the drive.', 'nairobi-masai-mara-fly-or-drive']
      ]
    },
    {
      slug:'peru', highlight:'a train ride through the Sacred Valley', name:'Peru', days:10,
      match:/\b(peru|machu picchu|ollantaytambo|cusco|aguas calientes|sacred valley)\b/,
      idea:'I’d start with your preferred Machu Picchu entry time and work backwards. An early slot makes a night in Aguas Calientes worth considering, so the train ride is already behind you.',
      short:'For a shorter Peru trip, I’d keep the Sacred Valley and Machu Picchu together. Check the entry slot and both train times before deciding whether you can manage a day trip.',
      extras:[
        [/\b(rail|trains?|budget|save|vistadome)\b/, 'If you want the panoramic train, check which leg you’ll ride in daylight. I’d spend the extra money on that stretch and compare standard fares for the way back.', 'expedition-vs-vistadome'],
        [/\b(slow\w*|pace|mornings?|overnight|day trip)\b/, 'For a gentler morning, look for a later Machu Picchu entry. Leave time for the bus queue and check the return train before buying either ticket.', 'machu-picchu-day-trip-or-overnight']
      ]
    },
    {
      slug:'finland', highlight:'a snowshoe walk in Pyhä', name:'Finland', days:8,
      match:/\b(finland|lapland|helsinki|pyha|rovaniemi)\b/,
      idea:'I’d plan a northern lights outing early in your stay in Pyhä and leave two evenings open in case of cloud. Make the daytime walk one you’ll love even if the lights never appear.',
      short:'On a shorter winter trip, I’d choose one Lapland base. That keeps several evenings free for the northern lights and saves the brightest hours for a walk in the snow.',
      extras:[
        [/\b(train|sleeper|fly|flight|transport)\b/, 'For a cabin in Pyhä, work backwards from the last bus or pickup. Compare the overnight train to Kemijärvi with a flight to Rovaniemi once you know how you’ll get to the door.', 'helsinki-lapland-sleeper-train-or-flight'],
        [/\b(kids|children|famil\w*|slow\w*|pace)\b/, 'I’d use the brightest hours for a short walk near Pyhä. Ask the guide where you can warm up along the route, then keep the rest of the afternoon open.', '?interest=2#route']
      ]
    },
    {
      slug:'vietnam', highlight:'a breakfast walk through Hanoi', name:'Vietnam', days:11,
      match:/\b(vietnam|hanoi|hoi an|an bang|da nang|ha long bay)\b/,
      idea:'I’d take the daytime train from Hue to Da Nang for the view across Lang Co Bay. Stay in Hoi An for the next few nights so you can choose a beach day as you go.',
      short:'For a shorter Vietnam trip, I’d make Hoi An your base for a few nights. You can spend a morning at the market and the next by the sea without another hotel change.',
      extras:[
        [/\b(beach|sea|coast|hotel|old town|an bang|slow\w*)\b/, 'Stay near An Bang for a walk to the beach before breakfast. If evening meals in the Old Town are the highlight, I’d stay there and take a ride to the beach instead.', 'hoi-an-old-town-or-an-bang-beach'],
        [/\b(cruise|ha long bay|boat)\b/, 'Ask for the price of a one-cabin boat and a balcony cabin on a larger ship, both including the Hanoi transfer. The deciding question is whether you want the whole deck to yourselves.', 'private-ha-long-bay-cruise-for-two'],
        [/\b(food|cook\w*|market|eat)\b/, 'Make breakfast your first guided walk in Hanoi. In Hoi An, I’d choose a class that starts at the market so you can see how the cook picks the herbs you’ll use.', '?interest=0#route']
      ]
    },
    {
      slug:'canada', highlight:'a picnic beside a lake in the Rockies', name:'Canada', days:10,
      match:/\b(canada|canadian rockies|banff|jasper|lake louise|moraine lake)\b/,
      idea:'I’d leave the whole day for the drive from Lake Louise to Jasper. That way you can stop at Peyto Lake and linger over a picnic without watching the clock.',
      short:'For less time in the Canadian Rockies, I’d focus on Banff and Lake Louise. Leave Jasper for a longer trip so you have a full day for the Icefields Parkway.',
      extras:[
        [/\b(shuttles?|moraine|lake louise)\b/, 'Start with the seasonal shuttle times for Lake Louise and Moraine Lake. Leave a long gap for a lakeside walk and lunch before you connect to the second lake.', 'moraine-lake-lake-louise-from-banff'],
        [/\b(kids|children|famil\w*|slow\w*|pace)\b/, 'For an easy day in Jasper, take a picnic to Lake Annette. The paved loop gives you a walk by the water without building the whole day around a hike.', '?interest=1#route'],
        [/\b(flight|fly|drive|driving|rental|budget)\b/, 'Before choosing where to fly home from Jasper, add any one-way car fee and the final hotel night to both options. Then decide how much you want to drive the Parkway again.', 'banff-jasper-calgary-or-edmonton']
      ]
    },
    {
      slug:'thailand', highlight:'a cooking class in Chiang Mai', name:'Thailand', days:10,
      match:/\b(thailand|bangkok|ayutthaya|chiang mai|phuket|koh samui)\b/,
      idea:'I’d break the train journey north with two nights in Ayutthaya. You get one cool morning to explore the temples, with time to stop for a pancake filled with spun sugar.',
      short:'For a shorter trip in northern Thailand, I’d give Chiang Mai a few nights. Keep the morning after the train free for a late breakfast and save the cooking lesson for the next day.',
      extras:[
        [/\b(food|cook\w*|eat|market|class)\b/, 'For a cooking class in Chiang Mai, check which dishes you’ll make and whether everyone gets their own wok. I’d decide that before choosing between a farm and the Old Town.', 'chiang-mai-cooking-class-farm-old-town'],
        [/\b(beach|phuket|koh samui|island\w*)\b/, 'Before choosing a Thai island, check the sea conditions typical for your month and the journey back to your flight. For a short stay I’d protect a full day on the beach.', 'phuket-or-koh-samui-september-honeymoon']
      ]
    }
  ];

  const clean = s => typeof s === 'string' ? s.slice(0,2400).normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-–—]+/g,' ').trim() : '';
  const sensitive = /\b(urgent\w*|emergenc\w*|stranded|injur\w*|lost|stolen|sick\w*|allerg\w*|pregnan\w*|unsafe|safe\w*|abuse|danger\w*|medical|health|hospital|doctor|vaccin\w*|medicin\w*|altitude|visa\w*|passport\w*|immigration|entry requirements|insurance|refund\w*|cancel\w*|payment\w*|charged|fraud|account|privacy|complaint\w*|disruption|missed|delayed|delay|delete|unsubscribe|accessible|disability|wheelchair|mobility|human|agent|asap)\b|@|(?:\d[ .]*){9}/;
  const recentPlace = s => {
    const places = routes.filter(r => r.match.test(s));
    return places.length === 1 ? places[0] : null;
  };
  const duration = s => {
    const m = s.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|a)\s*(days?|nights?|weeks?)\b/);
    if (!m) return 0;
    const n = Number(m[1]) || 'a one two three four five six seven eight nine ten eleven twelve thirteen fourteen'.split(' ').indexOf(m[1]) || 1;
    return m[2][0] === 'n' ? n + 1 : m[2][0] === 'w' ? 7 * n : n;
  };

  window.jeevanTip = ({question, market, path, previous} = {}) => {
    const us = market === 'us';
    const base = us ? '/us/' : '/';
    const link = (text, dest, label) => ({text,href:base + dest, label});
    const current = routes.find(r => [base + r.slug + '/',base + r.slug].includes(path));

    function suggest(q, history) {
      if (!q || sensitive.test(q) || /\b(book|booking|availability|available|confirm\w*|reschedule|status|reservation|change my|weather|forecast|check in|live updates)\b/.test(q)) return null;
      if (/\b(compare|comparing|difference|choose between|cheaper|included|missing|two|second)\b/.test(q) && /\b(quotes?|proposals?|estimates?)\b/.test(q)) {
        return link('Put both quotes on the same dates, room type and number of people. Check flights, transfers, taxes and guides. Leave any missing cost open until you know it, because a blank can make one trip look cheaper.', 'compare/', 'Compare two quotes');
      }
      if (/\b(membership|planning (fees?|costs?|prices?)|cost of planning|what do you charge|how much (do you charge|is jeevan|does jeevan cost)|is (it|jeevan|planning|the first idea) free|free (trip )?idea|do i (need|have) to pay|your fees?)\b/.test(q)) {
        return link('Your first trip idea is free. No card or call needed. Full planning starts at ' + (us ? '$149' : '£95') + ' a month. Travel costs extra, and any membership fees you’ve paid come off the price of experiences you book through Jeevan.', 'membership/', 'See what’s included');
      }
      if (/\b(how (does (it|this|jeevan)|do you) work|how (do i|to) (start|get started)|what happens next)\b/.test(q)) {
        return link('Start with the one thing you’d hate to miss. Add roughly when you’re going and who’s coming, and we can shape a free idea around it. You can leave the destination open.', 'how-it-works/', 'How planning works');
      }

      const places = routes.filter(r => r.match.test(q));
      const days = duration(q);
      const choosing = /\b(where should (we|i) go|where to go|undecided|choose a destination|pick a destination|help me choose|recommend a destination|not sure where|trip ideas?|what would you change about this trip)\b/.test(q);
      if (/\b(costs?|prices?|cheaper|more expensive|flights?|airport|airfare|weather|best time|when to go|cheapest|tickets?|hotels? near|how much|rent a|schedules?)\b/.test(q)) return null;
      if (places.length > 1) {
        if (places.length !== 2 || !/\b(or|vs|versus|between|compare|which|choose)\b/.test(q)) return null;
        const [a,b] = places;
        return link('Our sample ' + a.name + ' trip takes ' + a.days + ' days and ' + b.name + ' takes ' + b.days + ', plus international travel. Which would you rather keep, ' + a.highlight + ' or ' + b.highlight + '?', 'destinations/', 'Explore both routes');
      }
      if (/\b(quote|fare|best (time|season|month)|when (should|can|is)|temperature|rain\w*|open\w*|timetable|hours|phone|address|map|link|email|password)\b/.test(q)) return null;
      const route = places[0] || current || history.slice().reverse().map(recentPlace).find(Boolean);
      if (route && (!choosing || places.length || /change about this trip/.test(q))) {
        const dest = route.slug + '/';
        if (/\b(how long|how many (days|nights)|enough time)\b/.test(q) && !days) {
          return link('I’d allow ' + route.days + ' days on the ground for the full ' + route.name + ' route, plus international travel. ' + route.short, dest + '#route', 'See the ' + route.name + ' itinerary');
        }
        if (/\b(which is better|can i fly|can we fly|are there|is it true|do they|does it|can i bring|can we bring|is there|do i need|is .* near|how far|how do i|how do we|currency|cash|have you|when do|restaurant recommendations|do you have)\b/.test(q)) return null;
        if (route.slug === 'costa-rica' && /\b(monteverde|birds?|cloud forest|wildlife|forest)\b/.test(q) && /\b(beach|coast|sea)\b/.test(q)) {
          return link('I’d keep two mornings in Monteverde. Take a guide on the first walk, then give yourself another chance to spot what you missed. If you already have two mornings there, I’d spend the extra night by the sea at Manuel Antonio.', dest+'#route','See the Costa Rica route');
        }
        if (route.slug === 'costa-rica' && /\b(birds?|birdwatching|naturalist|guides?|unguided)\b/.test(q)) {
          return link('I’d put the guide budget into your first morning in Monteverde. Ask for a slow walk focused on birds, then leave a second morning free to revisit a quiet stretch of trail on your own.',dest+'#route','Explore the forest stops');
        }
        // A match on one subject alone can be misleading when the visitor asks for a comparison.
        if (/\b(vs|versus|between|rather than|or another)\b/.test(q) && !route.extras.some(([test])=>test.test(q))) return null;
        const extra = route.extras.find(([test]) => test.test(q));
        if (days && days < 5 && !extra) return link('I’d choose one base and skip the longer transfers. For ' + route.name + ', start with ' + route.highlight + ' and build the rest of your time around that.', dest + '#route','See the full route for context');
        if (extra) {
          const [,answer,part] = extra;
          if (part.startsWith('?')) return link(answer, dest + part,'See the ' + route.name + ' itinerary');
          return {text:answer, href:'/guides/' + part + '/' + (us ? '' : '?market=uk'), label:'Read the ' + route.name + ' guide'};
        }
        const shorter = (days && days < route.days) || /\b(shorter|cut|less time|trim|skip)\b/.test(q);
        if (shorter || (places.length && !q.includes("?")) || days || /\b(change|recommend\w*|plan|ideas?|suggest\w*|advice|itinerary|highlights?|tips?|how long|how many (days|nights)|what (to|should|would)|what about|can you help|worth|route|pace|how about|slow\w*)\b/.test(q)) {
          return link(shorter ? route.short : route.idea, dest + '#route', 'See the ' + route.days + '-day ' + route.name + ' route');
        }
        return null;
      }
      if (/\b(safari|game drives?)\b/.test(q)) {
        return link('For a first safari, I’d keep four nights in the Maasai Mara. That leaves three full days to revisit a watering hole or wait for good light without another change of camp.', 'kenya/#route', 'Explore the Kenya safari');
      }
      if (/\b(wildlife|animals|birds?|rainforest)\b/.test(q)) {
        return link('Kenya gives you long drives watching wildlife from a vehicle. In Costa Rica you can walk through cloud forest with a naturalist and finish by the sea. Which sounds more like your kind of morning?', 'destinations/?interest=wildlife#results','Explore wildlife trips');
      }
      if (/\b(snow|northern lights|aurora)\b/.test(q)) {
        return link('In Finnish Lapland I’d put a guided outing near the start of your stay. That leaves spare evenings if the sky clouds over. There’s no guarantee of seeing the lights.', 'finland/#route', 'Explore Finnish Lapland');
      }
      if (/\b(beach|coast|swimming|by the sea)\b/.test(q)) {
        return link('For swims and long lunches, consider the Amalfi Coast. If a morning in the forest matters just as much as the beach, I’d look at Costa Rica.', 'destinations/?interest=beach#results', 'Compare seaside trips');
      }
      if (/\b(food|cooking|street food|markets)\b/.test(q)) {
        return link('I’d choose Vietnam to start the day eating your way through Hanoi, or Thailand to learn how to cook a favourite dish in Chiang Mai.', 'destinations/?interest=food#results', 'Browse food trips');
      }
      if (!choosing && !(days && /\b(have|away|trip|only|suggest|go|travel|days? off)\b/.test(q))) return null;
      if (days && days < 8) return link('With less than eight days, I’d choose one base and plan two different mornings from there. Hoi An, for instance, gives you a market walk and a morning on the beach without moving hotels.', 'vietnam/#route', 'See the Hoi An stop');
      if (days && days <= 10) return link('If those are days on the ground, start with routes up to ' + days + ' days and allow extra time for flights. I’d keep one morning free before adding another stop.', 'destinations/?days=' + days + '#results', 'Find trips that fit');
      return link('Start with your ideal morning. Would you rather look for birds in Monteverde, swim before breakfast in Positano, or take a slow train through the Sacred Valley in Peru?', 'destinations/#finder', 'Choose by interest and time');
    }
    const history = Array.isArray(previous) ? previous.slice(-12).map(clean).filter(q => q && !sensitive.test(q)) : [];
    const answer = suggest(clean(question),history);
    if (!answer || history.some((q,i) => suggest(q,history.slice(0,i))?.text === answer.text)) return null;
    if (us) answer.text = answer.text.replace(/favourite/g,'favorite').replace(/travelling/g,'traveling');
    return answer;
  };
})();
