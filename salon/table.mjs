// Only the dealer owns this state. Publish projection(), never the shoe.
export const games = {blackjack:"Blackjack",roulette:"Roulette",poker:"Five-card draw"};
export const wheel = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
export const color = n => !n ? "green" : wheel.indexOf(n)%2 ? "red" : "black";
export const suits = "♠♥♦♣";
export const faces = ["2","3","4","5","6","7","8","9","10","J","Q","K","A"];
export const cardName = n => faces[n%13]+suits[Math.floor(n/13)];
export const stakes = [10,20,50,100];
export const ranks = ["High card","One pair","Two pair","Three of a kind","Straight","Flush","Full house","Four of a kind","Straight flush"];
const requireThat = (test,text) => { if(!test) throw new Error(text); };
function pick(n){
  const bytes=new Uint32Array(1), cap=4294967296 - 4294967296%n;
  do {crypto.getRandomValues(bytes);} while(bytes[0]>=cap);
  return bytes[0]%n;
}
function shuffle(){
  const cards=Array.from({length:52},(_,i)=>i);
  for(let i=51;i>0;i--){
    const j=pick(i+1);
    [cards[j],cards[i]]=[cards[i],cards[j]];
  }
  return cards;
}
export function total(cards){
  let aces=0, sum=0;
  for(const n of cards){if(n%13===12){aces++;sum++;}else sum+=Math.min(10,n%13+2);}
  return sum+(aces&&sum<=11?10:0);
}
export function poker(cards){
  const v=cards.map(n=>n%13+2).sort((a,b)=>b-a);
  const flush=cards.every(n=>Math.floor(n/13)===Math.floor(cards[0]/13));
  const groups=Array.from(new Set(v)).map(n=>[v.filter(x=>x===n).length,n]).sort((a,b)=>b[0]-a[0]||b[1]-a[1]);
  const high=groups.length===5 && (v[0]-v[4]===4?v[0]:v.join()==="14,5,4,3,2"?5:0);
  const [a,b]=groups.map(g=>g[0]);
  const rank=high&&flush?8:a===4?7:a===3&&b===2?6:flush?5:high?4:a===3?3:a===2&&b===2?2:a===2?1:0;
  const digits=high?[high]:groups.map(g=>g[1]);
  const score=Array.from({length:5},(_,i)=>digits[i]||0).reduce((s,n)=>s*15+n,rank);
  return {score,label:rank===8&&high===14?"Royal flush":ranks[rank]};
}
export function rouletteWin(bet,n){
  if(typeof bet==="string" && String(n)===bet)return 36;
  if(n===0)return 0;
  return bet===color(n)||bet===(n%2?"odd":"even")||bet===(n<=18?"low":"high") ? 2 : 0;
}
const betOK=b=>typeof b==="string"&&(/^(0|[1-9]|[12]\d|3[0-6])$/.test(b)||["red","black","odd","even","low","high"].includes(b));
function credit(s,amount,label){
  s.bank+=amount;
  const delta=amount-s.stake;
  s.note=label+" · "+(delta===0?"push":(delta>0?"+":"")+delta);
  s.stake=0;
}
function refund(s){s.bank+=s.stake;s.stake=0;}
function clear(s){
  refund(s);
  Object.assign(s,{note:"",bet:"",cards:[],done:false,folded:false});
}
export function openTable(gm,previous={}){
  const seats=structuredClone(previous.seats||[]);
  seats.forEach(clear);
  return {host:gm,session:Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-"),round:(previous.round||0)+1,rev:0,game:previous.game||"blackjack",
    phase:"bets",seats,house:[],shoe:shuffle(),wheel:null,banks:{...previous.banks},shuffles:1,last:"Table open"};
}
export function projection(t){
  const {shoe,...rest}=t;
  const view=structuredClone(rest);
  if(t.phase==="play"){
    if(t.game==="blackjack")view.house=[t.house[0],null];
    if(t.game==="poker"){
      view.house=t.house.map(()=>null);
      for(const s of view.seats)s.cards=s.cards.map(()=>null);
    }
  }
  return view;
}
function settle(t){
  const players=t.seats.filter(s=>s.stake);
  if(t.game==="blackjack"){
    if(players.some(s=>total(s.cards)<21||s.cards.length>2&&total(s.cards)===21))
      while(total(t.house)<17)t.house.push(t.shoe.pop());
    const d=total(t.house), natural=d===21&&t.house.length===2;
    for(const s of players){
      const n=total(s.cards), bj=n===21&&s.cards.length===2;
      const rate=n>21?0:bj?(natural?1:2.5):natural?0:d>21||n>d?2:n===d?1:0;
      credit(s,s.stake*rate,n>21?"Bust":bj?"Blackjack":String(n));
    }
  }else if(t.game==="poker"){
    const live=players.filter(s=>!s.folded);
    const high=Math.max(-1,...live.map(s=>poker(s.cards).score),t.house.length?poker(t.house).score:-1);
    const winners=live.filter(s=>poker(s.cards).score===high);
    const count=winners.length+Number(t.house.length>0&&poker(t.house).score===high);
    const pot=players.reduce((n,s)=>n+s.stake,0)+(t.house.length?10:0);
    // An odd chip is awarded in seat order.
    let extra=pot%count;
    for(const s of players){
      const prize=winners.includes(s)?Math.floor(pot/count)+Number(extra-- > 0):0;
      credit(s,prize,s.folded?"Fold":poker(s.cards).label);
    }
  }else{
    t.wheel=pick(37);
    for(const s of players)credit(s,s.stake*rouletteWin(s.bet,t.wheel),s.bet);
  }
  t.phase="result";
  t.last="Round settled";
}
function deal(t){
  const players=t.seats.filter(s=>s.stake);
  requireThat(players.length,"Place at least one bet first.");
  t.phase="play";
  if(t.game==="roulette"){settle(t);return;}
  const blackjack=t.game==="blackjack";
  for(let i=0;i<(blackjack?2:5);i++){
    for(const s of players)s.cards.push(t.shoe.pop());
    if(blackjack||players.length===1)t.house.push(t.shoe.pop());
  }
  for(const s of players)s.done=blackjack&&(total(s.cards)===21||total(t.house)===21);
  t.last="Cards dealt";
}
// Untrusted player input is interpreted as one move by its authenticated sender.
export function move(state,id,cmd){
  const t=structuredClone(state), gm=id===t.host;
  const betting=t.phase==="bets",playing=t.phase==="play",bj=t.game==="blackjack";
  const s=t.seats.find(p=>p.id===id);
  const active=t.seats.filter(p=>p.stake&&!p.done);
  const curator=()=>requireThat(gm,"Only the seated GM can do that.");
  const seat=()=>requireThat(s,"Take a seat first.");
  t.rev++;
  switch(cmd.action){
    case "join":{
      requireThat(betting&&!s&&t.seats.length<6,"Seats open between rounds. Six seats maximum.");
      const p={id,bank:t.banks[id]??500,stake:0}; clear(p);t.seats.push(p);break;
    }
    case "leave":
    case "remove":{
      const user=cmd.action==="leave"?id:cmd.id;
      if(cmd.action==="remove")curator();
      requireThat(!playing,"Finish or void this round first.");
      const p=t.seats.find(s=>s.id===user);
      requireThat(p,"Seat unavailable.");refund(p);t.banks[user]=p.bank;
      t.seats=t.seats.filter(s=>s!==p);break;
    }
    case "chips":{
      curator();const p=t.seats.find(p=>p.id===cmd.id);
      requireThat(betting&&p&&p.bank+p.stake<10,"Only empty stacks can be replenished.");p.bank=500;break;
    }
    case "bet":{
      seat();
      requireThat(betting&&(cmd.amount===0||stakes.includes(cmd.amount))&&cmd.amount<=s.bank+s.stake,"Choose an available stake.");
      requireThat(t.game!=="poker"||[0,10].includes(cmd.amount),"The ante is ten.");
      requireThat(t.game!=="roulette"||!cmd.amount||betOK(cmd.bet),"Choose a valid pocket or outside bet.");
      refund(s);s.stake=cmd.amount;s.bank-=s.stake;
      s.bet=s.stake&&t.game==="roulette"?cmd.bet:"";break;
    }
    case "shuffle":
      curator();requireThat(betting&&t.game!=="roulette","Shuffle only before dealing.");t.shoe=shuffle();t.shuffles++;t.last="Deck shuffled";break;
    case "deal":
      curator();requireThat(betting,"Wait for the next round.");deal(t);break;
    case "pass":{
      curator();const p=active.find(p=>p.id===cmd.id);
      requireThat(playing&&p&&(!bj||active[0]===p),"That seat has no move.");p.done=true;p.note=bj?"Dealer stood":"Dealer held";break;
    }
    case "hit":case "stand":case "double":{
      seat();requireThat(playing&&bj&&active[0]===s,"Wait for your turn.");
      if(cmd.action==="double"){
        requireThat(s.cards.length===2&&s.bank>=s.stake,"Double on the first two cards with enough chips.");
        s.bank-=s.stake;s.stake*=2;
      }
      if(cmd.action!=="stand")s.cards.push(t.shoe.pop());
      s.done=cmd.action!=="hit"||total(s.cards)>=21;break;
    }
    case "draw":case "fold":{
      seat();requireThat(playing&&t.game==="poker"&&active.includes(s),"This hand is closed.");
      if(cmd.action==="fold"){
        requireThat(t.house.length||t.seats.filter(p=>p.stake&&!p.folded).length>1,"Last hand must stay in.");
        s.folded=true;
      }else{
        const a=cmd.cards;
        requireThat(Array.isArray(a)&&a.length<=3&&new Set(a).size===a.length&&a.every(i=>Number.isInteger(i)&&i>=0&&i<5),"Select up to three different cards.");
        for(const i of a)s.cards[i]=t.shoe.pop();
      }
      s.done=true;break;
    }
    case "reveal":
      curator();requireThat(playing&&!active.length,"Some hands are still playing.");settle(t);break;
    case "next":case "reset":case "switch":{
      curator();
      if(cmd.action==="next")requireThat(t.phase==="result","The round is still open.");
      if(cmd.action==="switch"){
        requireThat(betting&&Object.hasOwn(games,cmd.game)&&!t.seats.some(p=>p.stake),"Clear bets or reset before switching.");
        t.game=cmd.game;
      }
      t.round++; t.seats.forEach(clear);t.shoe=shuffle();t.shuffles++;
      t.house=[];t.wheel=null;t.phase="bets";t.last=cmd.action==="reset"?"Open stakes refunded":"Bets open";break;
    }
    default:throw Error("Unknown table action.");
  }
  return t;
}
