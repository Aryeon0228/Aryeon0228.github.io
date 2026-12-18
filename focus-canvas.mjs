import {LENS} from './focus-optics.mjs?v=cafde8e8ff0d';

// Canvas fallback for embedded browsers without floating-point WebGL targets.
// A summed-area table makes a variable-radius blur practical on the CPU. Three
// bands approximate a disc. The GPU additionally models edge spill and blades.
const W=720,H=480,stride=W+1;
const linear=Float64Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
const srgb=Uint8ClampedArray.from({length:4097},(_,i)=>{
 const c=i/4096;
 return 255*(c<=.0031308?12.92*c:1.055*c**(1/2.4)-.055);
});

function prepare(color,depth){
 const canvas=document.createElement('canvas');
 canvas.width=W;canvas.height=H;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.imageSmoothingQuality='high';
 ctx.drawImage(color,0,0,W,H);
 const rgb=ctx.getImageData(0,0,W,H).data;
 // Interpolating the bytes of the packed depth before decoding loses precision.
 ctx.imageSmoothingEnabled=false;
 ctx.drawImage(depth,0,0,W,H);
 const z=ctx.getImageData(0,0,W,H).data;
 const inverse=new Float32Array(W*H),sum=new Float64Array(stride*(H+1)*3);
 for(let y=0;y<H;y++){
  for(let x=0;x<W;x++){
   const i=y*W+x,k=4*i;
   inverse[i]=z[k]/64+z[k+1]/16384;
   const light=2**(z[k+2]*4/255);
   for(let c=0;c<3;c++){
    const j=3*((y+1)*stride+x+1)+c;
    sum[j]=linear[rgb[k+c]]*light+sum[j-3]+sum[j-stride*3]-sum[j-stride*3-3];
   }
  }
 }
 return {inverse,sum,rgb};
}

export function createCanvasPhoto(canvas,color,depth){
 canvas.width=W;canvas.height=H;
 const screen=canvas.getContext('2d',{alpha:false});
 const {inverse,sum,rgb}=prepare(color,depth);
 const sizes=new Map();
 function drawTo(ctx,s,N,exposure=1){
  const {width:w,height:h}=ctx.canvas;
  const key=w+'x'+h;
  if(!sizes.has(key))sizes.set(key,ctx.createImageData(w,h));
  const image=sizes.get(key),result=image.data;
  const f=LENS.focal*1000;
  const scale=H/(LENS.sensorHeight*2)*f*f/(N*(s*1000-f));
  for(let y=0;y<h;y++){
   const v=Math.floor((y+.5)*H/h);
   for(let x=0;x<w;x++){
    const u=Math.floor((x+.5)*W/w);
    const i=v*W+u,k=(y*w+x)*4;
    const radius=scale*Math.abs(s*inverse[i]-1);
    const r=Math.max(Math.floor(radius),Math.floor(W/w*.5));
    const q=Math.floor(r*.48),a=Math.floor(r*.8);
    const x0=Math.max(0,u-r),x1=Math.min(W,u+r+1);
    const x2=Math.max(0,u-a),x3=Math.min(W,u+a+1);
    const y0=Math.max(0,v-r),y1=Math.min(H,v+r+1);
    const y2=Math.max(0,v-q),y3=Math.min(H,v+q+1);
    const area=(x1-x0)*(y3-y2)+(x3-x2)*(y2-y0+y1-y3);
    for(let c=0;c<3;c++){
     let col;
     if(r===0)col=linear[rgb[i*4+c]];
     else{
      const middle=sum[3*(y3*stride+x1)+c]-sum[3*(y3*stride+x0)+c]
                  -sum[3*(y2*stride+x1)+c]+sum[3*(y2*stride+x0)+c];
      const outer=sum[3*(y1*stride+x3)+c]-sum[3*(y1*stride+x2)+c]
                 -sum[3*(y3*stride+x3)+c]+sum[3*(y3*stride+x2)+c]
                 +sum[3*(y2*stride+x3)+c]-sum[3*(y2*stride+x2)+c]
                 -sum[3*(y0*stride+x3)+c]+sum[3*(y0*stride+x2)+c];
      col=(middle+outer)/area;
     }
     result[k+c]=srgb[Math.min(4096,Math.max(0,Math.round(col*exposure*4096)))];
    }
    result[k+3]=255;
   }
  }
  ctx.putImageData(image,0,0);
 }
 return {draw:(s,N)=>drawTo(screen,s,N),drawTo,resize(){},dispose(){sizes.clear();}};
}
