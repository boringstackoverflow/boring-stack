// Optional browser regressions. Use an installed Playwright and Chromium.
// All requests are intercepted. No email, analytics or clipboard writes leave the test.
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');
const site = 'https://boringstack.org';
const api = 'https://api.boringstack.org';
const docs = path.resolve(__dirname, '../docs');
let browser;

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function visit(t, url, options = {}) {
  const context = await browser.newContext({ viewport: {width: 390, height: 844}, ...options });
  const page = await context.newPage();
  page.setDefaultTimeout(4000);
  const errors = [];
  const events = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => {
    await context.close();
    assert.deepEqual(errors, []);
  });
  await context.route('**/*', r => {
    const u = new URL(r.request().url());
    if (u.origin === api && u.pathname === '/v1/events') {
      events.push(new URLSearchParams(r.request().postData()));
      return r.fulfill({ status: 204 });
    }
    if (u.origin !== site) return r.abort();
    const file = path.resolve(docs, '.' + u.pathname + (u.pathname.endsWith('/') ? 'index.html' : ''));
    if (!file.startsWith(docs + path.sep) || !fs.existsSync(file)) return r.fulfill({status: 404});
    return r.fulfill({path: file});
  });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { async writeText(text) { window.copied = text; } }
    });
  });
  await page.goto(site + url);
  return { page, events };
}

test('only installation copies count, and project names stay local', async t => {
  const { page, events } = await visit(t, '/');
  for (const name of ['bad name', '-bad', 'a/b', '', 'bad;true']) {
    await page.fill('#app-name', name);
    assert.equal(await page.isVisible('#run-app'), false, name);
  }
  await page.fill('#app-name', 'my_project-4');
  await page.click('#run-app button');
  assert.equal(await page.evaluate(() => window.copied), 'boringstack new my_project-4 &&\ncd ./my_project-4 &&\nboringstack dev');
  await page.click('#install button');
  assert.equal(await page.evaluate(() => window.copied), 'curl -fsSL https://boringstack.org/install.sh | bash');
  await page.waitForFunction(() => document.querySelector('#install button').innerText === 'Copied');
  await page.click('#agent .terminal[data-copy-event] button');
  await page.waitForLoadState('networkidle');
  const copies = events.filter(e => e.get('event') === 'install_copy');
  assert.deepEqual(copies.map(e => e.get('label')), ['user-level install', 'project-level install']);
  assert.ok(events.every(e => !e.toString().includes('my_project')));
});

test('signup preserves a failed entry and only shows success for a recognized response', async t => {
  const { page, events } = await visit(t, '/?utm_source=test&utm_campaign=launch');
  const results = [
    [429, '', /Too many/], [400, '<h1>Invalid<\/h1><p>Check the address.<\/p>', /Check the address/],
    [500, '', /couldn’t save/], [0, '', /connection/], [200, 'unrelated page', /couldn’t verify/],
    [200, '<h1>Check your inbox</h1>', /finish subscribing/],
    [200, '<h1>You&#39;re already subscribed</h1>', /already subscribed/]
  ];
  const bodies = [];
  await page.route(api + '/v1/newsletter/subscribe', r => {
    bodies.push(new URLSearchParams(r.request().postData()));
    const [status, body] = results[bodies.length - 1];
    if (!status) return r.abort();
    return r.fulfill({status, body, headers: {'Access-Control-Allow-Origin': site}});
  });
  const address = 'reader@example.test';
  await page.fill('#signup-email', address);
  for (const [status, body, message] of results) {
    if (await page.inputValue('#signup-email') === '') await page.fill('#signup-email', address);
    await page.click('#signup-form button');
    await page.locator('.form-result').filter({hasText: message}).waitFor();
    const ok = await page.getAttribute('.form-result', 'data-state') === 'success';
    assert.equal(ok, status === 200 && body.startsWith('<h1>'));
    assert.equal(await page.inputValue('#signup-email'), ok ? '' : address);
    assert.ok(await page.isEnabled('#signup-form button'));
  }
  assert.equal(bodies.length, results.length);
  assert.equal(bodies[0].get('email'), address);
  assert.equal(bodies[0].get('utm_campaign'), 'launch');
  assert.ok(bodies[0].get('attribution_id'));
  assert.ok(events.every(e => !e.toString().includes('reader')));
});

test('an article accepts subscriptions without JavaScript, outside the email body', async t => {
  const { page } = await visit(t, '/issues/', {javaScriptEnabled: false});
  await page.locator('.issue-list a').first().click();
  assert.equal(await page.locator('article#newsletter-body').count(), 1);
  assert.equal(await page.locator('article form').count(), 0);
  const action = api + '/v1/newsletter/subscribe';
  await page.route(action, r => r.fulfill({body: '<h1>Check your inbox</h1>', contentType: 'text/html'}));
  await page.fill('#signup-email', 'reader@example.test');
  const request = page.waitForRequest(action);
  await page.click('#signup-form button');
  assert.equal((await request).method(), 'POST');
  await page.getByRole('heading', {name: 'Check your inbox'}).waitFor();
});

test('issue search is shareable, filters by exact issue number and recovers from zero results', async t => {
  const { page } = await visit(t, '/issues/');
  const matches = page.locator('.issue-list li:visible');
  const total = await matches.count();
  assert.ok(total > 1);
  await page.fill('#filter', '#1');
  assert.equal(await matches.count(), 1);
  await page.fill('#filter', 'SQLite FTS5');
  assert.match(page.url(), /#q=SQLite%20FTS5$/);
  await page.reload();
  assert.equal(await page.inputValue('#filter'), 'SQLite FTS5');
  assert.match(await matches.first().textContent(), /FTS5/);
  await page.fill('#filter', 'unlikely-empty-archive-query');
  assert.equal(await matches.count(), 0);
  assert.match(await page.innerText('#results'), /No matches/);
  await page.click('#clear-search');
  assert.equal(await matches.count(), total);
  assert.equal(page.url(), site + '/issues/');
  await matches.first().locator('a').click();
  await page.locator('.adjacent a').first().click();
  assert.equal(await page.locator('article').count(), 1);
});
