// Orthographic studio for a controlled, linear-light comparison. The camera
// looks down the Z axis. Both samples use precisely the same light directions.
// Cache the parts independent of F0 so layer, light and color changes are cheap.
const pi = Math.PI;

function studioLights() {
  const taps = [];
  // Sample a rectangular emitter in an angular grid. Intensity includes the
  // sample weight. No baked highlights or material-specific light settings.
  function panel(heading, elevation, width, height, cols, rows, intensity, roll = 0) {
    const weight = intensity / (cols * rows);
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const u = ((x + .5) / cols - .5) * width;
      const v = ((y + .5) / rows - .5) * height;
      const theta = (heading + u) * pi / 180;
      const phi = (elevation + v + u * roll) * pi / 180;
      const lx = Math.sin(theta) * Math.cos(phi), ly = Math.sin(phi);
      const lz = Math.cos(theta) * Math.cos(phi);
      const length = Math.sqrt(2 + 2 * lz);
      const hx = lx / length, hy = ly / length, hz = (lz + 1) / length;
      taps.push({ lx, ly, lz, hx, hy, hz, weight, edge: (1 - hz) ** 5 });
    }
  }
  panel(-39, 38, 44, 22, 7, 5, 2.78, .10);
  panel(-49, 39, 8, 17, 2, 4, 1.08, .1);
  panel(97, 20, 9, 76, 2, 22, .66);
  panel(145, 32, 72, 12, 24, 4, 1.40);
  panel(-134, -6, 10, 59, 3, 25, .54);
  panel(18, -70, 96, 18, 11, 4, .21);
  return taps;
}
const lights = studioLights();

// GGX NDF, height-correlated Smith visibility, Schlick Fresnel and Lambert.
// Split F = F0 (1 - e) + e and (1 - F) = (1 - F0) (1 - e).
export function lightingAt(x, y, z, roughness) {
  const alpha2 = roughness ** 4;
  const view = Math.sqrt(z * z * (1 - alpha2) + alpha2);
  let scale = 0, bias = 0, body = 0;
  for (const l of lights) {
    const nl = x * l.lx + y * l.ly + z * l.lz;
    if (nl <= 0) continue;
    const nh = x * l.hx + y * l.hy + z * l.hz;
    const div = 1 + (alpha2 - 1) * nh * nh;
    const d = alpha2 / (pi * div * div);
    const vis = .5 / (nl * view + z * Math.sqrt(nl * nl * (1 - alpha2) + alpha2));
    const incident = l.weight * nl;
    const spec = incident * d * vis;
    scale += spec * (1 - l.edge);
    bias += spec * l.edge;
    body += incident * (1 - l.edge) / pi;
  }
  // Soft studio fill, darker at the horizon and close to the ground.
  const fill = (.085 + .04 * y) * (1 - .7 * Math.max(0, -y) ** 4);
  const reflectedY = 2 * y * z, edge = (1 - z) ** 5;
  const env = fill + Math.max(0, reflectedY) ** 2 * .19
    + .20 * Math.max(0, -reflectedY) ** 4;
  scale += env * (1 - edge);
  bias += env * edge;
  body += fill * (1 - edge);
  return [scale, bias, body];
}

export function componentAt(weights, base, lamp, metal, f0) {
  const [scale, bias, body] = weights;
  const spec = base.map((v, i) => lamp[i] * (scale * (metal ? v : f0) + bias));
  const diffuse = base.map((v, i) => metal ? 0 : lamp[i] * body * v * (1 - f0));
  return { spec, diffuse, both: spec.map((v, i) => v + diffuse[i]) };
}

// Extended-range radiance is compressed for display only. The same mapping
// applies to both objects and every layer, after addition in linear light.
export function displayChannel(v) {
  const x = v / (1 + v);
  return Math.round(255 * (x <= .0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - .055));
}

function lightingMap(size, roughness) {
  const map = new Float32Array(size * size * 4);
  for (let j = 0; j < size; j++) {
    const y = 1 - (2 * j + 1) / size;
    for (let i = 0; i < size; i++) {
      const x = (2 * i + 1) / size - 1, r2 = x * x + y * y;
      const a = Math.min(1, (1 - r2) * size * .25 + .5);
      if (a <= 0) continue;
      const z = Math.sqrt(Math.max(0, 1 - r2));
      const offset = (i + j * size) * 4;
      map.set(lightingAt(x, y, z, roughness), offset);
      map[offset + 3] = a;
    }
  }
  return map;
}

export function createStudio() {
  const cache = new Map();
  return function render(canvas, {base, lamp, metal, layer, f0, roughness, size}) {
    const key = size + '/' + roughness;
    if (!cache.has(key)) {
      if (cache.size >= 5) cache.delete(cache.keys().next().value);
      cache.set(key, lightingMap(size, roughness));
    }
    const weights = cache.get(key);
    if (canvas.width !== size || canvas.height !== size) canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(size, size);
    const spec = layer === 'diffuse' ? 0 : 1;
    const body = metal || layer === 'spec' ? 0 : 1 - f0;
    for (let j = 0; j < weights.length; j += 4) {
      if (!weights[j + 3]) continue;
      for (let i = 0; i < 3; i++) {
        const reflected = weights[j] * (metal ? base[i] : f0) + weights[j + 1];
        const scattered = weights[j + 2] * base[i] * body;
        pixels.data[j+i] = displayChannel(lamp[i] * (spec * reflected + scattered));
      }
      pixels.data[j+3] = weights[j+3] * 255;
    }
    ctx.putImageData(pixels, 0, 0);
  };
}
