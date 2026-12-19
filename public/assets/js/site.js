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

  // Showreel: muted autoplay, sound toggle, respect reduced motion
  var reel = document.querySelector('[data-reel]');
  if (reel) {
    var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    var apply = function () { if (mq.matches) { reel.pause(); } else { var p = reel.play(); if (p && p.catch) p.catch(function () {}); } };
    apply(); if (mq.addEventListener) mq.addEventListener('change', apply);
    var snd = document.querySelector('[data-sound]');
    if (snd) snd.addEventListener('click', function () {
      reel.muted = !reel.muted;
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
