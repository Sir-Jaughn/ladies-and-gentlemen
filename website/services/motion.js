import {useSyncExternalStore} from 'react'

const media=window.matchMedia('(prefers-reduced-motion: reduce)')
const root=document.documentElement
function subscribe(fn){
 window.addEventListener('lng-motion',fn)
 return ()=>window.removeEventListener('lng-motion',fn)
}
export const quiet=()=>root.dataset.motion==='quiet'
export const useQuiet=()=>useSyncExternalStore(subscribe,quiet)

export function applyMotion(mode){
 root.dataset.motionMode=mode
 const next=(mode==='system'?media.matches:mode==='quiet')?'quiet':'full'
 if(next===root.dataset.motion)return
 root.dataset.motion=next
 window.dispatchEvent(new Event('lng-motion'))
}
export function followMotion(mode){
 const apply=()=>applyMotion(mode)
 apply()
 if(mode!=='system')return
 media.addEventListener('change',apply)
 return ()=>media.removeEventListener('change',apply)
}
