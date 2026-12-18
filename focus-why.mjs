import {SUBJECTS,WINDOW_PAIR,isSharp,sharpZone,formatLength,formatFocusRange} from './focus-optics.mjs?v=cafde8e8ff0d';

function describe(sharp,windowSharp){
 const names=sharp.map(subject=>subject.name).join(', ');
 const particle=sharp.at(-1)?.particle;
 if(windowSharp){
  if(sharp.length)return '모카와 튤립, '+names+particle+' 함께 선명하게 보입니다. ';
  return '창가의 모카와 튤립이 함께 선명하고, 앞쪽 세 물체는 흐리게 보입니다. ';
 }
 if(sharp.length===SUBJECTS.length)return '앞쪽 세 물체가 모두 선명하게 보입니다. ';
 if(sharp.length)return names+particle+' 선명하고, 나머지는 흐리게 보입니다. ';
 return '어느 물체에도 초점이 맞지 않습니다. ';
}

export function explain(s,N){
 const sharp=SUBJECTS.filter(subject=>isSharp(subject.distance,s,N));
 const zone=sharpZone(s,N);
 const windowSharp=isSharp(WINDOW_PAIR.distance,s,N);
 return [
  {text:describe(sharp,windowSharp)},
  {text:'선명하게 보이는 거리는 '},
  {text:formatFocusRange(zone),strong:true},
  {text:Number.isFinite(zone.depth)?`입니다. 이 범위의 깊이는 ${formatLength(zone.depth)}입니다.`:'입니다.'},
  ...(N>2&&!windowSharp&&sharp.length<SUBJECTS.length&&s<3?[{text:' 조리개를 조이면 선명한 범위가 넓어지지만, 가까이 찍을 때는 여전히 좁습니다.'}]:[])
 ];
}
