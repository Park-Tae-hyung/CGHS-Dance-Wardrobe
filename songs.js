// 곡 목록입니다. 곡을 바꾸거나 더하려면 이 파일만 고치면 됩니다.
//
// artistId : Spotify 가수 링크 https://open.spotify.com/artist/<여기> 의 뒷부분 (인기곡 전체 재생에 씀)
// id       : Spotify 곡 링크   https://open.spotify.com/track/<여기> 의 뒷부분
// alt      : 검색에 쓰는 다른 이름 (한글 발음 등)
// outfit   : 이 그룹의 곡이 나올 때 입는 옷 (outfits.js 의 id)
//            star, bolt, rose, scent, picnic, denim, space, cheer

export const ARTISTS = [
  {
    name: 'IVE', ko: '아이브', artistId: '6RHTUrRF63xao58xh9FXYJ', outfit: 'star',
    songs: [
      { title: 'LOVE DIVE', id: '0Q5VnK2DYzRyfqQRJuUtvi', alt: '러브 다이브' },
      { title: 'I AM', id: '70t7Q6AYG6ZgTYmJWcnkUM', alt: '아이 엠' },
      { title: 'After LIKE', id: '2gYj9lubBorOPIVWsTXugG', alt: '애프터 라이크' },
      { title: 'REBEL HEART', id: '0qdPpfbrgdBs6ie9bTtQ1d', alt: '레블 하트' },
      { title: '해야 (HEYA)', id: '6JjydtOl3rysvM2prpCBaf', alt: '헤야' },
      { title: 'ATTITUDE', id: '6VBiGpCFThcOFlldRiCPr9', alt: '애티튜드' },
      { title: 'ELEVEN', id: '7n2FZQsaLb7ZRfRPfEeIvr', alt: '일레븐' },
    ],
  },
  {
    name: 'ITZY', ko: '있지', artistId: '2KC9Qb60EaY0kW4eH68vr3', outfit: 'bolt',
    songs: [
      { title: 'WANNABE (일본어)', id: '1F6lnQwfiEzq7ikNnODitc', alt: '워너비' },
      { title: 'SNEAKERS (일본어)', id: '274DNivM9C0OKF26EKNAdq', alt: '스니커즈' },
      { title: 'ICY (일본어)', id: '3FwCFPLwoGcN28wIM6owbc', alt: '아이씨' },
      { title: 'Girls Will Be Girls (일본어)', id: '0cRPg49xyxcEcxuomlGs9M', alt: '걸스 윌 비 걸스' },
      { title: 'Voltage', id: '2JXtnYipvED0oh36MJ9YyM', alt: '볼티지' },
    ],
  },
  {
    name: 'BLACKPINK', ko: '블랙핑크', artistId: '41MozSoPIsD1dJM0CLPjZF', outfit: 'rose',
    songs: [
      { title: '뛰어 (JUMP)', id: '5H1sKFMzDeMtXwND3V6hRY', alt: '점프' },
      { title: '마지막처럼', id: '4ZxOuNHhpyOj4gv52MtQpT', alt: "As if it's your last" },
      { title: '뚜두뚜두 (DDU-DU DDU-DU)', id: '69BIczdH6QMnFx7dsSssN8', alt: '' },
      { title: '휘파람', id: '6NEoeBLQbOMw92qMeLfI40', alt: 'WHISTLE 휘슬' },
      { title: '붐바야', id: '13MF2TYuyfITClL1R2ei6e', alt: 'BOOMBAYAH' },
    ],
  },
  {
    name: 'RESCENE', ko: '리센느', artistId: '5deOsjuFTKrNMJW3rKuL8S', outfit: 'scent',
    songs: [
      { title: 'LOVE ATTACK', id: '6uosenLUNFZtOIih5T0qfV', alt: '러브 어택' },
      { title: 'Pretty Girl', id: '26GehcyfHwgzfS0ok9yDYk', alt: '프리티 걸' },
      { title: 'Deja Vu', id: '1pBUzZE9PoKLoPxo6QxsG6', alt: '데자뷰 데자부' },
      { title: 'Glow Up', id: '12tWYSmupB8x0B4HyalBAm', alt: '글로우 업' },
      { title: 'Heart Drop', id: '4lihmuAwCau08DRXHOCthl', alt: '하트 드롭' },
    ],
  },
  {
    name: 'KiiiKiii', ko: '키키', artistId: '63sat2XSMKdwKfqspmYQKP', outfit: 'picnic',
    songs: [
      { title: 'I DO ME', id: '5PclMa9Pxs1OFWSAS6Nid9', alt: '아이 두 미' },
      { title: '404 (New Era)', id: '24rDDbSlFY9OHrlJb48CRh', alt: '사공사 뉴 에라' },
      { title: 'DANCING ALONE', id: '3vC63Nh3rSREo7qDHgnx8I', alt: '댄싱 얼론' },
      { title: 'BTG', id: '1YYJiO1SzjVAbxnSL1Z3TM', alt: '비티지' },
    ],
  },
  {
    name: 'KISS OF LIFE', ko: '키스오브라이프', artistId: '4TEK9tIkcoxib4GxT3O4ky', outfit: 'denim',
    songs: [
      { title: 'Midas Touch', id: '0vaxYDAuAO1nPolC6bQp7V', alt: '마이다스 터치' },
      { title: 'Sticky', id: '4e1aewX6ATPcdfQIqr7gqO', alt: '스티키' },
      { title: 'Get Loud', id: '7zi7dD55ORKCGEjDNwSa1n', alt: '겟 라우드' },
      { title: '쉿 (Shhh)', id: '76qqDJijAjFph7sjUxNVG8', alt: '' },
      { title: 'Igloo', id: '2DbDefRFJ5YOfXCKOeCJJh', alt: '이글루' },
    ],
  },
  {
    name: 'aespa', ko: '에스파', artistId: '6YVMFz59CuY7ngCxTxjpxE', outfit: 'space', songs: [],
  },
  {
    name: 'BABYMONSTER', ko: '베이비몬스터', artistId: '1SIocsqdEefUTE6XKGUiVS', outfit: 'space',
    songs: [
      { title: 'SHEESH', id: '1njlnn8ZKHI77Pe9szIONR', alt: '쉬시' },
      { title: 'DRIP', id: '198zDKzyktXRG1PGpidY9h', alt: '드립' },
    ],
  },
  {
    name: 'Hearts2Hearts', ko: '하츠투하츠', artistId: '1ZLU77nRzQIaP23mVSYpCQ', outfit: 'cheer',
    songs: [
      { title: 'STYLE', id: '5EoV2HmAlkqN1XvsIjOBZZ', alt: '스타일' },
      { title: 'The Chase', id: '68UrZQUuO3O6eUiD226xHg', alt: '더 체이스' },
    ],
  },
  {
    name: 'TWICE', ko: '트와이스', artistId: '7n2Ycct7Beij7Dj7meI4X0', outfit: 'cheer',
    songs: [{ title: 'CHEER UP (일본어)', id: '5UnRutJ5phJ9Ti4WnFgEoJ', alt: '치어 업' }],
  },
];

// Spotify 전체 검색으로 찾은 곡에 입힐 옷. 여기에 없는 가수는 앱이 옷을 하나 정해 주고, 다음에도 같은 옷을 입힙니다.
export const MORE_ARTISTS = {
  'LE SSERAFIM': 'bolt', 'NMIXX': 'bolt', '2NE1': 'bolt', 'YOUNG POSSE': 'bolt',
  'i-dle': 'rose', '(G)I-DLE': 'rose', 'MEOVV': 'rose', 'Dreamcatcher': 'rose', 'JENNIE': 'rose', 'ROSÉ': 'rose', 'LISA': 'rose', 'JISOO': 'rose',
  'ILLIT': 'scent', 'Red Velvet': 'scent', 'OH MY GIRL': 'scent', 'fromis_9': 'scent',
  'NewJeans': 'picnic', 'Billlie': 'picnic', 'Weeekly': 'picnic', 'UNIS': 'picnic',
  'MAMAMOO': 'denim', 'VIVIZ': 'denim', 'KATSEYE': 'denim', 'Wonder Girls': 'denim', 'BADVILLAIN': 'denim',
  'tripleS': 'space', 'LOONA': 'space', 'ARTMS': 'space', 'EVERGLOW': 'space',
  'izna': 'star', 'Kep1er': 'star', 'WJSN': 'star', 'IZ*ONE': 'star', 'HUNTR/X': 'star',
  "Girls' Generation": 'cheer', 'STAYC': 'cheer', 'Apink': 'cheer', 'H1-KEY': 'cheer', 'GFRIEND': 'cheer',
};

// Spotify 개발자 앱의 Client ID 입니다. 비워 두면 화면의 설정에서 입력할 수 있습니다.
// Client ID 는 공개되어도 되는 값입니다. Client Secret 은 절대 여기에 적지 마세요.
export const SPOTIFY_CLIENT_ID = '';
