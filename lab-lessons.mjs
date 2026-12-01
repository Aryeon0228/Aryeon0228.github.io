export const lessons={
 noise:{question:'경계값을 올리면 흰 영역은 늘어날까요, 줄어들까요?',action:'무늬 번호는 그대로 두고 경계값만 0.3 → 0.7로 바꿔 보세요.',answer:'더 밝은 값만 선택하므로 흰 영역이 줄어듭니다. 경계값은 선택 비율 자체가 아닙니다. 무늬의 값 분포에 따라 같은 경계값에서도 비율이 달라집니다.',next:'무늬 번호를 바꿔도 같은 경향인지 확인해 보세요.'},
 reflection:{question:'거칠기를 높이면 비금속의 F₀도 커질까요?',action:'자세히에서 굴절률을 1.5로 두고 거칠기만 0.1 → 0.8로 바꿔 보세요.',answer:'F₀는 4%로 같습니다. 거칠기는 미세 표면 방향의 분포를 바꿔 하이라이트를 넓게 퍼뜨립니다. 하이라이트가 밝아 보이는 정도와 정면 경계면 반사율은 같은 값이 아닙니다.',next:'이제 거칠기를 고정하고 굴절률을 바꾸면 무엇이 달라지는지 살펴보세요.'},
 patina:{question:'녹청 부분을 초록색으로 칠하기만 하면 충분할까요?',action:'재질 화면에서 두 예를 비교한 뒤 금속성 채널을 열어 보세요.',answer:'오른쪽은 녹청이 덮인 곳의 금속성을 낮춥니다. 왼쪽처럼 색만 바꾸고 금속성을 1로 두면 녹청도 금속처럼 반사합니다. 녹청 마스크와 금속성 맵이 서로 반대인지 확인해 보세요.',next:'녹청 거칠기만 바꿔 보세요. 마스크 위치는 그대로이고 빛이 퍼지는 정도만 달라져야 합니다.'}
};
export function mountLesson(container,key){
 const entry=lessons[key];container.replaceChildren();
 const question=document.createElement('h2');question.textContent=entry.question;
 const action=document.createElement('p');action.textContent=entry.action;
 const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent='실험한 뒤 설명 보기';
 const answer=document.createElement('p');answer.textContent=entry.answer;
 const next=document.createElement('p');next.textContent=entry.next;
 details.append(summary,answer,next);container.append(question,action,details);
}
