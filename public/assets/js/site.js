(function () {
  var root = document.documentElement;
  // Theme (day / night), remembered per browser
  function setTheme(t) {
    root.classList.remove('t-day', 't-night');
    root.classList.add(t === 'night' ? 't-night' : 't-day');
    document.querySelectorAll('[data-theme-name]').forEach(function (el) { el.textContent = t === 'night' ? 'Day' : 'Night'; });
    document.querySelectorAll('[data-theme-toggle]').forEach(function (el) { el.setAttribute('aria-label', t === 'night' ? 'Switch to day mode' : 'Switch to night mode'); });
  }
  var saved = 'day';
  try { saved = localStorage.getItem('samoj-theme') || 'day'; } catch (e) {}
  setTheme(saved);
  document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var next = root.classList.contains('t-night') ? 'day' : 'night';
      try { localStorage.setItem('samoj-theme', next); } catch (e) {}
      setTheme(next);
    });
  });

  // Menu
  var menu = document.getElementById('menu');
  document.querySelectorAll('[data-menu-open]').forEach(function (b) { b.addEventListener('click', function () { menu.classList.add('open'); menu.querySelector('button').focus(); }); });
  document.querySelectorAll('[data-menu-close]').forEach(function (b) { b.addEventListener('click', function () { menu.classList.remove('open'); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu) menu.classList.remove('open'); });

  // Showreel: pick the right file for the screen, autoplay muted, retry if the browser blocks it
  var reel = document.querySelector('[data-reel]');
  if (reel) {
    var conn = navigator.connection || {};
    var slow = conn.saveData || /(^|-)2g|3g/.test(conn.effectiveType || '');
    var w = window.innerWidth * (window.devicePixelRatio > 1 ? 1.5 : 1);
    var src = window.matchMedia('(max-width: 700px)').matches ? reel.getAttribute('data-src-sm')
      : (w >= 1800 && !slow ? reel.getAttribute('data-src-xl') : reel.getAttribute('data-src-lg'));
    var isSmall = window.matchMedia('(max-width: 700px)').matches;
    var poster = isSmall ? reel.getAttribute('data-poster-sm') : reel.getAttribute('data-poster-lg');
    if (poster) { reel.poster = poster; var pi = new Image(); pi.onload = function () { reel.classList.add('is-ready'); }; pi.src = poster; }
    reel.muted = true; reel.defaultMuted = true; reel.setAttribute('muted', '');
    reel.playsInline = true;
    if (src && reel.getAttribute('src') !== src) { reel.src = src; reel.load(); }
    var tryPlay = function () { var pr = reel.play(); if (pr && pr.catch) pr.catch(function (err) { if (err && err.name === 'NotAllowedError') showTap(); }); };
    var tap = document.querySelector('[data-reel-tap]');
    var showTap = function () { if (tap && reel.paused) tap.hidden = false; };
    if (tap) tap.addEventListener('click', function () { tap.hidden = true; tryPlay(); });
    reel.addEventListener('playing', function () { reel.classList.add('is-ready'); if (tap) tap.hidden = true; });
    reel.addEventListener('loadeddata', function () { reel.classList.add('is-ready'); });
    tryPlay();
    ['touchstart', 'pointerdown', 'scroll', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, function once() { if (reel.paused) tryPlay(); window.removeEventListener(ev, once); }, { passive: true });
    });
    document.addEventListener('visibilitychange', function () { if (!document.hidden && reel.paused) tryPlay(); });
    reel.addEventListener('canplay', function () { if (reel.paused) tryPlay(); });
    var snd = document.querySelector('[data-sound]');
    if (snd) snd.addEventListener('click', function () {
      reel.muted = !reel.muted;
      if (!reel.muted) tryPlay();
      snd.querySelector('span').textContent = reel.muted ? 'Sound off' : 'Sound on';
      snd.setAttribute('aria-pressed', String(!reel.muted));
    });
  }

  // Work filters + grid/index
  var work = document.querySelector('[data-work]');
  if (work) {
    var filter = 'all';
    var applyF = function () {
      work.querySelectorAll('[data-cat]').forEach(function (el) { el.hidden = !(filter === 'all' || el.getAttribute('data-cat') === filter); });
      work.querySelectorAll('[data-filter]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-filter') === filter)); });
    };
    work.querySelectorAll('[data-filter]').forEach(function (b) { b.addEventListener('click', function () { filter = b.getAttribute('data-filter'); applyF(); }); });
    work.querySelectorAll('[data-view]').forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-view');
        work.querySelector('[data-grid]').hidden = v !== 'grid';
        work.querySelector('[data-index]').hidden = v !== 'index';
        work.querySelectorAll('[data-view]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
  }

  // Booking: 3 steps, sends with Web3Forms
  var form = document.querySelector('[data-book]');
  if (form) {
    var step = 1, type = 'Wedding';
    var panes = form.querySelectorAll('[data-step]');
    var marks = document.querySelectorAll('[data-mark]');
    var show = function (n) {
      step = n;
      panes.forEach(function (p) { p.hidden = Number(p.getAttribute('data-step')) !== n; });
      marks.forEach(function (m) { m.classList.toggle('on', Number(m.getAttribute('data-mark')) <= n); });
      document.querySelector('[data-steps]').hidden = n > 3;
    };
    form.querySelectorAll('[data-type]').forEach(function (b) {
      b.addEventListener('click', function () {
        type = b.getAttribute('data-type');
        form.querySelector('[name="shoot_type"]').value = type;
        form.querySelectorAll('[data-type]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      });
    });
    form.querySelectorAll('[data-next]').forEach(function (b) { b.addEventListener('click', function () { show(Math.min(step + 1, 3)); }); });
    form.querySelectorAll('[data-prev]').forEach(function (b) { b.addEventListener('click', function () { show(Math.max(step - 1, 1)); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = form.querySelector('[data-err]'); err.hidden = true;
      var data = new FormData(form);
      var name = (data.get('name') || '').toString().trim() || 'friend';
      var date = (data.get('date') || '').toString();
      var place = (data.get('location') || '').toString();
      var summary = type + (date ? ' on ' + date : '') + (place ? ' in ' + place : '') + '.';
      var finish = function () {
        document.querySelector('[data-thanks-name]').textContent = name;
        document.querySelector('[data-thanks-summary]').textContent = summary;
        show(4);
      };
      var key = data.get('access_key');
      if (!key || key === 'YOUR_WEB3FORMS_ACCESS_KEY') { finish(); return; } // demo mode until a key is added
      fetch('https://api.web3forms.com/submit', { method: 'POST', body: data, headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (j) { if (j.success) finish(); else throw new Error(); })
        .catch(function () { err.hidden = false; });
    });
    show(1);
  }
})();
