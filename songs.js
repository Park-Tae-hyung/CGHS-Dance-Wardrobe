// 곡 목록입니다. 곡을 바꾸거나 더하려면 이 파일만 고치면 됩니다.
//
// artistId : Spotify 가수 링크 https://open.spotify.com/artist/<여기> 의 뒷부분 (인기곡 전체 재생에 씀)
// id       : Spotify 곡 링크   https://open.spotify.com/track/<여기> 의 뒷부분
// alt      : 검색에 쓰는 다른 이름 (한글 발음 등)
// outfit   : 이 그룹의 곡이 나올 때 입는 옷 (outfits.js 의 id)
//            star, bolt, rose, scent, picnic, denim, space, cheer
// colors   : 이 노래의 의상 색. 겉옷, 장식, 치마나 안쪽 옷, 레깅스나 바지, 신발 순서 (키키는 체크무늬 색까지 6개)
//            비워 두면 옷의 기본 색을 씀

export const ARTISTS = [
  {
    name: 'IVE', ko: '아이브', artistId: '6RHTUrRF63xao58xh9FXYJ', outfit: 'star',
    songs: [
      { title: 'LOVE DIVE', id: '0Q5VnK2DYzRyfqQRJuUtvi', alt: '러브 다이브', colors: '#1f4fa8 #ffd66b #cfe6ff #16315f #ffffff' },
      { title: 'I AM', id: '70t7Q6AYG6ZgTYmJWcnkUM', alt: '아이 엠', colors: '#f7f3ff #e8a93a #d9c9ff #4a3a7a #e8a93a' },
      { title: 'After LIKE', id: '2gYj9lubBorOPIVWsTXugG', alt: '애프터 라이크', colors: '#d62f5b #ffe08a #fff0f3 #4a1730 #ffffff' },
      { title: 'REBEL HEART', id: '0qdPpfbrgdBs6ie9bTtQ1d', alt: '레블 하트', colors: '#3a3158 #ff6a6a #ff6a6a #2b2440 #ffffff' },
      { title: '해야 (HEYA)', id: '6JjydtOl3rysvM2prpCBaf', alt: '헤야', colors: '#e2602f #ffe08a #3a2a55 #2a1f3f #ffe08a' },
      { title: 'ATTITUDE', id: '6VBiGpCFThcOFlldRiCPr9', alt: '애티튜드', colors: '#5a3fd0 #9ff0d8 #efeaff #2c2060 #9ff0d8' },
      { title: 'ELEVEN', id: '7n2FZQsaLb7ZRfRPfEeIvr', alt: '일레븐', colors: '#7d3fa8 #ffc9ee #ffc9ee #3f1f5c #ffffff' },
    ],
  },
  {
    name: 'ITZY', ko: '있지', artistId: '2KC9Qb60EaY0kW4eH68vr3', outfit: 'bolt',
    songs: [
      { title: 'WANNABE (일본어)', id: '1F6lnQwfiEzq7ikNnODitc', alt: '워너비', colors: '#ffd23f #ff3f7f #ffffff #2b3a67 #ff3f7f' },
      { title: 'SNEAKERS (일본어)', id: '274DNivM9C0OKF26EKNAdq', alt: '스니커즈', colors: '#36b5ff #ffffff #ff7a3d #e8ecf5 #ff7a3d' },
      { title: 'ICY (일본어)', id: '3FwCFPLwoGcN28wIM6owbc', alt: '아이씨', colors: '#bfe9ff #3f6ee0 #ffffff #27407f #ffffff' },
      { title: 'Girls Will Be Girls (일본어)', id: '0cRPg49xyxcEcxuomlGs9M', alt: '걸스 윌 비 걸스', colors: '#e23d4e #2a2333 #ffe94a #2a2333 #ffe94a' },
      { title: 'Voltage', id: '2JXtnYipvED0oh36MJ9YyM', alt: '볼티지', colors: '#45456a #c6ff3d #c6ff3d #33334d #c6ff3d' },
    ],
  },
  {
    name: 'BLACKPINK', ko: '블랙핑크', artistId: '41MozSoPIsD1dJM0CLPjZF', outfit: 'rose',
    songs: [
      { title: '뛰어 (JUMP)', id: '5H1sKFMzDeMtXwND3V6hRY', alt: '점프', colors: '#3a3048 #ffb02e #fff0d0 #352c40 #ffb02e' },
      { title: '마지막처럼', id: '4ZxOuNHhpyOj4gv52MtQpT', alt: "As if it's your last", colors: '#ffc2d6 #e2455c #ffffff #e2455c #ffffff' },
      { title: '뚜두뚜두 (DDU-DU DDU-DU)', id: '69BIczdH6QMnFx7dsSssN8', alt: '', colors: '#2f4a5c #58d6ff #e6fbff #243743 #1c1723' },
      { title: '휘파람', id: '6NEoeBLQbOMw92qMeLfI40', alt: 'WHISTLE 휘슬', colors: '#3a4a8a #ff9ecb #ffffff #2a3566 #ff9ecb' },
      { title: '붐바야', id: '13MF2TYuyfITClL1R2ei6e', alt: 'BOOMBAYAH', colors: '#b3203f #ffd23f #ffe9d0 #2a1a26 #1c1723' },
    ],
  },
  {
    name: 'RESCENE', ko: '리센느', artistId: '5deOsjuFTKrNMJW3rKuL8S', outfit: 'scent',
    songs: [
      { title: 'LOVE ATTACK', id: '6uosenLUNFZtOIih5T0qfV', alt: '러브 어택', colors: '#ffe1ea #ff7fa6 #fff3b8 #fff6f9 #ff7fa6' },
      { title: 'Pretty Girl', id: '26GehcyfHwgzfS0ok9yDYk', alt: '프리티 걸', colors: '#fff0b8 #ffb545 #ffffff #fffaf0 #ff9d5c' },
      { title: 'Deja Vu', id: '1pBUzZE9PoKLoPxo6QxsG6', alt: '데자뷰 데자부', colors: '#dcd2ff #8f7fe0 #cdeeff #f6f3ff #8f7fe0' },
      { title: 'Glow Up', id: '12tWYSmupB8x0B4HyalBAm', alt: '글로우 업', colors: '#d2f5c8 #6cc48a #fff8c2 #f6fff3 #6cc48a' },
      { title: 'Heart Drop', id: '4lihmuAwCau08DRXHOCthl', alt: '하트 드롭', colors: '#ffd4c7 #e8566f #ffeef0 #fff7f4 #e8566f' },
    ],
  },
  {
    name: 'KiiiKiii', ko: '키키', artistId: '63sat2XSMKdwKfqspmYQKP', outfit: 'picnic',
    songs: [
      { title: 'I DO ME', id: '5PclMa9Pxs1OFWSAS6Nid9', alt: '아이 두 미', colors: '#7ac74f #ffffff #ff7a59 #ffcf3f #ff7a59 #3d7fd9' },
      { title: '404 (New Era)', id: '24rDDbSlFY9OHrlJb48CRh', alt: '사공사 뉴 에라', colors: '#4a54c9 #eaf6ff #5ce0d0 #b78bff #eaf6ff #4a54c9' },
      { title: 'DANCING ALONE', id: '3vC63Nh3rSREo7qDHgnx8I', alt: '댄싱 얼론', colors: '#ff8fb0 #fff7e0 #4aa3df #ffcf3f #4aa3df #e0628f' },
      { title: 'BTG', id: '1YYJiO1SzjVAbxnSL1Z3TM', alt: '비티지', colors: '#c9543a #fff3da #3f7d5c #f0b13c #3f7d5c #c9543a' },
    ],
  },
  {
    name: 'KISS OF LIFE', ko: '키스오브라이프', artistId: '4TEK9tIkcoxib4GxT3O4ky', outfit: 'denim',
    songs: [
      { title: 'Midas Touch', id: '0vaxYDAuAO1nPolC6bQp7V', alt: '마이다스 터치', colors: '#f2c84b #b5651d #fff6dc #e0ac2b #7a3e12' },
      { title: 'Sticky', id: '4e1aewX6ATPcdfQIqr7gqO', alt: '스티키', colors: '#8ecbf2 #ff8c42 #fff1c9 #6fb2df #ff8c42' },
      { title: 'Get Loud', id: '7zi7dD55ORKCGEjDNwSa1n', alt: '겟 라우드', colors: '#4a4f70 #ff5c3d #ffe3d6 #343a55 #ff5c3d' },
      { title: '쉿 (Shhh)', id: '76qqDJijAjFph7sjUxNVG8', alt: '', colors: '#4a7fc1 #ffd0dc #ffffff #3c69a3 #c94f6d' },
      { title: 'Igloo', id: '2DbDefRFJ5YOfXCKOeCJJh', alt: '이글루', colors: '#dff1fb #6aa9d8 #ffffff #c4e2f3 #6aa9d8' },
    ],
  },
  {
    name: 'aespa', ko: '에스파', artistId: '6YVMFz59CuY7ngCxTxjpxE', outfit: 'space', songs: [],
  },
  {
    name: 'BABYMONSTER', ko: '베이비몬스터', artistId: '1SIocsqdEefUTE6XKGUiVS', outfit: 'space',
    songs: [
      { title: 'SHEESH', id: '1njlnn8ZKHI77Pe9szIONR', alt: '쉬시', colors: '#4a3568 #ff3f5e #ffc2cc #4a3568 #ff3f5e' },
      { title: 'DRIP', id: '198zDKzyktXRG1PGpidY9h', alt: '드립', colors: '#e6f4f2 #16a394 #c8ff5a #e6f4f2 #16a394' },
    ],
  },
  {
    name: 'Hearts2Hearts', ko: '하츠투하츠', artistId: '1ZLU77nRzQIaP23mVSYpCQ', outfit: 'cheer',
    songs: [
      { title: 'STYLE', id: '5EoV2HmAlkqN1XvsIjOBZZ', alt: '스타일', colors: '#cfe0ff #2f5fd0 #2f5fd0 #24305f #ffffff' },
      { title: 'The Chase', id: '68UrZQUuO3O6eUiD226xHg', alt: '더 체이스', colors: '#5a5f9c #f0d0ff #8a6fd6 #22254a #ffffff' },
    ],
  },
  {
    name: 'TWICE', ko: '트와이스', artistId: '7n2Ycct7Beij7Dj7meI4X0', outfit: 'cheer',
    songs: [{ title: 'CHEER UP (일본어)', id: '5UnRutJ5phJ9Ti4WnFgEoJ', alt: '치어 업', colors: '#ffe07a #ff5c7a #ff5c7a #3a2b5c #ffffff' }],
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
