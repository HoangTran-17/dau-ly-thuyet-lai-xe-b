const fs=require('fs'),p=__dirname+'/../';
let h=fs.readFileSync(p+'src/app.html','utf8');
const j=f=>JSON.stringify(JSON.parse(fs.readFileSync(p+'data/'+f,'utf8'))).replace(/<\//g,'<\\/');
h=h.replace('/*__DATA__*/[]',()=>j('cau_hoi.json')).replace('/*__IMG__*/{}',()=>j('img.json')).replace('/*__MEO__*/[]',()=>j('meo.json'));
h=h.replace('/*__GT__*/{}',()=>JSON.stringify(Object.assign({},...['giai_thich.json','giai_thich_hinh.json'].map(f=>JSON.parse(fs.readFileSync(p+'data/'+f,'utf8'))))).replace(/<\//g,'<\\/'));
h=h.replace('/*__RULES__*/null',()=>{
  const rules=fs.readFileSync(p+'src/rules.js','utf8');
  return '(function(){\nconst module={exports:{}};\n'+rules+'\nreturn module.exports;\n})()';
});
fs.writeFileSync(p+'index.html',h);
console.log('built',(h.length/1e6).toFixed(2),'MB');
