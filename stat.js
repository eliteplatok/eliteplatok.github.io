/* Tashrif statistikasi: Google Analytics (GA4) + Yandex Metrika.
   Hamma sahifada bitta shu fayl ulanadi: <script src="/stat.js" defer></script>
   Hisoblagich raqamlari faqat shu yerda.
   Savdo hodisalari sahifadan window.epQ navbati orqali keladi: [hodisa, tovarlar, qo'shimcha].
   Xaridorning ismi, telefoni, manzili bu yerga HECH QACHON kelmaydi va yuborilmaydi. */
(function () {
  var GA_ID = 'G-X81227BGQG';
  var YM_ID = 114361342;
  var CUR = 'UZS';
  /* Faqat jonli saytda hisoblanadi; boshqa joyda (kompyuterdagi nusxa) hodisalar faqat konsolga yoziladi */
  var LIVE = /(^|\.)eliteplatok\.uz$/.test(location.hostname);

  /* Metrika maqsadlari (reachGoal) — GA4 hodisasiga mos */
  var GOAL = {
    view_item: 'tovar_korildi',
    add_to_cart: 'savatga_qoshildi',
    begin_checkout: 'rasmiylashtirish',
    add_payment_info: 'tolov_usuli_tanlandi',
    generate_lead: 'buyurtma_yuborildi',
    purchase: 'tolov_qilindi',
    telegram_click: 'telegram',
    instagram_click: 'instagram'
  };
  /* Metrika elektron savdo amallari */
  var YM_ACT = { view_item: 'detail', add_to_cart: 'add', purchase: 'purchase' };

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.ymLayer = window.ymLayer || [];
  window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
  window.ym.l = window.ym.l || 1 * new Date();

  function load(src) {
    var s = document.createElement('script');
    s.async = true;
    s.src = src;
    document.head.appendChild(s);
  }

  if (LIVE) {
    /* Google Analytics */
    load('https://www.googletagmanager.com/gtag/js?id=' + GA_ID);
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);

    /* Yandex Metrika */
    load('https://mc.yandex.ru/metrika/tag.js?id=' + YM_ID);
    window.ym(YM_ID, 'init', {
      ssr: true, webvisor: true, clickmap: true, ecommerce: 'ymLayer',
      referrer: document.referrer, url: location.href,
      accurateTrackBounce: true, trackLinks: true
    });
  }

  function send(ev, items, extra) {
    items = (items || []).map(function (i) {
      var o = { item_id: String(i.item_id || ''), item_name: String(i.item_name || ''), quantity: +i.quantity || 1 };
      if (i.item_variant) o.item_variant = String(i.item_variant);
      if (+i.price > 0) o.price = +i.price;
      return o;
    });
    extra = extra || {};
    var value = +extra.value > 0 ? +extra.value
      : items.reduce(function (a, i) { return a + (i.price || 0) * i.quantity; }, 0);

    var p = { currency: CUR, items: items };
    if (value) p.value = value;
    ['transaction_id', 'payment_type', 'link_url', 'link_place'].forEach(function (k) { if (extra[k]) p[k] = String(extra[k]); });

    if (!LIVE) { if (window.console) console.info('[stat]', ev, p); return; }

    window.gtag('event', ev, p);
    if (GOAL[ev]) window.ym(YM_ID, 'reachGoal', GOAL[ev], value ? { order_price: value, currency: CUR } : undefined);

    var act = YM_ACT[ev];
    if (act && items.length) {
      var e = { currencyCode: CUR };
      e[act] = {
        products: items.map(function (i) {
          var o = { id: i.item_id, name: i.item_name, quantity: i.quantity };
          if (i.price) o.price = i.price;
          if (i.item_variant) o.variant = i.item_variant;
          return o;
        })
      };
      if (act === 'purchase') e[act].actionField = { id: p.transaction_id || String(Date.now()), revenue: value || undefined };
      window.ymLayer.push({ ecommerce: e });
    }
  }

  /* Sahifa bu fayldan oldin yuborgan hodisalar ham yo'qolmaydi */
  var queued = window.epQ || [];
  window.epQ = { push: function (a) { try { send(a[0], a[1], a[2]); } catch (e) {} } };
  for (var n = 0; n < queued.length; n++) window.epQ.push(queued[n]);

  /* Telegram va Instagram havolalari bosilishi (manzilning ? dan keyingi qismi — buyurtma matni — yuborilmaydi) */
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var h = a.href.split('?')[0].split('#')[0];
    var place = a.classList.contains('tg-ask') ? 'tovar' : a.classList.contains('fab-order') ? 'pastki_tugma' : '';
    if (/^https?:\/\/(t\.me|telegram\.me)\//i.test(h)) send('telegram_click', [], { link_url: h, link_place: place });
    else if (/^https?:\/\/([a-z]+\.)?(instagram\.com|ig\.me)\//i.test(h)) send('instagram_click', [], { link_url: h, link_place: place });
  }, true);
})();
