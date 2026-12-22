const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { rewriteHref } = require('../docs/campaign-links.js');
const root = 'https://ballisticedge.app/';
const store = 'https://apps.apple.com/app/apple-store/id6763850066?pt=128311453&ct=ballisticedge_website&mt=8';
const productHunt = root + '?ref=producthunt';
test('known Product Hunt referral reaches every locale, guide, and exact store app', () => {
  for (const locale of ['', 'tr','de','ar','es','fr','it','af']) {
    const home = locale ? `${locale}.html` : '/';
    const guide = locale ? `saved-profile-${locale}.html` : 'saved-profile.html';
    const visit = rewriteHref(home,productHunt);
    assert.equal(new URL(visit).searchParams.get('be_campaign'),'be_producthunt');
    const next = rewriteHref(guide+'#main',visit);
    assert.equal(new URL(next).hash,'#main');
    assert.equal(new URL(next).searchParams.get('be_campaign'),'be_producthunt');
    const handoff = new URL(rewriteHref(store,next));
    assert.equal(handoff.searchParams.get('ct'),'be_producthunt');
    assert.equal(handoff.searchParams.get('pt'),'128311453');
    assert.equal(handoff.searchParams.get('mt'),'8');
  }
});
test('explicit known tags work, unknown, untagged, and foreign pages are unchanged', () => {
  const entry = root+'?be_campaign=be_youtube';
  for(const href of ['preview.html', 'saved-profile.html', 'press.html']) assert.equal(new URL(rewriteHref(href,entry)).searchParams.get('be_campaign'),'be_youtube');
  for(const page of [root,root+'?ref=other',root+'?be_campaign=unknown',root+'?be_campaign=constructor','https://example.com/?ref=producthunt']) assert.equal(rewriteHref(store,page),store);
  assert.equal(rewriteHref(store,productHunt+'&be_campaign=unknown'),store);
});
test('other apps, other sites, contact details, assets and same-page anchors remain unchanged', () => {
  for (const href of ['mailto:support@thenerolabs.com','https://example.com/','privacy.html','terms.html','support','images/icon.png','#pricing','https://apps.apple.com/app/apple-store/id6758651027?pt=128311453','https://apps.apple.com/app/apple-store/id6763850066?pt=999']) assert.equal(rewriteHref(href,productHunt),href);
});
test('all 18 content pages include script; every actual store CTA keeps app/provider and media tokens', () => {
  const docs = path.join(__dirname,'../docs');
  const files=fs.readdirSync(docs).filter(n=>/^(index|preview|press|saved-profile(?:-[a-z]+)?|tr|de|ar|es|fr|it|af)\.html$/.test(n));
  assert.equal(files.length,18);
  for (const file of files) {
    const html=fs.readFileSync(path.join(docs,file),'utf8');
    assert.match(html,/campaign-links\.js\?v=20261222" defer/);
    const ctas=[...html.matchAll(/href="(https:\/\/apps\.apple\.com\/app\/apple-store\/id6763850066[^"<>]+)"/g)];
    assert.ok(ctas.length,file);
    for(const [,raw] of ctas){
      const prev=new URL(raw.replaceAll('&amp;','&'));
      const now=new URL(rewriteHref(prev.href,root+file+'?be_campaign=be_producthunt'));
      assert.equal(now.searchParams.get('ct'),'be_producthunt',file);
      assert.equal(now.searchParams.get('pt'),prev.searchParams.get('pt'));
      assert.equal(now.searchParams.get('mt'),prev.searchParams.get('mt'));
    }
  }
});
