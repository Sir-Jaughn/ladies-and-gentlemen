import {defineConfig} from 'vite'
import {copyFileSync,cpSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
export default defineConfig({
 base:'/ladies-and-gentlemen/',
 server:{fs:{allow:[resolve('..')]}},
 plugins:[{name:'game-files',configureServer(server){
  server.middlewares.use((req,res,next)=>{
   if(req.url.startsWith('/ladies-and-gentlemen/art/'))req.url='/ladies-and-gentlemen/@fs/'+resolve('../foundry-system/assets').replaceAll('\\','/')+'/'+req.url.split('/').pop()
   next()
  })
 },closeBundle(){
  cpSync('../foundry-system/assets','dist/art',{recursive:true})
  copyFileSync('../foundry-system/system.json','dist/system.json')
  const zip='../releases/Ladies-and-Gentlemen-Foundry-v0.3.0.zip'
  if(existsSync(zip))copyFileSync(zip,'dist/ladies-and-gentlemen.zip')
 }}]
})
