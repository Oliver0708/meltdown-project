# 배경화면 패키지: Lively · Wallpaper Engine (build.py 끝에서 실행)
import os, json, zipfile, io
def make(OUT, B):
    import datetime
    VER=(datetime.datetime.utcnow()+datetime.timedelta(hours=9)).strftime('%m%d-%H%M')
    d = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'wallpaper'); os.makedirs(d, exist_ok=True)
    s = open(OUT, encoding='utf-8').read()
    i = s.index('<head>') + len('<head>')
    wp = s[:i] + '\n<script>window.MD_WP=1;document.documentElement.classList.add("wpPre")</script><style>html.wpPre body::after{content:"";position:fixed;inset:0;background:#000;z-index:2147483000;pointer-events:none;animation:wpPreF .7s 2.8s forwards}@keyframes wpPreF{to{opacity:0}}</style>' + s[i:]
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
    S=[ # (키, 이름, 종류, 기본, 최소, 최대, 간격)
     ('mdcolor','모니터 색','combo','green',COL),('mdpat','배경 무늬','combo','grid',PAT),('mdnight','야간 근무 (눈부심 줄임)','bool',False),('mdintro','시작 연출 (켤 때 재가동 → 안정화)','bool',True),
     ('mdreact','음악 반응 세기 (전체)','slider',1.3,0.2,3,0.1),('mdbass','저음 효과 세기 (쿵 할 때)','slider',1.2,0,3,0.1),
     ('mdsens','킥 감지 민감도 (높을수록 작은 킥도 잡음)','slider',1,0.5,2,0.05),
     ('mdpulse','노심 맥동 크기','slider',1,0,2,0.1),('mdring','충격파 고리','slider',1,0,2,0.1),
     ('mdsnare','스네어 반응 (연료봉 파동)','slider',1,0,2,0.1),('mdhat','하이햇 반응 (바깥 눈금)','slider',1,0,2,0.1),
     ('mdheatmax','최대 온도 % (75 넘으면 경보)','slider',74,20,95,1),('mdsmooth','움직임 부드러움 (0 = 가장 빠름)','slider',0.3,0,0.8,0.05),
     ('mdlock','박자 예측 (더 정확한 싱크)','bool',True),('mdsync','싱크 보정 ms (+ 늦게 · − 빠르게)','slider',0,-150,150,5),
     ('mdshake','화면 흔들림','bool',True),('mdflash','섬광 (번쩍임)','bool',True),('mdscan','주사선','bool',True),('mdkarly','칼리 산책','bool',False),
     ('mdfps','프레임 제한 (성능)','combo','60',[('30','30fps · 가장 가벼움'),('60','60fps'),('0','제한 없음')]),
     ('mdquality','화질 (성능)','combo','1',[('1','높음'),('0.75','보통'),('0.5','낮음 · 가장 가벼움')])]
    props={};lprops={}
    for o,it in enumerate(S):
        k,t,ty=it[0],it[1],it[2]
        if ty=='combo':
            props[k]={'order':o,'text':t,'type':'combo','value':it[3],'options':[{'label':l,'value':v} for v,l in it[4]]}
            lprops[k]={'type':'dropdown','value':[v for v,l in it[4]].index(it[3]),'text':t,'items':[l for v,l in it[4]]}
        elif ty=='bool':
            props[k]={'order':o,'text':t,'type':'bool','value':it[3]};lprops[k]={'type':'checkbox','value':it[3],'text':t}
        else:
            st=it[6];props[k]={'order':o,'text':t,'type':'slider','value':it[3],'min':it[4],'max':it[5],'step':st,'precision':0 if st>=1 else 2,'fraction':st<1}
            lprops[k]={'type':'slider','value':it[3],'min':it[4],'max':it[5],'step':st,'text':t}
    props['mdver']={'order':99,'text':'버전 '+VER,'type':'text'};lprops['mdver']={'type':'label','value':'버전 '+VER}
    we['general']['properties']=props
    lf = {'index.html': wp, 'LivelyInfo.json': json.dumps(lively, ensure_ascii=False, indent=2), 'LivelyProperties.json': json.dumps(lprops, ensure_ascii=False, indent=2)}
    wf = {'index.html': wp, 'project.json': json.dumps(we, ensure_ascii=False, indent=2)}
    if thumb: lf['thumbnail.jpg'] = thumb; wf['preview.jpg'] = thumb
    z('PROJECT-MELTDOWN-Lively.zip', lf, '')                       # Lively: LivelyInfo.json 이 zip 최상위에 있어야 가져오기가 됨
    z('PROJECT-MELTDOWN-WallpaperEngine.zip', wf, 'PROJECT MELTDOWN/')
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(open(B + 'wp_guide.html', encoding='utf-8').read().replace('.zip" download','.zip?v='+VER+'" download').replace('__VER__',VER))
    return d
