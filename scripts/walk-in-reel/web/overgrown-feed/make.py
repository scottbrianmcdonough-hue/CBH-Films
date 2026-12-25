s=open('walk.js').read();p=open('feed/scene.js').read()
def r(a,b):
    global s;assert s.count(a)==1,(s.count(a),a[:70]);s=s.replace(a,b)
r("uniform mediump int mode;void main(){t=uv;vec3 q=p,m=n;","""uniform mediump int mode;uniform vec4 pop,pet,spin,box;out vec2 C;void main(){t=uv;vec3 q=p,m=n;C=vec2(0.);
  if(mode==10){q.x=2.75-pop.z;q.z=12.48-q.z;}
  if((mode>=13&&mode<=16)||mode==18){vec2 k=p.xy;if(pet.w>1.5)t=mix(box.xy,box.zw,uv);vec2 e=(k-.5)*spin.xy;float a=cos(spin.z),b=sin(spin.z);e=vec2(e.x*a-e.y*b,e.x*b+e.y*a)+.5*spin.xy;q=vec3(pet.x,pet.y+e.y,12.48-pet.z-e.x);}""")
r("N=m;W=q;","""N=m;W=q;if(mode==7||mode==12){float k=floor(n.z/100.);C=vec2(n.z-100.*k,k/100.);}
  float P=C.y>.18?1.:pop.x;if(mode==7&&pop.x>0.)q.x=2.75-(2.75-q.x)*P;W=q;if(mode==12){float o=max((2.75-q.x)*P-pop.z,0.);q=vec3(2.75-pop.z-.004,q.y*(1.+o*.25)+o*.32,6.24+(q.z-6.24)*(1.+o*.25)-o*.10);N.x=smoothstep(0.,.06,o)*exp(-o*2.);W=q;}""")
r("in vec3 N,W;in float D;","in vec3 N,W;in float D;in vec2 C;");r("uniform vec3 night,bulb;","uniform vec3 night,bulb;uniform vec4 pop,box,spin;")
r("  if(mode==7){c.rgb*=N.x;","""  if(mode==10)c=vec4(c.rgb,1.);
  if(mode==13)c=a;
  if(mode==14){float s=texture(img,t,spin.w).a;vec2 b=(t-box.xy)/(box.zw-box.xy);c=vec4(a.rgb,a.a*s*step(.02,b.x)*step(b.x,.98)*step(.02,b.y)*step(b.y,.98));}
  if(mode==15)c=vec4(a.rgb,a.a*smoothstep(.30,.70,c.a));
  if(mode==16){float b=.03+a.x*.9;vec2 m=vec2(6.24,.05*a.x*6.),h=vec2((box.y-box.x)*.5,box.w),d=abs(W.zy-m)-h;float l=length(max(d,0.))+min(max(d.x,d.y),0.);c=vec4(0.,0.,0.,.42*min(1.,a.x*14.)*smoothstep(b,-b,l));}
  if(mode==18){c.a=smoothstep(.22,.62,c.a);}
  if(pop.x>0.&&(mode==7||mode==17||mode==8||mode==12)){ // nothing leaves the photo until it is let go
    vec2 w=W.zy;if(mode!=12){float s=(2.75-cam.x)/(W.x-cam.x);w=vec2(cam.z+(W.z-cam.z)*s,W.y*s);}
    bool low=mode==7&&C.y>.18;float f=mode==7&&!low?pop.y*.9:0.;
    if(mode!=12&&(w.x<box.x-f||w.x>box.y+f||w.y<box.z-f||w.y>box.w+f))discard;
    if((mode==7||mode==12)&&(C.x<box.x+.02||C.x>box.y-.02||C.y<box.z-.02||C.y>box.w+.25))discard;if(mode==12&&C.y>.18)discard;}
  if(mode==12){float s=texture(img,t,3.6).a;c=vec4(.10,.06,.05,s*N.x*pop.w);}
  if(mode==7){c.rgb*=N.x;""")
r("if(W.y>.503)discard;}   // roses","if(W.y>.503&&pop.x<=0.)discard;}   // roses")
r("q.sh,q.o,0))","q.sh,q.o,Math.round(q.c[1]*100)*100+q.c[2]))")
r("'night','bulb']","'night','bulb','pop','box','pet','spin']")
r("function frame(now){",p+"\nfunction frame(now){")
h=open('head.html').read();open('site/feed.html','w').write(h+'<script>{\n'+s.replace('/*DATA*/',open('data.json').read())+'}</script>\n</body></html>\n')
