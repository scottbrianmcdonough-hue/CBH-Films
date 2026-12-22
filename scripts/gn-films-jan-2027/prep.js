const topo=require('./node_modules/topojson-client/dist/topojson-client.js'),fs=require('fs');
const c10=require('./countries-10m.json'),c50=require('./countries-50m.json');
const R=(v,n)=>Array.isArray(v)?v.map(x=>R(x,n)):+v.toFixed(n);
const inb=(g,b)=>{let s=JSON.stringify(g).match(/-?\d+\.?\d*,-?\d+\.?\d*/);if(!s)return false;const [x,y]=s[0].split(',').map(Number);return x>b[0]&&x<b[2]&&y>b[1]&&y<b[3]};
const near=[-14,46,8,62];
const f10=topo.feature(c10,c10.objects.countries).features.filter(f=>['Ireland','United Kingdom','Isle of Man','France','Netherlands','Belgium','Norway','Denmark','Germany','Spain','Portugal','Italy','Switzerland','Luxembourg','Iceland','Sweden'].includes(f.properties.name));
const land50=topo.feature(c50,c50.objects.land);const borders=topo.mesh(c50,c50.objects.countries,(a,b)=>a!==b);
const u=require('./ne_10m_urban_areas.json').features.map(f=>{const g=f.geometry;const r=(g.type=='Polygon'?g.coordinates:g.coordinates[0])[0];let x=0,y=0,a=0;r.forEach((p,i)=>{x+=p[0];y+=p[1];const q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]});return [+(x/r.length).toFixed(3),+(y/r.length).toFixed(3),+Math.sqrt(Math.abs(a/2)).toFixed(4)]}).filter(p=>p[1]>5);
const up=require('./ne_10m_urban_areas.json').features.filter(f=>inb(f.geometry,[-11,49,3,60])).map(f=>f.geometry);
const pl=require('./ne_10m_populated_places_simple.json').features.map(f=>[+f.geometry.coordinates[0].toFixed(3),+f.geometry.coordinates[1].toFixed(3),f.properties.pop_max]).filter(p=>p[1]>5);
const lakes=require('./ne_10m_lakes.json').features.filter(f=>f.geometry&&(inb(f.geometry,[-11,50,-5,56])||f.properties.scalerank<=1)).map(f=>f.geometry);
const riv=require('./ne_10m_rivers_lake_centerlines_scale_rank.json').features.filter(f=>f.geometry&&inb(f.geometry,[-11,51,-5.5,55.5])).map(f=>f.geometry);
const o={near:{type:'GeometryCollection',geometries:f10.map(f=>f.geometry)},ie:f10.find(f=>f.properties.name=='Ireland').geometry,land:land50,borders,urban:u,up,pl,lakes,riv,hotels:JSON.parse(fs.readFileSync('/home/user/scottbrianmcdonough-hue/cbh-films/src/linkedin/gn-map/hotels.json')).filter(h=>h.country=='ie').map(h=>[h.lon,h.lat,h.id])};
fs.writeFileSync('map/data.js','window.D='+JSON.stringify(o));console.log(f10.length,u.length,up.length,pl.length,lakes.length,riv.length,fs.statSync('map/data.js').size/1e6)
