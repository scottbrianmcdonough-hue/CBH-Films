// The night earth: a lit sphere, arcs of light, one flying camera.
import * as THREE from '/map/three.module.js';
const RAD=Math.PI/180,W=1920,H=1080;
export const vec=(lo,la,r=1)=>new THREE.Vector3(Math.cos(la*RAD)*Math.cos(lo*RAD),Math.sin(la*RAD),-Math.cos(la*RAD)*Math.sin(lo*RAD)).multiplyScalar(r);
const load=u=>new Promise((y,n)=>new THREE.TextureLoader().load(u,t=>{t.anisotropy=8;t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;y(t)},undefined,n));
export async function make(canvas){
  const R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true,logarithmicDepthBuffer:false});R.setPixelRatio(+(new URLSearchParams(location.search).get('px')||1));R.setSize(W,H,false);R.outputColorSpace=THREE.LinearSRGBColorSpace;THREE.ColorManagement.enabled=false;R.setClearColor(new THREE.Color(0x15/255,0x2c/255,0x3d/255),1);
  const [fb,fl,nb,nl]=await Promise.all(['far_base','far_light','near_base','near_light'].map(n=>load('/map/'+n+'.jpg')));for(const t of [nb,nl]){t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping}fb.wrapS=fl.wrapS=THREE.RepeatWrapping;
  const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(35,W/H,.002,20);
  const U={fb:{value:fb},fl:{value:fl},nb:{value:nb},nl:{value:nl},cam:{value:new THREE.Vector3()},t:{value:0},near:{value:0},mist:{value:1},gain:{value:1},edge:{value:1},focus:{value:0}};
  const noise=`float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n3(p);p=p*2.03+7.1;a*=.5;}return s;}`;
  const globe=new THREE.Mesh(new THREE.SphereGeometry(1,1024,512),new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`precision highp float;uniform sampler2D fb,fl,nb,nl;uniform vec3 cam;uniform float t,near,mist,gain,edge,focus;varying vec3 p;${noise}
  void main(){vec3 n=normalize(p);float la=degrees(asin(n.y)),lo=degrees(atan(-n.z,n.x));vec2 u=vec2(lo/360.+.5,la/180.+.5);vec2 dx=dFdx(u),dy=dFdy(u);if(abs(dx.x)>.5)dx.x=0.;if(abs(dy.x)>.5)dy.x=0.;
  vec3 b=textureGrad(fb,u,dx,dy).rgb,l=textureGrad(fl,u,dx,dy).rgb;
  vec2 q=vec2((lo+16.)/22.,(la-48.)/12.);vec2 e=smoothstep(vec2(0.),vec2(.10,.12),q)*smoothstep(vec2(0.),vec2(.10,.12),1.-q);float m=e.x*e.y*near;
  if(m>0.){vec2 g=vec2(360./22.,180./12.);b=mix(b,textureGrad(nb,q,dx*g,dy*g).rgb,m);l=mix(l,textureGrad(nl,q,dx*g,dy*g).rgb,m);}
  float away=focus*smoothstep(-6.2,-4.9,lo+max(0.,la-54.3)*-.55);b*=1.-.34*away;l=mix(l,vec3(dot(l,vec3(.333))),.4*away)*(1.-.84*away);
  vec3 v=normalize(cam-p);float f=clamp(dot(n,v),0.,1.);
  // moonlight from the upper left, a sheen on the water, the thin air at the edge
  vec3 L=normalize(vec3(-.35,.62,.70));float d=clamp(dot(n,L)*.5+.62,0.,1.25);vec3 c=b*(.62+.62*d);
  float sea=1.-smoothstep(.24,.36,b.g);vec3 hv=normalize(L+v);c+=vec3(.34,.52,.62)*pow(max(dot(n,hv),0.),26.)*.10*(.35+.65*sea);
  float fog=fbm(n*9.+vec3(t*.05,0.,t*.03));fog=smoothstep(.46,.80,fog*.75+.25*fbm(n*28.-t*.04));c=mix(c,vec3(.24,.40,.50),fog*.26*mist*(.4+.6*sea));
  c+=l*gain*(1.-fog*.35*mist)*mix(.55,1.,smoothstep(0.,.35,f));
  float rim=pow(1.-f,3.2);c=mix(c,vec3(.33,.55,.68),rim*.62*edge);c*=mix(1.,.55+.45*smoothstep(0.,.55,f),edge);
  gl_FragColor=vec4(c,1.);}`}));S.add(globe);
  // the air above the horizon
  const air=new THREE.Mesh(new THREE.SphereGeometry(1.09,256,128),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`precision highp float;uniform vec3 cam;varying vec3 p;void main(){vec3 d=normalize(p-cam);float h=length(cross(cam,d))-1.;float a=exp(-max(h,0.)*46.)*.42+exp(-max(h,0.)*16.)*.15;a*=smoothstep(.09,.03,h);gl_FragColor=vec4(vec3(.42,.68,.82)*a,1.);}`}));S.add(air);
  // ribbons of light, always facing the camera
  const arcs=[];
  function addArc(a,b,h,o={}){const n=o.n||1400,A=vec(...a),B=vec(...b),w=A.angleTo(B);const at=t=>A.clone().multiplyScalar(Math.sin((1-t)*w)/Math.sin(w)).addScaledVector(B,Math.sin(t*w)/Math.sin(w)).multiplyScalar(1+h*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,t))),.85));
    const P=[],N=[],T=[],I=[];for(let i=0;i<=n;i++){const t=i/n,c=at(t),d=at(Math.min(1,t+.002)).sub(at(Math.max(0,t-.002))).normalize();for(const s of [-1,1]){P.push(c.x,c.y,c.z);N.push(d.x,d.y,d.z);T.push(t,s)}if(i<n){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('dir',new THREE.Float32BufferAttribute(N,3));g.setAttribute('ts',new THREE.Float32BufferAttribute(T,2));g.setIndex(I);
    const u={head:{value:0},tail:{value:0},px:{value:3},world:{value:.0011},amp:{value:1},trail:{value:.35},spark:{value:0},L:{value:w*1.04},res:{value:new THREE.Vector2(W,H)}};
    const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,side:THREE.DoubleSide,
    vertexShader:`attribute vec3 dir;attribute vec2 ts;uniform float px,world,L;uniform vec2 res;varying float t,s,hw;void main(){t=ts.x;s=ts.y;vec4 a=modelViewMatrix*vec4(position,1.);vec3 d=normalize(mat3(modelViewMatrix)*dir),side=normalize(cross(d,normalize(-a.xyz)));float pp=2.*max(-a.z,.001)/(projectionMatrix[1][1]*res.y);float w=min(max(px*pp,world),px*3.6*pp);hw=w*7./L;a.xyz+=side*s*w*7.;gl_Position=projectionMatrix*a;}`,
    fragmentShader:`precision highp float;uniform float head,tail,amp,trail,spark;varying float t,s,hw;void main(){if(t>head+hw||t<tail)discard;float bd=1.-smoothstep(head-hw*.22,head,t+(1.-sqrt(max(0.,1.-s*s)))*hw*.5);if(head>=1.)bd=1.;float r=abs(s)*7.;float core=smoothstep(1.,.55,r),hot=smoothstep(.62,.1,r),gl=exp(-r*r*.16)*.30+exp(-r*.75)*.22;float b=.42+.58*exp(-(head-t)/trail);float k=0.,hd=0.;if(spark>0.){float q=spark-t;k=q>0.?exp(-q*20.):exp(q*400.);hd=exp(-length(vec2(q/hw*(q>0.?2.4:7.),r))*.62);}vec3 lime=vec3(.735,.80,.25);float en=smoothstep(0.,.01,t-tail)*(1.-smoothstep(.994,1.,t))*amp;core*=bd;hot*=bd;gl*=bd;float a=clamp(core*(.55+.45*b),0.,1.)*en;vec3 c=lime*core*(.62+.42*b)+vec3(.24,.20,.55)*hot*(.25+.75*b)*.8+lime*gl*.8*smoothstep(7.,4.5,r)*b+vec3(.9,.9,.8)*hot*k+(lime*1.5+vec3(.25,.25,.2))*hd*smoothstep(7.,5.,r);gl_FragColor=vec4(c*en,a);}`}));m.frustumCulled=false;S.add(m);const o_={mesh:m,u,at};arcs.push(o_);return o_}
  const proj=v=>{const q=v.clone().project(C);const d=C.position.clone().sub(v);const hidden=(()=>{const D=v.clone().sub(C.position),L=D.length();D.normalize();const b=C.position.dot(D),c=C.position.lengthSq()-.9999,k=b*b-c;return k>0&&-b-Math.sqrt(k)<L-.004})();return {x:(q.x*.5+.5)*W,y:(-.5*q.y+.5)*H,z:d.length(),hidden:hidden||q.z>1}};
  function render(pos,to,up,fov,t,ox=0,oy=0){C.position.copy(pos);C.up.copy(up);C.fov=fov;C.near=Math.max(.0015,(pos.length()-1)*.08);C.far=pos.length()+2;C.setViewOffset(W,H,-ox,-oy,W,H);C.updateProjectionMatrix();C.lookAt(to);C.updateMatrixWorld();U.cam.value.copy(pos);U.t.value=t;R.render(S,C)}
  return {THREE,R,S,C,U,arcs,addArc,proj,render,air}}
