// shared timing and type for the three GN films
export const cl=(t,a=0,b=1)=>Math.max(a,Math.min(b,t));
export const ss=t=>{t=cl(t);return t*t*t*(t*(6*t-15)+10)};
export const eo=t=>1-Math.pow(1-cl(t),3.4);
export const at=(f,a,n)=>cl((f-a)/n);
export const fade=(f,i,o,n=14,m=12)=>Math.min(i==null?1:at(f,i,n),o==null?1:1-at(f,o,m));
export const mix=(a,b,t)=>a+(b-a)*t;
export function key(f,ks){if(f<=ks[0][0])return ks[0][1];const n=ks.length;if(f>=ks[n-1][0])return ks[n-1][1];const d=[];for(let i=0;i<n-1;i++)d.push((ks[i+1][1]-ks[i][1])/(ks[i+1][0]-ks[i][0]));const t=[0];for(let i=1;i<n-1;i++)t.push(d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));t.push(0);for(let i=0;i<n-1;i++){const a=ks[i],b=ks[i+1];if(f<=b[0]){const h=b[0]-a[0],u=(f-a[0])/h;return (2*u**3-3*u*u+1)*a[1]+(u**3-2*u*u+u)*h*t[i]+(-2*u**3+3*u*u)*b[1]+(u**3-u*u)*h*t[i+1]}}}
export const $=s=>document.querySelector(s);
export function show(el,o,y=0,x=0,sc=1){if(typeof el=='string')el=$(el);el.style.opacity=o;el.style.visibility=o<=0.002?'hidden':'visible';el.style.transform=`translate(${x}px,${y}px) scale(${sc})`}
// text comes up into place and leaves upward: no bounce
export function text(el,f,i,o,d=26){const a=i==null?1:eo(at(f,i,24)),b=o==null?0:ss(at(f,o,14));show(el,Math.min(i==null?1:at(f,i,14),1-b),(1-a)*d-b*14)}
