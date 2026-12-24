const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

test('Старые ссылки сохраняют выбранное оформление и раздел', async t => {
  const browser = await chromium.launch({ chromiumSandbox: true });
  t.after(() => browser.close());
  const root = pathToFileURL(path.resolve(__dirname, '..') + path.sep);
  const suffix = '?lily=outline&clean=1#education';
  // При публикации Jost создаётся как копия Great Vibes.
  for (const file of ['great-vibes.html', 'yeseva.html']) {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    await page.goto(new URL(file + suffix, root).href, { waitUntil: 'commit' });
    await page.waitForURL(u => u.pathname.endsWith('/index.html'), { timeout: 5000 });
    assert.equal(page.url(), new URL('index.html' + suffix, root).href);
    assert.equal(await page.locator('.lily-bar').isVisible(), false);
    assert.equal(await page.locator('html').getAttribute('data-lily'), 'outline');
    assert.equal(await page.evaluate(() => document.elementFromPoint(640, 360).closest('section').id), 'education');
    await page.close();
  }
});
