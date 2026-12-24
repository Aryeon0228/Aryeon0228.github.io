import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { english } from '../home-translations.mjs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const attr = (text, key) => text.match(new RegExp('\\s' + key + '="([^"]*)"'))?.[1];
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const assetExists = path => existsSync(new URL('../' + path.split('?')[0], import.meta.url));
const companyRows = html.match(/<article class="career-entry game-entry">[\s\S]+?<\/article>/g);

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

test('company headings precede the corresponding project and role', () => {
  const label = text => text.replace(/<[^>]+>/g, '').replaceAll('&nbsp;', ' ').trim();
  const labels = companyRows.map(row => {
    const [, company, project] = row.match(/<h4>.*?class="job-name">([^<]+)<\/span>.*?<\/h4>\s*<p class="job-project">(.+?)<\/p>/s);
    return [label(company), label(project)];
  });
  assert.deepEqual(labels, [
    ['와일드플랜', '레메게톤 · 아트팀'],
    ['애니모카게임즈', 'Cosmic Bomber · 아트팀'],
    ['이한크리에이티브 · 에이블에이앤이', '듀윙 · 롯데월드 메타버스 등 · AD'],
    ['다롱스튜디오', 'Colorzzle · RainbowTrees · AD'],
    ['라인플레이', 'MMORPG 프로젝트 · 개발3실 · 선임'],
    ['네오위즈게임즈', 'TapSonic Top · Animal Symphony 등 · 로키스튜디오 · AD'],
    ['웹젠', 'R2 · 레인보우스튜디오 · 대리'],
    ['이야소프트', '에다전설 · 개발5팀'],
  ]);
});

test('career art is discoverable on touch and keeps a real link before JavaScript runs', () => {
  assert.match(companyRows[0], /store.steampowered.com\/app\/3728770\/Lemegeton/);
  assert.match(companyRows[0], /<details class="job-more">/);
  for (const row of companyRows) {
    const [summary, detail] = row.split('<template data-work-detail>');
    const thumb = attr(summary, 'src');
    const link = summary.match(/<a [^>]*data-work-art[^>]*>/)?.[0];
    assert.match(link, /aria-haspopup="dialog"/);
    const art = attr(link, 'href');
    assert.match(thumb, /-thumb\.webp/);
    assert.ok(assetExists(thumb), thumb);
    assert.ok(assetExists(art), art);
    assert.equal(attr(detail, 'src'), art);
    assert.ok(english[attr(detail, 'alt')], attr(detail, 'alt'));
    assert.match(row, /class="career-tasks"/);
  }
});

test('career galleries and the featured Colorzzle case use the gameplay screenshots', () => {
  const image = section => attr(section, 'src');
  const art = row => image(row.split('<template data-work-detail>')[1]);
  assert.match(art(companyRows[0]), /\/lemegeton-gameplay\.jpg\b/);
  const colorzzle = art(companyRows[3]);
  assert.match(colorzzle, /\/colorzzle-stage-42\.jpg\b/);
  assert.equal(image(html.split('id="colorzzle"')[1]), colorzzle);
  assert.equal(image(html.split('id="colorzzle-view"')[1]), colorzzle);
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
