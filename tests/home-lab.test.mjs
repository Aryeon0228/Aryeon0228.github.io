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
    ['Composition Lab', 'https://pixel-pow.com/composition'],
    ['Light Lab', 'lighting-lab.html?scene=window-lamp#room-panel'],
    ['Focus Lab', 'focus-lab.html#compare'],
    ['Shader Lab', 'shader-lab.html#start'],
    ['UV Lab', 'uv-lab.html#start'],
    ['Game Feel Lab', 'impact-lab.html#guide'],
    ['Animation Lab', 'animation-lab.html'],
  ]) assert.equal(destinations.get(name), new URL(path, base).href, name);
});

test('Animation and Game Feel keep the same Lab links and mark only the current page', () => {
  function navigation(file) {
    const page = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    assert.ok(/<link\b[^>]*href="lab-navigation\.css[?"]/.test(page), file + ' needs the shared Lab styles');
    assert.ok(/<script\b[^>]*src="lab-navigation\.js[?"]/.test(page), file + ' needs the mobile Lab picker');
    const nav = page.match(/<nav\b[^>]*class="lab-navigation"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.ok(nav, file);
    const links = Array.from(nav.matchAll(/(<a\b[^>]*>)([^<]+)<\/a>/g), ([, tag, text]) => ({
      name: text.trim(), href: attribute(tag, 'href'), current: attribute(tag, 'aria-current')
    }));
    assert.deepEqual(links.filter(link => link.current).map(link => [link.href, link.current]), [[file, 'page']]);
    return links.map(({ name, href }) => [name, href]);
  }
  assert.deepEqual(navigation('impact-lab.html'), navigation('animation-lab.html'));
});

test('the Shader Lab card introduces the same planet as the first experiment in both languages', () => {
  const card = grid.split('id="shader-lab"')[1].split('</article>')[0];
  const image = card.match(/<img[^>]+>/)?.[0];
  assert.match(attribute(image, 'src'), /^assets\/work\/portfolio\/shader-planet\.webp\?v=[a-f0-9]{12}$/);
  assert.match(card, /노드.*GLSL/);
  assert.doesNotMatch(card, /노이즈|경계값|#mask/);
  for (const text of [attribute(image, 'alt'), ...Array.from(card.matchAll(/<(?:p|figcaption)\b[^>]*>([^<]+)</g), m => m[1])]) {
    assert.ok(text && english[text], text);
  }
});

test('UV Lab shows the suitcase and matching layout in the same order as the first lesson', () => {
  const card = grid.split('id="uv-lab"')[1].split('</article>')[0];
  const images = card.match(/<img[^>]+>/g);
  assert.deepEqual(images.map(tag => attribute(tag, 'src').split('?')[0]), [
    'assets/work/portfolio/uv-mocha.webp', 'assets/work/portfolio/uv-atlas.webp'
  ]);
  assert.match(card, /모카의 우주 여행 가방/);
  assert.match(card, /미니 UV 에디터/);
  const words = Array.from(card.matchAll(/<(?:p|span|figcaption)\b[^>]*>([^<]+)</g), m => m[1]);
  for (const text of [...words, ...images.map(tag => attribute(tag, 'alt'))]) {
    assert.ok(text && english[text], text);
  }
});

test('the list and previews share one labeled set of Labs in reading order', () => {
  const groups = [...grid.matchAll(/role="group" aria-labelledby="(lab-topic-[\w-]+)">\s*<p class="lab-topic" id="([^"]+)">([^<]+)<\/p>\s*<div class="work-grid">([\s\S]*?)<\/article>\s*<\/div>\s*<\/div>/g)];
  assert.deepEqual(groups.map(([, label, id, topic, content]) => {
    assert.equal(label, id);
    assert.ok(english[topic], topic);
    return [topic, ...Array.from(content.matchAll(/class="lab-card-title"[^>]*>([^<]+)/g), m => m[1])];
  }), [
    ['색과 빛', 'Color Lab', 'Light Lab', 'Focus Lab'],
    ['재질과 셰이더', 'Shader Lab', 'PBR Lab', 'UV Lab', 'Interior Lab'],
    ['인터랙션', 'UI/UX Lab', 'Game Feel Lab', 'Animation Lab'],
    ['장면 구성', 'Prompt Lab', 'Composition Lab'],
  ]);
  assert.equal(new Set(cards.map(card => card.url.href)).size, cards.length);
});

test('the three-column Lab preview cannot change the spacing of list rows', () => {
  const css = readFileSync(new URL('../home-portfolio.css', import.meta.url), 'utf8');
  const rules = css.matchAll(/([^{}]*\.lab-group--trio\b[^{}]*)\{([^{}]*)\}/g);
  for (const [, selector, declarations] of rules) {
    if (/\b(?:padding|gap|margin)(?:-[\w-]+)?\s*:/.test(declarations)) {
      assert.match(selector, /\.lab-list:not\(\.is-list\)/, selector.trim());
    }
  }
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
  assert.match(selected, /id="interactive-web"/);
  assert.match(selected, /href="crossing\/"/);
  assert.match(selected, /href="crossing\/#album"/);
  assert.doesNotMatch(grid, /interactive-web|Interactive 3D Web|crossing\/|기차/);
  assert.equal(cards.at(-1).title, 'Composition Lab');
  assert.equal(html.match(/id="composition-lab"/g).length, 1);
  assert.match(grid, /id="composition-lab" class="work-card work-card--mini-preview"/);
  assert.match(html, /href="#composition-lab"/);
  assert.doesNotMatch(html, /composition-demo|data-still|data-look/);
});
