// 간식 차림표. 모형은 Blender로 빚어 구운 3D(public/img/food3d), 드는 법과 먹는 동작은 engine/feast.js에 있다
// hold: held 손에 들고 베어 먹기, pick 그릇에서 하나씩, cup 잔을 기울여 마시기. bites 횟수, snd 소리, hot 김, end 다 먹고 하는 말
export const FOOD = {
  apple: { n: '링고아메', hold: 'held', bites: 5, snd: 'crack', end: '설탕 옷이 바사삭! 축제 날의 맛이에요.' },
  tako: { n: '타코야키', hold: 'pick', bites: 6, snd: 'tako', hot: 1, end: '겉은 바삭, 속은 말랑! 문어가 통통했어요.' },
  taiyaki: { n: '붕어빵', hold: 'held', bites: 5, snd: 'taiyaki', hot: 1, end: '팥이 꼬리까지 꽉 찼어요. 머리부터 먹는 편이죠?' },
  kaki: { n: '빙수', hold: 'pick', bites: 6, snd: 'snow', end: '사각사각, 머리가 띵! 시럽까지 싹 비웠어요.' },
  ramune: { n: '라무네', hold: 'cup', bites: 4, snd: 'ramune', set: 'rset', end: '구슬이 또르르. 여름 소리가 나요.' },
  goldfish: { n: '금붕어 젤리 소다', hold: 'cup', bites: 4, snd: 'fizz', set: 'clink', end: '금붕어 모양 젤리가 쫀득해요. 진짜 금붕어는 어항에서 잘 놀고 있어요!' },
  lotus: { n: '연꽃 에이드', hold: 'cup', bites: 4, snd: 'fizz', set: 'clink', end: '연꽃 젤리가 입에서 사르르. 향이 참 맑아요.' },
  popcorn: { n: '팝콘', hold: 'pick', bites: 6, snd: 'popcorn', end: '한 통을 비웠어요. 영화는 역시 팝콘이죠.' },
  cola: { n: '콜라', hold: 'cup', bites: 4, snd: 'cola', set: 'clink', end: '크으, 톡 쏘는 맛! 정신이 번쩍 들어요.' },
  hotdog: { n: '핫도그', hold: 'held', bites: 5, snd: 'hotdog', end: '소스까지 싹! 든든해졌어요.' },
  dango: { n: '당고', hold: 'pick', bites: 3, snd: 'mochi', end: '팥, 삼색, 간장 소스까지. 쫀득쫀득 다 먹었어요.' },
  sakura: { n: '사쿠라모찌', hold: 'held', bites: 4, snd: 'mochi', end: '짭짤한 벚잎이랑 달콤한 팥이 잘 어울려요.' },
  wagashi: { n: '화과자', hold: 'pick', bites: 3, snd: 'mochi', end: '국화, 잎사귀, 매화. 먹기 아까울 만큼 예뻤어요.' },
  matcha: { n: '말차', hold: 'cup', bites: 4, snd: 'sip', hot: 1, end: '쌉쌀하고 따뜻해요. 숨이 천천히 가라앉아요.' },
  green: { n: '녹차', hold: 'cup', bites: 4, snd: 'sip', hot: 1, end: '맑고 개운해요. 머릿속까지 씻긴 느낌이에요.' },
  egg: { n: '온천 달걀', hold: 'held', bites: 3, snd: 'soft', hot: 1, end: '노른자가 촉촉해요. 온천에 왔으면 이거죠.' },
  cake: { n: '딸기 케이크', hold: 'pick', bites: 4, snd: 'soft', end: '딸기가 층층이! 오늘 치 당 충전 끝.' },
  basque: { n: '말차 딸기 바스크', hold: 'pick', bites: 4, snd: 'soft', end: '겉은 그을리고 속은 꾸덕해요. 딸기가 상큼하네요.' },
  mint: { n: '민트초코 케이크', hold: 'pick', bites: 4, snd: 'soft', end: '민초단이면 인정이죠. 체리까지 완벽했어요.' },
  choco: { n: '초코 딸기 케이크', hold: 'pick', bites: 4, snd: 'soft', end: '진한 초코에 딸기 하나. 이건 반칙이에요.' },
  oreo: { n: '핑크 쿠키 케이크', hold: 'pick', bites: 4, snd: 'soft', end: '바삭한 쿠키 가루에 분홍 크림. 기분까지 핑크색!' },
  waffle: { n: '리에주 와플', hold: 'held', bites: 5, snd: 'waffle', hot: 1, end: '설탕이 바삭바삭 씹혀요. 겉이 제일 맛있죠.' },
  heart: { n: '하트 잼 쿠키', hold: 'held', bites: 5, snd: 'crunch', end: '라즈베리 잼이 새콤해요. 하트를 다 먹어 버렸네요.' },
  soda: { n: '별 젤리 크림소다', hold: 'cup', bites: 4, snd: 'fizz', set: 'clink', end: '별을 마신 것 같아요. 체리는 마지막에 먹었죠?' },
  flower: { n: '라일락 꽃차', hold: 'cup', bites: 4, snd: 'sip', hot: 1, end: '꽃이 찻잔에서 다시 피었어요. 향이 오래 남아요.' },
  latte: { n: '따뜻한 라떼', hold: 'cup', bites: 4, snd: 'sip', hot: 1, end: '고소해요. 잠이 깨고 기분도 말랑해졌어요.' },
  cocoa: { n: '크리스마스 핫초코', hold: 'cup', bites: 4, snd: 'sip', hot: 1, end: '손끝까지 따뜻해졌어요. 메리 크리스마스!' },
  ginger: { n: '진저브레드', hold: 'held', bites: 5, snd: 'crunch', end: '생강 향이 톡! 크리스마스 맛이에요.' },
  cupcake: { n: '실버 체리 컵케이크', hold: 'held', bites: 5, snd: 'soft', end: '은빛 체리까지 먹어도 되는 거였군요!' },
  muffin: { n: '블루베리 머핀', hold: 'held', bites: 4, snd: 'soft', end: '블루베리가 톡톡. 뉴요커의 아침 같아요.' },
  rolls: { n: '시나몬롤', hold: 'pick', bites: 2, snd: 'soft', hot: 1, end: '돌돌 말린 계피 향. 봉투까지 따뜻했어요.' },
  ramen: { n: '한강 라면', hold: 'pick', bites: 5, snd: 'slurp', hot: 1, end: '후루룩! 한강에서 먹으면 왜 더 맛있을까요?' },
  chicken: { n: '치킨', hold: 'pick', bites: 4, snd: 'fried', hot: 1, end: '바삭바삭! 다리 하나 더 있으면 좋겠네요.' },
  hotteok: { n: '씨앗호떡', hold: 'held', bites: 5, snd: 'taiyaki', hot: 1, end: '달콤한 꿀이 주르륵! 부산에 왔다면 이거죠.' },
  ade: { n: '광안리 블루 에이드', hold: 'cup', bites: 4, snd: 'fizz', set: 'clink', end: '바다를 한 잔 마신 것 같아요. 레몬이 상큼해요.' },
  dasik: { n: '궁중 다과', hold: 'pick', table: 'dasik', bites: 8, snd: 'crisp', end: '개성주악부터 매작과까지. 임금님 상이 부럽지 않네요.' },
  omija: { n: '오미자차', hold: 'cup', table: 'tea', bites: 4, snd: 'omija', set: 'lay', hot: 1, end: '새콤달콤, 다섯 가지 맛이 나요.' },
};
export const MENU = { ocean: ['hotteok', 'ade'], cafe: ['cake', 'basque', 'mint', 'waffle', 'heart', 'latte', 'flower', 'soda'], onsen: ['dango', 'sakura', 'wagashi', 'egg', 'matcha', 'green', 'lotus'], hanok: ['dasik', 'omija'], pavilion: ['dasik', 'omija'], matsuri: ['kaki', 'apple', 'tako', 'taiyaki', 'ramune', 'goldfish', 'lotus'], newyork: ['choco', 'oreo', 'cupcake', 'rolls', 'muffin', 'ginger', 'cocoa'], hangang: ['ramen', 'chicken', 'taiyaki', 'cola'], cinema: ['popcorn', 'cola', 'hotdog'] };
export const SIGN = { ocean: 'ade', cafe: 'cake', onsen: 'dango', hanok: 'dasik', pavilion: 'omija', matsuri: 'goldfish', newyork: 'cocoa', hangang: 'ramen', cinema: 'popcorn' };
export const pic = (k) => `${window.CHANGGA.assets}img/food/${k}.webp`;
/** 빙수 시럽: [이름, 짙은 색, 옅은 색] */
export const SYRUP = { berry: ['딸기', '#d3001c', '#ff9aa6'], melon: ['멜론', '#3fae2a', '#c9efae'], blue: ['블루하와이', '#0f7fe0', '#b5e2ff'], lemon: ['레몬', '#f2b705', '#fff0b0'], grape: ['포도', '#5a1796', '#d6bdf5'], mango: ['망고', '#f07c00', '#ffd9a0'] };
