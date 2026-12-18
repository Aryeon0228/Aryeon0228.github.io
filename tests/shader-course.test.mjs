import test from 'node:test';
import assert from 'node:assert/strict';
import {catalog,checkedGraph,compileGraph,makeGraph} from '../shader-graph.mjs';
import {lessons,groups,studioPresets,stageLabels} from '../shader-lessons.mjs';
import {questions,repairs,solved} from '../shader-review.mjs';
import {validateBody} from '../shader-screen.mjs';

test('each lesson, repair and example compiles only its reachable nodes in dependency order',()=>{
  const views=[...lessons.flatMap(l=>l.views||[]),...studioPresets,...repairs];
  assert.ok(views.length>=50);
  for(const {graph,controls=[]} of views){
    const {steps,params,code}=compileGraph(graph);
    const visited=new Set();
    for(const step of steps){
      const n=graph.nodes.find(n=>n.id===step.id);
      for(const input of n.inputs)if(input!==null)assert.ok(visited.has(input));
      visited.add(n.id);
    }
    assert.equal(steps.at(-1).op,'out');
    assert.equal(steps.length,visited.size);
    assert.ok(params.every(Number.isFinite));
    assert.doesNotMatch(code,/undefined|NaN|uParam/);
    validateBody(code);
    for(const [id] of controls) if(!id.startsWith('@'))assert.ok(visited.has(id),id);
  }
});

test('each catalog entry supports its empty inputs and consistent arity',()=>{
  for(const [op,spec] of Object.entries(catalog)){
    if(op==='out')continue;
    const graph=makeGraph(['node',op],['final','out','node']);
    assert.equal(graph.nodes[0].inputs.length,spec.ports.length);
    const {code}=compileGraph(graph);
    assert.doesNotMatch(code,/undefined|NaN/);
    validateBody(code);
  }
});
test('moving or editing one scalar reuses the same GPU program and updates the readable GLSL',()=>{
  const g=makeGraph(['factor','value',.25],['shift','inv','factor'],['o','out','shift']);
  const first=compileGraph(g);
  g.nodes[0].value=.75;g.nodes[1].x=317;
  const next=compileGraph(g);
  assert.equal(next.shader,first.shader);
  assert.notEqual(next.code,first.code);
  assert.deepEqual(next.params,[.75,.75,.75]);
});
test('a reused source compiles once, and unconnected nodes do not affect the preview',()=>{
  const g=makeGraph(['shared','value',1],['off','planet'],['x','add','shared','shared'],['o','out','x']);
  assert.deepEqual(compileGraph(g).steps.map(n=>n.id),['shared','x','o']);
  assert.equal(compileGraph(g).usesPlanet,false);
});
test('invalid files cannot introduce cycles, ambiguous outputs or unrecognized operations',()=>{
  for(const g of [
    makeGraph(['v','inv','v'],['o','out','v']),
    makeGraph(['a','inv','b'],['b','inv','a'],['o','out']),
    makeGraph(['a','inv','unknown'],['o','out']),
    makeGraph(['a','inv','o'],['o','out']),
    makeGraph(['x','uv'],['x','out']),
    makeGraph(['a','out'],['b','out']),makeGraph(['u','uv']),
    {nodes:[{id:'v',op:'toString'},{id:'o',op:'out'}]},
    {nodes:[{id:'v',op:['uv']},{id:'o',op:'out'}]},
    {nodes:Array(33).fill({id:'v',op:'uv'})}
  ])assert.throws(()=>checkedGraph(g));
  const {nodes}=checkedGraph(makeGraph(['v','value',Infinity],['o','out','v']));
  assert.equal(nodes[0].value,.5);
});
test('fragment editor accepts ordinary expressions and branches but disallows unbounded programs',()=>{
  validateBody('if(uv.x < 0.5){return vec3(0.0);} return vec3(uv, 1.0);');
  for(const text of ['','while(true){} return vec3(0);','#define X 2\nreturn vec3(X);','}void main(){return vec3(0);','// return vec3(0);'])assert.throws(()=>validateBody(text));
});
test('repair checks follow actual wires, not just the presence of the required operators',()=>{
  const fixed=repairs.map(r=>structuredClone(r.graph));
  fixed[0].nodes.find(n=>n.id==='world').inputs[0]='night';
  fixed[1].nodes.find(n=>n.id==='speed').value=.2;
  fixed[2].nodes.find(n=>n.id==='blend').inputs[2]='soft';
  repairs.forEach((task,index)=>{
    assert.equal(solved(task.graph,task),false);
    assert.equal(solved(fixed[index],task),true);
    fixed[index].nodes.at(-1).inputs[0]=null;
    assert.equal(solved(fixed[index],task),false);
  });
});
test('curriculum, material stages and quiz reference actual pages including the prior mask link',()=>{
  const ids=lessons.map(l=>l.id);
  assert.equal(new Set(ids).size,lessons.length);
  assert.ok(lessons.find(l=>l.id==='mask').legacy);
  assert.equal(stageLabels.length,6);
  assert.equal(questions.length,10);
  assert.ok(lessons.every(l=>l.step==null||l.step<=stageLabels.length));
  for(const [,id] of groups)assert.ok(ids.includes(id));
  for(const [id,title,options,index,reason] of questions){
    assert.ok(ids.includes(id)&&title&&reason&&options[index]);
    assert.equal(new Set(options).size,options.length);
  }
});
