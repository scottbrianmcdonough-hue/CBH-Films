// the feed: a page with a hole in it, the photo as a block behind, and everything that comes out of it
P.page=null;const PG=XW-.12,PU=1008/1.4502;
function page(b){const X=0,cy=596.5,V=py=>(py-cy)/PU,U_=px=>ZW+(px-540)/PU,q=(x0,x1,y0,y1)=>sheet(20,20,(s,t)=>{const x=lerp(x0,x1,s),y=lerp(y0,y1,t);return[[X,V(y),U_(x)],x/1080,y/1350]});const l=36,r=1044,t=cy-b[3]*PU,d=cy+b[3]*PU;const xs=[-2400,-200,l,r,1280,3500],ys=[-900,-150,t,d,1500,2600];P.page=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++)if(i!=2||j!=2)P.page.push(q(xs[i],xs[i+1],ys[j],ys[j+1]))}
// letters: each one cut from its own square of a sheet, drawn as a stack of slices so it has real sides
const CH={},CELL=512,FS_=330;
function alphabet(str){const S=[...new Set(str.replace(/\s/g,''))],n=8,c=document.createElement('canvas'),g=c.getContext('2d');c.width=n*CELL;c.height=Math.ceil(S.length/n)*CELL;g.font=`400 ${FS_}px Gloock`;g.fillStyle='#fff';g.textBaseline='alphabetic';
  S.forEach((ch,i)=>{const x=i%n*CELL,y=(i/n|0)*CELL;g.fillText(ch,x+90,y+370);CH[ch]=[x/c.width,y/c.height,(x+CELL)/c.width,(y+CELL)/c.height]});CH.pen=g;
  const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameterf(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,8);T.abc=t;
  P.card=sheet(4,4,(s,t)=>[[s,t,0],s,t])}
function layout(str,size,z,y,align){ // [ ] mark the key word. gives each letter its place on the page, in world units
  const g=CH.pen,k=size/FS_,L=[];let pen=0,key=0,pre='',box=null;for(const ch of str){if(ch=='['){key=1;box=[pen+0];continue}if(ch==']'){key=0;box[1]=pen;continue}const w=g.measureText(pre+ch).width-g.measureText(pre).width;const hook=size==.235,kern=hook?0:w-g.measureText(ch).width;if(ch!=' ')L.push({ch,x:pen+kern,w,key});pen+=w-FS_*(hook?.012:ch==' '?-.05:.004);pre+=ch}
  const off=align=='c'?-pen*k/2:align=='r'?-pen*k:0;L.forEach(l=>{l.z=z+off+(l.x-90)*k;l.y=y-370*k;l.s=CELL*k;l.cz=z+off+(l.x+l.w/2)*k;l.cy=y-FS_*.27*k});return{L,k,box:box&&[z+off+(box[0]-16)*k,z+off+(box[1]+10)*k,y-300*k,y+100*k],n:L.length}}
function letters(o,q){ // q.at(i,letter) -> {out,thick,a,spin}   q.shadow   q.boxa
  gl.disable(gl.CULL_FACE);
  if(o.box&&q.boxa>0){const[z0,z1,y0,y1]=o.box,w=.0036,h=.010,g=(1-q.boxp)*.10*(z1-z0),R=(a,b,c,d,col)=>{gl.uniform4f(U.pet,PG-.004,c,a,1);gl.uniform4f(U.spin,b-a,d-c,0,0);put('card','abc',13,[...col,q.boxa],[0,0,0,0],0)},Z0=z0-g,Z1=z1+g,Y0=y0-g*.5,Y1=y1+g*.5,I=[.302,.89,1],W=q.dark?[.1,.1,.1]:[1,1,1];
    R(Z0-w/2,Z1+w/2,Y0-w/2,Y0+w/2,I);R(Z0-w/2,Z1+w/2,Y1-w/2,Y1+w/2,I);R(Z0-w/2,Z0+w/2,Y0,Y1,I);R(Z1-w/2,Z1+w/2,Y0,Y1,I);for(const z of[Z0,Z1])for(const y of[Y0,Y1])R(z-h/2,z+h/2,y-h/2,y+h/2,W)}
  const S=o.L.map((l,i)=>({l,...q.at(i,l)})).filter(s=>s.a>0);
  const card=(s,x,mode,col,grow=1)=>{const l=s.l,r=CH[l.ch],e=l.s*grow,d=(l.s-e)/2;gl.uniform4f(U.box,...r);gl.uniform4f(U.pet,x,l.y+d+(s.dy||0),l.z+d+(s.dz||0),2);gl.uniform4f(U.spin,e,e,s.spin||0,0);put('card','abc',mode,col,[0,0,0,0],0)};
  if(q.shadow)for(const s of S)if(s.out>.002){const l=s.l,k=s.out;gl.uniform4f(U.box,...CH[l.ch]);gl.uniform4f(U.pet,PG-.003,l.y+k*.30,l.z-k*.10+(s.dz||0),2);gl.uniform4f(U.spin,l.s*(1+k*.2),l.s*(1+k*.2),0,1.2+Math.min(4,k*11));put('card','abc',14,[.06,.04,.05,q.shadow*s.a*Math.exp(-k*1.6)],[0,0,0,0],0)}
  S.sort((a,b)=>a.out-b.out);for(const s of S){const N=s.thick>.001?26:0,c=q.side,f=q.front;for(let j=0;j<N;j++){const u=j/N;put_(s,j)}function put_(s,j){const u=j/N;card(s,PG-.005-s.out-s.thick*u,15,[c[0]*(.35+.65*u),c[1]*(.35+.65*u),c[2]*(.35+.65*u),s.a])}card(s,PG-.005-s.out-s.thick,15,[...f,s.a])}
}
const LOOSE=[];function loose(){let s=41;const R=()=>(s=(s*16807)%2147483647)/2147483647,A=DATA.S,c=A.map((a,i)=>i).filter(i=>!A[i][7]&&A[i][6]>.05&&A[i][6]<.17);for(let i=0;i<16;i++){const a=A[c[R()*c.length|0]];LOOSE.push({r:[a[0],a[1],a[2],a[3]],h:a[6]*(.65+.45*R()),w:(a[2]-a[0])/(a[3]-a[1])*DATA.SA,z:-.62+1.3*((i*.618)%1),y:-.30+.42*R(),d:R()*.30,v:.60+.85*R(),k:(R()-.5)*5,g:.9+.7*R(),s:(R()-.5)*.5})}}
function burst(o,W,H){ // o: d how far you are from the wall, z, door, pop, room (how far the clip has let go), px page behind or before the wall
  const A=W/H,k=Math.max(1,A/ASP)*1.06,X=XW-o.d;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  gl.viewport(0,0,W,H);gl.clearColor(1,1,1,1);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform3f(U.cam,X,0,o.z);gl.uniform2f(U.yaw,0,1);gl.uniform1f(U.grid,0);gl.uniform3f(U.night,0,1,1);gl.uniform3fv(U.bulb,BULB);gl.uniform1f(U.veil,0);gl.uniform4f(U.lens,k,A,0,o.up||0);gl.uniform4f(U.pop,0,0,0,0);gl.uniform4f(U.bend,...(o.bend||[0,0,0,0]));
  if(o.back){gl.disable(gl.DEPTH_TEST);put('leafcard',o.back,9,[1,1/W,1/H,1],[0,0,0,0],0);gl.enable(gl.DEPTH_TEST);return}
  if(o.door>0){put('room','room',4,[.72,o.inside,0,0]);for(const[n,i,j]of[['chairl',6,7],['chairr',9,8],['red',13,5],['sofa',18,6]])put(n,n,4,[.72,o.inside,i,j])}
  const h=[XW+.02,HZ,0,-o.door||1e-6];gl.uniform4f(U.box,...o.b);put('edge','leaf',3,[.72,0,0,0],h);put('leaf','leaf',3,[1,0,0,.3],h);put('jamb','leaf',3,[.42,0,0,0]);gl.uniform4f(U.pop,1,0,0,0);put('wall','wall',17);
  if(o.page){gl.uniform4f(U.pop,1,1,o.px,0);put('page','ui',10,[1,0,0,0]);if(o.lift>0){gl.uniform4f(U.pet,XW-o.px-.002,-.5,ZW-.725-.35,0);gl.uniform4f(U.spin,2.15,2,0,0);gl.uniform4f(U.box,...o.b);put('card','ui',16,[o.lift,0,0,0],[0,0,0,0],0)}}
  arrange(X,o.z,0,1);gl.uniform4f(U.pop,1,1,o.px,0);put('shade','roses',8,[1,1,0,0],[0,0,0,0],0);
  const pk=o.peek||[1,0,0];gl.uniform2f(U.peek,pk[0],pk[1]);
  if((o.pop>1.0001||pk[0]>1.0001)&&o.page){gl.uniform4f(U.pop,o.pop,o.free,o.px,o.shade);put('roses','roses',12,[1,1,0,0],[0,0,0,0],0)}
  const br=o.brush||[0,0,0];gl.uniform4f(U.brush,...br,0);gl.uniform4f(U.pop,o.pop,o.free,o.px,0);put('roses','roses',7,[1,1,0,0],[0,0,0,0],0);
  if(o.door>0){gl.uniform4f(U.brush,...br,1);const D=gl.getParameter(gl.DEPTH_FUNC);gl.depthFunc(gl.ALWAYS);put('roses','roses',7,[1,1,0,0],[0,0,0,0],0);gl.depthFunc(D)} // the plants at the foot stay in front of the door, never cut by it
  gl.uniform4f(U.brush,0,0,0,0);gl.uniform4f(U.pop,0,0,0,0)}
const VINE=[];function plant(){let s=93;const R=()=>(s=(s*16807)%2147483647)/2147483647,A=DATA.S,c=A.map((a,i)=>i).filter(i=>!A[i][7]&&A[i][6]>.07),seen=[];
  for(let n=0;n<7000&&VINE.length<300;n++){const z=-.95+2.25*R(),y=-1.02+2.2*R(),edge=Math.abs(y)>.435&&Math.abs(y)<.50&&Math.abs(z)<.76||Math.abs(z)>.69&&Math.abs(z)<.75&&Math.abs(y)<.5,dz=Math.max(0,Math.abs(z)-.725),dy=Math.max(0,Math.abs(y)-.47),d=Math.hypot(dz,dy);if(d<.012&&!edge||edge&&y>.4&&z>.15&&z<.66||seen.some(q=>Math.hypot(q[0]-z,q[1]-y)<.088))continue;seen.push([z,y]);
    const w=.5+.5*Math.sin(z*7+1.7)*Math.cos(y*5+z*3),i=c[R()*c.length|0],a=A[i],h=Math.min(.27,Math.max(.15,a[6]*(1+.7*R())));VINE.push({r:R()<.5?[a[0],a[1],a[2],a[3]]:[a[2],a[1],a[0],a[3]],h:edge?h*.8:h,w:(edge?.8:1)*h*(a[2]-a[0])/(a[3]-a[1])*DATA.SA,z,y,o:edge?.215+.06*R():.012+.17*R()*R()+.05*w,t:Math.min(1,d/.66)*.72+.16*R()+.12*(1-w),a:(R()-.5)*1.3,sw:(R()-.5)})}VINE.forEach(v=>v.w=Math.abs(v.w))}
function grow(g,px,f,pk=0){if(!(g>0||pk>0))return;if(!VINE.length)plant();const X=XW-px,up=u=>u<=0?0:u>=1?1:1+1.7*Math.pow(u-1,3)+.7*Math.pow(u-1,2),L=VINE.map(v=>({v,k:Math.max(up((g*1.3-v.t)/.30),v.y<-.43&&v.y>-.60?up((pk*1.25-.30-v.t*2.2)/.62):0)})).filter(q=>q.k>.01).sort((a,b)=>a.v.o-b.v.o);
  const one=(q,x,m,c,dy=0,dz=0,e=1)=>{const v=q.v,w=v.w*q.k*e,h=v.h*q.k*e;gl.uniform4f(U.box,...v.r);gl.uniform4f(U.pet,x,v.y-h/2+dy+(1-q.k)*(v.y<0?.10:-.10),ZW+v.z-w/2+dz,2);gl.uniform4f(U.spin,w,h,v.a+.05*Math.sin(f*.07+v.sw*9)+(1-q.k)*1.4*v.sw,3.4);put('card','roses',m,c,[0,0,0,0],0)};
  const D=gl.getParameter(gl.DEPTH_FUNC);for(const q of L){gl.depthFunc(q.v.y>.3?gl.ALWAYS:D);one(q,X-.004,14,[.08,.06,.05,.34*q.k],.022+q.v.o*.35,-.012-q.v.o*.12,1.06);one(q,X-.006-q.v.o*q.k,18,[1,1,1,1])}gl.depthFunc(D)}
function fall(u){if(!(u>0))return;if(!LOOSE.length)loose();const L=LOOSE.map(q=>{const t=Math.max(0,u-q.d);return{q,t,x:XW-.16-.78*(1-Math.exp(-t*q.v*2.1))}}).filter(p=>p.t>0).sort((a,b)=>b.x-a.x);for(const{q,t,x}of L){gl.uniform4f(U.box,...q.r);const w=q.h*q.w,g=Math.min(1,t*7);gl.uniform4f(U.pet,x,q.y-.34*t+q.g*1.5*t*t-q.h/2,ZW+q.z+q.s*t-w/2,2);gl.uniform4f(U.spin,w*g,q.h*g,q.k*t,0);put('card','roses',18,[1,1,1,1],[0,0,0,0],0)}}
