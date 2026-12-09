(function () {
  var rm = matchMedia('(prefers-reduced-motion: reduce)').matches, g = window.gsap;
  var intro = document.getElementById('intro'), cnt = document.getElementById('cnt'), done = false;
  function heroIn() {
    if (rm || !g) return;
    g.to('.wm i', { y: 0, duration: 1.1, ease: 'power4.out', stagger: .12 });
    g.from('.bars.t', { yPercent: -100, duration: 1.2, ease: 'power3.out' });
    g.from('.bars.b', { yPercent: 100, duration: 1.2, ease: 'power3.out' });
  }
  function finish() {
    if (done) return; done = true;
    try { sessionStorage.setItem('zv-intro', '1'); } catch (e) {}
    if (g && !rm) g.to(intro, { opacity: 0, duration: .6, onComplete: function () { intro.style.display = 'none'; heroIn(); } });
    else { intro.style.display = 'none'; document.querySelectorAll('.wm i').forEach(function (i) { i.style.transform = 'none'; }); }
  }
  var seen = false; try { seen = sessionStorage.getItem('zv-intro'); } catch (e) {}
  if (seen || rm) { intro.style.display = 'none'; done = true; document.querySelectorAll('.wm i').forEach(function (i) { i.style.transform = 'none'; }); if (!rm) heroIn(); }
  else {
    document.getElementById('skip').addEventListener('click', finish);
    var n = 0, t = setInterval(function () { n += 7; if (n >= 100) { n = 100; clearInterval(t); setTimeout(finish, 250); } cnt.textContent = String(n).padStart(2, '0'); }, 60);
  }
  // timecode
  var s = performance.now(), tc = document.getElementById('tc'), p = function (x) { return String(x).padStart(2, '0'); };
  setInterval(function () { var f = Math.floor((performance.now() - s) / 1000 * 24); tc.textContent = 'TC 00:' + p(Math.floor(f / 1440) % 60) + ':' + p(Math.floor(f / 24) % 60) + ':' + p(f % 24) + ' · 24 FPS'; }, 83);
  // dialogs + lightbox
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]'); if (o) { var d = document.getElementById(o.getAttribute('data-open')); if (d && d.showModal) d.showModal(); return; }
    if (e.target.closest('[data-close]')) { e.target.closest('dialog').close(); return; }
    if (e.target.classList && e.target.classList.contains('zoom')) { var lb = document.getElementById('lb'); lb.querySelector('img').src = e.target.currentSrc || e.target.src; lb.showModal(); return; }
    if (e.target.tagName === 'DIALOG') e.target.close();
    if (e.target.closest('#lb')) document.getElementById('lb').close();
  });
  // form (Netlify Forms; falls back to normal submit if JS fails)
  var f = document.getElementById('bf');
  if (f) f.addEventListener('submit', function (e) {
    e.preventDefault();
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() })
      .then(function (r) { if (!r.ok) throw 0; f.querySelectorAll('label,button.btn').forEach(function (x) { x.hidden = true; }); document.getElementById('ok').hidden = false; })
      .catch(function () { document.getElementById('err').hidden = false; });
  });
  // smooth scroll + reveals
  if (rm || !g || !window.Lenis) return;
  g.registerPlugin(ScrollTrigger);
  var lenis = new Lenis({ lerp: .09 });
  lenis.on('scroll', ScrollTrigger.update);
  g.ticker.add(function (t) { lenis.raf(t * 1000); }); g.ticker.lagSmoothing(0);
  document.querySelectorAll('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) { var el = document.querySelector(a.getAttribute('href')); if (el) { e.preventDefault(); lenis.scrollTo(el); } }); });
  g.to('.hero .bg', { yPercent: 10, scale: 1.08, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  g.utils.toArray('.row,.svc>div,.pk,.card').forEach(function (el) { g.from(el, { y: 40, opacity: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 92%' } }); });
})();
