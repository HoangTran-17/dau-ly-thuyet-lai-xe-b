const d=require('../data/cau_hoi.json');
for(const n of process.argv.slice(2).flatMap(x=>x.includes('-')?Array.from({length:+x.split('-')[1]-+x.split('-')[0]+1},(_,i)=>+x.split('-')[0]+i):[+x])){
 const q=d.find(q=>q.n===n);console.log(n+(q.liet?'[L]':'')+' '+q.de.slice(0,400));q.da.forEach(a=>console.log('  '+(a.ok?'*':' ')+a.t.slice(0,260)));}
