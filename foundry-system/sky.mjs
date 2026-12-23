// The play map starts at 84° N. One chart unit spans 0.3 degrees.
export function project(lon,lat){return {x:(lon+180)/.3,y:(84-lat)/.3}}
const rad=Math.PI/180
const clamp=n=>Math.max(0,Math.min(1,n))

// Approximate apparent solar time, from NOAA's fractional-year equations.
// The campaign year belongs to the borders. Sunlight follows the actual UTC date.
export function sunlight(now){
 const year=now.getUTCFullYear(),start=Date.UTC(year,0,1)
 const days=(Date.UTC(year+1,0,1)-start)/86400000
 const g=2*Math.PI*((now-start)/86400000-.5)/days
 const {cos,sin}=Math
 const equation=229.18*(.000075+.001868*cos(g)-.032077*sin(g)-.014615*cos(2*g)-.040849*sin(2*g))
 const dec=.006918-.399912*cos(g)+.070257*sin(g)-.006758*cos(2*g)+.000907*sin(2*g)-.002697*cos(3*g)+.00148*sin(3*g)
 const meridian=180-(now.getUTCHours()*60+now.getUTCMinutes()+equation)/4
 const hour=lon=>cos((lon-meridian)*rad)
 const parallel=lat=>({a:sin(lat*rad)*sin(dec),b:cos(lat*rad)*cos(dec)})
 const altitude=(lon,lat)=>{
  const {a,b}=parallel(lat)
  return a+b*hour(lon)
 }
 return {hour,parallel,altitude}
}

// Smooth twilight rather than a hard line across coastlines. Input is sin(elevation).
export function darkness(altitude){
 const t=clamp((.095-altitude)/.32)
 return t*t*(3-2*t)
}

export const anomalies=[
 ['A-01','The return wire',-109,-75.4,'A severed line sends yesterday’s weather report in the operator’s own hand.'],
 ['A-02','Station Zero',-7,-79,'A warm window appears in the ice. Triangulation puts the station three miles below it.'],
 ['A-03','The second dawn',102,-73.7,'Two sunrises register on a single plate. The shadows point in opposite directions.']
].map(([id,name,lon,lat,note])=>({id,name,lon,lat,note,...project(lon,lat)}))

// Fictional scheduled services. Sea routes have their own offshore waypoints.
export const crossings=[
 ['New York – Liverpool',[[-73.75,40.46],[-72.3,39.6],[-58,42],[-40,48],[-19,51],[-10,51],[-6.1,51.8],[-5.2,53.6],[-3.28,53.52]]],
 ['Recife – Dakar',[[-34.86,-8],[-29,-4],[-22,5],[-17.69,14.68]]],
 ['Cape Town – Fremantle',[[18.19,-34.12],[17.6,-35.5],[30,-39],[62,-39.5],[88,-37],[115.7,-32]]],
 ['Bombay – Mombasa',[[72.8,18.9],[68,13],[59,5],[49,-1],[39.7,-4.1]]],
 ['Colombo – Singapore',[[79.83,6.93],[79.85,5.4],[89,5.3],[95,6.7],[98.4,5.3],[101.5,2.6],[103.5,1.2],[103.85,1.25]]],
 ['Yokohama – Honolulu',[[139.9,34.8],[140.25,34.4],[143,34],[155,34.4],[170,32],[180,29],[193,25],[198.7,21.35],[202.1,21.03]]],
 ['San Francisco – Valparaíso',[[-122.67,37.8],[-128,31],[-118,16],[-100,-5],[-83,-25],[-71.65,-33]]],
 ['Manila – Hong Kong',[[120.96,14.5],[120.3,14.3],[118.6,16.1],[115.8,20.6],[114.18,22.28]]],
 ['Sydney – Wellington',[[151.52,-33.94],[161,-39],[170,-39.4],[173.3,-40.04],[174.48,-40.9],[174.62,-41.47],[174.8,-41.45]]]
]
export const flights=[
 ['San Francisco – New York',[-122.4,37.8],[-74,40.7]],
 ['London – Cairo',[-.13,51.5],[31.24,30]],
 ['Paris – Moscow',[2.35,48.86],[37.62,55.75]],
 ['Cairo – Nairobi',[31.24,30],[36.82,-1.29]],
 ['Karachi – Bangkok',[67,24.86],[100.5,13.75]],
 ['Tokyo – Cebu',[139.75,35.68],[123.9,10.31]],
 ['Singapore – Darwin',[103.85,1.29],[130.84,-12.46]],
 ['Buenos Aires – Rio',[-58.4,-34.6],[-43.2,-22.9]],
 ['Lisbon – Dakar',[-9.14,38.72],[-17.5,14.7]]
]
export const relays=[[-74,40.7],[-.13,51.5],[-43.2,-22.9],[31.24,30],[72.8,18.9],[123.9,10.31],[151.2,-33.86]]
