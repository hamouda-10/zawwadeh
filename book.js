(() => {
  const menu = document.getElementById('menu');
  const { cats, items, icon, money } = window.Z;
  const photos = [
    'assets/feast.webp',
    'assets/fire.webp',
    'assets/olives.webp',
    'assets/zaatar.jpg',
    'assets/sweet.webp',
    'assets/lemon.webp',
    'assets/sage_tea.jpg'
  ];
  const folio = new Intl.NumberFormat('ar-EG');

  // The cloth cover is a little print of Amman above two lemon branches.
  const print = `
    <svg class="zbook-print" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <path id="zbook-star" d="M0-12 Q1-1 9 0 Q1 1 0 12 Q-1 1-9 0 Q-1-1 0-12Z" fill="currentColor"/>
        <g id="zbook-leaf">
          <path fill="currentColor" d="M0 0 Q-5-29 32-38 Q32-7 0 0"/>
          <path fill="none" stroke="#c23720" stroke-width="1.6" d="M-1 2 Q11-16 26-30"/>
        </g>
        <g id="zbook-lemon">
          <path d="M0 0 Q2-9 9-6 C28-19 55-7 56 16 Q62 24 53 25 C35 43 2 28 4 5Z"/>
          <path fill="none" stroke="#c23720" stroke-width="1.7" stroke-linecap="round" d="M14 2Q26-8 38 0M44 3l1 1M17 15h.5m3 4h.5m4-3h.5m3 4h.5m5-5h.5"/>
        </g>
        <g id="zbook-branch" fill="#ffce35">
          <path fill="none" stroke="currentColor" stroke-width="2.4" d="M197 408 Q90 449 47 326 M97 404Q61 368 73 328M140 418Q111 412 95 379M83 392Q104 413 113 430"/>
          <use href="#zbook-leaf" transform="translate(62 360) rotate(-56) scale(.82)"/>
          <use href="#zbook-leaf" transform="translate(74 375) rotate(-19) scale(.94)"/>
          <use href="#zbook-leaf" transform="translate(86 393) rotate(-110) scale(1.12 .85)"/>
          <use href="#zbook-leaf" transform="translate(136 417) rotate(-30) scale(.95)"/>
          <use href="#zbook-leaf" transform="translate(177 414) rotate(-92) scale(-1 .83)"/>
          <use href="#zbook-lemon" transform="translate(74 343) rotate(-7)"/>
          <use href="#zbook-lemon" transform="translate(108 424) rotate(32) scale(.74)"/>
          <use href="#zbook-star" x="146" y="354"/>
          <use href="#zbook-star" transform="translate(50 440) scale(.8)"/>
          <circle cx="53" cy="311" r="3"/><circle cx="157" cy="380" r="3.5"/>
        </g>
        <g id="zbook-house" fill="currentColor">
          <path d="M0 0V-29H20V-21H33V0Z"/>
          <path d="M6-16v-6m8 6v-6m-8 17v-6m8 6v-6m11 6v-11" stroke="#c23720" stroke-width="3.25"/>
        </g>
        <g id="zbook-sprig">
          <path d="M67 151 Q38 90 104 55M57 112L38 87" fill="none" stroke="currentColor" stroke-width="2"/>
          <use href="#zbook-leaf" transform="translate(61 133) rotate(0) scale(.74)"/>
          <use href="#zbook-leaf" transform="translate(64 89) rotate(-41) scale(.77)"/>
          <use href="#zbook-leaf" transform="translate(72 79) rotate(41) scale(.76)"/>
          <use href="#zbook-leaf" transform="translate(95 61) rotate(17) scale(.85)"/>
          <circle cx="44" cy="85" r="7"/><circle cx="45" cy="121" r="6"/>
          <circle cx="51" cy="165" r="3"/>
          <use href="#zbook-star" x="109" y="114"/>
          <use href="#zbook-star" transform="translate(46 53) scale(.65)"/>
        </g>
      </defs>
      <g fill="#ffce35" stroke-linejoin="round" stroke-linecap="round">
        <path fill="none" stroke="currentColor" stroke-width="2" d="M47 21H353Q354 46 378 46V454Q353 456 353 479H47Q46 454 22 454V46Q47 45 47 21Z"/>
        <rect x="15" y="14" width="370" height="472" rx="3" fill="none" stroke="currentColor"/>
        <use href="#zbook-sprig"/><use href="#zbook-sprig" transform="translate(400 0) scale(-1 1)"/>
        <circle cx="200" cy="98" r="36"/>
        <path d="M126 137Q198 77 274 137H126Z" fill="#c23720"/>
        <path d="M173 96V81H170L177 68L184 81H181V96ZM205 102A13 13 0 0 1 231 102V114H205Z" fill="currentColor"/>
        <use href="#zbook-house" transform="translate(123 136) scale(.9 .78)"/>
        <use href="#zbook-house" transform="translate(191 125) scale(-1.2 1.13)"/>
        <use href="#zbook-house" transform="translate(198 134) scale(1.25 1)"/>
        <use href="#zbook-house" transform="translate(269 136) scale(-.78 .84)"/>
        <path fill="none" stroke="currentColor" stroke-width="3.5" d="M110 139Q195 105 289 141 M142 143Q198 125 253 145 M184 143Q204 139 224 144"/>
        <use href="#zbook-star" x="203" y="44"/>
        <use href="#zbook-star" transform="translate(151 70) scale(.6)"/>
        <use href="#zbook-star" transform="translate(243 80) scale(.7)"/>
        <use href="#zbook-branch"/><use href="#zbook-branch" transform="translate(400 0) scale(-1 1)"/>
        <use href="#zbook-star" transform="translate(200 380) scale(1.4)"/>
      </g>
    </svg>`;

  const cover = `
    <button class="zbook-front zbook-cover" type="button" data-to="1" aria-label="افتح المنيو">
      ${print}
      <svg class="zbook-logo" viewBox="0 0 200 100" aria-hidden="true"><use href="#wordmark"/></svg>
      <span class="zbook-title">دفتر الأكلات</span>
      <span class="zbook-city">عمّان، الأردن</span>
    </button>`;

  function chapter(cat, i) {
    const dishes = items.filter(item => item.cat === cat).map(item => `
      <li>
        <div class="zbook-dish">
          <strong>${item.name}</strong>
          <span class="zbook-price">${money(item.price)}</span>
          <span class="zbook-description">${item.desc}</span>
        </div>
        <button type="button" class="zbook-add" data-add="${item.id}" aria-label="أضف ${item.name} للسفرة">${icon('plus')}</button>
      </li>`).join('');
    return `
      <article class="zbook-back" inert>
        <header class="zbook-heading">
          <img src="${photos[i]}" loading="lazy" alt="">
          <h3>${cat}</h3>
          <span class="zbook-number" aria-hidden="true">${folio.format(i + 1)}</span>
        </header>
        <ul>${dishes}</ul>
        <span class="zbook-ornament" aria-hidden="true">✦</span>
      </article>`;
  }

  function photo(i) {
    const next = i + 2;
    const canTurn = next <= cats.length;
    const tag = canTurn ? 'button' : 'div';
    const attrs = canTurn ? `type="button" data-to="${next}" aria-label="اقلب إلى ${cats[next - 1]}"` : '';
    return `
      <${tag} class="zbook-front zbook-photo" ${attrs} inert>
        <img src="${photos[i]}" alt="" loading="lazy">
      </${tag}>`;
  }

  // A leaf carries the previous chapter's photograph on the front and
  // the next chapter's prices on the reverse. All leaves share one hinge.
  const leaves = Array.from({ length: cats.length + 1 }, (_, i) => `
    <div class="zbook-leaf" style="--index:${i}">
      ${i === 0 ? cover : photo(i - 1)}
      ${i === cats.length ? '<span class="zbook-ribbon"></span>' : chapter(cats[i], i)}
    </div>`);

  menu.setAttribute('aria-label', 'منيو زوّادة');
  menu.innerHTML = `
    <svg class="zbook-mural" aria-hidden="true" viewBox="0 0 200 100"><use href="#wordmark"/></svg>
    <div class="zbook-stage" dir="ltr">
      <div class="zbook-book">${leaves.join('')}</div>
    </div>
    <div class="zbook-controls">
      <button type="button" class="zbook-start" data-to="1">افتح المنيو ${icon('left')}</button>
      <div class="zbook-pager" role="group" aria-label="تصفّح المنيو" hidden>
        <button type="button" class="zbook-prev" aria-label="الصفحة السابقة">${icon('right')}</button>
        ${cats.map((cat, i) => `<button type="button" class="zbook-tab" data-to="${i + 1}">${cat}</button>`).join('')}
        <button type="button" class="zbook-next" aria-label="الصفحة التالية">${icon('left')}</button>
      </div>
    </div>`;

  const stage = menu.querySelector('.zbook-stage');
  const sheets = Array.from(menu.querySelectorAll('.zbook-leaf'));
  const tabs = Array.from(menu.querySelectorAll('.zbook-tab'));
  const start = menu.querySelector('.zbook-start');
  const pager = menu.querySelector('.zbook-pager');
  const prev = menu.querySelector('.zbook-prev');
  const next = menu.querySelector('.zbook-next');
  const singlePage = matchMedia('(max-width: 760px)');
  let current = 0;
  let swipe = null;

  function setFaces() {
    sheets.forEach((leaf, i) => {
      leaf.querySelector('.zbook-front').inert = i !== current || (current > 0 && singlePage.matches);
      const back = leaf.querySelector('.zbook-back');
      if (back) back.inert = i + 1 !== current;
    });
  }

  function show(page) {
    if (page === current || page < 0 || page > cats.length) return;
    const restoreFocus = menu.contains(document.activeElement);
    menu.classList.toggle('zbook-open', page > 0);
    sheets.forEach((leaf, i) => {
      const order = page > current ? i - current : current - 1 - i;
      leaf.style.setProperty('--wait', Math.max(order, 0) * 95 + 'ms');
      leaf.classList.toggle('zbook-turned', i < page);
    });
    current = page;
    setFaces();
    start.hidden = page !== 0;
    pager.hidden = page === 0;
    prev.dataset.to = page - 1;
    prev.setAttribute('aria-label', page === 1 ? 'أغلق المنيو' : 'الصفحة السابقة');
    next.dataset.to = page + 1;
    next.disabled = page === cats.length;
    tabs.forEach((tab, i) => tab.setAttribute('aria-current', i + 1 === page ? 'page' : 'false'));
    if (restoreFocus) (page ? tabs[page - 1] : start).focus({ preventScroll: true });
  }

  singlePage.addEventListener('change', setFaces);
  menu.addEventListener('click', event => {
    const button = event.target.closest('[data-to]');
    if (button) show(Number(button.dataset.to));
  });
  menu.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft') show(current + 1);
    else if (event.key === 'ArrowRight') show(current - 1);
    else if (event.key === 'Escape') show(0);
    else return;
    event.preventDefault();
  });
  stage.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || event.target.closest('[data-add]')) return;
    swipe = { x: event.clientX, y: event.clientY, pointer: event.pointerId };
  });
  stage.addEventListener('pointercancel', () => { swipe = null; });
  stage.addEventListener('pointerup', event => {
    if (!swipe || swipe.pointer !== event.pointerId) return;
    const dx = event.clientX - swipe.x;
    const dy = event.clientY - swipe.y;
    swipe = null;
    if (Math.abs(dx) < Math.max(42, Math.abs(dy) * 1.3)) return;
    // Pull the left page rightward in an Arabic book.
    show(current === 0 ? 1 : current + Math.sign(dx));
  });
})();
