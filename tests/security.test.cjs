const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(root, name), 'utf8');

test('CSP is enforced on every route and permits only intended local assets', () => {
  const config = JSON.parse(read('vercel.json'));
  const entry = config.headers.find((rule) => rule.source === '/(.*)');
  const h = Object.fromEntries(entry.headers.map(({ key, value }) => [key.toLowerCase(), value]));
  const csp = Object.fromEntries(h['content-security-policy'].split(';').map((chunk) => {
    const [name, ...sources] = chunk.trim().split(/\s+/);
    return [name, sources];
  }));
  for (const key of ['default-src', 'connect-src', 'object-src', 'base-uri', 'form-action', 'frame-ancestors', 'worker-src']) {
    assert.deepEqual(csp[key], ["'none'"], key);
  }
  for (const key of ['script-src', 'style-src', 'font-src']) assert.deepEqual(csp[key], ["'self'"], key);
  assert.deepEqual(csp['img-src'], ["'self'", 'data:']);
  assert.equal(h['x-content-type-options'], 'nosniff');
  assert.equal(h['x-frame-options'], 'DENY');
  assert.equal(h['referrer-policy'], 'strict-origin-when-cross-origin');
  for (const feature of ['camera','microphone','geolocation','payment','usb']) assert.ok(h['permissions-policy'].includes(feature + '=()'));
  const html = read('index.html');
  for (const [, resource] of html.matchAll(/<script[^>]*src=["']([^"']+)["']/g)) {
    assert.ok(!/^(?:[a-z]+:|\/\/)/i.test(resource));
    assert.ok(fs.existsSync(path.join(root, resource)));
  }
  for (const [, resource] of html.matchAll(/<link[^>]*href=["']([^"']+)["']/g)) {
    // The inline favicon is intentionally a data: image, never active script.
    if (resource.startsWith('data:image/svg+xml,')) continue;
    assert.ok(!/^(?:[a-z]+:|\/\/)/i.test(resource));
    assert.ok(fs.existsSync(path.join(root, resource)));
  }
  assert.doesNotMatch(html, /fonts\.googleapis\.com|fonts\.gstatic\.com/i);
  assert.doesNotMatch(html, /<script(?:\s[^>]*)?>\s*[^<\s]/i);
  assert.doesNotMatch(html, /\son\w+\s*=/i);
  assert.doesNotMatch(read('styles.css'), /@import|url\(\s*["']?(?:https?:|\/\/)/i);
});

test('real app initializes, only accepts allowlisted date hash values and supports date-specific flight filters', () => {
  function element() {
    return {
      children: [],
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; },
      setAttribute() {},
      listeners: {},
      addEventListener(type, fn) { this.listeners[type] = fn; },
      get childElementCount() { return this.children.length; },
    };
  }
  const selectors = new Map();
  const location = { hash: '#d=0103' };
  const ctx = vm.createContext({
    URLSearchParams, location,
    history: { replaceState(_state, _title, hash) { location.hash = hash; } },
    window: { matchMedia: () => ({ matches: true }), addEventListener() {} },
    document: {
      createElement: element,
      querySelector(selector) {
        if (!selectors.has(selector)) selectors.set(selector, element());
        return selectors.get(selector);
      },
    },
  });
  vm.runInContext(read('data.js'), ctx);
  vm.runInContext(read('app.js'), ctx);
  assert.equal(vm.runInContext('state.day', ctx), '0103');
  assert.ok(selectors.get('#venue-list').children.length > 0);
  for (const invalid of ['#d=constructor','#d=__proto__','#d=0105','#d=%3Cscript%3E','#d=','']) {
    location.hash = invalid;
    vm.runInContext('readHash()', ctx);
    assert.equal(vm.runInContext('state.day', ctx), '0103');
  }
  location.hash = '#d=1231';
  vm.runInContext('readHash(); render()', ctx);
  assert.equal(vm.runInContext('state.day', ctx), '1231');
  assert.match(selectors.get('#dock-label').textContent, /12\/31/);
  const filter = (name) => {
    const button = selectors.get('#city-filters').children.find((item) => item.textContent === name);
    assert.ok(button, name);
    button.listeners.click();
    return selectors.get('#city-list').children.slice(1).map((item) => item.id);
  };
  assert.deepEqual(filter('元旦當日無直飛'), ['city-komatsu']);
  const open = filter('元旦有直飛');
  assert.ok(open.includes('city-fukuoka'));
  assert.ok(!open.includes('city-komatsu'));
  assert.deepEqual(filter('季節線'), ['city-ishigaki','city-miyako']);
  assert.equal(filter('全部').length, 12);

});

test('dated weather advisory is static, prominent and separates forecasts from operation status', () => {
  const html = read('index.html');
  const advisory = html.match(/<aside class="weather-advisory"[\s\S]*?<\/aside>/)?.[0];
  assert.ok(advisory);
  assert.ok(html.indexOf(advisory) < html.indexOf('<section class="hero">'));
  assert.match(advisory, /datetime="2026-12-28"/);
  assert.match(advisory, /12\/31–1\/1/);
  assert.match(advisory, /並非已確認停運/);
  for (const url of [
    'https://www.jma.go.jp/jma/press/2612/28a/20261228.html',
    'https://www.mlit.go.jp/report/press/mizukokudo06_hh_000369.html',
    'https://www3.jrhokkaido.co.jp/webunkou/area_spo_tc.html',
    'https://www.hokkaido-airports.com/zh-CHT/new-chitose/airport/fis/',
    'https://trafficinfo.westjr.co.jp/h_shinkansen.html',
    'https://komatsuairport.jp/flight/hongkong.html',
    'https://mybooking.hkexpress.com/ja/flight-status',
  ]) assert.ok(advisory.includes('href="' + url + '"'), url);
});
