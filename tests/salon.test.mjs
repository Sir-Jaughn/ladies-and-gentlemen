import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {move,projection,openTable,total,poker,color,wheel,rouletteWin} from "../salon/table.mjs";
import {effects,exclusive} from "../salon/effects.mjs";
import {midnightArms,itemFor,bookGroups} from "../foundry-system/library.mjs";
import {character,defaults} from "../foundry-system/ledger.mjs";
import {powers,powerStatus} from "../foundry-system/rules.mjs";
const step=(t,id,action,params={})=>move(t,id,{action,...params});
function lobby(game,users=["a"]){
  let t=step(openTable("gm"),"gm","switch",{game});
  for(const id of users)t=step(step(t,id,"join"),id,"bet",{amount:10,bet:"red"});
  return t;
}
test("Dealer authority, six seats, honest balances and recovery",()=>{
  let t=lobby("blackjack","abcdef");
  for(const action of ["shuffle","deal","pass","reveal","reset","switch","remove","chips","next"])
    assert.throws(()=>step(t,"a",action,{id:"b"}),/seated GM/);
  for(const amount of [-1,Infinity,1.5,"10",900])assert.throws(()=>step(t,"a","bet",{amount}));
  assert.throws(()=>step(t,"g","join"));
  t=step(t,"gm","deal");
  assert.throws(()=>step(t,"a","leave"));
  for(const s of [openTable("gm2",projection(t)),step(t,"gm","reset")]){
    assert(s.seats.every(p=>p.bank===500&&!p.stake&&!p.cards.length));
    assert.equal(new Set(s.shoe).size,52);
  }
});
test("Blackjack stands on soft 17, pays a natural 3:2, hides the hole card",()=>{
  assert.equal(total([12,25,8]),12);
  const t=lobby("blackjack");
  t.shoe=[4,11,12,25]; // player ace, dealer ace, player king, dealer six
  const hand=step(t,"gm","deal"),pub=projection(hand);
  assert.equal(pub.house[1],null);assert(!("shoe" in pub));
  const result=step(hand,"gm","reveal");
  assert.equal(result.seats[0].bank,515);
  assert.equal(step(result,"gm","reset").seats[0].bank,515);
  assert.throws(()=>step(result,"gm","reveal"));
  const retry=step(step(step(result,"a","leave"),"gm","next"),"a","join");
  assert.equal(retry.seats[0].bank,515);
});
test("Blackjack respects seat order, doubles once, draws below 17",()=>{
  const t=lobby("blackjack",["a","b"]);
  t.shoe=[2,8,4,7,3,8,5,4];
  const play=step(t,"gm","deal");
  assert.throws(()=>step(play,"b","hit"));
  assert.throws(()=>step(play,"gm","reveal"));
  const d=step(play,"a","double");
  assert.equal(d.seats[0].stake,20);assert.equal(d.seats[0].bank,480);
  assert.throws(()=>step(d,"a","double"));
  const done=step(step(d,"b","stand"),"gm","reveal");
  assert.equal(done.house.length,3);
  assert.equal(done.seats[0].bank,520);
});
test("European wheel covers every number once, zero and payouts",()=>{
  assert.equal(new Set(wheel).size,37);
  for(const n of wheel){
    assert(n>=0&&n<=36);assert.equal(rouletteWin(String(n),n),36);
    for(const out of ["red","black","even","odd","low","high"])if(!n)assert.equal(rouletteWin(out,n),0);
    if(n)assert.equal(rouletteWin(color(n),n),2);
  }
  assert.equal(color(1),"red");assert.equal(color(10),"black");assert.equal(color(0),"green");
  const t=lobby("roulette");
  assert.throws(()=>step(t,"a","bet",{amount:10,bet:"-1"}));
  const r=step(t,"gm","deal");
  assert.equal(r.seats[0].bank,490+10*rouletteWin("red",r.wheel));
});
test("Poker wheel straight, kicker order, showdown secrecy and pot conservation",()=>{
  assert.equal(poker([12,0,1,2,3]).label,"Straight flush");
  assert.equal(poker([8,9,10,11,12]).label,"Royal flush");
  assert(poker([8,21,34,7,20]).score>poker([3,4,5,8,9]).score);
  assert(poker([1,14,12,7,4]).score>poker([1,14,11,9,8]).score);
  const play=step(lobby("poker","abcdef"),"gm","deal");
  assert(projection(play).seats.every(s=>s.cards.every(n=>n===null)));
  for(const cards of [[0,1,2,3],[1,1],[5],[-1],["0"]])assert.throws(()=>step(play,"a","draw",{cards}));
  let t=play;
  for(const id of "abcdef")t=step(t,id,"draw",{cards:[0,2,4]});
  assert.equal(t.shoe.length,4);
  assert.equal(new Set([...t.shoe,...t.seats.flatMap(s=>s.cards)]).size,34);
  const r=step(t,"gm","reveal");
  assert.equal(r.seats.reduce((n,p)=>n+p.bank,0),3000);
  assert(r.seats.every(s=>s.cards.length===5));
  assert.equal(step(lobby("poker"),"gm","deal").house.length,5);
});
test("Midnight equipment and gifts work with the existing schema 1 format",()=>{
  const system=defaults();system.calling="Medium";
  const actor={name:"Agent Marr",type:"agent",uid:"salon-001",schema:1,format:"lng-agent",system,items:midnightArms.map(([k])=>itemFor(k))};
  const round=character(JSON.parse(JSON.stringify(character(actor))));
  assert.equal(round.items.length,12);
  assert.equal(bookGroups.Weapons.filter(e=>e.facts.Collection==="Midnight issue").length,12);
  for(const i of round.items)assert.equal(i.system.damage,actor.items.find(s=>s.name===i.name).system.damage);
  for(const key of ["lantern","mending","malison","silence"]){
    assert(powerStatus(round,key).ready);assert(powers[key].distance);
    assert(bookGroups.Abilities.some(e=>e.key===key));
  }
  const pkg=JSON.parse(readFileSync(new URL("../salon/module.json",import.meta.url)));
  assert.equal(pkg.id,"lng-salon");
  assert.equal(pkg.version,JSON.parse(readFileSync(new URL("../foundry-system/system.json",import.meta.url))).version);
  assert(exclusive("eclipse")&&exclusive("rift")&&exclusive("beast")&&exclusive("clear"));
  assert.equal(Object.keys(effects).length,16);
});
