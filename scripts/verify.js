// Verify the built HTML against data/cau_hoi.json: 600/600 answers + every tip's câu list.
const fs=require('fs'),p=__dirname+'/../';
const html=fs.readFileSync(p+'index.html','utf8');
const grab=(name)=>{const i=html.indexOf('const '+name+'=');const j=html.indexOf('\n',i);return JSON.parse(html.slice(i+('const '+name+'=').length,j).replace(/;const (IMG|MEO)=.*$/,'').replace(/;$/,''));};
// DATA, IMG, MEO, GT share one line: split them
const line=html.slice(html.indexOf('const DATA='),html.indexOf('\n',html.indexOf('const DATA=')));
const m=line.match(/^const DATA=(.*?);const IMG=(.*?);const MEO=(.*?);const GT=.*;$/);
const D=JSON.parse(m[1].replace(/<\\\//g,'</')),IMG=JSON.parse(m[2]),MEO=JSON.parse(m[3]);
const src=JSON.parse(fs.readFileSync(p+'data/cau_hoi.json','utf8'));
const tipRe=require('./tips_re.js');
let match=0,bad=[];
src.forEach((q,i)=>{const h=D.find(x=>x.n===q.n);const same=h&&h.de===q.de&&h.da.length===q.da.length&&h.da.every((a,k)=>a.t===q.da[k].t&&a.ok===q.da[k].ok)&&h.liet===q.liet;
  if(same)match++;else bad.push(q.n)});
console.log('Đáp án khớp: '+match+'/'+src.length+(bad.length?' LỆCH '+bad:''));
const imgOk=D.every(q=>q.img.every(k=>IMG[k]&&IMG[k].length>100));console.log('Ảnh đủ:',imgOk);
const ok=q=>q.da.find(a=>a.ok).t.replace(/^\d\. /,'');
let tipBad=[],total=0;
MEO.forEach((t,ti)=>t.cau.forEach(n=>{total++;const e=tipRe[ti];const re=e.items&&e.items.find(x=>x[0]===n);const q=D.find(x=>x.n===n);
  const good=re?re[1].test(ok(q)):(e.auto?e.auto(q):false);if(!good)tipBad.push(ti+':'+n)}));
console.log('Mẹo: '+MEO.length+' mẹo, '+total+' lượt câu, sai '+tipBad.length+(tipBad.length?' '+tipBad:''));
const liet=D.filter(q=>q.liet).length;console.log('Điểm liệt:',liet);
process.exit(match===600&&imgOk&&!tipBad.length&&liet===60?0:1);
