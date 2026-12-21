// All coordinates are unscaled pixels on the 360 × 472 practice board.
export const right = b => b.x + b.w;
export const bottom = b => b.y + b.h;
export const cx = b => b.x + b.w/2;
export const cy = b => b.y + b.h/2;
export const separation = (a,b) => Math.max(a.x-right(b),b.x-right(a),a.y-bottom(b),b.y-bottom(a));
export const overlaps = (a,b,pad=0) => separation(a,b)<pad;
export const inside = (box,area,pad=0) => box.x>=area.x+pad && box.y>=area.y+pad &&
  right(box)<=right(area)-pad && bottom(box)<=bottom(area)-pad;
export const clear = (boxes,pad=0) => boxes.every((a,i) => boxes.slice(i+1).every(b=>!overlaps(a,b,pad)));
export const pieceBounds = ({w,h},{x,y,size,color}) => ({x,y,w:Math.round(w*size/100),h:Math.round(h*size/100),size,color});
// Leave room at both ends of long banners, even at the largest slider stop.
export const maxScale = ({w,h}) => Math.floor(Math.min(1.25,344/w,456/h)*20)*5;
