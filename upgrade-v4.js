/* BLack Cv — premium upgrade layer (JS)
   Adds the "Made By BLack" header signature, the live neon-gold Cairo clock,
   and a few extra gold accents. Injects only its own nodes and re-applies
   them after React re-renders (e.g. the AR/EN switch). No flow, copy, price
   or order changes. */
(function () {
  'use strict';

  var TZ = 'Africa/Cairo';
  var LABELS = { ar: 'توقيت القاهرة', en: 'CAIRO LOCAL TIME' };
  var TAG = 'AFRICA / CAIRO';
  var timer = null;

  function currentLang() {
    var shell = document.querySelector('.cv-shell');
    var l = shell && shell.getAttribute('data-lang');
    if (!l) l = document.documentElement.getAttribute('lang');
    return l === 'en' ? 'en' : 'ar';
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function timeString() {
    try {
      var parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).formatToParts(new Date());
      var o = {};
      for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
      if (o.hour && o.minute) return o.hour + ':' + o.minute;
    } catch (e) { /* fall through */ }
    var d = new Date(Date.now() + 2 * 3600 * 1000);
    return ('0' + d.getUTCHours()).slice(-2) + ':' + ('0' + d.getUTCMinutes()).slice(-2) ;
  }

  function paint() {
    var t = timeString();
    var nodes = document.querySelectorAll('.mbx-clock-time');
    for (var i = 0; i < nodes.length; i++) {
      var hm = t.split(':');
      if (nodes[i].getAttribute('data-t') !== t) {
        nodes[i].setAttribute('data-t', t);
        nodes[i].textContent = '';
        nodes[i].appendChild(document.createTextNode(hm[0]));
        var c = document.createElement('span'); c.className = 'mbx-colon'; c.textContent = ':';
        nodes[i].appendChild(c);
        nodes[i].appendChild(document.createTextNode(hm[1]));
      }
    }
  }

  function tick() {
    paint();
    timer = setTimeout(tick, 1000 - (Date.now() % 1000));
  }

  function startClock() {
    if (timer === null && !document.hidden) tick();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      clearTimeout(timer);
      timer = null;
    } else {
      startClock();
    }
  });

  function headerSignature() {
    var bar = document.querySelector('.cv-header-in');
    if (!bar || bar.querySelector('.mbx-sig')) return;
    var brand = bar.querySelector('.cv-brand');
    var sig = el('span', 'mbx-sig');
    sig.setAttribute('dir', 'ltr');
    sig.setAttribute('aria-label', 'Made By BLack');
    sig.appendChild(el('span', 'mbx-sig-pre', 'Made By'));
    sig.appendChild(el('b', null, 'BLack'));
    if (brand && brand.nextSibling) bar.insertBefore(sig, brand.nextSibling);
    else if (brand) bar.appendChild(sig);
    else bar.insertBefore(sig, bar.firstChild);
  }

  function clockBlock() {
    var lang = currentLang();
    var existing = document.querySelector('.mbx-clock');
    if (existing) {
      if (existing.getAttribute('data-lang') !== lang) {
        existing.setAttribute('data-lang', lang);
        var lab = existing.querySelector('.mbx-clock-label');
        if (lab) lab.textContent = LABELS[lang];
        existing.setAttribute('aria-label', lang === 'ar' ? 'توقيت القاهرة الحالي' : 'Current local time in Cairo');
      }
      return;
    }
    var wrap = el('div', 'mbx-clock-wrap');
    var clock = el('div', 'mbx-clock');
    clock.setAttribute('dir', 'ltr');
    clock.setAttribute('data-lang', lang);
    clock.setAttribute('role', 'group');
    clock.setAttribute('aria-label', lang === 'ar' ? 'توقيت القاهرة الحالي' : 'Current local time in Cairo');
    clock.appendChild(el('span', 'mbx-clock-dot'));
    clock.appendChild(el('time', 'mbx-clock-time', timeString()));
    var meta = el('span', 'mbx-clock-meta');
    meta.appendChild(el('span', 'mbx-clock-label', LABELS[lang]));
    meta.appendChild(el('span', 'mbx-clock-tag', TAG));
    clock.appendChild(meta);
    wrap.appendChild(clock);
    var hdr = document.querySelector('.cv-header');
    if (hdr) hdr.insertBefore(wrap, hdr.firstChild);
  }

  function accents() {
    var hero = document.querySelector('.cv-hero');
    if (!hero) return;
    if (!hero.querySelector('.mbx-hero-glow')) {
      hero.insertBefore(el('div', 'mbx-hero-glow'), hero.firstChild);
    }
    if (!hero.querySelector('.mbx-spark')) {
      var spots = [
        ['8%', '62%', '0.4s'],
        ['26%', '88%', '1.9s'],
        ['58%', '12%', '3.1s'],
        ['84%', '72%', '2.4s'],
        ['44%', '96%', '0.9s']
      ];
      for (var i = 0; i < spots.length; i++) {
        var s = el('i', 'cv-spark cv-spark-s mbx-spark');
        s.setAttribute('aria-hidden', 'true');
        s.style.top = spots[i][0];
        s.style.insetInlineStart = spots[i][1];
        s.style.setProperty('--d', spots[i][2]);
        hero.appendChild(s);
      }
    }
  }


  function heroShimmer() {
    function run() {
      document.querySelectorAll('.cv-hero-title,.cv-hero-sub').forEach(function (n) {
        if (n.querySelector('.mbx-w')) return;
        var t = n.textContent; n.textContent = '';
        var words = t.split(' '), base = n.classList.contains('cv-hero-title') ? 0 : 1.2;
        words.forEach(function (w, i) {
          var s = document.createElement('span'); s.className = 'mbx-w'; s.textContent = w; s.setAttribute('data-c', w);
          s.style.setProperty('--f', (base + i * 0.35) + 's'); s.style.setProperty('--b', (base + 0.9 + i * 0.35) + 's');
          n.appendChild(s); if (i < words.length - 1) n.appendChild(document.createTextNode(' '));
   Adds the "Made By BLack" header signature, the live neon-gold Cairo clock,
   and a few extra gold accents. Injects only its own nodes and re-applies
   them after React re-renders (e.g. the AR/EN switch). No flow, copy, price
   or order changes. */
(function () {
  'use strict';

  var TZ = 'Africa/Cairo';
  var LABELS = { ar: 'توقيت القاهرة', en: 'CAIRO LOCAL TIME' };
  var TAG = 'AFRICA / CAIRO';
  var timer = null;

  function currentLang() {
    var shell = document.querySelector('.cv-shell');
    var l = shell && shell.getAttribute('data-lang');
    if (!l) l = document.documentElement.getAttribute('lang');
    return l === 'en' ? 'en' : 'ar';
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function timeString() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: TZ, hour: 'numeric', minute: '2-digit', hourCycle: 'h12'
      }).formatToParts(new Date());
      var o = {};
      for (var i = 0; i < parts.length; i++) o[parts[i].type] = parts[i].value;
      if (o.hour && o.minute && o.dayPeriod) return o.hour + ':' + o.minute + ' ' + o.dayPeriod;
    } catch (e) { /* fall through */ }
    return new Intl.DateTimeFormat('en-US', {
      timeZone: TZ, hour: 'numeric', minute: '2-digit', hourCycle: 'h12'
    }).format(new Date());
  }

  function paint() {
    var t = timeString();
    var nodes = document.querySelectorAll('.mbx-clock-time');
    for (var i = 0; i < nodes.length; i++) {
      var hm = t.split(':');
      if (nodes[i].getAttribute('data-t') !== t) {
        nodes[i].setAttribute('data-t', t);
        nodes[i].textContent = '';
        nodes[i].appendChild(document.createTextNode(hm[0]));
        var c = document.createElement('span'); c.className = 'mbx-colon'; c.textContent = ':';
        nodes[i].appendChild(c);
        nodes[i].appendChild(document.createTextNode(hm[1]));
      }
    }
  }

  function tick() {
    paint();
    timer = setTimeout(tick, 1000 - (Date.now() % 1000));
  }

  function startClock() {
    if (timer === null && !document.hidden) tick();
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      clearTimeout(timer);
      timer = null;
    } else {
      startClock();
    }
  });

  function headerSignature() {
    var bar = document.querySelector('.cv-header-in');
    if (!bar || bar.querySelector('.mbx-sig')) return;
    var brand = bar.querySelector('.cv-brand');
    var sig = el('span', 'mbx-sig');
    sig.setAttribute('dir', 'ltr');
    sig.setAttribute('aria-label', 'Made By BLack');
    sig.appendChild(el('span', 'mbx-sig-pre', 'Made By'));
    sig.appendChild(el('b', null, 'BLack'));
    if (brand && brand.nextSibling) bar.insertBefore(sig, brand.nextSibling);
    else if (brand) bar.appendChild(sig);
    else bar.insertBefore(sig, bar.firstChild);
  }

  function clockBlock() {
    var lang = currentLang();
    var existing = document.querySelector('.mbx-clock');
    if (existing) {
      if (existing.getAttribute('data-lang') !== lang) {
        existing.setAttribute('data-lang', lang);
        var lab = existing.querySelector('.mbx-clock-label');
        if (lab) lab.textContent = LABELS[lang];
        existing.setAttribute('aria-label', lang === 'ar' ? 'توقيت القاهرة الحالي' : 'Current local time in Cairo');
      }
      return;
    }
    var wrap = el('div', 'mbx-clock-wrap');
    var clock = el('div', 'mbx-clock');
    clock.setAttribute('dir', 'ltr');
    clock.setAttribute('data-lang', lang);
    clock.setAttribute('role', 'group');
    clock.setAttribute('aria-label', lang === 'ar' ? 'توقيت القاهرة الحالي' : 'Current local time in Cairo');
    clock.appendChild(el('span', 'mbx-clock-dot'));
    clock.appendChild(el('time', 'mbx-clock-time', timeString()));
    var meta = el('span', 'mbx-clock-meta');
    meta.appendChild(el('span', 'mbx-clock-label', LABELS[lang]));
    meta.appendChild(el('span', 'mbx-clock-tag', TAG));
    clock.appendChild(meta);
    wrap.appendChild(clock);
    var hdr = document.querySelector('.cv-header');
    if (hdr) hdr.insertBefore(wrap, hdr.firstChild);
  }

  function accents() {
    var hero = document.querySelector('.cv-hero');
    if (!hero) return;
    if (!hero.querySelector('.mbx-hero-glow')) {
      hero.insertBefore(el('div', 'mbx-hero-glow'), hero.firstChild);
    }
    if (!hero.querySelector('.mbx-spark')) {
      var spots = [
        ['8%', '62%', '0.4s'],
        ['26%', '88%', '1.9s'],
        ['58%', '12%', '3.1s'],
        ['84%', '72%', '2.4s'],
        ['44%', '96%', '0.9s']
      ];
      for (var i = 0; i < spots.length; i++) {
        var s = el('i', 'cv-spark cv-spark-s mbx-spark');
        s.setAttribute('aria-hidden', 'true');
        s.style.top = spots[i][0];
        s.style.insetInlineStart = spots[i][1];
        s.style.setProperty('--d', spots[i][2]);
        hero.appendChild(s);
      }
    }
  }


  function heroShimmer() {
    function run() {
      document.querySelectorAll('.cv-hero-title,.cv-hero-sub').forEach(function (n) {
        if (n.querySelector('.mbx-w')) return;
        var t = n.textContent; n.textContent = '';
        var words = t.split(' '), base = n.classList.contains('cv-hero-title') ? 0 : 1.2;
        words.forEach(function (w, i) {
          var s = document.createElement('span'); s.className = 'mbx-w'; s.textContent = w; s.setAttribute('data-c', w);
          s.style.setProperty('--f', (base + i * 0.35) + 's'); s.style.setProperty('--b', (base + 0.9 + i * 0.35) + 's');
          n.appendChild(s); if (i < words.length - 1) n.appendChild(document.createTextNode(' '));
        });
      });
    }
    run();
    new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true });
  }


  function infoTiles() {
    var T = {
      ar: [['wa','واتساب','تواصل مباشر'],['rev','تعديل واحد','بعد التسليم'],['lock','بياناتك','للـ CV فقط']],
      en: [['wa','WhatsApp','Chat directly'],['rev','One edit','after delivery'],['lock','Your data','for the CV only']]
    };
    var I = {
      wa: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M9 8.5c.3 2.6 2.4 5 5.5 6l1.3-1.3-1.9-1-.8.7c-.8-.4-1.6-1.2-2-2l.7-.8-1-1.9z" fill="currentColor"/></svg>',
      rev: '<svg viewBox="0 0 24 24"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M18.5 3v4h-4M5.5 21v-4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      lock: '<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
    };
    function run() {
      var o = document.getElementById('order'); if (!o) return;
      var shell = document.querySelector('.cv-shell');
      var lang = shell && shell.getAttribute('data-lang') === 'en' ? 'en' : 'ar';
      var ex = document.querySelector('.mbx-tiles');
      if (ex && ex.getAttribute('data-l') === lang) return;
      if (ex) ex.remove();
      var w = document.createElement('div'); w.className = 'mbx-tiles'; w.setAttribute('data-l', lang);
      T[lang].forEach(function (t) {
        var n = document.createElement(t[0] === 'wa' ? 'a' : 'div');
        n.className = 'mbx-tile' + (t[0] === 'wa' ? ' mbx-tile-wa' : '');
        if (t[0] === 'wa') { n.href = 'https://wa.me/201017436092'; n.target = '_blank'; n.rel = 'noopener'; }
        n.innerHTML = I[t[0]] + '<b>' + t[1] + '</b><span>' + t[2] + '</span>';
        w.appendChild(n);
      });
      o.parentNode.insertBefore(w, o);
    }
    run();
    new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-lang'] });
  }


  function ctaShine() {
    function run() {
      var b = document.querySelector('#home .cv-cta');
      if (!b || b.querySelector('.mbx-shine')) return;
      var s = document.createElement('i'); s.className = 'mbx-shine'; s.setAttribute('aria-hidden', 'true'); b.appendChild(s);
    }
    run();
    new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
  }

  function tapGlow() {
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.cv-btn');
      if (!b || b.disabled) return;
      if (!b.closest('#home, header, .cv-header')) return;
      b.classList.remove('mbx-flash');
      void b.offsetWidth;
      b.classList.add('mbx-flash');
      var t0 = Date.now();
      var keep = setInterval(function () {
        if (Date.now() - t0 > 600) { clearInterval(keep); b.classList.remove('mbx-flash'); return; }
        if (!b.classList.contains('mbx-flash')) { b.classList.add('mbx-flash'); }
      }, 40);
    }, { passive: true });
  }

  function hideSamples() {
    var b = document.querySelectorAll('.cv-nav-link');
    for (var i = 0; i < b.length; i++) {
      if (/نماذج|sample|example/i.test(b[i].textContent)) b[i].classList.add('mbx-hide');
    }
  }


  var FMT = {
    ar: { h: 'شكل الـ CV', ok: 'تنسيق مناسب لـ ATS', bad: 'تنسيق قد لا يُقرأ بشكل صحيح',
      note: 'عناوين مألوفة وعمود واحد تسهّل القراءة، أما الجداول والصور والأعمدة المتعددة فقد لا تُقرأ بشكل صحيح في بعض الأنظمة.' },
    en: { h: 'CV format', ok: 'ATS-friendly format', bad: 'May not be read correctly',
      note: 'Familiar headings and a single column are easier to read. Tables, photos and multiple columns may not be read correctly by some systems.' }
  };
  var G = '#C9A33A', L = '#3a3a3a', T = '#8a8a8a';
  function lines(x, y, w, n, c, gap) {
    var o = '';
    for (var i = 0; i < n; i++) o += '<rect x="' + x + '" y="' + (y + i * (gap || 7)) + '" width="' + (i % 3 === 2 ? w * 0.7 : w) + '" height="2.6" rx="1.3" fill="' + c + '"/>';
    return o;
  }
  var FF = "font-family='Manrope,Arial,sans-serif'";
  function ln(x, y, w, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="2" rx="1" fill="' + (c || '#4a4a4a') + '"/>'; }
  function para(x, y, w, n, c) {
    var o = '', ws = [1, .96, .9, 1, .62, .98, .8];
    for (var i = 0; i < n; i++) o += ln(x, y + i * 4.6, w * ws[i % ws.length], c);
    return o;
  }
  function job(x, y, w, title, date) {
    return '<text x="' + x + '" y="' + y + '" font-size="5.2" font-weight="700" fill="#e9e9e4" ' + FF + '>' + title + '</text>' +
      '<text x="' + (x + w) + '" y="' + y + '" font-size="4.2" text-anchor="end" fill="#8a8a8a" ' + FF + '>' + date + '</text>';
  }
  function svgOk() {
    var g = '#C9A33A';
    return '<svg viewBox="0 0 150 200" role="img" aria-hidden="true"><rect x=".5" y=".5" width="149" height="199" rx="4" fill="#141414" stroke="#2c2c2c"/>' +
      '<text x="12" y="20" font-size="10" font-weight="800" fill="#F5F5F0" ' + FF + '>MOHAMED AHMED</text>' +
      '<text x="12" y="29" font-size="5.6" fill="' + g + '" ' + FF + '>Accountant</text>' +
      '<text x="12" y="37" font-size="4.2" fill="#8a8a8a" ' + FF + '>Cairo, Egypt  |  name@email.com  |  +20 100 000 0000</text>' +
      '<rect x="12" y="42" width="126" height=".8" fill="#2f2f2f"/>' +
      '<text x="12" y="52" font-size="5.4" font-weight="800" letter-spacing=".6" fill="' + g + '" ' + FF + '>SUMMARY</text>' + para(12, 56, 126, 3) +
      '<text x="12" y="76" font-size="5.4" font-weight="800" letter-spacing=".6" fill="' + g + '" ' + FF + '>EXPERIENCE</text>' +
      job(12, 85, 126, 'Senior Accountant', '2022 - 2025') + '<text x="12" y="91" font-size="4.4" fill="#8a8a8a" ' + FF + '>Example Company</text>' + para(12, 95, 126, 4) +
      job(12, 120, 126, 'Accountant', '2019 - 2022') + '<text x="12" y="126" font-size="4.4" fill="#8a8a8a" ' + FF + '>Example Company</text>' + para(12, 130, 126, 3) +
      '<text x="12" y="150" font-size="5.4" font-weight="800" letter-spacing=".6" fill="' + g + '" ' + FF + '>EDUCATION</text>' +
      job(12, 159, 126, 'B.Com., Accounting', '2018') + para(12, 164, 90, 1) +
      '<text x="12" y="180" font-size="5.4" font-weight="800" letter-spacing=".6" fill="' + g + '" ' + FF + '>SKILLS</text>' + para(12, 185, 126, 2) + '</svg>';
  }
  function svgBad() {
    var g = '#8a8a8a';
    return '<svg viewBox="0 0 150 200" role="img" aria-hidden="true"><rect x=".5" y=".5" width="149" height="199" rx="4" fill="#141414" stroke="#2c2c2c"/>' +
      '<rect x=".5" y=".5" width="48" height="199" rx="4" fill="#1f1f24"/>' +
      '<circle cx="24.5" cy="28" r="15" fill="#34343b"/><circle cx="24.5" cy="24" r="5" fill="#55555e"/><path d="M14 40c2-9 18-9 21 0" fill="#55555e"/>' +
      '<text x="24.5" y="54" font-size="5.2" font-weight="700" text-anchor="middle" fill="#e9e9e4" ' + FF + '>CONTACT</text>' + ln(8, 59, 33) + ln(8, 64, 28) + ln(8, 69, 31) +
      '<text x="24.5" y="86" font-size="5.2" font-weight="700" text-anchor="middle" fill="#e9e9e4" ' + FF + '>SKILLS</text>' +
      [0, 1, 2, 3].map(function (k) { return '<rect x="8" y="' + (92 + k * 9) + '" width="33" height="3" rx="1.5" fill="#3a3a42"/><rect x="8" y="' + (92 + k * 9) + '" width="' + (28 - k * 5) + '" height="3" rx="1.5" fill="#7b7b86"/>'; }).join('') +
      '<text x="24.5" y="138" font-size="5.2" font-weight="700" text-anchor="middle" fill="#e9e9e4" ' + FF + '>LANGUAGES</text>' +
      '<circle cx="13" cy="148" r="3" fill="#7b7b86"/><circle cx="24.5" cy="148" r="3" fill="#7b7b86"/><circle cx="36" cy="148" r="3" fill="#3a3a42"/>' +
      '<text x="58" y="20" font-size="9" font-weight="800" fill="#d9d9d4" ' + FF + '>MOHAMED AHMED</text>' +
      '<text x="58" y="28" font-size="5.2" fill="' + g + '" ' + FF + '>Accountant</text>' +
      '<rect x="58" y="36" width="82" height="42" rx="2" fill="none" stroke="#3a3a3a"/><line x1="99" y1="36" x2="99" y2="78" stroke="#3a3a3a"/><line x1="58" y1="50" x2="140" y2="50" stroke="#3a3a3a"/><line x1="58" y1="64" x2="140" y2="64" stroke="#3a3a3a"/>' +
      '<text x="62" y="46" font-size="4.6" font-weight="700" fill="#cfcfcf" ' + FF + '>2022-2025</text><text x="103" y="46" font-size="4.6" font-weight="700" fill="#cfcfcf" ' + FF + '>Senior Accountant</text>' +
      ln(62, 56, 30) + ln(103, 56, 32) + ln(62, 70, 30) + ln(103, 70, 28) +
      '<text x="58" y="94" font-size="5.2" font-weight="700" fill="#d9d9d4" ' + FF + '>PROFILE</text>' + para(58, 99, 82, 4) +
      '<rect x="58" y="124" width="38" height="26" rx="3" fill="#26262c"/><rect x="102" y="124" width="38" height="26" rx="3" fill="#26262c"/>' +
      '<circle cx="77" cy="134" r="4" fill="#55555e"/><circle cx="121" cy="134" r="4" fill="#55555e"/>' + ln(64, 143, 26) + ln(108, 143, 26) +
      '<text x="58" y="164" font-size="5.2" font-weight="700" fill="#d9d9d4" ' + FF + '>EDUCATION</text>' + para(58, 169, 82, 3) + '</svg>';
  }
  var BADGE_OK = '<span class="mbx-fmt-badge mbx-ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" fill="none" stroke="#111" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  var BADGE_BAD = '<span class="mbx-fmt-badge mbx-no" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg></span>';

  function formatBlock() {
    var lang = currentLang(), t = FMT[lang];
    var ex = document.querySelector('.mbx-fmt');
    var pk = document.getElementById('packages');
    if (!pk) return;
    if (ex) {
      if (ex.getAttribute('data-lang') === lang) return;
      ex.parentNode.removeChild(ex);
    }
    var sec = el('section', 'cv-section mbx-fmt');
    sec.setAttribute('data-lang', lang);
    sec.id = 'format';
    sec.innerHTML = '<h2 class="cv-h2">' + t.h + '</h2>' +
      '<div class="mbx-fmt-grid">' +
      '<figure class="mbx-fmt-item"><div class="mbx-fmt-img">' + svgOk() + BADGE_OK + '</div><figcaption>' + t.ok + '</figcaption></figure>' +
      '<figure class="mbx-fmt-item"><div class="mbx-fmt-img">' + svgBad() + BADGE_BAD + '</div><figcaption>' + t.bad + '</figcaption></figure>' +
      '</div><p class="mbx-fmt-note">' + t.note + '</p>';
    pk.parentNode.insertBefore(sec, pk);
  }

  function limitedOfferNote() {
    var head = document.querySelector('.cv-offer-head');
    var packages = document.getElementById('packages');
    var cards = packages && packages.querySelector('.cv-cards');
    if (!head && !cards) return;
    var lang = currentLang();
    if (!document.getElementById('mbx-offer-shine-style')) {
      var style = document.createElement('style');
      style.id = 'mbx-offer-shine-style';
      style.textContent = '@keyframes mbxOfferShine{0%,100%{background-position:130% 0}50%{background-position:-30% 0}}' +
        '.mbx-limited-offer{display:inline-block;margin-top:10px;padding:7px 14px;border:1px solid rgba(201,163,58,.5);border-radius:999px;background:rgba(201,163,58,.09);font-size:16px;font-weight:800;line-height:1.5;white-space:nowrap}' +
        '.mbx-limited-offer,.mbx-limited-offer-large{color:#F5D98A;background-image:linear-gradient(100deg,#C9A33A 0%,#F5D98A 42%,#C9A33A 58%,#E7C86A 100%);background-size:220% 100%;background-position:130% 0;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;filter:drop-shadow(0 0 5px rgba(201,163,58,.4));animation:mbxBrandSheen 14s ease-in-out infinite}' +
        '.mbx-limited-offer-large{display:flex;width:fit-content;max-width:100%;box-sizing:border-box;justify-content:center;align-items:center;margin:10px auto 22px;padding:12px 22px;border:1px solid rgba(201,163,58,.55);border-radius:999px;background-color:rgba(201,163,58,.11);font-size:clamp(18px,3vw,24px);font-weight:800;line-height:1.45;text-align:center;white-space:normal;box-shadow:0 0 18px rgba(201,163,58,.18),inset 0 0 14px rgba(201,163,58,.06)}' +
        '.cv-urgent{display:none!important}' +
        '/* Offer text keeps the requested continuous motion, including reduced-motion mode. */';
      document.head.appendChild(style);
    }
    function setLabel(node) {
      node.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
      node.textContent = lang === 'ar' ? 'العروض لفترة محدودة' : 'Limited-time offers';
    }
    if (head) {
      var note = head.querySelector('.mbx-limited-offer');
      if (!note) {
        note = el('span', 'mbx-limited-offer');
        head.appendChild(note);
      }
      setLabel(note);
    }
    if (cards) {
      var banner = packages.querySelector('.mbx-limited-offer-large');
      if (!banner) {
        banner = el('div', 'mbx-limited-offer-large');
        packages.insertBefore(banner, cards);
      }
      setLabel(banner);
    }
    var serviceHeading = Array.prototype.find.call(document.querySelectorAll('h2'), function (h) {
      var text = h.textContent.trim();
      return text === 'الخدمات' || text === 'Services';
    });
    if (serviceHeading) {
      var serviceSection = serviceHeading.closest('.cv-section');
      var serviceBanner = serviceSection && serviceSection.querySelector('.mbx-limited-offer-services');
      if (!serviceBanner) {
        serviceBanner = el('div', 'mbx-limited-offer-large mbx-limited-offer-services');
        serviceHeading.insertAdjacentElement('afterend', serviceBanner);
      }
      setLabel(serviceBanner);
    }
  }

  function enhance() {
    limitedOfferNote();
    formatBlock();
    hideSamples();
    headerSignature();
    clockBlock();
    accents();
    startClock();
  }

  var pending = null;
  function schedule() {
    if (pending) return;
    pending = setTimeout(function () {
      pending = null;
      enhance();
    }, 80);
  }

  function boot() {
    tapGlow();
    heroShimmer();
    ctaShine();
    enhance();
    var root = document.getElementById('root') || document.body;
    if (window.MutationObserver) {
      new MutationObserver(schedule).observe(root, { childList: true, subtree: true });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
