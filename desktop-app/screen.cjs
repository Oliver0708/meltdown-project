const modes=['win','borderless','full']
const resolutions=['auto','1280x720','1600x900','1920x1080','2560x1440']
function config(raw={},current={}){
 return {
  mode:modes.includes(raw?.mode)?raw.mode:current.mode||'win',
  res:resolutions.includes(raw?.res)?raw.res:current.res||'auto',
  monitor:Number.isSafeInteger(raw?.monitor)?raw.monitor:current.monitor??null,
  vsync:typeof raw?.vsync==='boolean'?raw.vsync:current.vsync!==false
 }
}
function bounds(p,d,previous){
 if(p.mode==='borderless')return {...d.bounds}
 const area=d.workArea
 let [w,h]=p.res==='auto'?[previous?.width||1366,previous?.height||820]:p.res.split('x').map(n=>Math.round(n/d.scaleFactor))
 const width=Math.min(area.width,Math.max(800,w)),height=Math.min(area.height,Math.max(500,h))
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
 const x=area.x+Math.floor((area.width-width)/2),y=area.y+Math.floor((area.height-height)/2)
 if(previous&&p.mode==='win'&&p.res==='auto')
  return {x:clamp(previous.x,area.x,area.x+area.width-width),y:clamp(previous.y,area.y,area.y+area.height-height),width,height}
 return {x,y,width,height}
}
module.exports={config,bounds}
