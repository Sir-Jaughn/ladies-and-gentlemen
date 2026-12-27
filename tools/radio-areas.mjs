// Offline input: ne_50m_admin_0_countries.geojson from Natural Earth (public domain).
// https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
// The campaign has 1932 boundaries. Only modern station tuning uses these outlines.
import {readFileSync,writeFileSync} from 'node:fs'
const geo=JSON.parse(readFileSync(process.argv[2],'utf8'))
const countries={}
function simplify(points){
 if(points.length<3)return points
 const [x,y]=points[0],[u,v]=points.at(-1),dx=u-x,dy=v-y
 let split=0,max=.15**2
 for(let i=1;i<points.length-1;i++){
  const a=points[i][0]-x,b=points[i][1]-y
  const t=Math.max(0,Math.min(1,(a*dx+b*dy)/(dx*dx+dy*dy||1)))
  const d=(a-t*dx)**2+(b-t*dy)**2
  if(d>max){max=d;split=i}
 }
 return split?[...simplify(points.slice(0,split+1)).slice(0,-1),...simplify(points.slice(split))]:[points[0],points.at(-1)]
}
const xy=([lon,lat])=>Math.round((180+lon)/.03)+','+Math.round((84-lat)/.03)
for(const {properties:p,geometry:g} of geo.features){
 const code=({'Somaliland':'SO','N. Cyprus':'CY'})[p.NAME]||p.ISO_A2_EH
 if(!/^[A-Z]{2}$/.test(code))continue
 const polygons=g.type==='Polygon'?[g.coordinates]:g.coordinates
 const region=countries[code]??={name:p.NAME_LONG,path:''}
 for(const polygon of polygons)for(const ring of polygon){
  const points=simplify(ring).slice(0,-1)
  if(points.length>=3)region.path+='M'+points.map(xy).join(' ')+'Z'
 }
 // Tiny islands still need a selectable footprint.
 if(!region.path){
  const [x,y]=xy(polygons[0][0][0]).split(',').map(Number)
  region.path='M'+(x-5)+','+(y-5)+'h10v10h-10Z'
 }
}
writeFileSync(new URL('../website/services/atlas/areas.json',import.meta.url),JSON.stringify(countries,null,1)+'\n')
