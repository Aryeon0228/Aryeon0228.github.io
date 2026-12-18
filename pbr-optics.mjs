import { daylight } from './assets/studies/cie-d65.mjs?v=07237fe83d6c';

// Air, unpolarized incident light, a single smooth interface and a thick substrate.
// n, k from Johnson & Christy (1972), DOI 10.1103/PhysRevB.6.4370.
// CC0 data, https://github.com/polyanskiy/refractiveindex.info-database
// database/data/main/{Cu,Au,Ag}/nk/Johnson.yml. Wavelengths converted from µm to nm.
const wavelengths = [397.4,413.3,430.5,450.9,471.4,495.9,520.9,548.6,582.1,616.8,659.5,704.5];
const opticalConstants = {
  Cu: [
    [1.32,2.116],[1.28,2.207],[1.25,2.305],[1.24,2.397],[1.25,2.483],[1.22,2.564],
    [1.18,2.608],[1.02,2.577],[.70,2.704],[.30,3.205],[.22,3.747],[.21,4.205],
  ],
  Au: [
    [1.47,1.952],[1.46,1.958],[1.45,1.948],[1.38,1.914],[1.31,1.849],[1.04,1.833],
    [.62,2.081],[.43,2.455],[.29,2.863],[.21,3.272],[.14,3.697],[.13,4.103],
  ],
  Ag: [
    [.05,2.070],[.05,2.275],[.04,2.462],[.04,2.657],[.05,2.869],[.05,3.093],
    [.05,3.324],[.06,3.586],[.05,3.858],[.06,4.152],[.05,4.483],[.04,4.838],
  ],
};

export const metals = { Cu: '구리', Au: '금', Ag: '은' };
export const probes = [659.5, 548.6, 450.9];
export const normalReflectance = (n, k = 0) => ((n - 1) ** 2 + k * k) / ((n + 1) ** 2 + k * k);

export function opticalSample(metal, nm) {
  const data = opticalConstants[metal];
  // Interpolate the optical constants, then compute Fresnel at the requested wavelength.
  const x = Math.max(wavelengths[0], Math.min(nm, wavelengths.at(-1)));
  const hi = wavelengths.findIndex(value => value >= x);
  if (wavelengths[hi] === x) return [...data[hi]];
  const lo = hi - 1, t = (x - wavelengths[lo]) / (wavelengths[hi] - wavelengths[lo]);
  return data[lo].map((v, i) => v + (data[hi][i] - v) * t);
}

// Real-valued evaluation of the unpolarized Fresnel equations for n + ik.
// Also covers transparent dielectrics (k = 0) with incidence from air.
export function fresnel(degrees, n, k = 0) {
  if (n === 1 && k === 0) return 0;
  if (degrees <= 0) return normalReflectance(n, k);
  if (degrees >= 90) return 1;
  const c = Math.cos(degrees * Math.PI / 180);
  const c2 = c * c, s2 = 1 - c2;
  const d = n * n - k * k - s2, ab = Math.hypot(d, 2 * n * k);
  const a = Math.sqrt(Math.max(0, (ab + d) / 2));
  const u = 2 * c * a, v = ab + c2, w = ab * c2 + s2 * s2;
  const rs = (v - u) / (v + u);
  const rp = rs * (w - u * s2) / (w + u * s2);
  return Math.max(0, Math.min(1, (rs + rp) * .5));
}

export function interfaceSample(metal, nm, angle, ior) {
  const [n, k] = opticalSample(metal, nm);
  return {
    n, k, metal: fresnel(angle, n, k), dielectric: fresnel(angle, ior),
    metalF0: normalReflectance(n, k), dielectricF0: normalReflectance(ior),
    refracted: Math.asin(Math.sin(angle * Math.PI / 180) / ior) * 180 / Math.PI,
  };
}

// Integrate spectral reflectance under D65. Transform the XYZ weights into
// linear sRGB once, then normalize each channel to the same 400–700 nm
// perfect reflector so truncating the visible spectrum leaves white neutral.
// Matrix: https://www.w3.org/TR/css-color-4/#color-conversion-code
const weights = daylight.map(([power,x,y,z], i) => {
  const scale = power * (i === 0 || i === daylight.length - 1 ? .5 : 1);
  return [
    scale * (3.24096994*x - 1.53738318*y - .49861076*z),
    scale * (-.96924364*x + 1.87596750*y + .04155506*z),
    scale * (.05563008*x - .20397696*y + 1.05697151*z),
  ];
});
const white = [0,1,2].map(c => weights.reduce((sum, w) => sum + w[c], 0));

export function daylightReflectance(metal, angle) {
  const rgb = [0, 0, 0];
  for (let i = 0; i < weights.length; i++) {
    const [n, k] = opticalSample(metal, 400 + i);
    const r = fresnel(angle, n, k);
    for (let c = 0; c < 3; c++) rgb[c] += weights[i][c] * r;
  }
  return rgb.map((value, c) => value / white[c]);
}
