import {engravings} from './engravings.mjs'
import {fieldMarks} from './field-marks.mjs'
const sword='M0 -47 6 -34 5 15 0 22 -5 15 -6 -34Z M0 -37V12 M-22 11 -17 18 -6 16 0 22 6 16 17 18 22 11 15 14 0 11 -15 14Z M-3 20V37L0 45 3 37V20 M-3 24 3 27 -3 30 3 33 M0 12 4 16 0 20 -4 16Z'
const pistol='M-31 -14 -22 -11 43 -11 46 -7 46 0 9 0 7 4 -1 4 -5 11 -11 13 -18 12 -24 29 -41 28 -32 3 -35 0 -28 -3Z M-26 -7H42M-21 -3H20M37 -11V0 M-31 3 -22 2 -31 24 -36 24Z M-17 11 -14 4H1 M-10 4Q-11 8 -7 10 M32 -11V-14H38V-11'
const rifle='M-82 7 -82 -4 -47 -8 -38 -5 -29 -10H24L29 -6H67V-9H78V-1H29L21 3H-7L-12 17H-23L-19 3H-28L-33 12H-39L-36 2 -47 -1 -76 8Z M-29 -5H20 M-18 -10V-16H8V-10 M-26 -16V-20H14V-16Z M33 -3H65 M-79 -1 -54 -4 M-56 0 -78 4 M73 -9V-1'
const knife='M0 -39Q-12 -23 -6 5L-12 9 -2 10 -3 28 -7 35 0 39 4 33 3 10 11 7 3 4Q-2 -9 0 -39Z M-3 -23 -2 3 M-2 16 3 19 -2 22 3 25'
const icons={...fieldMarks,
 lark:[[pistol,-18,0,0,.79],['M-34 -34Q-23 -48 -8 -31Q-14 -25 -21 -27L-16 -19 M-23 -33Q-30 -39 -43 -33L-32 -29 M27 10L25 21 15 23 25 26 27 36 30 26 40 23 30 21Z']],
 fogbell:[['M-40 -13H31V-15H43V2H-10Q-22 4 -25 32H-45L-34 1 -41 -5Z M-21 1Q-17 22 0 2M-27 -10V-21H-33V-14 M-33 -7H40 M-7 -13V1 M31 -13V2 M-34 23L-29 8 M-36 19L-32 8',-25],['M52 -23L73 -32 M48 -31L58 -45 M55 -14L76 -13']],
 rook:[[rifle,-13],['M-12 -23H-5V-34H4V-23H12V-38H6V-43H-6V-38H-12Z M-3 -38H3 M-57 26H-12 M-43 31H-18']],
 lockgate:[['M-78 25L-66 15 -44 6 -34 7 -21 -5 12 -11 78 -24 80 -14 14 0 -11 8 -27 10 -34 18 -58 23 -74 38Z M-38 8L-32 17 M-21 -5L-15 7 M14 -10L17 -1 M23 -8L78 -19 M-21 9Q-9 23 -4 5M-67 25L-48 17']],
 kingfisher:[['M-43 -40Q-36 4 -10 4Q0 10 10 4Q36 4 43 -40L0 40Z M-33 -12Q-12 -4 0 -2Q12 -4 33 -12 M0 43V-46 M-5 -32L0 -46 5 -32 0 -35Z M-5 25V34L0 41 5 34V25L0 30Z',40]],
 frost:[...[-1,0,1].map(i=>['M0 -36L-4 -14 0 -9 4 -14Z M-1 -11V20L-7 28 -7 35 0 31 7 35 7 28 1 20V-11M-3 8H3M-3 12H3',i*19+20,i*23,0,.95])],
 palm:[['M0 -50L-2 18 0 21 2 18Z M-17 16Q0 14 17 16Q1 40 -17 16 M-2 24V39H2V24 M-4 39H4L2 45H-2Z M-15 18Q-20 40 -3 42',44]],
 keel:[['M2 41H-2V-33L0 -50 3 -34V-30Q23 -44 20 -19L14 -14Q19 -33 4 -24Z M-4 -20H5 M-4 -16H5 M-3 17L3 22 -3 26 3 31 -3 36 M-4 40H4V46H-4Z',41]],
 vesper:[[knife,37,0,0,1.14],['M-35 -26L-31 -19 -24 -15 -31 -11 -35 -4 -39 -11 -46 -15 -39 -19Z M27 17L30 24 37 27 30 29 27 37 24 29 17 27 24 24Z']],
 bellman:[['M-4 42H4L3 18 5 12 9 -34Q0 -48 -9 -34L-5 12 -3 18Z M-8 -30H8M-8 -26H8M-5 9H5 M-4 20L4 24 -4 28 4 32 -4 36 M0 42Q24 2 14 5Q5 7 3 21',36]],
 orchid:[['M-47 32L-23 0 -18 5 -41 37Z M-21 2C-59 -51 43 -51 38 -8S-27 36 -10 0S42 14 22 21Q21 40 48 31 M-36 24L-37 20M-31 17L-32 13 M44 28L55 29 48 35']],
 quay:[['M-3 -32H4L4 44H-4Z M-12 -33H9Q26 -35 32 -42L38 -20Q19 -5 8 -15H-13Z M28 -38L34 -17 M-4 13H4M-4 16H4 M-3 38H3 M-3 19L3 23 -3 27 3 31 -3 35',37]],
 'saint-blade':[[sword,37],['M-18 -22Q-34 -15 -31 1Q-42 -16 -18 -22M18 -22Q34 -15 31 1Q42 -16 18 -22',37]],
 harkon:[[pistol,-21],['M19 23Q19 17 25 8Q32 17 32 23A6.5 6.5 0 0 1 19 23 M22 21L24 25']],
 'horned-bane':[[rifle,-21],['M-22 -13Q-39 -17 -38 -39Q-34 -24 -13 -24L-5 -17 M8 11Q18 31 43 19Q26 38 8 27']],
 talons:[[knife,32,-12],[knife,-32,12]],
 anarash:[['M-3 -44H3V38L0 45 -3 38Z M-3 10 3 13 -3 16 3 19 -3 22 3 25 -3 28 3 31 M-3 -33Q-22 -22 -31 -40Q-42 -18 -28 1Q-27 -18 -3 -13L0 -9 3 -13Q27 -18 28 1Q42 -18 31 -40Q22 -22 3 -33Z M-30 -34Q-33 -19 -29 -8 M30 -34Q33 -19 29 -8 M-7 -23 0 -30 7 -23 0 -16Z',35]],
 regulators:[[pistol,27,-14,-6,-.86],[pistol,-27,14,-6,.86],['M0 15V38 M-7 23H7 M0 11 -2 16 0 20 2 16Z']],
 jehudiel:[['M-50 29 -21 1 -17 5 -45 34Z M-46 26 -42 30 M-22 4Q-37 -23 -9 -30C33 -43 44 10 7 18C-24 25 -22 -17 1 -15S21 10 1 18Q-11 33 21 30Q49 26 51 -6 M-24 -1Q-35 -22 -7 -28Q22 -32 25 -8 M-10 19Q-10 29 9 28 M51 -6Q45 -13 52 -24Q51 -14 56 -16L58 -21Q63 -10 51 -6 M-31 -14H-24M-23 -28 -20 -23M1 -33V-27M20 -26 16 -21M24 10 19 7M19 33V27M42 18 38 14']],
 dawn:[['M-3 -6 3 -6 4 40 0 45 -4 40Z M-6 6H6 M-6 36H6 M-3 12 3 15 -3 18 3 21 -3 24 3 27 -3 30 M0 -47L5 -38 16 -42 15 -31 26 -26 17 -20 20 -8 9 -11 0 -2 -9 -11 -20 -8 -17 -20 -26 -26 -15 -31 -16 -42 -5 -38Z M0 -38 14 -24 0 -10 -14 -24Z M0 -31 5 -24 0 -17 -5 -24Z',38]],
 retribution:[[rifle,-14],['M0 -43V-26M-9 -37H9M0 26V43 M-9 34H9 M-43 -18A46 46 0 0 1 -17 -43 M43 18A46 46 0 0 1 17 43']],
 testament:[['M0 -22Q-14 -34 -42 -27V26Q-12 20 0 32Q12 20 42 26V-27Q14 -34 0 -22Z M0 -22V32 M-43 -21 -47 -20V31Q-13 26 -3 36H3Q13 26 47 31V-20L43 -21 M-23 -18V10 M-31 -10H-15 M9 -14Q21 -20 34 -18 M9 -7Q21 -13 34 -11 M9 0Q21 -6 34 -4 M9 7Q21 1 34 3 M9 14Q16 10 24 10 M-20 24V41L-14 35 -9 44V26']]
}
const inset={kingfisher:.81,quay:.86,axe:.87,bow:.87,anarash:.83}
const dial='<path d="'+Array.from({length:72},(_,i)=>{
 const a=i*Math.PI/36,xy=r=>(r*Math.sin(a)).toFixed(2)+' '+(r*Math.cos(a)).toFixed(2)
 return 'M'+xy(51)+'L'+xy(i%3?47:39)
}).join('')+'"/>'
export function relicMark(key,order='field'){
 const cut=Object.hasOwn(engravings,key)?engravings[key]:null
 if(!cut&&!Object.hasOwn(icons,key))return ''
 const art=cut?'<path transform="scale(.25)" fill="currentColor" stroke="currentColor" stroke-width=".7" fill-rule="evenodd" d="'+cut+'"/>':icons[key].map(([d,angle=0,x=0,y=0,scale=1])=>'<path d="'+d+'" transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+' '+Math.abs(scale)+')"/>').join('')
 return '<svg class="relic-mark '+order.toLowerCase()+'" viewBox="-120 -58 240 116" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">'+
  '<g opacity=".52" stroke-width=".7"><circle r="52"/><circle r="46"/><circle r="40" stroke-dasharray="1 3"/>'+dial+
  '<path d="M-116 -20V-54H-82M116 -20V-54H82M-116 20V54H-82M116 20V54H82 M-96 0H-61 M96 0H61 M-96 0 -101 -4 -106 0 -101 4Z M96 0 101 -4 106 0 101 4Z M-92 4H-75 M92 4H75"/></g>'+
  '<g stroke-width="1.65" class="relic-glyph" transform="scale('+(inset[key]||1)+')">'+art+'</g></svg>'
}
