#!/usr/bin/env python3
"""Read-only GLSL source audit. No shaders are executed, copied or deployed.
Usage: python3 build_inventory.py /path/to/pinned/glsl-studies
Lexical findings are evidence, not proof of runtime behavior or physical accuracy.
"""
import csv, hashlib, json, re, subprocess, sys
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[1]
SRC=Path(sys.argv[1]).resolve()
COMMIT='eedc89ba80088e3037cd4b8c739bc658a9e850db'
def git(*a): return subprocess.check_output(['git','-C',str(SRC),*a],text=True).strip()
assert git('rev-parse','HEAD')==COMMIT,'Audit only the pinned commit'
paths=git('ls-tree','-r','--name-only','HEAD').splitlines()
numbered=sorted(p for p in paths if re.match(r'[^/]+/lib/(?!00_)\d+_.+\.glsl$',p))
base=f'https://github.com/gokayfem/glsl-studies/blob/{COMMIT}/'
readme=(SRC/'README.md').read_text(); credit=(SRC/'credit.md').read_text()
titles={}
for title,p in re.findall(r'\[([^\[\]]+)\]\(([^)]+\.glsl)\)',readme):
 if not title.endswith(' render'): titles.setdefault(p,title)
def strip(s):
 return re.sub(r'/\*.*?\*/|//[^\n]*',lambda m:'\n'*m[0].count('\n'),s,flags=re.S)
def funcs(s):
 result=[]
 pat=r'\b(\w+)\s+(\w+)\s*\(([^;{}]*)\)\s*\{'
 for m in re.finditer(pat,s):
  if m[1] in ('return','else'):continue
  depth=1;j=m.end()
  while j<len(s) and depth:
   depth+=(s[j]=='{')-(s[j]=='}');j+=1
  body=s[m.end():j-1]
  result.append({'name':m[2],'return_type':m[1],'arguments':m[3].strip(),'line':s[:m.start()].count('\n')+1,'end_line':s[:j].count('\n')+1,'calls':sorted(set(re.findall(r'\b(\w+)\s*\(',body))-{'if','for','while','switch'})})
 return result
math=set('abs sign floor ceil round fract mod min max clamp step smoothstep mix length distance normalize dot cross sin cos tan asin acos atan pow exp exp2 log log2 sqrt inversesqrt reflect refract dFdx dFdy fwidth'.split())
# All associations are proposals anchored to actual tokens/calls, not filenames alone.
rules=[
 ('S01','scalar-vector',r'\b(?:vec[234]|dot|length|normalize)\b'),
 ('S02','range-interpolation',r'\b(?:clamp|mix|smoothstep|step)\s*\('),
 ('S03','trigonometry',r'\b(?:sin|cos|atan|pow|exp|log|sqrt)\s*\('),
 ('S04','coordinates',r'\b(?:gl_FragCoord|uResolution|uv|UV|p)\b'),
 ('S05','transform',r'\b(?:mat[234]|rotate\w*|rot[XYZxyz23]?)\s*\('),
 ('S06','repeat',r'\b(?:fract|mod|floor)\s*\('),
 ('S08','hash-noise',r'\b\w*(?:hash|noise)\w*\s*\('),
 ('S09','fractal-noise',r'\b\w*(?:fbm|turbulence|billow|ridged)\w*\s*\('),
 ('S10','cellular',r'\b\w*(?:voronoi|worley|cellular)\w*\s*\('),
 ('S11','mask-threshold',r'\b(?:step|smoothstep)\s*\('),
 ('S13','distance-field',r'\b(?:sd[A-Z]\w*|sdf\w*|smin|smax)\s*\('),
 ('S14','derivatives-aa',r'\b(?:fwidth|dFdx|dFdy)\s*\('),
 ('S15','color-compositing',r'\b(?:mix|pow)\s*\('),
 ('S16','time-motion',r'\buTime\b'),
 ('S17','raymarch',r'\b\w*(?:march|trace|raycast)\w*\s*\('),
 ('P02','reflection-refraction',r'\b(?:reflect|refract)\s*\('),
 ('P04','fresnel',r'\b\w*(?:fresnel|schlick)\w*\s*\('),
 ('P06','microfacet',r'\b\w*(?:ggx|beckmann|smith)\w*\s*\('),
 ('P10','surface-normals',r'\b\w*(?:normal|bump)\w*\s*\('),
 ('P12','display-transform',r'\b\w*(?:aces|tonemap|srgb)\w*\s*\('),
]
manual=json.loads((ROOT/'data/manual-reviews.json').read_text()) if (ROOT/'data/manual-reviews.json').exists() else {}
records=[]; helpers=[]
for path in [p for p in paths if p.endswith('.glsl')]:
 file=SRC/path
 if not file.exists(): raise SystemExit('Missing sparse source: '+path)
 raw=file.read_text();s=strip(raw);f=funcs(s)
 if path not in numbered:
  helpers.append({'path':path,'sha256':hashlib.sha256(raw.encode()).hexdigest(),'functions':f,'source_url':base+path});continue
 collection=path.split('/')[0];num=int(Path(path).stem.split('_')[0]);dependencies=[];adapters=[]
 if collection in ('sculpt','materials','interfaces','volumes'): dependencies=[collection+'/lib/00_common.glsl']
 if collection in ('sculpt','materials'):
  if re.search(r'\b(?:fibre|strand)\w*\s*\(',s,re.I):dependencies.append(collection+'/lib/00_fibre.glsl')
  if collection=='sculpt' and num in (13,18):dependencies.append('sculpt/lib/12_facetnoise.glsl')
  adapters=['host entry point / camera / output required; per-function arguments must be reviewed']
 if collection=='interfaces':adapters=['interfaces/examples/transport.glsl','interfaces/examples/render.glsl','interfaces/examples/receiver.vert.glsl','interfaces/examples/receiver.frag.glsl']
 if collection=='volumes':
  if num>=21:dependencies.append('volumes/examples/experiment_common.glsl')
  adapters=['volumes/examples/'+('render.glsl' if num<=10 else 'components.glsl' if num<=20 else 'experiment_render.glsl')]
 combined=s+'\n'+'\n'.join(strip((SRC/p).read_text()) for p in dependencies+adapters if (SRC/p).is_file())
 uniforms=[{'type':m[1],'name':m[2],'declaration':m[0].strip()} for m in re.finditer(r'\buniform\s+(\w+)\s+(\w+)([^;]*);',combined)]
 uniforms=list({u['name']:u for u in uniforms}.values())
 operations=[]; evidence=[]
 for cid,label,pat in rules:
  match=re.search(pat,s,re.I if label in ['hash-noise','fractal-noise','cellular','raymarch','fresnel','microfacet','surface-normals','display-transform'] else 0)
  if match:
   line=s[:match.start()].count('\n')+1;operations.append(cid);evidence.append({'concept_id':cid,'kind':'lexical-candidate','token':match[0],'source_line':line,'url':base+path+'#L'+str(line)})
 if collection=='volumes':operations+=['S18','P03','P14']
 if collection=='interfaces':operations+=['P02','P04','P14']
 if not operations:operations=['S01']
 structures=[{'name':m[1],'fields':re.findall(r'\b(\w+)\s+(\w+)(?:\[[^]]*\])?\s*;',m[2])} for m in re.finditer(r'\bstruct\s+(\w+)\s*\{(.*?)\}',s,re.S)]
 preview=next((p for p in paths if p.startswith('previews/'+collection+'/') and Path(p).stem==Path(path).stem),None)
 cid=collection+'-'+Path(path).stem.replace('_','-')
 creditMatch=re.search(r'credit\.md#(shader-[\w-]+)',raw)
 creditAnchor=creditMatch[1] if creditMatch else 'shader-'+collection+'-lib-'+Path(path).stem.replace('_','-')
 cm=re.search(r'#### Shader `'+re.escape(creditAnchor.removeprefix('shader-'))+r'`\n(.*?)(?=\n#{1,4} |\Z)',credit,re.S)
 main=any(i['name']=='main' for i in f)
 calls=sorted(set(c for fn in f for c in fn['calls']));names={fn['name'] for fn in f}
 graph={fn['name']:sorted(set(fn['calls']) & names) for fn in f}
 reachable=set();queue=['main'] if main else list(names)
 while queue:
  n=queue.pop()
  if n in reachable:continue
  reachable.add(n);queue.extend(graph.get(n,[]))
 review=manual.get(path)
 associations=sorted(set(operations + (review.get('confirmed_concepts',[]) if review else [])))
 materialRoute={'wear':'M22','textiles':'M15','fibres':'M15','fur':'M21','skin':'M21','leaves':'M21','plants':'M21','fungi_marine':'M21','terrain':'M02','ice':'M19','liquids':'M18','ceramics':'M20','construction':'M03','urban':'M04','granular':'M05','food':'M21','minerals':'M02','print':None}.get(collection)
 if materialRoute:associations.append(materialRoute)
 records.append({'id':cid,'collection':collection,'title_source':titles.get(path,Path(path).stem),'filename':Path(path).name,'source_path':path,'source_url':base+path,'commit':COMMIT,'sha256':hashlib.sha256(raw.encode()).hexdigest(),'lines':len(raw.splitlines()),'preview':{'path':preview,'url':base+preview if preview else None,'file_exists_in_git_tree':bool(preview),'visual_review':'not_performed'},'source_description': '\n'.join(l.strip('/ ') for l in raw.splitlines()[:12] if l.strip().startswith('//') and 'Credits:' not in l),'math_operations':sorted(set(calls)&math),'functions':f,'local_call_graph':graph,'locally_reachable_functions':sorted(reachable),'external_call_candidates':sorted(set(calls)-names-math-{'vec2','vec3','vec4','mat2','mat3','mat4','float','int','uint','bool'}),'dependency_files':dependencies,'host_adapters':adapters,'dependency_status':'assembly recipe from README; compiler/linker not validated','rendering': 'standalone-fragment' if main else 'scene-module' if collection in ('volumes','interfaces') else 'function-module','uniforms':uniforms,'struct_fields':structures,'constant_declarations':re.findall(r'\bconst\s+(?:float|int|bool|vec[234])\s+[^;]+;',s),'time_input_detected':bool(re.search(r'\buTime\b',combined)),'texture_inputs':sorted(set(re.findall(r'\bsampler\w+\s+(\w+)',combined))),'loops':len(re.findall(r'\b(?:for|while)\s*\(',s)),'primary_category_proposed': 'S18' if collection=='volumes' else 'P02' if collection=='interfaces' else 'S17' if 'S17' in operations else 'S09' if 'S09'in operations else 'S11' if 'S11'in operations else operations[0],'secondary_concepts_proposed':associations,'mapping_evidence':evidence,'mapping_status':'focused source review; full review pending' if review else 'lexical candidates; semantic review pending','level_proposed':4 if collection in ('volumes','interfaces') else 3 if 'S17'in operations or not main else 2,'level_status':'proposal, not classroom validated','prerequisites_proposed':['S01','S02','S04'],'intermediate_outputs':{'status':'design pending; not exposed automatically','candidate_functions': [x['name'] for x in f if re.search('mask|noise|fbm|normal|density|fresnel|height',x['name'],re.I)]},'application_proposed':{'study':titles.get(path,Path(path).stem),'material_module':materialRoute,'status':'curriculum proposal'},'tool_implementation':{'unity':'adapter-design-pending','unreal':'adapter-design-pending','substance':'bake-or-function-graph-design-pending; full renderer equivalence not assumed'},'planned_experiment_id':'applied-'+cid,'license':{'repository':'MIT','copyright':'2026 Gökay Aydoğan','notice_url':base+'LICENSE','third_party_url':base+'THIRD_PARTY_NOTICES.md','per_file_credit_url':base+'credit.md#'+creditAnchor,'credit_section_found':bool(cm),'attribution_excerpt':cm[1].strip() if cm else None,'status':'repository notices checked; original third-party chains not independently cleared'},'status':{'inventory':'complete','static_scan':'complete','manual_review':'focused-review' if review else 'pending','runtime':'not_tested','education_content':'not_implemented','tool_validation':'not_tested'},'manual_review':review})
ROOT.joinpath('data').mkdir(exist_ok=True)
def dump(name,data): (ROOT/'data'/name).write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
dump('shader-studies.json',records);dump('source-helpers.json',helpers)
with (ROOT/'data/shader-studies.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['id','collection','title','source_url','lines','rendering','uniforms','concepts_proposed','level_proposed','manual_review','runtime','preview_url'])
 for r in records:w.writerow([r['id'],r['collection'],r['title_source'],r['source_url'],r['lines'],r['rendering'],';'.join(x['name'] for x in r['uniforms']),';'.join(r['secondary_concepts_proposed']),r['level_proposed'],r['status']['manual_review'],r['status']['runtime'],r['preview']['url']])
with (ROOT/'data/study-concept-map.csv').open('w',newline='') as f:
 w=csv.writer(f,lineterminator='\n');w.writerow(['study_id','concept_id','status','evidence_url','note'])
 for r in records:
  for c in r['secondary_concepts_proposed']:
   ev=next((x for x in r['mapping_evidence'] if x['concept_id']==c),None)
   w.writerow([r['id'],c,'candidate',ev['url'] if ev else r['source_url'],ev['token'] if ev else 'collection architecture or application route; not an algorithm assertion'])
dump('experiments.json',[{'id':r['planned_experiment_id'],'type':'applied-study','study_id':r['id'],'concept_ids':r['secondary_concepts_proposed'],'renderer_adapter':r['rendering'],'status':'planned','acceptance':['compile and render reference','document intermediate values','implement parameter control','verify explanation','verify tool mappings']} for r in records])
summary={'date':'2026-12-01','commit':COMMIT,'source_repository':'https://github.com/gokayfem/glsl-studies','readme_claim':int(re.search(r'(\d+) procedural',readme)[1]),'numbered_studies':len(records),'all_tracked_glsl':len(helpers)+len(records),'helpers_examples_checks':len(helpers),'total_study_lines':sum(r['lines'] for r in records),'collections':dict(sorted(Counter(r['collection'] for r in records).items())),'rendering':dict(Counter(r['rendering'] for r in records)),'preview_paths_found':sum(bool(r['preview']['path']) for r in records),'static_scanned':len(records),'focused_source_reviews':sum(bool(r['manual_review']) for r in records),'full_semantic_reviews':0,'runtime_verified':0,'implemented_experiments':0,'mapped_candidates':len(records),'limitations':['Regex/function brace scan is not a GLSL parser, preprocessor, linker, or correctness proof.','Reachability is local by function name; overloads and conditional compilation require review.','Source/header claims and collection routes are not proven algorithms.','No original shaders, previews or runtime app code copied into this project.']}
dump('coverage.json',summary)
report=['# 전체 셰이더 인덱스','',f'기준: `{COMMIT}` · {len(records)}개. 모든 연결은 설계안이며 실행·교육 검증 완료를 뜻하지 않습니다.','', '| ID | 원본 사례 | 방식 | 개념 연결안 | 소스 검토 |','|---|---|---|---|---|']
for r in records:report.append(f"| {r['id']} | [{r['title_source']}]({r['source_url']}) | {r['rendering']} | {', '.join(r['secondary_concepts_proposed'])} | {r['status']['manual_review']} |")
(ROOT/'STUDY-INDEX.md').write_text('\n'.join(report)+'\n')
print(json.dumps(summary,ensure_ascii=False,indent=2))

# Execution evidence is maintained separately from lexical candidates.
# After regeneration, run apply_execution_evidence.py to restore verified statuses.
