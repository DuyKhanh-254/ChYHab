'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'../..');
const out=path.join(__dirname,'.site');
const {vocab}=require('../../duel.cjs');
const files=new Map();
for(const name of ['index.html','demo.css','demo.js','_headers']) {
  files.set(name,fs.readFileSync(path.join(__dirname,name)));
}
for(const name of ['js/game-pool.js','js/practice.js','js/word-flip.js','css/practice.css']) {
  files.set(path.basename(name),fs.readFileSync(path.join(root,name)));
}
files.set('words.js','window.CHYHAB_VOCAB='+JSON.stringify(vocab)+';');
fs.mkdirSync(out,{recursive:true});
for(const entry of fs.readdirSync(out,{withFileTypes:true})) {
  if(!entry.isFile()||!files.has(entry.name)) throw Error('Unexpected file in public directory');
}
for(const [name,data] of files) fs.writeFileSync(path.join(out,name),data);
