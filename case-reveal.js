(() => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const image = entry.target;
      observer.unobserve(image);
      if (reducedMotion.matches) continue;

      image.animate([
        { clipPath: 'inset(16% 0 16% 0 round 14px)', opacity: 0.35, translate: '0 20px' },
        { clipPath: 'inset(0% 0 0% 0 round 0px)', opacity: 1, translate: '0 0' }
      ], { duration: 720, easing: 'cubic-bezier(.2,.7,.25,1)' });
    }
  }, { rootMargin: '0px 0px -14% 0px' });

  for (const image of document.querySelectorAll('main img[src]')) {
    if (image.getBoundingClientRect().top >= innerHeight) observer.observe(image);
  }
})();
