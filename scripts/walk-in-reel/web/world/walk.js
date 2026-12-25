const $=i=>document.getElementById(i),stage=$('stage'),track=$('track'),go=$('go'),see=$('see'),lines=[...document.querySelectorAll('.line')],cv=$('view'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const DATA=/*DATA*/,ASP=16/9,gl=cv.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'high-performance'});
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=(a,b,x)=>(x=clamp((x-a)/(b-a)),x*x*x*(x*(6*x-15)+10)),lerp=(a,b,t)=>a+(b-a)*t;
const line=(P,x)=>{if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0])return lerp(P[i-1][1],P[i][1],(x-P[i-1][0])/(P[i][0]-P[i-1][0]));return P.at(-1)[1]};
/* one world, in eye heights: the path runs from z 0 to the lawn, the rose wall stands on the right, the library is behind its door */
const M=3.2,XW=2.75,ZW=6.24,DU=.721,DZ=ZW-(DU-.5)*ASP,HZ=ZW-(.604-.5)*ASP,DW=.234*ASP,DT=.10-.5,DB=.90-.5,RS=1.1,RC=.53;
const wallZ=u=>ZW-(u-.5)*ASP,roomP=(u,v,Z)=>[XW+Z*RS,(v-.46)*Z*RS,DZ-(u-RC)*ASP*Z*RS];
// where you are at each moment: time, x, z, turn in degrees
const KEYS=[[0,0,0,0],[.12,0,.75,0],[.24,.01,1.9,0],[.35,.06,3.15,1],[.45,.30,4.28,8],[.545,.74,5.12,31],[.63,1.14,5.60,64],[.71,1.46,5.80,86],[.77,1.70,DZ,90],[.83,2.06,DZ,90],[.90,2.66,DZ,90],[.955,3.08,DZ+.02,90],[1,3.27,DZ+.03,90]];
const curve=c=>{const x=KEYS.map(k=>k[0]),y=KEYS.map(k=>k[c]),n=x.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(y[i+1]-y[i])/(x[i+1]-x[i]);m[0]=c===2?d[0]*.6:d[0];m[n-1]=0;for(let i=1;i<n-1;i++){const a=d[i-1],b=d[i];if(a*b<=0)m[i]=0;else{const h0=x[i]-x[i-1],h1=x[i+1]-x[i],w1=2*h1+h0,w2=h1+2*h0;m[i]=(w1+w2)/(w1/a+w2/b)}}
  return t=>{let i=0;while(i<n-2&&t>x[i+1])i++;const h=x[i+1]-x[i],s=clamp((t-x[i])/h),s2=s*s,s3=s2*s;return y[i]*(2*s3-3*s2+1)+h*m[i]*(s3-2*s2+s)+y[i+1]*(3*s2-2*s3)+h*m[i+1]*(s3-s2)}};
const soft=(f,w)=>t=>{let a=0,b=0;const k=Math.min(w,t,1-t);for(let i=-4;i<=4;i++){const g=Math.exp(-i*i/7);a+=g*f(clamp(t+i/4*k));b+=g}return a/b},CX=soft(curve(1),.035),CZ=soft(curve(2),.035),CY=soft(curve(3),.05);
const VS=`#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec2 uv;layout(location=2) in vec3 n;out vec2 t;out vec3 N,W;out float D;
uniform vec3 cam;uniform vec4 lens;uniform vec2 yaw;uniform vec4 hinge;
void main(){t=uv;vec3 q=p,m=n;if(hinge.w!=0.){float c=cos(hinge.w),s=sin(hinge.w);q.xz-=hinge.xy;q.xz=vec2(q.x*c-q.z*s,q.x*s+q.z*c)+hinge.xy;m.xz=vec2(m.x*c-m.z*s,m.x*s+m.z*c);}
  N=m;W=q;vec3 r=q-cam;float f=r.z*yaw.x+r.x*yaw.y,x=r.x*yaw.x-r.z*yaw.y;D=f;
  gl_Position=vec4((x-lens.z*f)*2.*lens.x/lens.y,-(r.y-lens.w*f)*2.*lens.x,f*1.0001-.04,f);}`;
const FS=`#version 300 es
precision highp float;in vec2 t;in vec3 N,W;in float D;out vec4 o;uniform sampler2D img;uniform int mode;uniform vec4 a;uniform vec3 cam;uniform float grid,veil;
void main(){vec4 c=texture(img,t);
  if(mode==1){ // the wood, opening towards the light
    vec2 d=(t-vec2(.482,.60))*vec2(1.78,1.);float r=length(d)+max(d.y,0.)*1.5;float k=(a.x*3.-r)/.40;c.a=1.-smoothstep(0.,1.,k);c.a*=1.-a.y;}
  if(mode==2){ // tree trunks: bark, a little light from ahead, then mist
    vec3 n=normalize(N),v=normalize(cam-W);float sun=clamp(n.z*.75-n.y*.35+n.x*.25,0.,1.),rim=pow(1.-abs(dot(n,v)),3.),day=smoothstep(2.6,4.,W.z);
    float w=dot(c.rgb,vec3(.33));vec3 b=mix(vec3(w)*vec3(.62,.72,.44),c.rgb,.45)*(.07+.50*sun+.34*rim);b=mix(b,c.rgb*(.34+.75*sun+.25*rim),day*.85);
    float mist=1.-exp(-max(D-.9,0.)*.21);b=mix(b,vec3(.33,.45,.24),mist*(1.-a.x)*.9);
    c=vec4(b,1.);c.a*=smoothstep(.5,.40,W.y+(w-.4)*.10);c.a*=smoothstep(.12,.3,D);}
  if((mode==0||mode==5||mode==6)&&a.z>0.&&W.x>2.755&&W.z<7.93&&W.z>a.z)discard;   // the garden stops at the wall
  if(mode==3)c.rgb*=a.x;
  if(mode==5){ // gravel, fading into the drive in the photo
    float q=dot(c.rgb,vec3(.33));c.a=smoothstep(.0,.55,W.x-.95-.35*smoothstep(0.,2.,W.z-3.2)+(q-.5)*.5)*smoothstep(7.6,6.,W.z+(q-.5))*smoothstep(3.0,3.5,W.z+(q-.5)*.6);c.rgb*=mix(.62,1.,smoothstep(2.72,2.45,W.x));}
  if(mode==6){ // fallen leaves under the trees, thinning out towards the lawn
    float q=dot(c.rgb,vec3(.33)),e=4.66+4.*smoothstep(1.2,1.4,-W.x/max(W.z-3.2,.05))+4.*smoothstep(2.6,2.9,W.x)+.10*sin(W.x*2.1)+.06*sin(W.x*5.3+1.);c.a=smoothstep(.0,.32,e-W.z+(q-.22)*.7);float sun=smoothstep(2.4,4.2,W.z+.35*sin(W.x*4.)*sin(W.z*5.));c.rgb*=mix(vec3(.45,.62,.36),vec3(1.35,1.42,1.1),sun*.85);c.rgb=mix(c.rgb,vec3(.33,.45,.24),(1.-exp(-max(D-.5,0.)*.30))*(1.-a.x)*.9);}
  if(mode==4){c.rgb*=1.-.85*smoothstep(.97,1.35,t.y);c.rgb*=mix(a.x,1.,smoothstep(0.,1.,a.y));}
  if(mode!=1&&mode!=2&&mode!=4&&veil>0.){float far=smoothstep(1.,7.,D);c.rgb=mix(c.rgb,vec3(.80,.87,.69),clamp(veil*1.7-.7*(1.-far),0.,1.));}
  if(grid>0.){vec2 q=t*(mode==2?vec2(8.,5.):vec2(32.,18.))*(a.w>0.&&mode!=2?a.w:1.),w=fwidth(q),g=abs(fract(q-.5)-.5)/w,k=(1.-smoothstep(.4,1.4,g))*(1.-smoothstep(.10,.34,w));float l=max(k.x,k.y);c.rgb=mix(c.rgb*(1.-.45*grid),vec3(.78,.67,.467),l*.75*grid);}
  if(c.a<.01)discard;o=c;}`;
let pr,U={},ready=0,T={},P={};
const mesh=(verts,ix)=>{const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);[[0,3,0],[1,2,12],[2,3,20]].forEach(([l,n,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,32,o)});gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);return{a,n:ix.length}};
const sheet=(nx,ny,f)=>{const v=[],ix=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const[p,s,t,n]=f(i/nx,j/ny);v.push(...p,s,t,...(n||[0,0,-1]));if(i<nx&&j<ny){const k=j*(nx+1)+i;ix.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)}}return mesh(v,ix)};
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
function wood(){ // real trunks and branches either side of the path
  let s=11;const R=()=>(s=(s*16807)%2147483647)/2147483647,v=[],ix=[];
  const tube=(pts,rad,seg,tw)=>{const b=v.length/8,m=pts.length;let len=0;for(let i=0;i<m;i++){const p=pts[i],q=pts[Math.min(m-1,i+1)],o=pts[Math.max(0,i-1)];let d=[q[0]-o[0],q[1]-o[1],q[2]-o[2]],l=Math.hypot(...d);d=d.map(x=>x/l);let e=Math.abs(d[1])>.9?[1,0,0]:[0,1,0],x=[d[1]*e[2]-d[2]*e[1],d[2]*e[0]-d[0]*e[2],d[0]*e[1]-d[1]*e[0]];l=Math.hypot(...x);x=x.map(a=>a/l);const y=[d[1]*x[2]-d[2]*x[1],d[2]*x[0]-d[0]*x[2],d[0]*x[1]-d[1]*x[0]];if(i)len+=Math.hypot(p[0]-o[0],p[1]-o[1],p[2]-o[2]);
      for(let k=0;k<=seg;k++){const a=k/seg*Math.PI*2,c=Math.cos(a),n=Math.sin(a),lump=1+.13*Math.sin(a*2+tw+i*.28)+.09*Math.sin(a*3-tw*2+i*.5)+.05*Math.sin(a*7+i*.9+tw),r=rad[i]*lump,w=[x[0]*c+y[0]*n,x[1]*c+y[1]*n,x[2]*c+y[2]*n];v.push(p[0]+w[0]*r,p[1]+w[1]*r,p[2]+w[2]*r,k/seg*Math.max(1,Math.round(rad[0]*9)),len*1.05,...w);if(i<m-1&&k<seg){const g=b+i*(seg+1)+k;ix.push(g,g+1,g+seg+1,g+1,g+seg+2,g+seg+1)}}}};
  const branch=(p,d,l,r,dep)=>{const n=dep>1?14:dep?10:7,pts=[p],rad=[r];let q=p,e=d.slice();const c1=(R()-.5)*.16,c2=(R()-.95)*.13;for(let i=1;i<=n;i++){e=[e[0]+(R()-.5)*.36+c1,e[1]+(R()-.5)*.34+c2,e[2]+(R()-.5)*.36];const h=Math.hypot(...e);e=e.map(a=>a/h);q=[q[0]+e[0]*l/n,q[1]+e[1]*l/n,q[2]+e[2]*l/n];pts.push(q);rad.push(r*(1-i/n*.86));if(dep&&i>2&&R()<(dep>1?.62:.55))branch(q,[e[0]+(R()-.5)*1.7,e[1]+(R()-.5)*1.3,e[2]+(R()-.5)*1.5],l*(.42+R()*.2),r*(1-i/n*.86)*.6,dep-1)}tube(pts,rad,dep>1?9:dep?6:4,R()*9)};
  const tree=(x,z,r,lean)=>{const pts=[],rad=[],n=34,tw=R()*9;for(let i=0;i<=n;i++){const y=.56-i/n*2.5,h=i/n;pts.push([x+lean*h*h*1.1+.016*Math.sin(h*6+tw)+.006*Math.sin(h*17+tw),y,z+.02*Math.sin(h*5+tw*2)]);rad.push(r*(1-.42*h)*(1+1.1*Math.exp(-i*.62)))}tube(pts,rad,22,tw);
    const c=3+(R()*3|0);for(let i=0;i<c;i++){const k=(z>2.4?21:13)+(R()*(z>2.4?11:17)|0),q=pts[k];branch(q,[(z>3.2?1:-1)*Math.sign(x)*(.5+R()*.7),-.3-R()*.5-(z>2.4?.35:0),(R()-.5)*1.1],.8+R()*.9,rad[k]*.42,2)}};
  for(const[x,z,r,l]of[[-.80,1.25,.085,.10],[.86,1.55,.10,-.16],[-1.12,1.75,.12,.2],[1.30,2.0,.12,-.2],[-.78,2.30,.075,.16],[.80,2.55,.085,-.10],[1.18,2.95,.10,-.2],[-1.02,2.95,.11,.22],[-.86,3.55,.09,.12],[.98,3.45,.095,-.14],[-1.5,3.9,.12,.2],[-1.75,2.4,.13,.2],[1.85,2.6,.13,-.2]])tree(x,z,r,l);
  return mesh(v,ix)}
function setup(){
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o};
  pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
  for(const n of['cam','lens','yaw','hinge','mode','a','grid','veil'])U[n]=gl.getUniformLocation(pr,n);
  const td=new Uint16Array(bytes(DATA.trees).buffer),rd=bytes(DATA.relief),bi=(a,w,h,u,v,m)=>{u=clamp(u)*(w-1);v=clamp(v)*(h-1);const i=Math.min(w-2,u|0),j=Math.min(h-2,v|0);u-=i;v-=j;return((a[j*w+i]*(1-u)+a[j*w+i+1]*u)*(1-v)+(a[j*w+w+i]*(1-u)+a[j*w+w+i+1]*u)*v)/m};
  // the wood itself, wrapped round you
  P.trees=sheet(192,108,(s,t)=>{const u=-.12+s*1.24,v=-.12+t*1.27,Z=1/(1/9+8/9*bi(td,193,109,u,v,65535));return[[(u-.482)*ASP*Z,(v-.6)*Z,Z],u,v]});
  // the house stands upright on level ground
  const HB=[[-.3,.56],[.05,.56],[.13,.555],[.25,.552],[.47,.542],[.64,.536],[.70,.528],[.85,.525],[1,.526],[1.3,.53]],zb=HB.map(([u,v])=>[u,.51/(v-.49)]);
  P.house=sheet(200,60,(s,t)=>{const u=-.3+s*1.6,Z0=line(zb,u),vb=.49+.51/Z0;let v,Z;if(t<.5){v=lerp(-.02,vb,t*2);Z=Z0}else{const q=(t-.5)*2;v=lerp(vb,1.35,q*q);Z=.51/(v-.49)}return[[(u-.5)*ASP*Z,(v-.49)*Z,M+Z],u,v]});
  P.sky=sheet(24,6,(s,t)=>{const u=-1.2+s*5,v=-4+t*4.62,Z=38;return[[(u-.5)*ASP*Z,(v-.49)*Z,M+Z],u,Math.max(v,-.35)/.62]});
  // the rose wall, with the depth of its leaves
  P.wall=sheet(150,80,(s,t)=>{const u=-.45+s*1.9,v=-.5+t*1.5,near=clamp(Math.max(Math.abs(u-DU)-.12,0)/.10)*clamp((u+.45)/.12),h=.10*bi(rd,97,55,u,v,255)*near+.02*Math.sin(u*9)*Math.sin(v*8)*near;return[[XW-h,(v-.5),wallZ(u)],(u+.45)/1.9,(v+.5)/1.5]});
  P.leaf=sheet(1,1,(s,t)=>[[XW+.02,lerp(DT,DB,t),HZ-DW*s],s,t]);
  P.edge=sheet(1,1,(s,t)=>[[XW+.02+.03*s,lerp(DT,DB,t),HZ-DW],.97+.02*s,t]);
  const J=.17,q=[];P.jamb=[[(s,t)=>[[XW+J*s,lerp(DT,DB,t),HZ],.02+.1*s,t]],[(s,t)=>[[XW+J*s,lerp(DT,DB,t),HZ-DW],.85+.1*s,t]],[(s,t)=>[[XW+J*t,DT,HZ-DW*s],s,.02+.04*t]],[(s,t)=>[[XW+J*t,DB,HZ-DW*s],s,.93+.05*t]]].map(([f])=>sheet(1,1,f));
  // the library: walls, floor and the furniture standing in it
  const RZ=[[-.3,1.02],[0,1.25],[.385,1.9],[.70,1.8],[.715,1.62],[1,1.42],[1.3,1.25]];
  P.room=sheet(160,60,(s,t)=>{const u=-.3+s*1.6,Z0=line(RZ,u),vb=.46+1/(1.525*Z0);let v,Z;if(t<.5){v=lerp(-0.3259,vb,t*2);Z=Z0}else{v=lerp(vb,1.3,(t-.5)*2);Z=1/(1.525*(v-.46))}return[roomP(u,v,Z),u,(v+0.32593)/1.32593]});
  const stand=(u0,u1,v0,v1,Z,x=1)=>sheet(1,8,(s,t)=>[roomP(lerp(u0,u1,s),lerp(v0,v1,t*x),Z),s,t*x]);
  P.chairl=stand(.34,.4692,.4785,.7644,1.70);P.chairr=stand(.4942,.7025,.4859,.8415,1.42);P.sofa=stand(0,.4392,.7267,1,1.0,2.6);P.red=stand(.7017,1,.7874,1,.92,3);
  P.gravel=sheet(40,60,(s,t)=>{const x=lerp(.2,3.2,s),z=lerp(M-2.4,M+6,t);return[[x,.497,z],x*1.3,z*1.3,[s,t,0]]});
  P.leaves=sheet(60,40,(s,t)=>{const x=lerp(-5,5,s),z=lerp(-1,M+5,t);return[[x,.494,z],x*.9,z*.9,[x,z,0]]});
  P.wood=wood();gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)}
const fetchImg=(n,w=gl.CLAMP_TO_EDGE)=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>i.decode().catch(()=>{}).then(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);
  const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);T[n]=t;sent='';ok()});i.onerror=no;i.src=`img/${n}.webp`});
let p=0,mx=0,my=0,tx=0,ty=0,walk=0,at=0,pace=0,goal=0,last=0,sent='',open=0,e=0;
const room=()=>track.offsetHeight-stage.offsetHeight,want=()=>clamp((scrollY-track.offsetTop)/room());
function put(n,tex,mode=0,a=[1,1,0,0],h=[0,0,0,0],solid=1){if(!T[tex])return;gl.uniform1i(U.mode,mode);gl.uniform4fv(U.a,a);gl.uniform4fv(U.hinge,h);gl.depthMask(!!solid);gl.bindTexture(gl.TEXTURE_2D,T[tex]);for(const m of[P[n]].flat()){gl.bindVertexArray(m.a);gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_INT,0)}}
function draw(t,sx,sy,W,H){
  if(!W){const r=Math.min(devicePixelRatio||1,2);W=Math.round(cv.clientWidth*r);H=Math.round(cv.clientHeight*r)}if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const A=W/H,k=Math.max(1,A/ASP)*1.06,x=CX(t),z=CZ(t),y=CY(t)*Math.PI/180;gl.viewport(0,0,W,H);gl.clearColor(...(t>.16&&t<.72?[.47,.47,.46]:[.02,.025,.02]),1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const c=Math.cos(y),s=Math.sin(y),near=t<.8?1:.5;gl.uniform3f(U.cam,x+sx*c*near,sy*near,z-sx*s*near);gl.uniform2f(U.yaw,c,s);gl.uniform1f(U.grid,e);gl.uniform1f(U.veil,1-ease(-.01,.245,t));
  const up=.10*ease(.36,.14,t)-.01*ease(.8,.9,t);gl.uniform4f(U.lens,k,A,0,-up);
  const door=ease(.745,.875,t)*1.66,inside=ease(.80,.93,t);
  if(t<.93){put('sky','sky');const back=t<.6?5.3:4.56;put('house','house',0,[1,1,back,0]);if(t<.52)put('leaves','leaves',6,[ease(.16,.30,t),0,back,.14]);put('gravel','gravel',5,[1,1,back,.14])}
  if(door>0){gl.uniform4f(U.lens,k,A,0,-up);put('room','room',4,[.55,inside,0,0]);for(const n of['chairl','chairr','red','sofa'])put(n,n,4,[.55,inside,0,.4])}
  if(t<.97){const h=[XW+.02,HZ,0,door||1e-6],d=1-door*.34;put('edge','leaf',3,[d*.6,0,0,0],h);put('leaf','leaf',3,[d,0,0,.3],h);put('jamb','leaf',3,[.42,0,0,0]);put('wall','wall')}
  if(t<.37){gl.disable(gl.DEPTH_TEST);put('trees','trees',1,[clamp((t-.03)/.32)**2.15,ease(.27,.33,t),0,0],[0,0,0,0],0);gl.enable(gl.DEPTH_TEST)}
  if(t<.5)put('wood','bark',2,[ease(.16,.34,t),0,0,0]);
  const L=[[-1,-.5,.135,.175],[.245,.29,.47,.515],[.665,.71,.765,.80],[.93,.97,2,3]];lines.forEach((l,i)=>{const[a,b,c,d]=L[i],q=ease(a,b,t);l.style.opacity=(q*(1-ease(c,d,t))*clamp(1-e*1.6)).toFixed(3);l.style.transform=`translateY(${(14*(1-q)).toFixed(2)}px)`})}
function frame(now){
  const dt=Math.min(50,now-last)/1000;last=now;
  if(walk){const left=(track.offsetTop+room()-at)/room();pace+=(Math.min(1,left/.05+.05)-pace)*(1-Math.exp(-dt*2.5));at+=room()*dt/28*pace;p=clamp((at-track.offsetTop)/room());scrollTo(0,at);if(left<.0004)stop()}
  else{goal+=(want()-goal)*(1-Math.exp(-dt*11));p+=((still?want():goal)-p)*(still?1:1-Math.exp(-dt*11))}
  if(!still){mx+=(tx-mx)*(1-Math.exp(-dt*3));my+=(ty-my)*(1-Math.exp(-dt*3))}
  e+=(open-e)*(still?1:1-Math.exp(-dt*4.5));if(Math.abs(open-e)<.0005)e=open;
  const s=now/1000,sx=still?0:mx+.010*Math.sin(s*.5),sy=still?0:my+.004*Math.sin(s*.7),v=[p.toFixed(6),sx.toFixed(5),sy.toFixed(5),e.toFixed(4),innerWidth,innerHeight].join();
  if(ready&&v!==sent&&scrollY<track.offsetTop+track.offsetHeight){sent=v;draw(p,sx,sy)}
  if(!walk){const s=want()>.98?'Go round again':'Come on in';if(go.textContent!==s)go.textContent=s}
  requestAnimationFrame(frame)}
const stop=()=>{walk=0;goal=p;go.textContent=want()>.98?'Go round again':'Come on in'};
const turn=o=>{open=o;see.setAttribute('aria-pressed',!!o);see.textContent=o?'Paper it back over':'Peek behind the wallpaper'};
go.onclick=()=>{if(walk)return stop();if(want()>.98){scrollTo({top:track.offsetTop,behavior:'instant'});p=goal=0}at=Math.max(track.offsetTop,scrollY);pace=0;walk=1;go.textContent='Wait here a moment'};
see.onclick=()=>turn(open?0:1);
for(const n of['wheel','touchstart','keydown'])addEventListener(n,x=>{if(walk&&!x.target.closest?.('button'))stop()},{passive:true});
stage.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){tx=(e.clientX/innerWidth-.5)*.12;ty=(e.clientY/innerHeight-.5)*.03}});
const start=async()=>{setup();const m=gl.MIRRORED_REPEAT;await Promise.all([fetchImg('trees',m),fetchImg('bark',gl.REPEAT),fetchImg('leaves',gl.REPEAT)]);$('load').textContent='Nearly there';await Promise.all([fetchImg('sky',m),fetchImg('house',m)]);ready=1;sent='';$('load').classList.add('off');await Promise.all([fetchImg('wall'),fetchImg('gravel',gl.REPEAT),fetchImg('leaf'),fetchImg('room',m),...['chairl','chairr','sofa','red'].map(n=>fetchImg(n))]);stage.dataset.all=1};
cv.addEventListener('webglcontextlost',x=>{x.preventDefault();ready=0});cv.addEventListener('webglcontextrestored',()=>{T={};start()});
if(gl)start().catch(x=>{console.error(x);$('load').textContent='The photos did not load. Refresh the page to try again.'});else $('load').textContent='This walk needs 3D graphics, which this browser has switched off.';
requestAnimationFrame(frame)
