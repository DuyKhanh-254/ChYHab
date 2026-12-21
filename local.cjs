'use strict';
// Local practice server. No persistent accounts, wallet or chat logs.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {duel,vocab}=require('./duel.cjs');
const {gameCatalog}=require('./js/game-pool.js');
const flipRoom=require('./flip-room.cjs').local(new Set(gameCatalog(vocab).map(w=>w.id)));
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
      if(url.pathname==='/word-room') {
        const {status,data}=flipRoom(body);
        return send(status,data);
      }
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
