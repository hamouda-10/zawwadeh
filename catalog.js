(() => {
  'use strict';
  const { items, cats, money, icon, favs, byId } = window.Z;
  const host = document.getElementById('catalog');
  const modal = document.getElementById('dish-modal');
  if (!host || !modal) return;

  const state = {
    query: '',
    cat: 'all', // 'all' | 'favs' | 0..6
    tag: 'all', // 'all' | 'popular' | 'veg' | 'spicy' | 'new'
    sort: 'default' // 'default' | 'price-asc' | 'price-desc'
  };

  const tagLabels = {
    popular: 'الأكثر طلباً',
    veg: 'نباتي',
    spicy: 'حار',
    new: 'جديد',
    signature: 'طبق الدار'
  };

  host.innerHTML = `
    <div class="zc-head">
      <div>
        <h2 class="display" id="catalog-title">كل أطباق <span>زوّادة</span></h2>
        <p class="zc-sub">تشكيلة واسعة من المطبخ الشامي والأردني — ${items.length} صنف محضّر طازج يومياً.</p>
      </div>
      <div class="zc-search-wrap">
        <label class="zc-search" aria-label="ابحث في المنيو">
          ${icon('search')}
          <input type="search" id="zc-search-input" placeholder="ابحث عن طبق، مكوّن، أو مشروب...">
          <button type="button" id="zc-search-clear" aria-label="مسح البحث" hidden>${icon('close')}</button>
        </label>
        <select id="zc-sort" aria-label="ترتيب الأطباق">
          <option value="default">الترتيب المقترح</option>
          <option value="price-asc">الأقل سعراً</option>
          <option value="price-desc">الأعلى سعراً</option>
        </select>
      </div>
    </div>

    <div class="zc-toolbar">
      <div class="zc-cats" role="tablist" aria-label="أقسام المنتجات">
        <button type="button" role="tab" data-zc-cat="all" aria-selected="true">الكل (${items.length})</button>
        ${cats.map((c, i) => {
          const n = items.filter(it => it.catIdx === i).length;
          return `<button type="button" role="tab" data-zc-cat="${i}" aria-selected="false">${c} (${n})</button>`;
        }).join('')}
        <button type="button" role="tab" data-zc-cat="favs" aria-selected="false">${icon('heart')} المفضّلة (<b data-fav-count>${favs.count()}</b>)</button>
      </div>
      <div class="zc-tags" role="group" aria-label="تصنيف سريع">
        <button type="button" data-zc-tag="all" aria-pressed="true">الكل</button>
        <button type="button" data-zc-tag="popular" aria-pressed="false">الأكثر طلباً</button>
        <button type="button" data-zc-tag="veg" aria-pressed="false">نباتي</button>
        <button type="button" data-zc-tag="spicy" aria-pressed="false">حار</button>
        <button type="button" data-zc-tag="new" aria-pressed="false">جديد</button>
        <span class="zc-count" id="zc-result-count"></span>
      </div>
    </div>

    <div class="zc-grid" id="zc-grid"></div>`;

  const grid = host.querySelector('#zc-grid');
  const searchInput = host.querySelector('#zc-search-input');
  const clearBtn = host.querySelector('#zc-search-clear');
  const sortSelect = host.querySelector('#zc-sort');
  const resultCount = host.querySelector('#zc-result-count');

  function getFiltered() {
    const q = state.query.trim().toLowerCase();
    let list = items.filter(item => {
      if (state.cat === 'favs' && !favs.has(item.id)) return false;
      if (state.cat !== 'all' && state.cat !== 'favs' && item.catIdx !== Number(state.cat)) return false;
      if (state.tag !== 'all' && !item.tags.includes(state.tag)) return false;
      if (q) {
        const hay = [item.name, item.desc, item.cat, ...item.ingredients].join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (state.sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (state.sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    return list;
  }

  function cardMeta(item) {
    const bits = [item.cat];
    const special = item.tags.find(t => t === 'new' || t === 'popular' || t === 'veg' || t === 'spicy');
    if (special) bits.push(tagLabels[special]);
    bits.push(item.prep);
    return bits.join(' · ');
  }

  function renderGrid() {
    const list = getFiltered();
    resultCount.textContent = `${list.length} صنف`;
    clearBtn.hidden = !state.query;

    host.querySelectorAll('[data-zc-cat]').forEach(btn =>
      btn.setAttribute('aria-selected', String(btn.dataset.zcCat === String(state.cat)))
    );
    host.querySelectorAll('[data-zc-tag]').forEach(btn =>
      btn.setAttribute('aria-pressed', String(btn.dataset.zcTag === state.tag))
    );

    if (!list.length) {
      grid.innerHTML = `
        <div class="zc-empty">
          <p>${state.cat === 'favs' ? 'لسّا ما أضفت أي طبق لقائمة المفضّلة.' : 'ما لقينا أطباق تطابق بحثك.'}</p>
          <button type="button" class="zc-reset-btn" id="zc-reset">عرض كل الأطباق</button>
        </div>`;
      return;
    }

    grid.innerHTML = list.map(item => {
      const inCart = Z.cart?.qtyByItem(item.id) || 0;
      const isFav = favs.has(item.id);
      const isDrink = item.catIdx >= 5;
      const isPlate = !isDrink && !item.isJpg;
      return `
        <article class="zc-card" data-card-id="${item.id}">
          <div class="zc-media">
            <button type="button" class="zc-open" data-dish-open="${item.id}" aria-label="عرض تفاصيل ${item.name}">
              <img src="${item.img}" alt="${item.name}" loading="lazy" class="${isDrink ? 'zc-cover' : isPlate ? 'zc-plate' : 'zc-cover-jpg'}">
            </button>
            <button type="button" class="zc-fav${isFav ? ' active' : ''}" data-fav-toggle="${item.id}" aria-label="${isFav ? 'إزالة من المفضّلة' : 'حفظ في المفضّلة'}" aria-pressed="${isFav}">
              ${icon('heart')}
            </button>
          </div>
          <div class="zc-body">
            <p class="zc-meta">${cardMeta(item)}</p>
            <button type="button" class="zc-title-btn" data-dish-open="${item.id}">
              <h3>${item.name}</h3>
            </button>
            <p class="zc-desc">${item.desc}</p>
            <div class="zc-foot">
              <strong class="zc-price">${money(item.price)}</strong>
              <div class="zc-action">
                ${inCart > 0
                  ? `<div class="zc-stepper">
                      <button type="button" data-add="${item.id}" aria-label="زيادة ${item.name}">${icon('plus')}</button>
                      <span>${inCart}</span>
                      <button type="button" data-zt-minus="${item.id}" aria-label="إنقاص ${item.name}">${icon('minus')}</button>
                    </div>`
                  : `<button type="button" class="zc-add-btn" data-add="${item.id}">${icon('plus')} أضف</button>`}
              </div>
            </div>
          </div>
        </article>`;
    }).join('');
  }

  // Dish detail & customization modal
  let modalState = { id: null, sizeId: 'std', extraIds: new Set(), qty: 1, note: '' };

  function calcModalTotal() {
    const item = byId(modalState.id);
    if (!item) return 0;
    let price = item.price;
    const size = item.sizes.find(s => s.id === modalState.sizeId);
    if (size) price += size.add;
    for (const eid of modalState.extraIds) {
      const ex = item.extras.find(e => e.id === eid);
      if (ex) price += ex.price;
    }
    return Math.round(price * modalState.qty * 100) / 100;
  }

  function openDishModal(id) {
    const item = byId(id);
    if (!item) return;
    modalState = { id, sizeId: 'std', extraIds: new Set(), qty: 1, note: '' };
    const isFav = favs.has(item.id);
    const isDrink = item.catIdx >= 5;
    const isPlate = !isDrink && !item.isJpg;

    modal.innerHTML = `
      <div class="dm-grid">
        <div class="dm-media">
          <img src="${item.img}" alt="${item.name}" class="${isPlate ? 'dm-plate' : 'dm-cover'}">
          <button type="button" class="dm-close" data-dm-close aria-label="إغلاق">${icon('close')}</button>
          <button type="button" class="dm-fav${isFav ? ' active' : ''}" data-fav-toggle="${item.id}" aria-label="حفظ في المفضّلة" aria-pressed="${isFav}">${icon('heart')}</button>
        </div>
        <div class="dm-body">
          <p class="dm-kicker">${item.cat} · ${item.prep} · ${item.serves} · ${item.cal} سعرة</p>
          <h2 id="dm-title" class="display">${item.name}</h2>
          <p class="dm-desc">${item.desc}</p>
          <div class="dm-ing">
            <h3>المكوّنات</h3>
            <p>${item.ingredients.join(' · ')}</p>
          </div>
          ${item.sizes.length ? `
            <fieldset class="dm-set">
              <legend>الحجم</legend>
              <div class="dm-options">
                ${item.sizes.map(s => `
                  <label>
                    <input type="radio" name="dm-size" value="${s.id}" ${s.id === 'std' ? 'checked' : ''}>
                    <span>${s.label} <b>${s.add ? `+${money(s.add)}` : 'أساسي'}</b></span>
                  </label>`).join('')}
              </div>
            </fieldset>` : ''}
          ${item.extras.length ? `
            <fieldset class="dm-set">
              <legend>إضافات اختيارية</legend>
              <div class="dm-extras">
                ${item.extras.map(ex => `
                  <label>
                    <input type="checkbox" name="dm-extra" value="${ex.id}">
                    <span><i>${ex.name}</i><b>+${money(ex.price)}</b></span>
                  </label>`).join('')}
              </div>
            </fieldset>` : ''}
          <label class="dm-note">
            <span>ملاحظات للمطبخ (اختياري)</span>
            <input type="text" id="dm-note-input" placeholder="مثال: بدون بصل، شطة زيادة، خبز محمّص زيادة...">
          </label>
          <div class="dm-footer">
            <div class="dm-qty">
              <button type="button" data-dm-step="-1" aria-label="تقليل الكمية">${icon('minus')}</button>
              <strong id="dm-qty-val">1</strong>
              <button type="button" data-dm-step="1" aria-label="زيادة الكمية">${icon('plus')}</button>
            </div>
            <button type="button" class="dm-submit" id="dm-add-btn">
              ${icon('plus')} أضف للسفرة <b id="dm-total">${money(calcModalTotal())}</b>
            </button>
          </div>
        </div>
      </div>`;
    if (!modal.open) modal.showModal();
  }

  function syncModalPrice() {
    const qtyEl = modal.querySelector('#dm-qty-val');
    const totalEl = modal.querySelector('#dm-total');
    if (qtyEl) qtyEl.textContent = modalState.qty;
    if (totalEl) totalEl.textContent = money(calcModalTotal());
  }

  // Event bindings
  searchInput.addEventListener('input', () => { state.query = searchInput.value; renderGrid(); });
  clearBtn.addEventListener('click', () => { state.query = ''; searchInput.value = ''; renderGrid(); searchInput.focus(); });
  sortSelect.addEventListener('change', () => { state.sort = sortSelect.value; renderGrid(); });

  host.addEventListener('click', e => {
    const catBtn = e.target.closest('[data-zc-cat]');
    if (catBtn) { state.cat = catBtn.dataset.zcCat; renderGrid(); return; }
    const tagBtn = e.target.closest('[data-zc-tag]');
    if (tagBtn) { state.tag = tagBtn.dataset.zcTag; renderGrid(); return; }
    if (e.target.closest('#zc-reset')) {
      state.query = ''; state.cat = 'all'; state.tag = 'all'; state.sort = 'default';
      searchInput.value = ''; sortSelect.value = 'default';
      renderGrid();
    }
  });

  document.addEventListener('click', e => {
    const openBtn = e.target.closest('[data-dish-open]');
    if (openBtn) {
      e.preventDefault();
      openDishModal(openBtn.dataset.dishOpen);
    }
  });

  modal.addEventListener('click', e => {
    if (e.target.closest('[data-dm-close]')) { modal.close(); return; }
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) { modal.close(); return; }
    }
    const step = e.target.closest('[data-dm-step]');
    if (step) {
      modalState.qty = Math.max(1, Math.min(20, modalState.qty + Number(step.dataset.dmStep)));
      syncModalPrice();
      return;
    }
    if (e.target.closest('#dm-add-btn')) {
      const note = modal.querySelector('#dm-note-input')?.value || '';
      Z.cart.addCustom({
        id: modalState.id,
        qty: modalState.qty,
        sizeId: modalState.sizeId,
        extraIds: [...modalState.extraIds],
        note,
        source: e.target.closest('#dm-add-btn')
      });
      modal.close();
    }
  });

  modal.addEventListener('change', e => {
    if (e.target.name === 'dm-size') {
      modalState.sizeId = e.target.value;
      syncModalPrice();
    } else if (e.target.name === 'dm-extra') {
      if (e.target.checked) modalState.extraIds.add(e.target.value);
      else modalState.extraIds.delete(e.target.value);
      syncModalPrice();
    }
  });

  document.addEventListener('z:cartchange', renderGrid);
  document.addEventListener('z:favchange', () => {
    renderGrid();
    if (modal.open && modalState.id) {
      const fBtn = modal.querySelector('.dm-fav');
      if (fBtn) {
        const active = favs.has(modalState.id);
        fBtn.classList.toggle('active', active);
        fBtn.setAttribute('aria-pressed', String(active));
      }
    }
  });

  renderGrid();
})();
