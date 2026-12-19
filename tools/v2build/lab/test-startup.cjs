// node tools/v2build/lab/test-startup.cjs
const fs=require('node:fs'),assert=require('node:assert/strict')
const html=fs.readFileSync(__dirname+'/../../../lab/index.html','utf8')
const js=html.split('<script src="../mdgl.js"></script>')[1].split('<script>')[1].split('</script>')[0]
for(const embedded of [false,true])for(const loaded of [false,true]){
 const nodes={},events=[],doc={getElementById:id=>nodes[id]??={style:{},replaceChildren(b){this.button=b}}}
 const window={},location={reload:()=>events.push('retry')}
 window.parent=embedded?{postMessage:m=>events.push(m.md)}:window
 if(loaded)window.MDGL={THREE:{WebGLRenderer:class{constructor(){throw Error('No context')}}}}
 new Function('window','document','location','console',js)(window,doc,location,{error(){}})
 assert(nodes.tl.textContent.includes(loaded?'WebGL':'네트워크'))
 assert.equal(nodes.ask.style.display,'flex')
 nodes.ask.button.onclick();nodes.labx.onclick()
 assert.equal(events[0],'retry')
 if(embedded)assert.equal(events[1],'lab-exit')
 else assert.equal(location.href,'../')
}
console.log('PASS missing module / disabled WebGL, standalone and embedded')
