import {games,wheel,color,stakes,cardName,total,poker} from "./table.mjs";
import {effects,exclusive,image} from "./effects.mjs";
const escape=s=>String(s??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const btn=(act,label,attrs="")=>`<button type="button" data-action="${act}" ${attrs}>${label}</button>`;
const primary='class="lng-gold"';
const rule={
  blackjack:"Beat the dealer without going over 21. Aces count as 1 or 11. The dealer stands on all 17s. Natural blackjack pays 3 to 2. Double takes one last card.",
  roulette:"Single zero. A number pays 35 to 1, outside bets pay even money. Green zero beats all outside bets.",
  poker:"Each player antes 10. Select up to three cards to replace once, stand pat or fold. Best five-card hand takes the pot. Ties split it in seat order. Play solo against a dealer who holds all five."
};
const card=(n,i,pick=false)=>{
  const name=n==null?"":cardName(n);
  const style=`style="--i:${i}" class="lng-card ${n==null?"down":n>=13&&n<39?"red":""}"`;
  const label=n==null?"◆":`<b>${name.slice(0,-1)}</b><span>${name.at(-1)}</span>`;
  return pick?`<button type="button" data-discard="${i}" aria-label="Replace ${name}" aria-pressed="false" ${style}>${label}</button>`:`<span ${style}>${label}</span>`;
};
const hand=(cards,pick=false)=>`<div class="lng-cards">${cards.map((c,i)=>card(c,i,pick)).join("")}</div>`;
const wagerOpts=[["red","Red"],["black","Black"],["odd","Odd"],["even","Even"],["low","1 – 18"],["high","19 – 36"],...Array.from({length:37},(_,i)=>[String(i),"No. "+i])];
const wheelView=n=>{
  const angle=360/37,pocket=n==null?0:wheel.indexOf(n);
  const sectors=wheel.map((x,i)=>`${x===0?"#257758":color(x)==="red"?"#a13739":"#17191b"} ${i*angle}deg ${(i+1)*angle}deg`).join(",");
  return `<div class="lng-wheel ${n==null?"":"spun"}" style="--landing:${1440-pocket*angle}deg">
    <div style="background:conic-gradient(from ${-angle/2}deg,${sectors})">${wheel.map((x,i)=>`<b style="transform:rotate(${i*angle}deg)">${x}</b>`).join("")}</div>
    <strong>${n==null?"◆":n}</strong></div>`;
};
export function tableView(t,user,canDeal,canClaim,privateCards){
  const gm=user.isGM;
  if(!t.host||!game.users.get(t.host)?.active||canClaim&&t.host===user.id){
    return `<div class="lng-empty"><div class="lng-suits">♠ ♥ ♦ ♣</div><h2>${t.host?"Dealer paused":"The Midnight Salon"}</h2>
      <p>${t.host?"Unsettled chips return to their seats when a GM resumes.":"Blackjack, roulette and five-card draw. Each guest starts with 500 fictional chips."}</p>
      ${canClaim?btn("host",t.host?"Resume as dealer":"Take the dealer seat",primary):"Waiting for the active GM to open the table."}</div>`;
  }
  const playing=t.phase==="play",betting=t.phase==="bets",bj=t.game==="blackjack",pokerGame=t.game==="poker";
  const me=t.seats.find(p=>p.id===user.id);
  const active=t.seats.filter(p=>p.stake&&!p.done);
  const turn=playing&&active.includes(me)&&(!bj||active[0]===me);
  const name=id=>escape(game.users.get(id)?.name||"Absent guest");
  const bank=t.seats.reduce((v,s)=>v+s.stake,0);
  const result=t.phase==="result";
  const prompt=betting?bank?"Bets in · "+bank+" chips":"Bets open":result?"Round settled":!active.length?"Ready for the dealer to reveal":turn?"Your move":bj?"To play · "+name(active[0].id):"Waiting for "+active.length+" hand"+(active.length===1?"":"s");
  let actions="";
  if(canDeal){
    actions=`<div class="lng-bar lng-curator"><span>Dealer</span>${betting?`<select aria-label="Game" data-game ${bank?"disabled":""}>${Object.entries(games).map(([k,v])=>`<option value="${k}" ${k===t.game?"selected":""}>${v}</option>`).join("")}</select>
      ${t.game==="roulette"?"":btn("shuffle","Shuffle")}${btn("deal",t.game==="roulette"?"Spin":"Deal",bank?primary:"disabled")}`:playing?btn("reveal",bj?"Play dealer":"Show hands",active.length?"disabled":primary):btn("next","Next round",primary)}
      ${btn("reset","Reset round")}${!playing?btn("closeTable","Close table"):""}</div>`;
  }
  let control="";
  if(!me)control=betting?btn("join",canDeal?"Join as player too":"Take a player seat",t.seats.length<6?primary:"disabled"):"Seats reopen next round.";
  else if(betting){
    const available=me.bank+me.stake;
    control=`<span>${pokerGame?"Ante":"Place bet"}</span>${t.game==="roulette"?`<select aria-label="Wager" data-wager>${wagerOpts.map(([v,label])=>`<option value="${v}" ${me.bet===v?"selected":""}>${label}</option>`).join("")}</select>`:""}
      ${(pokerGame?[10]:stakes).map(n=>btn("bet",n,`data-amount="${n}" class="lng-chip" ${available<n?"disabled":""}`)).join("")}
      ${me.stake?btn("bet","Return bet",'data-amount="0"'):""} ${available<10?"Ask the GM for chips.":""}${btn("leave","Leave seat")}`;
  }else if(turn&&bj){
    control=btn("hit","Hit",primary)+btn("stand","Stand")+(me.cards.length===2&&me.bank>=me.stake?btn("double","Double"):"");
  }else if(turn&&pokerGame){
    control=privateCards?`<span>Choose 0–3</span>${hand(privateCards,true)}${btn("draw","Keep hand",primary)}${btn("fold","Fold")}`:"Waiting for the dealer’s private hand message…";
  }else if(result)control=btn("leave","Leave seat");
  else control=me.stake?me.folded?"Folded":"Waiting for the other hands.":"Sitting out this hand.";
  const table=t.game==="roulette"?wheelView(t.wheel):t.house.length?hand(t.house)+(!playing?`<strong>${bj?total(t.house):poker(t.house).label}</strong>`:""):
    pokerGame&&playing?`<strong>Pot · ${bank}</strong>`:`<div class="lng-deck" aria-label="Deck ready">♠</div><small>${t.last}</small>`;
  return `<div class="lng-dealer"><span>♛ &nbsp; ${name(t.host)} · Dealer</span><span>Round ${t.round} / ${games[t.game]}</span></div>
   ${actions}<div class="lng-felt ${result&&t.game==="roulette"?"lng-spinning":""}">${table}<div role="status">${prompt}</div></div>
   <div class="lng-bar lng-actions">${control}</div>
   <div class="lng-seats ${result&&t.game==="roulette"?"lng-payout":""}">${t.seats.map(p=>{
     const own=me===p;
     const cards=own&&privateCards&&pokerGame&&playing?privateCards:p.cards;
     const mods=canDeal&&playing&&active.includes(p)&&(!bj||p===active[0])?btn("pass",bj?"Stand for seat":"Keep for seat",`data-user="${p.id}"`):
       canDeal&&!playing&&!own?btn("remove","Unseat",`data-user="${p.id}"`):"";
     return `<section class="${own?"mine":""}"><div><b>${name(p.id)}${own?" · You":""}</b><span>${p.bank} chips</span></div>
       ${cards.length?hand(cards):""}<div><span>${escape(p.note)||(p.stake?"● "+p.stake+" "+p.bet:"No bet")} ${playing&&p.done?"✓":""}</span>
       ${bj&&cards.length?`<b>${total(cards)}</b>`:""}${mods}
       ${canDeal&&betting&&p.bank+p.stake<10?btn("chips","Refill",`data-user="${p.id}"`):""}</div></section>`;
   }).join("")}</div>
   <p class="lng-notes">${rule[t.game]} <em>Fictional chips only. No character funds are used.</em></p>`;
}
export function palette(gm){
  return `<p class="lng-notes">Select your token, then target a visible token for a strike or ritual. With no target, the effect plays on you. Forms affect only the selected token. Restore before disabling the module.</p>`+
  ["Strike","Ritual","Form","Director"].filter(k=>k!=="Director"||gm).map(category=>
    `<h3>${category==="Director"?"Director · GM only":category}</h3><div class="lng-cues">${Object.entries(effects).filter(([,v])=>v[3]===category).map(([k,[title,icon]])=>
      btn("fx",`<img alt="" src="${image(icon)}">${title}`,`data-key="${k}"`)).join("")}</div>`
  ).join("")+`<p class="lng-notes">Visuals only. Resolve hits, healing and Focus on the sheet. ${gm?"Eclipse and Clear affect this scene. Open a rift plays on a selected token.":""}</p>`;
}
export function kit(gm){
  return `<h2>At the table</h2><p>Use Shift + G to open the Salon. Choose Effects to cast from your selected token. Drag installed macros from the Macro Directory to your hotbar.</p>
  ${gm?`<h3>Curator · GM only</h3><p>Create or refresh two folders under Ladies &amp; Gentlemen. Only the GM folder contains dealer commands and scene-wide effects. Existing unrelated macros are left alone.</p>${btn("install","Install or refresh macros",primary)}
    <p>Take the dealer seat in Table. Choose a game before anyone bets. Deal after the guests are ready. A missing player can be stood or held by the dealer. Reset returns pending bets. Closing the table clears the session’s chip stacks.</p>`:"<p>The GM installs the player folder. The Effects tab works even without hotbar shortcuts.</p>"}
  <h3>Player etiquette</h3><p>Click one chip to set your total stake. You can replace or return it until the deal. Each guest starts with 500 chips. Poker cards arrive by GM whisper. Other guests see card backs until showdown.</p>
  ${Object.keys(games).map(k=>`<h3>${games[k]}</h3><p>${rule[k]}</p>`).join("")}`;
}
