// 각 선택의 마지막 기록과 연속 클릭 방지를 실제 엔딩 코드로 검사한다.
const assert=require('node:assert/strict')
const source=require('node:fs').readFileSync(__dirname+'/../../../lab/index.html','utf8')
const code=source.slice(source.indexOf('async function endPick('),source.indexOf("['p0','p1','p2'].forEach"))
async function verify(k){
 const nodes={},lines=[],title={}
 const $=id=>nodes[id]??={style:{setProperty(){}},querySelector:()=>title}
 const pick=new Function('$','type',`
 let blackT,redT,sirenG,ev={}
 const wait=async()=>{},now=()=>1,boom=()=>{},siren=boom,thud=boom,setTimeout=boom,requestAnimationFrame=f=>f()
 ${code}
 return endPick`)($,async(_,line)=>lines.push(line))
 await Promise.all([pick(k),pick((k+1)%3)])
 assert.equal(title.textContent,['PROJECT MELTDOWN','CORE-13 정지','WAIT UNTIL SOMEONE COMES'][k])
 assert.equal(lines.filter(l=>l.includes('수식 입력')||l.includes('입력 없음')).length,1)
 assert($('receipt').textContent.includes('0'+(k+1)))
 assert.equal($('end').style.opacity,1)
}
Promise.all([0,1,2].map(verify)).then(()=>console.log('PASS three endings and repeated choice'))
