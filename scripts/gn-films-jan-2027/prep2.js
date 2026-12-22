const topo=require('./node_modules/topojson-client/dist/topojson-client.js'),fs=require('fs');const c10=require('./countries-10m.json'),c50=require('./countries-50m.json');
eval(fs.readFileSync('map/data.js','utf8').replace('window.D=','global.D='));
// rings as unit vectors; long edges subdivided so they follow the globe
const v=([lo,la])=>{const a=lo*Math.PI/180,b=la*Math.PI/180;return [Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a),Math.sin(b)]};
const ring=(r,max=2)=>{const o=[];for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];o.push(p);if(i<r.length-1){const d=Math.hypot(q[0]-p[0],q[1]-p[1]);if(d>max&&d<180){const n=Math.ceil(d/max);for(let k=1;k<n;k++)o.push([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n])}}}return o.flatMap(p=>v(p).map(x=>+x.toFixed(6)))};
const polys=g=>!g?[]:g.type=='Polygon'?[g.coordinates]:g.type=='MultiPolygon'?g.coordinates:g.type=='GeometryCollection'?g.geometries.flatMap(polys):g.type=='FeatureCollection'?g.features.flatMap(f=>polys(f.geometry)):g.type=='Feature'?polys(g.geometry):[];
const lines=g=>g.type=='LineString'?[g.coordinates]:g.type=='MultiLineString'?g.coordinates:[];
const flat=(g,m)=>polys(g).flatMap(p=>p.map(r=>ring(r,m)));
const N=['Ireland','United Kingdom','Isle of Man','France','Netherlands','Belgium','Norway','Denmark','Germany','Spain','Portugal','Italy','Switzerland','Luxembourg','Iceland','Sweden'];
const near10=topo.merge(c10,c10.objects.countries.geometries.filter(g=>['Ireland','United Kingdom','Isle of Man'].includes(g.properties.name)));
const isl=new Set(['Ireland','United Kingdom','Isle of Man']);
const land50=topo.merge(c50,c50.objects.countries.geometries);
const rest50=topo.merge(c50,c50.objects.countries.geometries.filter(g=>!isl.has(g.properties.name)));
const o={near:[...flat(near10),...flat(rest50)],land:flat(land50),ie:flat(D.ie),borders:lines(topo.mesh(c50,c50.objects.countries,(a,b)=>a!==b)).map(l=>ring(l)),ub:lines(topo.mesh(c10,c10.objects.countries,(a,b)=>a!==b&&[a,b].every(x=>['Ireland','United Kingdom'].includes(x.properties.name)))).map(l=>ring(l)),lakes:flat({type:'GeometryCollection',geometries:D.lakes}),riv:D.riv.flatMap(lines).map(l=>ring(l)),up:flat({type:'GeometryCollection',geometries:D.up}),urban:D.urban.map(p=>[...v(p),p[2]]),hotels:D.hotels};
fs.writeFileSync('map/data3.js','window.D='+JSON.stringify(o));console.log(fs.statSync('map/data3.js').size/1e6,o.near.length,o.ub.length)
