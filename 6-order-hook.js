/* BLack Cv - order safety net.
   Saves every submitted order to the site owner's inbox (Web3Forms) at the moment
   the customer presses the WhatsApp button, so an order is never lost if the
   customer closes WhatsApp without pressing Send. The WhatsApp deep link itself
   is left untouched. */
(function () {
  var ACCESS_KEY = '9328a7ab-35cd-40b5-8f73-43684373626e';
  var ENDPOINT = 'https://api.web3forms.com/submit';
  var PENDING = 'cv-order-pending.v1';
  var SENT = 'cv-order-sent.v1';
  var MAX_PENDING = 20;


  var COUNTER = 'https://cvorder-counter.bookingzone11.workers.dev/next';
  var TOK = 'cv-order-token.v1';
  function newToken() {
    var a = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789', s = '';
    try {
      var r = new Uint8Array(28); crypto.getRandomValues(r);
      for (var i = 0; i < r.length; i++) s += a[r[i] % a.length];
    } catch (e) { for (var j = 0; j < 28; j++) s += a[Math.floor(Math.random() * a.length)]; }
    return s;
  }
  function tokState() {
    try {
      var v = JSON.parse(sessionStorage.getItem(TOK) || 'null');
      if (v && v.t) return v;
    } catch (e) {}
    var n = { t: newToken(), n: null };
    try { sessionStorage.setItem(TOK, JSON.stringify(n)); } catch (e) {}
    return n;
  }
  function tokClear() { try { sessionStorage.removeItem(TOK); } catch (e) {} }
  function fetchOnce(tok) {
    var c = new AbortController(), id = setTimeout(function () { c.abort(); }, 6000);
    return fetch(COUNTER, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: tok }), signal: c.signal
    }).then(function (r) { clearTimeout(id); return r.json(); })
      .then(function (j) { if (!j || !(j.n > 0)) throw new Error('bad'); return j.n; })
      .catch(function (e) { clearTimeout(id); throw e; });
  }
  // Gives this order its number (same number for the same order, even if asked twice).
  function getNumber() {
    var st = tokState();
    if (st.n) return Promise.resolve(st.n);
    return fetchOnce(st.t).catch(function () { return fetchOnce(st.t); }).then(function (n) {
      st.n = n;
      try { sessionStorage.setItem(TOK, JSON.stringify(st)); } catch (e) {}
      return n;
    });
  }
  window.cvFill = function (text) {
    if (!/Order\s*:\s*#/.test(text)) return Promise.resolve(text);
    return getNumber().then(function (n) { return text.replace(/(Order\s*:\s*)#/, '$1' + n); },
      function () { return text; });
  };

  function ls(key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; }
    catch (e) { return fallback; }
  }
  function save(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {} }

  function orderNoFrom(text) {
    var m = text.match(/Order\s*:\s*([^\n\r]+)/);
    var digits = m ? m[1].replace(/[\uFE0F\u20E3\s]/g, '').replace(/[^0-9A-Za-z\-]/g, '') : '';
    return digits || 'NO-' + Date.now();
  }

  function payload(text, orderNo) {
    var lang = 'ar';
    var shell = document.querySelector('.cv-shell');
    if (shell && shell.getAttribute('data-lang')) lang = shell.getAttribute('data-lang');
    return {
      access_key: ACCESS_KEY,
      subject: 'طلب جديد | BLack Cv — ' + orderNo,
      from_name: 'BLack Cv website',
      order_no: orderNo,
      order_language: lang,
      submitted_at: new Date().toISOString(),
      page_url: location.href,
      order_text: text
    };
  }

  function post(item) {
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(item.payload)
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (!r.ok || j.success === false) throw new Error((j && j.message) || 'http ' + r.status);
        return j;
      });
    });
  }

  function queue(item) {
    var l = ls(PENDING, []);
    l = l.filter(function (x) { return x.orderNo !== item.orderNo; });
    l.push(item);
    while (l.length > MAX_PENDING) l.shift();
    save(PENDING, l);
  }
  function unqueue(orderNo) {
    save(PENDING, ls(PENDING, []).filter(function (x) { return x.orderNo !== orderNo; }));
    var sent = ls(SENT, []);
    if (sent.indexOf(orderNo) < 0) sent.push(orderNo);
    save(SENT, sent.slice(-50));
  }

  function deliver(item) {
    return post(item).then(function (j) {
      unqueue(item.orderNo);
      window.__cvOrderHook = { orderNo: item.orderNo, ok: true, response: j };
      return true;
    }).catch(function (err) {
      window.__cvOrderHook = { orderNo: item.orderNo, ok: false, error: String(err && err.message || err) };
      return false;
    });
  }

  function flush() {
    var l = ls(PENDING, []);
    if (!l.length) return;
    l.slice().forEach(function (item) { deliver(item); });
  }

  function record(text) {
    var orderNo = orderNoFrom(text);
    var sent = ls(SENT, []);
    if (sent.indexOf(orderNo) >= 0) return;
    var item = { orderNo: orderNo, ts: Date.now(), payload: payload(text, orderNo) };
    queue(item);
    deliver(item);
  }

  var busy = false;
  function onSendClick(e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="wa.me/"]') : null;
    if (!a) return;
    var text = '';
    try {
      var u = new URL(a.href, location.href);
      text = u.searchParams.get('text') || '';
    } catch (err) {}
    if (!text) {
      var pre = document.querySelector('pre.cv-message');
      text = pre ? pre.textContent || '' : '';
    }
    if (!text) return;
    if (/Order\s*:\s*#/.test(text)) {
      // New order: get the next running number first, then open WhatsApp with it.
      e.preventDefault(); e.stopPropagation();
      if (busy) return;
      busy = true;
      var href = a.href, blank = a.target === '_blank';
      var w = null;
      if (blank) { try { w = window.open('about:blank', '_blank'); } catch (x) { w = null; } }
      getNumber().then(function (n) { return String(n); }, function () { return null; }).then(function (n) {
        var finalText = n ? text.replace(/(Order\s*:\s*)#/, '$1' + n) : text.replace(/(Order\s*:\s*)#/, '$1-');
        var finalHref = href.replace(/Order%20%3A%20%23/, 'Order%20%3A%20' + (n || '-'));
        if (n) record(finalText);
        else {
          var p = payload(finalText, 'PENDING-' + Date.now());
          p.subject = 'طلب جديد (بدون رقم) | BLack Cv';
          queue({ orderNo: p.order_no, ts: Date.now(), payload: p }); deliver({ orderNo: p.order_no, payload: p });
        }
        if (n) tokClear();
        busy = false;
        if (w && !w.closed) { w.location.href = finalHref; }
        else { location.href = finalHref; }
      });
      return;
    }
    record(text);
  }

  document.addEventListener('click', onSendClick, true);

  // A copy kept on the device, so the customer can recover the text if WhatsApp fails.
  window.addEventListener('load', function () {
    setTimeout(flush, 1200);
    setTimeout(flush, 6000);
  });
  window.addEventListener('online', function () { setTimeout(flush, 800); });
})();
