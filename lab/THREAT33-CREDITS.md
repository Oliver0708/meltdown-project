# PROJECT MELTDOWN · 13 번 근접 / 추격 음악 (3.0 DEV)

독자적으로 작곡한 리듬·화성·음표·연주 편집·믹스에 사용한 개별 악기 녹음. 아래 모두 Creative Commons 0 (CC0)으로 표시된 공식 개별 악기 샘플. 타 게임 OST나 기존 악곡 및 루프를 가져오지 않았다. 실제 연주에서 개별 음 또는 타격 하나만 추출하고, 새 편곡으로 합성했다.

- Janne Leimola (jannevse), natural floor tom, https://freesound.org/people/jannevse/sounds/614407/
- cryanrautha, low floor tom isolated hits, https://freesound.org/people/cryanrautha/sounds/371847/
- timgosden, acoustic floor tom sample, https://freesound.org/people/timgosden/sounds/58899/
- spt3125, center-head timpani isolated strikes, https://freesound.org/people/spt3125/sounds/24835/
- Versilian Studios Chamber Orchestra 2 CE (sgossner), solo contrabass C2 single sustained note, https://freesound.org/people/sgossner/sounds/373118/
- VSCO 2 CE cello section C2 single sustained note, https://freesound.org/people/sgossner/sounds/372817/
- VSCO 2 CE cello section E2 single tremolo note, https://freesound.org/people/sgossner/sounds/372860/
- VSCO 2 CE cello section A3 single sustained note, https://freesound.org/people/sgossner/sounds/372828/

CC0: https://creativecommons.org/publicdomain/zero/1.0/
재생성: python tools/v2build/lab/build-threat33.py <directory containing local source previews>. 입력 파일 이름: floor, low, mid, timp, bass, cello, trem, cello_high (.mp3). 스크립트가 새 16초 악곡 층 세 개를 생성한다. 게임에서는 수색/추격 맥락의 믹서와 기존 승인된 멜트다운 합성음을 유지한다.

3.0 DEV 추격 34: 이미 승인된 presence 스템은 바이트 단위로 보존하고, 동일한 개별 CC0 악기로 비정형 추격 북/현악을 새 편곡. 재생성: build-threat33.py 실행 후 tools/v2build/lab/build-threat34.py <같은 입력 디렉터리>.
