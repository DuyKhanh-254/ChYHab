const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const exists=file=>fs.existsSync(path.join(root,file));

global.window=global;
new Function(read('bloomville/config.js'))();
const config=global.BLOOMVILLE_CONFIG;
const every=(value,key,found=[])=>{
  if(value&&typeof value==='object') for(const [k,v] of Object.entries(value)) {
    if(k===key&&typeof v==='string') found.push(v);
    every(v,key,found);
  }
  return found;
};

test('Bloomville images with computed names exist',()=>{
  const code=fs.readdirSync(path.join(root,'bloomville/js')).map(f=>read('bloomville/js/'+f)).join('\n');
  const dirs={A:'bloomville/assets/',U:'bloomville/assets/ui/',SO:'bloomville/assets/social/'};
  const missing=[];
  for(const [,dir,name] of code.matchAll(/\$\{(A|U|SO)\}([\w/]+\.(?:png|jpg|webp))/g))
    if(!exists(dirs[dir]+name)) missing.push(dirs[dir]+name);
  for(const f of config.flowers) for(const file of ['flowers/'+f.sprite+'.webp',...(f.noSeed?[]:['seeds/'+f.id+'.png'])])
    if(!exists(dirs.A+file)) missing.push(dirs.A+file);
  for(const icon of every(config,'icon')) if(icon!=='quiz'&&!exists(dirs.SO+icon+'.webp')&&!exists(dirs.U+icon+'.png')) missing.push(icon);
  for(const img of every(config,'img')) if(!exists(img)) missing.push(img);
  for(const av of [...code.matchAll(/\bav: ?'(\w+)'/g)].map(m=>m[1])) if(!exists(dirs.SO+'av_'+av+'.webp')) missing.push('av_'+av);
  for(let i=1;i<=6;i++) if(!exists(dirs.SO+'chibi/c'+i+'.webp')) missing.push('chibi/c'+i);
  assert.deepEqual([...new Set(missing)],[]);
  assert.doesNotMatch(code,/\$\{SO\}[^"`]*\.png|flowers\/[^"`]*\.png/);
});
test('images named in the page and scripts exist',()=>{
  const missing=['index.html','js/app.js','js/data.js','js/arcade.js','manifest.json','sw.js']
    .flatMap(f=>[...read(f).matchAll(/assets\/[\w./-]+\.(?:png|jpe?g|webp|svg)/g)].map(m=>m[0]))
    .filter(f=>!exists(f)&&!exists('bloomville/'+f));
  assert.deepEqual([...new Set(missing)],[]);
});
