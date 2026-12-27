import {frameKey,framePlate} from './frames.mjs'

// Frames live in the token's own display tree. Native bars, target markers,
// hit testing, fog of war and the actor's actual artwork stay with Foundry.
const sprites=new WeakMap(),textures=new Map()
function remove(token){
 const sprite=sprites.get(token)
 if(!sprite)return
 sprites.delete(token)
 if(!sprite.destroyed){sprite.parent?.removeChild(sprite);sprite.destroy()}
}
export function refreshFrame(token){
 if(!token||token.destroyed||!token.document||!token.actor||token.document.isSecret||token.document.ring?.enabled||!token.mesh){
  remove(token);return
 }
 const key=frameKey(token.actor)
 if(key==='none'){remove(token);return}
 let sprite=sprites.get(token)
 if(!sprite||sprite.destroyed||sprite.parent!==token||sprite.frameKey!==key){
  remove(token)
  let texture=textures.get(key)
  if(!texture||texture.destroyed){
   const plate=framePlate(key)
   if(!plate||!globalThis.PIXI)return
   texture=PIXI.Texture.from(plate.surface)
   textures.set(key,texture)
  }
  sprite=new PIXI.Sprite(texture)
  sprite.frameKey=key
  sprite.eventMode='none'
  sprite.anchor.set(.5)
  const i=token.children.indexOf(token.bars)
  token.addChildAt(sprite,i<0?token.children.length:i)
  sprites.set(token,sprite)
 }
 const doc=token.document,tex=doc.texture||{},w=token.w,h=token.h
 const size=Math.min(w*Math.abs(tex.scaleX??1),h*Math.abs(tex.scaleY??1))
 sprite.width=sprite.height=size
 sprite.position.set(w/2,h/2)
 sprite.angle=doc.lockRotation?0:doc.rotation||0
 sprite.alpha=doc.alpha??1
 sprite.visible=size>0&&token.visible!==false&&token.renderable!==false&&token.mesh.visible!==false
}
export function registerFrames(){
 for(const hook of ['drawToken','refreshToken'])Hooks.on(hook,refreshFrame)
 for(const hook of ['destroyToken','clearToken'])Hooks.on(hook,remove)
 Hooks.on('updateToken',doc=>{if(doc.object)refreshFrame(doc.object)})
 Hooks.on('updateActor',(actor,change)=>{
  if(!change.system&&!Object.keys(change).some(k=>k.startsWith('system.')))return
  for(const t of globalThis.canvas?.tokens?.placeables||[]){
   if(t.actor===actor||t.document?.actorId===actor.id)refreshFrame(t)
  }
 })
 Hooks.on('canvasTearDown',()=>{
  for(const t of globalThis.canvas?.tokens?.placeables||[])remove(t)
  for(const texture of textures.values())if(!texture.destroyed)texture.destroy(true)
  textures.clear()
 })
}
