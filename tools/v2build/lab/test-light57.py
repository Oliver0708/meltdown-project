import os,ctypes as C,re,pathlib,math
os.environ['EGL_PLATFORM']='surfaceless'
E=C.CDLL('libEGL.so.1');G=C.CDLL('libGLESv2.so.2')
I=C.c_int;U=C.c_uint;P=C.c_void_p;F=C.c_float
def api(lib,name,ret,args):
 f=getattr(lib,name);f.restype=ret;f.argtypes=args;return f
get=api(E,'eglGetDisplay',P,[P]);d=get(None)
a,b=I(),I();assert api(E,'eglInitialize',U,[P,C.POINTER(I),C.POINTER(I)])(d,C.byref(a),C.byref(b))
assert api(E,'eglBindAPI',U,[U])(0x30A0)
cfg=P();n=I();attrs=(I*13)(0x3033,1,0x3040,0x40,0x3024,8,0x3023,8,0x3022,8,0x3021,8,0x3038)
assert api(E,'eglChooseConfig',U,[P,C.POINTER(I),C.POINTER(P),I,C.POINTER(I)])(d,attrs,C.byref(cfg),1,C.byref(n)) and n.value
ctx=api(E,'eglCreateContext',P,[P,P,P,C.POINTER(I)])(d,cfg,None,(I*3)(0x3098,3,0x3038))
surf=api(E,'eglCreatePbufferSurface',P,[P,P,C.POINTER(I)])(d,cfg,(I*5)(0x3057,64,0x3056,64,0x3038))
assert ctx and surf and api(E,'eglMakeCurrent',U,[P,P,P,P])(d,surf,surf,ctx)
print(api(G,'glGetString',C.c_char_p,[U])(0x1F01).decode())
create=api(G,'glCreateShader',U,[U]);source=api(G,'glShaderSource',None,[U,I,C.POINTER(C.c_char_p),C.POINTER(I)]);compile=api(G,'glCompileShader',None,[U]);status=api(G,'glGetShaderiv',None,[U,U,C.POINTER(I)]);log=api(G,'glGetShaderInfoLog',None,[U,I,C.POINTER(I),P])
def shader(src,ty):
 s=create(ty);data=C.c_char_p(src.encode());source(s,1,C.byref(data),None);compile(s);ok=I();status(s,0x8B81,C.byref(ok))
 if not ok.value:
  buf=C.create_string_buffer(8192);log(s,len(buf),None,buf);raise RuntimeError(buf.value.decode())
 return s
vs=shader('#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}',0x8B31)
src=pathlib.Path('mdgl.js').read_text()
atten=src[src.index('float getDistanceAttenuation'):src.index('float getSpotAttenuation')]
a=src.index('void getPointLightInfo( const in PointLight');z=src.index('\n#endif',a);base=src[a:z]
needle='vec3 lVector = pointLight.position - geometryPosition;'
# Read exact fast-path body from the bundled implementation.
fast=re.search(r"const fast=needle\+'([^']+)';",src).group(1).replace('\\n','\n')
new=base.replace(needle,needle+fast)
preamble='''#version 300 es
precision highp float;
out vec4 color;
float saturate(float x){return clamp(x,0.,1.);}
float pow2(float x){return x*x;}
float pow4(float x){return x*x*x*x;}
struct PointLight{vec3 position; vec3 color;float distance;float decay;};
struct IncidentLight{vec3 direction;vec3 color;bool visible;};
'''
main='''void main(){
 vec3 p=vec3(gl_FragCoord.xy*.4-12.8,1.);
 vec3 lit=vec3(0.);
 for(int i=0;i<8;i++){
  float v=float(i);PointLight l=PointLight(vec3(sin(v*2.9)*11.,cos(v*1.2)*9.,2.8),v==2.||v==5.?vec3(0.):vec3(.4,.5,.6)*(1.+v*.08),3.+v,1.3+v*.2);
  IncidentLight d;getPointLightInfo(l,p,d);
  REPLACE lit+=d.color*(max(0.,dot(d.direction,vec3(0.,0.,1.)))+.3*pow(max(0.,d.direction.z),8.));
 }
 color=vec4(lit*4.,1.);
}'''
def draw(impl,branch):
 fs=shader(preamble+atten+impl+main.replace('REPLACE','if(d.visible)' if branch else ''),0x8B30)
 prog=api(G,'glCreateProgram',U,[])()
 attach=api(G,'glAttachShader',None,[U,U]);attach(prog,vs);attach(prog,fs);api(G,'glLinkProgram',None,[U])(prog)
 k=I();api(G,'glGetProgramiv',None,[U,U,C.POINTER(I)])(prog,0x8B82,C.byref(k));assert k.value
 api(G,'glUseProgram',None,[U])(prog);api(G,'glViewport',None,[I,I,I,I])(0,0,64,64)
 api(G,'glDrawArrays',None,[U,I,I])(4,0,3);out=(C.c_ubyte*(64*64*4))();api(G,'glReadPixels',None,[I,I,I,I,U,U,P])(0,0,64,64,0x1908,0x1401,out);return bytes(out)
v,w=draw(base,False),draw(new,True)
assert v==w, max(abs(x-y) for x,y in zip(v,w))
assert len(set(v))>20
print('PASS actual GLES3 compilation and pixel-exact 4096 sample pixels with active, inactive, out-of-range lights')
