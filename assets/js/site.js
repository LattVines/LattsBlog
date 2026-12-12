(function () {
  var html = document.documentElement;

  /* ---------- HUMANS ONLY splash ---------- */
  var enter = document.getElementById('splash-enter');
  if (enter) {
    enter.addEventListener('click', function () {
      try { sessionStorage.setItem('humansOnly', '1'); } catch (e) {}
      html.classList.remove('gate');
      html.classList.add('entered');
      layoutAll();
    });
  }

  /* ---------- Letter heat (menu, blog title, splash Enter/Leave) ----------
     Each letter has its own temperature (0 = orange, 1 = white-hot).
     The letter under the cursor heats to white, neighbours get warm, and
     letters heat up fast but cool down slowly. */
  var HEAT_BASE = 0.45;    // whole word warms this much while hovered
  var HEAT_FALLOFF = 0.35; // heat lost per letter-width away from cursor
  var HEAT_UP = 0.35;      // fraction of the gap closed per frame when heating
  var COOL_DOWN = 0.045;   // ...and when cooling

  var HEAT_TARGETS = '.site-nav a, .site-title, .splash-actions a, .splash-actions button, .art-filter button';

  initHeat(document.querySelectorAll(HEAT_TARGETS));
  var navEl = document.querySelector('.site-nav');
  if (navEl) navEl.classList.add('heat');

  function initHeat(links) {
    var letters = [];
    var running = false;
    var last = 0;

    for (var i = 0; i < links.length; i++) setupLink(links[i]);

    function setupLink(a) {
      var text = a.textContent.trim();
      var mine = [];
      var base = [255, 127, 17];
      // Re-read the element's own colour (e.g. after an art filter changes selection)
      function readBase() {
        var m = getComputedStyle(a).color.match(/\d+/g) || [255, 127, 17];
        base = [+m[0], +m[1], +m[2]];
        for (var k = 0; k < mine.length; k++) mine[k].base = base;
      }
      readBase();
      a._heatRebase = readBase;
      a.setAttribute('aria-label', text);
      a.textContent = '';
      for (var j = 0; j < text.length; j++) {
        var span = document.createElement('span');
        span.setAttribute('aria-hidden', 'true');
        span.textContent = text[j];
        a.appendChild(span);
        var L = { el: span, heat: 0, target: 0, base: base };
        mine.push(L);
        letters.push(L);
      }
      function setAll(t) { for (var k = 0; k < mine.length; k++) mine[k].target = t; kick(); }
      a.addEventListener('mousemove', function (e) {
        for (var k = 0; k < mine.length; k++) {
          var r = mine[k].el.getBoundingClientRect();
          var d = Math.abs(e.clientX - (r.left + r.width / 2)) / (r.width || 1);
          mine[k].target = Math.max(HEAT_BASE, 1 - d * HEAT_FALLOFF);
        }
        kick();
      });
      a.addEventListener('mouseleave', function () { setAll(0); });
      a.addEventListener('focus', function () {
        // keyboard focus only, so a clicked button doesn't stay white-hot
        var kb = true;
        try { kb = a.matches(':focus-visible'); } catch (e) {}
        if (kb) setAll(1);
      });
      a.addEventListener('blur', function () { setAll(0); });
    }

    function kick() {
      if (running) return;
      running = true;
      last = performance.now();
      requestAnimationFrame(step);
    }

    function step(now) {
      var frames = Math.min((now - last) / 16.7, 4);
      last = now;
      var busy = false;
      for (var i = 0; i < letters.length; i++) {
        var L = letters[i];
        var rate = L.target > L.heat ? HEAT_UP : COOL_DOWN;
        L.heat += (L.target - L.heat) * (1 - Math.pow(1 - rate, frames));
        if (Math.abs(L.target - L.heat) < 0.004) L.heat = L.target;
        else busy = true;
        paint(L);
      }
      if (busy) requestAnimationFrame(step);
      else running = false;
    }

    function paint(L) {
      var h = L.heat;
      if (h <= 0) { L.el.style.color = ''; L.el.style.textShadow = ''; return; }
      // element's own colour -> hot orange -> yellow-orange -> white
      var hot = [255, 127 + 128 * h, 17 + 238 * h * h];
      var t = Math.min(1, h * 3);
      var c = [0, 1, 2].map(function (k) { return Math.round(L.base[k] + (hot[k] - L.base[k]) * t); });
      L.el.style.color = 'rgb(' + c.join(',') + ')';
      L.el.style.textShadow =
        '0 0 ' + (3 + 4 * h).toFixed(1) + 'px rgba(255,140,20,' + (0.9 * h).toFixed(2) + '),' +
        '0 0 ' + (6 + 9 * h).toFixed(1) + 'px rgba(255,90,0,' + (0.6 * h).toFixed(2) + ')';
    }
  }

  /* ---------- Masonry card sizing ----------
     Width (column span) comes from the image's shape, or the summary length
     for text-only posts. Height comes from measuring the card. */
  var ROW = 8;
  var MIN_RATIO = 0.7;  // narrowest card shape (portrait)
  var MAX_RATIO = 1.6;  // widest card shape (landscape)

  function columnCount(grid) {
    return getComputedStyle(grid).gridTemplateColumns.split(' ').length;
  }

  function sizeCard(card, cols, gap) {
    var span;
    var media = card.querySelector('.card-media');
    var img = media && media.querySelector('img');

    if (img) {
      var ratio = 1;
      if (img.naturalWidth && img.naturalHeight) ratio = img.naturalWidth / img.naturalHeight;
      ratio = Math.min(Math.max(ratio, MIN_RATIO), MAX_RATIO);
      media.style.aspectRatio = ratio;
      span = ratio >= 1.3 ? 4 : ratio <= 0.85 ? 2 : 3;
      if (img.naturalWidth && img.naturalWidth < 260) span = 2; // don't blow up tiny images
    } else {
      var summary = card.querySelector('.card-summary');
      var len = summary ? summary.textContent.trim().length : 0;
      span = len > 150 ? 5 : 4;
    }

    span = Math.min(span, cols);
    card.style.gridColumn = 'span ' + span;
    card.style.gridRowEnd = 'auto';
    var h = card.getBoundingClientRect().height;
    card.style.gridRowEnd = 'span ' + Math.ceil((h + gap) / ROW);
  }

  function layout(grid) {
    grid.classList.add('is-laid-out');
    var cols = columnCount(grid);
    var gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    var cards = grid.querySelectorAll('.card');
    for (var i = 0; i < cards.length; i++) sizeCard(cards[i], cols, gap);
  }

  function layoutAll() {
    var grids = document.querySelectorAll('.masonry');
    for (var i = 0; i < grids.length; i++) layout(grids[i]);
  }

  layoutAll();

  var imgs = document.querySelectorAll('.masonry img');
  for (var i = 0; i < imgs.length; i++) {
    if (!imgs[i].complete) imgs[i].addEventListener('load', layoutAll);
  }
  window.addEventListener('load', layoutAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layoutAll);

  /* ---------- Art filter (all | traditional | digital) ---------- */
  var filterBtns = document.querySelectorAll('.art-filter button');
  for (var f = 0; f < filterBtns.length; f++) {
    filterBtns[f].addEventListener('click', function () {
      var want = this.getAttribute('data-filter');
      for (var i = 0; i < filterBtns.length; i++) {
        var on = filterBtns[i] === this;
        filterBtns[i].classList.toggle('is-selected', on);
        filterBtns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
        if (filterBtns[i]._heatRebase) filterBtns[i]._heatRebase();
      }
      var cards = document.querySelectorAll('.masonry .card-art');
      for (var j = 0; j < cards.length; j++) {
        cards[j].hidden = want !== 'all' && cards[j].getAttribute('data-medium') !== want;
      }
      layoutAll();
    });
  }

  var timer;
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(layoutAll, 120);
  });
})();
