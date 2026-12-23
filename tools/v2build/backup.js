// Transfer data explicitly between origins. No credentials, diagnostics or paths in backups.
(function(){
 const db=window.mdStorage,anchor=document.getElementById('vInstallNote')?.closest('.vrow');
 if(!db||!anchor)return;
 const en=window.MD_LANG==='en',label=(a,b)=>en?b:a;
 const row=document.createElement('div');row.className='vrow';row.style.flexWrap='wrap';
 const info=document.createElement('div');info.style.flex='1 1 250px';
 const title=document.createElement('b'),note=document.createElement('div');note.className='vnote';
 title.textContent=label('저장 데이터','Save data');
 note.textContent=label('웹에서 백업 파일을 저장한 뒤 설치판에서 가져오세요.','Export here and import the file on your other device.');
 info.append(title,note);row.append(info);anchor.before(row);
 function button(ko,english,action){
  const b=document.createElement('button');b.className='vbtn';b.type='button';b.textContent=label(ko,english);
  b.onclick=()=>{try{action()}catch(e){report(e)}};row.append(b);return b
 }
 function report(e){db.record('transfer',e);note.textContent=label('처리하지 못했어요. 파일 형식과 저장 공간을 확인하세요.','Check the file and available storage.')}
 function download(name,data){
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  if(blob.size>12*1024*1024)throw Error('size');
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name+'-'+Date.now()+'.json';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 const get=(k,d)=>JSON.parse(localStorage.getItem(k)||JSON.stringify(d));
 function backup(){
  const save=db.read();if(save.blocked||save.damaged&&!save.data)throw Error('unreadable');
  return {format:'meltdown-backup',version:1,lab:save.data||null,work:window.mdWorkState(),
   songs:get('meltdown-saved',[]),found:get('mdv2-found',[]),ach:get('mdv2-ach',{})}
 }
 function sound(s){
  if(!s||!Array.isArray(s.D)||!Array.isArray(s.B)||!Number.isFinite(s.bpm))throw Error('sound');
  const q=clean(s);
  if(!q||s.ED&&(!q.ED||q.ED.sec.length!==s.ED.sec.length))throw Error('song');
  return q
 }
 function importData(doc){
  if(doc.format!=='meltdown-backup'||doc.version!==1||!Array.isArray(doc.songs)||doc.songs.length>30||
     !Array.isArray(doc.found)||!doc.ach||typeof doc.ach!=='object')throw Error('backup');
  const work=sound(doc.work),prev=backup(),lab=doc.lab?db.validate(doc.lab):null;
  const savedSongs=doc.songs.map(x=>{
   if(typeof x.n!=='string'||!x.n.trim())throw Error('name');
   return {n:x.n.slice(0,120),s:sound(x.s)}
  });
  const found=[...new Set([...prev.found,...doc.found.filter(k=>['sensor','karly','melt'].includes(k))])];
  const ach=Object.fromEntries(Object.entries(doc.ach).filter(([k,v])=>/^[a-zA-Z0-9_-]{1,50}$/.test(k)&&Number.isFinite(v)));
  if(!confirm(label('현재 음악 작업과 저장 목록을 백업의 내용으로 교체합니다. '+(lab?'체크포인트도 교체하고 수집 기록은 합칩니다. ':'')+'먼저 현재 데이터를 백업해 두세요. 가져올까요?',
   'Replace your music and saved list, and any checkpoint included in the file? Back up your current data first.')))return;
  const entries=[['meltdown-now',work],['meltdown-saved',savedSongs],['mdv2-found',found],['mdv2-ach',{...ach,...prev.ach}]];
  const undo=[];
  try{
   for(const [k,v] of entries){
    const old=localStorage.getItem(k);localStorage.setItem(k,JSON.stringify(v));undo.push([k,old])
   }
   if(lab){
    lab.ledger|=prev.lab?.ledger||0;
    lab.archive=[...new Set([...lab.archive,...(prev.lab?.archive||[])])];
    db.write({...lab,status:'left'},prev.lab?.time||0)
   }
  }catch(e){
   for(const [k,v] of undo.reverse())v===null?localStorage.removeItem(k):localStorage.setItem(k,v);
   throw e
  }
  clearTimeout(memT);window.mdApplyWork(work);drawList();showContinue();
  note.textContent=label('가져왔어요. 도전 과제 표시는 재시작 후 갱신돼요.','Imported. Restart to refresh achievement badges.')
 }
 button('백업 저장','Export',()=>download('meltdown-backup',backup()));
 button('가져오기','Import',()=>{
  const input=document.createElement('input');input.type='file';input.accept='.json,application/json';
  input.onchange=async()=>{
   const f=input.files[0];if(!f)return;
   try{
    if(f.size>12*1024*1024)throw Error('size');
    const doc=JSON.parse(await f.text());
    if(window.__md.ctx()||document.getElementById('mdLab')){note.textContent=label('재생과 녹음을 멈춘 뒤 가져오세요.','Stop playback and recording first.');return}
    importData(doc)
   }catch(e){report(e)}
  };input.click()
 });
 button('오류 기록','Error log',()=>download('meltdown-errors',db.logs()));
 const resume=button('지하실 이어하기','Resume B-wing',()=>{
  document.querySelector('#vSetS [data-close]')?.click();window.mdLabOpen('resume',true)
 });
 function showContinue(){resume.style.display=db.read().data?'':'none'}
 showContinue();addEventListener('storage',showContinue);addEventListener('message',e=>{if(e.data?.md==='lab-exit')showContinue()})
})();
