// Optional offline rebuild. See foundry-system/maps/SOURCES.md for inputs.
const sharp=require('sharp')
const fs=require('node:fs'),path=require('node:path')
const [terrain,rivers,places]=process.argv.slice(2)
const out=name=>path.resolve(__dirname,'../foundry-system/maps',name)
const features=file=>JSON.parse(fs.readFileSync(file,'utf8')).features
const round=n=>Math.round(n*1000)/1000

async function build(){
 const width=5400,height=width/2
 // The TIFF is equirectangular. Composite waterways before reducing to WebP,
 // so even small clients need no tile server or river geometry at runtime.
 const lines=features(rivers).map(({properties:p,geometry:g})=>{
  const parts=g.type==='LineString'?[g.coordinates]:g.coordinates
  const d=parts.map(part=>'M'+part.map(([lon,lat])=>
   ((180+lon)*width/360).toFixed(1)+' '+((90-lat)*height/180).toFixed(1)).join('L')).join('')
  return '<path stroke-width="'+Math.max(.55,1.6-p.scalerank*.14)+'" d="'+d+'"/>'
 }).join('')
 const ink='<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'" height="'+height+'"><g fill="none" stroke="#19506e" stroke-opacity=".61">'+lines+'</g></svg>'
 await sharp(terrain).resize(width).modulate({saturation:1.35}).linear([1.27,1.2,1.21],[-56,-44,-49])
  .composite([{input:Buffer.from(ink)}]).webp({quality:84,effort:6}).toFile(out('relief.webp'))
 const rows=features(places).map(({properties:p})=>[
  p.name,p.iso_a2,round(p.longitude),round(p.latitude),p.rank_max
 ]).sort((a,b)=>b[4]-a[4])
 fs.writeFileSync(out('towns.mjs'),'// Natural Earth populated places. Name, ISO code, longitude, latitude, population rank.\nexport const towns=[\n'+rows.map(t=>JSON.stringify(t)).join(',\n')+'\n]\n')
}
build().catch(error=>{console.error(error);process.exitCode=1})
