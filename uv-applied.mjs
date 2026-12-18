import {basisAt, encodedNormal, tileInfo, trimUV} from './uv-applied-math.mjs?v=ff9986139c2e';
import {drawApplied} from './uv-applied-art.mjs?v=c23ac80cbd7a';

const group=(key,label,options)=>`<div class="ua-group" role="group" aria-label="${label}">
  <span>${label}</span>
  <div>${options.map((s,i)=>`<button type="button" class="uc-btn" data-ua="${key}" data-val="${i}">${s}</button>`).join('')}</div>
</div>`;
const slide=(key,label,min,max,step)=>`<label class="uc-slider">
  <span class="uc-line">${label}<output></output></span>
  <input type="range" aria-label="${label}" name="${key}" min="${min}" max="${max}" step="${step}">
</label>`;
const names=['모카','행성','엽서','별'];
const modules={
  trim:{
    initial:{band:0,repeat:3},
    controls:group('band','띠 선택',['조명','경고선','별 무늬']) + slide('repeat','U 반복 횟수',1,6,1),
    reading({band,repeat}){
      const {v,ratio}=trimUV(band,repeat);
      const aspect=repeat===3 ? '지금은 띠의 원래 비율이 유지돼요.' :
        '무늬가 가로로 '+(ratio>1?'늘어났어요.':'좁아졌어요.')+' 3회로 맞춰 보세요.';
      return {
        labels:['트림 시트','정거장 외벽'],
        data:[['U 범위','0 – '+repeat],['V 범위',v.map(n=>Number(n.toFixed(3))).join(' – ')],['가로 비율',Number(ratio.toFixed(2))+'×']],
        note:'세 띠 중 하나를 골라 가로로만 반복해요. '+aspect
      };
    }
  },
  udim:{
    initial:{piece:0,udim:0},
    controls:group('udim','텍스처 배치',['아틀라스','UDIM']) + group('piece','선택한 그림',names),
    reading({piece,udim}){
      const {centre,size,number,texels}=tileInfo(piece,udim);
      return {
        labels:[udim?'UDIM 4장':'아틀라스 1장', names[piece]+' · '+size+' × '+size],
        data:[['선택 타일',number??'0–1'],['중심 UV',centre.join(', ')],['전체 텍셀',texels.toLocaleString('en-US')]],
        note:udim ? '그림마다 64 × 64 한 장을 써요. 한 변의 텍셀 수는 두 배, 전체 텍셀 수는 네 배가 돼요.' :
          '네 그림이 64 × 64 한 장을 나눠 써요. UDIM으로 바꾸고 같은 그림의 윤곽을 비교해 보세요.'
      };
    }
  },
  channel:{
    initial:{split:0,pass:0},
    controls:group('split','조명에 쓸 좌표',['색과 같은 UV 0','분리한 UV 1']) + group('pass','보기',['합성','표면색','조명']),
    reading({split,pass}){
      const light=pass!==1;
      const note=!light ? '같은 그림을 반복하는 두 벽은 UV 0에서 같은 자리를 써도 돼요. 조명을 켜서 비교해 보세요.' :
        split ? '조명만 별도 좌표에 나눠 담으니 두 벽의 밝기가 달라져요. 표면색은 여전히 한 그림을 공유해요.' :
        '두 벽이 같은 조명 값을 읽어서 오른쪽도 밝아졌어요. 조명에 UV 1을 써 보세요.';
      return {
        labels:[light?'조명 지도':'표면색 지도',['합성한 벽','표면색','구운 조명'][pass]],
        data:[['표면색','UV 0'],['조명','UV '+split],['현재 배치',light && split?'분리':'중첩']],
        note
      };
    }
  },
  normal:{
    initial:{mode:1,smooth:1,tilt:60},
    controls:group('mode','오른쪽 U 방향',['원본','미러 오류','미러 보정'])+
      group('smooth','가운데 꼭짓점 법선',['분리','공유'])+slide('tilt','노멀의 Y 성분',-80,80,5),
    reading(state){
      const {mode,smooth,tilt}=state;
      const intensity=right=>Math.round(basisAt(0,right,state).brightness*100)+'%';
      const note=tilt===0 ? 'Y가 0이면 초록 축을 쓰지 않아요. Y를 높인 다음 미러 오류와 보정을 비교해 보세요.' :
        mode===1 ? 'U를 뒤집고 부호를 빼먹으면 초록 축도 잘못 뒤집혀요. 미러 보정으로 방향을 맞춰 보세요.' :
        smooth ? '두 면이 가운데 법선을 공유해 경계에서 빛을 똑같이 받아요. 법선을 분리해 보세요.' :
        '법선을 분리하면 같은 색을 읽어도 모서리 양쪽의 밝기가 달라질 수 있어요.';
      return {
        labels:['접선 공간의 세 축','법선과 밝기'],
        data:[['노멀맵 RGB',encodedNormal(tilt/100).join(' ')],['왼쪽 조도',intensity(false)],['오른쪽 조도',intensity(true)]],
        note
      };
    }
  }
};

function diagram(index,interactive) {
  return `<div class="ua-pane">
    <canvas data-ua-map="${interactive}" width="1152" height="896" role="img" aria-label="실험 그림 ${index}"></canvas>
    <span class="ua-name"></span>
  </div>`;
}

export function mountApplied(root,id) {
  const lesson=modules[id], interactive=id==='trim'||id==='udim';
  const view=document.createElement('div');
  view.className='ua-demo';
  view.innerHTML=`<div class="ua-size">${group('size','그림 크기',['왼쪽 크게','함께 보기','오른쪽 크게'])}</div>
    <div class="ua-pair">${diagram(1,interactive)}${diagram(2,false)}</div>
    ${id==='normal'? `<div class="ua-axes">
      <span>접선 T</span><span>비탄젠트 B</span><span>표면 법선 N</span><span>적용한 법선</span>
    </div>`:''}
    <div class="ua-options uc-panel">${lesson.controls}</div>
    <div class="ua-feedback" role="status">
      <div class="ua-data"></div>
      <p class="ua-note"></p>
    </div>`;
  root.replaceChildren(view);
  const all=s=>view.querySelectorAll(s);
  const find=s=>view.querySelector(s);
  const state={};
  const canvases=[...all('canvas')];
  const axes=all('.ua-name');
  function show() {
    find('.ua-pair').dataset.size=state.size;
    for(const button of all('[data-ua]')){
      button.setAttribute('aria-pressed',Number(button.dataset.val)===state[button.dataset.ua]);
    }
    for(const input of all('input')){
      input.value=state[input.name];
      const text=input.name==='tilt' ? (state.tilt/100).toFixed(2) : state.repeat+'회';
      input.setAttribute('aria-valuetext',text);
      input.parentElement.querySelector('output').textContent=text;
    }
    const {labels,data,note}=lesson.reading(state);
    labels.forEach((label,i)=>{
      const description=interactive && i===0 ? ' · 눌러서 선택, 방향키로 변경' : '';
      canvases[i].setAttribute('aria-label',label+description);
      axes[i].textContent=label;
    });
    find('.ua-data').innerHTML=data.map(([name,value])=>`<span>${name} <output>${value}</output></span>`).join('');
    find('.ua-note').textContent=note;
    drawApplied(canvases,id,state);
  }
  function reset() {Object.assign(state,lesson.initial,{size:1});show();}
  for(const button of all('[data-ua]')) button.onclick=()=>{
    state[button.dataset.ua]=Number(button.dataset.val);
    if(button.dataset.ua==='split' && state.pass===1) state.pass=0;
    show();
  };
  for(const input of all('input')) input.oninput=()=>{state[input.name]=Number(input.value);show();};
  if(interactive){
    canvases[0].tabIndex=0;
    canvases[0].setAttribute('role','button');
    canvases[0].onkeydown=event=>{
      const delta={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1,Enter:1,' ':1}[event.key];
      if(!delta) return;
      event.preventDefault();
      if(id==='trim') state.band=(state.band+delta+3)%3;
      else state.piece=(state.piece+(event.key==='ArrowUp'||event.key==='ArrowDown'?2:delta)+4)%4;
      show();
    };
    canvases[0].onclick=event=>{
      const rect=canvases[0].getBoundingClientRect();
      const x=(event.clientX-rect.left)*576/rect.width;
      const y=(event.clientY-rect.top)*448/rect.height;
      if(id==='udim' && x>=96 && x<480 && y>=32 && y<416) state.piece=Number(x>=288)+2*Number(y<224);
      if(id==='trim' && x>=112 && x<464 && y>=26 && y<422) state.band=Math.floor((y-26)/132);
      show();
    };
  }
  reset();
  return {destroy(){view.remove();},reset};
}
