import {inside, clear, cy, cx, bottom} from './uiux-geometry.mjs?v=d31301f8bd4e';

const mirror = body => `<g>${body}</g><g transform="scale(-1 1)">${body}</g>`;
const face = `
  <path fill="#153454" stroke="#91f5eb" stroke-width="2" d="M0-33Q16-34 24-28L48-46Q51-20 39-11L49 4L37 1L44 12L25 13Q14 26 0 32Q-14 26-25 13L-44 12L-37 1L-49 4L-39-11Q-51-20-48-46L-24-28Q-16-34 0-33"/>
  ${mirror(`<path fill="#36869a" d="M26-22L45-39L36-10L33-18ZM4-3L27-17L20-6L35-7L25 3L17 7L30 10L14 13L0 29L3 16Z"/>
  <path fill="#ffda90" d="M29-10L25-2Q15 10 8 0Z"/>
  <path fill="#112533" d="M19-5l-1 8-3-6Z"/>
  <path fill="#a6fff7" d="M3-6L18-22L15-14ZM6 16L24 7L8 20Z"/>`)}
  <path fill="#ffdf96" d="M0-28L6-19L0-10L-6-19ZM-6 10Q0 8 6 10L0 16Z"/>
  <path fill="white" d="M0-23L2-19L0-15L-2-19Z"/>`;
const guardian = `<g transform="translate(180 173)">
  ${mirror(`<path d="M20-22Q21-47 42-50L61-60L69-88L67-61L85-63L98-76L89-59L77-54L96-49L70-50L52-45L65-37L41-40L24-20Z" fill="#ffdd9a"/>
  <path d="M40-47L36-60L21-74L40-66L49-82L45-60L53-53" fill="#ffdd9a"/>
  <path d="M0 16Q74-5 77 57L65 42L70 68L49 59L52 84L25 58L21 78L0 62Z" fill="#173651" stroke="#4fbcbb"/>
  <path d="M59 51L39 31L34 60L20 39L0 63L0 8L59 19L44 20Z" fill="#247988"/>
  <path fill="#6ce6dc" d="M62-4L89-19L79 2L70 3L80 8L60 13L54 7L60 3L57 3Z"/>`)}
  ${face}
  <path d="M0 33L9 45L0 59L-9 45Z" fill="#ffbc58" stroke="#fff1b1" stroke-width="2"/>
  </g>`;
const trees = (n,y,color,scale) => Array.from({length:n},(_,i)=>{
  const height = (54+(i*47)%96)*scale;
  return `<use href="#ub-pine" fill="${color}" transform="translate(${Math.round(i*360/(n-1))} ${y+i%4*4}) scale(${(height/100).toFixed(2)})"/>`;
}).join('');
const sparkles = Array.from({length:62},(_,i)=>
  `<circle cx="${(i*137)%360}" cy="${12+(i*i*3+31*i)%424}" r="${i%4===0?1.45:.8}" fill="${i%3===0?'#fede88':'#9effec'}" opacity=".7"/>`).join('');
const forest = `<svg width="360" height="472" viewBox="0 0 360 472" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ub-sky" x2="0" y2="1"><stop stop-color="#0d1637"/><stop offset=".44" stop-color="#686aa7"/><stop offset=".56" stop-color="#83cbd0"/><stop offset="1" stop-color="#131c35"/></linearGradient>
    <linearGradient id="ub-water" x2="0" y2="1"><stop stop-color="#367582"/><stop offset=".56" stop-color="#163f53"/><stop offset="1" stop-color="#08172f"/></linearGradient>
    <radialGradient id="ub-moon"><stop stop-color="#eefaff"/><stop offset=".55" stop-color="#96e1ff" stop-opacity=".75"/><stop offset="1" stop-color="#81cdfc" stop-opacity="0"/></radialGradient>
    <radialGradient id="ub-aoe"><stop stop-color="#ff2d41" stop-opacity=".09"/><stop offset=".75" stop-color="#ff4647" stop-opacity=".4"/><stop offset="1" stop-color="#ff6340" stop-opacity=".9"/></radialGradient>
    <path id="ub-pine" d="M0-115L-14-76L-5-79L-19-54L-8-59L-24-31L-10-36L-26-8L-3-13L-4 0H4L3-13L25-9L10-36L23-31L10-59L18-53L6-80L14-76Z"/>
  </defs>
  <rect width="360" height="472" fill="url(#ub-sky)"/>
  <circle cx="180" cy="142" r="130" fill="url(#ub-moon)"/>
  <circle cx="180" cy="142" r="67" fill="#eaffff"/>
  <circle cx="180" cy="142" r="74" stroke="#eaffff" opacity=".38" fill="none"/>
  <path d="M0 184L51 119L90 157L108 135L175 208L245 142L258 156L321 98L360 128V262H0" fill="#385381"/>
  ${trees(18,257,'#34577a',.53)}
  ${trees(13,261,'#164460',.67)}
  <rect y="252" width="360" height="220" fill="url(#ub-water)"/>
  <g transform="translate(180 0)">${mirror(`<use href="#ub-pine" fill="#102d4a" transform="translate(151 261) scale(1.8)"/>
  <use href="#ub-pine" fill="#082237" transform="translate(182 282) scale(2.64)"/>
  <path d="M180 235L155 251L104 251L78 263L129 269L153 285L179 296L155 319L180 330Z" fill="#0a2b40"/>
  <path d="M180 319L126 356L151 354L83 398L125 391L18 475L180 475Z" fill="#0a2539"/>
  <path d="M180 333L146 357L180 352L121 388L158 380L92 438L114 424L85 472H180Z" fill="#081b31"/>`)}</g>
  <path d="M45 267h51m-35 6h66m117 0h51m-37-7h35M37 337h34m178 1h58m-211 12h106m-68 8h110m-85 12h35m-77 26h49" stroke="#99e5df" stroke-width="2" opacity=".37"/>
  ${sparkles}
  <ellipse cx="180" cy="253" rx="60" ry="8" fill="#042443" opacity=".78"/>
  ${guardian}
  <g transform="translate(180 297)">
    <ellipse rx="111" ry="39" fill="url(#ub-aoe)" stroke="#ffb381" stroke-width="2"/>
    <ellipse rx="103" ry="34" fill="none" stroke="#ffe4ba" stroke-dasharray="14 6"/>
    <path d="M-110 0L-92-5V5ZM110 0L92-5V5ZM0 38L-8 28H8Z" fill="#ffedc3"/>
    <path d="M0-24L17 6H-17Z" fill="#ff7956" stroke="#ffe2a4" stroke-width="2"/>
    <path d="M0-14V-5M0-2V1" stroke="#491c2b" stroke-width="3"/>
  </g>
  <g transform="translate(125 315)">
    <ellipse cy="33" rx="27" ry="7" fill="#09273b" opacity=".8"/>
    <path d="M-8 13L-10 30M8 13L12 30" stroke="#160e29" stroke-width="8" stroke-linecap="round"/>
    <path d="M20 28L26-17" stroke="#e6b769" stroke-width="4"/>
    <path d="M27-28L34-17L25-8L19-19Z" fill="#6ffff1" stroke="#ffecba" stroke-width="2"/>
    <path d="M0-8Q-19 5-30 20Q-12 33 15 22L8 3Z" fill="#b84242" stroke="#ffd182" stroke-width="2"/>
    <path d="M12-4Q0 7-18 2L-41 9L-36 2L-44 0L-12-6Z" fill="#ffae39"/>
    <path d="M-21-6Q-19-22-3-25Q9-29 19-7Q12 2-5 1Z" fill="#fca73e" stroke="#ffe59f" stroke-width="2"/>
    <path d="M-7-23Q-10-35-2-38L1-26L14-37L10-20Z" fill="#ffcf6c"/>
  </g>
</svg>`;
const meter = (label,amount,value,mark) => `<span style="display:flex;align-items:center;gap:9px;width:100%;height:100%;padding:4px 11px;color:white;border-radius:12px;background:#0a1128ed;border:1px solid #ffffff54">
  <svg viewBox="0 0 24 24" width="20" height="20" fill="var(--tone)">${mark}</svg>
  <span style="flex:1;display:grid;gap:4px">
    <span style="display:flex;justify-content:space-between;align-items:center;font-size:13px;font-weight:600">${label}<span style="font:500 12px var(--f-mono)">${value}</span></span>
    <span style="height:6px;border-radius:3px;background:#fafbff38"><span style="display:block;height:100%;border-radius:inherit;background:var(--tone);width:${amount}%"></span></span>
  </span></span>`;
const skill = (label,icon) => `<span style="display:grid;justify-items:center;align-content:center;gap:1px;width:100%;height:100%;border:2px solid var(--tone);border-radius:50%;background:#101e38ed;color:var(--tone);box-shadow:inset 0 0 0 3px #ffffff18,0 2px 6px #02071d80;font-size:13px;font-weight:600">
  <svg width="30" height="30" viewBox="0 0 32 32" fill="currentColor"><path d="${icon}"/></svg>${label}</span>`;

// The damage marker is elliptical. A widget in a safe corner of its bounding box is fine.
function blocksAttack(b) {
  const dx = Math.max(0,Math.abs(cx(b)-180)-b.w/2);
  const dy = Math.max(0,Math.abs(cy(b)-297)-b.h/2);
  return (dx/111)**2 + (dy/39)**2 < 1;
}

export const boss = {
  id:'boss', name:'달숲 보스전', skill:'시야와 조작', goal:'공격 범위',
  instruction:'붉은 공격 범위를 가리지 않게 양손 조작 버튼을 배치해 보세요.',
  thumb:`<svg viewBox="-64 -70 128 128"><rect x="-64" y="-70" width="128" height="128" fill="#30436a"/><circle r="53" cy="-5" fill="#aceee6"/>${face}</svg>`,
  scene:forest, selected:3,
  pieces:[
    {name:'보스 체력',w:190,h:44,html:meter('달숲 수호령',62,'62%','<path d="M1 5l6 5 5-8 5 8 6-5-3 14H4Z"/>')},
    {name:'내 체력',w:132,h:44,html:meter('나',84,'840','<path d="M12 22L2 12C-4 3 7-1 12 5C17-1 28 3 22 12Z"/>')},
    {name:'이동 스틱',w:88,h:88,html:`<svg viewBox="0 0 88 88"><circle cx="44" cy="44" r="42" fill="#0a163aba" stroke="var(--tone)" stroke-opacity=".7" stroke-width="2"/><circle cx="44" cy="44" r="21" fill="var(--tone)" fill-opacity=".45" stroke="#fff" stroke-opacity=".5"/><path d="M44 7l-6 7h12ZM44 81l-6-7h12ZM7 44l7-6v12ZM81 44l-7-6v12Z" fill="var(--tone)"/></svg>`},
    {name:'공격',w:74,h:74,html:skill('공격','M3 26l7-7 3 3-7 7zm5-12L18 24l-3 2L6 17zm4 0L23 3l7-1-1 7-11 11z')},
    {name:'회피',w:62,h:62,html:skill('회피','M3 6l11 10L3 26h7l11-10L10 6zm12 0l11 10-11 10h6l11-10L21 6Z')},
  ],
  start:[[150,20,100,5],[16,92,100,3],[28,349,100,0],[212,265,85,4],[279,388,100,1]],
  example:[[156,18,100,5],[14,18,100,3],[24,361,100,0],[265,367,100,4],[181,390,90,1]],
  rules:[
    ['시야','붉은 타원에서 체력과 버튼을 모두 빼세요.','공격이 닿는 범위가 온전히 보여요.',boxes=>!boxes.some(blocksAttack)],
    ['체력','두 체력 막대를 화면 위쪽 90px 안에 모으세요.','보스와 내 체력을 함께 볼 수 있어요.',([a,b])=>Math.max(bottom(a),bottom(b))<=90],
    ['이동','스틱을 왼쪽 아래 ⅓ 영역 안에 두세요.','왼손으로 이동하기 편한 위치예요.',([,,stick])=>inside(stick,{x:0,y:315,w:120,h:157})],
    ['전투','오른쪽 아래에 공격과 회피를 모으세요. 공격은 회피보다 한눈에 크게 보이도록 키우세요.','주 공격을 찾기 쉽고 회피도 가까워요.',([,,,a,b])=>a.w>=b.w+8 && [a,b].every(r=>r.x>=180 && r.y>=315) && Math.hypot(cx(a)-cx(b),cy(a)-cy(b))<127],
    ['간격','각 요소 사이에 8px 이상 틈을 두세요.','서로 다른 버튼을 잘못 누를 여지가 줄어요.',boxes=>clear(boxes,8),8],
  ],
};
