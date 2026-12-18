import {stage,diagram} from './uv-stage.mjs?v=c0af3a0e3c13';
import {views,bind,tabs,fit} from './uv-widgets.mjs?v=de064e02dcf6';

const options={
  choco:['정면 투영','위에서 투영','상자 투영'],
  milk:['앞쪽 모서리','뒤쪽 모서리','정면 가운데'],
  can:['정면','오른쪽','뒷면'],
  globe:['정면 투영','위도와 경도','앞뒤 반구'],
  cat:['정면 투영','위도와 경도','앞뒤 반구']
};
const names={choco:'초콜릿',milk:'딸기 우유팩',can:'민트 소다',globe:'작은 행성',cat:'모카'};
const results={
  choco:['정면은 또렷하지만 옆면은 한 줄의 색만 읽어요.','윗면을 살리고 앞면을 한 줄로 줄였어요.','여섯 면마다 다른 방향에서 비춰 각자 그릴 공간이 생겼어요.'],
  milk:['딸기를 온전히 그릴 수 있지만 정면에서 경계가 보여요.','정면의 두 모서리를 모두 이어 뒀어요. 뒤로 돌려 선을 찾으세요.','딸기 그림이 조각의 양쪽 끝으로 나뉘었어요.'],
  can:['앞쪽 라벨을 가로지르는 선이 펼친 띠의 두 끝이에요.','그림 사이의 여백으로 경계를 옮겼어요.','앞쪽을 한 번에 그릴 수 있지만 뒤쪽 무늬가 나뉘어요.'],
  globe:['정면과 뒷면이 같은 그림을 읽어요. 테두리의 무늬가 길어져요.','극으로 갈수록 경선 사이 거리가 줄어요.','앞뒤를 따로 그릴 수 있어요. 두 원의 테두리에서 서로 만나요.'],
  cat:['얼굴 정면은 고르게 보여도 옆에서 보면 무늬가 늘어나요.','정수리 쪽에서 한 줄의 무늬가 한 점으로 모여요.','좌우 윤곽으로 경계를 옮겨 얼굴 중앙을 온전히 유지해요.']
};
export function mountProps(root,id,makeProp){
  const seam=id==='milk'||id==='can';
  const initial=id==='globe'?1:id==='milk'?1:0;
  const {a,b,settings,report}=views(root,{
    leftCaption:names[id],rightCaption:'펼친 그림',
    hint:seam?'몸통을 눌러 가까운 절개선으로 옮겨 보세요. 점선은 심의 위치를 보여 주는 표시예요.':'입체를 돌려 모서리와 뒷면도 살펴보세요.',
    layout:'both',controls:tabs('projection',options[id],initial)+'<p class="uc-tip"></p>'
  });
  const view=stage(a,hit=>{
    if(!seam)return;
    const {x,z}=hit.point;
    const angle=Math.atan2(x,z);
    const targets=id==='milk'?[Math.PI/4,3*Math.PI/4,0]:[0,Math.PI/2,Math.PI];
    const diffs=targets.map(t=>Math.cos(t-angle));
    settings.querySelectorAll('button')[diffs.indexOf(Math.max(...diffs))].click();
  },texture=>makeProp(id,texture));
  const picture=diagram(b,'현재 방식으로 펼친 텍스처',(g,w,h)=>{
    const {x,y,s}=fit(w,h);
    g.drawImage(view.art,x,y,s,s);
  });
  function update(i){
    if(!view.item){
      const prop=makeProp(id,null);
      prop.update(i,view.ctx);
    }else view.item.update(i,view.ctx);
    view.refresh();picture.render();
    report.textContent=options[id][i];
    settings.querySelector('p').textContent=results[id][i];
  }
  const off=bind(root,(act,i)=>{if(act==='projection')update(i);else view.reset()});
  update(initial);
  return {destroy(){off();view.destroy();picture.destroy()}};
}
