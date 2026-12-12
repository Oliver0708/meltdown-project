# Karly & Elli Workshop · 공방 시그니처 (v__VER__)

작업등이 켜진 공방 책상 위로 종이가 미끄러져 들어와 펼쳐지고, 칼리와 엘리가 들어간 도장이 쾅 찍히는 약 14초짜리 인트로예요. 어느 웹 프로젝트에나 넣을 수 있어요.

## 파일

| 파일 | 설명 |
|---|---|
| `ke-signature.js` | 시그니처 본체 (장면, 소리, 재생 제어) |
| `ke-engine.js` | 3D 엔진 (약 150KB, 압축 기준). 재생할 때 자동으로 불러옴 |
| `index.html` | 데모 페이지 |

두 `.js` 파일은 같은 폴더에 두세요. 엔진 위치를 바꾸려면 `engine` 옵션에 주소를 넣으면 돼요.

## 사용법

가장 간단한 방법: 페이지가 열리면 바로 재생돼요.

```html
<script src="ke-signature.js" data-autoplay></script>
```

직접 호출: 끝나는 시점에 맞춰 다음 화면을 시작할 수 있어요.

```html
<script src="ke-signature.js"></script>
<script>
  KESignature.play({ easterEgg: 0.35 }).then(() => {
    // 시그니처가 끝나면 실행
  });
</script>
```

`play()`는 시그니처가 끝나거나 건너뛰었을 때 완료되는 Promise를 돌려줘요. 재생 중에 다시 부르면 같은 Promise를 돌려줘요.

## 옵션

| 옵션 | 기본값 | 설명 |
|---|---|---|
| `sound` | `true` | 효과음과 시그니처 멜로디 |
| `gate` | `'auto'` | 소리 시작 화면. `'auto'`는 브라우저가 소리를 막을 때만 "눌러서 시작"을 보여줌. `true`는 항상, `false`는 안 보여줌 |
| `easterEgg` | `0` | 이스터에그(칼리·엘리 탈출) 확률 0~1. `true`면 항상 |
| `meltdown` | `false` | 멜트다운 테마. 코르크보드에 노심 설계도, 창밖에 냉각탑이 나옴 |
| `lang` | `'auto'` | `'ko'` / `'en'`. 메모, 말풍선, 안내 문구 언어 |
| `quality` | `'auto'` | `'high'` / `'low'`. 자동이면 화면 크기와 기기 성능으로 결정 |
| `volume` | `1` | 소리 크기 (0~1.5) |
| `skip` | `true` | 화면을 누르거나 키를 누르면 건너뛰기 |
| `zIndex` | `2147483000` | 화면 맨 위에 덮는 층 |
| `engine` | 같은 폴더의 `ke-engine.js` | 3D 엔진 파일 주소 |
| `onDone` | `null` | 끝났을 때 부르는 함수 |
| `onCue` | `null` | 장면 신호마다 부르는 함수 (`'slam'`, `'motif'` 등). 게임 쪽 연출을 맞출 때 사용 |

`data-autoplay`로 쓸 때는 `data-meltdown`, `data-egg="0.35"`, `data-lang="en"` 속성을 함께 쓸 수 있어요.

## 알아둘 점

- **소리:** 브라우저는 사용자가 화면을 누르기 전에는 소리를 막아요. 그래서 기본 설정에서는 이럴 때만 "눌러서 시작" 화면이 먼저 나와요. 설치한 앱(PWA)처럼 자동 재생이 허용된 곳에서는 바로 시작돼요.
- **WebGL이 없을 때:** 3D가 안 되는 환경에서는 간단한 글자 로고가 나왔다가 끝나요.
- **원본:** 이 폴더는 멜트다운 저장소의 `tools/v2build`(장면 `gl_sig.js`, 소리 `splash.js`)에서 `tools/sigbuild/build_sig.py`로 자동 생성돼요. 시그니처를 고칠 때는 원본을 고치고 빌드하면 멜트다운과 이 모듈에 함께 반영돼요.
