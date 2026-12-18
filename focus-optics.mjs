// Thin-lens optics for Focus Lab. Distances in metres, blur in millimetres on the sensor.
// A 50 mm lens on a full-frame (36 × 24 mm) sensor, acceptable circle of confusion 0.03 mm.
export const LENS={focal:.05,sensorHeight:24,coc:.03};
export const APERTURES=[2,2.8,4,5.6,8,11,16];
export const FOCUS_MIN=.25,FOCUS_MAX=10;
// The three foreground subjects have separate names and grammatical particles in the caption.
export const SUBJECTS=[
 {id:'plant',name:'화분',particle:'이',distance:.4},
 {id:'cat',name:'고양이',particle:'가',distance:.8},
 {id:'bear',name:'곰 인형',particle:'이',distance:2}
];
// The cat on the shelf and the tulips at the window share a focus setting.
export const WINDOW_PAIR={id:'window',name:'창가',distance:3};
export const PHOTO_SUBJECTS=[...SUBJECTS,WINDOW_PAIR];
const sharpLimit=LENS.coc+1e-9;

// The bear and the shelf can both be sharp at f/16. Use the smallest blur disc for the active preset.
export function photoTarget(s,N){
 let best,diameter=sharpLimit;
 for(const subject of PHOTO_SUBJECTS){
  const blur=Math.abs(blurDisc(subject.distance,s,N));
  if(blur<=diameter){best=subject;diameter=blur;}
 }
 return best;
}

// Blur-disc diameter on the sensor (mm) for a point at distance d when focused at s, aperture N.
// Positive when the point is nearer than the plane (its rays meet behind the sensor).
export function blurDisc(d,s,N,f=LENS.focal){
 const mm=f*1000;return mm*mm/(N*(s-f)*1000)*(s-d)/d;
}
export const hyperfocal=(N,f=LENS.focal,c=LENS.coc)=>(f*1000)**2/(N*c)/1000+f;
// Near and far limits of acceptable sharpness; far is Infinity at or beyond the hyperfocal distance.
export function sharpZone(s,N,f=LENS.focal,c=LENS.coc){
 const H=hyperfocal(N,f,c),near=s*(H-f)/(H+s-2*f),far=s<H?s*(H-f)/(H-s):Infinity;
 return {near,far,depth:far-near,hyperfocal:H};
}
export const isSharp=(d,s,N)=>Math.abs(blurDisc(d,s,N))<=sharpLimit;
// Each full stop multiplies the f-number by √2 and halves the light.
export const stopsBetween=(from,to)=>2*Math.log2(to/from);
// Where the image of a point at d forms behind the lens (m), for drawing the ray cone.
export const imageDistance=(d,f=LENS.focal)=>1/(1/f-1/d);
// The focus ring's scale is logarithmic: equal turns near the lens cover less distance.
export const focusToScale=d=>Math.log(d/FOCUS_MIN)/Math.log(FOCUS_MAX/FOCUS_MIN);
export const scaleToFocus=x=>FOCUS_MIN*(FOCUS_MAX/FOCUS_MIN)**Math.min(1,Math.max(0,x));

export function formatLength(m){
 if(!Number.isFinite(m))return '∞';
 if(m>=1)return (Math.round(m*100)/100).toFixed(2).replace(/0$/,'').replace(/\.0$/,'')+' m';
 const cm=m*100;return (cm>=10?cm.toFixed(0):cm.toFixed(1))+' cm';
}
export const formatAperture=N=>'f/'+(Number.isInteger(N)?N:N.toFixed(1));

// Range endpoints need finer rounding than a chosen focus distance (e.g. 39.7–40.3 cm).
export function formatFocusRange(zone){
 const endpoint=m=>!Number.isFinite(m)?'∞':m<1?(m*100).toFixed(1)+' cm':m.toFixed(2)+' m';
 return `${endpoint(zone.near)}–${endpoint(zone.far)}`;
}
