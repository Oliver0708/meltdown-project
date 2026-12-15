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
              "Arguments": "--audio --system-information --system-nowplaying", "IsAbsolutePath": False}
    we = {"file": "index.html", "general": {"supportsaudioprocessing": True}, "title": "PROJECT MELTDOWN", "type": "web",
          "description": "멜트다운 사운드 신시사이저의 원자로 노심. PC에서 나오는 음악에 반응해요. made by elio_pm"}
    if thumb: we["preview"] = "preview.jpg"
    def z(name, files, folder):
        with zipfile.ZipFile(os.path.join(d, name), 'w', zipfile.ZIP_DEFLATED) as zf:
            for n, data in files.items(): zf.writestr(folder + n, data)
    COL=[('green','그린'),('amber','앰버'),('cyan','청록'),('white','화이트'),('violet','바이올렛'),('album','앨범 색 따라가기 (지금 듣는 곡)'),('custom','내 색 (아래에서 고르기)')]
    PAT=[('grid','방사형 격자'),('hex','벌집'),('stars','우주'),('circuit','회로 기판'),('scan','CRT 스캔'),('none','없음')]
    S=[ # (키, 이름, 종류, 기본, 최소, 최대, 간격)
     ('mdscene','배경 장면','combo','core',[('core','원자로 노심'),('city','비 오는 도시 (음악에 불이 켜짐)')]),
     ('mdcolor','모니터 색','combo','green',COL),('mdcustom','내 색','color','#ff7a3c'),('mdpat','배경 무늬','combo','grid',PAT),('mdnight','야간 근무 (눈부심 줄임)','bool',False),('mdintro','시작 연출 (켤 때 재가동 → 안정화)','bool',True),
     ('mdreact','음악 반응 세기 (전체)','slider',1.3,0.2,3,0.1),('mdbass','저음 효과 세기 (쿵 할 때)','slider',1.2,0,3,0.1),
     ('mdsens','킥 감지 민감도 (높을수록 작은 킥도 잡음)','slider',1,0.5,2,0.05),
     ('mdpulse','노심 맥동 크기','slider',1,0,2,0.1),('mdring','충격파 고리','slider',1,0,2,0.1),
     ('mdsnare','스네어 반응 (연료봉 파동)','slider',1,0,2,0.1),('mdhat','하이햇 반응 (바깥 눈금)','slider',1,0,2,0.1),
     ('mdspec','원형 스펙트럼 (0 = 끔)','slider',1,0,2,0.1),
     ('mdcx','노심 가로 위치 (− 왼쪽 · + 오른쪽)','slider',0,-35,35,1),('mdcy','노심 세로 위치 (− 위 · + 아래)','slider',0,-30,30,1),('mdcsize','노심 크기','slider',1,0.4,1.8,0.05),('mdcity','도시 높이','slider',1,0.3,1.8,0.05),
     ('mdidle','음악이 없을 때 대기 화면','combo','60',[('0','끔'),('30','30초 뒤'),('60','1분 뒤'),('180','3분 뒤'),('600','10분 뒤')]),('mdhour','정각 이벤트','combo','off',[('off','끔'),('alarm','짧은 경보'),('boom','작은 폭발 + 경보')]),('mdmouse','마우스로 만지기 (노심 · 도시 클릭)','bool',True),
     ('mdheatmax','최대 온도 % (75 넘으면 경보)','slider',74,20,95,1),('mdsmooth','움직임 부드러움 (0 = 가장 빠름)','slider',0.3,0,0.8,0.05),
     ('mdlock','박자 예측 (더 정확한 싱크)','bool',True),('mdsync','싱크 보정 ms (+ 늦게 · − 빠르게)','slider',0,-150,150,5),
     ('md3d','3D 노심','bool',True),('mdshake','화면 흔들림','bool',True),('mdflash','섬광 (번쩍임)','bool',True),('mdred','붉은 경보 효과 (경고 띠 · 경광등)','bool',True),('mdcrt','CRT 화면 질감','combo','2',[('0','끔'),('1','은은하게'),('2','보통'),('3','진하게')]),('mdkarly','칼리 산책','bool',True),('mdkfreq','칼리 등장 빈도','combo','normal',[('normal','보통'),('often','자주'),('rare','드물게')]),
     ('mdclock','시계','combo','24',[('24','24시간'),('12','12시간 (오전·오후)'),('off','끔')]),('mdsys','시스템 상태 (CPU · GPU · RAM)','bool',True),('mdnp','지금 재생 중인 곡','bool',True),('mdlog','원격 측정 기록 (구석에 흐르는 로그)','bool',True),('mdclockpos','정보 패널 위치','combo','br',[('br','오른쪽 아래'),('bl','왼쪽 아래'),('tr','오른쪽 위'),('tl','왼쪽 위')]),
     ('mdperf','그래픽 성능','combo','auto',[('auto','자동 (권장)'),('hi','높음'),('mid','보통'),('lo','가벼움')]),
     ('mdfps','프레임 제한 (성능)','combo','60',[('30','30fps · 가장 가벼움'),('60','60fps'),('0','제한 없음')]),
     ('mdquality','화질 (성능)','combo','1',[('1','높음'),('0.75','보통'),('0.5','낮음 · 가장 가벼움')])]
    EN={'모니터 색': 'Monitor color', '배경 무늬': 'Background', '야간 근무 (눈부심 줄임)': 'Night shift (less glare)', '시작 연출 (켤 때 재가동 → 안정화)': 'Start sequence (restart → stabilize)', '음악 반응 세기 (전체)': 'Music reaction (overall)', '저음 효과 세기 (쿵 할 때)': 'Bass hit strength', '킥 감지 민감도 (높을수록 작은 킥도 잡음)': 'Kick sensitivity (higher = catches softer kicks)', '노심 맥동 크기': 'Core pulse size', '충격파 고리': 'Shockwave rings', '스네어 반응 (연료봉 파동)': 'Snare reaction (rod wave)', '하이햇 반응 (바깥 눈금)': 'Hi-hat reaction (outer ticks)', '최대 온도 % (75 넘으면 경보)': 'Max temperature % (alarm above 75)', '움직임 부드러움 (0 = 가장 빠름)': 'Smoothing (0 = fastest)', '박자 예측 (더 정확한 싱크)': 'Beat prediction (tighter sync)', '싱크 보정 ms (+ 늦게 · − 빠르게)': 'Sync offset ms (+ later · − earlier)', '화면 흔들림': 'Screen shake', '섬광 (번쩍임)': 'Flash', '주사선': 'Scanlines', '3D 노심': '3D core', '붉은 경보 효과 (경고 띠 · 경광등)': 'Red alarm effects (warning band · beacons)', 'CRT 화면 질감': 'CRT screen texture', '끔': 'Off', '은은하게': 'Subtle', '진하게': 'Strong', '칼리 산책': 'Karly walks', '배경 장면': 'Scene', '원자로 노심': 'Reactor core', '비 오는 도시 (음악에 불이 켜짐)': 'Rainy city (lights up with music)', '칼리 등장 빈도': 'How often Karly visits', '자주': 'Often', '드물게': 'Rarely', '시계': 'Clock', '24시간': '24-hour', '12시간 (오전·오후)': '12-hour (AM/PM)', '정보 패널 위치': 'Info panel position', '시스템 상태 (CPU · GPU · RAM)': 'System status (CPU · GPU · RAM)', '지금 재생 중인 곡': 'Now playing', '원격 측정 기록 (구석에 흐르는 로그)': 'Telemetry log (scrolling in a corner)', '오른쪽 아래': 'Bottom right', '왼쪽 아래': 'Bottom left', '오른쪽 위': 'Top right', '왼쪽 위': 'Top left', '그래픽 성능': 'Graphics performance', '자동 (권장)': 'Auto (recommended)', '가벼움': 'Light', '프레임 제한 (성능)': 'Frame limit (performance)', '화질 (성능)': 'Quality (performance)', '그린': 'Green', '앰버': 'Amber', '청록': 'Cyan', '화이트': 'White', '바이올렛': 'Violet', '방사형 격자': 'Radial grid', '벌집': 'Honeycomb', '우주': 'Space', '회로 기판': 'Circuit board', 'CRT 스캔': 'CRT scan', '없음': 'None', '30fps · 가장 가벼움': '30fps · lightest', '60fps': '60fps', '제한 없음': 'Unlimited', '높음': 'High', '보통': 'Medium', '낮음 · 가장 가벼움': 'Low · lightest'}
    EN.update({'앨범 색 따라가기 (지금 듣는 곡)':'Follow album colors (now playing)','내 색 (아래에서 고르기)':'My color (pick below)','내 색':'My color','원형 스펙트럼 (0 = 끔)':'Circular spectrum (0 = off)','노심 가로 위치 (− 왼쪽 · + 오른쪽)':'Core horizontal position (− left · + right)','노심 세로 위치 (− 위 · + 아래)':'Core vertical position (− up · + down)','노심 크기':'Core size','도시 높이':'City height','음악이 없을 때 대기 화면':'Standby when no music','끔':'Off','30초 뒤':'after 30 s','1분 뒤':'after 1 min','3분 뒤':'after 3 min','10분 뒤':'after 10 min','정각 이벤트':'On-the-hour event','짧은 경보':'Short alarm','작은 폭발 + 경보':'Small blast + alarm','마우스로 만지기 (노심 · 도시 클릭)':'Mouse interaction (click core · city)'})
    bi=lambda t:t+' · '+EN[t] if t in EN and EN[t]!=t else t
    S.insert(0,('mdlang','언어 · Language','combo','auto',[('auto','자동 · Auto'),('ko','한국어'),('en','English'),('ja','日本語'),('zh-CN','简体中文'),('zh-TW','繁體中文'),('vi','Tiếng Việt'),('ru','Русский'),('ar','العربية'),('id','Bahasa Indonesia'),('tr','Türkçe'),('es','Español'),('pt','Português'),('fr','Français'),('de','Deutsch'),('th','ไทย'),('hi','हिन्दी')]))
    S=[(it[0],bi(it[1]),it[2],it[3],[(v,bi(l)) for v,l in it[4]]) if it[2]=='combo' else (it[0],bi(it[1]))+tuple(it[2:]) for it in S]
    props={};lprops={}
    for o,it in enumerate(S):
        k,t,ty=it[0],it[1],it[2]
        if ty=='combo':
            props[k]={'order':o,'text':t,'type':'combo','value':it[3],'options':[{'label':l,'value':v} for v,l in it[4]]}
            lprops[k]={'type':'dropdown','value':[v for v,l in it[4]].index(it[3]),'text':t,'items':[l for v,l in it[4]]}
        elif ty=='color':
            hv=it[3].lstrip('#');rgbv=' '.join('%.3f'%(int(hv[i:i+2],16)/255) for i in (0,2,4))
            props[k]={'order':o,'text':t,'type':'color','value':rgbv};lprops[k]={'type':'color','value':it[3],'text':t}
        elif ty=='bool':
            props[k]={'order':o,'text':t,'type':'bool','value':it[3]};lprops[k]={'type':'checkbox','value':it[3],'text':t}
        else:
            st=it[6];props[k]={'order':o,'text':t,'type':'slider','value':it[3],'min':it[4],'max':it[5],'step':st,'precision':0 if st>=1 else 2,'fraction':st<1}
            lprops[k]={'type':'slider','value':it[3],'min':it[4],'max':it[5],'step':st,'text':t}
    props['mdver']={'order':99,'text':'버전 · Version '+VER,'type':'text'};lprops['mdver']={'type':'label','value':'버전 · Version '+VER}
    we['general']['properties']=props
    lf = {'index.html': wp, 'LivelyInfo.json': json.dumps(lively, ensure_ascii=False, indent=2), 'LivelyProperties.json': json.dumps(lprops, ensure_ascii=False, indent=2)}
    wf = {'index.html': wp, 'project.json': json.dumps(we, ensure_ascii=False, indent=2)}
    gl = os.path.join(os.path.dirname(os.path.abspath(OUT)), 'mdgl.js')   # 3D 엔진: 없으면 배경화면에서 3D 노심이 2D로 떨어짐
    if os.path.exists(gl): lf['mdgl.js'] = wf['mdgl.js'] = open(gl, 'rb').read()
    if thumb: lf['thumbnail.jpg'] = thumb; wf['preview.jpg'] = thumb
    z('PROJECT-MELTDOWN-Lively.zip', lf, '')                       # Lively: LivelyInfo.json 이 zip 최상위에 있어야 가져오기가 됨
    z('PROJECT-MELTDOWN-WallpaperEngine.zip', wf, 'PROJECT MELTDOWN/')
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(open(B + 'wp_guide.html', encoding='utf-8').read().replace('.zip" download','.zip?v='+VER+'" download').replace('__VER__',VER))
    return d
