// Tile IDs are numbered across +U first. The selectors address a 2 × 2 set,
// starting at the lower left. Each separate file is a 64² image in this lab.
export function tileInfo(index, udim) {
  const x = index % 2, y = Math.floor(index/2);
  const span = udim ? 1 : .5;
  return {
    x,y, centre:[(x+.5)*span,(y+.5)*span],
    number:udim ? 1001+x+10*y : null,
    size:64 * span, texels:64**2 * (udim ? 4 : 1)
  };
}

export function trimUV(row, count) {
  // Source strips are stored top-to-bottom. One strip is 8:3, the wall is 8:1.
  return {u:[0,count], v:[(2-row)/3,(3-row)/3], ratio:3/count};
}

const normalise = v => {
  const length = Math.hypot(...v);
  return v.map(x => x/length);
};
const cross = ([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const light = normalise([.28,.67,.69]);

export function encodedNormal(y) {
  return [0,y,Math.sqrt(1-y*y)].map(x=>Math.round((x+1)*127.5));
}

// x in [-1,1] runs across a folded surface. At the crease evaluate both
// one-sided limits with x=0 and different values of 'right'. For smooth
// normals, interpolate from a shared +Z normal to the outer face normal.
export function basisAt(x,right,{mode,smooth,tilt}) {
  const angle = (right ? 1 : -1)*Math.PI/5;
  const edge = smooth ? Math.abs(x) : 1;
  const N = normalise([Math.sin(angle)*edge,0,1-edge+Math.cos(angle)*edge]);
  const mirrored = mode!==0 && right;
  const sign = mirrored ? -1 : 1;
  const T = [N[2]*sign,0,-N[0]*sign];
  const B = normalise(cross(N,T)).map(n=>mode===1 ? n : n*sign);
  const y=tilt/100, z=Math.sqrt(1-y*y);
  const normal = N.map((n,i)=>n*z+B[i]*y);
  const brightness = Math.max(0, normal.reduce((sum,n,i)=>sum + n*light[i],0));
  return {T,B,N,normal,brightness};
}
