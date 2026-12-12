# 공방 시그니처 독립 모듈 생성: 멜트다운과 같은 원본(v2build)에서 signature/ 폴더를 만듦
import os, shutil, datetime
H = os.path.dirname(os.path.abspath(__file__))
V2 = os.path.join(H, '..', 'v2build')
OUT = os.path.join(H, '..', '..', 'signature')
rd = lambda p: open(p, encoding='utf-8').read()

def build():
    os.makedirs(OUT, exist_ok=True)
    ver = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).strftime('%Y.%m%d.%H%M')
    data = rd(os.path.join(V2, 'karly_data.js')) + '\n' + rd(os.path.join(V2, 'elli_data.js'))
    scene = rd(os.path.join(V2, 'gl_sig.js'))
    assert scene.startswith('// ') and 'window.mdSigGL=function' in scene
    scene = scene.replace('window.mdSigGL=function', 'const mdSigGL=function', 1)
    sp = rd(os.path.join(V2, 'splash.js'))
    sx = sp[sp.index(' const mkSX=(gest)=>{'):sp.index('\n let SX=mkSX(false);')]
    w = rd(os.path.join(H, 'ke_wrap.js'))
    w = w.replace('__DATA__', data).replace('__SCENE__', scene).replace('__SX__', sx).replace('__VER__', ver)
    open(os.path.join(OUT, 'ke-signature.js'), 'w', encoding='utf-8').write(w)
    shutil.copyfile(os.path.join(V2, 'mdgl.js'), os.path.join(OUT, 'ke-engine.js'))
    for f in ('index.html', 'README.md'):
        open(os.path.join(OUT, f), 'w', encoding='utf-8').write(rd(os.path.join(H, f)).replace('__VER__', ver))
    return ver

if __name__ == '__main__':
    print('signature', build())
