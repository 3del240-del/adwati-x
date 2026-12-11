/* أدواتي — ظهور المحتوى أثناء التمرير (scroll reveal)
   المحتوى بيظهر لوحده لما تنزل في الصفحة.
   مهم: الإخفاء بيتضاف من الملف ده بس، فلو الجافاسكريبت وقف أو الملف مفتحش،
   كل حاجة بتظهر عادي زي الأول. وبيحترم إعداد "تقليل الحركة" في الجهاز. */
(function () {
  'use strict';
  var root = document.documentElement;
  if (!root || !('IntersectionObserver' in window) || !window.requestAnimationFrame) return;
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  if (mq && mq.matches) return;

  var SEL = [
    '.block > .sechead',
    '.tools-grid > .tcard',
    '.why > div:first-child',
    '.whylist > .whyitem',
    '.faq > details',
    '.toolpage > .toolhead',
    '.toolpage > .panel',
    '.block.seo > .lead',
    '.block.seo > h3',
    '.block.seo > ol',
    '.block.seo > .faq > details',
    '.statpage > p',
    '.statpage > h3',
    '.statpage > div',
    '.fgrid > div',
    '.fbottom'
  ].join(',');

  var DUR = 560; /* نفس مدة الانتقال في الـ CSS */
  var pending = [];

  var io = new IntersectionObserver(function (entries) {
    for (var i = 0; i < entries.length; i++) {
      if (entries[i].isIntersecting) show(entries[i].target);
    }
  }, { threshold: 0.01, rootMargin: '0px 0px -6% 0px' });

  function vh() { return window.innerHeight || root.clientHeight || 0; }

  function delayFor(el) {
    var p = el.parentNode;
    if (!p || !p.children) return 0;
    var i = Array.prototype.indexOf.call(p.children, el);
    if (i < 0) i = 0;
    var c = (typeof p.className === 'string') ? p.className : '';
    if (c.indexOf('tools-grid') > -1) return Math.min(i % 4, 3) * 70;
    if (c.indexOf('whylist') > -1) return Math.min(i, 4) * 70;
    if (c.indexOf('faq') > -1) return Math.min(i, 5) * 45;
    if (c.indexOf('fgrid') > -1) return Math.min(i, 4) * 70;
    if (c.indexOf('seo') > -1 || c.indexOf('statpage') > -1) return Math.min(i, 5) * 55;
    return 0;
  }

  function show(el) {
    if (!el.hasAttribute('data-rv')) return;
    io.unobserve(el);
    var k = pending.indexOf(el);
    if (k > -1) pending.splice(k, 1);
    el.classList.add('rv-in');
    var d = parseFloat(el.style.getPropertyValue('--rv-d')) || 0;
    /* بعد ما الحركة تخلص نشيل كل حاجة عشان مفيش أي ستايل يزنق على hover أو غيره */
    setTimeout(function () {
      el.removeAttribute('data-rv');
      el.classList.remove('rv-in');
      el.style.removeProperty('--rv-d');
    }, d + DUR + 150);
  }

  /* نأجّل الإخفاء للعناصر اللي لسه تحت الشاشة بس */
  function scan() {
    var nodes = document.querySelectorAll(SEL);
    var h = vh();
    var sh = Math.max(document.body ? document.body.scrollHeight : 0, root.scrollHeight || 0);
    if (sh <= h + 8) { catchUp(); return; } /* صفحة قصيرة مش بتتمرر */
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.hasAttribute('data-rv') || el.classList.contains('rv-in')) continue;
      var r = el.getBoundingClientRect();
      if (r.height < 10 || r.bottom <= 0 || r.top < h - 4) continue;
      el.style.setProperty('--rv-d', delayFor(el) + 'ms');
      el.setAttribute('data-rv', '');
      root.classList.add('rv-on');
      pending.push(el);
      io.observe(el);
    }
  }

  /* أي عنصر وصل الشاشة أو عدّاها بيتفتح — عشان التمرير السريع أو القفز
     (روابط داخلية، رجوع للصفحة) ميسيبش حاجة مخفية */
  function catchUp() {
    var h = vh();
    for (var i = pending.length - 1; i >= 0; i--) {
      var r = pending[i].getBoundingClientRect();
      if (r.top < h) show(pending[i]);
    }
  }

  var tick = false;
  function onScroll() {
    if (tick || !pending.length) return;
    tick = true;
    requestAnimationFrame(function () { tick = false; catchUp(); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  window.addEventListener('load', function () { setTimeout(catchUp, 800); });

  var queued = false;
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; scan(); });
  }

  schedule();

  /* الموقع صفحة واحدة بتبدّل محتواها بالراوتنج — نعيد الفحص بعد كل تبديل */
  var app = document.getElementById('app');
  if (app && window.MutationObserver) {
    new MutationObserver(schedule).observe(app, { childList: true });
  }
})();

/* لمسة الإصبع على كروت الأدوات — ضمانة إن الضغطة تبان على كل الموبايلات،
   مش بس اللي بتدعم :active على اللمس. بتضيف كلاس مؤقت + دايرة ضوء من مكان الإصبع. */
(function () {
  if (!('ontouchstart' in window) || !document.addEventListener) return;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
  var cur = null, timer = null, sx = 0, sy = 0;

  function clear() {
    if (cur) { cur.classList.remove('pressed'); cur = null; }
    if (timer) { clearTimeout(timer); timer = null; }
  }

  function ripple(el, x, y) {
    if (reduce) return;
    var r = el.getBoundingClientRect();
    var d = Math.max(r.width, r.height) * 1.7;
    var s = document.createElement('span');
    s.className = 'adw-ripple';
    s.style.width = d + 'px';
    s.style.height = d + 'px';
    s.style.left = (x - r.left - d / 2) + 'px';
    s.style.top = (y - r.top - d / 2) + 'px';
    el.appendChild(s);
    setTimeout(function () { if (s.parentNode) s.parentNode.removeChild(s); }, 650);
  }

  document.addEventListener('touchstart', function (e) {
    var t = e.touches && e.touches[0];
    var el = e.target && e.target.closest ? e.target.closest('.tcard') : null;
    if (!el || !t) { clear(); return; }
    clear();
    cur = el; sx = t.clientX; sy = t.clientY;
    el.classList.add('pressed');
    ripple(el, t.clientX, t.clientY);
    timer = setTimeout(clear, 600);
  }, { passive: true });

  document.addEventListener('touchmove', function (e) {
    var t = e.touches && e.touches[0];
    if (!cur || !t) return;
    if (Math.abs(t.clientX - sx) > 10 || Math.abs(t.clientY - sy) > 10) clear();
  }, { passive: true });

  document.addEventListener('touchend', function () { setTimeout(clear, 90); }, { passive: true });
  document.addEventListener('touchcancel', clear, { passive: true });
})();
