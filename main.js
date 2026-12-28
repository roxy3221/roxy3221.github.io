// Keep the content visible when JavaScript or motion effects are unavailable.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('pending');
      observer.unobserve(entry.target);
    }
  });

  document.querySelectorAll('.fade-up').forEach(section => {
    section.classList.add('pending');
    observer.observe(section);
  });
}
