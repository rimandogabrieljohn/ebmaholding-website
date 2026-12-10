// EBMA premium layer: motion only. It never changes page content.
(function () {
  var root = document.querySelector('.ebma-root');
  if (!root) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(pointer: fine)').matches;

  // 1. Scroll reveal: start a little before the item enters the screen, and stagger siblings.
  var items = Array.prototype.slice.call(root.querySelectorAll('[data-reveal]'));
  function show(el) {
    if (el.classList.contains('is-visible')) return;
    el.classList.add('is-visible');
  }
  items.forEach(function (el) {
    var sibs = Array.prototype.filter.call(el.parentNode.children, function (c) { return c.hasAttribute('data-reveal'); });
    var i = sibs.indexOf(el);
    if (sibs.length > 1) el.style.setProperty('--pm-d', Math.min(i, 5) * 80 + 'ms');
    // once shown, hand the element back to the normal hover transition
    el.addEventListener('transitionend', function done(e) {
      if (e.target === el && e.propertyName === 'transform' && el.classList.contains('is-visible')) {
        el.classList.add('pm-done');
        el.style.removeProperty('--pm-d');
        el.removeEventListener('transitionend', done);
      }
    });
  });
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { show(en.target); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px 12% 0px', threshold: 0.01 });
    items.forEach(function (el) { io.observe(el); });
    // safety net: nothing may stay hidden
    window.addEventListener('load', function () {
      setTimeout(function () {
        items.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight) show(el);
        });
      }, 1200);
    });
  }

  // 2. Gold light that follows the cursor on cards (desktop only).
  if (finePointer && !reduce) {
    var cards = root.querySelectorAll('.eb-panel,.eb-solution,.eb-license,.eb-point,.eb-strip-card,.eb-cat,.eb-step,.eb-info');
    Array.prototype.forEach.call(cards, function (card) {
      var glow = document.createElement('span');
      glow.className = 'pm-glow';
      glow.setAttribute('aria-hidden', 'true');
      card.insertBefore(glow, card.firstChild);
      card.addEventListener('pointermove', function (e) {
        var r = card.getBoundingClientRect();
        glow.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        glow.style.setProperty('--my', (e.clientY - r.top) + 'px');
      }, { passive: true });
    });
  }

  // 3. Hero logo card drifts slightly with the page scroll (desktop only).
  var visual = root.querySelector('.eb-hero-visual');
  if (visual && finePointer && !reduce) {
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = Math.min(window.scrollY, 600);
        visual.style.translate = '0 ' + (y * 0.06).toFixed(1) + 'px';
        ticking = false;
      });
    }, { passive: true });
  }
})();
