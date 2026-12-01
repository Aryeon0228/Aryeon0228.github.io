"""Build auditable hosts for all 47 library studies from a pinned local checkout."""
from pathlib import Path
import json,hashlib,sys,runpy,re
repo=Path(__file__).resolve().parents[2];root=Path(sys.argv[1]);out=Path(__file__).parent/'generated';out.mkdir(exist_ok=True)
items=json.loads((repo/'docs/graphics-education/data/shader-studies.json').read_text())
cases=runpy.run_path(str(Path(__file__).with_name('function-cases.py')))['CASES']
header='#version 300 es\nprecision highp float;\nprecision highp int;\n'
records=[]
tool_notes={
21:('모서리 다듬기','두 면의 거리와 법선 각도로 모따기 또는 둥근 마감을 만듭니다.','시선을 낮추고 평평한 모따기와 둥근 필렛의 반사를 비교하세요.'),
22:('국소 평면 깎기','유한한 도구 범위 안에서만 표면을 평면으로 깎습니다.','깎인 면과 도구가 닿지 않은 면의 연결을 살펴보세요.'),
23:('단면을 가진 음각','경로에서의 거리와 도구 단면으로 홈을 팝니다.','V자·둥근 바닥·평평한 바닥의 홈을 비교하세요.'),
24:('윤곽으로 찍기','닫힌 윤곽의 부호로 양각과 음각을 만듭니다.','글자 안쪽의 구멍이 막히지 않았는지 확인하세요.'),
25:('단차가 있는 포켓','윤곽 안쪽에 얕은 받침과 깊은 바닥을 따로 만듭니다.','낮은 시점에서 받침과 바닥의 깊이를 구분하세요.'),
26:('맞춤 상감','하나의 윤곽으로 바탕의 홈과 삽입물을 만들고 틈을 지정합니다.','바탕과 삽입물의 경계·높이·간격을 살펴보세요.'),
27:('집어 올린 주름','가로 좌표를 되매핑하고 능선 높이를 더합니다.','아래쪽 결이 주름 안으로 함께 휘는지 살펴보세요.'),
28:('방향을 가진 파내기','구간의 진입과 이탈 깊이를 조절하며 둥근 도구로 깎습니다.','스트로크 시작과 끝에서 깊이가 어떻게 바뀌는지 보세요.')}
for item in items:
 if item['rendering']!='function-module':continue
 raw=(root/item['source_path']).read_bytes();assert hashlib.sha256(raw).hexdigest()==item['sha256']
 group=item['source_path'].split('/')[0];stem=Path(item['source_path']).stem;num=int(stem[:2]);key=group+'/'+stem
 if group=='sculpt' and num>=21:
  parts=['sculpt/lib/00_common.glsl','sculpt/lib/16_damgroove.glsl']+[str(p.relative_to(root)) for p in sorted((root/'sculpt/lib').glob('*.glsl')) if p.name[:2].isdigit() and 21<=int(p.name[:2])<=28]+['sculpt/examples/tool_studies.glsl']
  title,note,question=tool_notes[num];entry=f'#define TOOL_STUDY {num}\n';kind='upstream-scene';scale=1
  content=header+entry+'\n'.join((root/p).read_text() for p in parts)
 else:
  title,call,primary,second,mode,scale,note,question=cases[key];parts=item['dependency_files']+[item['source_path']]
  rawexpr='dot(primary,vec3(.2126,.7152,.0722))' if mode=='color' else 'primary'
  display={'height':'vec3(.5+atan(primary*8.)/3.14159265)','mask':'vec3(clamp(primary,0.,1.))','distance':'mix(vec3(.18,.38,.65),vec3(.88,.65,.28),step(0.,-primary))*(.45+.55*exp(-abs(primary)*4.)) + vec3(.65)*exp(-abs(primary)*100.)','color':'pow(clamp(primary,0.,1.),vec3(1./2.2))'}[mode]
  entry=f'''uniform vec2 uResolution;uniform float uScale;uniform float uSlice;uniform int uOutput;out vec4 fragColor;
void main(){{vec2 q=(gl_FragCoord.xy/uResolution-.5)*2.*uScale;
{call}
{'vec3' if mode=='color' else 'float'} primary={primary};float secondary={second};
float rawValue={rawexpr};bool invalid=isnan(rawValue)||isinf(rawValue)||isnan(secondary)||isinf(secondary);
vec3 col=uOutput==1?vec3(clamp(secondary,0.,1.)):{display};
fragColor=invalid?vec4(1,0,1,1):vec4(clamp(col,0.,1.),1.);
}}'''
  content=header+'\n'.join((root/p).read_text() for p in parts)+'\n'+entry
  kind='diagnostic-'+mode
 filename=item['id']+'-host.glsl';(out/filename).write_text(content)
 records.append({'id':item['id'],'title':title,'file':filename,'source_path':item['source_path'],'source_url':item['source_url'] if 'source_url' in item else f"https://github.com/gokayfem/glsl-studies/blob/eedc89ba80088e3037cd4b8c739bc658a9e850db/{item['source_path']}",'sha256':item['sha256'],'assembly_sha256':hashlib.sha256(content.encode()).hexdigest(),'assembly_paths':parts,'kind':kind,'scale':scale,'note':note,'question':question,'entry':entry,'primary':primary if kind!='upstream-scene' else '원본 예제의 RGB 조명 결과','secondary':second if kind!='upstream-scene' else '원본 예제의 낮은 시점','license':item['license']})
assert len(records)==47
(out/'functions.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
(repo/'docs/graphics-education/data/function-adapters.json').write_text(json.dumps(records,ensure_ascii=False,indent=2))
lines=['# 함수 모듈 47개 연결 기록','','기준 커밋: `eedc89ba80088e3037cd4b8c739bc658a9e850db`.','', '39개는 호출 계약을 확인하는 진단 출력이며 원본 프리뷰를 재현한 최종 재질이 아니다. 8개는 원본에 포함된 예제 렌더러를 연결했다. 완전한 의미 검토·엔진 이식 완료와 구분한다.','']
for r in records:
 lines += ['## '+r['title']+' · '+r['id'],'',r['note'],'',r['question'],'',f"- 출력: `{r['primary']}` / `{r['secondary']}`",f"- 화면: `{r['kind']}`",f"- [원본 소스]({r['source_url']})",'']
(repo/'docs/graphics-education/FUNCTION-STUDIES.md').write_text('\n'.join(lines))
print('Prepared',len(records),'explicit function hosts, individual notes and output contracts.')
