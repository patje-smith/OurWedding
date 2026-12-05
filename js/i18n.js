const SUPPORTED_LANGUAGES = ['en', 'it', 'hu'];
const PAGE_FILES = {
  home: 'index.html',
  program: 'program.html',
  guests: 'guests.html',
  travel: 'travel.html',
};
const DIETARY_FORM_URLS = {
  en: 'https://forms.gle/V7TpHXp1kcBoMt3G9',
  it: 'https://forms.gle/N2hW7xKMFeJG2GYE7',
  hu: 'https://forms.gle/Tr8DFZFuubLzkXbW9',
};

let translationRequest = 0;

function getBasePath() {
  return new URL(document.baseURI).pathname.replace(/\/$/, '');
}

function pageFromSegment(segment) {
  const normalized = (segment || '').replace(/\.html$/, '');
  if (normalized === 'index' || normalized === 'home') return 'home';
  if (normalized === 'schedule') return 'program';
  return Object.prototype.hasOwnProperty.call(PAGE_FILES, normalized) ? normalized : 'home';
}

export function getCurrentRoute() {
  const basePath = getBasePath();
  const pathname = window.location.pathname;
  const routePath = basePath && pathname.startsWith(`${basePath}/`)
    ? pathname.slice(basePath.length)
    : pathname;
  const segments = routePath.split('/').filter(Boolean);
  const firstSegment = segments[0];
  let language = 'en';
  let pageSegment;

  if (SUPPORTED_LANGUAGES.includes(firstSegment)) {
    language = firstSegment;
    pageSegment = segments[1];
  } else if (firstSegment && (
    Object.prototype.hasOwnProperty.call(PAGE_FILES, firstSegment.replace(/\.html$/, ''))
    || firstSegment === 'index.html'
    || firstSegment === 'home'
    || firstSegment === 'schedule'
  )) {
    pageSegment = firstSegment;
  } else if (segments.length > 1) {
    pageSegment = segments[1];
  } else if (!basePath && firstSegment && firstSegment.endsWith('.html')) {
    pageSegment = firstSegment;
  }

  return { language, page: pageFromSegment(pageSegment) };
}

function routePath(language, page) {
  const basePath = getBasePath();
  const pageSegment = page === 'home' ? '/' : `/${page}/`;
  return `${basePath}/${language}${pageSegment}`;
}

function updateNavigation(language, page) {
  document.querySelectorAll('[data-page]').forEach((link) => {
    const linkPage = link.dataset.page;
    const isHomeLink = linkPage === 'home';
    link.href = `${routePath(language, linkPage)}${isHomeLink ? '#story' : ''}`;
    const active = linkPage === page;
    link.classList.toggle('nav__link--active', active);
    link.classList.toggle('mobile-menu__link--active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  const brand = document.querySelector('.navbar__brand');
  if (brand) brand.href = routePath(language, 'home');
}

async function applyLanguage(language, page) {
  const request = ++translationRequest;
  const response = await fetch(`${getBasePath()}/locales/${language}.json`);
  if (!response.ok) throw new Error(`Could not load ${language}.json (${response.status})`);
  const translations = await response.json();
  if (request !== translationRequest) return;

  document.documentElement.lang = language;
  document.title = translations[`page.${page}.title`];

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.dataset.i18n;
    if (Object.prototype.hasOwnProperty.call(translations, key)) {
      element.textContent = translations[key];
    }
  });

  document.querySelectorAll('[data-dietary-link]').forEach((link) => {
    link.href = DIETARY_FORM_URLS[language];
  });

  document.querySelectorAll('[data-travel-link]').forEach((link) => {
    const linkLanguage = link.dataset.travelLink;
    link.hidden = linkLanguage !== (language === 'hu' ? 'en' : language);
  });

  document.querySelectorAll('[data-travel-card]').forEach((card) => {
    card.hidden = language === 'hu';
  });

  document.querySelectorAll('[data-language]').forEach((button) => {
    const active = button.dataset.language === language;
    button.classList.toggle('language-switcher__button--active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  updateNavigation(language, page);
}

function canonicalizeRoute(route) {
  const target = routePath(route.language, route.page);
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (current !== `${target}${window.location.search}${window.location.hash}`) {
    window.history.replaceState({}, '', `${target}${window.location.search}${window.location.hash}`);
  }
}

async function syncFromLocation() {
  const route = getCurrentRoute();
  canonicalizeRoute(route);
  await applyLanguage(route.language, route.page);
}

export function initializeI18n() {
  syncFromLocation();

  document.querySelectorAll('[data-language]').forEach((button) => {
    button.addEventListener('click', async () => {
      const language = button.dataset.language;
      if (!SUPPORTED_LANGUAGES.includes(language)) return;
      const currentRoute = getCurrentRoute();
      const target = routePath(language, currentRoute.page);
      if (language !== currentRoute.language) {
        window.history.pushState({}, '', `${target}${window.location.search}${window.location.hash}`);
      }
      await applyLanguage(language, currentRoute.page);
    });
  });

  window.addEventListener('popstate', syncFromLocation);
}
