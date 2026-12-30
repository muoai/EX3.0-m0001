const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { findAppPath } = require('./helpers/load-app');

const appPath = findAppPath();

test('主應用 HTML 入口存在且非空', () => {
  assert.equal(fs.existsSync(appPath), true, '找不到主應用入口');
  assert.ok(fs.statSync(appPath).size > 0, '主應用 HTML 不可為空');
});

test('主應用保留繁體中文文件語系與標題', () => {
  const html = fs.readFileSync(appPath, 'utf8');
  assert.match(html, /<html[^>]*lang=["']zh-TW["']/i);
  const [major, minor] = require('../package.json').version.split('.');
  assert.ok(
    html.includes(`<title>白山羊EX 家庭物品管理系統 V${major}.${minor}</title>`),
    'HTML 標題版本需與 package.json 一致'
  );
});

test('主應用保留行動裝置 viewport 設定', () => {
  const html = fs.readFileSync(appPath, 'utf8');
  assert.match(html, /<meta[^>]+name=["']viewport["'][^>]*>/i);
});

test('主應用文件具備基本 HTML 結構', () => {
  const html = fs.readFileSync(appPath, 'utf8');
  assert.match(html, /<!doctype html>/i);
  assert.match(html, /<head[\s>]/i);
  assert.match(html, /<body[\s>]/i);
  assert.match(html, /<\/html>\s*$/i);
});
