(() => {
  'use strict';
  const { items, cats, money, icon } = window.Z;
  const menu = new Map(items.map(item => [String(item.id), item]));
  const quantities = new Map();
  const key = 'zawwadeh.table.v1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const section = document.getElementById('table');

  try {
    for (const [id, count] of JSON.parse(localStorage.getItem(key) || '[]')) {
      if (menu.has(id) && Number.isSafeInteger(count) && count > 0) quantities.set(id, count);
    }
  } catch { /* A private or file-based preview can use the in-memory table. */ }

  const lines = () => Array.from(quantities, ([id, qty]) => ({item: menu.get(id), qty}));
  const total = () => Math.round(lines().reduce((sum, {item, qty}) => sum + item.price * qty, 0) * 100) / 100;

  // The empty place setting is part of the table, never part of the order.
  const setting = `
    <div class="zt-cloth" aria-hidden="true">
      <svg viewBox="0 0 400 400" fill="none">
        <circle cx="200" cy="200" r="193" stroke="#f5e5b9" stroke-width="2" stroke-dasharray="5 3"/>
        <circle cx="200" cy="200" r="183" stroke="#f5e5b9" stroke-width="2"/>
        <circle cx="200" cy="200" r="188" stroke="#ffce35" stroke-width="3" stroke-dasharray="3 14" stroke-linecap="round"/>
      </svg>
    </div>
    <div class="zt-setting" aria-hidden="true">
      <svg class="zt-silver" viewBox="0 0 400 400">
        <defs>
          <linearGradient id="zt-gilt">
            <stop stop-color="#8b4e16"/><stop offset=".16" stop-color="#edbf69"/>
            <stop offset=".36" stop-color="#fff7c4"/><stop offset=".65" stop-color="#e5ad52"/>
            <stop offset=".9" stop-color="#be7821"/><stop offset="1" stop-color="#fff0af"/>
          </linearGradient>
        </defs>
        <g fill="url(#zt-gilt)" stroke="#97672a" stroke-width=".6">
          <path d="M47 129q1-3 2 0l1 33q1.5 4 3 0l.6-33q1-3 2 0l1 33q1.5 4 3 0l1-33q1-3 2 0l.4 33q1.5 4 3 0l1-33q1.5-3 2.3 0l1.7 36q0 6-6 11t-4 25l5 59q1 14-8 14t-8-14l5-59q2-20-4-25t-6-11Z"/>
          <path d="M345 126q-16 6-16 68 0 5 6 5h4l-6 61q-1 14 8 14t8-14l-4-62 2-69q0-4-2-3Z"/>
        </g>
      </svg>
      <div class="zt-china">
        <svg viewBox="0 0 200 200" fill="none" stroke="currentColor">
          <circle cx="100" cy="100" r="94" stroke-width="2.6"/>
          <circle cx="100" cy="100" r="77" stroke-width="1.3"/>
          <defs>
            <g id="zt-flower" fill="currentColor" stroke="none">
              <path d="M100 20Q94 13 100 8Q106 13 100 20M99 20Q92 19 91 12Q97 13 99 20M101 20Q108 19 109 12Q103 13 101 20"/>
              <circle cx="111" cy="15" r="1.6" fill="var(--red)"/>
            </g>
          </defs>
          ${Array.from({length:24}, (_,i) => `<use href="#zt-flower" transform="rotate(${15*i} 100 100)"/>`).join('')}
          <g fill="currentColor" stroke="none">
            <path d="M68 72Q96 52 137 60Q97 56 68 72M83 64Q79 51 86 44Q93 57 83 64M96 60Q94 46 110 41Q107 55 96 60M111 58Q125 43 141 50Q129 60 111 58M88 63Q105 63 111 76Q95 75 88 63M112 60Q132 60 138 73Q118 71 112 60"/>
            <path d="M61 130Q106 144 142 129Q110 149 61 130"/>
            <circle cx="73" cy="58" r="5" fill="var(--red)"/>
            <circle cx="100" cy="148" r="4" fill="var(--red)"/>
          </g>
        </svg>
        <strong>صحّتين</strong>
      </div>
    </div>`;

  section.setAttribute('aria-labelledby', 'zt-title');
  section.innerHTML = `
    <div class="wrap zt-grid">
      <h2 class="display" id="zt-title">رتّب <span>سفرتك</span></h2>
      <div class="zt-stage" role="group" aria-label="أطباق سفرتك">${setting}</div>
      <div class="zt-filters" role="group" aria-label="أقسام السفرة">
        ${cats.map((cat,i) => `<button type="button" data-zt-cat="${i}" aria-pressed="${!i}">${cat}</button>`).join('')}
      </div>
      <div class="zt-dishes"></div>
      <div class="zt-total">
        <button type="button" data-cart-open>
          <span>${icon('bag')} سفرتك (<span data-cart-count>0</span>)</span>
          <strong aria-live="polite"></strong>
        </button>
        <a href="#booking">احجز طاولة ${icon('left')}</a>
      </div>
    </div>`;

  const stage = section.querySelector('.zt-stage');
  const list = section.querySelector('.zt-dishes');
  const dialog = document.createElement('dialog');
  dialog.id = 'zt-bag';
  dialog.setAttribute('aria-labelledby', 'zt-cart-title');
  dialog.innerHTML = `
    <header><h2 id="zt-cart-title" class="display">سفرتك</h2>
      <button type="button" aria-label="إغلاق" autofocus>${icon('close')}</button>
    </header>
    <div class="zt-lines"></div>
    <div class="zt-bill"><span>المجموع</span><strong aria-live="polite"></strong></div>
    <div class="zt-links"><a href="#table">رتّب سفرتك</a><a href="#booking">احجز طاولة ${icon('left')}</a></div>`;
  document.body.append(dialog);
  const rows = dialog.querySelector('.zt-lines');

  function row(item, inCart = false) {
    const drink = item.cat === cats[3];
    return `<div class="zt-row" data-zt-id="${item.id}">
      <img class="${drink ? 'zt-drink' : ''}" alt="" src="${item.img}" loading="lazy">
      <div class="zt-copy"><h3>${item.name}</h3>${inCart ? '' : `<p>${item.desc}</p>`}</div>
      <b class="zt-price">${money(item.price)}</b>
      <div class="zt-adjust">
        <button type="button" data-add="${item.id}" aria-label="أضف ${item.name}">${icon('plus')}</button>
        <span class="zt-qty"></span>
        <button type="button" data-zt-minus="${item.id}" aria-label="أنقص ${item.name}">${icon('minus')}</button>
      </div>
    </div>`;
  }

  function updateRow(el, inCart = false) {
    const id = el.dataset.ztId;
    const qty = quantities.get(id) || 0;
    el.classList.toggle('zt-picked', !!qty);
    el.querySelector('.zt-qty').textContent = qty;
    if (inCart) el.querySelector('.zt-price').textContent = money(menu.get(id).price * qty);
  }

  function showCategory(i) {
    section.querySelectorAll('[data-zt-cat]').forEach((btn,index) =>
      btn.setAttribute('aria-pressed', String(index === i)));
    list.innerHTML = items.filter(item => item.cat === cats[i]).map(item => row(item)).join('');
    list.querySelectorAll('.zt-row').forEach(el => updateRow(el));
  }

  // Diameter, outer ring radius, inner ring count and inner radius, in percent.
  const arrangements = [
    null, [61,0], [42,22], [36,22], [34,25], [30,27], [27,29], [27,29,1,0],
    [25,30,1,0], [23,31,1,0], [20,33,2,11], [20,33,3,12], [20,33,3,12],
    [18.5,34,4,14], [18.5,34,4,14], [18,35,5,16], [17.5,35,5,16]
  ];
  function layTable() {
    const count = quantities.size;
    stage.classList.toggle('zt-full', !!count);
    stage.querySelectorAll('.zt-plate').forEach(el => {
      if (!quantities.has(el.dataset.ztMinus)) el.remove();
    });
    if (!count) return;
    const [diameter, outerR, inner = 0, innerR] = arrangements[count];
    let i = 0;
    for (const [id, qty] of quantities) {
      const item = menu.get(id);
      let plate = stage.querySelector(`[data-zt-minus="${id}"]`);
      if (!plate) {
        plate = document.createElement('button');
        plate.type = 'button';
        plate.className = 'zt-plate';
        plate.dataset.ztMinus = id;
        plate.innerHTML = `<img src="${item.img}" alt="" class="${item.cat === cats[3] ? 'zt-drink' : ''}">
          <b>${icon('minus')}<span></span></b>`;
        stage.append(plate);
      }
      plate.title = `أنقص ${item.name} (العدد ${qty})`;
      plate.setAttribute('aria-label', plate.title);
      plate.querySelector('span').textContent = qty > 1 ? qty : '';
      const radius = i < inner ? innerR : outerR;
      const n = i < inner ? inner : count - inner;
      const pos = i < inner ? i : i - inner;
      const angle = Math.PI * 2 * pos / n - (n === 2 ? 0 : n === 4 ? Math.PI/4 : Math.PI/2);
      plate.style.width = diameter + '%';
      plate.style.left = (50 + Math.cos(angle) * radius) + '%';
      plate.style.top = (50 + Math.sin(angle) * radius) + '%';
      i++;
    }
  }

  function syncCart() {
    rows.querySelectorAll('.zt-row').forEach(el => {
      if (!quantities.has(el.dataset.ztId)) el.remove();
    });
    if (!quantities.size) {
      rows.innerHTML = '<p class="zt-empty">لسّا سفرتك فاضية، اختار أوّل طبق!</p>';
    } else {
      rows.querySelector('.zt-empty')?.remove();
      for (const [id] of quantities) {
        if (!rows.querySelector(`[data-zt-id="${id}"]`)) rows.insertAdjacentHTML('beforeend', row(menu.get(id), true));
      }
      rows.querySelectorAll('.zt-row').forEach(el => updateRow(el, true));
    }
    dialog.querySelector('.zt-bill strong').textContent = money(total());
  }

  function render() {
    const count = lines().reduce((sum, line) => sum + line.qty, 0);
    document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = count);
    section.querySelector('.zt-total strong').textContent = money(total());
    list.querySelectorAll('.zt-row').forEach(el => updateRow(el));
    layTable();
    if (dialog.open) syncCart();
  }

  function animateAdd(id, source) {
    if (reduced.matches || !source || dialog.open || !source.animate) return;
    const visible = el => {
      const r = el.getBoundingClientRect();
      return r.width && r.top + r.height / 2 > 0 && r.top + r.height / 2 < innerHeight;
    };
    const plate = stage.querySelector(`[data-zt-minus="${id}"]`);
    const target = visible(plate) ? plate : [...document.querySelectorAll('[data-cart-open]')].find(visible);
    if (!target || !visible(source)) return;
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const x = from.left + from.width/2 - 36, y = from.top + from.height/2 - 36;
    const dx = to.left + to.width/2 - 36 - x, dy = to.top + to.height/2 - 36 - y;
    const flight = new Image();
    flight.className = 'zt-flight';
    flight.alt = '';
    flight.src = menu.get(id).img;
    flight.style.left = x + 'px';
    flight.style.top = y + 'px';
    document.body.append(flight);
    const animation = flight.animate([
      { transform: 'scale(.55)' },
      { transform: `translate(${dx*.5}px,${dy*.5-60}px) rotate(-26deg) scale(1.15)`, offset: .45 },
      { transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: 0 }
    ], { duration: 490, easing: 'cubic-bezier(.3,.02,.24,1)' });
    animation.onfinish = animation.oncancel = () => flight.remove();
  }

  function saveTable() {
    try { localStorage.setItem(key, JSON.stringify([...quantities])); } catch {}
    render();
    document.dispatchEvent(new CustomEvent('z:cartchange'));
  }

  function addSet(ids) {
    if (!ids.every(id => menu.has(id))) return;
    for (const id of ids) quantities.set(id, (quantities.get(id) || 0) + 1);
    saveTable();
    open();
  }

  function add(id, qty = 1, source) {
    id = String(id);
    if (!menu.has(id) || !Number.isSafeInteger(qty) || !qty) return;
    const next = (quantities.get(id) || 0) + qty;
    const restoreFocus = next <= 0 && source === document.activeElement;
    if (next <= 0) quantities.delete(id);
    else quantities.set(id, next);
    saveTable();
    if (restoreFocus) {
      const focusTarget = dialog.open
        ? rows.querySelector('[data-add]') || dialog.querySelector('header button')
        : list.querySelector(`[data-add="${id}"]`) || stage.querySelector('.zt-plate') || list.querySelector('[data-add]');
      focusTarget?.focus({preventScroll: true});
    }
    if (qty > 0 && !dialog.open) {
      animateAdd(id, source);
      if (!section.contains(source)) Z.toast(`أضفنا ${menu.get(id).name} لسفرتك`);
    }
  }

  function open() {
    syncCart();
    dialog.showModal();
  }

  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-zt-cat], [data-add], [data-zt-minus], [data-cart-open]');
    if (!btn) return;
    e.preventDefault();
    const data = btn.dataset;
    if ('ztCat' in data) showCategory(Number(data.ztCat));
    else if ('add' in data) add(data.add, Number(data.qty || 1), btn);
    else if ('ztMinus' in data) add(data.ztMinus, -1, btn);
    else open();
  });
  dialog.addEventListener('click', e => {
    if (e.target.closest('a, header button')) dialog.close();
    else if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
    }
  });

  Z.cart = { lines, total, add, addSet, open };
  showCategory(0);
  render();
})();
