import {timetables} from '../../../foundry-system/wire.mjs'
import {project} from '../../../foundry-system/sky.mjs'
import {esc} from '../../../foundry-system/rules.mjs'
import {createFleet} from './itineraries.mjs'

function caution({leg},channel){
 const places=[leg.from,leg.to]
 if(places.includes('Ross Sea'))return 'Polar rescue clearance required.'
 if(places.includes('Bermuda'))return 'Verify each message against a second clock.'
 if(places.includes('Yenisei'))return 'Central Russia · Stop at the cordon for an escort.'
 if(places.includes('Amazon patrol'))return 'Amazon · Do not follow voices into the forest.'
 if(leg.wrap||places.includes('Guam'))return channel==='agents'?'Pacific watch · Travel in company.':'Maintain a wireless watch.'
 return ''
}
const labels={sea:'Ship',air:'Aircraft',rail:'Train'}
const stopped={sea:'In port',air:'Landed',rail:'At platform'}
const ns='http://www.w3.org/2000/svg'
function marker(parent,type,shape){
 const node=document.createElementNS(ns,'g')
 node.setAttribute('class','vehicle '+type)
 node.innerHTML='<path d="'+shape+'"/>'+(type==='sea'?'<path class="wake" d="M-16 1L-29 -1M-17 4L-24 5"/>':'')
 parent.append(node)
 return node
}

export function drawTraffic(group,channel,fleets,locate){
 const root=group.closest('.atlas'),panel=root.querySelector('.manifest div')
 const icon=type=>root.querySelector('[data-band="'+type+'"] path').getAttribute('d')
 const fleet=fleets[channel]??=createFleet(channel)
 const relays=timetables[channel].radio
 const rings=Array.from(root.querySelectorAll('.echo-ring'))
 group.innerHTML=relays.map(coords=>{
  const {x,y}=project(...coords)
  return '<g data-channel="radio" transform="translate('+x+' '+y+')"><g class="pulse"><circle/><circle/><path d="'+icon('radio')+'"/></g></g>'
 }).join('')
 const pulses=Array.from(group.querySelectorAll('.pulse'))
 const modes=[['all','All'],['sea','Ships'],['air','Aircraft'],...(channel==='regular'?[['rail','Trains']]:[])]
 panel.innerHTML='<div class="fleet-filters" role="group" aria-label="Filter transport">'+modes.map(([key,label])=>
  '<button type="button" data-fleet="'+key+'" aria-pressed="'+(key==='all')+'">'+label+'</button>').join('')+'</div>'
 const filters=panel.querySelector('.fleet-filters')
 filters.onclick=e=>{
  const type=e.target.dataset.fleet
  if(!type)return
  for(const button of filters.children)button.setAttribute('aria-pressed',String(button===e.target))
  for(const s of sprites)s.button.hidden=type!=='all'&&s.unit.type!==type
 }
 const sprites=fleet.map(unit=>{
  const {type,name}=unit,shape=icon(type)
  const layer=document.createElementNS(ns,'g')
  layer.dataset.channel=type
  layer.dataset.route=name
  group.append(layer)
  const button=document.createElement('button')
  button.className='transport-row '+type
  button.title='Locate '+name
  button.innerHTML='<svg viewBox="-18 -16 36 32" role="img" aria-label="'+labels[type]+'"><path d="'+shape+'"/></svg>'+
   '<span><strong>'+esc(name)+'</strong><span class="ports"></span><small></small><span class="travel-advisory"></span></span>'
  panel.append(button)
  const row={button,layer,ports:button.querySelector('.ports'),status:button.querySelector('small'),note:button.querySelector('.travel-advisory'),unit}
  button.onclick=()=>{
   for(const s of sprites){
    s.layer.classList.toggle('tracked',s===row)
    s.button.setAttribute('aria-pressed',String(s===row))
   }
   for(const key of ['assets',type]){
    const b=root.querySelector('[data-band="'+key+'"],[data-overlay="'+key+'"]')
    if(b.getAttribute('aria-pressed')==='false')b.click()
   }
   locate(unit.position)
  }
  return row
 })
 function drawLeg(row){
  const {unit,layer}=row,{leg,type}=unit
  row.leg=leg
  const d='M'+leg.path.map(p=>p.x.toFixed(2)+' '+p.y.toFixed(2)).join('L')
  const path='<path class="track '+type+'" d="'+d+'"><title>'+esc(unit.name+' · '+leg.from+' to '+leg.to)+'</title></path>'
  layer.innerHTML=path+(leg.wrap?'<g transform="translate('+leg.wrap+' 0)">'+path+'</g>':'')
  row.node=marker(layer,type,icon(type))
  row.twin=leg.wrap?marker(layer,type,icon(type)):null
  row.ports.textContent=leg.from+' → '+leg.to
  row.note.textContent=caution(unit,channel)
  row.note.hidden=!row.note.textContent
 }
 function pulse(circle,phase){
  const t=phase%1
  circle.setAttribute('r',9+t*26)
  circle.setAttribute('opacity',.9*(1-t))
 }
 return (time,scale)=>{
  for(const row of sprites){
   const {unit,layer}=row
   const {x,y,angle,fraction}=unit.advance(time)
   if(row.leg!==unit.leg)drawLeg(row)
   const status=fraction===1?stopped[unit.type]:Math.ceil((1-fraction)*unit.leg.duration/1000)+' s to arrival'
   if(row.message!==status){
    row.status.textContent=row.message=status
    layer.classList.toggle('at-stop',fraction===1)
   }
   if(layer.style.display==='none')continue
   const pose=x0=>'translate('+x0+' '+y+') scale('+scale+') '+(unit.type==='air'?'rotate('+angle+')':'scale('+(Math.abs(angle)>90?-1:1)+' 1)')
   row.node.setAttribute('transform',pose(x))
   if(row.twin)row.twin.setAttribute('transform',pose(x+unit.leg.wrap))
  }
  pulses.forEach((node,i)=>{
   node.setAttribute('transform','scale('+scale+')')
   pulse(node.children[0],time/3400+i*.18)
   pulse(node.children[1],time/3400+i*.18+.5)
  })
  rings.forEach((node,i)=>pulse(node,time/2350+i*.32))
 }
}
