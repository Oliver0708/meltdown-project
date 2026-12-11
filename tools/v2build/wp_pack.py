# 배경화면 패키지: Lively · Wallpaper Engine (build.py 끝에서 실행)
import os, json, zipfile, io
def make(OUT, B):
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
    lf = {'index.html': wp, 'LivelyInfo.json': json.dumps(lively, ensure_ascii=False, indent=2)}
    wf = {'index.html': wp, 'project.json': json.dumps(we, ensure_ascii=False, indent=2)}
    if thumb: lf['thumbnail.jpg'] = thumb; wf['preview.jpg'] = thumb
    z('PROJECT-MELTDOWN-Lively.zip', lf, '')                       # Lively: LivelyInfo.json 이 zip 최상위에 있어야 가져오기가 됨
    z('PROJECT-MELTDOWN-WallpaperEngine.zip', wf, 'PROJECT MELTDOWN/')
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(open(B + 'wp_guide.html', encoding='utf-8').read())
    return d
