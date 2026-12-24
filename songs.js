// 곡 목록입니다. 곡을 바꾸거나 더하려면 이 파일만 고치면 됩니다.
//
// artistId : Spotify 가수 링크 https://open.spotify.com/artist/<여기> 의 뒷부분 (인기곡 전체 재생에 씀)
// id       : Spotify 곡 링크   https://open.spotify.com/track/<여기> 의 뒷부분
// alt      : 검색에 쓰는 다른 이름 (한글 발음 등)
// outfit   : 이 노래가 나올 때 입는 룩북 의상
//            love-dive, i-am, wannabe, loco, kill-this-love, how-you-like-that,
//            love-attack, glow-up, i-do-me, 404-new-era, sticky, midas-touch
//            룩북에 없는 노래는 같은 그룹의 두 벌 가운데 하나를 골라 두었습니다.

export const ARTISTS = [
  {
    name: 'IVE', ko: '아이브', artistId: '6RHTUrRF63xao58xh9FXYJ', outfit: 'love-dive',
    songs: [
      { title: 'LOVE DIVE', id: '0Q5VnK2DYzRyfqQRJuUtvi', alt: '러브 다이브', outfit: 'love-dive' },
      { title: 'I AM', id: '70t7Q6AYG6ZgTYmJWcnkUM', alt: '아이 엠', outfit: 'i-am' },
      { title: 'After LIKE', id: '2gYj9lubBorOPIVWsTXugG', alt: '애프터 라이크', outfit: 'i-am' },
      { title: 'REBEL HEART', id: '0qdPpfbrgdBs6ie9bTtQ1d', alt: '레블 하트', outfit: 'i-am' },
      { title: '해야 (HEYA)', id: '6JjydtOl3rysvM2prpCBaf', alt: '헤야', outfit: 'love-dive' },
      { title: 'ATTITUDE', id: '6VBiGpCFThcOFlldRiCPr9', alt: '애티튜드', outfit: 'i-am' },
      { title: 'ELEVEN', id: '7n2FZQsaLb7ZRfRPfEeIvr', alt: '일레븐', outfit: 'love-dive' },
    ],
  },
  {
    name: 'ITZY', ko: '있지', artistId: '2KC9Qb60EaY0kW4eH68vr3', outfit: 'wannabe',
    songs: [
      { title: 'WANNABE', id: '4pspYVQGFHLPEFgQPD1J7e', alt: '워너비', outfit: 'wannabe' },
      { title: 'LOCO', id: '56Yxkm62GtEpnPyG7TvwLY', alt: '로코', outfit: 'loco' },
      { title: '달라달라 (DALLA DALLA)', id: '0GU5GuJQQEnnREO2FxnVPT', alt: '', outfit: 'wannabe' },
      { title: 'ICY', id: '2vdkN2NSQ5mxqNGg7sJUxs', alt: '아이씨', outfit: 'wannabe' },
      { title: 'SNEAKERS', id: '2WoluqyWzsgRmFCeHeGlnm', alt: '스니커즈', outfit: 'loco' },
      { title: 'Girls Will Be Girls', id: '373C7aTyGRJw7sVT4UG6Fh', alt: '걸스 윌 비 걸스', outfit: 'loco' },
      { title: 'Voltage', id: '2JXtnYipvED0oh36MJ9YyM', alt: '볼티지', outfit: 'wannabe' },
    ],
  },
  {
    name: 'BLACKPINK', ko: '블랙핑크', artistId: '41MozSoPIsD1dJM0CLPjZF', outfit: 'kill-this-love',
    songs: [
      { title: 'Kill This Love', id: '6hvczQ05jc1yGlp9zhb95V', alt: '킬 디스 러브', outfit: 'kill-this-love' },
      { title: 'How You Like That', id: '4SFknyjLcyTLJFPKD2m96o', alt: '하우 유 라이크 댓 하우유라이크댓', outfit: 'how-you-like-that' },
      { title: '뛰어 (JUMP)', id: '5H1sKFMzDeMtXwND3V6hRY', alt: '점프', outfit: 'kill-this-love' },
      { title: '마지막처럼', id: '4ZxOuNHhpyOj4gv52MtQpT', alt: "As if it's your last", outfit: 'how-you-like-that' },
      { title: '뚜두뚜두 (DDU-DU DDU-DU)', id: '69BIczdH6QMnFx7dsSssN8', alt: '', outfit: 'kill-this-love' },
      { title: '휘파람', id: '6NEoeBLQbOMw92qMeLfI40', alt: 'WHISTLE 휘슬', outfit: 'how-you-like-that' },
      { title: '붐바야', id: '13MF2TYuyfITClL1R2ei6e', alt: 'BOOMBAYAH', outfit: 'kill-this-love' },
    ],
  },
  {
    name: 'RESCENE', ko: '리센느', artistId: '5deOsjuFTKrNMJW3rKuL8S', outfit: 'love-attack',
    songs: [
      { title: 'LOVE ATTACK', id: '6uosenLUNFZtOIih5T0qfV', alt: '러브 어택', outfit: 'love-attack' },
      { title: 'Glow Up', id: '12tWYSmupB8x0B4HyalBAm', alt: '글로우 업', outfit: 'glow-up' },
      { title: 'Pretty Girl', id: '26GehcyfHwgzfS0ok9yDYk', alt: '프리티 걸', outfit: 'love-attack' },
      { title: 'Deja Vu', id: '1pBUzZE9PoKLoPxo6QxsG6', alt: '데자뷰 데자부', outfit: 'glow-up' },
      { title: 'Heart Drop', id: '4lihmuAwCau08DRXHOCthl', alt: '하트 드롭', outfit: 'love-attack' },
    ],
  },
  {
    name: 'KiiiKiii', ko: '키키', artistId: '63sat2XSMKdwKfqspmYQKP', outfit: 'i-do-me',
    songs: [
      { title: 'I DO ME', id: '5PclMa9Pxs1OFWSAS6Nid9', alt: '아이 두 미', outfit: 'i-do-me' },
      { title: '404 (New Era)', id: '24rDDbSlFY9OHrlJb48CRh', alt: '사공사 뉴 에라', outfit: '404-new-era' },
      { title: 'DANCING ALONE', id: '3vC63Nh3rSREo7qDHgnx8I', alt: '댄싱 얼론', outfit: 'i-do-me' },
      { title: 'BTG', id: '1YYJiO1SzjVAbxnSL1Z3TM', alt: '비티지', outfit: '404-new-era' },
    ],
  },
  {
    name: 'KISS OF LIFE', ko: '키스오브라이프', artistId: '4TEK9tIkcoxib4GxT3O4ky', outfit: 'sticky',
    songs: [
      { title: 'Sticky', id: '4e1aewX6ATPcdfQIqr7gqO', alt: '스티키', outfit: 'sticky' },
      { title: 'Midas Touch', id: '0vaxYDAuAO1nPolC6bQp7V', alt: '마이다스 터치', outfit: 'midas-touch' },
      { title: '쉿 (Shhh)', id: '76qqDJijAjFph7sjUxNVG8', alt: '', outfit: 'midas-touch' },
      { title: 'Get Loud', id: '7zi7dD55ORKCGEjDNwSa1n', alt: '겟 라우드', outfit: 'midas-touch' },
      { title: 'Igloo', id: '2DbDefRFJ5YOfXCKOeCJJh', alt: '이글루', outfit: 'sticky' },
    ],
  },
  {
    name: 'aespa', ko: '에스파', artistId: '6YVMFz59CuY7ngCxTxjpxE', outfit: '404-new-era',
    songs: [],
  },
  {
    name: 'BABYMONSTER', ko: '베이비몬스터', artistId: '1SIocsqdEefUTE6XKGUiVS', outfit: 'kill-this-love',
    songs: [
      { title: 'SHEESH', id: '1njlnn8ZKHI77Pe9szIONR', alt: '쉬시', outfit: 'midas-touch' },
      { title: 'DRIP', id: '198zDKzyktXRG1PGpidY9h', alt: '드립', outfit: 'kill-this-love' },
    ],
  },
  {
    name: 'Hearts2Hearts', ko: '하츠투하츠', artistId: '1ZLU77nRzQIaP23mVSYpCQ', outfit: 'love-dive',
    songs: [
      { title: 'STYLE', id: '5EoV2HmAlkqN1XvsIjOBZZ', alt: '스타일', outfit: 'love-dive' },
      { title: 'The Chase', id: '68UrZQUuO3O6eUiD226xHg', alt: '더 체이스', outfit: 'glow-up' },
    ],
  },
  {
    name: 'TWICE', ko: '트와이스', artistId: '7n2Ycct7Beij7Dj7meI4X0', outfit: 'love-attack',
    songs: [
      { title: 'CHEER UP (일본어)', id: '5UnRutJ5phJ9Ti4WnFgEoJ', alt: '치어 업', outfit: 'love-attack' },
    ],
  },
];

// Spotify 전체 검색으로 찾은 곡에 입힐 옷. 여기에 없는 가수는 앱이 옷을 하나 정해 주고, 다음에도 같은 옷을 입힙니다.
export const MORE_ARTISTS = {
  'LE SSERAFIM': 'wannabe', 'NMIXX': 'wannabe', '2NE1': 'wannabe', 'YOUNG POSSE': 'wannabe',
  'i-dle': 'kill-this-love', '(G)I-DLE': 'kill-this-love', 'MEOVV': 'kill-this-love', 'Dreamcatcher': 'kill-this-love', 'JENNIE': 'kill-this-love', 'ROSÉ': 'kill-this-love', 'LISA': 'kill-this-love', 'JISOO': 'kill-this-love',
  'ILLIT': 'glow-up', 'Red Velvet': 'glow-up', 'OH MY GIRL': 'glow-up', 'fromis_9': 'glow-up',
  'NewJeans': 'i-do-me', 'Billlie': 'i-do-me', 'Weeekly': 'i-do-me', 'UNIS': 'i-do-me',
  'MAMAMOO': 'sticky', 'VIVIZ': 'sticky', 'KATSEYE': 'sticky', 'Wonder Girls': 'sticky', 'BADVILLAIN': 'sticky',
  'tripleS': '404-new-era', 'LOONA': '404-new-era', 'ARTMS': '404-new-era', 'EVERGLOW': '404-new-era',
  'izna': 'i-am', 'Kep1er': 'i-am', 'WJSN': 'i-am', 'IZ*ONE': 'i-am', 'HUNTR/X': 'i-am',
  "Girls' Generation": 'love-attack', 'STAYC': 'love-attack', 'Apink': 'love-attack', 'H1-KEY': 'love-attack', 'GFRIEND': 'love-attack',
};

// Spotify 개발자 앱의 Client ID 입니다. 비워 두면 화면의 설정에서 입력할 수 있습니다.
// Client ID 는 공개되어도 되는 값입니다. Client Secret 은 절대 여기에 적지 마세요.
export const SPOTIFY_CLIENT_ID = '';
