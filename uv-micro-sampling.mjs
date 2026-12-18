// Coordinates are measured from the upper-left texel edge of the base image.
// The five channels store linear RGB and the fractions from pink and mint.
// The remainder is the fraction from the empty (dark blue) background.
export const SIZE = 128;
const stride = 5;
export const clamp = (number, low, high) => Math.max(low, Math.min(number, high));
const linear = Array.from({length:256}, (_,i) => {
  const s = i / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
});

export function encode(channel) {
  const x = clamp(channel, 0, 1);
  return Math.round(255 * (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055));
}

// Two 1:2 labels. Changing the gutter repacks them without distorting either.
export function layout(gap) {
  const w = 56 - gap / 2;
  return {x:8, y:SIZE / 2 - w, width:w, height:w * 2, gap, edge:8 + w};
}

function image(size) {
  return {size, data:new Float32Array(size * size * stride)};
}

// The source consists of two RGBA buffers for actual label texels only.
// Dilation copies edge colours into the available gutter, never over the neighbour.
export function makeBase(rect, extension, labels) {
  const base = image(SIZE);
  const {x, y, width, height} = rect;
  const data = base.data;
  for (let j=0, k=0; j<SIZE; j++) {
    const v = clamp(j-y, 0, height-1);
    for (let i=0; i<SIZE; i++, k+=stride) {
      const id = Number(i >= SIZE / 2);
      const left = id ? SIZE - x - width : x;
      const u = clamp(i-left, 0, width-1);
      if ((i-left-u)**2 + (j-y-v)**2 > extension**2) {
        data[k] = linear[39]; data[k+1] = linear[47]; data[k+2] = linear[63];
        continue;
      }
      const bytes = labels[id], src = 4 * (v * width + u);
      for (let c=0; c<3; c++) data[k+c] = linear[bytes[src+c]];
      data[k+3+id] = 1;
    }
  }
  return base;
}

export function half(source) {
  const output = image(source.size / 2);
  const row = source.size * stride;
  const data = source.data;
  for (let y=0, k=0; y<output.size; y++) {
    for (let x=0; x<output.size; x++) {
      let j = 2 * (y * row + x * stride);
      for (let c=0; c<stride; c++, j++, k++) {
        output.data[k] = (data[j] + data[j+stride] + data[j+row] + data[j+row+stride]) / 4;
      }
    }
  }
  return output;
}

export function readTexel(level,x,y) {
  const start = (clamp(y,0,level.size-1)*level.size + clamp(x,0,level.size-1)) * stride;
  return level.data.subarray(start, start + stride);
}

// Use the same image point at every level. Keep all four taps even when
// clamp-to-edge repeats a texel or the corresponding weight is zero.
export function sample(level, xy, filter) {
  const scale = level.size / SIZE;
  const [x,y] = xy.map(t => t*scale);
  const ox = Math.floor(x - 0.5), oy = Math.floor(y - 0.5);
  const dx = x - (ox + 0.5), dy = y - (oy + 0.5);
  const taps = filter === 'point' ? [[Math.floor(x),Math.floor(y),1]] : [
    [ox,oy,(1-dx)*(1-dy)], [ox+1,oy,dx*(1-dy)],
    [ox,oy+1,(1-dx)*dy],   [ox+1,oy+1,dx*dy]
  ];
  const sum = Array(stride).fill(0);
  const samples = taps.map(([u,v,weight]) => {
    const texel = readTexel(level,u,v);
    for (let c=0; c<stride; c++) sum[c] += weight * texel[c];
    return {u,v,weight,texel};
  });
  return {samples, sum, dx, dy, shares:[sum[3], sum[4], Math.max(0, 1-sum[3]-sum[4])]};
}
