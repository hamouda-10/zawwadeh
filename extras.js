(() => {
  'use strict';
  const { icon, toast } = window.Z;

  // Story, Kitchen Pillars & Authentic Reviews
  const story = document.getElementById('story');
  if (story) {
    story.innerHTML = `
      <div class="zs-head">
        <div class="zs-intro">
          <p class="zs-kicker">حكاية زوّادة</p>
          <h2 class="display" id="story-title">مطبخ شامي على <span>أصوله</span></h2>
          <p>في بيت حجري قديم بجبل عمّان، منصحى كل يوم قبل الضحى لنعجن الطابون على إيدينا، ونخلط السمّاق البلدي مع زيت زيتون معصور عالبارد. كل طبق بيطلع على مهله بنفس نفس الدار.</p>
        </div>
        <div class="zs-pillars">
          <div class="zs-pillar">
            <strong>زيت زيتون بلدي</strong>
            <span>معصور عالبارد من كروم عجلون وإربد للمقبلات والمسخّن.</span>
          </div>
          <div class="zs-pillar">
            <strong>طابون حطب يومي</strong>
            <span>خبز سخن بينخبز كل ساعة على حصى النار بطعم الدخان الطيّب.</span>
          </div>
          <div class="zs-pillar">
            <strong>لحوم طازجة يومياً</strong>
            <span>لحم بلدي طازج ومتبّل ببهارات شامية مطحونة داخل مطبخنا.</span>
          </div>
          <div class="zs-pillar">
            <strong>توصيل سريع بعمّان</strong>
            <span>تغليف حراري يحافظ على السخونة من 35 إلى 45 دقيقة.</span>
          </div>
        </div>
      </div>

      <div class="zs-reviews-head">
        <h3 class="display">شو بيحكوا <span>ضيوفنا</span></h3>
        <span class="zs-note">آراء من ضيوف زوّادة في جبل عمّان</span>
      </div>
      <div class="zs-reviews">
        <article class="zs-quote">
          <p>«المسخّن بيذكّرني بطابون ستّي بالزبط — البصل مكرمل عالأصول والخبز بيوصل سخن وما بنشف.»</p>
          <footer><strong>طارق الروابدة</strong><span>جبل عمّان · طلب مسخّن الطابون</span></footer>
        </article>
        <article class="zs-quote">
          <p>«رتّبت سفرة كاملة للجمعة من الموقع خلال دقيقة، المنسف والفتّوش وصلوا مرتّبين والكل سألني من وين!»</p>
          <footer><strong>رنا الكيلاني</strong><span>اللويبدة · عزومة المنسف الملكي</span></footer>
        </article>
        <article class="zs-quote">
          <p>«قعدة الترّاس العصر مع كاسة شاي بالميرمية والصنوبر وحمّص بالزيت — أحلى مكان تهرب إلو بعمّان.»</p>
          <footer><strong>يزن حداد</strong><span>عبدون · جلسة عالترّاس</span></footer>
        </article>
      </div>`;
  }

  // Location, Delivery Info & FAQ Accordion
  const faq = document.getElementById('faq');
  if (faq) {
    const questions = [
      ['هل التوصيل متاح لكل مناطق عمّان؟', 'نعم، نوصل إلى جبل عمّان، اللويبدة، عبدون، الشميساني، الرابية، تلاع العلي، خلدا ودابوق خلال 35–45 دقيقة. التوصيل مجاني للطلبات فوق 25 دينار أردني، وبغير هيك رسوم ثابتة 1.5 د.أ.'],
      ['هل كل اللحوم حلال وطازجة؟', 'بكل تأكيد. نستخدم لحم بلدي ودجاج طازج يومياً، وكل الوصفات محضّرة داخل مطبخنا بدون أي مواد حافظة أو مجمّدة.'],
      ['في خيارات نباتية أو بدون غلوتين؟', 'نعم! عندنا أكثر من 18 صنف نباتي من المقبّلات، المناقيش، السلطات، الحلو والمشروبات، وتقدر تصفّيهم بضغطة زر من قسم «كل أطباق زوّادة».'],
      ['بتجهّزوا عزائم ومناسبات كبيرة؟', 'أكيد! جهّزنا لك سفرات جاهزة جاهزة للطلب فوراً، وإذا عندك عزومة أكبر من 12 شخص تواصل معنا قبل 24 ساعة لنجهّز لك صواني منسف ومسخّن ومشاوي.'],
      ['كيف أقدر أستخدم كود الخصم؟', 'بعد ما تضيف أطباقك على السفرة، افتح السلة وحط كود ZAWWADEH10 لخصم 10% أو JUMAA15 لخصم 15% أو AMMAN2 لخصم دينارين مباشرة.'],
      ['هل لازم أحجز طاولة مسبقاً؟', 'يفضّل الحجز أيام الخميس والجمعة وبالأخص لجلسات الترّاس. تقدر تجهّز بطاقة حجزك مباشرة من قسم الحجز خلال ثوانٍ.']
    ];
    faq.innerHTML = `
      <div class="zf-grid">
        <div class="zf-visit">
          <p class="zs-kicker">زورنا أو اطلب لباب بيتك</p>
          <h2 class="display" id="faq-title">أسئلة <span>شائعة</span></h2>
          <p class="zf-lead">إذا عندك أي استفسار قبل الطلب أو الحجز، هون أجوبة سريعة لأكثر الأسئلة.</p>
          <div class="zf-info-card">
            <div><i data-ext-icon="pin">${icon('pin')}</i><div><strong>العنوان</strong><span>شارع الرينبو، قرب الدوار الأول، جبل عمّان</span></div></div>
            <div><i data-ext-icon="clock">${icon('clock')}</i><div><strong>ساعات العمل</strong><span>يومياً 12:00 ظهراً – 11:00 مساءً · الجمعة 1:00 – 12:00</span></div></div>
            <div><i data-ext-icon="phone">${icon('phone')}</i><div><strong>الهاتف والطلبات</strong><button type="button" class="zf-copy-phone" id="copy-phone" dir="ltr">+962 6 462 1984</button></div></div>
          </div>
        </div>
        <div class="zf-list">
          ${questions.map(([q, a], i) => `
            <details class="zf-item"${i === 0 ? ' open' : ''}>
              <summary><span>${q}</span>${icon('chevronDown')}</summary>
              <p>${a}</p>
            </details>`).join('')}
        </div>
      </div>`;

    faq.querySelector('#copy-phone')?.addEventListener('click', () => {
      navigator.clipboard?.writeText('+96264621984').catch(() => {});
      toast('نسخنا رقم هاتف زوّادة: +962 6 462 1984');
    });
  }

  // Footer newsletter form
  const newsForm = document.getElementById('footer-news');
  if (newsForm) {
    newsForm.addEventListener('submit', e => {
      e.preventDefault();
      const input = newsForm.querySelector('#news-email');
      const val = input.value.trim();
      if (!val || !val.includes('@')) {
        toast('رجاءً اكتب بريد إلكتروني صحيح');
        input.focus();
        return;
      }
      input.value = '';
      toast('يا هلا فيك! رح توصلك أطباقنا الموسمية أول بأول');
    });
  }

  // Scroll-spy for active navigation underline
  const navLinks = [...document.querySelectorAll('#nav a')];
  const targets = navLinks
    .map(a => ({ a, el: document.querySelector(a.getAttribute('href')) }))
    .filter(x => x.el);

  let spyTick = false;
  function updateSpy() {
    const mid = window.scrollY + window.innerHeight * 0.35;
    let current = targets[0];
    for (const t of targets) {
      const top = t.el.getBoundingClientRect().top + window.scrollY;
      if (top <= mid) current = t;
    }
    if (current) {
      navLinks.forEach(l => l.classList.toggle('current', l === current.a));
    }
  }
  document.addEventListener('scroll', () => {
    if (spyTick) return;
    spyTick = true;
    requestAnimationFrame(() => { updateSpy(); spyTick = false; });
  }, { passive: true });
})();
