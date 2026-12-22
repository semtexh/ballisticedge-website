/* Pass explicitly tagged discovery campaigns to BallisticEdge's App Store links. */
(function () {
  'use strict';
  const origin = 'https://ballisticedge.app';
  const locales = ['tr', 'de', 'ar', 'es', 'fr', 'it', 'af'];
  const routes = new Set(['/', '/index.html', '/saved-profile.html', '/preview.html', '/press.html',
    ...locales.map(locale => `/${locale}.html`),
    ...locales.map(locale => `/saved-profile-${locale}.html`)]);
  const campaigns = new Set(['be_producthunt', 'be_youtube', 'be_instagram', 'be_linkedin',
    'be_x', 'be_facebook', 'be_pinterest', 'be_reddit', 'be_github', 'be_findupapp', 'be_appshunter']);

  function rewriteHref(href, pageUrl) {
    let page, target;
    try {
      page = new URL(pageUrl);
      target = new URL(href, page);
    } catch (_) {
      return href;
    }
    if (page.origin !== origin || !routes.has(page.pathname)) return href;
    let campaign = page.searchParams.get('be_campaign');
    if (campaign === null && page.searchParams.get('ref') === 'producthunt') campaign = 'be_producthunt';
    if (!campaigns.has(campaign)) return href;
    if (target.origin === 'https://apps.apple.com' &&
        target.pathname === '/app/apple-store/id6763850066' &&
        target.searchParams.get('pt') === '128311453') {
      target.searchParams.set('ct', campaign);
      return target.href;
    }
    if (href.startsWith('#')) return href;
    if (target.origin === origin && routes.has(target.pathname)) {
      target.searchParams.set('be_campaign', campaign);
      return target.href;
    }
    return href;
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { rewriteHref };
  if (typeof document === 'undefined') return;
  for (const link of document.querySelectorAll('a[href]')) {
    if (link.hasAttribute('download')) continue;
    const before = link.getAttribute('href');
    const after = rewriteHref(before, window.location.href);
    if (after !== before) link.setAttribute('href', after);
  }
}());
