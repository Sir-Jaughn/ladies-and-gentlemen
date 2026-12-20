// A small set of engraved emblems. All geometry is fixed, including the rays.
const sword='M0 -47 6 -34 5 15 0 22 -5 15 -6 -34Z M0 -37V12 M-22 11 -17 18 -6 16 0 22 6 16 17 18 22 11 15 14 0 11 -15 14Z M-3 20V37L0 45 3 37V20 M-3 24 3 27 -3 30 3 33 M0 12 4 16 0 20 -4 16Z'
const pistol='M-31 -14 -22 -11 43 -11 46 -7 46 0 9 0 7 4 -1 4 -5 11 -11 13 -18 12 -24 29 -41 28 -32 3 -35 0 -28 -3Z M-26 -7H42M-21 -3H20M37 -11V0 M-31 3 -22 2 -31 24 -36 24Z M-17 11 -14 4H1 M-10 4Q-11 8 -7 10 M32 -11V-14H38V-11'
const rifle='M-82 7 -82 -4 -47 -8 -38 -5 -29 -10H24L29 -6H67V-9H78V-1H29L21 3H-7L-12 17H-23L-19 3H-28L-33 12H-39L-36 2 -47 -1 -76 8Z M-29 -5H20 M-18 -10V-16H8V-10 M-26 -16V-20H14V-16Z M33 -3H65 M-79 -1 -54 -4 M-56 0 -78 4 M73 -9V-1'
const knife='M0 -39Q-12 -23 -6 5L-12 9 -2 10 -3 28 -7 35 0 39 4 33 3 10 11 7 3 4Q-2 -9 0 -39Z M-3 -23 -2 3 M-2 16 3 19 -2 22 3 25'
const icons={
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
const dial=Array.from({length:72},(_,i)=>'<path transform="rotate('+i*5+')" d="M0 -51V-'+(i%3?47:39)+'"/>').join('')
export function relicMark(key,order){
 const art=icons[key].map(([d,angle=0,x=0,y=0,scale=1])=>'<path d="'+d+'" transform="translate('+x+' '+y+') rotate('+angle+') scale('+scale+' '+Math.abs(scale)+')"/>').join('')
 return '<svg class="relic-mark '+order.toLowerCase()+'" viewBox="-120 -58 240 116" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">'+
  '<g opacity=".52" stroke-width=".7"><circle r="52"/><circle r="46"/><circle r="40" stroke-dasharray="1 3"/>'+dial+
  '<path d="M-116 -20V-54H-82M116 -20V-54H82M-116 20V54H-82M116 20V54H82 M-96 0H-61 M96 0H61 M-96 0 -101 -4 -106 0 -101 4Z M96 0 101 -4 106 0 101 4Z M-92 4H-75 M92 4H75"/></g>'+
  '<g stroke-width="1.65" class="relic-glyph">'+art+'</g></svg>'
}
