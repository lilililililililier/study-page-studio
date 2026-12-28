'use strict';
/**
 * 学习页生成工坊 · 离线与自包含静态断言 · 10 条（对应 docs/03-测试报告.md AT-01…AT-10）
 * 零依赖，离线可跑。
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

test('AT-01 无外部 script / link / 字体引用', () => {
  assert.equal(/<script\s+src=/i.test(html), false);
  assert.equal(/<link\s+/i.test(html), false);
  assert.equal(/@font-face/i.test(html), false);
});

test('AT-02 无 eval', () => {
  assert.equal(/\beval\s*\(/.test(html), false);
  assert.equal(/new Function/.test(html), false);
});

test('AT-03 无 fetch / XMLHttpRequest', () => {
  assert.equal(/\bfetch\s*\(/.test(html), false);
  assert.equal(/XMLHttpRequest/.test(html), false);
});

test('AT-04 配置项恰好 4 步', () => {
  for (const id of ['b1', 'b2', 'b3', 'b4']) assert.ok(html.includes(`id="${id}"`), id + ' 缺失');
  assert.equal((html.match(/<section class="blk"/g) || []).length, 4);
});

test('AT-05 风格与主题各 6 项，渲染目标正确', () => {
  const t = html.slice(html.indexOf('var TONES'), html.indexOf('var THEMES'));
  const h = html.slice(html.indexOf('var THEMES'), html.indexOf('function ', html.indexOf('var THEMES')));
  assert.equal((t.match(/id:\s*"[^"]+"/g) || []).length, 6);
  assert.equal((h.match(/id:\s*"[^"]+"/g) || []).length, 6);
  assert.match(html, /function renderTones/);
  assert.match(html, /function renderThemes/);
  assert.ok(html.includes('id="tones"') && html.includes('id="themes"'));
});

test('AT-06 生成结果四视图 id 齐全', () => {
  for (const id of ['v-overview', 'v-know', 'v-test', 'v-ref']) {
    assert.ok(html.includes(`id="${id}"`), id + ' 缺失');
  }
});

test('AT-07 下载按钮与 Blob 逻辑存在', () => {
  assert.ok(html.includes('id="dl"'));
  assert.match(html, /new Blob\(/);
  assert.match(html, /\.download\s*=/);
});

test('AT-08 控件 id 无重复', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  const dup = ids.filter((v, i) => ids.indexOf(v) !== i);
  assert.deepEqual(dup, []);
});

test('AT-09 自包含无缺失相对资源', () => {
  assert.equal(/<script\s+src=/i.test(html), false);
  assert.equal(/url\(['"]?(?!data:)/.test(html), false);
});

test('AT-10 文件体积在 100KB 以内', () => {
  assert.ok(Buffer.byteLength(html, 'utf8') < 102400);
});
