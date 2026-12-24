# 창가 작업실

> 창문만 열면 내가 원하는 곳이 되는 3D 스터디 작업실

부산 오션뷰, 한남동 카페, 산속 노천탕을 실시간 3D로 그리고 그 앞에서 타이머, 할 일, 생각 덤프, 캘린더, 사운드 믹서를 쓰는 웹사이트입니다. 사진, 영상, 3D 모델 파일, 녹음 파일을 쓰지 않습니다. 풍경과 소품, 질감, 소리를 모두 코드로 만듭니다.

![부산 오션뷰 노을](docs/ocean.jpg)

| 한남동 카페, 비 오는 저녁 | 산속 노천탕, 눈 오는 밤 |
| --- | --- |
| ![카페](docs/cafe.jpg) | ![노천탕](docs/onsen.jpg) |

## 기술 스택

| 영역 | 기술 |
| --- | --- |
| Backend | Node.js, Express 5 |
| Frontend | EJS, Bootstrap 5, Vanilla JS (ES Modules) |
| 3D | Three.js, GLSL 셰이더 |
| Sound | Web Audio API |
| Database | MySQL |

## 실행

```bash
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
- **물** (`engine/water.js`): 평면 반사, 노이즈 법선, 프레넬, 윤슬, 빗방울 파문을 합쳤습니다. 바다와 온천이 같은 셰이더를 씁니다.
- **빗방울 맺힌 유리** (`engine/materials.js`): Three.js의 굴절 재질에 물방울 법선과 김 서림을 더해, 방울 너머 풍경이 휘어 보입니다.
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

`Space` 시작/멈춤, `1` `2` `3` 장소, `W` 창문, `T` 할 일, `D` 생각 덤프, `C` 캘린더, `H` 풍경만 보기. 풍경을 드래그하면 둘러보고, 휠로 당겨 봅니다.

## 다음 단계

한강 전망대, 도서관, 패스트푸드점, 영화관, 오로라, 일본 여름 들판, 실시간 위치 날씨 API, 로그인
