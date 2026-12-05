// A fixed-view painting built from persistent surface samples, not animated screen noise.
(function () {
  'use strict';
  window.createPenumbraMeadow = function (T, renderer, scene, station) {
    let seed=56473;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const mobile=window.innerWidth<700;
    const uniforms={uTime:{value:0},uPaint:{value:0},uDay:{value:0},uReveal:{value:0},
      uSize:{value:new T.Vector2(1,1)},uApex:{value:0},uRadius:{value:1},uCenter:{value:0},
      uSky:{value:new T.Color('#dce5f3')},uStation:{value:new T.Matrix4()}};
    const marks=[];
    // Root x, perspective depth and random seed stay fixed across motion and theme changes.
    for(let i=0;i<(mobile?2800:6000);i++){
      const x=random()*1.16-.08,depth=3+Math.pow(random(),1.5)*86;
      const patch=.5+.5*Math.sin(x*32+Math.sin(depth*.38)*2.4);
      if(random()>.40+patch*.55)continue;
      marks.push({root:[x,depth,random(),random()],style:[0,.55+random()*.8,random(),random()]});
    }
    // Broad translucent undergrowth, interspersed with small pale flower dabs.
    for(let i=0;i<(mobile?260:540);i++){
      const x=random()*1.12-.06,depth=4+random()*53;
      marks.push({root:[x,depth,random(),random()],style:[1,.7+random(),random(),random()]});
    }
    const colonies=Array.from({length:11},()=>({x:random(),depth:6+random()*30}));
    for(let i=0;i<(mobile?240:520);i++){
      const patch=colonies[i%colonies.length];
      marks.push({root:[patch.x+(random()-.5)*.12,Math.max(4,patch.depth+(random()-.5)*7),random(),random()],style:[2,.45+random()*.5,random(),random()]});
    }
    marks.sort((a,b)=>b.root[1]-a.root[1]);
    // Cropped, soft foreground strokes live at the edges, leaving contact text undisturbed.
    for(let i=0;i<24;i++) marks.push({root:[i%2? .82+random()*.24:-.06+random()*.24,2,random(),random()],style:[3,.7+random(),random(),random()]});

    const geometry=(roots,styles,normals)=>{
      const g=new T.InstancedBufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));
      g.setIndex([0,1,2,2,1,3]);
      g.setAttribute('aRoot',new T.InstancedBufferAttribute(new Float32Array(roots),4));
      g.setAttribute('aStyle',new T.InstancedBufferAttribute(new Float32Array(styles),4));
      if(normals)g.setAttribute('aNormal',new T.InstancedBufferAttribute(new Float32Array(normals),3));
      g.instanceCount=roots.length/4;return g;
    };
    const brushFragment=`
      uniform float uDay; uniform vec3 uSky;
      varying vec2 vBrush; varying vec3 vColor;
      varying float vSeed,vGrow,vOpacity,vKind;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
      void main(){
        vec2 p=vBrush;
        float tooth=noise(p*vec2(6.,13.)+vSeed*93.);
        float taper=1.-.24*p.y;
        float edge=length(vec2(p.x/taper,p.y));
        float ragged=(tooth-.5)*.27*vGrow;
        float soft=vKind>2.5&&vKind<3.5?.42:.13;
        float shape=1.-smoothstep(.65-soft,1.,edge+ragged);
        float grain=noise(p*vec2(47.,26.)+vSeed*37.);
        float fibre=noise(vec2(p.x*31.+vSeed*71.,p.y*2.5));
        float pigment=mix(1.,.56+.44*grain,vGrow);
        // Sparse dry channels, not hard black holes or a uniform noise filter.
        pigment*=1.-smoothstep(.72,.92,fibre)*.46*vGrow;
        vec3 color=vColor*mix(1.,.94+.06*tooth,vGrow);
        float alpha=shape*pigment*vOpacity;
        if(alpha<.004)discard;
        gl_FragColor=vec4(color,alpha);
      }`;
    const meadowMaterial=new T.ShaderMaterial({uniforms,side:T.DoubleSide,transparent:true,depthWrite:false,depthTest:false,
      vertexShader:`
        attribute vec4 aRoot,aStyle; attribute vec2 aSweep;
        uniform vec2 uSize; uniform float uTime,uPaint,uDay,uApex,uRadius,uCenter,uReveal;
        uniform vec3 uSky;
        varying vec2 vBrush; varying vec3 vColor; varying float vSeed,vGrow,vOpacity,vKind;
        void main(){
          float depth=aRoot.y,kind=aStyle.x;
          float focal=uSize.y*.5/tan(radians(42.)*.5);
          float rootX=aRoot.x*uSize.x;
          float rootY=uApex+pow(rootX-uCenter,2.)/(2.*uRadius)+focal*1.45/depth;
          float delay=aStyle.w*.48+(1.-smoothstep(4.,50.,depth))*.08;
          float appear=smoothstep(delay,delay+.35,uPaint);
          // Full-size marks from the first frame; only pigment opacity arrives over time.
          float grow=1.-step(.92,aRoot.z)*.78;
          float perspective=clamp(focal/depth,10.,230.);
          float length=perspective*(.09+aRoot.z*.12)*aStyle.y;
          float width=perspective*(.020+aRoot.w*.025);
          float wave=sin(uTime*.70+rootX*.008+depth*.19)*.6+sin(uTime*1.03+depth*.3)*.3;
          float angle=(aRoot.w-.5)*.85+wave*.16;
          float opacity=.46;
          if(kind>.5&&kind<1.5){width*=7.5;length*=1.25;angle+=1.2;opacity=.16;}
          if(kind>1.5&&kind<2.5){width*=.65;length=width*1.1;rootY-=perspective*(.16+aRoot.z*.18);opacity=.68;}
          if(kind>2.5){rootY=uSize.y*(1.03+aRoot.w*.14);length=uSize.y*(.10+aRoot.z*.10);width=length*.20;opacity=.12;}
          float dotSize=clamp(perspective*.012,1.,2.4);
          vec2 extent=mix(vec2(dotSize),vec2(max(1.7,width),max(2.,length)),grow);
          vec2 center=vec2(rootX,rootY-length*.5);
          center.x+=wave*length*.14*grow;
          vec2 local=position.xy*extent;
          local=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*local;
          vec2 pixel=center+local;
          // Rotate around the foot of the painted stroke. Flower heads move with their stems.
          float age=max(0.,uTime-aSweep.y);
          float bend=aSweep.x*(1.-smoothstep(.045,.78,age))*cos(age*2.75);
          if(bend!=0.){
            vec2 foot=center+vec2(sin(angle),cos(angle))*extent.y;
            if(kind>1.5&&kind<2.5)foot.y+=perspective*.14;
            pixel=foot+mat2(cos(bend),sin(bend),-sin(bend),cos(bend))*(pixel-foot);
          }
          float fog=smoothstep(15.,85.,depth);
          vec3 day=mix(vec3(.48,.61,.80),vec3(.65,.75,.89),aRoot.w);
          vec3 night=mix(vec3(.14,.17,.21),vec3(.29,.32,.37),aRoot.w);
          if(kind>1.5&&kind<2.5){day=mix(vec3(.72,.80,.91),vec3(.88,.87,.78),step(.85,aRoot.z));night=vec3(.40,.43,.47);}
          vec3 color=mix(night,day,uDay);
          if(kind>.5&&kind<1.5)color=mix(color,mix(vec3(.075,.09,.11),uSky,uDay),.32);
          color=mix(color,mix(vec3(.09,.11,.14),uSky,uDay),fog*.78);
          vOpacity=opacity*appear*uReveal*mix(1.,.22,fog);
          vColor=color;vSeed=aRoot.z;vGrow=grow;vBrush=position.xy;vKind=kind;
          gl_Position=vec4(pixel.x/uSize.x*2.-1.,1.-pixel.y/uSize.y*2.,0.,1.);
        }`,fragmentShader:brushFragment});
    const grass=new T.Mesh(geometry(marks.flatMap(p=>p.root),marks.flatMap(p=>p.style)),meadowMaterial);
    grass.frustumCulled=false;grass.renderOrder=20;scene.add(grass);

    // One segment per meadow frame keeps fast passes continuous. The GPU handles recovery.
    const sweep=new T.InstancedBufferAttribute(new Float32Array(marks.length*2),2);
    grass.geometry.setAttribute('aSweep',sweep);
    let activeUntil=0;
    function brush(from,to,time){
      const dx=to.x-from.x,dy=to.y-from.y,d2=dx*dx+dy*dy;
      if(d2<1)return;
      const {x:w,y:h}=uniforms.uSize.value, focal=h*.5/Math.tan(21*Math.PI/180);
      const reach=Math.min(98,Math.max(56,w*.073)),distance=Math.sqrt(d2);
      const force=Math.min(1,.24+distance/38);
      let changed=false;
      for(let i=0;i<marks.length;i++){
        const {root,style}=marks[i],depth=root[1],kind=style[0],x=root[0]*w;
        if(depth>48 || x<Math.min(from.x,to.x)-reach || x>Math.max(from.x,to.x)+reach)continue;
        const horizon=uniforms.uApex.value+(x-uniforms.uCenter.value)**2/(2*uniforms.uRadius.value);
        const perspective=Math.min(230,focal/depth);
        let y=horizon+focal*1.45/depth-perspective*(.09+root[2]*.12)*style[1]*.5;
        if(kind===2)y=horizon+focal*1.45/depth-perspective*(.16+root[2]*.18);
        if(kind===3)y=h*(.98+root[3]*.14-root[2]*.05);
        const t=Math.max(0,Math.min(1,((x-from.x)*dx+(y-from.y)*dy)/d2));
        const sx=x-from.x-t*dx, sy=y-from.y-t*dy;
        const weight=1-(sx*sx+sy*sy*1.5)/(reach*reach);
        if(weight<=0)continue;
        // Vertical passes part the grass to either side. Distant strokes barely move.
        const direction=(dx+Math.abs(dy)*Math.tanh(sx/22))/distance;
        const strength=kind===0?1.14:kind===2?.72:.38;
        const bend=direction*strength*force*weight*weight*(1-depth/52);
        const old=sweep.getX(i),age=time-sweep.getY(i);
        if(Math.abs(bend)<.015 || (age<.16 && old*bend>0 && Math.abs(old)>Math.abs(bend)))continue;
        sweep.setXY(i,bend,time);
        changed=true;
      }
      if(changed){sweep.needsUpdate=true;activeUntil=time+.8;}
    }
    function resetBrush(){
      if(activeUntil>uniforms.uTime.value){sweep.array.fill(0);sweep.needsUpdate=true;}
      activeUntil=0;
    }

    // Sample the actual observatory triangles once. Each dab follows the building transform.
    const samples=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3(),normal=new T.Vector3();
    station.updateMatrixWorld(true);
    const {wall,roof,trim}=station.userData.surfaces;
    station.traverse(mesh=>{
      if(!mesh.isMesh||mesh.material.isShaderMaterial)return;
      const kind=mesh.material===wall?0:mesh.material===roof?1:mesh.material===trim?2:3;
      const g=mesh.geometry,pos=g.attributes.position,index=g.index;
      mesh.updateMatrix();
      const total=index?index.count:pos.count;
      for(let i=0;i<total;i+=3){
        a.fromBufferAttribute(pos,index?index.getX(i):i).applyMatrix4(mesh.matrix);
        b.fromBufferAttribute(pos,index?index.getX(i+1):i+1).applyMatrix4(mesh.matrix);
        c.fromBufferAttribute(pos,index?index.getX(i+2):i+2).applyMatrix4(mesh.matrix);
        ab.subVectors(b,a);ac.subVectors(c,a);normal.crossVectors(ab,ac);
        const area=normal.length()*.5;normal.normalize();
        // The camera is fixed in front. Keep top faces for the slight viewing angle.
        if(normal.z<-.1||normal.y<-.5)continue;
        const amount=Math.ceil(area*(mobile?.55:.95));
        for(let j=0;j<amount;j++){
          const r=Math.sqrt(random()),s=random();
          const point=a.clone().multiplyScalar(1-r).addScaledVector(b,r*(1-s)).addScaledVector(c,r*s);
          samples.push({root:[point.x,point.y,point.z,random()],style:[kind,random(),random(),random()],normal:normal.toArray()});
        }
      }
      mesh.visible=false;
    });
    // Three cypresses share the station's brush pass and stay rooted in its local space.
    // Curved, upward strokes follow each crown, with a few loose tips along the edges.
    for(const [x,height,width,lean] of [[-47,34,4.7,1.7],[36,44,5.8,-1.3],[49,30,4.3,1]]){
      for(let i=0;i<192;i++){
        const t=(i+random())/192, side=i%4===0 ? (random()-.5)*.52 : random()*2-1;
        const bend=lean*t*t + .68*Math.sin(t*9+x)*t;
        const radius=width*Math.pow(1-t, .52)*(.65+.55*Math.sin(t*Math.PI))*(1+.12*Math.sin(18*t+x));
        const stroke=.65+random()*.65;
        const tilt=-side*.28+.12*Math.cos(t*9+x)+(random()-.5)*.24;
        const light=.48-.32*side+.18*t+(random()-.5)*.49;
        samples.push({root:[x+bend+side*radius,t*height,-3+random(),random()],
          style:[4,stroke,tilt,random()],normal:[light,t,1]});
      }
    }
    // Paint back faces first; fronts, window recesses and mullions stay readable.
    samples.sort((a,b)=>a.root[2]-b.root[2]);
    const stationMaterial=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,
      vertexShader:`
        attribute vec4 aRoot,aStyle;attribute vec3 aNormal;
        uniform mat4 uStation;uniform vec2 uSize;
        uniform float uPaint,uDay,uReveal;uniform vec3 uSky;
        varying vec2 vBrush;varying vec3 vColor;varying float vSeed,vGrow,vOpacity,vKind;
        void main(){
          vec4 world=uStation*vec4(aRoot.xyz,1.);
          vec4 clip=projectionMatrix*viewMatrix*world;
          vec3 n=normalize(mat3(uStation)*aNormal);
          float appear=smoothstep(aStyle.w*.48,aStyle.w*.48+.35,uPaint);
          float grow=1.;
          float scale=length(uStation[0].xyz);
          float kind=aStyle.x;
          vec2 extent=vec2(1.5+aStyle.y*1.2,.8+aStyle.z*.9)*scale;
          if(kind>2.5)extent*=.65;
          float angle=(aStyle.z-.5)*.45;
          if(kind>.5&&kind<1.5)angle+=atan(n.x,max(.1,n.y))*.35;
          if(kind>3.5){
            extent=vec2(1.65,4.6)*scale*aStyle.y*(1.-.56*aNormal.y);
            angle=aStyle.z;
          }
          vec2 local=position.xy*extent;
          local=mat2(cos(angle),-sin(angle),sin(angle),cos(angle))*local;
          clip.xy+=local/uSize*2.*clip.w;
          float light=.78+.22*max(0.,dot(n,normalize(vec3(-.5,.8,1.))));
          vec3 day=vec3(.55,.70,.89),night=vec3(.26,.29,.33);
          if(kind>.5&&kind<1.5){day=vec3(.40,.58,.82);night=vec3(.32,.36,.41);}
          if(kind>1.5&&kind<2.5){day=vec3(.42,.58,.78);night=vec3(.15,.18,.22);}
          if(kind>2.5){day=vec3(.38,.53,.73);night=vec3(.94,.73,.40);light=1.;}
          if(kind>3.5){
            float tint=clamp(aNormal.x,0.,1.);
            day=mix(vec3(.21,.36,.61),vec3(.57,.74,.95),tint);
            night=mix(vec3(.055,.08,.12),vec3(.24,.30,.37),tint);
            light=1.;
          }
          vec3 color=mix(night,day,uDay)*light*mix(.96,1.04,aStyle.y);
          color=mix(color,mix(vec3(.12,.14,.18),uSky,uDay),.12);
          vColor=color;vOpacity=appear*uReveal*.68*smoothstep(-.03,.10,n.z);
          vBrush=position.xy;vGrow=grow;vSeed=aRoot.w;vKind=0.;gl_Position=clip;
        }`,fragmentShader:brushFragment});
    const paintedStation=new T.Mesh(geometry(samples.flatMap(p=>p.root),samples.flatMap(p=>p.style),samples.flatMap(p=>p.normal)),stationMaterial);
    paintedStation.frustumCulled=false;paintedStation.renderOrder=12;scene.add(paintedStation);

    // Thin paper tooth only inside the painted scene. HTML and the open sky stay untouched.
    const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true});
    const screen=new T.Scene(),camera2D=new T.OrthographicCamera(-1,1,1,-1,0,1);
    const finish=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,
      uniforms:{tScene:{value:target.texture},uSize:uniforms.uSize,uDay:uniforms.uDay,uApex:uniforms.uApex,uRadius:uniforms.uRadius,uCenter:uniforms.uCenter,uSky:uniforms.uSky,uReveal:uniforms.uReveal,uPaint:uniforms.uPaint},
      vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader:`
        uniform sampler2D tScene;uniform vec2 uSize;uniform vec3 uSky;
        uniform float uDay,uApex,uRadius,uCenter,uReveal,uPaint;varying vec2 vUv;
        float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
        void main(){
          vec4 c=texture2D(tScene,vUv);
          vec2 pixel=vec2(vUv.x,1.-vUv.y)*uSize;
          float below=pixel.y-uApex-pow(pixel.x-uCenter,2.)/(2.*uRadius);
          float mist=(1.-smoothstep(-14.,52.,below))*mix(.12,.28,uDay)*uReveal;
          vec3 sky=mix(vec3(.025,.032,.045),uSky,uDay);
          vec3 color=c.rgb/max(c.a,.001);
          color=mix(color,sky,mist);
          float grain=hash(floor(pixel*1.3))-.5;
          float paper=sin(pixel.x*.68+sin(pixel.y*.41))*sin(pixel.y*.77);
          color+=(grain*.012+paper*.004)*smoothstep(0.,.9,uPaint)*uReveal;
          gl_FragColor=vec4(color,c.a*(1.-mist));
        }`});
    screen.add(new T.Mesh(new T.PlaneGeometry(2,2),finish));
    let width=0,height=0;
    return {
      brush,resetBrush,
      update({w,h,apex,radius,center,reveal,time,isDay=false,paint=1}){
        uniforms.uDay.value=isDay?1:0;
        uniforms.uSky.value.set(getComputedStyle(document.documentElement).getPropertyValue('--k0').trim()||'#dce5f3');
        uniforms.uSize.value.set(w,h);uniforms.uApex.value=apex;uniforms.uRadius.value=radius;
        uniforms.uCenter.value=center;uniforms.uReveal.value=reveal;uniforms.uTime.value=time;uniforms.uPaint.value=paint;
        station.updateMatrixWorld(true);uniforms.uStation.value.copy(station.matrixWorld);
        if(w!==width||h!==height){width=w;height=h;const ratio=renderer.getPixelRatio();target.setSize(Math.round(w*ratio),Math.round(h*ratio));}
      },
      render(camera){
        renderer.setRenderTarget(target);renderer.clear();renderer.render(scene,camera);
        renderer.setRenderTarget(null);renderer.clear();renderer.render(screen,camera2D);
      }
    };
  };
})();
