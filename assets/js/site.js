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

  var timer;
  window.addEventListener('resize', function () {
    clearTimeout(timer);
    timer = setTimeout(layoutAll, 120);
  });
})();
