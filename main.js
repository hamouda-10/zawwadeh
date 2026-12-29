(() => {
  'use strict';
  const { items, byId, icon, money, asset } = window.Z;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const heroTrack = $('#hero-track');
  const hero = $('#home');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width:760px),(max-aspect-ratio:4/5) and (max-width:1100px)');
  const svg = (name, extra = '') => '<svg aria-hidden="true" ' + extra + '><use href="#' + name + '"/></svg>';
  const animate = (el, keys, duration, delay = 0) => {
    if (reduced.matches || !el?.animate) return;
    el.getAnimations().filter(a => a.constructor.name === 'Animation').forEach(a => a.cancel());
    el.animate(keys, { duration, delay, easing: 'cubic-bezier(.21,.73,.18,1)', fill: 'backwards' });
  };
  $$('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });

  function nav(open) {
    const trigger = $('.hamburger');
    trigger.setAttribute('aria-expanded', open);
    trigger.innerHTML = icon(open ? 'close' : 'menu');
    $('#nav').classList.toggle('open', open);
  }
  document.addEventListener('click', e => {
    if (e.target.closest('.hamburger')) nav(!$('#nav').classList.contains('open'));
    else if ($('#nav').classList.contains('open')) nav(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if ($('#nav').classList.contains('open')) { nav(false); $('.hamburger').focus(); }
    else if (hero.classList.contains('recipe')) details(false);
  });

  // Circular botanical border and scalloped price seal.
  const rim = $('.rim');
  rim.innerHTML = '<g stroke="currentColor" fill="none"><circle r="464" stroke-width=".9"/><circle r="471" stroke-width="1.2" stroke-dasharray="2 6"/><circle r="309" stroke-width=".8" stroke-dasharray="6 6"/></g>' +
    Array.from({ length: 48 }, (_, i) => '<g transform="rotate(' + i * 7.5 + ')"><path d="M-9-485q8-4 9-10 1 6 9 10-8 2-9 9-1-7-9-9" fill="currentColor"/><path d="M15-484q10-8 18-1-9 7-18 1m34 1q-10-8-16-2 8 9 16 2" fill="currentColor"/></g>').join('');
  const petal = Array.from({ length: 22 }, (_, i) => {
    const xy = (r, a) => [60 + r * Math.cos(a * Math.PI / 11), 60 + r * Math.sin(a * Math.PI / 11)].map(v => v.toFixed(2)).join(' ');
    return (i === 0 ? 'M' + xy(54, i) : '') + ' Q' + xy(64, i + .5) + ' ' + xy(54, i + 1);
  }).join('');
  $('.price-mark svg').innerHTML = '<path d="' + petal + 'Z" fill="#e44628" stroke="#fff3d8" stroke-width="2.7"/><circle cx="60" cy="60" r="48.5" fill="none" stroke="#fff3d8" stroke-width="1" stroke-dasharray="2 3"/>';

  const ticker = (target, words) => {
    const strip = '<div>' + words.map(word => '<span>' + svg('zstar') + word + '</span>').join('') + '</div>';
    $(target).innerHTML = strip.repeat(3);
  };
  ticker('.ribbon', ['من قلب عمّان', 'خبز طابون سخن', 'زيت بلدي', 'عالفحم والحطب', 'صحّتين وهنا', 'لِمّة أهل وصحاب', 'سمّاق بلدي', '40 صنف من المطبخ الشامي']);
  ticker('.wide-words', ['من العجين', 'للطّابون', 'من العجين', 'للطّابون']);

  // 6 signature dishes in the scroll-driven hero wheel.
  const heroIds = ['musakhan', 'kofta', 'maqluba', 'tawook', 'mansaf', 'shawarma'];
  const dishes = heroIds.map(id => byId(id)).filter(Boolean);
  const count = dishes.length;
  heroTrack.style.setProperty('--hero-steps', count - 1);

  const labels = {
    olive: 'زيت زيتون', citrus: 'ليمون', parsley: 'بقدونس',
    sumac: 'سمّاق بلدي', pine: 'صنوبر', onion: 'بصل', tomato: 'بندورة', garlic: 'ثوم'
  };
  const recipes = [
    ['sumac', 'olive', 'onion', 'pine', 'parsley'],
    ['tomato', 'onion', 'parsley', 'citrus', 'garlic'],
    ['onion', 'olive', 'garlic', 'parsley', 'tomato'],
    ['citrus', 'garlic', 'tomato', 'onion', 'olive'],
    ['pine', 'olive', 'parsley', 'sumac', 'garlic'],
    ['garlic', 'tomato', 'sumac', 'citrus', 'parsley']
  ];
  const garnishList = ['citrus', 'tomato', 'onion', 'garlic', 'parsley', 'citrus'];

  const ingredients = $('#ingredients');
  const discover = $('#discover');
  const stepButtons = $$('[data-step]', hero);
  const scrollCue = $('#scroll-cue');
  const scrollCueText = $('.scroll-cue-text');
  const counterEl = $('.counter');
  if (counterEl) counterEl.querySelector(':scope > span').textContent = String(count).padStart(2, '0');
  $('.rail span').style.width = (100 / count) + '%';

  let active = 0;
  let blockClick = false;
  let scrollSyncLock = 0;

  const plates = dishes.map((item, i) => {
    const button = document.createElement('button');
    button.className = 'plate' + (item.isJpg ? ' is-jpg' : '');
    button.type = 'button';
    const scaleStyle = item.cropScale > 1 ? ` style="--crop:${item.cropScale}"` : '';
    button.innerHTML = `<img src="${item.img}" alt="" draggable="false" fetchpriority="${i ? 'auto' : 'high'}"${scaleStyle}>`;
    button.addEventListener('click', () => {
      if (blockClick) return;
      if (i === active) details(!hero.classList.contains('recipe'));
      else goToDish(i, true);
    });
    $('.plates').append(button);
    return button;
  });

  function details(open) {
    discover.setAttribute('aria-expanded', String(open));
    hero.classList.toggle('recipe', open);
    $('.plate.active')?.setAttribute('aria-expanded', String(open));
    $('span', discover).textContent = open ? 'إخفاء المكوّنات' : 'المكوّنات';
    $('i', discover).innerHTML = icon(open ? 'close' : 'leaf');
    ingredients.setAttribute('aria-hidden', String(!open));
  }

  function splitTitle(name) {
    const words = name.trim().split(/\s+/);
    if (words.length <= 2) return words;
    return [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')];
  }

  function change(index, initial = false) {
    const next = ((index % count) + count) % count;
    if (!initial && next === active) return;
    const from = active;
    active = next;
    const food = dishes[active];
    if (!initial) details(false);
    hero.dataset.active = active;

    // Determine shortest rotational direction around the N-dish ring
    let rawDiff = (active - from + count) % count;
    const dir = rawDiff <= count / 2 ? 1 : -1;

    plates.forEach((el, i) => {
      const pos = (i - active + count) % count;
      let dist;
      if (pos === 0) dist = 0;
      else if (pos === 1) dist = 1;
      else if (pos === count - 1) dist = -1;
      else dist = -dir * 2;
      const on = dist === 0;
      const away = Math.abs(dist) >= 2;

      if (el.classList.contains('away') && !away && !reduced.matches) {
        el.style.transition = 'none';
        el.style.setProperty('--mx', dist * 133 + '%');
        el.style.setProperty('--turn', (mobile.matches ? 35 : 142) * dist + 'deg');
        void el.offsetWidth;
        el.style.removeProperty('transition');
      }
      el.style.setProperty('--turn', (mobile.matches ? 16 : 87) * dist + 'deg');
      el.style.setProperty('--mx', dist * 80 + '%');
      el.style.setProperty('--my', dist ? '9%' : '0%');
      el.style.setProperty('--size', on ? 1 : .45);
      el.classList.toggle('active', on);
      el.classList.toggle('away', away);
      el.tabIndex = on ? 0 : -1;
      el.setAttribute('aria-label', on ? 'مكوّنات ' + food.name : dishes[i].name);
      if (on) el.setAttribute('aria-expanded', 'false');
      else el.removeAttribute('aria-expanded');
    });

    const coords = [[51, 5], [96, 39], [77, 89], [23, 89], [4, 39]];
    ingredients.innerHTML = recipes[active].map((key, i) =>
      `<li style="--i:${i};--x:${coords[i][0]}%;--y:${coords[i][1]}%"><img alt="" src="${asset(key)}"><b>${labels[key]}</b></li>`).join('');

    const title = splitTitle(food.name);
    const titleSpans = $$('.dish-text h1 span');
    titleSpans.forEach((span, i) => { span.textContent = title[i] || ''; });
    $('.dish-text p').textContent = food.desc;
    $('.price-mark strong').textContent = food.price;
    $('.hero-actions .gold').dataset.add = food.id;
    $('.rail span').style.transform = `translateX(-${active * 100}%)`;
    $('.counter b').textContent = String(active + 1).padStart(2, '0');

    const garnish = asset(garnishList[active]);
    if ($('.citrus').getAttribute('src') !== garnish) $('.citrus').src = garnish;

    if (scrollCueText) {
      scrollCueText.textContent = active === count - 1
        ? 'كمّل لتحت ورتّب سفرتك'
        : `اسكرول للطبق التالي (${active + 1}/${count})`;
    }

    if (initial) return;
    $$('.dish-text h1 span,.dish-text p').forEach((el, i) => {
      animate(el, [{ opacity: 0, transform: 'translateY(22px)', filter: 'blur(3px)' }, { opacity: 1, transform: 'none', filter: 'none' }], 480, 55 * i);
    });
    animate($('.dressing'), [{ opacity: 0, transform: 'scale(.72) rotate(16deg)' }, { opacity: 1, transform: 'none' }], 560, 90);
    animate($('.price-mark'), [{ opacity: 0, transform: 'scale(.5) rotate(-30deg)' }, { opacity: 1, transform: 'scale(1.12) rotate(-9deg)', offset: .7 }, { opacity: 1, transform: 'rotate(-12deg)' }], 500, 130);
  }

  function getTrackMetrics() {
    const rect = heroTrack.getBoundingClientRect();
    const scrollTop = window.scrollY;
    const start = rect.top + scrollTop;
    const scrollable = Math.max(0, heroTrack.offsetHeight - window.innerHeight);
    return { start, scrollable, scrollTop };
  }

  function scrollToHeroStep(targetIdx) {
    if (reduced.matches) return;
    const { start, scrollable } = getTrackMetrics();
    if (scrollable <= 10) return;
    const ratio = targetIdx / Math.max(1, count - 1);
    const destY = start + ratio * scrollable;
    scrollSyncLock = Date.now() + 700;
    window.scrollTo({ top: destY, behavior: 'smooth' });
  }

  function goToDish(targetIdx, syncScroll = false) {
    const next = ((targetIdx % count) + count) % count;
    change(next, false);
    if (syncScroll) scrollToHeroStep(next);
  }

  function syncHeroWithScroll() {
    if (reduced.matches || Date.now() < scrollSyncLock) return;
    const { start, scrollable, scrollTop } = getTrackMetrics();
    if (scrollable <= 10) return;
    const raw = (scrollTop - start) / scrollable;
    if (raw < -0.05 || raw > 1.08) return;
    const clamped = Math.max(0, Math.min(1, raw));
    const idx = Math.min(count - 1, Math.floor(clamped * count));
    if (idx !== active) change(idx, false);
  }

  change(0, true);
  discover.addEventListener('click', () => details(!hero.classList.contains('recipe')));
  stepButtons.forEach(btn => btn.addEventListener('click', () => goToDish(active + Number(btn.dataset.step), true)));
  scrollCue?.addEventListener('click', () => {
    if (active < count - 1) goToDish(active + 1, true);
    else $('#table')?.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  });
  mobile.addEventListener('change', () => { details(false); change(active, true); });

  hero.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key) || e.altKey || e.ctrlKey) return;
    e.preventDefault();
    const onPlate = e.target.closest('.plate');
    goToDish(active + (e.key === 'ArrowLeft' ? 1 : -1), true);
    if (onPlate) plates[active].focus({ preventScroll: true });
  });

  function swipe(el, callback) {
    let start;
    el.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0) return;
      blockClick = false;
      start = [e.clientX, e.clientY];
      e.target.setPointerCapture?.(e.pointerId);
    });
    el.addEventListener('pointercancel', () => { start = null; });
    el.addEventListener('pointerup', e => {
      if (!start) return;
      const dx = e.clientX - start[0], dy = e.clientY - start[1];
      start = null;
      if (Math.abs(dx) > 38 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        blockClick = true;
        callback(dx < 0 ? 1 : -1);
        setTimeout(() => { blockClick = false; }, 250);
      }
    });
  }
  swipe($('.visual'), step => goToDish(active + step, true));

  function opening() {
    if (reduced.matches) return;
    const stamp = document.createElement('div');
    stamp.className = 'stamp';
    stamp.setAttribute('aria-hidden', 'true');
    stamp.innerHTML = svg('sunrise') + svg('wordmark') + '<span>مطبخ شامي</span>';
    $('.wheel').append(stamp);
    const handoff = stamp.animate([
      { transform: 'scale(.75) rotate(-24deg)', opacity: .5 },
      { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .32 },
      { transform: 'scale(1) rotate(0deg)', opacity: 1, offset: .64 },
      { transform: 'scale(.12) rotate(26deg)', opacity: 0 }
    ], { duration: 1080, easing: 'cubic-bezier(.44,.09,.4,1)', fill: 'both' });
    handoff.onfinish = () => stamp.remove();
    animate($('.orbit'), [{ opacity: 0, transform: 'translate(-60%,-50%) rotate(-32deg) scale(.78)' }, { opacity: 1, transform: 'translate(-50%,-50%)' }], 1250);
    animate($('.plates'), [{ opacity: 0, transform: 'scale(.42) rotate(-85deg)' }, { opacity: 1, transform: 'none' }], 850, 470);
    animate($('.dressing'), [{ opacity: 0, transform: 'rotate(-22deg) scale(.54)' }, { opacity: 1, transform: 'none' }], 730, 655);
    animate($('.price-mark'), [{ opacity: 0, transform: 'scale(.1) rotate(-55deg)' }, { opacity: 1, transform: 'scale(1.13) rotate(-9deg)', offset: .71 }, { opacity: 1, transform: 'rotate(-12deg)' }], 500, 905);
    $$('.category,.dish-text,.hero-actions,.wheel-controls').forEach((el, i) => animate(el, [{ opacity: 0, transform: 'translateY(32px)' }, { opacity: 1, transform: 'none' }], 720, 185 + i * 95));
  }
  if (!location.hash) opening();
  $('.logo').addEventListener('click', () => {
    if ($('.stamp')) return;
    details(false);
    opening();
  });

  // Kitchen accordion scenes
  const scenes = [
    ['feast', 'لَمّة الدار', 'كل إيد بتمدّ عالصحن اللي بتحبّه.'],
    ['olives', 'أوّل غمسة', 'حمّص، زيت بلدي ولقمة خبز سخنة.'],
    ['fire', 'عالفحم', 'سيخ ورا سيخ، عَ جمر هادي.'],
    ['sweet', 'آخرها حلو', 'رِشّة فستق وقطر عالكنافة.'],
    ['patio', 'عالترّاس', 'بين حجار عمّان وتحت الزيتونة.']
  ];
  const kitchen = $('.folds');
  kitchen.style.touchAction = 'pan-y pinch-zoom';
  let openFold = 0;
  const folds = scenes.map(([src, name, desc], i) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'fold';
    el.innerHTML = `<img loading="lazy" alt="" src="${asset(src)}"><i>${icon('plus')}</i><div class="cap"><b>${name}</b><p>${desc}</p></div>`;
    el.setAttribute('aria-expanded', String(!i));
    el.setAttribute('aria-label', name + '، ' + desc);
    el.addEventListener('click', () => { if (!blockClick) unfold(i); });
    el.addEventListener('pointermove', e => {
      if (e.pointerType === 'mouse' && !e.buttons && i !== openFold && (e.movementX || e.movementY)) unfold(i);
    });
    el.addEventListener('focus', () => unfold(i));
    kitchen.append(el);
    return el;
  });
  function unfold(i) {
    openFold = (i + folds.length) % folds.length;
    folds.forEach((el, index) => el.setAttribute('aria-expanded', String(index === openFold)));
  }
  $$('[data-k]').forEach(el => el.addEventListener('click', () => unfold(openFold + Number(el.dataset.k))));
  swipe(kitchen, dir => unfold(openFold + dir));

  // Drinks bar with Cold / Hot tabs
  const bar = $('.bar');
  let activeDrinkCat = 5;
  function renderDrinks(catIdx) {
    activeDrinkCat = catIdx;
    $$('[data-drink-tab]').forEach(tab =>
      tab.setAttribute('aria-selected', String(Number(tab.dataset.drinkTab) === catIdx))
    );
    const list = items.filter(it => it.catIdx === catIdx);
    bar.innerHTML = list.map(item =>
      `<article class="glass">
        <img loading="lazy" alt="${item.name}" src="${item.img}">
        <button type="button" data-add="${item.id}" aria-label="أضف ${item.name} للسفرة">
          <span><b>${item.name}</b>${money(item.price)}</span>
          <i>${icon('plus')}</i>
        </button>
      </article>`
    ).join('');
    bar.scrollTo({ left: 0, behavior: 'instant' });
  }
  renderDrinks(5);
  $$('[data-drink-tab]').forEach(tab =>
    tab.addEventListener('click', () => renderDrinks(Number(tab.dataset.drinkTab)))
  );
  $$('[data-drink]').forEach(btn => btn.addEventListener('click', () => {
    const dir = Number(btn.dataset.drink);
    const end = bar.scrollWidth - bar.clientWidth;
    const card = $('.glass');
    if (!card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(bar).gap || 0);
    let x = Math.abs(bar.scrollLeft) + dir * step;
    if (Math.abs(bar.scrollLeft) > end - 3 && dir > 0) x = 0;
    if (Math.abs(bar.scrollLeft) < 3 && dir < 0) x = end;
    bar.scrollTo({ left: -x, behavior: reduced.matches ? 'instant' : 'smooth' });
  }));

  // Dough to taboon split slider
  const input = $('.scrubber');
  input.addEventListener('input', () => $('.split').style.setProperty('--split', input.value + '%'));

  // 5 complete ready-made gatherings
  const gatherings = [
    ['غدا الجمعة', ['maqluba', 'fattoush', 'kibbeh', 'knafeh']],
    ['قعدة عالحطب', ['mixgrill', 'hummus', 'mutabbal', 'arayes']],
    ['ترويقة شاميّة', ['zaatar', 'cheese_man', 'hummus', 'sagetea']],
    ['سهرة المازة', ['hummus', 'fattoush', 'vine', 'mutabbal']],
    ['عزومة المنسف الملكي', ['mansaf', 'shishbarak', 'qatayef', 'ayran']]
  ];
  const gather = $('#gather');
  let setIndex = 0;
  function setMeal(next) {
    setIndex = (next + gatherings.length) % gatherings.length;
    const [name, ids] = gatherings[setIndex];
    const meal = ids.map(id => byId(id)).filter(Boolean);
    gather.dataset.meal = setIndex;
    $('.g-desc h2').textContent = name;
    $('.g-desc p').textContent = meal.map(m => m.name).join('، ');
    $('.g-btn b').textContent = money(meal.reduce((sum, m) => sum + m.price, 0));
    $('.g-stack').innerHTML = meal.map(m => `<img alt="" src="${m.img}" loading="lazy"${m.isJpg ? ' class="is-jpg"' : ''}>`).join('');
    $('.g-keys div').innerHTML = gatherings.map((_, i) => `<span class="${i === setIndex ? 'selected' : ''}"></span>`).join('');
    $$('.g-stack img').forEach((img, i) => animate(img, [
      { opacity: 0, transform: 'scale(.64) rotate(-40deg)' }, { opacity: 1, transform: 'none' }
    ], 630, i * 65));
    animate($('.g-desc'), [{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], 440);
  }
  setMeal(0);
  $$('[data-set]').forEach(btn => btn.addEventListener('click', () => setMeal(setIndex + Number(btn.dataset.set))));
  $('.g-btn').addEventListener('click', () => Z.cart.addSet(gatherings[setIndex][1]));
  swipe($('.g-mat'), dir => setMeal(setIndex + dir));

  // Mini bag + Scroll sync
  const mini = $('.mini-bag');
  function syncBag() {
    const tableEnd = $('#table').getBoundingClientRect().bottom;
    const booking = $('#booking').getBoundingClientRect();
    const atOrder = booking.top < innerHeight * .65 && booking.bottom > innerHeight * .35;
    mini.hidden = !Z.cart.total() || tableEnd > innerHeight * .5 || atOrder;
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      syncHeroWithScroll();
      syncBag();
      ticking = false;
    });
  }
  document.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  document.addEventListener('z:cartchange', syncBag);
  syncBag();
})();
