// ---------- 공유 다듬기: MP3에 곡 정보(ID3) 넣기 ----------
// 음악 앱·파일 앱에서 "PROJECT MELTDOWN" 이름과 사이트 주소가 보이게 함
window.mdID3=function(title){
 const SITE='https://oliver0708.github.io/meltdown-project/';
 const u16=s=>{const b=[1,0xFF,0xFE];for(const ch of s){const c=ch.charCodeAt(0);b.push(c&255,c>>8)}b.push(0,0);return b};
 const lat=s=>[...s].map(c=>c.charCodeAt(0)&255);
 const frame=(id,body)=>{const n=body.length;return [...lat(id),(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255,0,0,...body]};
 const fr=[].concat(
  frame('TIT2',u16(title||'Meltdown remix')),
  frame('TPE1',u16('PROJECT MELTDOWN')),
  frame('TALB',u16('PROJECT MELTDOWN · Karly & Elli Workshop')),
  frame('TYER',[0,...lat(String(new Date().getFullYear()))]),
  frame('COMM',[1,...lat('eng'),0xFF,0xFE,0,0,...u16(SITE).slice(1)]),
  frame('WXXX',[0,0,...lat(SITE)]));
 const n=fr.length,sz=[(n>>21)&127,(n>>14)&127,(n>>7)&127,n&127];
 return new Uint8Array([...lat('ID3'),3,0,0,...sz,...fr])};
