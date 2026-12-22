/* Pixel-reveal on hover: pixelates the photo in a soft circle around the cursor (mouse/trackpad only). */
(function () {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var RADIUS = 120, BLOCK = 14;
  function coverRect(img, w, h) {               // match CSS object-fit: cover
    var iw = img.naturalWidth, ih = img.naturalHeight, s = Math.max(w / iw, h / ih);
    var sw = w / s, sh = h / s;
    return [(iw - sw) / 2, (ih - sh) / 2, sw, sh];
  }
  function attach(img) {
    var host = img.parentElement; if (!host) return;
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    var cv = document.createElement('canvas'), ctx = cv.getContext('2d');
    var px = document.createElement('canvas'), pctx = px.getContext('2d');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:absolute;pointer-events:none;opacity:0;transition:opacity .25s ease;';
    host.appendChild(cv);
    var dpr = 1, w = 0, h = 0, mx = 0, my = 0, r = 0, target = 0, raf = 0, ready = false;
    function build() {
      var b = img.getBoundingClientRect(), hb = host.getBoundingClientRect();
      w = b.width; h = b.height; dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.style.left = (b.left - hb.left) + 'px'; cv.style.top = (b.top - hb.top) + 'px';
      cv.style.width = w + 'px'; cv.style.height = h + 'px';
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      // Draw the visible crop at full size, then average every block's real pixels,
      // so each square takes the true colour of what is under it (skin, hair, sky...).
      var c = coverRect(img, w, h);
      var full = document.createElement('canvas'); full.width = cv.width; full.height = cv.height;
      var fctx = full.getContext('2d', { willReadFrequently: true });
      fctx.imageSmoothingQuality = 'high';
      fctx.drawImage(img, c[0], c[1], c[2], c[3], 0, 0, full.width, full.height);
      var data = fctx.getImageData(0, 0, full.width, full.height).data;
      var B = Math.max(4, Math.round(BLOCK * dpr)), W = full.width, H = full.height;
      px.width = W; px.height = H;
      for (var by = 0; by < H; by += B) {
        for (var bx = 0; bx < W; bx += B) {
          var r0 = 0, g0 = 0, b0 = 0, n = 0, ex = Math.min(bx + B, W), ey = Math.min(by + B, H);
          for (var y = by; y < ey; y += 2) {
            for (var x = bx; x < ex; x += 2) {
              var i = (y * W + x) * 4; r0 += data[i]; g0 += data[i + 1]; b0 += data[i + 2]; n++;
            }
          }
          pctx.fillStyle = 'rgb(' + (r0 / n | 0) + ',' + (g0 / n | 0) + ',' + (b0 / n | 0) + ')';
          pctx.fillRect(bx, by, ex - bx, ey - by);
        }
      }
      ready = true;
    }
    function draw() {
      raf = 0;
      r += (target - r) * 0.18;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (r > 0.5) {
        var x = mx * dpr, y = my * dpr, rr = r * dpr;
        ctx.save();
        ctx.drawImage(px, 0, 0);
        ctx.globalCompositeOperation = 'destination-in';   // keep pixels only inside a soft circle
        var g = ctx.createRadialGradient(x, y, rr * 0.55, x, y, rr);
        g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
        ctx.restore();
      }
      if (Math.abs(target - r) > 0.5) raf = requestAnimationFrame(draw);
      else if (target === 0) cv.style.opacity = '0';
    }
    function kick() { if (!raf) raf = requestAnimationFrame(draw); }
    img.addEventListener('mouseenter', function () {
      if (!img.complete || !img.naturalWidth) return;
      try { build(); } catch (e) { ready = false; return; }
      cv.style.opacity = '1'; target = RADIUS; kick();
    });
    img.addEventListener('mousemove', function (e) {
      if (!ready) return;
      var b = img.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; kick();
    });
    img.addEventListener('mouseleave', function () { target = 0; kick(); });
    window.addEventListener('resize', function () { ready = false; });
  }
  function init() { document.querySelectorAll('img.media, .bento-media img').forEach(attach); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
