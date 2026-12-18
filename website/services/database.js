import {createClient} from '@supabase/supabase-js'
const url=import.meta.env.VITE_SUPABASE_URL||'https://iusabqhgnymfmohweiww.supabase.co'
const key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||'sb_publishable_0rhZWyMi0E5Dc1uBd-EApA_kBBzUds1'
export const db=createClient(url,key,{auth:{storageKey:'lng-v3-session'}})
export async function request(query){
 const {error,data}=await query
 if(error)throw Error(error.code==='PGRST116'?'Record changed or unavailable. Export your copy, then refresh before editing.':error.message)
 return data
}
export const site=location.origin+import.meta.env.BASE_URL
export const repo='https://github.com/Sir-Jaughn/ladies-and-gentlemen'
export const id=()=>crypto.randomUUID()
export const storage='lng-v3-local'
export const image=src=>src?.startsWith('systems/ladies-and-gentlemen/assets/')?import.meta.env.BASE_URL+'art/'+src.split('/').pop():src?.startsWith('data:image/')?src:null
export async function artwork(file,user){
 if(!file||file.size>1400000||!/^image\/(jpeg|webp|png|gif)$/.test(file.type))throw Error('Select a PNG, JPEG, WebP or GIF under 1.4 MB.')
 if(user)await request(db.storage.from('dossier-art').upload(user.id+'/'+id()+'.'+file.type.slice(6),file))
 return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)})
}
