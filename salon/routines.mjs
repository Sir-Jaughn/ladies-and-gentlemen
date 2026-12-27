// Relative times in milliseconds. Each part names a fixed, independently
// previewable cue. No filenames, timers or document changes in a routine.
const part=(key,start,ms,pack,origin=false)=>({key,start,ms,pack,origin});
const source=(key,ms,pack)=>part(key,0,ms,pack,true);
const j="jb2a",e="eskie-free",b="blfx";
const routine=(name,icon,color,group,hint,...parts)=>({
  entry:[name,icon,color,group,Math.max(...parts.map(p=>p.start+p.ms)),hint],parts
});
const gift=(name,icon,hint,...parts)=>routine(name,icon,"#9dddec","Medium",hint,...parts);
const party=(name,icon,hint,...parts)=>routine(name,icon,"#f0d391","Party",hint,...parts);
const director=(name,icon,hint,...parts)=>routine(name,icon,"#f69a82","Director",hint,...parts);
const calling=(name,icon,color,hint,...parts)=>routine(name,icon,color,"Callings",hint,...parts);

export const routines={
  tele:gift("Telekinesis","aura","A blue arc draws a lifting circle around the target. Move objects separately.",
    source("enchant",900,e),part("arc",360,650,b),part("circle",650,1250,j)),
  pulse:gift("Kinetic Pulse","lightning","A charge in the caster’s hands breaks into a shock wave at the target.",
    source("enchant",660,b),part("arc",260,580,j),part("punch",510,790,e)),
  echo:gift("Psychometry","book","A memory flickers inside two overlapping seals.",
    part("circle",0,1630,e),part("enchant",470,1670,j)),
  sight:gift("Spirit Sight","eye","A ring of violet mist parts under a narrow silver halo. Hidden tokens stay hidden.",
    part("veil",0,1480,b),part("seraph",640,1850,j)),
  ward:gift("Veil Ward","mage-shield","A ring of light locks into a shield around the caster.",
    part("circle",0,1270,e),part("shield",410,1500,j)),
  lantern:gift("Lantern of Salt","sun","A cold flame lights a trail of protective sigils.",
    part("enchant",0,950,j),part("circle",260,2140,e),part("grace",930,1470,b)),
  mending:gift("White Thread","heal","A fine line of light travels to an ally and opens into healing rings.",
    source("chant",1080,e),part("thread",230,1050,j),part("absolve",800,1590,b)),
  silence:gift("Hush of Velvet","invisible","A dark mantle folds over a momentary seal.",
    source("chant",820,b),part("circle",260,1250,j),part("veil",540,1560,e)),
  malison:gift("Black Glass Hex","skull","A violet lance shatters into a curse mark.",
    source("veil",860,e),part("lance",300,1090,b),part("curse",810,1350,j)),
  bind:gift("Binding Thread","aura","A tracer draws taut and spectral chains close around the target.",
    part("thread",0,960,e),part("chains",570,1890,j),part("shield",1470,960,b)),
  brace:party("Hold the line","holy-shield","A golden signal passes from the leader to one ally and raises a shield.",
    source("grace",1230,e),part("thread",340,1060,j),part("shield",920,1650,b)),
  rescue:party("Field rescue","heal","Mark a casualty, send a pulse of light and signal that aid has arrived.",
    part("medicine",0,1380,j),part("thread",260,1070,e),part("absolve",950,1420,b)),
  pair:party("Double tap","target","Two shots leave the same muzzle and land in quick succession.",
    part("quickdraw",0,850,j),part("quickdraw",260,850,e)),
  sweep:party("Search the scene","eye","A search light crosses the scene and marks a point of interest for the team.",
    source("enchant",970,j),part("thread",290,1200,e),part("circle",1030,1540,b)),
  reconstruct:calling("Reconstruct","eye","#ffcf72","Investigator · Clockwork winds back at the scene of the clue. A spectral thread and a green mark pick out the missing moment.",
    source("watch",1570,b),part("thread",550,1300,e),part("waymark",1340,1450,j)),
  intercept:calling("Intercept","mage-shield","#ff927c","Enforcer · A challenge flashes over the guardian. A shock wave gives way to a blue shield over the ally. Move the tokens separately.",
    source("enchant",930,e),part("wave",340,1120,b),part("shield",850,1740,j)),
  afterimage:calling("Afterimage","invisible","#daafff","Medium · A blue detection circle parts the veil. A violet eye opens where the spirit crossed.",
    source("circle",1470,b),part("veil",520,1850,j),part("watch",1400,1460,e)),
  reference:calling("Cross-reference","book","#93caff","Scholar · A gilt seal opens over the notes. A thread of light connects it to a constellation at the second source.",
    source("circle",1560,j),part("thread",440,1370,b),part("waymark",1250,1590,e)),
  triage:calling("Triage","heal","#76efce","Physician · A pulse leaves the physician’s hands and marks the casualty. The green flare signals the priority for treatment.",
    source("medicine",1030,e),part("thread",260,1230,j),part("absolve",980,1530,b)),
  backtrack:calling("Backtrack","target","#baee89","Scout · Mark the last reliable position. Follow the trail of sparks to a blue beacon at the trailhead.",
    source("waymark",1070,j),part("thread",260,1460,e),part("waymark",1200,1520,b)),
  omen:director("Thirteenth stroke","sun","A clock winds backwards as the sun disappears over the scene.",
    part("requiem",0,3120,b),part("eclipse",1530,2650,e)),
  breach:director("The breach","eye","Open a rift under the selected token. A silhouette rises and dissolves without changing its art.",
    part("rift",0,2600,e),part("beast",850,1850,j),part("mist",2030,1300,b)),
  pursuit:director("The hunt","skull","A flock descends on a visible target, followed by a claw strike and a lingering mark.",
    part("flock",0,1720,j),part("claw",870,920,b),part("curse",1250,1600,e))
};
export const routineEntries=Object.fromEntries(Object.entries(routines).map(([k,r])=>[k,r.entry]));
