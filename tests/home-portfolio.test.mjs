import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { english } from '../home-translations.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const attr = (text, key) => text.match(new RegExp('\\s' + key + '="([^"]*)"'))?.[1];
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const assetExists = path => existsSync(new URL('../' + path.split('?')[0], import.meta.url));

test('the menu follows the page and every local link, label and panel has a target', () => {
  const menu = html.split('id="site-menu">')[1].split('</nav>')[0];
  const targets = [...menu.matchAll(/data-section="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(targets, ['selected', 'lab', 'career', 'research', 'education', 'awards', 'about']);
  for (let i = 1; i < targets.length; i++) {
    assert.ok(html.indexOf('id="' + targets[i - 1] + '"') < html.indexOf('id="' + targets[i] + '"'));
  }
  for (const [, ref] of html.matchAll(/\s(?:href="#|aria-(?:controls|labelledby)=")([^"]+)"/g)) {
    for (const id of ref.split(' ')) assert.ok(ids.has(id), id);
  }
  for (const id of ['lab-showcases','lab-experiments','lab-tools','teaching','career-darong','contact','resume']) {
    assert.ok(ids.has(id), id);
  }
});

test('career art is discoverable on touch and keeps a real link before JavaScript runs', () => {
  const rows = html.match(/<article class="career-entry game-entry">[\s\S]+?<\/article>/g);
  assert.equal(rows.length, 8);
  assert.match(rows[0], /store.steampowered.com\/app\/3728770\/Lemegeton/);
  assert.match(rows[0], /<details class="job-more">/);
  for (const row of rows.slice(1)) {
    const [summary, detail] = row.split('<template data-work-detail>');
    const thumb = attr(summary, 'src');
    const art = attr(summary, 'href');
    assert.match(thumb, /-thumb\.webp/);
    assert.ok(assetExists(thumb), thumb);
    assert.match(summary, /data-work-art aria-haspopup="dialog"/);
    assert.ok(assetExists(art), art);
    assert.equal(attr(detail, 'src'), art);
    assert.ok(english[attr(detail, 'alt')], attr(detail, 'alt'));
    assert.match(detail, /class="career-tasks"/);
  }
});

test('each portfolio view has one initial choice and every Lab still has a matching control', () => {
  for (const key of ['track','layout']) {
    const buttons = [...html.matchAll(new RegExp('<button[^>]*data-' + key + '="([^"]+)"[^>]*>([^<]+)', 'g'))];
    assert.ok(buttons.length >= 2);
    assert.equal(buttons.filter(([tag]) => attr(tag, 'aria-pressed') === 'true').length, 1);
    for (const [tag, value, text] of buttons) {
      assert.ok(english[text], text);
      if (key === 'track') assert.equal(attr(tag, 'aria-controls'), value);
    }
  }
  const questions = [...html.matchAll(/class="lab-question">([^<]+)/g)].map(m => m[1]);
  assert.equal(new Set(questions).size, 12);
  for (const question of questions) assert.ok(english[question], question);
});
