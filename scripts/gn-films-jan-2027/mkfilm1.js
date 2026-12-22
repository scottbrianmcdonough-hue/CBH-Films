const {css,body,P}=require('./chat.js');const fs=require('fs');const b=body.replaceAll(P,'pub');
fs.writeFileSync('film1.html',`<!doctype html><meta charset=utf-8><link rel=stylesheet href=film.css><style>${css.replace(/@font-face\{[^}]*\}/,'').replaceAll(P,'pub')}
#bg{background:radial-gradient(ellipse 1500px 1000px at 78% 105%,#28506a 0,#1c3d54 34%,#152C3D 72%)}#bg i{background:none}
#pl img{position:absolute;left:0;top:0;width:1920px;height:1080px}#gl{filter:brightness(.56) contrast(6) blur(16px);mix-blend-mode:screen;opacity:.5}
#spill{mix-blend-mode:screen}#mist{background:linear-gradient(180deg,rgba(60,105,130,0) 30%,rgba(60,105,130,.10) 60%,rgba(21,44,61,.0) 82%,rgba(10,24,35,.45) 100%)}
#sl{background:linear-gradient(90deg,rgba(13,30,43,.93) 0,rgba(13,30,43,.82) 24%,rgba(13,30,43,.36) 36%,rgba(13,30,43,0) 46%)}
#card{position:absolute;transform-origin:0 0;width:830px;height:1014px;left:0;top:0}.chat{border-radius:inherit}
.shd{box-shadow:0 40px 90px rgba(3,10,16,.55),0 4px 14px rgba(3,10,16,.35)}
.in b{font-weight:500;color:#1b2b38}  .in s{display:inline-block;width:4px;height:50px;background:#AFBD37;vertical-align:-9px;margin-left:2px}
.dots{position:absolute;left:126px;top:308px;display:flex;gap:9px}.dots i{width:13px;height:13px;border-radius:7px;background:#98a4ad;margin:0}
.hello{position:absolute;left:0;right:0;top:300px;text-align:center;font:600 40px OS;color:#1b2b38}
.pill{font-size:35px;padding:17px 34px}#yh{background:#fff;color:#152C3D;font:600 38px OS;padding:15px 36px;border-radius:44px;position:absolute;white-space:nowrap;box-shadow:0 16px 40px rgba(2,9,15,.6)}
#yh:after{content:'';position:absolute;left:50%;bottom:-13px;margin-left:-15px;border:15px solid transparent;border-top-color:#fff;border-bottom:0}
</style><body><div id=bg class=full></div><div id=pl class=full><img id=p><img id=gl></div><div id=mist class=full></div><div id=sl class=full></div>
<div id=nv class="full" style="background:radial-gradient(ellipse 1100px 800px at 70% 45%,#1d3c52 0,#152C3D 72%)"></div>
<div id=vig class=full></div><div id=spill class=full></div><div id=card>${b}</div>
<div id=h1 class=h style="top:300px;font-size:104px">A guest<br>asks for<br>a hotel</div>
<div id=h2 class=h style="top:212px;font-size:100px">Only a handful<br>get named</div>
<canvas id=o class=full width=1920 height=1080></canvas><div id=yh>Your hotel</div><div id=pills></div>
<div id=h3 class=h style="top:478px;font-size:100px">Clear details<br>give yours a<br>better chance</div>
<div id=end class="full navy"><div class=h id=e1 style="top:330px;font-size:132px">Is your hotel<br>in the answer?</div><img id=e3 class=logo src="pub/brand/gn-logo-horizontal-white.png"></div>
<div class=lock id=lock><img src="pub/brand/gn-badge.png"><span>Great National Group</span></div>
<script type=module>
import {cl,ss,eo,at,fade,mix,key,$,show,text} from '/lib.js';
const dir=new URLSearchParams(location.search).get('d')||'f1',ext='png';const P=Object.fromEntries((await (await fetch('/f1proj.json')).json()).map(r=>[r[0],r.slice(1)]));
const Q='dog friendly hotel near the sea with a good restaurant',T0=-17,PER=1.36,SEND=66,PULL=225,SPILL_OUT=560,LIME=[343,357,371],LAB=574,FACT=[612,654,696,738,780],H3=822,END=914;window.FRAMES=END+100;window.T={Q:Q.length,T0,PER,SEND,PULL,LIME,LAB,FACT,H3,END,CARDS:[112,130,148]};
const F=['Dogs welcome','Parking','Kitchen open until 9','Two minutes to the beach','Fresh reviews'];$('#pills').innerHTML=F.map(t=>'<div class=pill>'+t+'</div>').join('');const PL=[...document.querySelectorAll('.pill')];
const c=$('.chat'),q=$('.q'),a=$('.a'),bars=[...a.querySelectorAll('i')],cards=[...document.querySelectorAll('.card')],inp=$('.in');
const dots=document.createElement('div');dots.className='dots';dots.innerHTML='<i></i><i></i><i></i>';c.append(dots);const hello=document.createElement('div');hello.className='hello';c.append(hello);
const lab=document.createElement('span');inp.replaceChild(lab,inp.firstChild);const o=$('#o').getContext('2d');let cur='';
const typing0=f=>f<SEND+5;
window.seek=async f=>{
  // she types
  const n=cl(Math.floor((f-T0)/PER),0,Q.length),sent=ss(at(f,SEND,20));
  lab.innerHTML=typing0(f)?'<b>'+Q.slice(0,n)+'</b><s></s>':'<span style="opacity:'+at(f,SEND+6,14)+'">Ask anything</span>';
  const up=1-sent,typing=f<SEND+5;inp.style.bottom=28+up*380+'px';inp.style.height=82+up*138+'px';inp.style.borderRadius=41+up*3+'px';inp.style.fontSize=typing?'46px':'26px';inp.style.lineHeight='1.32';inp.style.padding=(up*30)+'px '+(12+up*12)+'px '+(up*30)+'px '+(32+up*10)+'px';inp.style.alignItems=up>.5?'flex-start':'center';lab.style.maxWidth='610px';lab.style.opacity=f<SEND?1:f<SEND+5?1-at(f,SEND,5):1;const go0=document.querySelector('.go');go0.style.alignSelf=up>.5?'flex-end':'center';
  const pr=at(f,SEND-7,14);document.querySelector('.go').style.transform='scale('+(1-.12*Math.sin(Math.PI*pr))+')';
  hello.style.opacity=0;
  const qi=eo(at(f,SEND+4,22));q.style.opacity=at(f,SEND+4,10);q.style.transform='translateY('+(1-qi)*150+'px)';
  a.style.opacity=at(f,SEND+20,12);dots.style.opacity=at(f,SEND+22,8)*(1-at(f,SEND+40,6));[...dots.children].forEach((d,i)=>{d.style.opacity=.35+.65*Math.max(0,Math.sin((f-SEND-22)/5-i*.9))});
  bars.forEach((b,i)=>{b.style.clipPath='inset(0 '+100*(1-ss(at(f,SEND+40+i*8,18)))+'% 0 0)'});
  cards.forEach((k,i)=>{const e=eo(at(f,T.CARDS[i],26));k.style.opacity=at(f,T.CARDS[i],12);k.style.transform='translateY('+(1-e)*46+'px)'});
  // the chat window sits in its building's window: same place, same size, as the camera starts to move
  const g=f>=PULL&&P[Math.min(f,919)]?P[Math.min(f,919)]:P[PULL],[x0,y0,x1,y1]=g.slice(6),card=$('#card');card.style.transform='translate('+x0+'px,'+y0+'px) scale('+(x1-x0)/830+','+(y1-y0)/1014+')';card.style.borderRadius=30*(1-ss(at(f,PULL,22)))+'px';card.className=f<PULL+26?'shd':'';card.style.boxShadow=f>=PULL+30?'0 0 70px rgba(225,240,250,.55)':f<PULL+30?'0 40px 90px rgba(3,10,16,'+.55*(1-at(f,PULL,26))+')':'none';
  show('#card','x');card.style.transform='translate('+x0+'px,'+y0+'px) scale('+(x1-x0)/830+','+(y1-y0)/1014+')';card.style.opacity=1-ss(at(f,PULL+112,22));card.style.visibility=f>PULL+134?'hidden':'visible';
  {const cx=(x0+x1)/2,cy=(y0+y1)/2,w=x1-x0,sp=ss(at(f,PULL+6,30))*(1-.62*ss(at(f,PULL+120,60)))*(1-ss(at(f,SPILL_OUT,40)));$('#spill').style.background='radial-gradient(ellipse '+w*1.25+'px '+w*1.45+'px at '+cx+'px '+cy+'px,rgba(214,234,248,.62) 0,rgba(190,220,242,.34) 38%,rgba(150,195,228,.10) 68%,rgba(150,195,228,0) 100%)';show('#spill',sp);
  $('#vig').style.background='radial-gradient(ellipse '+Math.max(900,w*1.9)+'px '+Math.max(700,w*1.7)+'px at '+cx+'px '+cy+'px,rgba(8,20,31,0) 0,rgba(8,20,31,.55) 70%,rgba(8,20,31,.80) 100%)';show('#vig',ss(at(f,PULL,30))*(1-ss(at(f,PULL+60,70))))}
  show('#nv',1-ss(at(f,PULL,34)));
  if(f>=PULL&&f<END+30){const n=dir+'/'+String(Math.min(919,f)).padStart(4,'0')+'.'+ext;if(n!=cur){cur=n;$('#p').src=n;$('#gl').src=n;await Promise.all([$('#p').decode(),$('#gl').decode()]).catch(()=>console.log('missing',n))}}
  $('#pl').style.visibility=f>=PULL&&f<END+30?'visible':'hidden';$('#gl').style.opacity=.5*ss(at(f,PULL+60,60));$('#pl').style.filter=f<PULL+121?'brightness('+mix(.60,1,ss(at(f,PULL+30,90)))+')':'none';
  show('#mist',ss(at(f,PULL+70,60)));show('#sl',ss(at(f,FACT[0]-30,40)));
  text('#h1',f,null,PULL-22);text('#h2',f,374,462);
  // your hotel, and the facts that light it
  const B=P[Math.min(919,Math.max(PULL,f))],u=(B[2]-B[0])/14.15,yb=B[1],la=eo(at(f,LAB,24));const yh=$('#yh');show(yh,at(f,LAB,12)*(1-0));yh.style.left='0px';yh.style.top='0px';yh.style.transform='translate('+(B[4])+'px,'+(yb-u*1.45+(1-la)*22)+'px) translate(-50%,-50%)';
  o.clearRect(0,0,1920,1080);PL.forEach((p,i)=>{const s=FACT[i],e=at(f,s-16,17),x=mix(-560,120,1-Math.pow(1-e,3)),out=ss(at(f,H3-18+i*2,14)),y=400+i*104;p.style.top=y+'px';show(p,(e>0?1:0)*(1-out),0,x-(out*30));p.style.left='0px';
    const w=p.offsetWidth||400,k=ss(at(f,s-3,13))*(1-out);if(k>0){const xa=x+w+12,xb=B[0]+u*.35,yy=y+p.offsetHeight/2;o.strokeStyle='rgba(255,255,255,'+.85*(1-out)+')';o.lineWidth=3.5;o.lineCap='round';o.setLineDash([3,10]);o.beginPath();o.moveTo(xa,yy);o.lineTo(mix(xa,xb,k),yy);o.stroke();o.setLineDash([]);const r=7*ss(at(f,s+6,8))*(1-out);o.fillStyle='rgba(255,226,170,1)';o.beginPath();o.arc(xb,yy,r,0,7);o.fill()}});
  text('#h3',f,H3,null,34);
  const en=ss(at(f,END,24));show('#end',en);text('#e1',f,END+12,null);show('#e3',at(f,END+28,16),(1-eo(at(f,END+28,24)))*16);show('#lock',1-ss(at(f,END,16)));
};
await Promise.all([...document.images].filter(i=>i.src).map(i=>i.decode().catch(()=>{})));for(const x of ['600 40px CG','600 40px OS','500 40px OS','400 40px OS'])await document.fonts.load(x);await seek(0);window.ready=1;
</script>`)
