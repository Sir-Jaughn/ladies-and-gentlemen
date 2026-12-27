import {defineConfig} from 'vite'
import {copyFileSync,mkdirSync,cpSync,existsSync,readFileSync} from 'node:fs'
import {resolve} from 'node:path'
export default defineConfig({
 build:{rollupOptions:{output:{manualChunks(id){if(id.endsWith('/earth.mjs')||id.endsWith('/maps/period.mjs'))return 'chart';if(id.includes('/node_modules/'))return 'vendor'}}}},
 base:'/ladies-and-gentlemen/',
 server:{fs:{allow:[resolve('..')]}},
 plugins:[{name:'game-files',configureServer(server){
  server.middlewares.use((req,res,next)=>{
   if(req.url==='/ladies-and-gentlemen/maps/relief.webp')req.url='/ladies-and-gentlemen/@fs/'+resolve('../foundry-system/maps/relief.webp').replaceAll('\\','/')
   if(req.url.startsWith('/ladies-and-gentlemen/art/'))req.url='/ladies-and-gentlemen/@fs/'+resolve('../foundry-system/assets').replaceAll('\\','/')+'/'+req.url.split('/').pop()
   next()
  })
 },closeBundle(){
  cpSync('../foundry-system/maps','dist/maps',{recursive:true})
  copyFileSync('../foundry-system/Field-Manual.pdf','dist/Field-Manual.pdf')
  copyFileSync('../foundry-system/vendor/NOTICES.txt','dist/ledger-notices.txt')
  copyFileSync('node_modules/@fontsource/caveat/LICENSE','dist/caveat-license.txt')
  cpSync('../foundry-system/assets','dist/art',{recursive:true})
  copyFileSync('../foundry-system/system.json','dist/system.json')
  const {version}=JSON.parse(readFileSync('../foundry-system/system.json','utf8'))
  const zip='../releases/Ladies-and-Gentlemen-Foundry-v'+version+'.zip'
  if(existsSync(zip))copyFileSync(zip,'dist/ladies-and-gentlemen.zip')
  mkdirSync('dist/lng-salon',{recursive:true})
  copyFileSync('../salon/module.json','dist/lng-salon/module.json')
  const salon='../releases/lng-salon.zip'
  if(existsSync(salon))copyFileSync(salon,'dist/lng-salon.zip')
  else if(process.env.GITHUB_ACTIONS)throw Error('Missing Midnight Salon package')
 }}]
})
