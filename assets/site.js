// Florek Studio: EN/PL toggle, category tabs, in-view video playback, lite YouTube embeds.
(function () {
  var root = document.documentElement;
  var fixed = root.dataset.fixedLang; // Polish-only game pages stay Polish

  var filter; // set below, on the home page only

  function setLang(l) {
    if (fixed) l = fixed;
    root.lang = l;
    document.querySelectorAll('[data-en]').forEach(function (el) {
      var v = el.getAttribute('data-' + l);
      if (v != null) el.innerHTML = v;
    });
    document.querySelectorAll('img[data-pl-src]').forEach(function (i) { var u = i.getAttribute('data-' + l + '-src'); if (i.getAttribute('src') !== u) i.src = u; });
    document.querySelectorAll('[data-ph-en]').forEach(function (i) { i.placeholder = i.getAttribute('data-ph-' + l); i.setAttribute('aria-label', i.placeholder); });
    if (filter) filter();
    document.querySelectorAll('[data-lang-btn]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.langBtn === l); });
    if (!fixed) { try { localStorage.setItem('fs-lang', l); } catch (e) {} }
  }
  var start = 'en';
  try { start = localStorage.getItem('fs-lang') || ((navigator.language || '').toLowerCase().indexOf('pl') === 0 ? 'pl' : 'en'); } catch (e) {}
  setLang(start);
  document.querySelectorAll('[data-lang-btn]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.langBtn); }); });

  // Home page: search, categories, "available now" and the short first view.
  var cards = [].slice.call(document.querySelectorAll('.bento .card'));
  if (cards.length) {
    var FIRST = 24, all = false, cat = 'all', now = false;
    var q = document.getElementById('q'), more = document.querySelector('.showall'), none = document.querySelector('.none'), count = document.querySelector('.count');
    var plain = function (s) { return s.toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' '); };
    var text = cards.map(function (c) { return ' ' + plain(c.dataset.q); });
    filter = function () {
      var w = plain(q.value).split(/\s+/).filter(Boolean), open = all || w.length || cat !== 'all' || now, n = 0;
      cards.forEach(function (c, i) {
        var ok = (cat === 'all' || c.dataset.cat === cat) && (!now || !c.classList.contains('soon')) && w.every(function (x) { return text[i].indexOf(' ' + x) >= 0; });
        if (ok) n++;
        c.hidden = !ok || (!open && n > FIRST);
      });
      var pl = root.lang === 'pl';
      more.hidden = !!open || n <= FIRST;
      none.hidden = n > 0;
      count.hidden = !(w.length || cat !== 'all' || now) || !n;
      count.textContent = pl ? 'Znalezione gry: ' + n : n + (n === 1 ? ' game' : ' games');
    };
    q.addEventListener('input', filter);
    q.form.addEventListener('submit', function () { q.blur(); });
    more.addEventListener('click', function () { all = true; filter(); cards[FIRST].focus({ preventScroll: true }); });
    document.querySelectorAll('[data-tab]').forEach(function (b) {
      b.addEventListener('click', function () {
        cat = b.dataset.tab;
        document.querySelectorAll('[data-tab]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        filter();
      });
    });
    var nb = document.querySelector('[data-now]');
    nb.addEventListener('click', function () { now = !now; nb.setAttribute('aria-pressed', now); filter(); });
    filter();
  }

  var saveData = navigator.connection && navigator.connection.saveData;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = matchMedia('(max-width: 700px)').matches;

  // Hero wall: live video only on larger screens; phones keep the posters.
  if (!small && !saveData && !reduce) {
    document.querySelectorAll('.wall video[data-src]').forEach(function (v) { v.src = v.dataset.src; v.removeAttribute('data-src'); v.play().catch(function () {}); });
  }

  // Card posters load shortly before they are seen.
  var vids = document.querySelectorAll('video[data-poster]');
  var show = function (v) { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); };
  if ('IntersectionObserver' in window) {
    var po = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { show(e.target); po.unobserve(e.target); } }); }, { rootMargin: '600px' });
    vids.forEach(function (v) { po.observe(v); });
  } else vids.forEach(show);

  // Everything else plays only while visible.
  if ('IntersectionObserver' in window && !saveData) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) { if (!v.getAttribute('src')) v.src = v.dataset.src; if (!reduce) v.play().catch(function () {}); }
        else v.pause();
      });
    }, { rootMargin: '150px' });
    document.querySelectorAll('main video[data-src], .ghero video[data-src]').forEach(function (v) { io.observe(v); });
  }

  // Lite YouTube: the iframe loads only on click.
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button.yt');
    if (!b) return;
    var f = document.createElement('iframe');
    f.className = 'yt';
    f.src = 'https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1&rel=0';
    f.title = b.getAttribute('aria-label');
    f.allow = 'autoplay; encrypted-media; picture-in-picture';
    f.allowFullscreen = true;
    b.replaceWith(f);
  });
})();
