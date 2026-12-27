// This bridge is optional. Only the client that completed the roll publishes
// a visual. Never let an optional renderer retry a roll or affect a resource.
export function actingToken(actor){
 const board=globalThis.canvas
 if(!board?.ready||!board.tokens?.controlled||!board.tokens.placeables||!actor?.uuid)return
 const matches=t=>t.actor?.uuid===actor.uuid
 const selected=board.tokens.controlled.filter(matches)
 if(selected.length===1)return selected[0]
 if(actor.token?.object)return actor.token.object
 const candidates=board.tokens.placeables.filter(matches)
 if(candidates.length===1)return candidates[0]
}

export function talentCue(calling){
 const cues={Investigator:'reconstruct',Enforcer:'intercept',Medium:'afterimage',Scholar:'reference',Physician:'triage',Scout:'backtrack'}
 return Object.hasOwn(cues,calling)?cues[calling]:undefined
}

export function attackCue(plan){
 if(plan.code==='grapple')return 'bind'
 if(plan.code==='disarm')return 'punch'
 if(plan.skill==='bow')return 'arrow'
 if(plan.skill==='thrown')return 'pulse'
 if(plan.kind==='fight'){
  if(/claw|talon/i.test(plan.weapon))return 'claw'
  if(/fang|bite/i.test(plan.weapon))return 'fangs'
  if(['blunt','improvised'].includes(plan.skill)||/unarmed|fist/i.test(plan.weapon))return 'punch'
  return 'sword'
 }
 if(plan.code==='rapid')return 'pair'
 if(plan.skill==='shotgun')return 'scatter'
 if(plan.code==='aimed')return 'deadeye'
 return 'quickdraw'
}

export function playCue(key,source,target,mode,message){
 if(!key||!source||!message||message.blind||message.whisper?.length||message.whisper?.size||!['public','ic'].includes(mode))return
 const report=error=>console.warn('Ladies & Gentlemen · Visual skipped',error)
 try{
  const module=globalThis.game?.modules?.get?.('lng-salon')
  if(module?.active&&module.api?.playAction)Promise.resolve(module.api.playAction(key,source,target)).catch(report)
 }catch(error){report(error)}
}
