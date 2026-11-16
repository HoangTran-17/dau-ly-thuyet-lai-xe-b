// Headless Chrome via CDP: smoke-test every mode and take 3 screenshots (home, question, exam).
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const out=path.resolve(__dirname,'..');
const chrome='C:/Program Files/Google/Chrome/Application/chrome.exe';
const prof=fs.mkdtempSync(require('os').tmpdir()+'/r2chrome');
const port=9333;
const p=spawn(chrome,['--headless=new','--remote-debugging-port='+port,'--user-data-dir='+prof,'--window-size=412,900','--no-first-run','--allow-file-access-from-files','about:blank'],{stdio:'ignore'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  let list;for(let i=0;i<40;i++){try{list=await (await fetch('http://127.0.0.1:'+port+'/json')).json();if(list.length)break}catch(e){}await sleep(500)}
  const page=list.find(t=>t.type==='page');
  const ws=new WebSocket(page.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const pend={};const errs=[];
  ws.onmessage=m=>{const d=JSON.parse(m.data);if(d.id&&pend[d.id]){pend[d.id](d);delete pend[d.id]}if(d.method==='Runtime.exceptionThrown')errs.push(d.params.exceptionDetails.exception&&d.params.exceptionDetails.exception.description||d.params.exceptionDetails.text)};
  const send=(method,params={})=>new Promise(r=>{const i=++id;pend[i]=r;ws.send(JSON.stringify({id:i,method,params}))});
  const ev=async e=>{const r=await send('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true});if(r.result.exceptionDetails)errs.push(JSON.stringify(r.result.exceptionDetails.exception&&r.result.exceptionDetails.exception.description));return r.result.result&&r.result.result.value};
  const shot=async f=>{const r=await send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,"screenshots",f),Buffer.from(r.result.data,'base64'))};
  await send('Runtime.enable');await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:412,height:900,deviceScaleFactor:2,mobile:true});
  await send('Page.navigate',{url:'file:///'+out.replace(/\\/g,'/')+'/index.html'});await sleep(3000);
  await ev("window.alert=()=>{};window.confirm=()=>true;1");
  const res={};
  res.title=await ev('document.getElementById("title").textContent');
  await shot('shot1_trang_chu.png');
  // daily: answer all queued questions (alternate right/wrong), including retry
  await ev("document.querySelector('[data-g=daily]').click()");await sleep(300);
  await shot('shot2_cau_hoi.png');
  res.daily=await ev(`(()=>{let n=0;for(let k=0;k<80;k++){const a=document.querySelectorAll('.a');if(!a.length)break;const q=by[+document.querySelector('.pill').textContent.replace('Câu ','')];const ri=q.da.findIndex(x=>x.ok);a[k%3===0?(ri+1)%q.da.length:ri].click();n++;const nx=document.getElementById('nx');if(nx)nx.click()}return n+' | '+document.querySelector('.big')?.textContent})()`);
  res.afterDaily=await ev("JSON.stringify({box:Object.keys(S.box).length,days:S.days})");
  await ev("home()");
  // liet mode: answer correct, expect each card to be asked 3 times
  await ev("document.querySelector('[data-g=liet]').click()");await sleep(200);
  res.liet=await ev(`(()=>{let n=0;for(let k=0;k<400;k++){const a=document.querySelectorAll('.a');if(!a.length)break;const q=by[+document.querySelector('.pill').textContent.replace('Câu ','')];a[q.da.findIndex(x=>x.ok)].click();n++;document.getElementById('nx').click()}return n+' answers; passed='+LIET.filter(n=>S.liet[n]>=3).length})()`);
  await ev("home()");
  // exam
  await ev("document.querySelector('[data-g=exam]').click()");await sleep(300);
  await ev(`(()=>{const a=document.querySelectorAll('.a');a[0].click()})()`);await sleep(100);
  await shot('shot3_thi_thu.png');
  res.exam=await ev(`(()=>{for(let k=0;k<30;k++){const c=document.querySelectorAll('.grid button')[k];c.click();const q=document.querySelectorAll('.a');const cur=ids_cur();q[cur].click()}document.getElementById('fin').click();return document.querySelector('.big').textContent})()`.replace('ids_cur()','(()=>{const t=document.querySelector(".q").textContent;const q=DATA.find(x=>x.de===t);return q.da.findIndex(x=>x.ok)})()'));
  await ev("home()");
  for(const g of ['tips','browse','data']){await ev(`document.querySelector('[data-g=${g}]').click()`);res[g]=await ev("document.getElementById('app').innerText.length");await ev('home()')}
  // import/export round trip
  res.roundtrip=await ev(`(()=>{const j=JSON.stringify({state:S});const before=Object.keys(S.box).length;S.box={};S.box.x=1;const o=JSON.parse(j);S=Object.assign({},S,o.state);return before+'=='+Object.keys(S.box).length})()`);
  res.errors=errs;
  console.log(JSON.stringify(res,null,1));
  ws.close();p.kill();
  process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);p.kill();process.exit(2)});
