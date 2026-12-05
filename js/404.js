const projectPath = window.location.pathname.match(/^\/(our-?wedding)(?=\/|$)/i);
const SITE_BASE = projectPath ? `/${projectPath[1]}` : '';
const PAGE_FILES = {
  home: 'index.html',
  program: 'program.html',
  guests: 'guests.html',
  travel: 'travel.html',
};
const LANGUAGES = ['en', 'it', 'hu'];

function getPage(segment) {
  const page = (segment || '').replace(/\.html$/, '');
  if (page === 'index' || page === 'home') return 'home';
  if (page === 'schedule') return 'program';
  return Object.prototype.hasOwnProperty.call(PAGE_FILES, page) ? page : 'home';
}

function resolveRoute() {
  const pathname = SITE_BASE
    ? window.location.pathname.slice(SITE_BASE.length)
    : window.location.pathname;
  const segments = pathname.split('/').filter(Boolean);
  const first = segments[0];
  if (LANGUAGES.includes(first)) {
    return { language: first, page: getPage(segments[1]) };
  }
  if (first && (
    Object.prototype.hasOwnProperty.call(PAGE_FILES, first.replace(/\.html$/, ''))
    || first === 'index.html'
    || first === 'home'
    || first === 'schedule'
  )) {
    return { language: 'en', page: getPage(first) };
  }
  return { language: 'en', page: getPage(segments[1]) };
}

async function loadRequestedPage() {
  try {
    const route = resolveRoute();
    const pageSegment = route.page === 'home' ? '/' : `/${route.page}/`;
    const targetPath = `${SITE_BASE}/${route.language}${pageSegment}`;
    const pageUrl = `${SITE_BASE}/${PAGE_FILES[route.page]}`;
    const response = await fetch(pageUrl);
    if (!response.ok) throw new Error(`Could not load ${pageUrl} (${response.status})`);
    const html = await response.text();

    window.history.replaceState(
      {},
      '',
      `${targetPath}${window.location.search}${window.location.hash}`,
    );
    document.open();
    document.write(html);
    document.close();
  } catch (error) {
    console.error(error);
    document.body.textContent = 'This wedding page could not be loaded. Please try again later.';
  }
}

loadRequestedPage();
