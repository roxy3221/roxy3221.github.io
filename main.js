// Native controls handle the diagram and the visible language, including offline.
const switcher = document.getElementById('language-switch');
const englishSwitch = document.getElementById('language-en');
const languageOptions = [englishSwitch, switcher];
const nav = document.querySelector('nav');
const root = document.documentElement;
const key = 'roxy-portfolio-language';
const description = document.querySelector('meta[name="description"]');
const title = document.querySelector('title');
const enTitle = title.dataset.en || document.title;
const enDescription = description.dataset.en || description.content;

function setMetadata() {
  const zh = switcher.checked;
  root.lang = zh ? 'zh-Hans' : 'en';
  document.title = zh ? title.dataset.zh : enTitle;
  description.content = zh ? description.dataset.zh : enDescription;
  nav.setAttribute('aria-label', zh ? '主导航' : 'Main');
}

let preferred = new URL(window.location.href).searchParams.get('lang');
if (!['en', 'zh'].includes(preferred)) {
  try {
    preferred = window.localStorage.getItem(key);
  } catch {
    // The language selector keeps working with storage disabled.
  }
}
if (preferred === 'zh') switcher.checked = true;
if (preferred === 'en') englishSwitch.checked = true;
setMetadata();

let anchor;
let offset;
function rememberPosition() {
  anchor = null;
  if (!window.scrollY) return;
  const point = document.elementFromPoint(window.innerWidth / 2, nav.getBoundingClientRect().bottom + 24);
  anchor = point?.closest('li, .result-list > div, .metric-row, h2, h3, p, details, fieldset, section, footer');
  offset = anchor?.getBoundingClientRect().top;
}
document.querySelector('.language-choice').addEventListener('pointerdown', rememberPosition);
function changeLanguage() {
  const language = switcher.checked ? 'zh' : 'en';
  setMetadata();
  if (anchor) {
    window.scrollBy({ top: anchor.getBoundingClientRect().top - offset, behavior: 'instant' });
    anchor = null;
  }
  try {
    window.localStorage.setItem(key, language);
  } catch {
    // A private or embedded preview may not expose local storage.
  }
  const url = new URL(window.location.href);
  if (url.protocol === 'https:' || url.protocol === 'http:') {
    url.searchParams.set('lang', language);
    try {
      window.history.replaceState(window.history.state, '', url.href);
    } catch {
      // An embedded preview may disallow URL changes.
    }
  }
  updateNavigation();
}

// Follow the reader, including the short contact section at the bottom.
const links = Array.from(nav.querySelectorAll('.nav-links a[href^="#"]'));
const sections = links.map(link => document.getElementById(link.hash.slice(1)));
let current = -1;
function updateNavigation() {
  const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
  let next = -1;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top < window.innerHeight * 0.35) next = index;
  });
  if (atEnd) next = links.length - 1;
  if (next === current) return;
  links[current]?.removeAttribute('aria-current');
  links[next]?.setAttribute('aria-current', 'location');
  current = next;
}
window.addEventListener('scroll', updateNavigation, { passive: true });
window.addEventListener('resize', updateNavigation);
window.addEventListener('pageshow', () => { setMetadata(); updateNavigation(); });
languageOptions.forEach(input => {
  input.addEventListener('keydown', rememberPosition);
  input.addEventListener('change', changeLanguage);
});
updateNavigation();
