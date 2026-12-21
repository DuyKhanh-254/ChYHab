'use strict';
// Local practice server. No persistent accounts, wallet or chat logs.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {randomUUID,randomInt} = require('node:crypto');
const {gameCatalog,buildRound} = require('./js/game-pool');
const data={};
require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'js/data.js'),'utf8'),{window:data});
const catalog=new Map(gameCatalog(data.CHYHAB_VOCAB).map(w=>[w.id,w]));
const rooms=new Map();
function duel({action,code,token,ids,index,answer}, now=Date.now()) {
  if(action==='create'||action==='join') {
    const words=[...new Set(ids.filter(id=>catalog.has(id)))];
    if(!words.length) throw Error('No words');
    const player={token:randomUUID(),words,seen:now,score:0,wrong:0,index:0,done:false};
    if(action==='create') {
      do {code=String(randomInt(100000,1000000));} while(rooms.has(code));
      rooms.set(code,{players:[player]});
    } else {
      const room=rooms.get(code);
      if(!room||room.players.length!==1||room.closed) throw Error('Room unavailable');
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
  if(action==='leave') {room.closed=true;return {};}
  me.seen=now;
  if(room.closed||rival && now-rival.seen>60000) return {closed:true};
  if(!rival) return {waiting:true};
  if(action==='answer') {
    if(me.done||index!==me.index) throw Error('Question expired');
    const q=room.deck[index];
    const correct=q.answer===answer || (q.mode==='gap'&&q.answer.slice(1)===answer);
    if(correct) me.score++; else me.wrong++;
    me.index++;
    me.done=me.wrong===3||me.index===room.deck.length;
  }
  return {deck:action==='start'?room.deck:undefined,score:me.score,rival:rival.score,
    done:me.done,finished:me.done&&rival.done,total:room.deck.length};
}
setInterval(()=>{
  for(const [code,r] of rooms) if(r.players.every(p=>Date.now()-p.seen>120000)) rooms.delete(code);
},30000).unref();

async function coach({role,topic,words,messages}) {
  const system='You are ChyChy, a friendly English tutor speaking as a '+role+
    '. Use simple English. Keep it school-safe, non-romantic, never ask for private details. Topic: '+topic+
    '. Target expressions: '+words.join(', ')+'. Respond to the last message naturally. Correct one real error briefly if needed, then ask a related question in a new context. Max 35 words.';
  const reply=await fetch('http://127.0.0.1:11434/api/chat',{
    method:'POST',redirect:'error',signal:AbortSignal.timeout(60000),
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model:'qwen3.5:2b',stream:false,think:false,options:{num_predict:100,num_ctx:2048},
      messages:[{role:'system',content:system},...messages.slice(-6).map(m=>({role:m.mine?'user':'assistant',content:m.text}))]})
  });
  const text=(await reply.json()).message?.content?.trim();
  if(!reply.ok||!text) throw Error('Local model unavailable');
  return {text};
}
const port=8769;
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.jpg':'image/jpeg','.webp':'image/webp','.woff2':'font/woff2'};
if(require.main===module) http.createServer(async(req,res)=>{
  const host=req.headers.host;
  const send=(status,value)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(value));};
  res.setHeader('Cache-Control','no-store');
  res.setHeader('Content-Security-Policy',"default-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'");
  if(!['localhost:'+port,'127.0.0.1:'+port].includes(host)) return send(403,{});
  try {
    const url=new URL(req.url,'http://'+host);
    if(req.method==='POST') {
      if(req.headers.origin!=='http://'+host || req.headers['content-type']!=='application/json') return send(403,{});
      let raw='';
      req.setEncoding('utf8');
      for await(const part of req) {raw+=part;if(raw.length>32768) return send(413,{});}
      const body=JSON.parse(raw);
      if(url.pathname==='/duel') return send(200,duel(body));
      if(url.pathname==='/coach') return send(200,await coach(body));
      return send(404,{});
    }
    const name=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));
    const type=types[path.extname(name)];
    if(!type||name.includes('..')||! /^(index\.html|(js|css|assets)\/[\w./ -]+)$/.test(name)) return send(404,{});
    const file=await fs.promises.readFile(path.join(__dirname,name));
    res.writeHead(200,{'Content-Type':type});res.end(file);
  } catch(err) {send(400,{error:err.message==='No shared words'?err.message:'Unavailable'});}
}).listen(port,'127.0.0.1');
module.exports={duel};
