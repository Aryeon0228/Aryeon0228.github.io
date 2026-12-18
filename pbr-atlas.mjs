import { toSRGB, iorFromF0 } from './pbr-study-math.mjs?v=19cc39ea69b9';

// Rounded *linear* RGB examples in Physically Based Rendering for Artists, 12:03.
// The spectral tab uses independent n,k measurements, not these RGB values.
export const reference = [
  {name:'금', rgb:[1,.71,.29]}, {name:'은', rgb:[.95,.93,.88]},
  {name:'구리', rgb:[.95,.64,.54]}, {name:'철', rgb:[.56,.57,.58]},
  {name:'알루미늄', rgb:[.91,.92,.92]},
  {name:'물', f0:.02}, {name:'저굴절 유리', f0:.03}, {name:'고굴절 플라스틱', f0:.05},
  {name:'루비', f0:.08}, {name:'다이아몬드', f0:.17}
];
export function chipValues(sample) {
  const linear = sample.rgb || Array(3).fill(sample.f0);
  const encoded = linear.map(toSRGB);
  const bytes = encoded.map(v => Math.round(255*v));
  return { linear, encoded, bytes, hex:'#'+bytes.map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase() };
}

export function makeAtlas(render, applyMetal, applyIor) {
  const el = key => document.getElementById('f0-'+key);
  let selected = 2, mode = 'linear';
  const chips = reference.map((sample,i) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.textContent = sample.name;
    chip.style.setProperty('--chip',chipValues(sample).hex);
    chip.addEventListener('click',()=>{selected=i; draw();});
    el(sample.rgb?'conductors':'insulators').append(chip);
    const row = document.createElement('tr');
    const name = document.createElement('th');
    name.scope = 'row';
    name.textContent = sample.name;
    row.append(name, ...Array.from({length:3},()=>document.createElement('td')));
    el(sample.rgb?'metals':'dielectrics').append(row);
    return {chip,row};
  });
  const formats = [...document.querySelectorAll('[data-f0mode]')];
  for (const button of formats) button.addEventListener('click', () => {
    mode = button.dataset.f0mode;
    drawTable();
  });
  function drawTable() {
    for (const button of formats) button.setAttribute('aria-pressed',String(mode===button.dataset.f0mode));
    chips.forEach(({row},i) => {
      const v = chipValues(reference[i]);
      v[mode].forEach((n,j)=>{
        const td = row.cells[j+1];
        td.textContent = mode === 'bytes' ? n : n.toFixed(mode === 'encoded' ? 3 : 2);
        td.style.setProperty('--amount',100 * v.linear[j]+'%');
      });
    });
    el('caption').textContent = ({
      linear:'선형값 0.04는 해당 채널에서 4%를 반사한다는 뜻이에요.',
      encoded:'선형 반사율을 sRGB로 변환한 값이에요. 0.04는 약 0.221이 돼요.',
      bytes:'sRGB에 255를 곱해 반올림한 색상 선택기용 값이에요. 선형값 0.04는 56이 돼요.'
    })[mode] + ' 밑줄의 길이는 어느 표에서나 선형 반사율을 가리켜요.';
  }
  function draw() {
    const sample = reference[selected], metal = !!sample.rgb;
    const {linear,hex} = chipValues(sample);
    chips.forEach(({chip,row},i) => {
      chip.setAttribute('aria-pressed',String(i===selected));
      row.classList.toggle('f0-chosen',i===selected);
    });
    el('name').textContent = sample.name + ' · ' + hex;
    el('info').textContent = metal
      ? '흰빛을 수직으로 비추면 빨강 '+Math.round(linear[0]*100)+'%, 초록 '+Math.round(linear[1]*100)+'%, 파랑 '+Math.round(linear[2]*100)+'%를 반사해요.'
      : '세 채널에서 각각 '+Math.round(sample.f0*100)+'%를 반사해요. 공기 중 굴절률로 환산하면 약 '+iorFromF0(sample.f0).toFixed(2)+'예요.';
    el('input').textContent = metal ? '금속성 1 · 기본 색상에 반사색을 넣어요.' : '금속성 0 · 이 회색은 표면 반사색이에요. 기본 색상은 따로 정해요.';
    el('use').textContent = metal ? '두 구에 이 색 적용하기 →' : '이 굴절률로 각도 비교하기 ↑';
    el('sphere').setAttribute('aria-label',sample.name+'의 표면 반사만 표시. '+el('info').textContent);
    render(el('sphere'),{size:248,base:linear,lamp:[1,1,1],layer:'spec',metal,f0:sample.f0??.04,roughness:.255});
    drawTable();
  }
  el('use').addEventListener('click',()=>{
    const s = reference[selected];
    if (s.rgb) applyMetal(chipValues(s).hex);
    else applyIor(iorFromF0(s.f0).toFixed(2));
  });
  return {draw, reset(){ selected=2; mode='linear'; draw(); }};
}
