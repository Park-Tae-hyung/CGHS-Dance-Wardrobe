// 룩북 의상 12벌을 캐릭터에게 입혀 그립니다.
// 의상 이미지는 looks/ 에, 관절 위치와 조각 정보는 looks.js 에 있습니다.
// 옷은 캐릭터만 입습니다. 카메라에 찍힌 사람의 모습이나 옷은 바꾸지 않습니다.
// 민소매나 짧은 옷에는 긴소매 속옷과 레깅스(under)를 받쳐 입습니다.
import { LOOKS } from './looks.js?v=8';

export const INK = '#24164a';
const TAU = Math.PI * 2;

// ---------- 벡터 ----------
const v = (x, y) => ({ x, y });
const add = (a, b, k = 1) => v(a.x + b.x * k, a.y + b.y * k);
const sub = (a, b) => v(a.x - b.x, a.y - b.y);
const mix = (a, b, t) => v(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
const len = (a) => Math.hypot(a.x, a.y);
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const unit = (a) => { const l = len(a) || 1; return v(a.x / l, a.y / l); };
const perp = (a) => v(-a.y, a.x);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- 몸 뼈대 ----------
// p: 화면 좌표 33개 점 {x, y, v}. 좌우가 뒤집힌(거울) 화면 기준.
export function buildRig(p) {
  const seen = (i, t = 0.45) => (p[i].v ?? 1) > t;
  const shoulderW = dist(p[11], p[12]);
  const neck = mix(p[11], p[12], 0.5);
  let hip = mix(p[23], p[24], 0.5);
  const headSpan = dist(p[7], p[8]);
  let torso = dist(neck, hip);
  let u = Math.max(shoulderW, headSpan * 1.6, 20);
  if (seen(23, 0.3) || seen(24, 0.3)) u = Math.max(u, torso * 0.62);
  else { hip = v(neck.x, neck.y + u * 1.5); }
  torso = Math.max(dist(neck, hip), u * 0.9);
  const down = unit(sub(hip, neck));
  const side = perp(down); // 화면 왼쪽 방향
  const front = p[11].x <= p[12].x + u * 0.05;
  const turn = clamp(shoulderW / u, 0.35, 1); // 옆으로 돌수록 작아짐

  // 화면 왼쪽(A)과 오른쪽(B)으로 정리
  const A = front ? { s: 11, e: 13, w: 15, i: 19, h: 23, k: 25, a: 27, f: 31 } : { s: 12, e: 14, w: 16, i: 20, h: 24, k: 26, a: 28, f: 32 };
  const B = front ? { s: 12, e: 14, w: 16, i: 20, h: 24, k: 26, a: 28, f: 32 } : { s: 11, e: 13, w: 15, i: 19, h: 23, k: 25, a: 27, f: 31 };
  const limb = (m, sgn) => {
    const half = Math.max(0.5 * turn, 0.3) * u;
    const sh = add(neck, side, sgn * half);
    sh.y = (sh.y + p[m.s].y) / 2; sh.x = (sh.x + p[m.s].x) / 2;
    const hp = add(hip, side, sgn * Math.max(0.27 * turn, 0.16) * u);
    const el = seen(m.e, 0.25) ? p[m.e] : add(add(sh, down, u * 0.72), side, sgn * u * 0.14);
    const wr = seen(m.w, 0.25) ? p[m.w] : add(el, down, u * 0.62);
    const kn = seen(m.k, 0.3) ? p[m.k] : add(hp, down, u * 1.15);
    const an = seen(m.a, 0.3) ? p[m.a] : add(kn, down, u * 1.1);
    let ft = seen(m.f, 0.3) ? p[m.f] : add(add(an, down, u * 0.12), side, sgn * u * 0.14);
    const d = sub(ft, an);
    if (len(d) < u * 0.16) ft = add(an, len(d) > 1 ? unit(d) : down, u * 0.16);
    if (len(d) > u * 0.45) ft = add(an, unit(d), u * 0.45);
    const hand = seen(m.i, 0.25) ? mix(wr, p[m.i], 0.6) : add(wr, unit(sub(wr, el)), u * 0.14);
    return { s: sh, e: el, w: wr, hand, h: hp, k: kn, a: an, f: ft, sgn };
  };
  const a = limb(A, 1), b = limb(B, -1);

  const headC = mix(p[7], p[8], 0.5);
  let tilt = Math.atan2(p[8].y - p[7].y, p[8].x - p[7].x);
  if (!front) tilt = Math.atan2(p[7].y - p[8].y, p[7].x - p[8].x);
  if (headSpan < u * 0.16) tilt = Math.atan2(down.y, down.x) - Math.PI / 2;
  tilt = clamp(tilt, -0.9, 0.9);
  const look = clamp((p[0].x - headC.x) / (u * 0.25), -1, 1);
  return { p, u, neck, hip, down, side, torso, front, turn, a, b, head: headC, tilt, look };
}

// ---------- 의상 12벌 ----------
// under: [소매, 레깅스, 속옷] 색, stage: [어두운색, 중간색, 밝은색], pal: 반짝이 색
const O = (id, group, song, under, stage, spark, pal) => ({ id, group, song, name: song, under, stage, spark, pal: { a: pal[0], b: pal[1], s: pal[2], l: pal[3] || pal[1] } });
export const OUTFITS = [
  O('love-dive', '아이브', 'LOVE DIVE', ['#23263c', '#2c3050', '#23263c'], ['#7b8fd0', '#aebcf0', '#fff0b8'], 'heart', ['#23263c', '#d3202f', '#ffffff']),
  O('i-am', '아이브', 'I AM', ['#2a2a2e', '#2a2a30', '#1d1d20'], ['#8d7bc4', '#c3b4ee', '#fff6de'], 'star', ['#ffffff', '#f3ecff', '#ffffff']),
  O('wannabe', '있지', 'WANNABE', ['#38353a', '#38353c', '#2b292c'], ['#c9803a', '#f3b562', '#fff1b8'], 'bolt', ['#d3202f', '#d3202f', '#ffe14d']),
  O('loco', '있지', 'LOCO', ['#3a363c', '#5d7fa6', '#2b292c'], ['#c05a6c', '#f0a0a8', '#ffeec4'], 'heart', ['#e3202f', '#e3202f', '#ffffff']),
  O('kill-this-love', '블랙핑크', 'Kill This Love', ['#55555c', '#e6dfd2', '#3a3a40'], ['#a8577c', '#ea9abd', '#ffe3ee'], 'star', ['#c9ccd6', '#e9ecf4', '#ffffff']),
  O('how-you-like-that', '블랙핑크', 'How You Like That', ['#f0b3c0', '#2f2a33', '#f1e6d4'], ['#5d8f86', '#a6d6c6', '#ffe9ef'], 'petal', ['#ff8fb0', '#ff8fb0', '#ffe3ea']),
  O('love-attack', '리센느', 'LOVE ATTACK', ['#ffd6e6', '#4a3a48', '#d42a72'], ['#8c78c8', '#d2c0f6', '#fff3b8'], 'heart', ['#ff4f97', '#ff4f97', '#ffffff']),
  O('glow-up', '리센느', 'Glow Up', ['#a9bce8', '#f5efe8', '#a9bce8'], ['#6f9fd8', '#b5d4f8', '#fff5c4'], 'flower', ['#ffffff', '#ffffff', '#ffd45e']),
  O('i-do-me', '키키', 'I DO ME', ['#b3121c', '#6b4a3c', '#a81019'], ['#5e9c4c', '#aede82', '#fff6b0'], 'flower', ['#ffffff', '#ffffff', '#ffc93c']),
  O('404-new-era', '키키', '404 (New Era)', ['#c9c9ce', '#e2187c', '#b4b4ba'], ['#3f8fb4', '#8fd6ec', '#fff0a8'], 'bolt', ['#ff7a3d', '#ff7a3d', '#ffe14d']),
  O('sticky', '키스오브라이프', 'Sticky', ['#f7f8fd', '#27418f', '#f7f8fd'], ['#d98a3d', '#ffc67a', '#fff4c8'], 'star', ['#2f62e0', '#2f62e0', '#ffffff']),
  O('midas-touch', '키스오브라이프', 'Midas Touch', ['#3a3036', '#352f36', '#2b2529'], ['#a98a3c', '#ecd07e', '#fff6d2'], 'coin', ['#ffc93c', '#ffc93c', '#ffffff']),
];
export const byId = Object.fromEntries(OUTFITS.map((o) => [o.id, o]));
export const thumb = (id) => `looks/${id}-s.webp`;

// ---------- 의상 이미지를 관절에 맞춰 휘기 ----------
// 의상을 작은 격자로 나누고, 격자점마다 가까운 뼈(몸통, 위팔, 아래팔, 허벅지, 종아리, 발)를 따라 움직임
const SW = 1024, SH = 1536;
const ramp = (x, a, b) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const meshes = {};
function mesh(id) {
  if (meshes[id]) return meshes[id];
  const L = LOOKS[id], cx = L.cx, sw = 2 * (cx - L.S[0]), out = {}, wide = !!L.parts.sl;
  for (const [name, part] of Object.entries(L.parts)) {
    const [x0, y0, x1, y1] = part.r, [nx, ny] = part.n, bits = BigInt('0x' + part.m).toString(2).slice(1), at = new Map(), pts = [], tri = [];
    const vert = (c, r) => {
      const k = r * (nx + 1) + c; if (at.has(k)) return at.get(k);
      const x = x0 + ((x1 - x0) * c) / nx, y = y0 + ((y1 - y0) * r) / ny, w = weigh(name, x, y, L, cx, sw);
      const u0 = (name[0] === 's' ? SW : 0) + x; pts.push({ x, y, u: u0 / (wide ? 2 * SW : SW), v: y / SH, w }); at.set(k, pts.length - 1); return pts.length - 1;
    };
    for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) if (bits[r * nx + c] === '1') { const a = vert(c, r), b = vert(c + 1, r), d = vert(c, r + 1), e = vert(c + 1, r + 1); tri.push(a, b, d, b, e, d); }
    out[name] = { pts, tri };
  }
  return (meshes[id] = { parts: out, L, cx, sw });
}
// 격자점 하나가 어느 뼈를 얼마나 따라갈지: [뼈, 비율, ...], h 는 치맛단 쪽일수록 1
function weigh(name, x, y, L, cx, sw) {
  if (name === 'sl' || name === 'sr') {
    const S = name === 'sl' ? L.S : [2 * cx - L.S[0], L.S[1]], E = name === 'sl' ? L.E : [2 * cx - L.E[0], L.E[1]], dx = E[0] - S[0], dy = E[1] - S[1], l2 = dx * dx + dy * dy;
    const t = ((x - S[0]) * dx + (y - S[1]) * dy) / l2, k = L.short ? 0 : ramp(t, 0.82, 1.18), s = name[1];
    return { b: ['u' + s, 1 - k, 'w' + s, k], h: 0 };
  }
  if (name === 'body') {
    if (y <= L.H || L.crotch) return { b: ['b', 1], h: 0 };
    const h = clamp((y - L.H) / (L.hem - L.H), 0, 1), f = clamp((x - (cx - 0.3 * sw)) / (0.6 * sw), 0, 1), k = 0.72 * h * (2 - h);
    return { b: ['b', 1 - k, 'tl', k * (1 - f), 'tr', k * f], h: h * h };
  }
  const s = name[1], leg = [];
  let pel = 0;
  if (L.crotch) { const side = clamp(Math.abs(x - cx) / (0.3 * sw), 0, 1); pel = 1 - Math.max(ramp(y, L.H, L.crotch) * side, ramp(y, L.crotch, L.crotch + 0.16 * sw)); }
  const knee = L.crotch ? ramp(y, L.K[1] - 0.28 * sw, L.K[1] + 0.28 * sw) : 1, foot = L.shoe ? 1 : ramp(y, L.A[1] - 0.06 * sw, L.A[1] + 0.14 * sw);
  leg.push('b', pel, 't' + s, (1 - pel) * (1 - knee), 'c' + s, (1 - pel) * knee * (1 - foot), 'f' + s, (1 - pel) * knee * foot);
  return { b: leg, h: 0 };
}
// 원본 뼈(P→Q)를 화면의 뼈(p→q)로 옮기는 변환
function bone(P, Q, p, q, ws, along) {
  const D = v(Q[0] - P[0], Q[1] - P[1]), l0 = len(D), d0 = v(D.x / l0, D.y / l0), n0 = perp(d0), d = sub(q, p), l1 = len(d), d1 = l1 > 0.5 ? v(d.x / l1, d.y / l1) : v(0, 1), n1 = perp(d1), ls = along ?? l1 / l0;
  const a = d1.x * ls * d0.x + n1.x * ws * n0.x, c = d1.x * ls * d0.y + n1.x * ws * n0.y, b = d1.y * ls * d0.x + n1.y * ws * n0.x, e = d1.y * ls * d0.y + n1.y * ws * n0.y;
  return [a, c, p.x - a * P[0] - c * P[1], b, e, p.y - b * P[0] - e * P[1]];
}
function bones(rig, M) {
  const { L, cx, sw } = M, ws = rig.u / sw, w = Math.max(rig.turn, 0.6), F = (q) => [2 * cx - q[0], q[1]], hx = 0.27 * sw, out = {};
  const N = [cx, L.S[1]], H = [cx, L.H], D = rig.down, S = rig.side, ls = rig.torso / (L.H - L.S[1]);
  out.b = bone(N, H, rig.neck, rig.hip, ws * w, ls);
  for (const [s, m, f] of [['l', rig.a, (q) => q], ['r', rig.b, F]]) {
    const P = f(L.S), E = f(L.E), W = f(L.W), K = f(L.K), A = f(L.A), hp = f([cx - hx, L.H]);
    out['u' + s] = bone(P, E, m.s, m.e, ws); out['w' + s] = bone(E, W, m.e, m.w, ws);
    out['t' + s] = bone(hp, K, m.h, m.k, ws); out['c' + s] = bone(K, A, m.k, m.a, ws);
    const down = unit(add(D, unit(sub(m.a, m.k)))); out['f' + s] = bone(A, [A[0], L.F], m.a, add(m.a, down, 10), ws, ws);
  }
  return out;
}
const SHEET = 2048; // 한 장면의 모든 옷 조각을 모아 그리는 큰 판
const gpu = (() => {
  const cv = document.createElement('canvas'); cv.width = SHEET; cv.height = SHEET;
  const gl = cv.getContext('webgl2', { antialias: true, premultipliedAlpha: true }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
  const p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, '#version 300 es\nin vec4 a;out vec2 t;void main(){t=a.zw;gl_Position=vec4(a.x/1024.-1.,1.-a.y/1024.,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, '#version 300 es\nprecision mediump float;in vec2 t;uniform sampler2D s;out vec4 o;void main(){o=texture(s,t);}'));
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); const l = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, SHEET, SHEET); gl.clearColor(0, 0, 0, 0);
  return { cv, gl };
})();
const pics = {};
function picture(id) {
  if (pics[id]) return pics[id];
  const p = (pics[id] = { ready: false, img: new Image() });
  p.img.onload = () => {
    if (gpu) { const { gl } = gpu; p.tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, p.tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, p.img); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    p.ready = true;
  };
  p.img.onerror = () => { setTimeout(() => { delete pics[id]; }, 4000); };
  p.img.src = `looks/${id}.webp?v=8`; return p;
}
export function preload(ids = OUTFITS.map((o) => o.id)) { ids.forEach(picture); }
export const loaded = (id) => picture(id).ready;

// 옷 조각 하나를 화면 좌표의 삼각형들로 바꿈
function shape(M, name, B, sway) {
  const names = name === 'body' ? ['ll', 'lr', 'body'] : [name], buf = [];
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const n of names) {
    const part = M.parts[n]; if (!part) continue;
    const pos = part.pts.map(({ x, y, w }) => {
      let X = 0, Y = 0; const b = w.b;
      for (let i = 0; i < b.length; i += 2) { const k = b[i + 1]; if (!k) continue; const m = B[b[i]]; X += k * (m[0] * x + m[1] * y + m[2]); Y += k * (m[3] * x + m[4] * y + m[5]); }
      X = clamp(X + sway.x * w.h * 0.8, -300, 1580); Y = clamp(Y + sway.y * w.h * 0.6, -300, 1020);
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y; return [X, Y];
    });
    for (const i of part.tri) buf.push(pos[i][0], pos[i][1], part.pts[i].u, part.pts[i].v);
  }
  return buf.length ? { buf, x: Math.floor(x0) - 1, y: Math.floor(y0) - 1, w: Math.ceil(x1 - x0) + 3, h: Math.ceil(y1 - y0) + 3 } : null;
}
// 모든 사람의 옷 조각을 판 하나에 나란히 놓고 한 번에 그림 (조각마다 따로 그리면 느림)
function press(pic, tiles) {
  const list = tiles.filter(Boolean).sort((a, b) => b.h - a.h); let k = 1;
  for (; k > 0.2; k *= 0.82) { // 다 들어갈 때까지 조금씩 줄임
    let x = 0, y = 0, row = 0, ok = true;
    for (const t of list) { const w = Math.ceil(t.w * k) + 2, h = Math.ceil(t.h * k) + 2; if (x + w > SHEET) { x = 0; y += row; row = 0; } if (w > SHEET || y + h > SHEET) { ok = false; break; } t.sx = x; t.sy = y; x += w; row = Math.max(row, h); }
    if (ok) break;
  }
  const n = list.reduce((a, t) => a + t.buf.length, 0), out = new Float32Array(n); let o = 0;
  for (const t of list) { t.k = k; for (let i = 0; i < t.buf.length; i += 4) { out[o++] = t.sx + (t.buf[i] - t.x) * k; out[o++] = t.sy + (t.buf[i + 1] - t.y) * k; out[o++] = t.buf[i + 2]; out[o++] = t.buf[i + 3]; } }
  const { gl } = gpu; gl.clear(gl.COLOR_BUFFER_BIT); gl.bindTexture(gl.TEXTURE_2D, pic.tex); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STREAM_DRAW); gl.drawArrays(gl.TRIANGLES, 0, n / 4);
}
function paste(ctx, pic, t) {
  if (!t) return;
  if (t.k) { ctx.drawImage(gpu.cv, t.sx, t.sy, t.w * t.k, t.h * t.k, t.x, t.y, t.w, t.h); return; }
  const { buf } = t, iw = pic.img.width, ih = pic.img.height; // WebGL2 가 없을 때: 삼각형을 하나씩 그림
  for (let i = 0; i < buf.length; i += 12) {
    const [x0, y0, u0, v0, x1, y1, u1, v1, x2, y2, u2, v2] = buf.slice(i, i + 12), U0 = u0 * iw, V0 = v0 * ih, U1 = u1 * iw - U0, V1 = v1 * ih - V0, U2 = u2 * iw - U0, V2 = v2 * ih - V0, det = U1 * V2 - U2 * V1; if (!det) continue;
    const a = ((x1 - x0) * V2 - (x2 - x0) * V1) / det, c = ((x2 - x0) * U1 - (x1 - x0) * U2) / det, b = ((y1 - y0) * V2 - (y2 - y0) * V1) / det, d = ((y2 - y0) * U1 - (y1 - y0) * U2) / det, gx = (x0 + x1 + x2) / 3, gy = (y0 + y1 + y2) / 3, g = (x, y) => [gx + (x - gx) * 1.06, gy + (y - gy) * 1.06];
    ctx.save(); ctx.beginPath(); ctx.moveTo(...g(x0, y0)); ctx.lineTo(...g(x1, y1)); ctx.lineTo(...g(x2, y2)); ctx.closePath(); ctx.clip(); ctx.transform(a, b, c, d, x0 - a * U0 - c * V0, y0 - b * U0 - d * V0); ctx.drawImage(pic.img, 0, 0); ctx.restore();
  }
}

// ---------- 그리기 도구 ----------
class Pen {
  constructor(ctx, rig, pal, sway) {
    Object.assign(this, { ctx, r: rig, c: pal, sway, u: rig.u, lw: Math.max(1.6, rig.u * 0.028) });
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  }
  // 몸통 좌표: x 는 -1(왼쪽)~1(오른쪽), y 는 0(목)~1(골반)
  at(x, y) {
    const { neck, down, side, torso, u, turn } = this.r;
    return add(add(neck, down, y * torso), side, -x * 0.5 * u * Math.max(turn, 0.55));
  }
  poly(pts, close = true) {
    const q = new Path2D();
    pts.forEach((t, i) => (i ? q.lineTo(t.x, t.y) : q.moveTo(t.x, t.y)));
    if (close) q.closePath();
    return q;
  }
  blob(pts) { // 부드러운 닫힌 곡선
    const q = new Path2D(), n = pts.length;
    const m0 = mix(pts[n - 1], pts[0], 0.5);
    q.moveTo(m0.x, m0.y);
    for (let i = 0; i < n; i++) { const m = mix(pts[i], pts[(i + 1) % n], 0.5); q.quadraticCurveTo(pts[i].x, pts[i].y, m.x, m.y); }
    q.closePath();
    return q;
  }
  ink(path, fill, k = 1) {
    const { ctx } = this;
    ctx.lineWidth = this.lw * 2 * k; ctx.strokeStyle = INK; ctx.stroke(path);
    ctx.fillStyle = fill; ctx.fill(path);
  }
  inside(path, fn) { const { ctx } = this; ctx.save(); ctx.clip(path); fn(ctx); ctx.restore(); }
  line(pts, color, w = 1, dash) {
    const { ctx } = this;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = this.lw * w; if (dash) ctx.setLineDash(dash.map((d) => d * this.lw));
    ctx.stroke(this.poly(pts, false)); ctx.restore();
  }
  dot(p, r, color, outline = false) {
    const q = new Path2D(); q.arc(p.x, p.y, r * this.u, 0, TAU);
    if (outline) this.ink(q, color, 0.7); else { this.ctx.fillStyle = color; this.ctx.fill(q); }
  }
  // 관절을 잇는 통. widths 는 각 점의 반지름(어깨너비 단위)
  tube(pts, widths) {
    const q = new Path2D(), u = this.u;
    pts.forEach((t, i) => { q.moveTo(t.x + widths[i] * u, t.y); q.arc(t.x, t.y, widths[i] * u, 0, TAU); });
    for (let i = 0; i < pts.length - 1; i++) {
      const n = perp(unit(sub(pts[i + 1], pts[i])));
      let quad = [add(pts[i], n, widths[i] * u), add(pts[i + 1], n, widths[i + 1] * u), add(pts[i + 1], n, -widths[i + 1] * u), add(pts[i], n, -widths[i] * u)];
      let area = 0;
      for (let j = 0; j < 4; j++) { const s = quad[j], e = quad[(j + 1) % 4]; area += s.x * e.y - e.x * s.y; }
      if (area < 0) quad = quad.reverse();
      quad.forEach((t, j) => (j ? q.lineTo(t.x, t.y) : q.moveTo(t.x, t.y)));
      q.closePath();
    }
    return q;
  }
  star(p, r, color, outline = true, points = 5, rot = 0, inner = 0.46) {
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const a = rot - Math.PI / 2 + (i * Math.PI) / points, k = (i % 2 ? inner : 1) * r * this.u;
      pts.push(v(p.x + Math.cos(a) * k, p.y + Math.sin(a) * k));
    }
    const q = this.poly(pts);
    if (outline) this.ink(q, color, 0.7); else { this.ctx.fillStyle = color; this.ctx.fill(q); }
  }
  flower(p, r, petal, heart, n = 5, rot = 0) {
    const q = new Path2D(), R = r * this.u;
    for (let i = 0; i < n; i++) { const a = rot + (i * TAU) / n, x = p.x + Math.cos(a) * R * 0.55, y = p.y + Math.sin(a) * R * 0.55; q.moveTo(x + R * 0.5, y); q.arc(x, y, R * 0.5, 0, TAU); }
    this.ink(q, petal, 0.7); this.dot(p, r * 0.34, heart);
  }
  heart(p, r, color) {
    const R = r * this.u, q = new Path2D();
    q.moveTo(p.x, p.y + R * 0.9);
    q.bezierCurveTo(p.x - R * 1.5, p.y - R * 0.1, p.x - R * 0.75, p.y - R * 1.15, p.x, p.y - R * 0.35);
    q.bezierCurveTo(p.x + R * 0.75, p.y - R * 1.15, p.x + R * 1.5, p.y - R * 0.1, p.x, p.y + R * 0.9);
    this.ink(q, color, 0.7);
  }

  // 머리 위 소품 좌표: x -1~1, y -1(정수리)~1(턱)
  hd(x, y) {
    const { head, tilt } = this.r, R = this.headR, c = Math.cos(tilt), s = Math.sin(tilt);
    const px = x * R, py = y * R;
    return v(head.x + px * c - py * s, head.y + px * s + py * c);
  }
}

// ---------- 캐릭터 얼굴 ----------
const FACES = [
  { skin: '#ffdcc2', hair: '#4a2b22', style: 'bob' },
  { skin: '#f2c49b', hair: '#24202e', style: 'pony' },
  { skin: '#ffe6d3', hair: '#8c4a2a', style: 'twin' },
  { skin: '#d9a273', hair: '#2f2430', style: 'short' },
  { skin: '#ffdcc2', hair: '#5a3d7a', style: 'pony' },
  { skin: '#f2c49b', hair: '#6b3a1f', style: 'bob' },
];
function drawHeadBack(d, look) {
  const { hair, style } = look, R = d.headR / d.u;
  if (style === 'bob') d.ink(d.blob([d.hd(-1.2, -0.6), d.hd(-1.35, 0.95), d.hd(0, 1.15), d.hd(1.35, 0.95), d.hd(1.2, -0.6), d.hd(0, -1.3)]), hair);
  if (style === 'pony') d.ink(d.tube([d.hd(0.2, -0.9), add(d.hd(1.25, -0.5), d.sway, 0.5), add(d.hd(1.45, 0.7), d.sway, 1.2)], [R * 0.3, R * 0.36, R * 0.14]), hair);
  if (style === 'twin') for (const k of [-1, 1]) d.ink(d.tube([d.hd(k * 0.95, 0.1), add(d.hd(k * 1.3, 0.75), d.sway, 0.4), add(d.hd(k * 1.25, 1.5), d.sway, 1.0)], [R * 0.24, R * 0.3, R * 0.12]), hair);
}
function drawHead(d, look, t) {
  const { ctx, r } = d, { skin, hair } = look, R = d.headR;
  d.ink(d.blob([d.hd(-1.1, -1.05), d.hd(-1.15, 0.5), d.hd(-0.5, 1.12), d.hd(0.5, 1.12), d.hd(1.15, 0.5), d.hd(1.1, -1.05)]), r.front ? skin : hair);
  if (!r.front) return;
  const lx = r.look * 0.22;
  ctx.fillStyle = 'rgba(255,110,130,.35)';
  for (const k of [-1, 1]) { const p = d.hd(k * 0.6 + lx, 0.42); ctx.beginPath(); ctx.ellipse(p.x, p.y, R * 0.19, R * 0.12, 0, 0, TAU); ctx.fill(); }
  const blink = (t % 3.4) < 0.13;
  for (const k of [-1, 1]) {
    const p = d.hd(k * 0.4 + lx, 0.12);
    if (blink) d.line([d.hd(k * 0.4 + lx - 0.13, 0.14), d.hd(k * 0.4 + lx + 0.13, 0.14)], INK, 1.3);
    else { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(p.x, p.y, R * 0.115, R * 0.17, r.tilt, 0, TAU); ctx.fill(); const g = d.hd(k * 0.4 + lx + 0.04, 0.05); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(g.x, g.y, R * 0.045, 0, TAU); ctx.fill(); }
  }
  const m0 = d.hd(-0.17 + lx, 0.48), m1 = d.hd(lx, 0.72), m2 = d.hd(0.17 + lx, 0.48);
  ctx.beginPath(); ctx.moveTo(m0.x, m0.y); ctx.quadraticCurveTo(m1.x, m1.y, m2.x, m2.y); ctx.closePath(); ctx.fillStyle = '#c4364f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = d.lw * 0.8; ctx.stroke();
  d.ink(d.blob([d.hd(-1.16, 0.05), d.hd(-1.2, -1.0), d.hd(0, -1.42), d.hd(1.2, -1.0), d.hd(1.16, 0.05), d.hd(0.72, -0.42), d.hd(0.1 + lx, -0.3), d.hd(-0.55 + lx, -0.45)]), hair, 0.9);
}

// ---------- 무대에 선 모두 그리기 ----------
// people: [{ rig, slot, sway }] 뒤에 선 사람부터
export function drawDancers(ctx, people, outfit, { t = 0, pop = 0, before } = {}) {
  const M = mesh(outfit.id), pic = picture(outfit.id), tiles = pic.ready ? people.map(({ rig, sway }) => { const B = bones(rig, M); return ['body', 'sl', 'sr'].map((n) => shape(M, n, B, sway)); }) : people.map(() => []);
  if (gpu && pic.tex) press(pic, tiles.flat());
  people.forEach((q, i) => { before?.(q.rig); const [body, sl, sr] = tiles[i]; drawDancer(ctx, q.rig, outfit, q.slot, { sway: q.sway, t, pop, M, wear: { body: () => paste(ctx, pic, body), sl: () => paste(ctx, pic, sl), sr: () => paste(ctx, pic, sr) } }); });
}
function drawDancer(ctx, rig, outfit, slot, { sway, t, pop, M, wear }) {
  const look = FACES[slot % FACES.length], [arm, leg, top] = outfit.under, d = new Pen(ctx, rig, outfit.pal, sway), u = rig.u;
  d.headR = u * 0.36;
  ctx.save();
  if (pop > 0) { // 갈아입을 때 통통 튀는 효과
    const c = mix(rig.neck, rig.hip, 0.6), k = 1 + Math.sin(pop * Math.PI) * 0.12;
    ctx.translate(c.x, c.y); ctx.scale(k, 2 - k); ctx.translate(-c.x, -c.y);
  }
  rig = d.r = { ...rig, head: add(rig.neck, unit(sub(rig.head, rig.neck)), Math.max(dist(rig.head, rig.neck), u * 0.62)) };
  const wide = outfit.id === 'sticky' ? 0.86 : 0.6, behind = M.L.behind, chest = mix(rig.neck, rig.hip, 0.5);
  const crossing = (m) => dist(m.hand, chest) < u * 0.72 || dist(m.w, chest) < u * 0.6;
  const under = (m) => { d.ink(d.tube([m.s, m.e, m.w], [0.115, 0.095, 0.08]), arm, 0.8); d.dot(m.hand, 0.095, look.skin, true); };
  const sleeve = (m, name) => { // 몸 앞으로 온 팔은 아래팔부터 옷 위에 다시 그림
    if (crossing(m)) { d.ink(d.tube([mix(m.s, m.e, 0.72), m.e, m.w], [0.1, 0.095, 0.08]), arm, 0.8); ctx.fillStyle = arm; ctx.fill(d.tube([mix(m.s, m.e, 0.5), m.e], [0.107, 0.095])); d.dot(m.hand, 0.095, look.skin, true); }
    wear[name]();
  };
  const pair = [[rig.a, 'sl'], [rig.b, 'sr']];
  drawHeadBack(d, look);
  d.ink(d.tube([rig.neck, d.hd(0, 0.6)], [0.11, 0.11]), look.skin, 0.9);
  for (const m of [rig.a, rig.b]) d.ink(d.tube([m.h, m.k, mix(m.k, m.a, 0.86)], [0.17, 0.11, 0.06]), leg, 0.8); // 레깅스
  for (const [m, n] of pair) { under(m); if (behind && !crossing(m)) wear[n](); }
  d.ink(d.blob([d.at(-0.66, 0.0), d.at(-0.3, -0.06), d.at(0.3, -0.06), d.at(0.66, 0.0), d.at(0.76, 0.24), d.at(wide, 0.55), d.at(wide, 1.1), d.at(-wide, 1.1), d.at(-wide, 0.55), d.at(-0.76, 0.24)]), top, 0.6); // 긴소매 속옷
  wear.body();
  for (const [m, n] of pair) if (!behind || crossing(m)) sleeve(m, n);
  drawHead(d, look, t + slot * 0.9);
  ctx.restore();
}

// ---------- 기본 포즈와 시범 춤 ----------
// 카메라가 꺼져 있을 때 무대에서 추는 춤. 음악과 맞추지 않고 일정한 빠르기로 움직입니다.
export function posePoints(cx, footY, h, o = {}) {
  const u = h * 0.235, s = { sway: 0, bend: 0, aL: [0.25, 0.1], aR: [0.25, 0.1], legL: 0.06, legR: 0.06, kneeL: 0, kneeR: 0, tilt: 0, lean: 0, ...o };
  const p = Array.from({ length: 33 }, () => ({ x: cx, y: 0, v: 1 }));
  const set = (i, q) => { p[i] = { x: q.x, y: q.y, v: 1 }; };
  const thigh = u * 1.12, shin = u * 1.08;
  const hip = v(cx + s.sway * u, footY - (thigh + shin) * (1 - s.bend * 0.16) - u * 0.12);
  const neck = v(hip.x + Math.sin(s.lean) * u * 1.4 - s.sway * u * 0.35, hip.y - Math.cos(s.lean) * u * 1.42);
  const dir = (a) => v(Math.sin(a), Math.cos(a));
  for (const [k, S, E, W, I, H, K, A, F, arm, leg, knee] of [
    [-1, 11, 13, 15, 19, 23, 25, 27, 31, s.aL, s.legL, s.kneeL], [1, 12, 14, 16, 20, 24, 26, 28, 32, s.aR, s.legR, s.kneeR]]) {
    const sh = add(neck, v(k * 0.5 * u, u * 0.02)), up = dir(k * arm[0]), lo = dir(k * (arm[0] + arm[1]));
    const el = add(sh, up, u * 0.72), wr = add(el, lo, u * 0.64);
    const hp = add(hip, v(k * 0.25 * u, 0)), kn = add(hp, dir(k * (leg + s.bend * 0.32 + knee)), thigh), an = add(kn, dir(k * (leg - s.bend * 0.3 - knee * 1.5)), shin);
    set(S, sh); set(E, el); set(W, wr); set(I, add(wr, lo, u * 0.2)); set(H, hp); set(K, kn); set(A, an); set(F, add(an, v(k * u * 0.16, u * 0.12)));
  }
  const hc = add(neck, v(s.tilt * u * 0.3 + Math.sin(s.lean) * u * 0.5, -u * 0.6));
  set(0, add(hc, v(s.tilt * u * 0.12, u * 0.06))); set(7, add(hc, v(-0.24 * u, -s.tilt * 0.08 * u))); set(8, add(hc, v(0.24 * u, s.tilt * 0.08 * u)));
  return p;
}
export function demoPose(t, i, cx, footY, h) {
  const b = t * 3.3 + i * 0.0, S = Math.sin, move = Math.floor((t + 0.0) / 4.8) % 4, bounce = (1 - Math.cos(b * 2)) / 2;
  const base = { bend: 0.25 + bounce * 0.5, tilt: S(b) * 0.5 };
  if (move === 0) return posePoints(cx, footY, h, { ...base, sway: S(b) * 0.24, lean: S(b) * 0.07, aL: [1.15 + S(b) * 0.55, 1.0], aR: [1.15 - S(b) * 0.55, 1.0] });
  if (move === 1) return posePoints(cx, footY, h, { ...base, sway: S(b) * 0.12, aL: [2.3 + S(b * 2) * 0.28, 0.35], aR: [2.3 + S(b * 2) * 0.28, 0.35], legL: 0.16, legR: 0.16 });
  if (move === 2) return posePoints(cx, footY, h, { ...base, sway: S(b) * 0.3, aL: S(b) > 0 ? [2.5, 0.1] : [0.5, 1.3], aR: S(b) > 0 ? [0.5, 1.3] : [2.5, 0.1], legL: 0.1, legR: 0.1 });
  return posePoints(cx, footY, h, { ...base, sway: S(b) * 0.1, lean: S(b) * 0.05, aL: [0.75, -1.5 + S(b * 2) * 0.35], aR: [0.75, -1.5 + S(b * 2) * 0.35], legL: 0.12 + Math.max(0, S(b)) * 0.2, legR: 0.12 + Math.max(0, -S(b)) * 0.2, kneeL: Math.max(0, S(b)) * 0.25, kneeR: Math.max(0, -S(b)) * 0.25 });
}

// ---------- 반짝이 ----------
export function drawSpark(ctx, kind, x, y, r, rot, pal, alpha) {
  const rig = { u: r, turn: 1, down: v(0, 1), side: v(-1, 0), neck: v(x, y), torso: r };
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rot); ctx.translate(-x, -y);
  const d = new Pen(ctx, rig, pal, v(0, 0)), p = v(x, y);
  d.lw = Math.max(1, r * 0.09);
  if (kind === 'star') d.star(p, 1, pal.b);
  else if (kind === 'bolt') d.ink(d.poly([[0.2, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.25, 1], [0.6, -0.2], [0.05, -0.2]].map(([a, b]) => v(x + a * r, y + b * r))), pal.s);
  else if (kind === 'petal') d.ink(d.blob([v(x, y - r), v(x + r * 0.9, y), v(x, y + r * 0.8), v(x - r * 0.5, y)]), pal.b);
  else if (kind === 'flower') d.flower(p, 1, pal.b, pal.s);
  else if (kind === 'leaf') d.flower(p, 0.9, pal.a, pal.l, 4);
  else if (kind === 'coin') { d.dot(p, 0.8, pal.b, true); d.star(p, 0.45, '#fff8de', false); }
  else if (kind === 'planet') { d.dot(p, 0.65, pal.s, true); ctx.beginPath(); ctx.ellipse(x, y, r * 1.15, r * 0.32, -0.4, 0, TAU); ctx.strokeStyle = pal.b; ctx.lineWidth = d.lw * 1.8; ctx.stroke(); }
  else d.heart(p, 0.85, pal.b === '#ffffff' ? pal.s : pal.b);
  ctx.restore();
}

// ---------- 무대 배경 ----------
export function paintStage(ctx, W, H, outfit) {
  const [dark, midc, light] = outfit.stage, floor = H * 0.74;
  ctx.fillStyle = midc; ctx.fillRect(0, 0, W, H);
  // 부채꼴 무대 세트
  const cx = W / 2, cy = floor;
  for (let i = 0; i < 16; i++) {
    const a0 = Math.PI + (i * Math.PI) / 16, a1 = a0 + Math.PI / 16;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, W, a0, a1); ctx.closePath();
    ctx.globalAlpha = i % 2 ? 0.16 : 0.0; ctx.fillStyle = light; ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.arc(cx, cy, H * 0.52, Math.PI, 0); ctx.closePath(); ctx.fillStyle = light; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, H * 0.46, Math.PI, 0); ctx.closePath(); ctx.fillStyle = dark; ctx.fill();
  for (let i = 0; i <= 12; i++) { const a = Math.PI + (i * Math.PI) / 12; ctx.beginPath(); ctx.arc(cx + Math.cos(a) * H * 0.49, cy + Math.sin(a) * H * 0.49, 7, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
  ctx.fillStyle = dark; ctx.fillRect(0, floor, W, H - floor);
  ctx.save(); ctx.beginPath(); ctx.rect(0, floor, W, H - floor); ctx.clip();
  ctx.strokeStyle = light; ctx.globalAlpha = 0.16; ctx.lineWidth = 3;
  for (let i = -14; i <= 14; i++) { ctx.beginPath(); ctx.moveTo(cx + i * 46, floor); ctx.lineTo(cx + i * 190, H); ctx.stroke(); }
  ctx.globalAlpha = 0.22; ctx.fillStyle = light; ctx.beginPath(); ctx.ellipse(cx, floor + (H - floor) * 0.52, W * 0.36, (H - floor) * 0.36, 0, 0, TAU); ctx.fill();
  ctx.restore();
  // 커튼
  for (const k of [0, 1]) {
    ctx.save(); if (k) { ctx.translate(W, 0); ctx.scale(-1, 1); }
    for (let i = 3; i >= 0; i--) { ctx.beginPath(); ctx.moveTo(i * 34 + 24, 0); ctx.quadraticCurveTo(i * 30 + 40, H * 0.45, i * 20 + 8, H * 0.86); ctx.lineTo(-20, H * 0.86); ctx.lineTo(-20, 0); ctx.closePath(); ctx.fillStyle = i % 2 ? dark : midc; ctx.fill(); }
    ctx.restore();
  }
}
