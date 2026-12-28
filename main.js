// Switch only the copy. Section links, focus and expanded details stay in place.
const switcher = document.getElementById('language-switch');
if (switcher) {
  const key = 'roxy-portfolio-language';
  const root = document.documentElement;
  const description = document.querySelector('meta[name="description"]');
  const title = document.querySelector('title');
  const nav = document.querySelector('nav');
  const english = { title: title.dataset.en || document.title, description: description.dataset.en || description.content };
  const translations = document.querySelectorAll('[data-lang]');
  const url = new URL(window.location.href);
  let preferred = url.searchParams.get('lang');

  if (preferred !== 'en' && preferred !== 'zh') {
    try {
      preferred = window.localStorage.getItem(key);
    } catch {
      // Language switching also works when storage is disabled.
    }
  }

  function showLanguage(language) {
    const chinese = language === 'zh';
    root.lang = chinese ? 'zh-Hans' : 'en';
    translations.forEach(node => { node.hidden = node.dataset.lang !== language; });
    document.title = chinese ? title.dataset.zh : english.title;
    description.content = chinese ? description.dataset.zh : english.description;
    nav.setAttribute('aria-label', chinese ? '主导航' : 'Main');
    switcher.textContent = chinese ? 'EN' : '中文';
    switcher.lang = chinese ? 'en' : 'zh-Hans';
    switcher.setAttribute('aria-label', chinese ? 'Switch to English' : '切换到中文');
  }

  const fallback = root.lang === 'zh-Hans' ? 'zh' : 'en';
  showLanguage(['en', 'zh'].includes(preferred) ? preferred : fallback);
  switcher.hidden = false;
  switcher.addEventListener('click', () => {
    const next = root.lang === 'en' ? 'zh' : 'en';
    const current = new URL(window.location.href);
    // Keep the passage under the navigation bar in view as the text reflows.
    const point = document.elementFromPoint(window.innerWidth / 2, nav.getBoundingClientRect().bottom + 24);
    const anchor = point?.closest('li, .result-list > div, .metric-row, h2, h3, p, details, section, footer');
    const before = anchor?.getBoundingClientRect().top;
    showLanguage(next);
    if (anchor && window.scrollY > 0) {
      window.scrollBy({ top: anchor.getBoundingClientRect().top - before, behavior: 'instant' });
    }
    try {
      window.localStorage.setItem(key, next);
    } catch {
      // No storage permission is needed to read the site.
    }
    if (current.protocol === 'https:' || current.protocol === 'http:') {
      current.searchParams.set('lang', next);
      try {
        window.history.replaceState(window.history.state, '', current.href);
      } catch {
        // Embedded previews may disallow URL changes.
      }
    }
  });
}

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
