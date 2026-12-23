import React,{useState} from 'react'
import {gear,equipmentShelves,shelfFor} from '../../foundry-system/library.mjs'
import {relicMark} from '../../foundry-system/relic-marks.mjs'
import {certified} from '../../foundry-system/armory.mjs'
import {fold} from '../../foundry-system/branches.mjs'
import {catalog} from '../../foundry-system/ledger.mjs'

const shelves=Object.keys(equipmentShelves)
const stock=Object.values(equipmentShelves).flat()
function KitCard({id,remove,choose}){
 const g=gear[id],s=g.system,shelf=shelfFor(g)
 const stats=[g.facts.Type,catalog[s.skill]?.name,s.damage&&s.damage+' damage',s.healing&&s.healing+' healing',s.range&&s.range+' ft',s.protection&&'Tier '+s.protection,g.facts.Recovery].filter(Boolean)
 return <article className="kit-card">
  <div className="kit-art" aria-hidden="true" dangerouslySetInnerHTML={{__html:relicMark(id,g.facts.Order||(shelf===certified?'certified':'field'))}}/>
  <div><small>{shelf}</small><strong>{g.name}</strong>
   {stats.length>0&&<span>{stats.join(' · ')}</span>}</div>
  <p>{s.desc||g.description}</p>
  <div className="bar"><button type="button" data-stock={id} onClick={()=>choose(id)} aria-label={(remove?'Remove ':'Add ')+g.name}>{remove?'− Remove':'+ Add'}</button>
   <a href={'#compendium/'+encodeURIComponent(g.category)+'/'+id} target="_blank" rel="noopener">Full entry ↗</a></div>
 </article>
}
export function Quartermaster({kit,add,remove}){
 const [q,Q]=useState(''),[kind,K]=useState(''),[page,P]=useState(0),[notice,N]=useState('')
 const term=fold(q)
 const result=(equipmentShelves[kind]||stock).filter(id=>!kit?.includes(id)&&(!term||fold([gear[id].name,gear[id].system.desc,shelfFor(gear[id])].join(' ')).includes(term)))
 const total=Math.max(1,Math.ceil(result.length/6)),index=Math.min(page,total-1)
 return <section className="quartermaster">
  {kit&&<><h3 className="lg-rule">Field kit · {kit.length}</h3>
   <div className="kit-cards">{kit.map(id=><KitCard id={id} key={id} remove choose={k=>{remove(k);N(gear[k].name+' removed.')}}/>)}</div></>}
  <h3 className="lg-rule">Equipment catalogue</h3>
  <div className="fields"><label>Search equipment<input type="search" placeholder="Name or effect" value={q} onChange={e=>{Q(e.target.value);P(0)}}/></label>
   <label>Collection<select aria-label="Equipment collection" value={kind} onChange={e=>{K(e.target.value);P(0)}}><option value="">All equipment</option>{shelves.map(s=><option key={s}>{s}</option>)}</select></label></div>
  <div className="kit-pages"><span>{result.length} available</span><button disabled={!index} onClick={()=>P(index-1)}>‹ Previous</button>
    <span>{index+1} / {total}</span><button disabled={index+1>=total} onClick={()=>P(index+1)}>More ›</button></div>
  <span role="status">{notice}</span>
  <div className="kit-cards">{result.slice(index*6,index*6+6).map(id=><KitCard key={id} id={id} choose={k=>{add(k);N(gear[k].name+' added.')}}/>)}</div>
 </section>
}
