/* Portfolio motion + project details. Animates only transform/opacity (no layout shift). */
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- scroll progress ---------- */
  var bar = document.createElement('div');
  bar.className = 'e-progress';
  document.body.appendChild(bar);
  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + '%';
  }
  window.addEventListener('scroll', progress, { passive: true });
  progress();

  /* ---------- counters (numbers are counted from the page itself) ---------- */
  var counts = {
    projects: $$('.project').length,
    services: $$('.service-card').length,
    skills: $$('.skill-list li').length
  };
  function target(el) {
    if (el.dataset.countFixed) return +el.dataset.countFixed;
    return counts[el.dataset.count] || 0;
  }
  function runCount(el) {
    var end = target(el);
    if (reduced) { el.textContent = end; return; }
    var t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / 1200, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var counters = $$('[data-count],[data-count-fixed]');
  if (reduced || !('IntersectionObserver' in window)) {
    counters.forEach(runCount);
  }

  /* ---------- scroll reveals ---------- */
  if (!reduced && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('rv');
    var groups = ['.project__media', '.project__body > *', '.service-card', '.stat'];
    groups.forEach(function (sel) {
      $$(sel).forEach(function (el, i) {
        el.classList.add('rv-item');
        el.style.setProperty('--d', (sel === '.project__body > *' ? i % 8 : i % 4) * 90 + 'ms');
      });
    });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('in');
        if (en.target.hasAttribute('data-count') || en.target.hasAttribute('data-count-fixed')) runCount(en.target);
        io.unobserve(en.target);
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    $$('.rv-item').forEach(function (el) { io.observe(el); });
    counters.forEach(function (c) { io.observe(c); });

    /* gentle parallax inside each browser frame */
    var shots = $$('.browser__shot img');
    var ticking = false;
    function para() {
      ticking = false;
      var vh = window.innerHeight;
      shots.forEach(function (img) {
        var r = img.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) return;
        var p = (r.top + r.height / 2 - vh / 2) / vh;
        img.style.setProperty('--py', (p * -22).toFixed(1) + 'px');
      });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(para); }
    }, { passive: true });
    para();
  }

  /* ---------- project details dialog ---------- */
  var projects = $$('.project');
  if (!projects.length || typeof HTMLDialogElement === 'undefined') return;
  var dlg = document.createElement('dialog');
  dlg.className = 'pdialog';
  dlg.setAttribute('aria-labelledby', 'pdTitle');
  dlg.innerHTML =
    '<div class="pdialog__inner">' +
    '<button type="button" class="pdialog__close" aria-label="Close project details">&times;</button>' +
    '<div class="pdialog__media"></div>' +
    '<div class="pdialog__body">' +
    '<p class="pdialog__count"></p><span class="work-card__category"></span>' +
    '<h3 id="pdTitle"></h3><h4 class="project__label">Overview</h4><p class="pdialog__desc"></p>' +
    '<dl class="pdialog__facts"></dl>' +
    '<h4 class="project__label">Key features</h4><ul class="tag-list tag-list--small"></ul>' +
    '<div class="project__links"></div>' +
    '</div></div>';
  document.body.appendChild(dlg);
  var current = 0, opener = null;

  function fill(i) {
    current = (i + projects.length) % projects.length;
    var p = projects[current];
    var img = $('img', p);
    var cat = $('.work-card__category', p).textContent;
    var title = $('.project__title', p).textContent;
    var link = p.dataset.link;
    var tags = $$('.tag-list li', p);
    $('.pdialog__media', dlg).innerHTML = '<div class="browser"><div class="browser__bar" aria-hidden="true"><i></i><i></i><i></i><span class="browser__url">' +
      $('.browser__url', p).textContent + '</span></div><img alt="" width="' + img.width + '" height="' + img.height + '"></div>';
    var di = $('.pdialog__media img', dlg);
    di.src = img.getAttribute('src'); di.alt = img.alt;
    $('.pdialog__count', dlg).innerHTML = '<strong>' + ('0' + (current + 1)).slice(-2) + '</strong> / ' + ('0' + projects.length).slice(-2);
    $('.work-card__category', dlg).textContent = cat;
    $('#pdTitle', dlg).textContent = title;
    $('.pdialog__desc', dlg).textContent = $('.project__desc', p).textContent;
    var facts = $('.pdialog__facts', dlg);
    facts.innerHTML = '';
    [['Project type', cat], ['Features', tags.length + ' key features'], ['Live site', $('.browser__url', p).textContent]].forEach(function (f) {
      var d = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = f[0];
      var dd = document.createElement('dd'); dd.textContent = f[1];
      d.appendChild(dt); d.appendChild(dd); facts.appendChild(d);
    });
    var ul = $('.tag-list', dlg); ul.innerHTML = '';
    tags.forEach(function (t) { var li = document.createElement('li'); li.textContent = t.textContent; ul.appendChild(li); });
    var links = $('.project__links', dlg); links.innerHTML = '';
    var live = document.createElement('a');
    live.className = 'btn btn--accent'; live.href = link; live.target = '_blank'; live.rel = 'noopener';
    live.innerHTML = 'View Live Project <span aria-hidden="true">&#8599;</span>';
    var next = document.createElement('button');
    next.type = 'button'; next.className = 'btn btn--outline';
    next.textContent = 'Next project →';
    next.addEventListener('click', function () { fill(current + 1); $('.pdialog__inner', dlg).scrollTop = 0; });
    links.appendChild(live); links.appendChild(next);
  }
  function open(i, from) {
    opener = from || null;
    fill(i);
    if (!dlg.open) dlg.showModal();
    document.documentElement.classList.add('dlg-open');
  }
  $$('.project__more').forEach(function (b) {
    b.addEventListener('click', function () { open(+b.dataset.open, b); });
  });
  $('.pdialog__close', dlg).addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () {
    document.documentElement.classList.remove('dlg-open');
    if (opener) opener.focus();
  });
})();
