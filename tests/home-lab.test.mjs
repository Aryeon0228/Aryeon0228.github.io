import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { english } from '../home-translations.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const grid = html.split('id="lab-experiments"')[1].split('id="lab-tools"')[0];
const base = 'https://studio-penumbra.com/';
const attribute = (tag, name) => tag.match(new RegExp('\\s' + name + '="([^"]*)"'))?.[1];
const cards = Array.from(grid.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g), ([, body]) => {
  const title = body.match(/<h3\b[^>]*>([^<]+)<\/h3>/)?.[1];
  const [, tag, action] = body.match(/(<a\b[^>]*class="lab-launch"[^>]*>)\s*([^<]+)/) ?? [];
  assert.ok(tag, title);
  return { title, action: action.trim(), label: attribute(tag, 'aria-label'), url: new URL(attribute(tag, 'href'), base) };
});

test('each Lab launch names the visible action and its destination in both languages', () => {
  assert.equal(cards.length, 12);
  assert.equal(new Set(cards.map(card => card.action)).size, cards.length);
  for (const { title, action, label } of cards) {
    assert.ok(label?.includes(action) && label.includes(title), title);
    assert.ok(english[action], action);
    assert.ok(english[label]?.includes(english[action]) && english[label].includes(title), label);
  }
});

test('Lab cards link directly to the experiment shown in the preview', () => {
  const destinations = new Map(cards.map(({title, url}) => [title, url.href]));
  for (const [name, path] of [
    ['PBR Lab', 'brdf-viewer.html'],
    ['Interactive 3D Web', 'crossing/'],
    ['Composition Lab', 'https://pixel-pow.com/composition'],
    ['Light Lab', 'lighting-lab.html?scene=window-lamp#room-panel'],
    ['Focus Lab', 'focus-lab.html#compare'],
    ['Shader Lab', 'shader-lab.html#mask'],
    ['Game Feel Lab', 'impact-lab.html#guide'],
  ]) assert.equal(destinations.get(name), new URL(path, base).href, name);
});

test('the renamed Prompt Lab still uses its established address', () => {
  const feature = html.split('id="prompt-lab"')[1].split('</article>')[0];
  assert.match(feature, />Prompt Lab<\/h3>/);
  assert.ok(feature.includes(base + 'prompt-coach/'));
  assert.equal(english['프롬프트 랩 열기'], 'Open Prompt Lab');
  assert.doesNotMatch(feature, /Prompt Coach|프롬프트 코치/);
});

test('Composition is an ordinary final lab and only the game and train are featured', () => {
  const selected = html.split('class="selected-grid"')[1].split('</article>\n</div>')[0];
  assert.deepEqual([...selected.matchAll(/class="feature feature-(\w+)"/g)].map(m => m[1]), ['game', 'train']);
  assert.doesNotMatch(selected, /Composition Lab|구도랩/);
  assert.equal(cards.at(-1).title, 'Composition Lab');
  assert.equal(html.match(/id="composition-lab"/g).length, 1);
  assert.match(grid, /id="composition-lab" class="work-card work-card--mini-preview"/);
  assert.match(html, /href="#composition-lab"/);
  assert.doesNotMatch(html, /composition-demo|data-still|data-look/);
});
