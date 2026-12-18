// Corners wind counterclockwise as seen from outside: bottom left, bottom right, top right, top left.
// The same point in space can have different UVs on either side of a seam.
export const corners = [
  [-1.1,-.85,.4],[1.1,-.85,.4],[1.1,.85,.4],[-1.1,.85,.4],
  [-1.1,-.85,-.4],[1.1,-.85,-.4],[1.1,.85,-.4],[-1.1,.85,-.4]
];
export const panels = [
  ['앞면',[0,1,2,3],2.2,1.7,.035,.608],
  ['뒷면',[5,4,7,6],2.2,1.7,.514,.608],
  ['윗면',[3,2,6,7],2.2,.8,.035,.414],
  ['바닥',[4,5,1,0],2.2,.8,.514,.414],
  ['왼쪽',[4,0,3,7],.8,1.7,.035,.035],
  ['오른쪽',[1,5,6,2],.8,1.7,.227,.035],
].map(([label,ids,w,h,u,v])=>({label,ids,w,h,u,v,du:w*.205,dv:h*.205}));
export function defaultUV(){
  return panels.map(({u,v,du,dv})=>[[u,v],[u+du,v],[u+du,v+dv],[u,v+dv]]);
}
