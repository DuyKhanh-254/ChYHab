'use strict';
const fs=require('node:fs');
const path=require('node:path');
const {randomUUID,randomInt} = require('node:crypto');
const {gameCatalog,buildRound} = require('./js/game-pool');
const data={};
require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'js/data.js'),'utf8'),{window:data});
const catalog=new Map(gameCatalog(data.CHYHAB_VOCAB).map(w=>[w.id,w]));
const rooms=new Map();
function duel({action,code,token,ids,index,answer,attempt}, now=Date.now()) {
  if(action==='create'||action==='join') {
    if(!Array.isArray(ids)||ids.length>512) throw Error('Invalid set');
    const words=[...new Set(ids.filter(id=>catalog.has(id)))];
    if(!words.length) throw Error('No words');
    const player={token:randomUUID(),words,seen:now,score:0,wrong:0,index:0,done:false};
    if(action==='create') {
      if(rooms.size>=256) throw Error('Room limit');
      do {code=String(randomInt(100000,1000000));} while(rooms.has(code));
      rooms.set(code,{players:[player]});
    } else {
      const room=rooms.get(code);
      if(!room||room.players.length!==1||room.closed||now-room.players[0].seen>60000) throw Error('Room unavailable');
      const shared=room.players[0].words.filter(id=>words.includes(id));
      if(!shared.length) throw Error('No shared words');
      room.deck=buildRound(shared.map(id=>catalog.get(id)));
      room.players.push(player);
    }
    return {code,token:player.token};
  }
  const room=rooms.get(code);
  const me=room?.players.find(p=>p.token===token);
  if(!me) throw Error('Room unavailable');
  const rival=room.players.find(p=>p!==me);
  if(me.done && rival?.done) {
    if(action==='answer' && attempt && me.last?.attempt===attempt) return me.last.state;
    if(action==='answer') throw Error('Question expired');
    return {score:me.score,rival:rival.score,done:true,finished:true,total:room.deck.length};
  }
  if(action==='leave') {room.closed=true;return {};}
  me.seen=now;
  if(room.closed||rival && now-rival.seen>60000) {room.closed=true;return {closed:true};}
  if(!rival) return {waiting:true};
  let feedback;
  if(action==='answer') {
    if(attempt && me.last?.attempt===attempt) return me.last.state;
    if(typeof answer!=='string'||answer.length>150) throw Error('Invalid answer');
    if(me.done||index!==me.index) throw Error('Question expired');
    const q=room.deck[index];
    const correct=q.answer===answer || (q.mode==='gap'&&q.answer.slice(1)===answer);
    feedback={correct,answer:q.answer,word:q.entry.word,meaning:q.entry.meaning};
    if(correct) me.score++; else me.wrong++;
    me.index++;
    me.done=me.wrong===3||me.index===room.deck.length;
  }
  const state={feedback,deck:action==='start'?room.deck.map(q=>({
    mode:q.mode,prompt:q.prompt,options:q.options,entry:q.mode==='gap'?{meaning:q.entry.meaning}:{}
  })):undefined,score:me.score,rival:rival.score,
    done:me.done,finished:me.done&&rival.done,total:room.deck.length};
  if(feedback && attempt) me.last={attempt,state};
  return state;
}
setInterval(()=>{
  for(const [code,r] of rooms) if(r.players.every(p=>Date.now()-p.seen>120000)) rooms.delete(code);
},30000).unref();
module.exports={duel,vocab:data.CHYHAB_VOCAB.map(({id,word,meaning,level})=>({id,word,meaning,level}))};
