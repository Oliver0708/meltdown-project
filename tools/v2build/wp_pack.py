# 배경화면 패키지: Lively · Wallpaper Engine (build.py 끝에서 실행)
import os, json, zipfile, io
def make(OUT, B):
    import datetime
    VER=(datetime.datetime.utcnow()+datetime.timedelta(hours=9)).strftime('%m%d-%H%M')
    d = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'wallpaper'); os.makedirs(d, exist_ok=True)
    s = open(OUT, encoding='utf-8').read()
    i = s.index('<head>') + len('<head>')
    wp = s[:i] + '\n<script>window.MD_WP=1</script>' + s[i:]
    thumb = open(B + 'wp_thumb.jpg', 'rb').read() if os.path.exists(B + 'wp_thumb.jpg') else None
    lively = {"AppVersion": "2.0.0.0", "Title": "PROJECT MELTDOWN", "Thumbnail": "thumbnail.jpg" if thumb else None, "Preview": None,
              "Desc": "멜트다운 사운드 신시사이저의 원자로 노심. PC에서 나오는 음악에 반응해요. made by elio_pm", "Author": "elio_pm",
              "License": None, "Contact": "https://oliver0708.github.io/meltdown-project/", "Type": 1, "FileName": "index.html",
              "Arguments": "--audio", "IsAbsolutePath": False}
    we = {"file": "index.html", "general": {"supportsaudioprocessing": True}, "title": "PROJECT MELTDOWN", "type": "web",
          "description": "멜트다운 사운드 신시사이저의 원자로 노심. PC에서 나오는 음악에 반응해요. made by elio_pm"}
    if thumb: we["preview"] = "preview.jpg"
    def z(name, files, folder):
        with zipfile.ZipFile(os.path.join(d, name), 'w', zipfile.ZIP_DEFLATED) as zf:
            for n, data in files.items(): zf.writestr(folder + n, data)
    COL=[('green','그린'),('amber','앰버'),('cyan','청록'),('white','화이트'),('violet','바이올렛')]
    PAT=[('grid','방사형 격자'),('hex','벌집'),('stars','우주'),('circuit','회로 기판'),('scan','CRT 스캔'),('none','없음')]
    we['general']['properties']={
     'mdcolor':{'order':0,'text':'모니터 색','type':'combo','value':'green','options':[{'label':l,'value':v} for v,l in COL]},
     'mdpat':{'order':1,'text':'배경 무늬','type':'combo','value':'grid','options':[{'label':l,'value':v} for v,l in PAT]},
     'mdnight':{'order':2,'text':'야간 근무 (눈부심 줄임)','type':'bool','value':False},
     'mdreact':{'order':3,'text':'음악 반응 세기','type':'slider','value':1.3,'min':0.5,'max':2.5,'step':0.1,'precision':1,'fraction':True},
     'mdbass':{'order':4,'text':'저음 효과 세기 (쿵 할 때)','type':'slider','value':1.2,'min':0,'max':2,'step':0.1,'precision':1,'fraction':True},
     'mdshake':{'order':5,'text':'화면 흔들림','type':'bool','value':True},
     'mdflash':{'order':6,'text':'섬광 (번쩍임)','type':'bool','value':True},
     'mdscan':{'order':7,'text':'주사선','type':'bool','value':True},
     'mdkarly':{'order':8,'text':'칼리 산책','type':'bool','value':False},
     'mdfps':{'order':9,'text':'프레임 제한 (성능)','type':'combo','value':'60','options':[{'label':'30fps · 가장 가벼움','value':'30'},{'label':'60fps','value':'60'},{'label':'제한 없음','value':'0'}]},
     'mdquality':{'order':10,'text':'화질 (성능)','type':'combo','value':'1','options':[{'label':'높음','value':'1'},{'label':'보통','value':'0.75'},{'label':'낮음 · 가장 가벼움','value':'0.5'}]},
     'mdver':{'order':99,'text':'버전 '+VER,'type':'text'}}
    lprops={'mdcolor':{'type':'dropdown','value':0,'text':'모니터 색','items':[l for v,l in COL]},
     'mdpat':{'type':'dropdown','value':0,'text':'배경 무늬','items':[l for v,l in PAT]},
     'mdnight':{'type':'checkbox','value':False,'text':'야간 근무 (눈부심 줄임)'},
     'mdreact':{'type':'slider','value':1.3,'min':0.5,'max':2.5,'step':0.1,'text':'음악 반응 세기'},
     'mdbass':{'type':'slider','value':1.2,'min':0,'max':2,'step':0.1,'text':'저음 효과 세기 (쿵 할 때)'},
     'mdshake':{'type':'checkbox','value':True,'text':'화면 흔들림'},
     'mdflash':{'type':'checkbox','value':True,'text':'섬광 (번쩍임)'},
     'mdscan':{'type':'checkbox','value':True,'text':'주사선'},
     'mdkarly':{'type':'checkbox','value':False,'text':'칼리 산책'},
     'mdfps':{'type':'dropdown','value':1,'text':'프레임 제한 (성능)','items':['30fps · 가장 가벼움','60fps','제한 없음']},
     'mdquality':{'type':'dropdown','value':0,'text':'화질 (성능)','items':['높음','보통','낮음 · 가장 가벼움']},
     'mdver':{'type':'label','value':'버전 '+VER}}
    lf = {'index.html': wp, 'LivelyInfo.json': json.dumps(lively, ensure_ascii=False, indent=2), 'LivelyProperties.json': json.dumps(lprops, ensure_ascii=False, indent=2)}
    wf = {'index.html': wp, 'project.json': json.dumps(we, ensure_ascii=False, indent=2)}
    if thumb: lf['thumbnail.jpg'] = thumb; wf['preview.jpg'] = thumb
    z('PROJECT-MELTDOWN-Lively.zip', lf, '')                       # Lively: LivelyInfo.json 이 zip 최상위에 있어야 가져오기가 됨
    z('PROJECT-MELTDOWN-WallpaperEngine.zip', wf, 'PROJECT MELTDOWN/')
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(open(B + 'wp_guide.html', encoding='utf-8').read().replace('.zip" download','.zip?v='+VER+'" download').replace('__VER__',VER))
    return d
