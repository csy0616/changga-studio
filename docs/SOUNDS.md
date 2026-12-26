# 소리 출처

환경음과 악기 소리는 아래 공개 녹음을 잘라 음량을 맞추고 이어 붙인 것입니다. 간식 먹는 소리와 물장구도 실제 녹음입니다.

## 환경음 (`public/audio`)

[Blanket](https://github.com/rafaelmardojai/blanket) 저장소에 실린 녹음을 썼습니다. **CC BY** 표시는 사이트나 README에 이름을 남겨야 쓸 수 있습니다.

| 파일 | 소리 | 녹음한 사람 | 라이선스 |
| --- | --- | --- | --- |
| waves.mp3 | 파도 | Luftrum (freesound 48412) | **CC BY** |
| rain.mp3 | 비 | alex36917 (freesound 524605, **CC BY**) + ESC-50에 실린 CC0 빗소리 (Mafon2, laura222, thammo, soundmary, bsyapril88) |
| city.mp3 | 도시 | gezortenplotz (freesound 44796) | **CC BY** |
| stream.mp3 | 시냇물 | gluckose (freesound 333987) | CC0 |
| wind.mp3 | 바람 | felix.blume (freesound 217506) | CC0 |
| cafe.mp3 | 카페 말소리 | stephan (soundbible 1664) | Public Domain |
| night.mp3 | 여름밤 풀벌레 | Lisa Redfern (soundbible 2083) | Public Domain |

파도, 비, 도시는 Porrumentzio가 Blanket에 맞게 편집한 판입니다. 파도는 낮은 웅웅거림을 덜어 내고 다시 이어 붙였습니다.

## 새로 바꾼 소리 (모두 CC0)

| 파일 | 소리 | 녹음한 사람과 출처 |
| --- | --- | --- |
| fire.mp3 | 장작불. 자르지 않은 실제 녹음에서 낮은 웅웅거림과 잡음만 덜어 냄 | inchadney ([freesound 132534](http://www.freesound.org/people/inchadney/sounds/132534/), CC0) |
| birds.mp3 | 새소리 | Jc Guan 외 (freesound, mod-sounds) |
| eat.mp3 | 깨물기, 씹기, 차 넘기기, 탄산, 잔 내려놓기를 따로 담음. 붕어빵, 타코야키, 치킨, 핫도그, 팝콘, 와플은 바삭한 것을 실제로 씹는 녹음, 차와 콜라는 실제로 마시는 녹음에서 잘라 다듬음 | **sonictechtonic** ([freesound 242215](https://freesound.org/people/sonictechtonic/sounds/242215/), CC BY 3.0, 자르고 음색을 다듬음. 이름을 꼭 표시해야 함), rubberduck (잔과 물기 소리, OpenGameArt CC0), 그리고 [ESC-50](https://github.com/karolpiczak/ESC-50)의 CC0 클립: sonicmariobrotha(사과), lwdickens(얼음 조각), timgormly(라무네 따기, 삼키기), Dwums96(탄산), MentalSanityOff(꼴꼴꼴), edhutschek(콜라 거품), marcjunker(케이크와 떡 씹기), SGAK, Mafon2(삼키기), sagetyrtle(장작), timgormly, freakinbehemoth, alienistcog, MentalSanityOff, keweldog, dwareing, Adam_N, rafael45, qubodup, marcjunker, Mafon2, SGAK, testing_player, scottc6115, odditonic 외 캔 따는 소리 |
| typing.mp3, typingfast.mp3 | 키보드 도각도각, 키보드 빠르게 | 직접 녹음 |
| splash.mp3 | 발장구 | diggy, sagetyrtle, SoundCollectah, kingsrow, Dwums96 (freesound, ESC-50의 CC0 클립) |

## 글꼴 (`public/fonts`, 모두 SIL OFL)

Pretendard, 고운바탕(영수증), Galmuri11, 나눔손글씨 펜, Mrs Saint Delafield, Nothing You Could Do, Homemade Apple

## 악기와 타건

| 파일 | 소리 | 출처 | 라이선스 |
| --- | --- | --- | --- |
| string(음마다 조율을 바로잡고 여운을 고름), piano, pipe, perc | 가야금 대신 쓴 단짜인(Đàn tranh), 피아노, 리코더, 북과 종 | [VCSL](https://github.com/sgossner/VCSL) (Versilian Studios) | CC0 |
| keys.mp3 | 기계식 키보드 타건 | [kbsim](https://github.com/tplai/kbsim) © Thomas Lai | MIT |

빼고 싶은 소리가 있으면 `public/audio`의 파일을 지우고 `audio.js`의 `REC`에서 그 줄을 빼면 됩니다. 파일이 없어도 나머지 소리는 그대로 납니다.


## 3D 모형

| 파일 | 내용 | 출처 | 라이선스 |
| --- | --- | --- | --- |
| img/food3d/hand.* | 손. 기본 골격 모형을 가져와 자세, 관절, 힘줄, 살결을 다시 빚어 구운 결과 | [@webxr-input-profiles/assets](https://github.com/immersive-web/webxr-input-profiles) `generic-hand` | MIT |

음식과 발은 `tools/food`의 코드로 직접 만들었습니다. `hand4.py`를 다시 돌리려면 위 npm 패키지를 받아 `webxr-input-profiles-assets/`에 풀어 두세요.
