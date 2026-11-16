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
  await send("Emulation.setDeviceMetricsOverride",{width:412,height:900,deviceScaleFactor:2,mobile:true});
  await send("Page.navigate",{url:"file:///"+out.split(path.sep).join("/")+"/index.html"});await sleep(3000);
  const res={};
  const T=async(g,e)=>JSON.stringify(await ev(`(()=>{S.box={};S.nd={};S.goalDate='${g}';S.examDate='${e}';const d=dailyQueue();return {quota:d.p.quota,days:d.p.days,late:d.p.late,newQ:d.nw}})()`));

  res.default60=await T('2027-01-15','2027-01-31');
  res.oneDay=await T('2026-11-17','2027-01-31');
  res.pastGoal=await T('2026-11-10','2027-01-31');
  res.oldStateKeepsKey=await ev(`(()=>{localStorage.setItem('gplx2_v1',JSON.stringify({box:{1:3},due:{},days:{},liet:{},exams:[]}));return JSON.stringify(Object.assign({goalDate:'2027-01-15',nd:{}},JSON.parse(localStorage.getItem('gplx2_v1'))).box)})()`);
  await ev("S.box={};S.nd={};S.goalDate='2027-01-15';S.examDate='2027-01-31';save();home()");
  await shot('shot4_quota.png');
  res.errors=errs;console.log(JSON.stringify(res,null,1));ws.close();p.kill();process.exit(errs.length?1:0);
})().catch(e=>{console.error(e);p.kill();process.exit(2)});
