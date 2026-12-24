# 춤추는 옷장

카메라 앞에서 춤추면 동작을 알아보고, 캐릭터가 지금 나오는 노래의 룩북 의상을 입고 따라 춤추는 웹사이트입니다. 음악은 Spotify로 재생합니다.

**바로 열기: https://park-tae-hyung.github.io/CGHS-Dance-Wardrobe/** (크롬 또는 엣지)

## 쓰는 방법

1. 같은 브라우저에서 [Spotify](https://open.spotify.com)에 로그인합니다. 로그인하지 않으면 미리듣기만 나올 수 있습니다.
2. 사이트를 열고 **카메라 켜기**를 누른 뒤 카메라 권한을 허용합니다.
3. 머리부터 무릎까지 화면에 들어오게 섭니다. 한 번에 최대 6명까지 설정할 수 있습니다.
4. 검색창에서 노래나 그룹을 찾아 **재생**을 누르면, 그 그룹에 맞춘 옷으로 모두 갈아입습니다.

| 키 | 동작 |
|---|---|
| `1`~`9`, `0`, `-`, `=` | 의상 12벌 바꾸기 |
| `PageDown` / `PageUp` (프레젠터 버튼) | 다음 곡 / 이전 곡 |
| `F` | 무대 크게 |
| `L` | 조명 켜기 / 끄기 |
| `C` | 카메라 켜기 / 끄기 |

무대 뒤 큰 화면에는 카메라 영상이 나오고, 앞에서는 캐릭터가 의상을 입고 각자의 춤을 따라 춥니다. **조명**을 켜면 화면 전체가 밝고 따뜻한 색이 됩니다. 의상은 캐릭터만 입고, 카메라에 찍힌 사람의 얼굴이나 옷은 바꾸지 않습니다.

화면에 얼굴이 그대로 나오므로, 행사장에서 쓸 때는 미리 알리고 동의를 받으세요.

## 노래와 의상

"걸그룹 무대의상 룩북"의 AI 이미지 12벌을 씁니다. 무대와 뮤직비디오 속 의상을 참고해 새로 디자인한 이미지이며, 각 그룹이나 소속사와 관계가 없습니다.

| 그룹 | 룩북 의상 | 같은 의상을 입는 다른 노래 |
|---|---|---|
| 아이브 | LOVE DIVE | 해야, ELEVEN |
| 아이브 | I AM | After LIKE, REBEL HEART, ATTITUDE |
| 있지 | WANNABE | 달라달라, ICY, Voltage |
| 있지 | LOCO | SNEAKERS, Girls Will Be Girls |
| 블랙핑크 | Kill This Love | 뛰어, 뚜두뚜두, 붐바야 |
| 블랙핑크 | How You Like That | 마지막처럼, 휘파람 |
| 리센느 | LOVE ATTACK | Pretty Girl, Heart Drop |
| 리센느 | Glow Up | Deja Vu |
| 키키 | I DO ME | DANCING ALONE |
| 키키 | 404 (New Era) | BTG |
| 키스오브라이프 | Sticky | Igloo |
| 키스오브라이프 | Midas Touch | 쉿, Get Loud |

룩북에 없는 에스파, 베이비몬스터, 하츠투하츠, 트와이스의 곡은 분위기가 비슷한 의상을 빌려 입습니다. 민소매나 짧은 의상에는 캐릭터가 긴소매 속옷과 레깅스를 받쳐 입습니다.

어느 노래에 어느 의상을 입힐지는 `songs.js`의 `outfit`에서 바꿀 수 있습니다.

## 곡 추가하기

- **화면에서**: Spotify에서 곡 링크를 복사해 검색창에 붙여 넣고 가수를 고릅니다. 이 브라우저에만 저장됩니다.
- **모든 컴퓨터에 적용**: `songs.js`에 곡을 추가합니다. 파일 안에 방법이 적혀 있습니다.

## Spotify 전체 검색 연결하기

연결하지 않아도 앱에 들어 있는 곡은 검색하고 재생할 수 있습니다. 연결하면 Spotify의 모든 곡을 검색창에서 바로 찾습니다. Spotify는 개발자 앱 주인에게 Premium 구독을 요구합니다.

1. [Spotify 개발자 대시보드](https://developer.spotify.com/dashboard)에 로그인해 **Create app**을 누릅니다.
2. **Redirect URI**에 `https://park-tae-hyung.github.io/CGHS-Dance-Wardrobe/` 를 그대로 넣습니다. 끝의 `/`까지 같아야 합니다.
3. 사용할 API로 **Web API**를 고르고 저장합니다.
4. 앱 설정에서 **Client ID**를 복사합니다. Client Secret은 쓰지 않습니다.
5. 이 사이트의 **설정 → Spotify 전체 검색**에 Client ID를 붙여 넣고 **Spotify 로그인**을 누릅니다.

모든 컴퓨터에서 Client ID 입력을 건너뛰려면 `songs.js` 맨 아래 `SPOTIFY_CLIENT_ID`에 적어 두세요. 다른 사람 계정으로 로그인하려면 대시보드의 사용자 목록에 먼저 추가해야 하고, 앱 하나에 최대 5명입니다.

## 개인정보

- 카메라 영상은 그 컴퓨터의 브라우저 안에서만 처리합니다. 저장하거나 전송하지 않습니다.
- 얼굴로 누구인지 알아내지 않습니다. 어깨, 팔꿈치, 무릎 같은 관절 위치만 씁니다.
- 녹화와 촬영 기능은 없습니다.

## Spotify를 쓸 때 알아 둘 점

- Spotify는 개인적이고 비상업적인 용도로만 허용됩니다. 학교 행사나 축제처럼 여러 사람 앞에서 트는 경우에는 음악 사용 허락을 따로 확인하세요.
- Spotify 개발자 정책에 따라 음악 분석, 박자 맞춤 효과, 점수 게임, 음악과 함께 녹화하는 기능은 넣지 않았습니다. 치마와 반짝이는 음악이 아니라 몸의 움직임에 반응합니다.

## 내 컴퓨터에서 실행하기

이 폴더에서 `python -m http.server 8000`을 실행하고 `http://127.0.0.1:8000`을 엽니다.

## 구성

- `index.html`: 화면
- `app.js`: 카메라, 몸 인식, Spotify
- `outfits.js`: 캐릭터와 의상 그리기
- `looks/`, `looks.js`: 룩북에서 잘라낸 의상 이미지와 관절 위치
- `songs.js`: 곡 목록과 노래별 의상

파일을 고쳐 올린 뒤에도 옛 화면이 보이면 10분쯤 기다리거나 `Ctrl+Shift+R`로 새로고침하세요. `index.html`, `app.js`, `outfits.js`의 `?v=8` 숫자를 함께 올리면 모두에게 바로 새 파일이 보입니다.

몸 인식은 Google [MediaPipe Pose Landmarker](https://developers.google.com/edge/mediapipe/solutions/vision/pose_landmarker) (Apache-2.0)를 사용하며, 처음 켤 때 인터넷에서 내려받습니다.
