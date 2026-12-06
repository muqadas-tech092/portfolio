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
  setTimeout(function () { card.hidden = false; requestAnimationFrame(function () { card.classList.add('show'); }); }, 3500);
  card.querySelector('.hello__close').addEventListener('click', hide);
  card.querySelector('.hello__link').addEventListener('click', hide);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !card.hidden) hide(); });
})();
