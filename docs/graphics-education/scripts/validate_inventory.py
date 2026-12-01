#!/usr/bin/env python3
"""Validate audit data links and status, not shader correctness."""
from pathlib import Path
import csv,json,re
root=Path(__file__).resolve().parents[1]
def read(name):return json.loads((root/'data'/name).read_text())
studies=read('shader-studies.json'); concepts=read('concepts.json'); experiments=read('experiments.json'); coverage=read('coverage.json')
sids={s['id'] for s in studies}; cids={c['id'] for c in concepts}; eids={e['id'] for e in experiments}
assert len(studies)==len(sids)==454
assert len(concepts)==len(cids)==57
assert len(experiments)==len(eids)==454
assert len(read('source-helpers.json'))==25
assert sum(coverage['collections'].values())==454
assert sum(coverage['rendering'].values())==454
assert coverage['preview_paths_found']==454
assert coverage['focused_source_reviews']==3
for s in studies:
 assert s['commit']==coverage['commit']
 assert len(s['sha256'])==64
 assert s['preview']['file_exists_in_git_tree']
 assert s['planned_experiment_id'] in eids
 assert s['primary_category_proposed'] in cids
 assert set(s['secondary_concepts_proposed'])<=cids
 assert set(s['prerequisites_proposed'])<=cids
 assert s['status']['runtime'] in ('not_tested','compile-link-only','compile-failed','single-frame-smoke','two-frame-smoke')
 assert s['status']['education_content'] in ('not_implemented','reference-view','diagnostic-notes')
 assert s['license']['credit_section_found'],s['source_path']
for e in experiments:
 assert e['study_id'] in sids and set(e['concept_ids'])<=cids and e['status']=='planned'
for c in concepts:
 assert set(c['prerequisites_proposed'])<=cids
 assert c['id'] not in c['prerequisites_proposed']
# Verify prerequisite graph; this is a proposal, not tested learning progression.
graph={c['id']:c['prerequisites_proposed'] for c in concepts}
def visit(n,active,done):
 assert n not in active, 'Prerequisite cycle: '+n
 if n in done:return
 active.add(n)
 for d in graph[n]:visit(d,active,done)
 active.remove(n);done.add(n)
done=set()
for cid in cids:visit(cid,set(),done)
with (root/'data/study-concept-map.csv').open() as f:
 mappings=list(csv.DictReader(f))
assert {r['study_id'] for r in mappings}==sids
assert all(r['concept_id'] in cids and r['status']=='candidate' for r in mappings)
# Check relative document links without interpreting external URLs.
for doc in root.glob('*.md'):
 for target in re.findall(r'\]\(([^)]+)\)',doc.read_text()):
  if '://' in target or target.startswith('#'):continue
  assert (doc.parent/target.split('#')[0]).exists(),(doc.name,target)
checks=read('source-checks.json') if (root/'data/source-checks.json').exists() else {}
assert len(checks)==coverage.get('compile_link_tested',0)
assert all(next(s for s in studies if s['id']==sid)['sha256']==row['source_sha256'] for sid,row in checks.items())
if coverage.get('function_hosts_connected'):
 adapters=read('function-adapters.json')
 assert len(adapters)==coverage['function_hosts_connected']==47
 assert {a['id'] for a in adapters}=={s['id'] for s in studies if s['rendering']=='function-module'}
 assert all(a['assembly_sha256']==checks[a['id']]['assembly_sha256'] for a in adapters)
 assert coverage['function_hosts_smoke_passed']==sum(checks[a['id']]['render_smoke']['passed'] for a in adapters)
print(json.dumps({'validation':'passed','studies':len(studies),'concept_proposals':len(concepts),'planned_experiments':len(experiments),'mapping_rows':len(mappings),'focused_reviews':3,'compile_link_passed':coverage.get('compile_link_passed',0),'single_frame_smoke_passed':coverage.get('single_frame_smoke_passed',0),'implemented':coverage['implemented_experiments'],'scope':'data integrity only'},ensure_ascii=False,indent=2))
