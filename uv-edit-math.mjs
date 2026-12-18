import {defaultUV, panels} from './uv-panels.mjs?v=30f2fa6c5c02';

// Each index addresses both a corner and the outgoing edge on that panel.
// Positions alone never weld UVs. A cut can leave two corners at the same point.
const vertices = panels.flatMap(p => p.ids);
export const panelOf = i => Math.floor(i / 4);
const cornersOf = f => [0,1,2,3].map(j => f * 4 + j);
export const next = i => i % 4 === 3 ? i - 3 : i + 1;
export const mates = vertices.map((v,i) =>
  vertices.findIndex((w,j) => w === vertices[next(i)] && vertices[next(j)] === v));
const seam = i => Math.min(i, mates[i]);
export const joined = (state,i) => state.links.includes(seam(i));
export const initialLayout = () => ({uv:defaultUV(),links:[]});
const add = ([x,y],[a,b]) => [x+a,y+b];
const sub = ([x,y],[a,b]) => [x-a,y-b];
const mul = ([x,y],k) => [x*k,y*k];
const cross = ([x,y],[a,b]) => x*b-y*a;
const dot = ([x,y],[a,b]) => x*a+y*b;
const mean = pts => mul(pts.reduce(add,[0,0]), 1/pts.length);
const turn = ([x,y]) => [-y,x];
const area2 = (a,b,c) => cross(sub(b,a),sub(c,a));
const tris = ([a,b,c,d]) => [[a,b,c],[a,c,d]];
const surface = f => panels[f].w * panels[f].h;
const area = quad => tris(quad).reduce((sum,t) => sum + area2(...t)/2, 0);

export function island(state, face) {
  const group = new Set([face]);
  for (const f of group) for (const i of cornersOf(f)) {
    if (joined(state,i)) group.add(panelOf(mates[i]));
  }
  return [...group];
}

export function islands(state) {
  const groups = [];
  panels.forEach((_, f) => {
    if (!groups.some(g => g.includes(f))) groups.push(island(state, f));
  });
  return groups;
}

// One corner may be shared by three adjacent quads. Keep all its copies in sync.
function connected(state, ids) {
  const found = new Set(ids);
  for (const i of found) {
    const prev = next(next(next(i)));
    if (joined(state, i)) found.add(next(mates[i]));
    if (joined(state, prev)) found.add(mates[prev]);
  }
  return [...found];
}

export function selection(state, mode, id) {
  const face = panelOf(id);
  switch (mode) {
    case 'vertex': return connected(state,[id]);
    case 'edge': return connected(state,[id,next(id)]);
    case 'face': return connected(state,cornersOf(face));
    default: return island(state,face).flatMap(cornersOf);
  }
}

// A forest of stitched panels unfolds unambiguously. Reject folded, degenerate
// and malformed saved data so inverse transforms and area ratios stay defined.
export function validLayout(state) {
  const {uv,links} = state ?? {};
  if (!Array.isArray(uv) || uv.length !== panels.length || !Array.isArray(links) || links.length >= panels.length) return false;
  if (!uv.every(q => Array.isArray(q) && q.length === 4 &&
    q.every(p => Array.isArray(p) && p.length === 2 && p.every(n => Number.isFinite(n) && Math.abs(n) <= 32)) &&
    q.every((p,j) => area2(p,q[(j+1)%4],q[(j+2)%4]) > 1e-8))) return false;
  const points = uv.flat(), checked = {links:[]};
  for (const i of links) {
    if (!Number.isInteger(i) || seam(i) !== i || island(checked,panelOf(i)).includes(panelOf(mates[i]))) return false;
    for (const [a,b] of [[i,next(mates[i])],[next(i),mates[i]]]) {
      if (points[a][0] !== points[b][0] || points[a][1] !== points[b][1]) return false;
    }
    checked.links.push(i);
  }
  return true;
}

function mapPoints(state, ids, fn) {
  const selected = new Set(ids);
  return {...state,uv:state.uv.map((q,f) => q.map((p,j) => selected.has(f*4+j) ? fn(p,f*4+j) : p))};
}

export function transform(state, ids, {dx=0,dy=0,angle=0,scale=1,pivot}={}) {
  const points = state.uv.flat();
  const center = pivot ?? mean(ids.map(i => points[i]));
  const cos = Math.cos(angle)*scale, sin = Math.sin(angle)*scale;
  return mapPoints(state,ids,p => {
    const [x,y] = sub(p,center);
    return [center[0]+dx+x*cos-y*sin,center[1]+dy+x*sin+y*cos];
  });
}

export function snap(state,ids,size) {
  return mapPoints(state,ids,p => p.map(n => Math.round(n*size)/size));
}

export function cut(state,i) {
  if (!joined(state,i)) throw new RangeError('이미 떨어진 변이에요. 붙인 변을 골라 주세요.');
  return {...state,links:state.links.filter(n => n !== seam(i))};
}

export function stitch(state,i) {
  const other = mates[i], moving = island(state,panelOf(other));
  if (joined(state,i)) throw new RangeError('이미 붙어 있는 변이에요.');
  if (moving.includes(panelOf(i))) throw new RangeError('같은 조각 안에서는 붙일 수 없어요. 먼저 다른 변을 잘라 주세요.');
  const pts = state.uv.flat(), a = pts[i], b = pts[next(i)], c = pts[next(other)], d = pts[other];
  // Similarity takes the opposite edge c→d to a→b. Reversing the winding
  // keeps the second island on the other side of the selected edge.
  const from = sub(d,c), to = sub(b,a), length2 = dot(from,from);
  const x = dot(from,to)/length2, y = cross(from,to)/length2;
  const moved = mapPoints(state,moving.flatMap(cornersOf),p => {
    if (p[0] === c[0] && p[1] === c[1]) return a;
    if (p[0] === d[0] && p[1] === d[1]) return b;
    const delta = sub(p,c);
    return add(a,add(mul(delta,x),mul(turn(delta),y)));
  });
  return {...moved,links:[...state.links,seam(i)]};
}

// Rotate the entire island to avoid shearing the two adjacent quads.
export function align(state, i, vertical) {
  const pts = state.uv.flat(), delta = sub(pts[next(i)],pts[i]);
  const a = (vertical ? Math.PI/2 : 0) - Math.atan2(delta[1],delta[0]);
  return transform(state,selection(state,'island',i),{angle:a-Math.round(a/Math.PI)*Math.PI});
}

// Least-squares rigid fit of a rectangular panel to its four UV points.
// The target keeps the panel's center and area, and restores its physical aspect.
function reference(quad,f) {
  const {w,h} = panels[f], k = Math.sqrt(area(quad)/surface(f));
  const source = [[-w,-h],[w,-h],[w,h],[-w,h]].map(p => mul(p,k*.5));
  const center = mean(quad);
  const x = source.reduce((v,p,j) => v+dot(p,sub(quad[j],center)),0);
  const y = source.reduce((v,p,j) => v+cross(p,sub(quad[j],center)),0);
  const angle = Math.atan2(y,x);
  return source.map(p => add(center,add(mul(p,Math.cos(angle)),mul(turn(p),Math.sin(angle)))));
}

export function straighten(state,f) {
  const rect = reference(state.uv[f],f);
  const byVertex = new Map(panels[f].ids.map((v,j) => [v,rect[j]]));
  return mapPoints(state,selection(state,'face',f*4),(_,i) => byVertex.get(vertices[i]));
}

// Local/global relaxation for this six-panel teaching mesh. Each panel prefers
// its true aspect at one common density. Average proposals at welded corners.
export function relax(state,f) {
  const group = island(state,f), ids = group.flatMap(cornersOf);
  const ratio = group.reduce((s,j) => s+area(state.uv[j]),0) / group.reduce((s,j) => s+surface(j),0);
  let result = state;
  for (let step = 0; step < 6; step++) {
    const targets = [];
    for (const j of group) {
      const quad = result.uv[j], center = mean(quad), k = Math.sqrt(ratio*surface(j)/area(quad));
      reference(quad,j).forEach((p,i) => { targets[j*4+i] = add(center,mul(sub(p,center),k)); });
    }
    const proposals = [];
    for (const id of ids) {
      if (proposals[id]) continue;
      const shared = connected(state,[id]);
      const goal = mean(shared.map(i => targets[i]));
      shared.forEach(i => { proposals[i] = goal; });
    }
    const proposed = mapPoints(result,ids,(p,i) => mul(add(p,proposals[i]),.5));
    if (!validLayout(proposed)) break;
    result = proposed;
  }
  return result;
}

export function equalize(state) {
  const ratio = state.uv.reduce((s,q) => s+area(q),0) / panels.reduce((s,_,j) => s+surface(j),0);
  return islands(state).reduce((current,group) => {
    const a = group.reduce((s,j) => s+area(state.uv[j]),0);
    const b = group.reduce((s,j) => s+surface(j),0);
    return transform(current,group.flatMap(cornersOf),{scale:Math.sqrt(ratio*b/a)});
  },state);
}

export function bounds(points) {
  const xs = points.map(p => p[0]), ys = points.map(p => p[1]);
  const x = Math.min(...xs), y = Math.min(...ys);
  return {x,y,w:Math.max(...xs)-x,h:Math.max(...ys)-y};
}

// Shelf pack, trying every row break between at most 6 rectangles.
// Use a common scale to preserve the deliberate relative densities.
export function pack(state,gap) {
  const boxes = islands(state).map(group => {
    const ids = group.flatMap(cornersOf), pts = state.uv.flat();
    return {ids,...bounds(ids.map(i => pts[i]))};
  }).sort((a,b) => b.h-a.h);
  let best = 0, rows;
  for (let breaks = 0; breaks < (1 << (boxes.length-1)); breaks++) {
    const trial = [];
    boxes.forEach((box,j) => {
      if (!j || (breaks & (1 << (j-1)))) trial.push([]);
      trial.at(-1).push(box);
    });
    const width = row => (1-(row.length+1)*gap) / row.reduce((s,b) => s+b.w,0);
    const height = (1-(trial.length+1)*gap) / trial.reduce((s,row) => s+row[0].h,0);
    const k = Math.min(height,...trial.map(width));
    if (k > best) { best = k; rows = trial; }
  }
  if (!rows) throw new RangeError('여백이 너무 넓어요. 간격을 줄여 주세요.');
  let result = state, y = gap;
  for (const row of rows) {
    let x = gap;
    for (const box of row) {
      result = mapPoints(result,box.ids,p => [x+(p[0]-box.x)*best,y+(p[1]-box.y)*best]);
      x += box.w*best+gap;
    }
    y += row[0].h*best+gap;
  }
  return result;
}

function overlap(a,b) {
  // Convex hulls share area iff neither has an outside separating edge.
  // Mere edge and corner contacts are not counted as overlaps.
  const separate = (p,q) => p.some((v,j) => q.every(w => area2(v,p[(j+1)%4],w) <= 1e-12));
  return !separate(a,b) && !separate(b,a);
}

export function measure(state,f) {
  const density = Math.sqrt(area(state.uv[f])/surface(f));
  const average = Math.sqrt(state.uv.reduce((s,q) => s+area(q),0)/panels.reduce((s,_,i) => s+surface(i),0));
  const {w,h} = panels[f];
  const [a,b,c,d] = state.uv[f];
  // Major/minor singular value ratio of each triangle's UV Jacobian.
  const stretch = (u,v) => {
    const x = mul(u,1/w), y = mul(v,1/h);
    const q = (dot(x,x)+dot(y,y))/(2*Math.abs(cross(x,y)));
    return q+Math.sqrt(Math.max(0,q*q-1));
  };
  const collisions = [], outside = [];
  state.uv.forEach((quad,i) => {
    if (quad.some(p => p.some(n => n < -1e-8 || n > 1+1e-8))) outside.push(i);
    for (let j=0; j<i; j++) if (overlap(quad,state.uv[j])) collisions.push([i,j]);
  });
  return {density:density/average, stretch:Math.max(stretch(sub(b,a),sub(c,b)),stretch(sub(c,d),sub(d,a))),
    collisions,outside,count:islands(state).length};
}
