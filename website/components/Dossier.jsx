import React,{useState} from 'react'
import {character,defaults,fmt,catalog,identity,history,groups,traits,thresholds,derive,measures,trackNames,trauma} from '../../foundry-system/ledger.mjs'
import {ROOT,roles,powers,statsFor,gifted,damageOK,faces,resolve} from '../../foundry-system/rules.mjs'
import {loadout,plan,moves,reloadCount} from '../../foundry-system/exchange.mjs'
import {id,artwork,image} from '../services/database.js'

function die(n){
 let x
 do{x=crypto.getRandomValues(new Uint32Array(1))[0]}while(x>=4294967296-4294967296%n)
 return 1+x%n
}
function dice(v,d,m){
 const values=m?faces(Array.from({length:Math.abs(m)+2},()=>die(10))):[die(100)]
 const r=resolve(v,d,m,values)
 return {...r,text:values.join(' / ')+' → '+r.n+' vs '+r.target+' · '+r.label}
}
function damage(formula){
 if(!damageOK(formula))throw Error('Check the damage formula.')
 const [,qty,sides,plus]=formula.match(/(\d+)d(\d+)([+-]\d+)?/i)
 return Math.max(0,Array.from({length:+qty},()=>die(+sides)).reduce((a,b)=>a+b,Number(plus||0)))
}
function Mods({diff,setDiff,mod,setMod}){
 return <div className="bar">{setDiff&&<select aria-label="Difficulty" value={diff} onChange={e=>setDiff(+e.target.value)}>{[1,2,5].map((n,i)=><option value={n} key={n}>{['Regular','Hard','Extreme'][i]}</option>)}</select>}<select aria-label="Dice modifier" value={mod} onChange={e=>setMod(+e.target.value)}>{[-2,-1,0,1,2].map(n=><option key={n} value={n}>{n===0?'Normal':Math.abs(n)+(n>0?' bonus':' penalty')}</option>)}</select></div>
}
export function Roller({log}){
 const [v,set]=useState(55),[mod,M]=useState(0),[diff,D]=useState(1),[results,R]=useState([])
 function show(t){R([t,...results].slice(0,12));log(t)}
 return <div className="panel"><h2>Percentile check</h2><div className="bar"><label>Rating<input type="number" min="1" max="99" value={v} onChange={e=>set(+e.target.value)}/></label><Mods {...{diff,mod,setDiff:D,setMod:M}}/><button className="gold" disabled={v<1||v>99||!Number.isInteger(v)} onClick={()=>show(dice(v,diff,mod).text)}>Roll D100</button></div><p>Target {Math.floor(v/diff)}% · Critical 01 · Fumble 100</p><div className="bar">{[4,6,8,10,12,20,100].map(n=><button key={n} onClick={()=>show('D'+n+' · '+die(n))}>D{n}</button>)}</div>{results.map((s,i)=><p className={i?'':'result'} key={i}>{s}</p>)}</div>
}
export const calls=['Investigator','Enforcer','Medium','Scholar','Physician','Scout']
const art=(index,k='portrait')=>ROOT+'assets/'+k+'-'+index+'.png'
export function Builder({manager,open}){
 const [name,N]=useState(''),[calling,C]=useState(calls[0]),[type,T]=useState('agent'),[idx,I]=useState(0),[job,J]=useState('')
 function start(){
 const s={...defaults(),calling:type==='agent'?calling:roles[type],occupation:job}
 if(type!=='agent')Object.assign(s,{attack:'fight',weapon:type==='npc'?'Unarmed':'Rending touch',damage:type==='npc'?'1d4':'1d6'})
 open({sheet:{name:name.trim(),uid:id(),format:fmt,type,schema:1,img:art(idx),token:art(idx,'token'),system:s,items:[]}})
 }
 return <div className="panel"><h2>01 · Identify the subject</h2><div className="fields"><label>Name<input value={name} maxLength="100" onChange={e=>N(e.target.value)}/></label>
 {manager&&<label>Dossier type<select value={type} onChange={e=>T(e.target.value)}>{Object.entries(roles).map(([k,n])=><option key={k} value={k}>{n}</option>)}</select></label>}
 {type==='agent'&&<label>Calling<select value={calling} onChange={e=>C(e.target.value)}>{calls.map(k=><option key={k}>{k}</option>)}</select></label>}
 <label>Occupation or origin<input value={job} onChange={e=>J(e.target.value)}/></label></div>
 <h2>02 · Select a likeness</h2><div className="portraits">{Array.from({length:9},(_,i)=><button key={i} aria-label={'Portrait '+(i+1)} className={idx===i?'chosen':''} onClick={()=>I(i)}><img src={image(art(i))} alt=""/></button>)}</div>
 <h2>03 · Review the dossier</h2><p>Adjust traits, skill ratings and kit on the next screen. Save to enter the register.</p><button className="gold" disabled={!name.trim()} onClick={start}>Open character sheet →</button></div>
}
const equipment={weapon:{skill:'firearms',damage:'1d8',capacity:6,reserve:18,ammo:6,range:30,reach:5,attacks:2,maxRange:0,malfunction:100,penetration:0,reloadCost:1,equipped:true},gear:{quantity:1,protection:0,equipped:true},power:{cost:2,skill:'channel',damage:'',healing:'',difficulty:1,sanityCost:0,cooldown:0,rounds:0}}
export function Sheet({row,update,save,backup,restore,user,run,campaigns,log,manager}){
 const [tab,T]=useState('Overview'),[search,Q]=useState(''),[cat,C]=useState('All'),[diff,D]=useState(1),[mod,M]=useState(0),[result,R]=useState(''),[band,B]=useState('near'),[cover,V]=useState(0)
 const c=row.sheet,s=c.system
 const changed=()=>update({...row,sheet:{...c}})
 function edit(o,k,v){o[k]=v;changed()}
 function field(o,k,label,model='',max=999,min=0){
 const val=o[k]??model
 return <label key={k}>{label}{Array.isArray(model)?<select value={o[k]??model[0]} onChange={e=>edit(o,k,typeof model[0]==='number'?+e.target.value:e.target.value)}>{model.map(n=><option key={n}>{n}</option>)}</select>:typeof model==='boolean'?<input type="checkbox" checked={!!val} onChange={e=>edit(o,k,e.target.checked)}/>:typeof model==='number'?<input type="number" min={min} max={max} value={val} onChange={e=>edit(o,k,+e.target.value)}/>:model===null?<textarea rows="4" value={val||''} onChange={e=>edit(o,k,e.target.value)}/>:<input value={val} onChange={e=>edit(o,k,e.target.value)}/>}</label>
 }
 const print=t=>{R(t);log(c.name+' · '+t)}
 const test=(label,v)=>{if(v<0||v>99)return R('Check your rating.');print(label+' · '+dice(v,diff,mod).text)}
 const check=(k,label,v)=><button title={thresholds(v).join(' / ')} onClick={()=>tab==='Combat'?print(label+' · '+dice(v,1,0).text):test(label,v)}>{label} ↗</button>
 const stats=statsFor(c)
 const actor={...c,items:c.items.map((i,n)=>({...i,id:String(n)}))}
 const derived=derive(s,c.items)
 function weapon(w){
 const d=w.id==='main'?s:c.items[+w.id]?.system
 const shot=w.kind==='shoot'
 function fire(move){
 const p=plan(w,{move,mod,band:shot?band:'reach',cover})
 if(p.error)return R(p.error)
 const hits=Array.from({length:p.count},()=>{
 const r=dice(p.rating,p.diff,p.mod)
 if(shot&&r.n>=w.malfunction){d.jammed=true;return 'Malfunction'}
 return r.text+(r.success?' · '+(p.effect||Math.max(0,damage(w.damage)+p.bonus+(shot?0:derived.damageBonus)+(r.n===1?2:0))+' damage'):'')
 })
 if(shot)d.ammo=p.left
 changed();print(w.name+' · '+hits.join(' | '))
 }
 return <section className="line" key={w.id}><h3>{w.name} · {w.rating}%</h3><p>{w.damage} {shot?' · '+w.ammo+'/'+w.capacity+' loaded · '+w.reserve+' spare':' · '+w.reach+' ft reach'}</p>
 <div className="bar">{Object.entries(moves).filter(([,v])=>v.kind===w.kind).map(([k,v])=><button title={v.help} key={k} disabled={!s.health.value} onClick={()=>fire(k)}>{v.name}</button>)}
 {shot&&<button onClick={()=>{const {ammo,reserve}=reloadCount(w);Object.assign(d,{ammo,reserve});changed()}}>Reload</button>}
 {w.jammed&&<button onClick={()=>edit(d,'jammed',false)}>Clear jam</button>}</div></section>
 }
 function cast(p,key){
 const skill=p.skill||'channel',n=stats[skill]?.[1]
 if(!gifted(c)||!s.health.value||!n||s.focus.value<p.cost||s.sanity.value<p.sanityCost)return R('Check calling, required skill and resources.')
 if(s.effects['cool'+key])return R('This ability is cooling down.')
 if([p.damage,p.healing].some(f=>f&&!damageOK(f)))return R('Check the dice formula.')
 const r=dice(n,Math.max(diff,p.difficulty||1),mod)
 s.focus.value=Math.min(s.focus.max,s.focus.value-p.cost+(r.success&&r.n===1&&powers[key]?1:0))
 s.sanity.value=Math.max(0,s.sanity.value-(p.sanityCost||0)-(r.n===100?1:0))
 if(p.cooldown)s.effects['cool'+key]={name:'Cooldown · '+p.name,remaining:p.cooldown}
 if(r.success&&p.rounds)s.effects[key]={name:p.name,remaining:p.rounds}
 changed();print(p.name+' · '+r.text+' · '+(r.success?[p.desc,p.damage&&damage(p.damage)+' damage',p.healing&&damage(p.healing)+' healing',r.n===1&&p.critical].filter(Boolean).join(' '):r.n===100?p.backlash:p.failure))
 }
 const tabs=['Overview','Skills','Combat','Inventory',...(gifted(c)?['Abilities']:[]),'Psychology','Journal','Background','Token']
 const setImage=(k,f)=>run(async()=>{const v=await artwork(f,user);if(k==='img'&&!s.tokenPrefs.separate&&s.tokenPrefs.auto)c.token=v;edit(c,k,v)})
 return <div className="panel"><div className="bar"><img className="avatar" src={image(c.img)||image(art(0))} alt="Portrait"/><div><small>{roles[c.type]} · {s.calling}</small><h2>{c.name}</h2></div>
 <button className="gold" onClick={save}>Save sheet</button><button onClick={backup}>Export JSON</button>{restore&&<button onClick={restore}>Revisions</button>}</div>
 <div className="tracks">{Object.entries(trackNames).map(([k,n])=><div key={k}>{field(s[k],'value',n,0,s[k].max)}{field(s[k],'max','Max',1,999,1)}<meter value={s[k].value} max={s[k].max}/></div>)}</div>
 <div className="bar tabs">{tabs.map(t=><button className={tab===t?'active':''} key={t} onClick={()=>T(t)}>{t}</button>)}</div>
 <div className="bar"><Mods {...{diff,mod,setDiff:tab==='Combat'?null:D,setMod:M}}/>{result&&<output className="result">{result}</output>}</div>
 {tab==='Overview'&&<><div className="fields">{field(c,'name','Name')}{c.type==='agent'&&field(s,'calling','Calling',calls)}{field(s,'occupation','Occupation')}{field(s,'group','Affiliation')}{field(s,'feature','Badge or weakness')}{Object.entries(identity).map(([k,n])=>field(s.bio,k,n))}</div>
 {user&&(!row.owner||user.id===row.owner)&&<label>Share this entire dossier with the campaign GM<select value={row.campaign||''} onChange={e=>update({...row,campaign:e.target.value||null})}><option value="">Personal only</option>{campaigns.map(x=><option key={x.id} value={x.id}>{x.title}</option>)}</select></label>}
 <h3>Characteristics</h3><div className="fields">{Object.entries(traits).map(([k,n])=><div className="pair" key={k}>{check(k,n,s[k])}{field(s,k,k.toUpperCase(),1,99,1)}</div>)}</div>
 <h3>Calculated values</h3><div className="fields">{Object.entries(measures).map(([k,n])=><div key={k}>{n} · <strong>{derived[k]}</strong>{manager&&field(s.overrides,k,'Override')}</div>)}</div>
 <p>These limits are projections. Existing resources are preserved.</p></>}
 {tab==='Skills'&&<><div className="bar"><input placeholder="Search skills" value={search} onChange={e=>Q(e.target.value)}/><select value={cat} onChange={e=>C(e.target.value)}>{['All','Favorites','Marked',...Object.keys(groups),'Custom'].map(k=><option key={k}>{k}</option>)}</select><button onClick={()=>{const n=prompt('Custom skill name');if(n?.trim()){edit(s.extra,'custom'+id().replaceAll('-',''),{name:n.trim(),value:40});Q('');C('Custom')}}}>Add skill</button></div>
 <p>Roll · Rating · Regular / Hard / Extreme · Favorite · Advancement</p>{Object.entries(stats).filter(([k,[n]])=>(catalog[k]||s.extra[k])&&n.toLowerCase().includes(search.toLowerCase())&&(cat==='All'||(catalog[k]?.category||'Custom')===cat||cat==='Favorites'&&s.favorites[k]||cat==='Marked'&&s.trained[k])).map(([k,[n,v]])=><div className="skill" key={k} title={catalog[k]?.description}>{check(k,n,v)}{field(catalog[k]?s.skills:s.extra[k],catalog[k]?k:'value','',0,99,1)}<small>{thresholds(v).join(' / ')}</small>{field(s.favorites,k,'★',false)}{field(s.trained,k,'✓',false)}</div>)}</>}
 {tab==='Combat'&&<>{field(s,'condition','Active conditions')}<div className="bar"><select value={band} onChange={e=>B(e.target.value)}>{['near','far','extreme'].map(k=><option key={k}>{k}</option>)}</select><select value={cover} onChange={e=>V(+e.target.value)}><option value="0">Open ground</option><option value="1">Partial cover</option><option value="2">Heavy cover</option></select>
 {['dodge','parry','block','aid'].map(k=><React.Fragment key={k}>{check(k,stats[k][0],stats[k][1])}</React.Fragment>)}</div>
 {loadout(actor).map(weapon)}
 <details><summary>Signature weapon</summary><div className="fields">{field(s,'weapon','Name')}{field(s,'attack','Skill',Object.keys(catalog))}{Object.entries(equipment.weapon).filter(([k])=>!['equipped','skill'].includes(k)).map(([k,v])=>field(s,k,k,v))}</div></details></>}
 {tab==='Inventory'&&<><div className="bar">{['gear','weapon','power'].map(type=><button key={type} onClick={()=>{c.items.push({name:'New '+type,type,img:'',system:{...equipment[type]}});changed()}}>Add {type}</button>)}</div>{c.items.map(({type,system:d},i)=><details key={i}><summary>{c.items[i].name} · {type}</summary><div className="fields">{field(c.items[i],'name','Name')}{field(c.items[i],'img','Item image path')}{Object.entries(equipment[type]).map(([k,v])=>field(d,k,k,k==='skill'?Object.keys(catalog):k==='difficulty'?[1,2,5]:v))}
 {(type==='weapon'?['damageType','special','category']:type==='power'?['distance','duration','target','failure','critical','backlash']:[]).map(k=>field(d,k,k))}{field(d,'desc','Description',null)}</div><div className="bar">{type==='gear'&&<button disabled={!d.quantity} onClick={()=>edit(d,'quantity',d.quantity-1)}>Spend use</button>}<button onClick={()=>{if(confirm('Remove item?')){c.items.splice(i,1);changed()}}}>Remove</button></div></details>)}{field(s,'pack','Inventory notes',null)}</>}
 {tab==='Abilities'&&<><button onClick={()=>{for(const [k,v] of Object.entries(s.effects))if(v.remaining&&!--v.remaining)delete s.effects[k];changed()}}>Advance round</button>{Object.entries(s.effects).map(([k,v])=><button key={k} onClick={()=>{delete s.effects[k];changed()}}>{v.name} {v.remaining} ×</button>)}
 {[...Object.entries(powers),...c.items.flatMap((i,n)=>i.type==='power'?[['item'+n,{...i.system,name:i.name}]]:[])].map(([k,p])=><div className="line" key={k}><button onClick={()=>cast(p,k)}>✧ {p.name} · {p.cost} FP</button><p>{p.desc} {p.damage}</p></div>)}</>}
 {tab==='Psychology'&&<><p>Visible to everyone with sheet access. Keep personal secrets in a personal journal.</p>
 <button onClick={()=>{const r=dice(Math.min(99,s.sanity.value),1,0),loss=prompt(r.text+' · GM-approved Sanity loss',r.success?'0':'5');if(loss===null||!/^\d{1,2}$/.test(loss))return;const o=trauma(s.sanity.value,+loss);s.sanity.value=o.value;s.bio.psyche=(s.bio.psyche||'')+'\n'+r.text+' · −'+loss+' · '+o.condition;changed()}}>Sanity check</button>{field(s.bio,'psyche','Condition history',null)}</>}
 {tab==='Journal'&&<>{field(s,'notes','Notes',null)}{field(s.bio,'clues','Evidence',null)}{field(s.bio,'links','Relationships',null)}</>}
 {tab==='Background'&&<div className="fields">{Object.entries(history).map(([k,n])=>field(s.bio,k,n,null))}</div>}
 {tab==='Token'&&<><div className="fields">{['img','token'].map(k=><label key={k}>{k==='img'?'Portrait':'Token'}<img className="preview" src={image(c[k])||image(art(0))} alt={k}/><input type="file" accept=".png,.jpg,.jpeg,.webp,.gif" onChange={e=>setImage(k,e.target.files[0])}/></label>)}</div>{field(s.tokenPrefs,'separate','Separate token art',false)}{field(s.tokenPrefs,'auto','Automatic sync in Foundry',true)}<button onClick={()=>edit(c,'token',c.img)}>Use portrait as token</button></>}
 </div>
}
