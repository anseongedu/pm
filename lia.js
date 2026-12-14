/* 피어나는 날들 · 리아
   A single, shared character stage. Rest coordinates are measured on each
   original painting. The same projected skeleton feeds WebGL and Canvas 2D. */
'use strict';
const Lia = (() => {
 const {sin,cos,exp,sqrt,abs,min,max,PI}=Math;
 const mix=(a,b,t)=>a+(b-a)*t;
 const sat=t=>min(1,max(0,t));
 function ease(a,b,x){const f=sat((x-a)/(b-a));return f*f*(3-2*f)}
 const band=(a,b,c,d,x)=>ease(a,b,x)*ease(d,c,x);
 const bell=(x,w)=>exp(-((x/w)**2));
 const dome=(x,y)=>sqrt(.03+max(0,1-x*x-y*y));
 // Old illustrations have different poses, accessories, margins and proportions.
 // Eye centres relative to the face axis, shoulder line, waist, torso axis,
 // arm freedom (a book, cake or telescope is held still), eye opening.
 const old={
  20:[-16.5,79,9.5,69,126,207,11,.47,1],
  21:[-16,81,10.5,71,129,210,12,.47,1],
  22:[-16.5,74,9,65,124,205,-1,.68,1],
  23:[-16,74.5,9.5,66,125,204,-1,.68,1],
  26:[-16,85,9,77,139,212,11,.14,.84],
  27:[-15.5,85.5,9.5,77.5,139,212,11,.14,.84],
  28:[-16,85,9.5,77,138,222,11,.58,.82],
  29:[-16.5,85.5,8.5,77.5,138,222,11,.58,.82],
  30:[-15,84,9.5,76,137,216,10,.18,.88],
  31:[-17,85.5,8,77,138,215,10,.18,.88],
  32:[-16,85.5,10,76,139,226,12,.43,.8],
  33:[-16.5,86,10,76,139,226,12,.43,.8],
  34:[-16,87,9.5,78,141,228,9,.1,.76],
  35:[-16.5,87,8.5,78,141,228,9,.1,.76],
  36:[-16.5,85,9,76,141,224,11,.66,.83],
  37:[-16.5,85,9,76,141,224,11,.66,.83],
  38:[-13.5,75,10.4,68,130,216,12,.72,.79],
  39:[-12.5,74,11,67.5,129,216,12,.72,.79],
  40:[-15.5,75,8,68,129,216,10,.7,.78],
  41:[-14.5,74.5,8.5,67.5,129,216,10,.7,.78],
  42:[-13.5,74.5,9.5,68,128,215,11,.68,.8],
  43:[-14.5,74,8.5,67.5,128,215,11,.68,.8],
  44:[-15.5,66.5,8.5,60,120,210,11,.9,.9],
  45:[-15,65,9,58,118,207,11,.9,.9],
  46:[-19,66,4,60.5,120,213,6,.9,.91],
  47:[-19,64.5,4.5,58.5,118,211,6,.9,.91],
  48:[-15,66,9,60,119,207,12,.25,.92],
  49:[-14,65,9.5,58.5,117,205,12,.25,.92]
 };
 // Precise left/right registration of the HD plates (pixels at 512 x 1536).
 const offsets=[
  [2,1,2,1],[2,1,1,1],[2,1,1,1],[1,1,1,1],[-5,1,-4,1],[1,1,2,1],
  [1,1,1,1],[0,1,0,1],[2,1,1,1],[1,0,1,1],[1,1,1,1],[1,1,1,1],
  [2,1,1,1],[1,1,1,1],[2,1,1,1],[1,1,1,1],[2,1,1,1],[2,1,1,1],
  [2,1,1,1],[2,1,1,1]
 ];
 offsets[24]=[2,1,1,1];offsets[25]=[1,1,1,1];
 offsets.length=50;
 offsets.push([2,1,1,1],[2,0,1,1],[2,1,1,1],[1,1,1,1],[0,1,-1,1],[-1,1,-2,1],
  [0,0,1,0],[1,0,1,0],[1,-1,1,-1],[1,-1,1,-1],[2,1,1,1],[1,0,1,1],
  [2,1,1,1],[1,0,1,1],[0,-1,1,-1],[0,-1,1,-2],[1,0,0,1],[1,0,0,1],
  [1,0,1,1],[1,0,0,1],[1,1,1,1],[1,1,1,1],[1,1,0,1],[0,1,0,0],
  [1,1,1,1],[1,1,0,1],[-1,0,-1,-1],[-2,0,-3,-1],[0,0,0,0],[-1,0,-1,0]);
 const faces=[[2,2,2,2,1],[3,2,2,1,.67],[3,1,2,1,.75],[2,1,1,1,1]];
 // shoulder, waist, small pendant or ribbon, sleeve weight for each HD outfit
 const tailoring=[
  [294,547,346,.63],[292,560,0,.35],[291,560,0,.36],[292,528,331,1],
  [299,523,331,1],[294,563,354,.96],[295,560,340,.52],[296,532,0,1],
  [291,539,339,1],[292,500,321,.66],null,null,[297,504,389,.87],
  ...Array(12),[292,528,339,.3],[294,537,336,.98],[292,560,342,.68],
  [296,524,332,1],[291,542,314,.47],[291,550,342,.55],[293,539,0,.49]
 ];
 function anatomy(id,cx,w,h,face){
  const d=old[id],n=id<64?id>>1:[29,30,31,12,25,26,27,28][(id-64)>>1];
  let x1,y1,x2,y2,shoulder,waist,axis,freedom,opening,pendant,sleeve;
  if(d){
   [x1,y1,x2,y2,shoulder,waist,axis,freedom,opening]=d;
   pendant=shoulder+8;sleeve=freedom;
  }else{
   const [a,b,c,e,o=1]=faces[face]||offsets[id];
   x1=-39.6+a;x2=16.2+c;y1=160.2+b;y2=146.1+e;opening=o;
   [shoulder,waist,pendant,sleeve]=tailoring[n];
   axis=n===28?(id>=78?20:11):n===27?15:17;
   freedom=n===27?.72:.96;
  }
  const eyes=[[cx+x1,y1],[cx+x2,y2]];
  const unit=(x2-x1)/55.8;
  return {id,n,w,h,cx,eyes,unit,opening,axis:cx+axis,shoulder,waist,pendant,sleeve,freedom,
    old:!!d,eyeY:(y1+y2)/2,eyeX:(x1+x2)/2+cx,lock:n===11?.75:n===19?.88:1};
 }
 // Time is continuous across outfit and camera changes. No frame counter drives the motion.
 function inhale(t){
  const cycle=4.48,u=t-cycle*Math.floor(t/cycle);
  if(u<1.79)return .5-.5*cos(PI*u/1.79);
  if(u>=4.29)return 0;
  const x=(u-1.79)/2.5;
  return .5+.5*cos(PI*(x+.27*x*(1-x)));
 }
 function rhythm(t,strength){
  const clock=t+.117*sin(t*.48)+.053*sin(t*.193);
  const phase=clock*(2*PI/4.48),amp=strength*(.97+.049*sin(.63*t)+.025*cos(.93*t));
  const breath=delay=>(inhale(clock-delay)-.47)*amp;
  const core=breath(0),shoulder=breath(.062),skull=breath(.13),sleeve=breath(.14),
   elbow=breath(.178),trinket=breath(.094),tips=breath(.287);
  const wind=amp*(.74*sin(phase-.56)+.26*sin(phase*2+.94));
  const back=core*.029,bend=.0012*sin(phase-.78)*amp;
  const pitch=-.0062*skull+.0008*amp*sin(phase+.4);
  const roll=.0048*skull+.0012*amp*sin(phase-.25),yaw=.0031*amp*sin(phase-.13);
  const arm=.0022*elbow+.00082*wind;
  return {core,shoulder,skull,sleeve,elbow,trinket,tips,wind,
    bx:sin(back),bc:cos(back),bz:sin(bend),bd:cos(bend),az:sin(arm),ac:cos(arm),
    hx:sin(pitch),hc:cos(pitch),hy:sin(yaw),hd:cos(yaw),hz:sin(roll),he:cos(roll)};
 }
 // Local frame at the clavicles. The head and torso each have a different scale
 // on older plates. Project the rest surface back onto the artwork exactly.
 const F=1970;
 function joint(a,u,v){
  const sy=(a.waist-a.shoulder)/224,sx=(a.h/1536),scale=a.unit;
  const x=(u-a.axis)/sx,y=(v-a.shoulder)/sy;
  const px=(u-a.eyeX)/scale,py=(v-a.eyeY)/scale;
  const side=abs(x),sign=x<0?-1:1;
  const head=1-ease(53,103,py);
  const line=-83-24*bell(y-81,49)-7*bell(y-9,18);
  const hair=(1-ease(29,59,abs(x-line)+19*ease(121,195,y)))*band(-96,-42,169,212,y)*a.lock;
  const end=hair*ease(-47,169,y);
  const armAxis=99+8*ease(4,90,y)-15*ease(110,224,y)+.27*max(0,y-224);
  const arm=ease(armAxis-14,armAxis+13,side)*ease(-36,46,y)*(1-.86*hair);
  const collar=bell(y-11,84)*ease(38,123,side);
  const blouse=band(-97,-40,59,224,y);
  const pin=1-ease(186,234,y);
  const pendant=a.pendant?bell(x-2,24)*bell((v-a.pendant)/sx,24):0;
  const ears=bell(px+42,12)*bell(py-52,19)+bell(px-65,14)*bell(py-34,20);
  const neck=29+26*dome(x/53,(y+56)/102);
  const skull=26+77*dome(px/106,(py+26)/123)+5*bell(px,27)*bell(py-24,29);
  const chest=1+88*dome(x/124,(y-82)/207);
  const limb=24+32*dome((side-armAxis-26)/50,(y-143)/255);
  let Z=mix(mix(neck,chest,ease(-52,51,y)),skull,head);
  Z=mix(Z,limb,arm)+pendant*9+hair*18;
  const inv=1-Z/F,X=x*inv,Y=y*inv;
  const fixed=1-ease(144,457,y);
  return {x,y,X,Y,Z,head,arm,sign,collar,blouse,pin,pendant,ears,
   follow:hair*(1-ease(-66,123,y)),end,
   reach:ease(5,310,y),loose:fixed*a.freedom,
   cuff:ease(40,152,y)*band(1,82,151,203,y)*a.sleeve,
   anchorX:(a.eyeX-a.axis)/sx,anchorY:(a.eyeY-a.shoulder+62*scale)/sy};
 }
 // Rotate the upper spine about the waist, lift the clavicles, then solve
 // the hanging arms using the transformed shoulder pivots. The head rotates
 // about the base of the skull. Hair roots follow it, tips lag the torso.
 function project(p,b,out,at,dx,dy){
  const {X,Y,Z,sign:s}=p;
  const ax=Y-224,az=Z+51,ay=ax*b.bc-az*b.bx;
  const tx=X*b.bd-ay*b.bz+X*.018*b.core;
  const ty=224+X*b.bz+ay*b.bd-1.45*b.core;
  const tz=ax*b.bx+az*b.bc-51+(6.6+3*p.blouse)*b.core;
  let x=mix(X,tx,p.pin)+s*p.collar*.72*b.shoulder;
  let y=mix(Y,ty,p.pin)-p.collar*2.18*b.shoulder;
  let z=mix(Z,tz,p.pin);
  if(p.arm){
   const sh=s*119,sw=-205*b.bc-81*b.bx;
   const mx=sh*b.bd-sw*b.bz+s*2.6*b.shoulder,my=224+sh*b.bz+sw*b.bd-3.54*b.shoulder;
   const mz=-205*b.bx+81*b.bc-51+6.2*b.shoulder;
   const armX=mx+(X-sh)*b.ac-s*(Y-19)*b.az+s*(p.reach*.9*b.elbow+p.cuff*(.91*b.sleeve+.62*b.wind));
   const armY=my+s*(X-sh)*b.az+(Y-19)*b.ac+p.reach*3.35*b.elbow+p.cuff*(1.54*(b.shoulder-b.sleeve)+.49*b.wind);
   x=mix(x,mix(X,armX,p.loose),p.arm);
   y=mix(y,mix(Y,armY,p.loose),p.arm);
   z=mix(z,Z+(mz-30)*p.loose,p.arm);
  }
  if(p.head||p.follow){
   const xx=X-p.anchorX,yy=Y-p.anchorY,zz=Z-23;
   const wy=yy*b.hc-zz*b.hx,wz=yy*b.hx+zz*b.hc,wx=xx*b.hd+wz*b.hy;
   const headX=p.anchorX+wx*b.he-wy*b.hz+.28*b.wind+p.ears*(.49*b.wind-.2*b.tips);
   const headY=p.anchorY+wx*b.hz+wy*b.he-2*b.skull;
   const headZ=23-xx*b.hy+wz*b.hd-1.08*b.skull;
   const k=p.head+(1-p.head)*p.follow;
   x=mix(x,headX,k);y=mix(y,headY,k);z=mix(z,headZ,k);
  }
  x+=p.end*(2.14*b.wind-1.52*b.tips)+p.pendant*(.3*b.wind+.26*b.trinket);
  y+=p.end*(-2.5*b.tips-.21*b.wind)+p.pendant*2.84*(b.core-b.trinket);
  z+=p.end*2.4*b.tips;
  const d=F/(F-z);
  out[at]=(x*d-p.x)*dx;
  out[at+1]=(y*d-p.y)*dy;
 }
 function skeleton(a,W,H){
  const nx=Math.ceil(a.w*1536/a.h/11),ny=70;
  const stride=nx+1,count=stride*(ny+1);
  const uv=new Float32Array(count*2),shift=new Float32Array(count*2);
  const points=[],tri=new Uint16Array(nx*ny*6);
  const moving=min(.69,(a.shoulder+(a.waist-a.shoulder)*2.12)/a.h);
  const dx=a.h/1536*W/a.w,dy=(a.waist-a.shoulder)/224*H/a.h;
  let i=0,j=0;
  for(let r=0;r<=ny;r++)for(let c=0;c<=nx;c++,i++){
   const u=c/nx,v=r===ny?1:r*moving/(ny-1);
   uv[2*i]=u;uv[2*i+1]=v;
   if(r<ny-1)points.push(joint(a,u*a.w,v*a.h));
   if(r===ny||c===nx)continue;
   tri[j++]=i;tri[j++]=i+1;tri[j++]=i+stride;
   tri[j++]=i+1;tri[j++]=i+stride+1;tri[j++]=i+stride;
  }
  function pose(beat){
   for(let k=0;k<points.length;k++)project(points[k],beat,shift,2*k,dx,dy);
  }
  return {W,H,uv,shift,tri,nx,ny,moving,pose};
 }
 // Curves follow the two different eye contours, not a mirrored stamp.
 const upper=[
  [162.4,162.35,159.7,157.15,155.4,154.48,154.23,154.28,155.15,157.12,160.3],
  [154.5,148.55,145.17,142.55,141,140.35,140.41,141.76,143.15,144.35,144.43]
 ];
 const lower=[
  [162.4,162.8,164.1,165.5,166.25,166.16,165.94,165,163.75,162.4,160.3],
  [154.5,153.5,152.4,152,152,151.9,150.98,149.27,147.46,145.4,144.43]
 ];
 function line(values,v){
  const z=sat(v)*10,k=min(9,Math.floor(z)),t=z-k;
  const a=values[max(0,k-1)],b=values[k],c=values[k+1],d=values[min(k+2,10)];
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));
 }
 function eyeArea(a,w,h){
  const dx=w/a.w,dy=h/a.h;
  const x=max(0,Math.floor((a.eyes[0][0]-21*a.unit)*dx)),y=max(0,Math.floor((a.eyes[1][1]-18*a.unit)*dy));
  const x2=min(w,Math.ceil((a.eyes[1][0]+21*a.unit)*dx)),y2=min(h,Math.ceil((a.eyes[0][1]+18*a.unit)*dy));
  return {x,y,w:x2-x,h:y2-y,dx,dy};
 }
 // Draw just the two animated lids, from the open lashes to the shut line.
 // Sample shadow/skin above and below each eye from the original texture.
 function eyelids(a,r,data,t,out){
  out.set(data);
  if(t===0)return;
  const sx=r.dx*a.unit,sy=r.dy*a.unit;
  const smooth=min(1.7,max(0,1/max(.09,sy)-1)*.28);
  for(let e=0;e<2;e++){
   const cx=a.eyes[e][0]*r.dx-r.x,cy=a.eyes[e][1]*r.dy-r.y;
   const wide=a.old?32.5:31.9;
   const offset=e?146.1:160.2;
   const oldTilt=a.old?((a.eyes[1][1]-a.eyes[0][1])/a.unit+14.1)/55.8:0;
   for(let i=max(0,Math.floor(cx-19*sx));i<min(r.w,Math.ceil(cx+19*sx));i++){
    const h=(i+.5-cx)/sx,x=.5+h/wide;
    if(x<-.06||x>1.06)continue;
    const z=e?1-x:x,m=sin(PI*sat(x)),base=(e?154.03-9.24*x:162.8-2.5*x)-offset;
    const U=(line(upper[e],x)-offset)*a.opening+h*oldTilt;
    const L=(line(lower[e],x)-offset)*a.opening+h*oldTilt;
    const shut=(base+3.4*m+.32-.66*bell(z,.13))*a.opening+h*oldTilt;
    const edge=mix(U,shut,t),bottom=mix(L,shut,t);
    const ext=band(-.047,.068,.923,1.04,x),opacity=ease(0,.3,t)*ext;
    const width=.84+.51*bell(z-.28,.29)-.25*z+smooth;
    const tip=band(-.07,.07,.903,1.055,x)*ease(.004,.23,t);
    const sample=y=>4*(i+r.w*max(0,min(r.h-1,Math.floor(cy+y*sy))));
    const above=sample(U-4.1),below=sample(L+3.6);
    const glow=bell(z-.46,.41),flick=band(-.056,.014,.09,.28,z)*ease(.005,.23,t);
    const gap=4*max(1,Math.floor(sx*1.25));
    const sampled=k=>(data[above+k]*2+(data[above+k-gap]??data[above+k])+(data[above+k+gap]??data[above+k]))*.25;
    const mid= .14+.25*ease(120,188,sampled(1));
    for(let j=max(0,Math.floor(cy+(U-5)*sy));j<min(r.h,Math.ceil(cy+(L+5)*sy));j++){
     const v=(j+.5-cy)/sy,p=4*(j*r.w+i);
     const skin=band(U-4.9,U-1.5,edge-.36,edge+1.4,v)*opacity;
     const blush=band(bottom-.83,bottom+.41,L+1.15,L+3.2,v)*opacity;
     const shadow=.17*bell(v-edge+1,1.9),light=.19*bell(v-edge+3.5,2.4)*m;
     const crease=.112*bell(v-U-2.2*t,1),rosy=.83*bell(v-L-.63,.79);
     const lash=min(1,1.36*bell((v-edge)/width,1.25))*tip;
     const accent=flick*bell(v-(edge-.68+3*z),.68+smooth);
     for(let k=0;k<3;k++){
      const shade=k===0?128:k===1?69:54;
      const tone=k===0?216+37*glow:k===1?136+66*glow:109+66*glow;
      const tint=k===0?251-16*rosy:k===1?192-41*rosy:167-35*rosy;
      let color=mix(tone,sampled(k),mid);
      color=mix(mix(mix(color,shade,shadow),241,light),shade,crease);
      const under=mix(tint,data[below+k],.43);
      const pixel=mix(mix(data[p+k],under,blush),color,skin);
      const ink=k===0?76:k===1?33:27;
      out[p+k]=mix(pixel,ink,max(lash,accent));
     }
    }
   }
  }
 }
 function expressions(a,base){
  const r=eyeArea(a,base.width,base.height);
  const g=base.getContext('2d'),raw=g.getImageData(r.x,r.y,r.w,r.h);
  const frames=[raw];
  return {r,get(index){
   if(!frames[index]){
    const patch=g.createImageData(r.w,r.h);
    eyelids(a,r,raw.data,index/10,patch.data);
    frames[index]=patch;
   }
   return frames[index];
  }};
 }
 // Single shared GL context, one static full-colour texture. During a blink
 // only the small patch at the eyes changes. Never re-encode the painting.
 function gpu(canvas){
  const gl=canvas.getContext('webgl',{alpha:true,depth:false,stencil:false,
   antialias:false,premultipliedAlpha:true,powerPreference:'low-power'});
  if(!gl)throw Error('WebGL unavailable');
  function shader(type,src){
   const obj=gl.createShader(type);
   gl.shaderSource(obj,src);gl.compileShader(obj);
   if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
   return obj;
  }
  const program=gl.createProgram();
  const vs=shader(gl.VERTEX_SHADER,`
   attribute vec2 rest;
   attribute vec2 offset;
   uniform vec2 texel;
   varying vec2 uv;
   void main(){
    vec2 p=rest+offset*texel;
    gl_Position=vec4(2.*p.x-1.,1.-2.*p.y,0.,1.);
    uv=rest;
   }`);
  const fs=shader(gl.FRAGMENT_SHADER,`
   #ifdef GL_FRAGMENT_PRECISION_HIGH
   precision highp float;
   #else
   precision mediump float;
   #endif
   uniform vec2 texel;
   uniform sampler2D painting;
   uniform float moving;
   varying vec2 uv;
   void main(){
    vec4 color=texture2D(painting,uv);
    if(uv.y<moving && color.a>.92){
     // Reconstruct contrast only on subpixel movement, never on the silhouette.
     vec2 f=fract(uv/texel-0.5);
     vec2 gain=.56*f*(1.-f);
     vec2 dx=vec2(texel.x,0.),dy=vec2(0.,texel.y);
     vec4 e=2.*color-texture2D(painting,uv+dx)-texture2D(painting,uv-dx);
     vec4 n=2.*color-texture2D(painting,uv+dy)-texture2D(painting,uv-dy);
     if(abs(e.a)+abs(n.a)<.07){
      color.rgb+=clamp(gain.x*e.rgb+gain.y*n.rgb,vec3(-.047),vec3(.043));
     }
    }
    gl_FragColor=color;
   }`);
  gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.deleteShader(vs);gl.deleteShader(fs);
  gl.useProgram(program);
  const tex=gl.createTexture(),T=gl.TEXTURE_2D,B=gl.ARRAY_BUFFER,E=gl.ELEMENT_ARRAY_BUFFER;
  gl.bindTexture(T,tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  function attribute(name){
   const buffer=gl.createBuffer(),attr=gl.getAttribLocation(program,name);
   gl.bindBuffer(B,buffer);gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0);
   return buffer;
  }
  const uv=attribute('rest'),shift=attribute('offset'),indices=gl.createBuffer();
  const texel=gl.getUniformLocation(program,'texel'),moving=gl.getUniformLocation(program,'moving');
  const maximum=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  return {canvas,rate:30,attach(base,m){
   if(max(m.W,m.H)>maximum||gl.isContextLost())throw Error('Surface exceeds WebGL limit');
   canvas.width=m.W;canvas.height=m.H;gl.viewport(0,0,m.W,m.H);
   gl.uniform2f(texel,1/m.W,1/m.H);gl.uniform1f(moving,m.moving);
   gl.bindBuffer(E,indices);gl.bufferData(E,m.tri,gl.STATIC_DRAW);
   gl.bindBuffer(B,uv);gl.bufferData(B,m.uv,gl.STATIC_DRAW);
   gl.bindBuffer(B,shift);gl.bufferData(B,m.shift,gl.DYNAMIC_DRAW);
   gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,base);
   if(gl.getError()!==gl.NO_ERROR)throw Error('Texture unavailable');
  },paint(m,patch,r){
   if(patch)gl.texSubImage2D(T,0,r.x,r.y,gl.RGBA,gl.UNSIGNED_BYTE,patch);
   gl.bufferSubData(B,0,m.shift);
   gl.clear(gl.COLOR_BUFFER_BIT);
   gl.drawElements(gl.TRIANGLES,m.tri.length,gl.UNSIGNED_SHORT,0);
  }};
 }
 // Software fallback. Interpolate inverse surface coordinates across each grid
 // cell, not separately clipped triangles (which leave bright diagonal seams).
 // Packed two-channel fixed-point interpolation keeps this path allocation-free.
 const mask=0xff00ff;
 function blend(a,b,f){
  const t=256-f;
  const rb=((((a&mask)*t+(b&mask)*f)>>>8)&mask);
  const ga=((((a>>>8)&mask)*t+((b>>>8)&mask)*f)&0xff00ff00);
  return rb|ga;
 }
 function buffer(base,m,src,dst){
  const {nx,ny,W:w,H:h,moving,shift:d}=m;
  const gx=w/nx,gy=h*moving/(ny-1),row=2*(nx+1);
  const height=min(h,Math.ceil(h*moving)),left=new Int32Array(height),right=new Int32Array(height);
  // The lower half stays exactly as painted. Dilate RGB under alpha edges.
  for(let y=0;y<height;y++){
   let l=w,r=0;
   for(let x=0,i=y*w;x<w;x++,i++){
    if(src[i]>>>24){l=min(l,x);r=x+1;continue}
    if(!x||!y||x+1===w)continue;
    let near=src[i-1]>>>24?src[i-1]:src[i+1]>>>24?src[i+1]:src[i-w]>>>24?src[i-w]:src[i+w];
    src[i]=near&0xffffff;
   }
   left[y]=l;right[y]=r;
  }
  const spans=[];
  for(let y=0;y<height;y++){
   let l=w,r=0;
   for(let z=max(0,y-8);z<min(height,y+9);z++){
    l=min(l,left[z]);r=max(r,right[z]);
   }
   spans.push([max(0,~~((l-8)/gx)),min(nx,Math.ceil((r+8)/gx))]);
  }
  const xEnds=new Int32Array(nx+1);
  for(let k=0;k<=nx;k++)xEnds[k]=Math.round(k*gx);
  function projectFrame(){
   for(let y=0;y<height;y++){
    const q=(y+.5)/gy,j=min(ny-2,q|0),v=min(1,q-j);
    const l=spans[y][0],r=spans[y][1];
    let k=j*row+2*l;
    let ax=mix(d[k],d[k+row],v),ay=mix(d[k+1],d[k+row+1],v);
    for(let i=l;i<r;i++){
     k+=2;
     const bx=mix(d[k],d[k+row],v),by=mix(d[k+1],d[k+row+1],v);
     const dx=(ax-bx)/gx,dy=(ay-by)/gx;
     const start=xEnds[i],end=xEnds[i+1];
     const f=start+.5-i*gx;
     let u=start-ax+dx*f,p=y-ay+dy*f;
     for(let x=start,o=y*w+start;x<end;x++,o++,u+=1+dx,p+=dy){
      if(u<0||p<0||u>=w-1||p>=h-1){dst[o]=0;continue}
      const ix=u|0,iy=p|0,fu=((u-ix)*256+.5)|0,fv=((p-iy)*256+.5)|0;
      const t=iy*w+ix;
      dst[o]=blend(blend(src[t],src[t+1],fu),blend(src[t+w],src[t+w+1],fu),fv);
     }
     ax=bx;ay=by;
    }
   }
  }
  return {height,projectFrame};
 }
 function software(canvas){
  const g=canvas.getContext('2d',{alpha:true});
  let input,pixels,frame;
  return {canvas,rate:24,attach(base,m){
   canvas.width=m.W;canvas.height=m.H;
   const image=base.getContext('2d').getImageData(0,0,m.W,m.H);
   input=new Uint32Array(image.data.buffer);pixels=g.createImageData(m.W,m.H);
   pixels.data.set(image.data);g.putImageData(image,0,0);
   frame=buffer(base,m,input,new Uint32Array(pixels.data.buffer));
  },paint(m,patch,r){
   if(patch){
    const data=new Uint32Array(patch.data.buffer);
    for(let j=0;j<r.h;j++)input.set(data.subarray(j*r.w,(j+1)*r.w),(r.y+j)*m.W+r.x);
   }
   frame.projectFrame();
   g.putImageData(pixels,0,0,0,0,m.W,frame.height);
  }};
 }
 let renderer=null,actor=null,raf=0,previous=0,stamp=0,wait=0;
 let elapsed=.62,nextBlink=2.95,duration=1,reply=-10;
 let visible=true,lowPower=false;
 const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const e of entries)if(e.target===actor?.layer){
   visible=e.isIntersecting;
   resume();
  }
 }):null;
 function stop(){
  if(raf)cancelAnimationFrame(raf);
  if(wait)clearTimeout(wait);
  raf=wait=previous=stamp=0;
 }
 function unmount(){
  stop();observer?.disconnect();
  if(actor){
   actor.layer.classList.remove('alive');
   renderer?.canvas.remove();
   actor=null;
  }
 }
 function resume(){
  stop();
  if(actor&&visible&&!document.hidden)raf=requestAnimationFrame(frame);
 }
 function schedule(){
  if(!actor||!visible||document.hidden)return;
  if(!actor.strength&&nextBlink>elapsed+.12){
   const ms=(nextBlink-elapsed-.06)*1000;
   wait=setTimeout(()=>{wait=0;elapsed=nextBlink-.04;previous=stamp=0;raf=requestAnimationFrame(frame)},ms);
  }else raf=requestAnimationFrame(frame);
 }
 function frame(time){
  raf=0;
  if(!actor?.layer.isConnected)return unmount();
  if(document.hidden||!visible)return;
  const step=1000/renderer.rate;
  if(stamp&&time-stamp<step-.85){schedule();return}
  if(previous)elapsed+=min(.09,max(0,time-previous)/1000);
  previous=time;
  stamp=stamp&&time-stamp<step*2?stamp+step:time;
  try{
   paint();
  }catch{
   return fallback();
  }
  schedule();
 }
 function paint(){
  const {mesh,expression,blink,strength,layer}=actor;
  if(elapsed>nextBlink+.33*duration){
   nextBlink=elapsed+2.95+Math.random()*3.35;duration=.89+.21*Math.random();
  }
  const t=(elapsed-nextBlink)/duration;
  const lid=blink?Math.round(10*band(0,.098,.145,.305,t)):0;
  const patch=lid===actor.lid?null:expression.get(lid);
  actor.lid=lid;
  if(strength){
   const beat=rhythm(elapsed,strength);
   const dt=elapsed-reply;
   if(dt>=0&&dt<1.05){
    const d=band(0,.32,.41,1.04,dt)*strength;
    const pitch=Math.asin(beat.hx)-.017*d;
    beat.hx=sin(pitch);beat.hc=cos(pitch);beat.skull-=1.06*d;
   }
   mesh.pose(beat);
  }
  renderer.paint(mesh,patch,expression?.r);
  if(!layer.classList.contains('alive'))layer.classList.add('alive');
 }
 function fallback(){
  const previous=actor;
  unmount();
  if(!previous||lowPower)return;
  lowPower=true;renderer=null;
  mount(previous.layer,previous.settings);
 }
 function create(){
  const canvas=document.createElement('canvas');
  canvas.className='characterCanvas';canvas.setAttribute('aria-hidden','true');
  if(!lowPower){
   try{
    const output=gpu(canvas);
    canvas.addEventListener('webglcontextlost',e=>{
     e.preventDefault();
     if(renderer===output){if(actor)fallback();else{renderer=null;lowPower=true}}
    });
    return output;
   }catch{lowPower=true;return create()}
  }
  return software(canvas);
 }
 function mount(layer,settings){
  const base=layer?.querySelector('canvas.still');
  const strength=settings.motion?[0,.54,1][settings.breath]:0;
  const blink=settings.motion&&settings.blink;
  if(!base||(!strength&&!blink))return unmount();
  if(layer===actor?.layer&&base===actor.base&&strength===actor.strength&&blink===actor.blink)return;
  unmount();
  visible=true;
  actor={layer,base,strength,blink,lid:0,settings};
  try{
   if(!renderer)renderer=create();
   const id=Number(layer.dataset.pose),f=Number(layer.dataset.face);
   const [w,h,,,cx]=artBounds[id>>1][id&1];
   const a=anatomy(id,cx,w,h,f);
   actor.mesh=skeleton(a,base.width,base.height);
   actor.expression=blink?expressions(a,base):null;
   renderer.attach(base,actor.mesh);
   layer.append(renderer.canvas);
   paint();
   observer?.observe(layer);
   resume();
  }catch{fallback()}
 }
 function tryBlink(){
  if(!actor?.blink)return;
  nextBlink=elapsed+.39;
  resume();
 }
 function greet(){
  if(actor?.strength&&elapsed-reply>1.2)reply=elapsed;
 }
 document.addEventListener('visibilitychange',resume);
 window.addEventListener('pagehide',stop);
 window.addEventListener('pageshow',resume);
 return {mount,greet,tryBlink};
})();
