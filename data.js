'use strict';
(() => {
  const cats = ['الرئيسية', 'المقبّلات', 'الحلو', 'المشروبات'];
  const menu = [
    ['musakhan', 'مسخّن الطابون', 'دجاج محمّر على خبز الطابون، مع بصل مكرمل وسمّاق بلدي وصنوبر محمّص.', 8.5],
    ['kofta', 'كفتة بالطحينية', 'كفتة عجل مشويّة مع شرائح بطاطا ذهبيّة، وطراوة الطحينية بالليمون.', 7.5],
    ['maqluba', 'مقلوبة باللحمة', 'طبقات رزّ مبَهّر وباذنجان وزهرة، مع قطع لحم طرية ولوز محمّص.', 9],
    ['tawook', 'شيش طاووق', 'دجاج متبّل بالثوم والليمون، مشويّ عالفحم مع خضار ورزّ بالشعيريّة.', 7],
    ['hummus', 'حمّص بالزيت', 'طحينية بلدي، عصرة ليمون وزيت زيتون.', 2.5],
    ['fattoush', 'فتّوش', 'خضرة الموسم، دبس رمّان وخبز مقرمش.', 3.5],
    ['kibbeh', 'كبّة مقلية', 'لحم مفروم وصنوبر بقشرة برغل مقرمشة.', 4],
    ['vine', 'ورق عنب', 'ورق دوالي محشي رزّ وخضرة بزيت الزيتون.', 3],
    ['knafeh', 'كنافة نابلسيّة', 'جبنة سايحة وفستق حلبي وقطر خفيف.', 4],
    ['baklava', 'بقلاوة', 'رقائق بالسمنة البلدية محشيّة فستق.', 3],
    ['qatayef', 'قطايف عصافيري', 'قطايف صغيرة بقشطة طازجة وماء زهر.', 3.5],
    ['milk', 'مهلبيّة', 'حليب وماء ورد، مع لوز وفستق مجروش.', 2.5],
    ['mint', 'ليمون ونعنع', 'ليمون طازج مع نعنع أخضر وثلج مجروش.', 3],
    ['hibiscus', 'كركديه', 'منقوع كركديه بارد مع شريحة برتقال.', 2.5],
    ['apricot', 'قمر الدين', 'مشمش وميّ زهر مع مكعّبات ثلج.', 3],
    ['tamarind', 'تمر هندي', 'تمر هندي منقوع على مهل ومصفّى.', 2.5]
  ];
  const asset = key => 'assets/' + key + '.webp';
  const items = menu.map(([id, name, desc, price], i) => ({
    id, name, desc, price, img:asset(id==='mint'?'lemon':id), cat:cats[Math.floor(i/4)]
  }));
  const paths = {
    plus: 'M5 12h14M12 5v14', minus:'M5 12h14', close:'M5 5l14 14M5 19L19 5',
    right:'M3 12h17M13 4l8 8-8 8', left:'M21 12H4M11 4l-8 8 8 8',
    up:'M12 21V4M4 11l8-8 8 8', down:'M12 3v17M4 13l8 8 8-8',
    check:'M4 12l5 5L20 6', menu:'M3 8h18M3 16h18',
    calendar:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM3 10h18M8 3v4M16 3v4M8 15h1M13 15h2',
    bag:'M5 8h14l2 11q0 2-2 2H5q-2 0-2-2ZM8 10V7a4 4 0 0 1 8 0v3',
    trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
    cloche:'M2 18h20M4 16a8 8 0 0 1 16 0M12 8V5M10 5h4',
    leaf:'M21 3C12 7 2 4 5 17 18 23 21 14 21 3ZM3 21l12-11',
    sun:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
    pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    swap:'M9 7l-5 5 5 5M15 7l5 5-5 5'
  };
  function icon(name) {
    return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="'+paths[name]+'"/></svg>';
  }
  const money = n => Number(n).toLocaleString('en-US',{maximumFractionDigits:2})+' د.أ';
  let tid;
  function toast(message) {
    const el = document.getElementById('toast');
    el.textContent = message;
    el.classList.add('visible');
    clearTimeout(tid);
    tid = setTimeout(() => el.classList.remove('visible'), 2300);
  }
  window.Z = {items, cats, money, icon, toast, asset};
})();
