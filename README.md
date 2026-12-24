# 창가 작업실

> 창문만 열면 내가 원하는 곳이 되는 3D 스터디 작업실

여덟 곳의 풍경을 실시간 3D로 그리고 그 앞에서 타이머, 할 일, 생각 덤프, 캘린더, 사운드 믹서를 쓰는 웹사이트입니다. 사진, 영상, 3D 모델 파일, 녹음 파일을 쓰지 않습니다. 풍경과 인물, 질감, 소리를 모두 코드로 만듭니다. (`public/img`의 썸네일은 이 사이트 화면을 캡처한 것입니다.)

![고궁 한옥의 보름달](docs/hanok.jpg)

| 부산 오션뷰 | 여름 마츠리 | 뉴욕의 이브 |
| --- | --- | --- |
| ![오션뷰](docs/ocean.jpg) | ![마츠리](docs/matsuri.jpg) | ![뉴욕](docs/newyork.jpg) |

| 한강공원 | 심야 영화관 | 한남동 카페 |
| --- | --- | --- |
| ![한강공원](docs/hangang.jpg) | ![영화관](docs/cinema.jpg) | ![카페](docs/cafe.jpg) |

| 산속 노천탕 | 함께할 친구 | 옷장 |
| --- | --- | --- |
| ![노천탕](docs/onsen.jpg) | ![친구](docs/friends.jpg) | ![옷장](docs/wardrobe.jpg) |

## 기술 스택

| 영역 | 기술 |
| --- | --- |
| Backend | Node.js, Express 5 |
| Frontend | EJS, Bootstrap 5, Vanilla JS (ES Modules) |
| 3D | Three.js, GLSL 셰이더 |
| Sound | Web Audio API |
| Database | MySQL |

## 실행

Node.js 20 이상이 필요합니다. 윈도우에서는 `start.bat`을 더블클릭하면 설치, 실행, 브라우저 열기까지 한 번에 됩니다.

MySQL까지 연결하려면 다음과 같이 실행합니다.

```bash
git clone https://github.com/csy0616/changga-studio.git
cd changga-studio
npm install
mysql -u root -p < db/schema.sql
cp .env.example .env    # DB 계정 입력
npm start               # http://localhost:3000
```

`.env`가 없거나 DB가 꺼져 있어도 화면은 뜹니다. 이때 기록은 브라우저에 저장됩니다.
`npm run build:demo`는 서버 없이 올릴 수 있는 정적 데모를 `dist/`에 만듭니다.

## 핵심 구현

- **연속으로 흐르는 하루** (`engine/sky.js`): 시각(0~24)을 받아 해의 위치, 하늘색, 직사광, 조명을 보간합니다. 노을 버튼을 누르면 해가 실제로 내려갑니다.
- **값 하나로 이어지는 날씨** (`engine/glsl.js`, `engine/materials.js`): 하늘, 바다, 바위, 건물이 같은 유니폼을 참조합니다. 눈을 고르면 위를 향한 면부터 눈이 쌓이고, 비가 오면 바닥이 젖습니다.
- **바다** (`engine/sea.js`): 해안선까지의 거리를 텍스처로 구워 두고, 그 값 하나로 수심에 따른 색, 말려 부서지는 파도, 거품, 젖은 모래를 함께 계산합니다.
- **한옥 지붕** (`engine/giwa.js`): 처마 끝이 들리는 앙곡과 안허리곡을 수식으로 만들고 수키와를 한 줄씩 얹습니다. 팔작, 맞배, 사모지붕을 같은 함수로 짓습니다.
- **연못과 비단잉어** (`engine/garden.js`): 물의 투명도를 프레넬로 계산해 가까이서는 바닥과 잉어가 비치고 멀리서는 전각이 거꾸로 비칩니다. 잉어의 홍백, 삼색, 황금 무늬는 몸통 좌표에서 셰이더로 계산해 한 마리도 같지 않고, 물 위로 오르면 파문이 번집니다. 옹기의 손가락 무늬와 흘러내린 잿물도 코드로 그립니다.
- **한남동 골목** (`engine/street.js`): 가게마다 유리 너머에 실제로 물건을 들인 방이 있습니다. 자동차는 단면을 이어 만든 차체에 셰이더로 유리, 문선, 전조등을 새깁니다.
- **사람들** (`engine/people.js`): 뼈 13개로 걷고 앉고 자전거와 스케이트를 탑니다. 뼈 행렬을 텍스처 한 장에 담아 수백 명을 한 번에 그리고, 얼굴과 옷 주름은 셰이더로 그립니다. 평상복, 겨울옷, 유카타, 한복, 도포를 입습니다.
- **불꽃놀이** (`engine/fireworks.js`): 별마다 꼬리 점을 끌고 다니며 위치는 GPU에서 계산합니다. 터진 빛이 강물과 거리, 연기를 물들이고 소리는 거리만큼 늦게 들립니다.
- **스크린 속 영화** (`scenes/cinema.js`): 등대, 기차, 옥상 고양이, 꽃밭의 요정 네 장면을 셰이더 하나로 그려 스크린에 올립니다. 영사기 빛줄기는 그 영상을 다시 읽어 색이 갈라진 채 뻗고, 객석 조명도 화면 색을 따라 바뀝니다.
- **다리 분수** (`scenes/hangang.js`): 물줄기의 포물선을 정점 셰이더에서 계산하고, 노즐마다 갈라지는 무늬와 무지개색을 입힙니다.
- **영화 모드** (`engine/stage.js`): 카메라가 창밖으로 나가 풍경을 한 바퀴 돌고 창가로 돌아옵니다.
- **명암** (`engine/grade.js`): 깊이 버퍼로 틈새 그늘(AO)을 만들고 S자 곡선으로 대비를 잡습니다.
- **친구들과 옷장** (`fairies.js`, `fairy.js`): 요정 넷, 꼬마 도령, 동물 친구 여섯. 얼굴과 머리는 캐릭터마다 고정하고, 옷과 머리 장식, 날개를 고른 대로 조립합니다. 고른 모습은 캐릭터마다 저장됩니다.
- **펄** (`fairies.js`의 `pearl`): 날개와 구두, 장식은 보는 각도에 따라 색이 돌고, 화면 크기에 맞춰 입자의 굵기가 정해져 멀리서도 가까이서도 곱게 반짝입니다. 날 때 흩날리는 가루는 최대 1,100개의 입자입니다.
- **빗방울 맺힌 유리** (`engine/materials.js`): Three.js의 굴절 재질에 물방울 법선과 김 서림을 더해, 방울 너머 풍경이 휘어 보입니다.
- **스테레오 ASMR** (`audio.js`): 빗방울, 파도, 모닥불, 말소리, 키보드 타건 등을 `OfflineAudioContext`에서 수백 개의 알갱이로 합성해 이음매 없이 되풀이합니다. 처음 들릴 때 한 번만 만듭니다. 배경 음악과 자연 소리는 따로 켜고 끕니다.
- **열리는 창문** (`audio.js`): 창을 열면 바깥 소리가 지나는 저역 필터가 함께 열려 소리가 또렷해지고 커튼이 부풉니다.
- **성능**: 화면이 느리면 화질을 자동으로 낮춥니다. 비와 눈의 위치는 GPU에서 계산하고, 반복되는 물체는 인스턴싱으로 그립니다.

## 집중이 어려운 사람을 위한 설계

- **5분만**: 시작 부담을 줄이는 짧은 타이머. 끝나면 20분을 더 할지 물어봅니다.
- **해의 이동**: 시간을 누르면 숫자가 사라지고 "딱 절반 왔어요" 같은 말로 바뀝니다.
- **생각 덤프**: `D`를 누르고, 적고, Enter를 누르면 저장하고 바로 닫힙니다.
- **혼내지 않는 알림**: 오래 쉬어도 요정이 "쉬다 와도 돼요"라고 말합니다.

## 데이터

```mermaid
erDiagram
  users ||--o{ todos : has
  users ||--o{ dumps : has
  users ||--o{ events : has
  users ||--o{ sessions : has
  users { char id PK
    json settings }
  todos { char id PK
    varchar text
    bool done
    date day }
  dumps { char id PK
    varchar text
    bigint at }
  events { char id PK
    varchar text
    date day
    char time }
  sessions { char id PK
    date day
    smallint minutes }
```

로그인 없이 httpOnly 쿠키의 손님 ID로 기록을 구분합니다. 모든 조회와 수정에 `user_id` 조건을 걸고, SQL은 파라미터 바인딩을 씁니다.

| 메서드 | 주소 | 하는 일 |
| --- | --- | --- |
| GET | `/api/state` | 내 기록과 설정 전체 |
| PUT | `/api/settings` | 설정 저장 |
| POST | `/api/:kind` | 추가 (`todos`, `dumps`, `events`, `sessions`) |
| PATCH, DELETE | `/api/:kind/:id` | 수정, 삭제 |

## 단축키

`Space` 시작/멈춤, `1`~`8` 장소, `M` 영화 모드, `W` 창문, `T` 할 일, `D` 생각 덤프, `C` 캘린더, `H` 풍경만 보기, `B` 배경 음악, `N` 자연 소리. 풍경을 드래그하면 둘러보고, 휠로 당겨 봅니다.

## 다음 단계

도서관, 패스트푸드점, 오로라, 실시간 위치 날씨 API, 로그인
