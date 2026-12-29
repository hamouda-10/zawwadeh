(() => {
  'use strict';
  const { items, cats, promoCodes, money, icon, favs, byId } = window.Z;
  const menu = new Map(items.map(item => [String(item.id), item]));
  const key = 'zawwadeh.table.v2';
  const ordersKey = 'zawwadeh.orders.v1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const section = document.getElementById('table');

  // Cart lines stored as Map<lineKey, { lineKey, id, qty, sizeId, extraIds, note }>
  const entries = new Map();
  let orders = [];
  let fulfillment = 'delivery'; // 'delivery' | 'pickup'
  let appliedPromo = null;
  let activeDrawerTab = 'cart'; // 'cart' | 'checkout' | 'orders' | 'favs'
  let lastOrder = null;

  function makeLineKey(id, sizeId = 'std', extraIds = [], note = '') {
    const cleanExtras = [...extraIds].sort().join(',');
    const cleanNote = (note || '').trim();
    if ((!sizeId || sizeId === 'std') && !cleanExtras && !cleanNote) return id;
    return `${id}__${sizeId}__${cleanExtras}__${cleanNote}`;
  }

  function unitPrice(entry) {
    const item = menu.get(entry.id);
    if (!item) return 0;
    let price = item.price;
    const size = item.sizes?.find(s => s.id === entry.sizeId);
    if (size) price += size.add;
    for (const eid of entry.extraIds || []) {
      const ex = item.extras?.find(e => e.id === eid);
      if (ex) price += ex.price;
    }
    return Math.round(price * 100) / 100;
  }

  // Load saved cart & migrate v1 if present
  try {
    const savedV2 = JSON.parse(localStorage.getItem(key) || 'null');
    if (Array.isArray(savedV2)) {
      for (const e of savedV2) {
        if (e && menu.has(e.id) && Number.isSafeInteger(e.qty) && e.qty > 0) {
          const lk = makeLineKey(e.id, e.sizeId, e.extraIds, e.note);
          entries.set(lk, { lineKey: lk, id: e.id, qty: e.qty, sizeId: e.sizeId || 'std', extraIds: Array.isArray(e.extraIds) ? e.extraIds : [], note: e.note || '' });
        }
      }
    } else {
      const savedV1 = JSON.parse(localStorage.getItem('zawwadeh.table.v1') || '[]');
      for (const [id, count] of savedV1) {
        if (menu.has(id) && Number.isSafeInteger(count) && count > 0) {
          entries.set(id, { lineKey: id, id, qty: count, sizeId: 'std', extraIds: [], note: '' });
        }
      }
    }
  } catch {}

  try {
    const savedOrders = JSON.parse(localStorage.getItem(ordersKey) || '[]');
    if (Array.isArray(savedOrders)) orders = savedOrders;
  } catch {}

  const lines = () => Array.from(entries.values()).map(e => ({
    ...e,
    item: menu.get(e.id),
    unitPrice: unitPrice(e)
  }));

  const qtyByItem = id => {
    let sum = 0;
    for (const e of entries.values()) if (e.id === id) sum += e.qty;
    return sum;
  };

  const subtotal = () => Math.round(lines().reduce((sum, l) => sum + l.unitPrice * l.qty, 0) * 100) / 100;
  const discount = () => {
    const sub = subtotal();
    if (!appliedPromo || !sub) return 0;
    if (appliedPromo.type === 'percent') return Math.round(sub * appliedPromo.value) / 100;
    return Math.min(sub, appliedPromo.value);
  };
  const deliveryFee = () => {
    const sub = subtotal();
    if (!sub || fulfillment === 'pickup' || sub >= 25) return 0;
    return 1.5;
  };
  const total = () => Math.max(0, Math.round((subtotal() - discount() + deliveryFee()) * 100) / 100);
  const countAll = () => lines().reduce((sum, l) => sum + l.qty, 0);

  // Decorative empty place setting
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
          ${Array.from({ length: 24 }, (_, i) => `<use href="#zt-flower" transform="rotate(${15 * i} 100 100)"/>`).join('')}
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
        ${cats.map((cat, i) => `<button type="button" data-zt-cat="${i}" aria-pressed="${!i}">${cat}</button>`).join('')}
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

  // Upgraded Cart, Checkout, Order History & Favorites Dialog
  const dialog = document.createElement('dialog');
  dialog.id = 'zt-bag';
  dialog.setAttribute('aria-labelledby', 'zt-cart-title');
  dialog.innerHTML = `
    <header>
      <h2 id="zt-cart-title" class="display">سفرتك</h2>
      <button type="button" class="zt-close" aria-label="إغلاق" autofocus>${icon('close')}</button>
    </header>
    <div class="zt-drawer-tabs" role="tablist" aria-label="أقسام السلة">
      <button type="button" role="tab" data-drawer-tab="cart" aria-selected="true">السفرة (<b data-cart-count>0</b>)</button>
      <button type="button" role="tab" data-drawer-tab="favs" aria-selected="false">المفضّلة (<b data-fav-count>0</b>)</button>
      <button type="button" role="tab" data-drawer-tab="orders" aria-selected="false">طلباتي (<b data-order-count>0</b>)</button>
    </div>
    <div class="zt-drawer-body"></div>`;
  document.body.append(dialog);
  const drawerBody = dialog.querySelector('.zt-drawer-body');

  function formatMeta(entry) {
    const item = menu.get(entry.id);
    if (!item) return '';
    const bits = [];
    if (entry.sizeId && entry.sizeId !== 'std') {
      const s = item.sizes?.find(x => x.id === entry.sizeId);
      if (s) bits.push(s.label);
    }
    for (const eid of entry.extraIds || []) {
      const ex = item.extras?.find(x => x.id === eid);
      if (ex) bits.push('+ ' + ex.name);
    }
    if (entry.note) bits.push(`ملاحظة: ${entry.note}`);
    return bits.join(' · ');
  }

  function row(item) {
    const drink = item.catIdx === 5 || item.catIdx === 6;
    const qty = qtyByItem(item.id);
    return `<div class="zt-row${qty ? ' zt-picked' : ''}" data-zt-id="${item.id}">
      <button type="button" class="zt-img-btn" data-dish-open="${item.id}" aria-label="تفاصيل ${item.name}">
        <img class="${drink ? 'zt-drink' : ''}${item.isJpg && !drink ? ' zt-jpg' : ''}" alt="" src="${item.img}" loading="lazy">
      </button>
      <div class="zt-copy">
        <button type="button" class="zt-name-btn" data-dish-open="${item.id}"><h3>${item.name}</h3></button>
        <p>${item.desc}</p>
      </div>
      <b class="zt-price">${money(item.price)}</b>
      <div class="zt-adjust">
        <button type="button" data-add="${item.id}" aria-label="أضف ${item.name}">${icon('plus')}</button>
        <span class="zt-qty">${qty}</span>
        <button type="button" data-zt-minus="${item.id}" aria-label="أنقص ${item.name}">${icon('minus')}</button>
      </div>
    </div>`;
  }

  function updateRow(el) {
    const id = el.dataset.ztId;
    const qty = qtyByItem(id);
    el.classList.toggle('zt-picked', !!qty);
    el.querySelector('.zt-qty').textContent = qty;
  }

  let currentCat = 0;
  function showCategory(i) {
    currentCat = i;
    section.querySelectorAll('[data-zt-cat]').forEach((btn, index) =>
      btn.setAttribute('aria-pressed', String(index === i))
    );
    list.innerHTML = items.filter(item => item.catIdx === i).map(item => row(item)).join('');
  }

  // Dynamic plate layout supporting 1 to 40+ plates cleanly
  const arrangements = [
    null, [61, 0], [42, 22], [36, 22], [34, 25], [30, 27], [27, 29], [27, 29, 1, 0],
    [25, 30, 1, 0], [23, 31, 1, 0], [20, 33, 2, 11], [20, 33, 3, 12], [20, 33, 3, 12],
    [18.5, 34, 4, 14], [18.5, 34, 4, 14], [18, 35, 5, 16], [17.5, 35, 5, 16]
  ];
  function getArrangement(count) {
    if (count < arrangements.length) return arrangements[count];
    const outer = Math.ceil(count * 0.65);
    const inner = count - outer;
    const diameter = Math.max(11, Math.min(17, 175 / outer + 3));
    return [diameter, 36, inner, 17];
  }

  function layTable() {
    // Group unique dish IDs on the gingham cloth
    const grouped = new Map();
    for (const e of entries.values()) grouped.set(e.id, (grouped.get(e.id) || 0) + e.qty);
    const count = grouped.size;
    stage.classList.toggle('zt-full', !!count);
    stage.querySelectorAll('.zt-plate').forEach(el => {
      if (!grouped.has(el.dataset.ztMinus)) el.remove();
    });
    if (!count) return;
    const [diameter, outerR, inner = 0, innerR] = getArrangement(count);
    let i = 0;
    for (const [id, qty] of grouped) {
      const item = menu.get(id);
      const isDrink = item.catIdx === 5 || item.catIdx === 6;
      let plate = stage.querySelector(`[data-zt-minus="${id}"]`);
      if (!plate) {
        plate = document.createElement('button');
        plate.type = 'button';
        plate.className = 'zt-plate';
        plate.dataset.ztMinus = id;
        plate.innerHTML = `<img src="${item.img}" alt="" class="${isDrink ? 'zt-drink' : ''}${item.isJpg && !isDrink ? ' zt-jpg' : ''}">
          <b>${icon('minus')}<span></span></b>`;
        stage.append(plate);
      }
      plate.title = `أنقص ${item.name} (العدد ${qty})`;
      plate.setAttribute('aria-label', plate.title);
      plate.querySelector('span').textContent = qty > 1 ? qty : '';
      const radius = i < inner ? innerR : outerR;
      const n = i < inner ? inner : count - inner;
      const pos = i < inner ? i : i - inner;
      const angle = Math.PI * 2 * pos / n - (n === 2 ? 0 : n === 4 ? Math.PI / 4 : Math.PI / 2);
      plate.style.width = diameter + '%';
      plate.style.left = (50 + Math.cos(angle) * radius) + '%';
      plate.style.top = (50 + Math.sin(angle) * radius) + '%';
      i++;
    }
  }

  function renderDrawer() {
    dialog.querySelectorAll('[data-drawer-tab]').forEach(t =>
      t.setAttribute('aria-selected', String(t.dataset.drawerTab === activeDrawerTab))
    );
    dialog.querySelectorAll('[data-fav-count]').forEach(el => el.textContent = favs.count());
    dialog.querySelectorAll('[data-order-count]').forEach(el => el.textContent = orders.length);

    if (activeDrawerTab === 'favs') {
      const favList = favs.list();
      drawerBody.innerHTML = favList.length
        ? `<div class="zt-lines">${favList.map(item => `
            <div class="zt-row zt-fav-row">
              <img class="${item.catIdx >= 5 ? 'zt-drink' : ''}${item.isJpg && item.catIdx < 5 ? ' zt-jpg' : ''}" src="${item.img}" alt="">
              <div class="zt-copy"><h3>${item.name}</h3><p>${money(item.price)}</p></div>
              <div class="zt-fav-actions">
                <button type="button" class="zt-pill-btn" data-add="${item.id}">${icon('plus')} أضف</button>
                <button type="button" class="zt-icon-del" data-fav-toggle="${item.id}" aria-label="إزالة من المفضّلة">${icon('trash')}</button>
              </div>
            </div>`).join('')}</div>`
        : `<div class="zt-empty-state">
            <p>ما حفظت أطباق مفضّلة بعد.</p>
            <a href="#catalog" class="zt-cta-secondary">تصفّح المنتجات</a>
          </div>`;
      return;
    }

    if (activeDrawerTab === 'orders') {
      drawerBody.innerHTML = orders.length
        ? `<div class="zt-orders">${orders.map(o => `
            <article class="zt-order-card">
              <div class="zt-order-head">
                <strong>طلب #${o.code}</strong>
                <span>${o.date}</span>
              </div>
              <p class="zt-order-meta">${o.fulfillment === 'pickup' ? 'استلام من المطعم' : `توصيل · ${o.area || 'عمّان'}`} · ${o.paymentLabel}</p>
              <ul>${o.items.map(it => `<li><span>${it.qty} × ${it.name}</span><b>${money(it.unitPrice * it.qty)}</b></li>`).join('')}</ul>
              <div class="zt-order-foot">
                <strong>المجموع: ${money(o.total)}</strong>
                <button type="button" class="zt-pill-btn" data-reorder="${o.code}">أعد الطلب</button>
              </div>
            </article>`).join('')}</div>`
        : `<div class="zt-empty-state"><p>لسّا ما عندك طلبات سابقة.</p></div>`;
      return;
    }

    if (activeDrawerTab === 'confirmed' && lastOrder) {
      drawerBody.innerHTML = `
        <div class="zt-confirmed">
          <div class="zt-check-badge">${icon('check')}</div>
          <h3>وصل طلبك بنجاح!</h3>
          <p class="zt-order-num">رقم الطلب: <strong>#${lastOrder.code}</strong></p>
          <p>${lastOrder.fulfillment === 'pickup'
            ? 'طلبك رح يكون جاهز للاستلام خلال 20–25 دقيقة من فرع جبل عمّان.'
            : `رح يوصلك لباب بيتك في ${lastOrder.area || 'عمّان'} خلال 35–45 دقيقة تقريباً.`}</p>
          <div class="zt-receipt">
            ${lastOrder.items.map(it => `<div><span>${it.qty} × ${it.name}</span><b>${money(it.unitPrice * it.qty)}</b></div>`).join('')}
            <div class="zt-receipt-total"><strong>الإجمالي</strong><strong>${money(lastOrder.total)}</strong></div>
          </div>
          <small>تأكيد تجريبي محفوظ في المتصفح فقط — ما تم خصم مبلغ أو إرسال طلب فعلي.</small>
          <div class="zt-links">
            <button type="button" class="zt-btn-blue" data-drawer-tab="orders">عرض طلباتي</button>
            <button type="button" class="zt-btn-yellow" data-drawer-close>العودة للموقع</button>
          </div>
        </div>`;
      return;
    }

    const currentLines = lines();
    if (activeDrawerTab === 'checkout') {
      if (!currentLines.length) {
        activeDrawerTab = 'cart';
        return renderDrawer();
      }
      drawerBody.innerHTML = `
        <form class="zt-checkout" id="zt-checkout-form">
          <div class="zt-fulfill-toggle">
            <button type="button" data-fulfill="delivery" aria-pressed="${fulfillment === 'delivery'}">${icon('truck')} توصيل لباب البيت</button>
            <button type="button" data-fulfill="pickup" aria-pressed="${fulfillment === 'pickup'}">${icon('store')} استلام من المطعم</button>
          </div>
          <label class="zt-field"><span>الاسم الكامل</span><input type="text" name="name" required placeholder="مثال: أحمد المجالي"></label>
          <label class="zt-field"><span>رقم الهاتف</span><input type="tel" name="phone" required placeholder="079 000 0000" dir="ltr"></label>
          ${fulfillment === 'delivery' ? `
            <label class="zt-field"><span>المنطقة في عمّان</span>
              <select name="area">
                <option value="جبل عمّان">جبل عمّان</option>
                <option value="اللويبدة">اللويبدة</option>
                <option value="عبدون">عبدون</option>
                <option value="الشميساني">الشميساني</option>
                <option value="خلدا">خلدا</option>
                <option value="الرابية">الرابية</option>
                <option value="دابوق">دابوق</option>
                <option value="تلاع العلي">تلاع العلي</option>
              </select>
            </label>
            <label class="zt-field"><span>العنوان بالتفصيل</span><input type="text" name="address" required placeholder="اسم الشارع، رقم البناية، الطابق"></label>
          ` : ''}
          <fieldset class="zt-pay-set">
            <legend>طريقة الدفع</legend>
            <label><input type="radio" name="payment" value="cash" checked><span>${icon('cash')} كاش عند الاستلام</span></label>
            <label><input type="radio" name="payment" value="card"><span>${icon('card')} بطاقة عند الباب</span></label>
            <label><input type="radio" name="payment" value="cliq"><span>كليك CliQ</span></label>
          </fieldset>
          <div class="zt-bill-box">
            <div><span>المجموع الفرعي</span><b>${money(subtotal())}</b></div>
            ${discount() ? `<div class="zt-disc"><span>الخصم (${appliedPromo.code})</span><b>-${money(discount())}</b></div>` : ''}
            <div><span>${fulfillment === 'pickup' ? 'الاستلام' : 'التوصيل'}</span><b>${deliveryFee() ? money(deliveryFee()) : 'مجاني'}</b></div>
            <div class="zt-bill-final"><strong>الإجمالي النهائي</strong><strong>${money(total())}</strong></div>
          </div>
          <div class="zt-links">
            <button type="button" class="zt-btn-ghost" data-drawer-tab="cart">رجوع للسلة</button>
            <button type="submit" class="zt-btn-yellow">تأكيد الطلب (${money(total())})</button>
          </div>
        </form>`;
      return;
    }

    // Default: Cart view
    if (!currentLines.length) {
      drawerBody.innerHTML = `
        <div class="zt-empty-state">
          <p class="zt-empty">لسّا سفرتك فاضية، اختار أوّل طبق!</p>
          <div class="zt-links">
            <a href="#catalog" class="zt-btn-blue">تصفّح المنتجات (40)</a>
            <a href="#table" class="zt-btn-yellow">رتّب سفرتك</a>
          </div>
        </div>`;
      return;
    }

    const sub = subtotal();
    const freeThreshold = 25;
    const remaining = Math.max(0, freeThreshold - sub);

    drawerBody.innerHTML = `
      ${fulfillment === 'delivery' ? `
        <div class="zt-delivery-bar">
          <span>${remaining > 0 ? `أضف ${money(remaining)} للحصول على توصيل مجاني!` : 'مبروك! حصلت على توصيل مجاني داخل عمّان'}</span>
          <div class="zt-d-rail"><i style="width:${Math.min(100, (sub / freeThreshold) * 100)}%"></i></div>
        </div>` : ''}
      <div class="zt-lines">
        ${currentLines.map(l => {
          const meta = formatMeta(l);
          const isDrink = l.item.catIdx >= 5;
          return `<div class="zt-row zt-picked" data-line-key="${l.lineKey.replace(/"/g, '&quot;')}">
            <img class="${isDrink ? 'zt-drink' : ''}${l.item.isJpg && !isDrink ? ' zt-jpg' : ''}" alt="" src="${l.item.img}">
            <div class="zt-copy">
              <h3>${l.item.name}</h3>
              ${meta ? `<p class="zt-line-meta">${meta}</p>` : ''}
              <b class="zt-price">${money(l.unitPrice * l.qty)}</b>
            </div>
            <div class="zt-adjust">
              <button type="button" data-line-inc="${l.lineKey.replace(/"/g, '&quot;')}" aria-label="زيادة الكمية">${icon('plus')}</button>
              <span class="zt-qty">${l.qty}</span>
              <button type="button" data-line-dec="${l.lineKey.replace(/"/g, '&quot;')}" aria-label="إنقاص الكمية">${icon('minus')}</button>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="zt-fulfill-toggle compact">
        <button type="button" data-fulfill="delivery" aria-pressed="${fulfillment === 'delivery'}">${icon('truck')} توصيل</button>
        <button type="button" data-fulfill="pickup" aria-pressed="${fulfillment === 'pickup'}">${icon('store')} استلام</button>
        <button type="button" class="zt-clear-btn" data-cart-clear aria-label="مسح السلة">${icon('trash')} مسح</button>
      </div>
      <form class="zt-promo" id="zt-promo-form">
        <input type="text" name="code" placeholder="كود خصم (مثال: ZAWWADEH10)" value="${appliedPromo?.code || ''}" aria-label="كود الخصم">
        <button type="submit">تطبيق</button>
      </form>
      <div class="zt-bill-box">
        <div><span>المجموع الفرعي</span><b>${money(sub)}</b></div>
        ${discount() ? `<div class="zt-disc"><span>الخصم (${appliedPromo.label})</span><b>-${money(discount())}</b></div>` : ''}
        <div><span>${fulfillment === 'pickup' ? 'الاستلام' : 'رسوم التوصيل'}</span><b>${deliveryFee() ? money(deliveryFee()) : 'مجاني'}</b></div>
        <div class="zt-bill-final"><span>الإجمالي</span><strong aria-live="polite">${money(total())}</strong></div>
      </div>
      <div class="zt-links">
        <button type="button" class="zt-btn-blue" data-drawer-tab="checkout">إتمام الطلب ${icon('left')}</button>
        <a href="#booking">احجز طاولة</a>
      </div>`;
  }

  function render() {
    const count = countAll();
    document.querySelectorAll('[data-cart-count]').forEach(el => el.textContent = count);
    section.querySelector('.zt-total strong').textContent = money(subtotal());
    list.querySelectorAll('.zt-row').forEach(el => updateRow(el));
    layTable();
    if (dialog.open) renderDrawer();
  }

  function animateAdd(id, source) {
    if (reduced.matches || !source || dialog.open || !source.animate) return;
    const visible = el => {
      if (!el) return false;
      const r = el.getBoundingClientRect();
      return r.width && r.top + r.height / 2 > 0 && r.top + r.height / 2 < innerHeight;
    };
    const plate = stage.querySelector(`[data-zt-minus="${id}"]`);
    const target = visible(plate) ? plate : [...document.querySelectorAll('[data-cart-open]')].find(visible);
    if (!target || !visible(source)) return;
    const from = source.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    const x = from.left + from.width / 2 - 36, y = from.top + from.height / 2 - 36;
    const dx = to.left + to.width / 2 - 36 - x, dy = to.top + to.height / 2 - 36 - y;
    const flight = new Image();
    flight.className = 'zt-flight';
    flight.alt = '';
    flight.src = menu.get(id).img;
    flight.style.left = x + 'px';
    flight.style.top = y + 'px';
    document.body.append(flight);
    const animation = flight.animate([
      { transform: 'scale(.55)' },
      { transform: `translate(${dx * .5}px,${dy * .5 - 60}px) rotate(-26deg) scale(1.15)`, offset: .45 },
      { transform: `translate(${dx}px,${dy}px) scale(.4)`, opacity: 0 }
    ], { duration: 490, easing: 'cubic-bezier(.3,.02,.24,1)' });
    animation.onfinish = animation.oncancel = () => flight.remove();
  }

  function saveTable() {
    try { localStorage.setItem(key, JSON.stringify([...entries.values()])); } catch {}
    render();
    document.dispatchEvent(new CustomEvent('z:cartchange'));
  }

  function addCustom({ id, qty = 1, sizeId = 'std', extraIds = [], note = '', source }) {
    id = String(id);
    if (!menu.has(id) || !Number.isSafeInteger(qty) || !qty) return;
    const lk = makeLineKey(id, sizeId, extraIds, note);
    const existing = entries.get(lk);
    const nextQty = (existing?.qty || 0) + qty;
    if (nextQty <= 0) entries.delete(lk);
    else entries.set(lk, { lineKey: lk, id, qty: nextQty, sizeId: sizeId || 'std', extraIds: [...extraIds], note: (note || '').trim() });
    saveTable();
    if (qty > 0 && !dialog.open) {
      animateAdd(id, source);
      if (!section.contains(source)) Z.toast(`أضفنا ${menu.get(id).name} لسفرتك`);
    }
  }

  function add(id, qty = 1, source) {
    id = String(id);
    if (!menu.has(id) || !Number.isSafeInteger(qty) || !qty) return;
    if (qty < 0) {
      // Remove from matching plain line first, otherwise any line with this item id
      const targetKey = entries.has(id) ? id : [...entries.keys()].find(k => entries.get(k).id === id);
      if (!targetKey) return;
      const cur = entries.get(targetKey);
      if (cur.qty + qty <= 0) entries.delete(targetKey);
      else cur.qty += qty;
      saveTable();
      return;
    }
    addCustom({ id, qty, source });
  }

  function addSet(ids) {
    if (!ids.every(id => menu.has(id))) return;
    for (const id of ids) {
      const existing = entries.get(id);
      if (existing) existing.qty += 1;
      else entries.set(id, { lineKey: id, id, qty: 1, sizeId: 'std', extraIds: [], note: '' });
    }
    saveTable();
    activeDrawerTab = 'cart';
    open();
  }

  function open(tab = 'cart') {
    activeDrawerTab = tab;
    renderDrawer();
    if (!dialog.open) dialog.showModal();
  }

  // Global click delegation
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-zt-cat], [data-add], [data-zt-minus], [data-cart-open], [data-fav-toggle]');
    if (!btn) return;
    if (btn.hasAttribute('data-fav-toggle')) {
      e.preventDefault();
      e.stopPropagation();
      favs.toggle(btn.dataset.favToggle);
      if (dialog.open && activeDrawerTab === 'favs') renderDrawer();
      return;
    }
    e.preventDefault();
    const data = btn.dataset;
    if ('ztCat' in data) showCategory(Number(data.ztCat));
    else if ('add' in data) add(data.add, Number(data.qty || 1), btn);
    else if ('ztMinus' in data) add(data.ztMinus, -1, btn);
    else open(data.cartOpen || 'cart');
  });

  // Dialog interactions
  dialog.addEventListener('click', e => {
    if (e.target.closest('a, .zt-close, [data-drawer-close]')) { dialog.close(); return; }
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { dialog.close(); return; }
    }
    const tabBtn = e.target.closest('[data-drawer-tab]');
    if (tabBtn) { activeDrawerTab = tabBtn.dataset.drawerTab; renderDrawer(); return; }

    const fulfillBtn = e.target.closest('[data-fulfill]');
    if (fulfillBtn) { fulfillment = fulfillBtn.dataset.fulfill; renderDrawer(); return; }

    if (e.target.closest('[data-cart-clear]')) {
      entries.clear();
      appliedPromo = null;
      saveTable();
      Z.toast('تم مسح السفرة');
      return;
    }

    const inc = e.target.closest('[data-line-inc]');
    if (inc && entries.has(inc.dataset.lineInc)) {
      entries.get(inc.dataset.lineInc).qty += 1;
      saveTable();
      return;
    }
    const dec = e.target.closest('[data-line-dec]');
    if (dec && entries.has(dec.dataset.lineDec)) {
      const cur = entries.get(dec.dataset.lineDec);
      cur.qty -= 1;
      if (cur.qty <= 0) entries.delete(cur.lineKey);
      saveTable();
      return;
    }
    const reorderBtn = e.target.closest('[data-reorder]');
    if (reorderBtn) {
      const old = orders.find(o => o.code === reorderBtn.dataset.reorder);
      if (old) {
        old.items.forEach(it => {
          if (menu.has(it.id)) addCustom({ id: it.id, qty: it.qty, sizeId: it.sizeId || 'std', extraIds: it.extraIds || [], note: it.note || '' });
        });
        activeDrawerTab = 'cart';
        renderDrawer();
        Z.toast(`أضفنا طلب #${old.code} لسفرتك`);
      }
    }
  });

  dialog.addEventListener('submit', e => {
    if (e.target.id === 'zt-promo-form') {
      e.preventDefault();
      const raw = new FormData(e.target).get('code').toString().trim().toUpperCase();
      if (!raw) { appliedPromo = null; renderDrawer(); return; }
      const match = promoCodes[raw];
      if (match) {
        appliedPromo = { code: raw, ...match };
        Z.toast(`تم تطبيق الكود: ${match.label}`);
      } else {
        appliedPromo = null;
        Z.toast('كود الخصم غير صالح — جرّب ZAWWADEH10');
      }
      renderDrawer();
      return;
    }
    if (e.target.id === 'zt-checkout-form') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const payMap = { cash: 'كاش عند الاستلام', card: 'بطاقة عند الباب', cliq: 'كليك CliQ' };
      const payKey = fd.get('payment') || 'cash';
      const newOrder = {
        code: 'ZW-' + Math.floor(1000 + Math.random() * 9000),
        date: new Intl.DateTimeFormat('ar-JO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date()),
        name: String(fd.get('name') || '').trim(),
        phone: String(fd.get('phone') || '').trim(),
        area: String(fd.get('area') || 'جبل عمّان'),
        address: String(fd.get('address') || '').trim(),
        fulfillment,
        paymentLabel: payMap[payKey] || payMap.cash,
        items: lines().map(l => ({ id: l.id, name: l.item.name, qty: l.qty, unitPrice: l.unitPrice, sizeId: l.sizeId, extraIds: l.extraIds, note: l.note })),
        subtotal: subtotal(),
        discount: discount(),
        delivery: deliveryFee(),
        total: total()
      };
      orders.unshift(newOrder);
      orders = orders.slice(0, 12);
      try { localStorage.setItem(ordersKey, JSON.stringify(orders)); } catch {}
      lastOrder = newOrder;
      entries.clear();
      appliedPromo = null;
      activeDrawerTab = 'confirmed';
      saveTable();
      Z.toast(`تم تأكيد طلبك #${newOrder.code}`);
    }
  });

  document.addEventListener('z:favchange', () => {
    document.querySelectorAll('[data-fav-count]').forEach(el => el.textContent = favs.count());
  });

  Z.cart = { lines, total: subtotal, grandTotal: total, count: countAll, qtyByItem, add, addCustom, addSet, open };
  showCategory(0);
  render();
})();
