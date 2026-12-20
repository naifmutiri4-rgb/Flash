/* البيت الشعري · فشار — الحركة تشتغل كل ما دخل القسم الشاشة، وتوقف مع «تقليل الحركة» */
(function () {
  var pm = document.querySelector('[data-fushar="poem"]');
  if (!pm || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  pm.classList.add('pm');
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { pm.classList.toggle('on', e.isIntersecting); });
  }, { threshold: 0.3 }).observe(pm);
})();
