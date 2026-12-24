// Engraved linework in the same 240 × 116 dial as the Midnight and relic plates.
// Each element is a path plus optional rotation, x, y and scale.
const one=(d,angle=0,x=0,y=0,size=1)=>[[d,angle,x,y,size]]
const loop=(x,y,r)=>'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+r*2+' 0a'+r+' '+r+' 0 1 0 -'+r*2+' 0Z '
const star='M0 -15 4 -4 15 0 4 4 0 15 -4 4 -15 0 -4 -4Z'
const rays='M0 -34V-44 M24 -23L31 -30 M34 0H45 M24 23L31 30 M0 34V44 M-24 23L-31 30 M-34 0H-45 M-24 -23L-31 -30'
const cross='M-5 -16H5V-5H16V5H5V16H-5V5H-16V-5H-5Z'
const lock='M-11 -4V-9A11 11 0 0 1 11 -9V-4 M-16 -5H16V18H-16Z M0 3V10'
const eye='M-28 0Q0 -28 28 0Q0 28 -28 0Z '+loop(0,0,8)+loop(0,0,3)
const casework='M-41 -21H41V29H-41Z M-15 -21V-31H15V-21 M-26 -20V28 M26 -20V28 M-39 -9H-27 M39 -9H27 M-33 -15V-4 M33 -15V-4'
const bottle='M-9 -33H9V-19Q19 -13 19 -6V31Q19 35 14 35H-14Q-19 35 -19 31V-6Q-19 -13 -9 -19Z M-12 -33V-40H12V-33Z M-10 -26H10 M-19 -5H19 M-19 25H19'
const revolver='M-44 -9L-37 -15H-9L-6 -12H47V-2H-6L-10 4H-30L-39 27H-54L-43 4 -38 0Z M-28 4Q-20 21 -9 4 M-19 4Q-20 8 -15 9 M-44 7L-38 8 -43 21H-48Z M-4 -7H45 M38 -12V-16H43V-12 '+loop(-22,-6,10)+loop(-22,-6,4)
const gun='M-77 11L-41 -4 -33 -2 -17 -8H20L27 -5H78V1H22L13 6H-20L-29 14H-38L-36 6 -72 24Z M-66 13L-43 4 M-26 4Q-20 19 -10 5 M-10 -4H18M69 -5V-10H72V-5'
const badge='M-17 -16L0 -23 17 -16V1Q17 13 0 23Q-17 13 -17 1Z'
const book='M-30 -38H28V28Q35 31 31 37H-24Q-33 36 -33 30V-33Z M-31 30Q-30 26 -22 26H28 M-20 -37V26 M-24 32H27'
const band='M-41 -12H41Q53 0 41 12H-41Q-53 0 -41 -12Z M-17 -12V12 M17 -12V12 M-36 -5H-31M-31 4H-26M36 -5H31M31 4H26'
const grenade='M-9 -25H9L21 -11V13L13 27H-13L-21 13V-11Z M-10 -25V-35H14L30 -10V8L8 -28 M-19 17H19 M-19 -15H19 '+loop(-20,-31,8)
const cartridge='M-8 29V-5L-6 -10V-19Q0 -39 6 -19V-10L8 -5V29Z M-8 22H8M-8 26H8M-8 -4H8M-6 -12H6'
const shell='M-14 34H14L12 -16Q10 -32 0 -43Q-10 -32 -12 -16Z M-12 -15H12 M-13 24H13 M-14 29H14'
const rocket='M-10 23V-20L0 -46 10 -20V23Z M-10 8L-22 29V36L-10 27 -7 20 M10 8L22 29V36L10 27 7 20M-5 25V40H5V25 M-10 -19H10 M-10 17H10'
const salute=(d,g,angle=30,scale=.58)=>[[d,angle],[g,angle,0,0,scale]]
const bundle=(d,n,dx,size,tilt=0)=>Array.from({length:n},(_,i)=>[d,tilt,(i-(n-1)/2)*dx,0,size])
const hull='M-14 -32H14V32H-14Z M-14 -26H14M-14 19H14M-14 26H14M-16 32H16'
const coatCut='M-9 -32L-29 -24 -21 -8 -24 31 -5 34 0 26 5 34 24 31 21 -8 29 -24 9 -32 0 -14Z M-9 -32L-13 -17 0 -8 13 -17 9 -32M0 -8V26'
const face=loop(0,0,28)+loop(0,0,24)+'M0 -22V-17M0 17V22M-22 0H-17M17 0H22'
export const fieldMarks={
 // Ritual plates use the same brass dial as the tools. A name entered in
 // the open register, and a salt line running across an arched doorway.
 naming:[
  ['M-33 -16H-39V25Q-17 20 0 29Q16 20 39 25V-16H33'],
  ['M-33 -21Q-15 -24 0 -15Q12 -23 33 -21V19Q13 16 0 25Q-13 16 -33 19Z M0 -15V25 M-26 -12Q-17 -12 -7 -7 M-26 -5Q-17 -5 -7 0 M-26 2Q-17 2 -10 5 M-26 10L-18 11 M7 15Q16 11 26 12'],
  ['M10 5C10 -13 18 -33 38 -38L35 -26L28 -21L34 -22Q29 -5 10 5Z M6 11Q17 -8 29 -26'],
  [star,0,-15,-33,.54]
 ],
 boundary:[
  ['M-27 21V-7A27 27 0 0 1 27 -7V21H20V-7A20 20 0 0 0 -20 -7V21Z M-31 -7H-17 M17 -7H31 M-30 21V16H-18V21 M18 21V16H30V21 M-4 -37H4L2 -24H-2Z'],
  ['M0 -15V-8L6 0L0 8L-6 0L0 -8 M-13 0H-9 M9 0H13'],
  ['M-40 26L-27 24L-19 25L-10 21L-3 23L6 20L17 24L29 24L40 26 M-33 31H33 M-18 28H-16 M-6 26H-5 M3 25H4 M11 28H13 M22 27H23']
 ],
 hexpress:[[cartridge,28,0,2,1.23],[star,0,25,-30,.82],[rays,0,25,-30,.47]],
 apexpress:[[cartridge,36,0,0,1.25],['M7 -35L33 -38 36 -14M-31 21L-42 35M-24 30L-36 45']],
 buckshot:one(hull+loop(-6,-9,4)+loop(6,-9,4)+loop(0,3,4),24,0,0,1.23),
 slug:one(hull+'M-8 10V-8Q0 -28 8 -8V10Z M-8 6H8',-25,0,0,1.24),
 dragonshot:[[hull,34,-7,7,1.07],['M-7 -14C-9 -2 -1 8 6 8S22 -4 13 -16L10 -8Q3 -23 0 -24Q1 -14 -4 -10Z',34,-6,6,1], [star,0,29,-32,.9]],
 gambit:one(coatCut+loop(-7,3,2)+loop(-7,13,2)+'M6 16H18',0,0,0,1.15),
 glassguard:one('M-31 -20Q0 5 31 -20L42 3Q18 12 0 33Q-18 12 -42 3Z M-29 -13Q0 9 29 -13 M-38 0L-24 -10M38 0L24 -10'+loop(0,10,10)+'M0 4V16M-6 10H6'),
 courier:[[coatCut,0,0,0,1.21],['M-22 1H22M-22 9H22M-23 17H23M-23 25H23M-18 -8H18']],
 belfry:one('M-43 5Q-33 -31 -8 -17L-5 10 -30 25Z M43 5Q33 -31 8 -17L5 10 30 25Z M-36 6L-12 -6M36 6L12 -6M-34 13L-12 1M34 13L12 1'),
 aurora:one('M0 -40V-31M-40 3Q-34 -26 0 -31Q34 -26 40 3Q29 -5 19 4Q8 -4 0 4Q-10 -4 -19 4Q-29 -5 -40 3M-19 4Q-16 -22 0 -31Q16 -22 19 4M0 -31V28Q-5 46 -16 31',27),
 lanternwall:[[badge,0,0,0,1.8],[star,0,0,-2,1.1],[rays,0,0,-2,.64]],
 pinlens:one('M-36 -20H-15L-9 -27H8L15 -20H36V24H-36Z M-36 -11H-16M16 -11H36'+loop(0,1,17)+loop(0,1,12)+loop(26,-3,3),-9),
 whisper:one('M-32 -12H-18L6 -31V31L-18 12H-32Z M16 -12Q31 0 16 12 M23 -21Q48 0 23 21 M-17 12L-13 32H-23L-27 12 M-18 -12V12',-18),
 chime:[[star,-14,-18,8,.73],[star,-14,18,-8,.73],[loop(-18,8,15)+loop(18,-8,15)+'M-21 -20L-27 -28M-30 -13L-39 -15M21 20L27 28M30 13L39 15']],
 glasspen:one('M-9 36V-2L-13 -7L0 -39L13 -7L9 -2V36Z M0 -39V-14M-10 -2H10M-9 4H9M-9 29H9'+loop(0,-11,3),42),
 nightline:one('M-12 -26L-9 -40H9L12 -26M-12 26L-9 40H9L12 26'+face+'M-1 -12V0L13 -11M28 -4H33V4H28',19),
 silkreel:one(loop(-10,-6,23)+loop(-10,-6,17)+loop(-10,-6,6)+'M-10 17C46 20 8 44 31 23Q42 10 24 7L32 -4M24 7L20 -5',-10),
 proofcase:[[casework],[badge,0,0,4,.75],[star,0,0,4,.49]],
 prism:one('M-30 18L0 -33 30 18Z M-43 -8L3 0 42 -10M3 0L44 0M3 0L42 11M-23 14H23'),
 porterkit:[[casework,-10],[cross,-10,0,4,.79],[band,-10,31,16,.42]],
 vesperkit:[[bottle,-16,0,3],[star,-16,3,12,.82],[star,0,23,-22,.48]],
 watchglass:[[badge,0,0,0,1.75],[eye,0,0,0,.82]],
 typewriter:[['M-63 5L-35 -7H12V0H59V6H10L3 10H-12L-21 8 -26 23H-36L-32 7 -59 19Z M-36 -3H11M29 1V6M35 1V6M41 1V6M47 1V6 M-28 10Q-21 21 -16 8 '+loop(0,17,13)+loop(0,17,7),-19]],
 tripod:[[gun,-9,0,-9],['M-20 1L-46 34H-40L-8 5 -2 37H4L2 6 39 34H45L14 0 M-15 -19H13V-9H-15Z M17 -18L18 -5M24 -19L25 -6M30 -20L31 -7']],
 sport:[[gun,-19],['M-2 -11V-20 M18 -18V-27 M-18 -17L-8 -25 -5 -23 22 -32 24 -36 33 -39 36 -30 26 -27 23 -28 -4 -19 -6 -15 -16 -12Z']],
 axe:one('M-4 -38H4V42H-4Z M-14 -35H4Q17 -29 29 -40Q43 -28 36 -5L7 -17H-14Z M28 -38Q37 -29 31 -8M-4 36H4',42),
 bottle:one('M-8 -42L0 -36 3 -45 8 -31 5 -27V20L9 31 7 43H-7L-9 31 -5 20V-27Z M-8 26H8M-8 34H8 M-5 -24H5 M0 -25V-5 M22 -30L28 -40 28 -33Z',38),
 sickle:one('M-4 6Q-43 -17 -5 -39Q-20 -20 1 -14Q29 -11 24 -42Q45 -14 5 6V39H-4Z M-10 6H10 M-5 30H5 M-27 -24Q-29 -5 0 0',22),
 sabre:one('M-54 9Q30 4 74 -28Q57 1 -49 18 M-53 3L-47 24Q-82 36 -81 20L-76 16 -56 11 M-74 21L-51 15 M-37 11Q16 6 47 -8',-10),
 service:one(revolver,-18),
 pocket:one('M-34 -13H40V0H0L-8 11H-17L-22 26H-40L-31 2Z M-30 -6H36M-26 -13L-29 -6M-20 -13L-23 -6M-14 -13L-17 -6M-19 1H-1 M-10 1L-8 6 M-24 8L-30 20',-24),
 heavy:[[revolver,-13,0,0,1.22],['M12 -6L58 -17 60 -12 14 -1Z M-51 -24H-32 M-43 -29H-30']],
 carbine:[[gun+' M-5 5V18H9V6 M-5 14H9 M27 -2H59',-17],['M-45 32Q33 27 44 -8 M-43 35Q34 31 47 -10']],
 coach:one('M-58 9L-31 -2 -18 -2 -11 -8H63V6H-11Q-21 20 -29 9L-55 25Z M-11 -1H63 M-18 -2L-12 7M-35 1L-30 11M-20 3Q-24 14 -12 6M57 -7V5',-23),
 bow:one('M-35 -42Q6 -37 1 0Q6 37 -35 42L-22 0Z M-34 -41Q12 -37 6 0Q12 37 -34 41M-32 0H45L33 -5V5L45 0 M-27 -5L-20 0 -27 5',-30),
 knife:one('M-39 -6H-16V6H-39Q-51 0 -39 -6Z M-16 -11V11H-12V-11Z M-12 -5H44Q28 11 -12 5Z M-7 0H30 '+loop(-32,0,2),-35,0,0,1.17),
 baton:one('M-5 -41Q0 -46 5 -41V16L4 22V42H-4V22L-5 16Z M-8 12H8V16H-8Z M-4 26H4M-4 31H4M-4 36H4 M0 42Q27 18 18 11Q12 9 5 29',44),
 cane:one('M-70 -2H47Q65 -10 71 2Q79 24 55 22Q49 15 58 15Q73 16 63 6L48 4H-70Z M-58 -2V4M44 -3V4M37 -2V4 M-70 19L22 15V23Z M22 11V27 M22 17H42V21H22',-23,0,-7,.95),
 unarmed:one('M-28 -15Q-28 -27 -16 -22Q-12 -34 -1 -26Q5 -35 13 -24Q26 -28 26 -14V12L15 26V37H-14V27L-30 12Z M-16 -22V-5M-1 -26V-7M13 -24V-4 M-29 -3Q-14 -11 9 -4Q13 6 -9 6Q1 12 -3 21 M-15 27H14',-12),
 valiant:one('M-64 11H17L12 -6H-17L-28 -16H-53L-63 -6Z M-18 -6L76 -28 81 -21 13 -4 M-70 11H28L16 28H-56Z M-46 -16V-23H-33V-16 '+[-48,-28,-8,12].map(x=>loop(x,19,6)).join('')),
 curfew:one('M-64 1H-12L55 -38 61 -27 -9 10 -63 10Z M9 -16L19 3 M-64 11L-84 33H-74L-48 11 '+loop(-18,12,23)+loop(-18,12,16)+loop(-18,12,5)+' M-34 12H-2 M-18 -4V28 M-29 1L-7 23 M-7 1L-29 23'),
 comet:one('M-60 -11H65V8H-60Z M-62 -14H-69V11H-62Z M66 -14H73V11H66Z M-15 9L-22 24H-32L-27 9M-16 9Q-3 24 1 9 M-57 -7H62 M-46 -11V8 M44 -11V8 M5 -11V-19H19V-11',-20),
 // Ammunition families share the case silhouette. Banding and stamps distinguish loads.
 round:bundle(cartridge,3,23,1.13),
 shell:bundle('M-12 -29H12V29H-12Z M-12 15H12 M-14 26H14V30H-14Z M-7 -23V10M-2 -23V10M3 -23V10M8 -23V10',2,36,1.2,14),
 silver:[...bundle(cartridge,2,25,1.14,-14),[star,0,38,-12],[star,0,47,8,.5]],
 pistolbox:[...bundle(cartridge,5,17,.85),['M-49 4H49V32H-49Z M-49 11H49 M-49 26H49'],[star,0,0,18,.5]],
 railbox:bundle('M-6 36V-6L-4 -12V-25L0 -41 4 -25V-12L6 -6V36Z M-6 31H6 M-6 -5H6',4,18,1,20),
 tracer:[[cartridge,52,2,0,1.3],['M-65 10L-21 -1 M-53 23L-24 7 M-4 27L-24 36'],[star,0,37,-26,.64]],
 drumbox:[[loop(0,4,32)+loop(0,4,26)+loop(0,4,6)+'M-10 -26V-43H10V-26 M-24 9Q0 -31 24 8 M-21 16Q0 36 21 16']],
 beltbox:[...bundle(cartridge,7,15,.82,8),['M-55 -5H55V9H-55Z M-55 0H55 M-55 5H55']],
 flarebox:[...bundle(cartridge,2,24,1.04,21),[rays,0,35,-23,.5],[star,0,35,-23,.6]],
 arrowcase:bundle('M0 -41L-6 -26 0 -29 6 -26Z M0 -30V39 M-7 15L0 22 7 15V32L0 39 -7 32Z',3,18,.99,25),
 bastion:salute(shell,badge,20,.58),aether:salute(shell,star,30,.76),rampart:salute(shell,'M-8 9V-5H-3V0H3V-5H8V9Z',40,1),
 vespershell:salute(shell,'M-8 -5Q-6 -16 4 -13Q-6 -3 9 6Q-3 15 -8 -5Z',60,.88),
 dawnstar:salute(shell,star+' '+loop(0,0,6),62,.86),gravefall:salute(shell,cross,58,.65),
 rookrocket:salute(rocket,badge,52,.44),signalrocket:salute(rocket,star,61,.55),vowrocket:salute(rocket,cross,41,.48),
 thunder:salute(grenade,'M3 -20L-13 2H-2L-6 19 14 -4H3Z',22,.69),
 winter:salute(grenade,'M0 -34V34M30 -17L-30 17M-30 -17L30 17M-10 -26L0 -16 10 -26 M-10 26L0 16 10 26',-20,.35),
 mourning:salute(grenade,'M-15 9Q-8 6 -9 -6A9 9 0 1 1 9 -6Q8 7 15 9Z M-3 14H3',12,.83),
 spindle:one('M-25 14Q-23 -16 30 -24 M30 -24Q36 -12 12 18 M12 18Q-46 13 -25 14 '+loop(-30,21,12)+loop(13,22,12)+loop(33,-23,12)+loop(-30,21,5)+loop(13,22,5)+loop(33,-23,5)),
 hush:salute(grenade,'M-14 -5H-6L2 -12V12L-6 6H-14Z M7 -5L17 5M7 5L17 -5',-25,.83),
 smoke:[[grenade,20,13,4,.97],['M2 2Q12 -6 21 1 M0 9Q9 3 18 8'],['M-22 12C-54 16 -63 -19 -43 -18C-54 -38 -27 -46 -20 -30 M-28 1Q-47 -3 -33 -12']],
 glow:one(loop(0,0,30)+loop(0,0,24)+star+' '+rays),
 coin:one(loop(0,0,31)+loop(0,0,26)+eye+' M-5 -18H5 M-5 18H5 M27 -12Q49 9 20 28L3 32'),
 breach:[[casework],[lock,0,0,3,.79]],
 sunburst:[[loop(0,0,31)+rays+star+' M-22 -21L-34 -32 M22 21L34 32'],[star,45,0,0,1.3]],
 rift:one('M-47 -23H47V23H-47Z M-38 -23V23 M38 -23V23 M-27 -23V23 M27 -23V23 M6 -22L-13 3H1L-7 22 16 -4H0Z',-14),
 silence:[[casework],['M-17 -15L17 19M14 -14L-16 19 '+loop(0,3,11)]],
 sealcharge:one('M-47 -19H47V19H-47Z M-33 -19V19M33 -19V19M-27 -19V19M27 -19V19 M0 -16V16 M-15 -8L15 8 M15 -8L-15 8 '+loop(0,0,13),12),
 veilmask:one('M-49 -21Q-28 -24 0 -13Q25 -26 49 -21L38 12Q20 23 6 10L0 21 -7 10Q-26 24 -40 12Z M-34 -8Q-18 -11 -9 3Q-23 9 -34 -8Z M34 -8Q18 -11 9 3Q23 9 34 -8Z M0 -8V9',-9),
 pall:one('M-12 -33L-25 -28 -41 36Q0 28 41 36L25 -28 12 -33 M0 -10Q-35 -47 0 -43Q35 -47 0 -10L-22 32 M0 -10L22 32M-30 23L-22 -11M30 23L22 -11 '+loop(0,-9,4)),
 trainpass:one('M-46 -23H46V-6Q35 0 46 6V23H-46V6Q-35 0 -46 -6Z M22 -22V22M29 -14V14 M-30 -15H12M-30 15H12'+loop(-8,0,10),-16),
 cameo:one('M-19 -22L-35 -37 -8 -32 0 -22 8 -32 35 -37 19 -22 M7 -14Q-13 -21 -10 -6L-15 3 -11 4V10L-5 12 -6 19 15 19 9 9Q22 -9 7 -14Z '+loop(0,2,29)+loop(0,2,24)),
 spool:one('M-23 -28H23V-20H-23Z M-23 28H23V20H-23Z M-16 -20V20 M16 -20V20M-16 -19L16 -11 -16 -5 16 0 -16 6 16 12 -16 19 M16 0Q59 9 33 25T61 34',-20),
 bell:one('M-30 20Q-19 14 -20 -8A20 20 0 0 1 20 -8Q19 14 30 20V24H-30Z M-24 14H24 M-9 24Q0 40 9 24 '+loop(0,-34,6),19),
 lantern:one('M-19 -18H19V24H-19Z M-26 -18L-14 -30H14L26 -18Z M-24 24H24V32H-24Z M-7 -30V-36A7 7 0 1 1 7 -36V-30 M-11 -18V24M11 -18V24 M0 -6Q-15 18 0 16Q14 16 0 -6Z'),
 magnify:one(loop(0,-13,25)+loop(0,-13,20)+'M-3 12V20H3V12M-5 20H5V45H-5Z M-15 -13Q-13 -26 -3 -28',43),
 film:one('M-34 -19H-6V18H-34Z M-34 -14H-6 M-34 12H-6 M-6 -13H39V15H-6 M0 -8H14V10H0ZM19 -8H33V10H19Z M-27 -19V-23H-14V-19 M-31 -3H-10',-14),
 print:[[casework],['M-12 10Q-19 -12 0 -12Q18 -12 12 13 M-8 12Q-13 -7 0 -7Q12 -7 7 14 M-3 14Q-7 -2 0 -2Q7 -2 2 12']],
 binocular:one('M-35 16L-24 -21H-9L-4 -6H4L9 -21H24L35 16 M-24 -16H-7 M24 -16H7 M-9 -5V17 M9 -5V17 '+loop(-23,17,14)+loop(23,17,14)+loop(-23,17,10)+loop(23,17,10)+loop(0,0,4),-12),
 portable:one('M-32 -9H32L43 25H-43Z M-39 19H39 M-21 -9V-33H21V-9 M-39 -16H-21 M21 -16H39 M-14 -26H14 M-14 -20H4 M-24 13H24 M-29 -3H29 M-32 5H32 M-21 -3V5 M-11 -3V5M0 -3V5M11 -3V5M21 -3V5'),
 radio:one('M-37 -15H37V27H-37Z M-27 -15L12 -43M-13 -16V-22H17V-16M5 -9H31V-1H5Z M8 -5H22 '+loop(-16,6,15)+loop(-16,6,11)+loop(12,13,5)+loop(26,13,5)),
 kit:[[casework],[eye,0,0,3,.77]],
 aerial:one('M-35 -4H35V26H-35Z M-21 -4L-8 -22M21 -4L8 -22 M-26 12H-15L-9 2 1 20 8 9H25 M-17 -19Q-26 -29 -17 -39 M17 -19Q26 -29 17 -39 '+loop(0,-27,8)),
 needle:one(loop(0,0,32)+loop(0,0,26)+'M-22 11H22 M0 11L14 -17 5 12 M0 -25V-18 M-19 -16L-14 -11 M-7 18H7'),
 notebook:one(book+' M-10 -24H18V-8H-10Z M-10 3H14 M-10 10H8',18),
 camera:one('M-42 -23H42V24H-42Z M-33 -23V-31H-19V-23 M-10 -23V-30H10V-23 M-42 -11H-15 M42 -11H15 M25 -18H35 M-32 -4V17 '+loop(0,1,21)+loop(0,1,16)+loop(0,1,10)),
 lens:one(loop(-13,-12,19)+loop(-13,-12,14)+' M6 -9L32 18Q36 39 14 32L-16 6 M10 3L26 19 '+loop(22,22,4)),
 lexicon:[[book,-17],[star,-17,2,-7,1.1]],
 lamp:one('M-39 -8H15L31 -16H42V16H31L15 8H-39Z M32 -14V14 M-33 -8V8 M-24 -3H0 M-24 3H-2 M45 -8L58 -15 M45 0H61M45 8L58 15',-29),
 compass:one(loop(0,0,32)+loop(0,0,27)+' M-19 19L-4 -5 19 -19 4 5Z M-4 -5L4 5 M-23 0H-13M23 0H13 M0 -23V-13M0 23V13'),
 pendulum:one('M0 -30V0M-15 8L0 34 15 8 0 -2Z M-15 8H15 M-5 8L0 34 5 8 '+loop(0,-35,5)+' M-31 20Q0 53 31 20 M-23 17Q0 43 23 17'),
 whistle:one('M-24 -14H43V-1H14Q4 32 -24 22A18 18 0 1 1 -24 -14Z M-6 -14V-8H5V-14 '+loop(-18,4,11)+loop(-42,4,6),-21),
 coat:one('M-10 -38L-29 -31 -41 18 -30 21 -20 -4 -24 38H24L20 -4 30 21 41 18 29 -31 10 -38Z M-10 -38L0 -21 10 -38 M0 -21V38 M-20 7H20 M-15 16V28M15 16V28'),
 vest:one('M-24 -34H-11Q0 -9 11 -34H24Q19 -12 31 -6V33L0 40 -31 33V-6Q-19 -12 -24 -34Z M-17 -12H17V22H-17Z M-17 0H17M-17 11H17 M-31 27H31'),
 rope:one([12,18,24,30].map(r=>loop(0,0,r)).join('')+'M-10 -35H10V-7H-10Z M-10 -28H10 M-10 -21H10M-10 -14H10M0 30Q51 39 43 18',-18),
 chalk:bundle('M-5 -20H5V20H-5Z M-5 -14H5 M-5 14H5',4,18,1.3,21),
 salt:one('M-22 -29H22L19 -19V19L22 29H-22L-19 19V-19Z M-18 -17H18 M-18 18H18 M0 -10L9 5 0 10 -9 5Z M0 -10V10',17),
 case:[[casework],['M-15 2H15V17H-15Z M-10 8H10 M0 -21V2']],
 watch:one(loop(0,5,31)+loop(0,5,26)+loop(0,-36,7)+'M-5 -27V-31H5V-27 M0 -16V5L15 1M-20 5H-15 M20 5H15M0 25V21'),
 wrap:[[band,24],[band,-24]],
 firstkit:[[casework],[cross,0,0,3,.95]],
 clean:[[loop(0,0,29)+loop(0,0,24)],[cross]],
 sedative:[[bottle,-25],['M0 -1Q-10 14 7 14Q3 17 -4 15Q-13 4 0 -1']],
 stim:one('M-42 -14L-22 -8Q0 -30 22 -8L42 -14V14L22 8Q0 30 -22 8L-42 14Z M-22 -8V8 M22 -8V8 M3 -11L-7 3H0L-3 11 9 -3H2Z',-24),
 blessing:[[band,30,0,0,1.13],[cross,30,0,0,.69]],
 dew:[[bottle,17],[star,17,-2,9,.79]],
 dressing:[[band,-21,0,0,1.13],[cross,-21,0,0,.62]],
 splint:[...bundle('M-6 -32L0 -38 6 -32V34H-6Z',2,17,1.1,0),['M-20 -16H20V-7H-20Z M-20 7H20V16H-20Z']],
 bag:[[casework],[loop(0,3,16)],[cross,0,0,3,.65]],
 tonic:[...one('M-23 -4H22V6Q21 24 0 24Q-23 24 -23 6Z M22 0Q45 -4 23 13 M-33 26H33M-10 -13Q-18 -16 -10 -29 M4 -14Q-4 -19 4 -30'),[cross,0,0,8,.48]],
 journal:[[book,11],[cross,11,5,-5,.87]],
 blanket:one('M-33 -21H31L41 -9V20H-24L-36 8Q-47 -13 -33 -21Z M-35 -21L-24 -9H41 M-24 -9V20 M-14 -9V20 M-7 -9V20 M20 -9V20 M27 -9V20',-16),
 rations:one('M-38 -16H2V24H-38Z M-32 -10H-4V18H-32Z M-26 -1H-22M-14 -1H-10M-26 10H-22M-14 10H-10 M8 -21H38V13H8Z M13 -16H32V8H13Z',-15),
 coffee:one('M-18 -19L-10 -25V-39H10V-25L18 -19V31Q0 38 -18 31Z M-18 -13H18 M-18 24H18 M-10 -26H10 M-5 -4Q-15 15 1 15Q14 10 5 -5Z M0 -4V14',18)
}
