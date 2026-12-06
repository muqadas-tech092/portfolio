/* Portfolio motion: thin scroll progress bar + one calm fade-up reveal. Transform/opacity only. */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  var bar = document.createElement('div');
  bar.className = 'e-progress';
  document.body.appendChild(bar);
  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', progress, { passive: true });
  progress();

  if (reduced || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('rv');
  var items = $$('.project__media, .project__body, .service-card');
  items.forEach(function (el) { el.classList.add('rv-item'); });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      en.target.classList.add('in');
      io.unobserve(en.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
  items.forEach(function (el) { io.observe(el); });
})();

/* corner availability card: appears after a pause, stays dismissed for the session */
(function () {
  var card = document.getElementById('helloCard');
  if (!card) return;
  try { if (sessionStorage.getItem('helloDismissed')) return; } catch (e) {}
  var hide = function () {
    card.classList.remove('show');
    setTimeout(function () { card.hidden = true; }, 500);
    try { sessionStorage.setItem('helloDismissed', '1'); } catch (e) {}
  };
  /* show once the visitor has scrolled past the hero (so it never covers the hero buttons/carousel), or after 25s */
  var shown = false;
  var reveal = function () {
    if (shown) return; shown = true;
    window.removeEventListener('scroll', onScroll);
    card.hidden = false; requestAnimationFrame(function () { card.classList.add('show'); });
  };
  var onScroll = function () { if (window.scrollY > window.innerHeight * 0.8) setTimeout(reveal, 600); };
  window.addEventListener('scroll', onScroll, { passive: true });
  setTimeout(reveal, 25000);
  card.querySelector('.hello__close').addEventListener('click', hide);
  card.querySelector('.hello__link').addEventListener('click', hide);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) hide(); });
})();
