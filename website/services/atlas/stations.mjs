// Radio Browser provides metadata only. The listener connects directly to a
// broadcaster after selecting a country. No audio is stored or proxied.
let mirrors,expires=0
const fallback=['de1.api.radio-browser.info','fi1.api.radio-browser.info']
async function json(url,signal,timeout){
 const controller=new AbortController()
 const cancel=()=>controller.abort()
 if(signal.aborted)cancel()
 signal.addEventListener('abort',cancel,{once:true})
 const timer=setTimeout(cancel,timeout)
 try{
  const response=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'})
  if(!response.ok)throw Error('Directory offline')
  const data=await response.json()
  if(!Array.isArray(data))throw Error('Invalid directory')
  return data
 }finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
}
async function directories(signal){
 if(mirrors&&Date.now()<expires)return mirrors
 const rows=await json('https://all.api.radio-browser.info/json/servers',signal,2100).catch(()=>[])
 const names=[...new Set(rows.map(r=>r.name).filter(s=>/^[a-z0-9-]+\.api\.radio-browser\.info$/.test(s)))]
 if(!names.length)return fallback
 if(Math.random()<.5)names.reverse()
 expires=Date.now()+3600000
 return mirrors=[...new Set([...names,...fallback])].slice(0,3)
}
function address(value){
 try{
  const u=new URL(value)
  if(u.protocol!=='https:'||u.username||u.password||!u.hostname.includes('.')||
    !/\.[a-z]{2,}$/i.test(u.hostname)||/\.(local|internal|localhost|home|arpa|lan|test|invalid|example)$/i.test(u.hostname))return ''
  return u.href
 }catch{return ''}
}
const spoken=/\b(news|newsradio|newstalk|allnews|talk|talkradio|current affairs|noticias|nachrichten|actualités|information|all news|parliament|public affairs|speech)\b/i
const mixed=/music|musica|musik|musique|jazz|pop\b|rock|h[íi]ts|community mix|classic|variety|dance|oldies|gospel|adult contemporary|easy listening|religio|chill|hip hop|reggae|top 40|country music|entertainment|electronic|songs|alternative|r&b|soundtrack|k-pop|metal|bollywood|folk|blues|schlager|concert|karaoke|romantic|rap\b|bandas/i
export function localStations(rows,code,canPlay=()=>true){
 const result=[],seen=new Set()
 for(const station of rows){
  if(!station||station.countrycode!==code||Number(station.lastcheckok)!==1||station.hls)continue
  const name=String(station.name||'').trim().slice(0,90),tags=String(station.tags||'')
  const stream=address(station.url_resolved)||address(station.url)
  if(!name||!stream||seen.has(stream)||!spoken.test(tags)||mixed.test(tags+' '+name))continue
  // Keep the dial to spoken news and discussion, excluding mixed-format services.
  if(!/talk|news|information|noticias|nachrichten|actualités|parliament|speech|public affairs|dzmm|radyo patrol|bfm|inforadio|franceinfo|br24|deutschlandfunk|lbc|c-span/i.test(name+' '+tags.replace(/\bnews\b/gi,'')))continue
  const codec=String(station.codec||'').toUpperCase()
  const mime={MP3:'audio/mpeg',AAC:'audio/aac','AAC+':'audio/aac',OGG:'audio/ogg',OPUS:'audio/ogg; codecs=opus'}[codec]
  if(!mime||!canPlay(mime)||/\.(m3u8?|pls|asx)([?#]|$)/i.test(stream))continue
  const score=(/news|talk|noti[cí]|dzmm|radyo patrol|br24|inforadio|lbc|franceinfo/i.test(name)?8:0)+
    (/news/i.test(tags)&&/talk|information|public affairs/i.test(tags)?5:0)+(codec==='MP3'?1:0)
  seen.add(stream)
  result.push({name,stream,score,homepage:address(station.homepage),language:String(station.language||'').split(',')[0]})
 }
 return result.sort((a,b)=>b.score-a.score).slice(0,12)
}
const cache=new Map()
export async function findStations(code,signal,canPlay){
 if(!/^[A-Z]{2}$/.test(code))return []
 const stored=cache.get(code)
 if(stored?.until>Date.now())return stored.results
 const servers=await directories(signal)
 let reached=false
 for(const server of servers){
  if(signal.aborted)break
  const lookup=async tag=>{
   const params=new URLSearchParams({countrycode:code,tag,hidebroken:'true',order:'clickcount',reverse:'true',limit:'100'})
   return json('https://'+server+'/json/stations/search?'+params,signal,4500)
  }
  const rows=await Promise.allSettled([lookup('news'),lookup('talk')])
  if(signal.aborted)break
  if(!rows.some(row=>row.status==='fulfilled'))continue
  reached=true
  const results=localStations(rows.flatMap(r=>r.value||[]),code,canPlay)
  if(!results.length&&rows.some(r=>r.status==='rejected'))continue
  if(results.length)cache.set(code,{until:Date.now()+600000,results})
  return results
 }
 if(!reached)throw Error('Station directory unavailable.')
 return []
}
