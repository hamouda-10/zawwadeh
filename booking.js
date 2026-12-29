(() => {
  const area = document.getElementById('booking');
  const Z = window.Z;
  const $ = selector => area.querySelector(selector);
  const amman = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Amman', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const localDate = new Intl.DateTimeFormat('ar-JO-u-nu-latn', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'
  });
  const hours = [720, 840, 960, 1080, 1170, 1290];
  const timeLabel = mins => (Math.floor(mins / 60) % 12 || 12) + (mins % 60 ? ':30' : ':00');
  const spokenTime = mins => timeLabel(mins) + (mins === 720 ? ' ظهرًا' : mins < 1080 ? ' بعد الظهر' : ' مساءً');
  const seats = ['عالترّاس', 'جوّا المطعم'];
  const partyLabel = n => n === 1 ? 'شخص واحد' : n === 2 ? 'شخصين' : n + (n <= 10 ? ' أشخاص' : ' شخص');
  const state = { party: 2, seat: 0, date: 0, time: 1170, guestName: '', guestPhone: '', occasion: 'بدون مناسبة' };
  const bookKey = 'zawwadeh.booking.v1';
  let ticket = false;
  try {
    const saved = JSON.parse(localStorage.getItem(bookKey) || 'null');
    if (saved && saved.state) {
      Object.assign(state, saved.state);
      ticket = Boolean(saved.ticket);
    }
  } catch {}

  // Use UTC midnights as calendar keys so browser timezone and DST cannot shift the Amman date.
  function now() {
    const p = Object.fromEntries(amman.formatToParts(new Date()).map(({type, value}) => [type, +value]));
    return { today: Date.UTC(p.year, p.month - 1, p.day), minute: p.hour * 60 + p.minute };
  }
  const expired = (d, t, clock) => d < clock.today || (d === clock.today && t <= clock.minute);
  const oneDay = 86400000;
  function validSlot(clock) {
    if (state.date < clock.today) state.date = clock.today;
    if (expired(state.date, state.time, clock)) {
      const next = hours.find(t => t > clock.minute);
      if (!next) state.date += oneDay;
      state.time = next || 1170;
    }
  }

  const seatIcons = [
    '<path d="M2 11a10 7 0 0 1 20 0H2Zm10 0v10m-4 0h8M8 11q0-5 4-7 4 2 4 7M12 4V2"/>',
    '<path d="M4 21V10a8 8 0 1 1 16 0v11M2 21h20M4 10h16m-8 0v11m0-11L6.5 4.5M12 10V2m0 8 5.5-5.5"/>'
  ];
  area.innerHTML = `
    <div class="zb-panel wrap">
      <div class="zb-photo">
        <img src="${Z.asset('patio')}" alt="جلسة على ترّاس زوّادة" loading="lazy" decoding="async">
        <div class="zb-slip" aria-hidden="true">
          <svg class="zb-seal" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="40" cy="40" r="37"/><circle cx="40" cy="40" r="33" stroke-dasharray="2 3"/>
            <g transform="rotate(-10 40 40)">
              <path d="M15 42q25-8 50 0M19 49q21-7 42 0M25 56q15-5 30 0M32 62q8-3 16 0" stroke-linecap="round"/>
              <path d="M29 38a11 11 0 0 1 22 0Z" fill="currentColor"/>
              <path d="M40 15v8m-11-5 4 7m-12 0 7 5m-12 5h9m26-17-4 7m12 0-7 5m12 5h-9" stroke-linecap="round"/>
            </g>
          </svg>
          <div><b>يا هلا باللّمّة</b><span class="zb-preview"></span></div>
        </div>
      </div>
      <div class="zb-body">
        <form class="zb-form">
          <div class="zb-top">
            <h2 class="display" id="zb-heading" tabindex="-1">احجز طاولتك</h2>
            <div class="zb-guest" role="group" aria-label="عدد الأشخاص">
              <span>عدد الأشخاص</span>
              <div class="zb-counter">
                <button type="button" data-step="-1" aria-label="شخص أقل">${Z.icon('minus')}</button>
                <b class="zb-qty" aria-live="polite"></b>
                <button type="button" data-step="1" aria-label="شخص إضافي">${Z.icon('plus')}</button>
              </div>
            </div>
          </div>
          <fieldset>
            <legend>أيّ يوم؟ <span class="zb-date"></span></legend>
            <div class="zb-week"></div>
          </fieldset>
          <fieldset>
            <legend>عالساعة كم؟ <span>من الظهر للمسا بتوقيت عمّان</span></legend>
            <div class="zb-hours"></div>
          </fieldset>
          <fieldset>
            <legend>وين بتحب تقعد؟</legend>
            <div class="zb-seats"></div>
          </fieldset>
          <div class="zb-guest-fields">
            <label><span>الاسم (اختياري)</span><input type="text" name="guestName" placeholder="اسم صاحب الحجز" value="${state.guestName}"></label>
            <label><span>المناسبة</span>
              <select name="occasion">
                <option value="بدون مناسبة">بدون مناسبة</option>
                <option value="عزومة عيلة">عزومة عيلة</option>
                <option value="عيد ميلاد">عيد ميلاد</option>
                <option value="جلسة عمل">جلسة عمل</option>
                <option value="ذكرى زواج">ذكرى زواج</option>
              </select>
            </label>
          </div>
          <button type="button" class="zb-order" data-cart-open hidden></button>
          <button class="zb-confirm" type="submit">${Z.icon('calendar')} جهّز بطاقة الحجز</button>
          <small>تُحفظ البطاقة في متصفحك — ما تم إرسال حجز فعلي للمطعم.</small>
        </form>
        <div class="zb-ticket" hidden>
          <h2 class="display" id="zb-ticket-heading" tabindex="-1">بطاقة الحجز</h2>
          <p class="zb-when"></p>
          <p class="zb-who"></p>
          <p class="zb-extra"></p>
          <div class="zb-summary"></div>
          <div class="zb-actions">
            <button type="button" class="zb-confirm" data-edit>عدّل الحجز</button>
            <button type="button" data-clear>إلغاء الحجز</button>
          </div>
          <small>بطاقة تجريبية محفوظة في المتصفح فقط.</small>
        </div>
      </div>
    </div>`;
  area.setAttribute('aria-labelledby', 'zb-heading');

  function choice(group, value, content, label) {
    return `<label><input type="radio" name="${group}" value="${value}" aria-label="${label}">
              <span>${content}</span></label>`;
  }
  $('.zb-hours').innerHTML = hours.map(t => choice('time', t, timeLabel(t), spokenTime(t))).join('');
  $('.zb-seats').innerHTML = seats.map((name, i) =>
    choice('seat', i, `<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round">${seatIcons[i]}</svg>${name}`, name)
  ).join('');

  let weekStart;
  function refreshForm() {
    if (ticket) return;
    const clock = now();
    validSlot(clock);
    if (clock.today !== weekStart) {
      weekStart = clock.today;
      $('.zb-week').innerHTML = Array.from({ length: 7 }, (_, i) => {
        const day = weekStart + i * oneDay;
        const name = i === 0 ? 'اليوم' : localDate.formatToParts(day).find(p => p.type === 'weekday').value;
        return choice('date', day, `${name}<b>${new Date(day).getUTCDate()}</b>`, localDate.format(day));
      }).join('');
    }
    for (const radio of area.querySelectorAll('input')) {
      radio.checked = +radio.value === state[radio.name];
      if (radio.name === 'date') radio.disabled = expired(+radio.value, hours.at(-1), clock);
      if (radio.name === 'time') radio.disabled = expired(state.date, +radio.value, clock);
    }
    if ($('.zb-qty').textContent !== String(state.party)) $('.zb-qty').textContent = state.party;
    $('[data-step="-1"]').disabled = state.party === 1;
    $('[data-step="1"]').disabled = state.party === 12;
    $('.zb-date').textContent = localDate.format(state.date);
    const preview = `${partyLabel(state.party)} · ${seats[state.seat]} · ${timeLabel(state.time)} م`;
    if ($('.zb-preview').textContent !== preview) $('.zb-preview').textContent = preview;
  }

  function updateOrder() {
    const lines = Z.cart?.lines() || [];
    const button = $('.zb-order');
    button.hidden = !lines.length;
    if (lines.length) button.innerHTML = `${Z.icon('bag')} راجع سفرتك <b>${Z.money(Z.cart.total())}</b>`;
    if (ticket) {
      $('.zb-summary').innerHTML = lines.length
        ? `<ul>${lines.map(({item, qty}) => `<li><span>${qty} × ${item.name}</span><b>${Z.money(qty * item.price)}</b></li>`).join('')}</ul>
           <div><strong>مجموع السفرة</strong><strong>${Z.money(Z.cart.total())}</strong></div>`
        : '<p>طاولة بدون طلب مسبق</p>';
    }
  }

  $('.zb-form').addEventListener('change', ({ target }) => {
    if (target.type === 'radio') state[target.name] = +target.value;
    else state[target.name] = target.value;
    try { localStorage.setItem(bookKey, JSON.stringify({ state, ticket })); } catch {}
    refreshForm();
  });
  function showTicket() {
    ticket = true;
    $('.zb-form').hidden = true;
    $('.zb-when').innerHTML = `<span>${localDate.format(state.date)}</span> <span>${spokenTime(state.time)}</span>`;
    $('.zb-who').textContent = partyLabel(state.party) + ' · ' + seats[state.seat];
    const extraBits = [];
    if (state.guestName) extraBits.push(`باسم: ${state.guestName}`);
    if (state.occasion && state.occasion !== 'بدون مناسبة') extraBits.push(state.occasion);
    const extraEl = $('.zb-extra');
    if (extraEl) extraEl.textContent = extraBits.join(' · ');
    updateOrder();
    $('.zb-ticket').hidden = false;
    area.setAttribute('aria-labelledby', 'zb-ticket-heading');
  }
  $('.zb-form').addEventListener('submit', event => {
    event.preventDefault();
    if (expired(state.date, state.time, now())) {
      refreshForm();
      Z.toast('مرّ وقت الحجز، اختار موعد جديد');
      return;
    }
    const nameIn = area.querySelector('[name="guestName"]');
    const occIn = area.querySelector('[name="occasion"]');
    if (nameIn) state.guestName = nameIn.value.trim();
    if (occIn) state.occasion = occIn.value;
    showTicket();
    try { localStorage.setItem(bookKey, JSON.stringify({ state, ticket: true })); } catch {}
    $('.zb-ticket h2').focus();
    Z.toast('تم تجهيز وحفظ بطاقة الحجز');
  });
  area.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.step) {
      state.party += +button.dataset.step;
      refreshForm();
    }
    if (button.hasAttribute('data-edit') || button.hasAttribute('data-clear')) {
      if (button.hasAttribute('data-clear')) {
        Object.assign(state, { party: 2, seat: 0, date: 0, time: 1170, guestName: '', occasion: 'بدون مناسبة' });
        try { localStorage.removeItem(bookKey); } catch {}
        Z.toast('انلغت بطاقة الحجز');
      }
      ticket = false;
      try { localStorage.setItem(bookKey, JSON.stringify({ state, ticket: false })); } catch {}
      $('.zb-ticket').hidden = true;
      $('.zb-form').hidden = false;
      area.setAttribute('aria-labelledby', 'zb-heading');
      refreshForm();
      $('#zb-heading').focus();
    }
  });
  const occSelect = area.querySelector('[name="occasion"]');
  if (occSelect) occSelect.value = state.occasion || 'بدون مناسبة';
  if (ticket && !expired(state.date, state.time, now())) {
    showTicket();
  } else {
    ticket = false;
    refreshForm();
  }
  updateOrder();
  document.addEventListener('z:cartchange', updateOrder);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshForm(); });
  setInterval(() => { if (!document.hidden) refreshForm(); }, 30000);
})();
