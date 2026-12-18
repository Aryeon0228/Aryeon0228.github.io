// Shader Lab’s planet shares the same geometry and masks as the graph nodes.
// Screen UV starts at the lower left. Geometry is evaluated on a unit sphere in
// orthographic projection. Radiance is linear until the final display transform.
export const planetGLSL = `
// The 0.412 factor matches the sphere used in the lighting lessons.
float spRadius(vec2 res) {
  return max(1.0, min(res.x, res.y) * 0.412);
}
vec2 spDisc(vec2 uv, vec2 res) {
  return (uv - 0.5) * res / spRadius(res);
}
vec3 spNormal(vec2 q) {
  // The positive root of the viewing ray's two intersections with the sphere.
  return vec3(q, sqrt(max(0.0, 1.0 - dot(q,q))));
}
mat2 spRot(float a) {
  float s = sin(a), c = cos(a);
  return mat2(c,s,-s,c);
}
vec3 spModel(vec3 n, float spin) {
  n.xy = spRot(0.22) * n.xy;
  n.yz = spRot(0.15) * n.yz;
  n.xz = spRot(spin) * n.xz;
  return n;
}
vec3 spSun(float a) {
  float x = a + 0.26;
  return normalize(vec3(-cos(x), 0.54*cos(a) + 0.10, sin(x)));
}
float spDay(float incidence) {
  return smoothstep(-0.12, 0.12, incidence);
}
float planetDay(vec2 uv, vec2 resolution, float sunAngle) {
  vec2 q = spDisc(uv,resolution);
  if (dot(q,q) > 1.0) return 0.0;
  return spDay(dot(spNormal(q),spSun(sunAngle)));
}
float planetRim(vec2 uv, vec2 resolution) {
  vec2 q = spDisc(uv,resolution);
  if (dot(q,q) > 1.0) return 0.0;
  return pow(max(0.0, 1.0-spNormal(q).z), 2.5);
}

// Hash four corners together. Polynomial interpolation gives a smooth value field.
vec4 spHash(vec4 v) {
  v = fract(v * 0.1031);
  v *= v + 33.33;
  return fract(v * (v + v));
}
float spNoise(vec3 v) {
  vec3 i = floor(v);
  vec3 f = fract(v);
  f = f*f*(3.0-2.0*f);
  vec4 c = dot(i,vec3(1.0,151.0,821.0))+vec4(0.0,1.0,151.0,152.0);
  vec4 h = mix(spHash(c),spHash(c+821.0),f.z);
  vec2 xy = mix(h.xz,h.yw,f.x);
  return mix(xy.x,xy.y,f.y);
}
vec3 spNext(vec3 p) {
  return mat3(0.80,0.60,0.0, -0.48,0.64,0.60, 0.36,-0.48,0.80) * p * 2.07 + vec3(4.7,-1.9,3.3);
}
float spFbm(vec3 p) {
  float total = 0.0, w = 0.48;
  for(int i=0; i<5; ++i) {
    total += w * spNoise(p);
    w *= 0.54;
    p = spNext(p);
  }
  return total;
}
float spHeight(vec3 p) {
  vec3 x = p*2.5 + vec3(6.3,0.87,1.42);
  float shelf = spNoise(x*0.7 - 4.0);
  float hills = spFbm(x + 0.64*(shelf-0.5));
  float detail = spNoise(p*95.0) - 0.5;
  return clamp(0.50 + 1.18*(hills-0.5) + 0.20*(shelf-0.5) + 0.042*detail, 0.01, 0.99);
}
float spClouds(vec3 p,float t,float amount) {
  if (amount<=0.0) return 0.0;
  // Bound the latitude shear even if a session runs for many minutes.
  float longitude = -0.035*t + 0.13*sin(6.0*p.y)*sin(0.031*t);
  p.xz = spRot(longitude) * p.xz;
  float fluff = spNoise(p*92.0+1.341);
  float warp = spNoise(p*2.4 + vec3(1.5,0.0,t*0.012));
  p.xz = spRot(0.26 * sin(p.y*5.0 + warp*5.35)) * p.xz;
  p.y += 0.095*sin(p.x*5.0 + warp*6.4);
  vec3 x = vec3(p.x*3.8,p.y*7.6,p.z*3.8);
  float w = spFbm(x+2.6);
  w += 0.068*(fluff-0.5);
  float core = smoothstep(0.656 - amount*0.31,0.92 - amount*0.29,w);
  float mist = smoothstep(0.46 - amount*0.30,0.80 - amount*0.31,w);
  return mix(core,mist,0.073) * smoothstep(0.0,0.23,amount);
}
float spCities(vec3 p,float h,float z) {
  // Thin networks of illuminated settlements cluster around coastlines.
  float fertile = smoothstep(-0.002,0.019,h)*(1.0-smoothstep(0.03,0.27,h));
  fertile *= 1.0-smoothstep(0.68,0.87,abs(p.y));
  float density = spNoise(p*12.5+2.1);
  float town = spNoise(p*46.0+1.6);
  float street = spNoise(p*221.0-6.3);
  float cluster = smoothstep(0.46,0.82,density*0.61+town*0.39);
  float road = 1.0-smoothstep(0.0,0.068,abs(town-0.49));
  float center = smoothstep(0.50,0.86,street);
  return fertile * smoothstep(0.08,0.45,z) * clamp(
      cluster*(0.102 + 1.62*center)
     + 0.48*road*smoothstep(0.46,0.75,density)*street, 0.0,1.0);
}
float planetCity(vec2 uv,vec2 resolution,float spin,float seaLevel) {
  vec2 q = spDisc(uv,resolution);
  if (dot(q,q)>1.0) return 0.0;
  vec3 n=spNormal(q), p=spModel(n,spin);
  return spCities(p,spHeight(p)-seaLevel,n.z);
}

float spStars(vec2 p,float cells,float scale) {
  vec2 xy = p*cells;
  vec2 cell = floor(xy);
  vec4 h = spHash(vec4(dot(cell,vec2(1.0,177.0)))+vec4(0.0,23.0,49.0,66.0));
  vec2 d = (fract(xy)-0.12-0.76*h.xy)/cells*scale;
  float factor = h.z*h.z*h.z*h.z;
  float r = 0.29+0.44*factor;
  float v = exp(-dot(d,d)/(r*r));
  v += factor*0.036*exp(-dot(d,d)/4.1);
  if (h.z>0.985) v += 0.63*exp(-abs(d.x*d.y)*3.1 - length(d)*0.49);
  return step(0.49,h.w)*v*(0.15+factor);
}
vec3 spSpace(vec2 q,float radius) {
  float scale = clamp(radius,181.0,298.0);
  float stars = spStars(q,6.1,scale) + spStars(q+37.0,13.4,scale*1.3)*0.36;
  float galactic = exp(-2.4*abs(q.y-0.36*q.x+0.64));
  vec3 color = vec3(0.00045,0.00072,0.00165);
  color += vec3(0.0019,0.0022,0.0055)*galactic*(0.22+spNoise(vec3(q*2.9,3.0)));
  return color + vec3(0.74,0.85,1.0)*stars;
}
vec3 spGlare(vec2 q,vec3 L) {
  vec2 sun = 1.046*normalize(L.xy);
  vec2 d = q-sun;
  float r = length(d);
  // An artistic diffraction pattern anchored to the projected sun direction.
  float flare = 0.088*exp(-r*4.3) + 1.47*exp(-r*16.0) + 13.5*exp(-r*77.0);
  flare += 0.51*exp(-abs(d.x)*5.65-abs(d.y)*212.0);
  flare += 0.39*exp(-abs(d.x)*163.0-abs(d.y)*8.7);
  vec2 crossbeam = spRot(0.7854)*d;
  flare += 0.55*exp(-140.0*min(abs(crossbeam.x),abs(crossbeam.y))-11.0*r);
  return vec3(1.0,0.59,0.25)*flare*(1.0-smoothstep(0.39,0.98,abs(L.z)));
}
vec3 spDisplay(vec3 c) {
  c = max(c,0.0);
  c = 1.0-exp(-1.32*c);
  return mix(12.92*c,1.055*pow(c,vec3(1.0/2.4))-0.055,step(vec3(0.0031308),c));
}
vec3 planet(vec2 uv, vec2 resolution, float t, float spin, float sunAngle,
            float seaLevel, float cloudAmount, float stage, float lights, float halo) {
  vec2 q = spDisc(uv,resolution);
  vec3 L = spSun(sunAngle);
  float r = length(q), scale = spRadius(resolution);
  float aa = 0.67/scale;
  float air = step(5.5,stage)*clamp(halo,0.0,1.0);
  float exposure = smoothstep(-0.20,0.87,dot(q/max(r,0.001),L.xy));
  vec3 sky = vec3(0.0), color = vec3(0.0);
  if (r>1.0-aa) {
    sky = spSpace(q,scale);
    float edge = max(0.0,r-1.0);
    sky += air*vec3(0.17,0.48,1.0)*(0.07+exposure)*
          (1.35*exp(-edge*100.0)+0.28*exp(-edge*22.0)+0.042*exp(-edge*5.3));
  }
  if (r<1.0+aa) {
    vec3 n = spNormal(q);
    vec3 p = spModel(n,spin);
    float nl = dot(n,L);
    float day = spDay(nl);
    float sun = sqrt(max(nl,0.0))*smoothstep(0.0,0.20,nl);
    float rim = pow(max(0.0, 1.0-n.z),2.5);
    float land = 0.0, ice = 0.0;
    float h = -0.5;
    vec3 ocean = vec3(0.009,0.094,0.32);
    vec3 base = ocean;
    if (stage>=1.5 && stage<2.5) {
      vec2 st = vec2(atan(p.x,p.z)*0.159154943,asin(clamp(p.y,-1.0,1.0))*0.318309886)+0.5;
      vec2 grid = abs(fract(st*vec2(24.0,12.0)+0.5)-0.5);
      float line = 1.0-smoothstep(0.0,3.6/(scale*max(n.z,0.18)),min(grid.x,grid.y));
      base = mix(vec3(st*0.68,0.15),vec3(0.83,0.97,1.00),line);
    }
    if (stage>=2.5) {
      h = spHeight(p)-seaLevel;
      land = smoothstep(-0.006,0.006,h);
      float detail = spNoise(p*69.0);
      float moisture = spNoise(p*12.0 + 2.31);
      float latitude = abs(p.y)+0.049*(detail-0.5)+0.096*(moisture-0.5);
      float water = smoothstep(-0.080,0.0,h);
      ocean = mix(vec3(0.003,0.026,0.125),vec3(0.009,0.38,0.42),water*water);
      ocean *= 0.79+0.24*moisture+0.15*detail;
      vec3 forest = mix(vec3(0.011,0.077,0.034),vec3(0.089,0.28,0.131),moisture);
      float desert = smoothstep(0.41,0.78,spNoise(p*4.1-1.3))*(1.0-smoothstep(0.24,0.69,latitude));
      vec3 terrain = mix(forest,vec3(0.45,0.26,0.087)*(1.10-0.56*moisture),desert);
      terrain += vec3(0.18,0.132,0.057)*(1.0-smoothstep(0.0,0.018,h));
      // Ridges and snow follow relief above local sea level.
      float ridge = 1.0-abs(2.0*spNoise(20.0*p+0.44*detail)-1.0);
      float peaks = smoothstep(0.14,0.34,h);
      terrain = mix(terrain,vec3(0.29,0.24,0.18)*(0.58+0.66*moisture),peaks);
      terrain = mix(terrain, vec3(0.52,0.55,0.58), peaks * smoothstep(0.60,1.0,ridge)*0.52);
      terrain *= 0.54 + 0.71*detail + 0.22*ridge;
      ice = smoothstep(0.86,0.95,latitude+max(h,0.0)*0.15);
      base = mix(mix(ocean,terrain,land),vec3(0.67,0.85,0.93)*(0.65+detail*0.47),ice);
    }
    // Hue the water only. Preserve shore detail, ice and specular highlights.
    if(stage<1.5 || stage>=2.5){
      vec3 delta=pow(uOcean,vec3(2.2))-pow(vec3(27.,92.,152.)/255.,vec3(2.2));
      base=max(vec3(0.),base+delta*(1.-land)*(1.-ice)*(stage<1.5?0.86:0.39));
    }
    if (stage<3.5) {
      color = base*(0.20 + 0.95*smoothstep(-0.81,1.0,nl));
      if (stage<1.5) color += vec3(0.043,0.118,0.32)*pow(max(nl,0.0),1.8);
      color += vec3(0.028,0.091,0.22)*rim;
    } else {
      float clouds = spClouds(p,t,cloudAmount);
      float dusk = exp(-abs(nl)*13.4);
      float scatter = smoothstep(-0.23,0.16,nl);
      // Approximate clouds' cast shadow by shifting toward the source in model space.
      float cloudShadow = spClouds(normalize(p + spModel(L,spin)*0.021),t,cloudAmount);
      vec3 daylight = vec3(1.0,0.96,0.90)*sun*1.34;
      daylight *= mix(vec3(0.98,0.45,0.26),vec3(1.0),smoothstep(0.0,0.35,nl));
      daylight += vec3(0.088,0.041,0.027)*dusk + vec3(0.057,0.072,0.131)*scatter;
      color = base*(daylight*(1.0-0.73*cloudShadow) + vec3(0.007,0.016,0.032)) + vec3(0.0010,0.0019,0.0046);
      vec3 H = normalize(vec3(0.0,0.0,1.0)+L);
      float spec = max(dot(H,n),0.0);
      float chop = spNoise(p*206.0);
      float glitter = (0.15*pow(spec,38.0)+0.64*pow(spec,154.0))*(0.50+chop);
      color += vec3(1.0,0.90,0.72)*glitter*(1.0-land)*(1.0-ice)*day*(1.0-cloudShadow);
      // The graph supplies the light mask. Rewiring the input to the daylight
      // node intentionally lights cities during the day for the repair lesson.
      if (stage>=4.5) {
        float lamps = spCities(p,h,n.z)*clamp(lights,0.0,1.0);
        color += vec3(1.83,0.73,0.102)*lamps + vec3(1.32,1.08,0.82)*lamps*lamps;
      }
      vec3 vapor = vec3(0.0076,0.0138,0.028) + vec3(0.78,0.87,1.00)*daylight;
      vapor *= 1.0+0.46*(clouds-cloudShadow);
      color = mix(color,vapor,clouds*0.94);
      color += air*vec3(1.0,0.32,0.16)*dusk*(0.009+0.11*clouds);
      color += vec3(0.005,0.013,0.033)*scatter;
      vec3 rayleigh = vec3(0.124,0.43,0.96);
      color += air*rayleigh*((0.003 + 0.115*scatter)*r*r*r + (0.089+1.75*exposure)*rim);
    }
    color = mix(color,sky,smoothstep(1.0-aa,1.0+aa,r));
  } else {
    color = sky;
  }
  color += air*spGlare(q,L);
  return spDisplay(color);
}
`;
