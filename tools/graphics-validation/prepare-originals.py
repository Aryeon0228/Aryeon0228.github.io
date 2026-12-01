"""Copy pinned source into ignored local validation inputs. No educational-completion claim."""
from pathlib import Path
import json,hashlib,sys
repo=Path(__file__).resolve().parents[2];source=Path(sys.argv[1]);out=Path(__file__).parent/'generated';out.mkdir(exist_ok=True)
items=json.loads((repo/'docs/graphics-education/data/shader-studies.json').read_text());manifest=[]
for item in items:
 if item['rendering']=='function-module':continue
 content=(source/item['source_path']).read_bytes()
 if hashlib.sha256(content).hexdigest()!=item['sha256']:raise ValueError('Source changed: '+item['source_path'])
 parts=[item['source_path']]
 if item['rendering']=='scene-module':
  parts=item['dependency_files']+[item['source_path']]+[p for p in item['host_adapters'] if 'receiver.' not in p]
  content=b'#version 300 es\nprecision highp float;\nprecision highp int;\n'+b'\n'.join((source/p).read_bytes() for p in parts)
 name=item['id']+'.glsl';(out/name).write_bytes(content);manifest.append({'id':item['id'],'file':name,'sha256':item['sha256'],'assembly_sha256':hashlib.sha256(content).hexdigest(),'assembly_paths':parts,'uniforms':item['uniforms']})
(out/'manifest.json').write_text(json.dumps(manifest));print('Prepared',len(manifest),'fragments including assembled scene hosts; function modules remain excluded.')
