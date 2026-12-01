"""Overlay measured execution evidence without promoting studies to complete lessons."""
from pathlib import Path
import json,csv
root=Path(__file__).resolve().parents[1]
report=json.loads((root/'validation/original-webgl-check.json').read_text())
studies=json.loads((root/'data/shader-studies.json').read_text());byid={s['id']:s for s in studies};checks={}
for row in report['results']:
 s=byid[row['id']];assert s['sha256']==row['sha256'];assert s['commit']==report['sourceCommit']
 check={'source_sha256':row['sha256'],'assembly_paths':row.get('assembly_paths',[s['source_path']]),'assembly_sha256':row.get('assembly_sha256',row['sha256']),'compile_link':'passed' if row['passed'] else 'failed','scope':'compile/link only; not semantic or educational completion'}
 checks[s['id']]=check;s['status']['runtime']='compile-link-only' if row['passed'] else 'compile-failed'
 s['dependency_status']='assembly compile/link tested; rendering/semantic review still pending'
copper=byid['wear-05-copper-verdigris-runoff'];smoke=report.get('copperSmoke',{})
if smoke.get('passed'):
 copper['status']['runtime']='single-frame-smoke';copper['status']['education_content']='reference-view'
 copper['preview']['visual_review']='drain/runoff layout compared at differing aspect ratios; no pixel equivalence claim'
 checks[copper['id']]['smoke_render']=smoke
 checks[copper['id']]['reference_url']='/pbr-study.html#patina'
function_path=root/'validation/function-webgl-check.json'
function_results=[]
if function_path.exists():
 functions=json.loads(function_path.read_text())
 adapters={a['id']:a for a in json.loads((root/'data/function-adapters.json').read_text())}
 visuals={r['id']:r for r in json.loads((root/'validation/function-visual-review.json').read_text())['observations']}
 function_results=functions['results']
 for row in function_results:
  s=byid[row['id']];adapter=adapters[s['id']];visual=visuals[s['id']]
  assert s['sha256']==row['sha256']==adapter['sha256']
  assert s['commit']==functions['sourceCommit']
  assert row['assembly_sha256']==adapter['assembly_sha256']==visual['assembly_sha256']
  checks[s['id']]={'source_sha256':row['sha256'],'assembly_paths':row['assembly_paths'],'assembly_sha256':row['assembly_sha256'],'compile_link':'passed' if row['compiled'] else 'failed','render_smoke':row,'visual_observation':visual['observation'],'scope':functions['scope']}
  s['status']['runtime']='two-frame-smoke' if row['passed'] else 'compile-link-only' if row['compiled'] else 'compile-failed'
  s['status']['education_content']='diagnostic-notes'
  s['dependency_status']='explicit caller assembled and rendered; full semantic/lesson verification pending'
  s['preview']['visual_review']='diagnostic output pair observed; not upstream preview equivalence'
(root/'data/shader-studies.json').write_text(json.dumps(studies,ensure_ascii=False,indent=2)+'\n')
(root/'data/source-checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2)+'\n')
coverage=json.loads((root/'data/coverage.json').read_text());coverage.update(compile_link_tested=len(checks),compile_link_passed=sum(x['compile_link']=='passed' for x in checks.values()),single_frame_smoke_passed=int(bool(smoke.get('passed'))),reference_views=int(bool(smoke.get('passed'))),function_hosts_connected=len(function_results),function_hosts_smoke_passed=sum(r['passed'] for r in function_results),function_output_pairs_observed=len(function_results))
coverage['limitations']=[line for line in coverage['limitations'] if not line.startswith('No original shaders')]+['Function hosts are local diagnostic fields (39) or upstream scenes (8), not completed educational ports.']
coverage['limitations']=list(dict.fromkeys(coverage['limitations']))
(root/'data/coverage.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2)+'\n')
p=root/'data/shader-studies.csv'
with p.open() as f:rows=list(csv.DictReader(f));fields=list(rows[0])
for row in rows:row['runtime']=byid[row['id']]['status']['runtime']
with p.open('w',newline='') as f:w=csv.DictWriter(f,fieldnames=fields,lineterminator='\n');w.writeheader();w.writerows(rows)
print(json.dumps({k:coverage[k] for k in ['compile_link_tested','compile_link_passed','single_frame_smoke_passed','implemented_experiments']},indent=2))
