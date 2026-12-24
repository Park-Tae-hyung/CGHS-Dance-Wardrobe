// 몸의 관절 위치(33개 점)를 받아 만화풍 옷을 그립니다.
// 옷은 모두 이 프로젝트를 위해 새로 디자인했으며, 실제 무대 의상을 옮긴 것이 아닙니다.
// 모든 옷은 긴소매이고, 치마 아래에는 항상 레깅스를 그립니다.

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
  // 끝이 잘린 통(바짓단, 소맷부리용)
  cuff(from, to, t0, t1, w0, w1) {
    const n = perp(unit(sub(to, from))), a = mix(from, to, t0), b = mix(from, to, t1), u = this.u;
    return this.poly([add(a, n, w0 * u), add(b, n, w1 * u), add(b, n, -w1 * u), add(a, n, -w0 * u)]);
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
  rose(p, r, c1, c2) {
    this.dot(p, r, c1, true);
    const { ctx } = this;
    ctx.strokeStyle = c2; ctx.lineWidth = this.lw * 0.9; ctx.beginPath();
    for (let a = 0; a < TAU * 2.1; a += 0.3) { const k = r * this.u * 0.8 * (1 - a / (TAU * 2.3)); ctx.lineTo(p.x + Math.cos(a) * k, p.y + Math.sin(a) * k); }
    ctx.stroke();
  }
  heart(p, r, color) {
    const R = r * this.u, q = new Path2D();
    q.moveTo(p.x, p.y + R * 0.9);
    q.bezierCurveTo(p.x - R * 1.5, p.y - R * 0.1, p.x - R * 0.75, p.y - R * 1.15, p.x, p.y - R * 0.35);
    q.bezierCurveTo(p.x + R * 0.75, p.y - R * 1.15, p.x + R * 1.5, p.y - R * 0.1, p.x, p.y + R * 0.9);
    this.ink(q, color, 0.7);
  }

  // ----- 옷 조각 -----
  arm(m, w, fill, deco) {
    const q = this.tube([m.s, m.e, m.w], w);
    this.ink(q, fill);
    if (deco) this.inside(q, deco);
  }
  arms(w, fill, deco) { for (const m of [this.r.a, this.r.b]) this.arm(m, w, fill, deco && ((c) => deco(m, c))); }
  legs(w, fill, deco) {
    for (const m of [this.r.a, this.r.b]) {
      const q = this.tube([m.h, m.k, m.a], w);
      this.ink(q, fill);
      if (deco) this.inside(q, (c) => deco(m, c));
    }
  }
  shoes(fill, sole, big = 1, boot = 0) {
    for (const m of [this.r.a, this.r.b]) {
      if (boot) this.ink(this.cuff(m.k, m.a, 1 - boot, 1.04, 0.17 * big, 0.14 * big), fill);
      const s = this.tube([add(m.a, this.r.down, this.u * 0.05), m.f], [0.15 * big, 0.13 * big]);
      this.ink(s, sole);
      const top = this.tube([m.a, mix(m.a, m.f, 0.85)], [0.135 * big, 0.105 * big]);
      this.ctx.fillStyle = fill; this.ctx.fill(top);
    }
  }
  // 웃옷 몸판. hem: 밑단 위치, flare: 밑단 너비
  body({ hem = 1.08, flare = 0.86, waist = 0.8, neckW = 0.3, shoulder = 1.12 } = {}) {
    const { a, b, u } = { a: this.r.a, b: this.r.b, u: this.u };
    const up = this.r.down;
    const sa = add(add(a.s, this.r.side, (shoulder - 1) * 0.5 * u), up, -0.06 * u);
    const sb = add(add(b.s, this.r.side, -(shoulder - 1) * 0.5 * u), up, -0.06 * u);
    const q = new Path2D(), g = (p) => [p.x, p.y];
    q.moveTo(...g(this.at(-neckW, -0.1)));
    q.lineTo(...g(sa));
    q.quadraticCurveTo(...g(add(sa, up, 0.2 * u)), ...g(this.at(-waist, 0.55)));
    q.quadraticCurveTo(...g(this.at(-waist, 0.8)), ...g(this.at(-flare, hem)));
    q.quadraticCurveTo(...g(this.at(0, hem + 0.05)), ...g(this.at(flare, hem)));
    q.quadraticCurveTo(...g(this.at(waist, 0.8)), ...g(this.at(waist, 0.55)));
    q.quadraticCurveTo(...g(add(sb, up, 0.2 * u)), ...g(sb));
    q.lineTo(...g(this.at(neckW, -0.1)));
    q.quadraticCurveTo(...g(this.at(0, 0.02)), ...g(this.at(-neckW, -0.1)));
    q.closePath();
    return q;
  }
  // 치마. 허벅지를 따라가고, 춤추면 흔들립니다. 반환: {path, hem 점들}
  skirt({ top = 0.82, length = 0.7, flare = 0.42, waist = 0.62, wave = 0 } = {}) {
    const { a, b, side } = this.r, u = this.u;
    const wA = this.at(-waist, top), wB = this.at(waist, top);
    const sw = this.sway;
    const hA = add(add(mix(a.h, a.k, length), side, flare * u), sw, 1);
    const hB = add(add(mix(b.h, b.k, length), side, -flare * u), sw, 1);
    const n = 9, hem = [];
    const mid = add(mix(hA, hB, 0.5), this.r.down, u * 0.14);
    for (let i = 0; i <= n; i++) {
      const t = i / n, q = mix(mix(hA, mid, t), mix(mid, hB, t), t);
      hem.push(add(q, this.r.down, wave * u * (i % 2 ? 1 : -0.2)));
    }
    const q = new Path2D();
    q.moveTo(wA.x, wA.y); q.lineTo(hem[0].x, hem[0].y);
    for (let i = 1; i <= n; i++) {
      if (wave) { const c = add(mix(hem[i - 1], hem[i], 0.5), this.r.down, u * wave * 1.2); q.quadraticCurveTo(c.x, c.y, hem[i].x, hem[i].y); } else q.lineTo(hem[i].x, hem[i].y);
    }
    q.lineTo(wB.x, wB.y); q.closePath();
    return { path: q, hem, wA, wB };
  }
  pleats(s, color, from = 0, w = 1) { const n = s.hem.length - 1; for (let i = 1; i < n; i++) this.line([mix(mix(s.wA, s.wB, i / n), s.hem[i], from), s.hem[i]], color, w); }
  hemBand(s, t0, t1, color) {
    const n = s.hem.length - 1, up = [], dn = [];
    s.hem.forEach((h, i) => { const w = mix(s.wA, s.wB, i / n); up.push(mix(w, h, t0)); dn.unshift(mix(w, h, t1)); });
    this.ctx.fillStyle = color; this.ctx.fill(this.poly([...up, ...dn]));
  }
  // 머리 위 소품 좌표: x -1~1, y -1(정수리)~1(턱)
  hd(x, y) {
    const { head, tilt } = this.r, R = this.headR, c = Math.cos(tilt), s = Math.sin(tilt);
    const px = x * R, py = y * R;
    return v(head.x + px * c - py * s, head.y + px * s + py * c);
  }
  ribbon(p, size, color, ang = 0) {
    const { u } = this, d = v(Math.cos(ang), Math.sin(ang)), n = perp(d), S = size * u;
    for (const k of [1, -1]) this.ink(this.blob([p, add(add(p, d, k * S), n, -S * 0.7), add(add(p, d, k * S * 1.15), n, S * 0.6)]), color, 0.7);
    this.dot(p, size * 0.3, color, true);
  }
}

// ---------- 옷 8벌 ----------
export const OUTFITS = [
  {
    id: 'star', name: '별자리 재킷', mood: '반짝이고 당당하게', spark: 'star', stage: ['#1f2a6b', '#6a7be0', '#ffd66b'],
    palettes: [
      { a: '#2c3f9e', b: '#ffd66b', s: '#f4f0ff', l: '#1f2a6b', k: '#ffffff' },
      { a: '#f6f1ff', b: '#e8a93a', s: '#2c3f9e', l: '#3a2a6b', k: '#2c3f9e' },
      { a: '#7b2d6d', b: '#ffd66b', s: '#fbe3f1', l: '#43204a', k: '#ffffff' },
      { a: '#1d6b72', b: '#ffe08a', s: '#e2fbf5', l: '#15414a', k: '#ffffff' },
    ],
    draw(d) {
      const { c, r } = d;
      d.legs([0.17, 0.13, 0.11], c.l);
      d.shoes(c.k, c.b, 1.05, 0.35);
      const s = d.skirt({ length: 0.62, flare: 0.36, waist: 0.66 });
      d.ink(s.path, c.s);
      d.inside(s.path, () => { d.hemBand(s, 0.84, 0.92, c.b); d.pleats(s, 'rgba(36,22,74,.28)', 0.15); });
      const q = d.body({ hem: 0.98, flare: 0.74, waist: 0.74 });
      d.ink(q, c.a);
      d.inside(q, () => {
        if (r.front) {
          const pts = [[-0.62, 0.2], [-0.3, 0.36], [-0.48, 0.58], [-0.18, 0.76]].map(([x, y]) => d.at(x, y));
          d.line(pts, c.b, 0.6); pts.forEach((p, i) => d.star(p, i % 2 ? 0.045 : 0.07, c.b, false, 4, 0, 0.3));
          d.line([d.at(0.08, 0), d.at(0.08, 1.1)], INK, 0.8);
          [0.24, 0.44, 0.64, 0.84].forEach((y) => { d.dot(d.at(0.2, y), 0.032, c.b, true); d.dot(d.at(0.46, y), 0.032, c.b, true); });
        } else {
          const pts = [[-0.4, 0.2], [0.05, 0.28], [0.36, 0.5], [0.05, 0.62], [-0.3, 0.8]].map(([x, y]) => d.at(x, y));
          d.line(pts, c.b, 0.7); pts.forEach((p) => d.star(p, 0.08, c.b, false, 4, 0, 0.3));
        }
        d.line([d.at(-0.9, 0.93), d.at(0, 0.98), d.at(0.9, 0.93)], c.b, 1.6);
      });
      d.arms([0.17, 0.13, 0.12], c.a, (m) => { d.ctx.fillStyle = c.b; d.ctx.fill(d.cuff(m.e, m.w, 0.72, 0.82, 0.2, 0.2)); });
      for (const m of [r.a, r.b]) d.star(add(m.s, r.down, -0.02 * d.u), 0.16, c.b, true, 5, m.sgn * 0.2);
      d.ink(d.poly([d.at(-0.36, -0.13), d.at(0.36, -0.13), d.at(0.3, 0.06), d.at(-0.3, 0.06)]), c.b, 0.8);
    },
    hat(d) { d.star(d.hd(0.72, -0.72), 0.13, d.c.b, true, 5, 0.3); d.star(d.hd(0.98, -0.3), 0.07, d.c.b, true, 5, -0.2); },
  },
  {
    id: 'bolt', name: '번개 바람막이', mood: '자유롭고 힘차게', spark: 'bolt', stage: ['#0d6b5f', '#22c9a5', '#ffe94a'],
    palettes: [
      { a: '#ff6a3d', b: '#2447d8', s: '#ffe94a', l: '#3a4152', k: '#ffffff' },
      { a: '#22c9a5', b: '#5a2ad6', s: '#ffe94a', l: '#e8ecf5', k: '#ff6a3d' },
      { a: '#ffe94a', b: '#ff4f8b', s: '#ffffff', l: '#2b3a67', k: '#22c9a5' },
      { a: '#53b6ff', b: '#ff6a3d', s: '#ffffff', l: '#4a3a2e', k: '#ffe94a' },
    ],
    draw(d) {
      const { c, r } = d;
      d.legs([0.24, 0.23, 0.2], c.l, (m) => d.line([add(m.h, r.side, m.sgn * 0.13 * d.u), add(m.k, r.side, m.sgn * 0.13 * d.u), add(m.a, r.side, m.sgn * 0.12 * d.u)], c.s, 1.3));
      for (const m of [r.a, r.b]) { d.ink(d.cuff(m.h, m.k, 0.62, 0.98, 0.17, 0.17), c.l, 0.6); d.line([add(mix(m.h, m.k, 0.7), r.side, -0.15 * d.u), add(mix(m.h, m.k, 0.7), r.side, 0.15 * d.u)], INK, 0.7); }
      d.shoes(c.k, c.b, 1.3);
      const q = d.body({ hem: 1.16, flare: 0.96, waist: 0.98, shoulder: 1.2 });
      d.ink(q, c.a);
      d.inside(q, (g) => {
        g.fillStyle = c.b; g.fill(d.poly([d.at(-1.5, -0.3), d.at(1.5, -0.3), d.at(1.5, 0.22), d.at(-1.5, 0.62)]));
        g.fillStyle = c.s; g.fill(d.poly([d.at(-1.5, 0.56), d.at(1.5, 0.16), d.at(1.5, 0.26), d.at(-1.5, 0.68)]));
        if (r.front) d.line([d.at(0, -0.1), d.at(0, 1.3)], INK, 0.9);
        const bolt = d.poly([[0.28, 0.42], [0.62, 0.42], [0.46, 0.62], [0.66, 0.62], [0.22, 0.98], [0.36, 0.7], [0.18, 0.7]].map(([x, y]) => d.at(x, y)));
        d.ink(bolt, c.s, 0.6);
        d.line([d.at(-1.2, 1.06), d.at(0, 1.11), d.at(1.2, 1.06)], INK, 0.7);
      });
      d.arms([0.21, 0.19, 0.14], c.a, (m, g) => { g.fillStyle = c.b; g.fill(d.cuff(m.e, m.w, 0.1, 0.55, 0.3, 0.3)); d.line([m.s, m.e, m.w], c.s, 1.6); });
      d.ink(d.blob([d.at(-0.46, -0.16), d.at(0.46, -0.16), d.at(0.42, 0.1), d.at(-0.42, 0.1)]), c.b, 0.8);
    },
    hat(d) {
      const { c } = d;
      d.ink(d.blob([d.hd(-1.35, -0.28), d.hd(-0.9, -0.66), d.hd(0.9, -0.66), d.hd(1.35, -0.28), d.hd(0, -0.2)]), c.b);
      d.ink(d.blob([d.hd(-0.95, -0.5), d.hd(-0.9, -1.4), d.hd(0.9, -1.4), d.hd(0.95, -0.5)]), c.a);
      d.line([d.hd(-0.82, -0.66), d.hd(0.82, -0.66)], c.s, 2);
    },
  },
  {
    id: 'rose', name: '밤장미 라이더', mood: '강렬하고 멋지게', spark: 'petal', stage: ['#2a1030', '#a3275f', '#ff8fbd'],
    palettes: [
      { a: '#2a2333', b: '#ff5c9e', s: '#ffd3e4', l: '#352c40', k: '#1c1723' },
      { a: '#ff7fb2', b: '#2a2333', s: '#ffffff', l: '#2a2333', k: '#2a2333' },
      { a: '#3b2b5c', b: '#ff5c9e', s: '#ffe0ec', l: '#2a2040', k: '#1c1723' },
      { a: '#f7e9f0', b: '#d62f72', s: '#2a2333', l: '#3a2b3b', k: '#2a2333' },
    ],
    draw(d) {
      const { c, r } = d;
      d.legs([0.22, 0.2, 0.21], c.l, (m) => d.line([add(m.h, r.side, m.sgn * 0.12 * d.u), add(m.k, r.side, m.sgn * 0.11 * d.u), add(m.a, r.side, m.sgn * 0.12 * d.u)], c.b, 2.4));
      d.shoes(c.k, c.b, 1.15);
      const q = d.body({ hem: 1.06, flare: 0.8, waist: 0.8, shoulder: 1.22 });
      d.ink(q, c.a);
      d.inside(q, (g) => {
        if (r.front) {
          g.fillStyle = c.s; g.fill(d.poly([d.at(-0.3, -0.2), d.at(0.3, -0.2), d.at(0.02, 0.42)]));
          d.line([d.at(0.02, 0.42), d.at(-0.3, 1.2)], c.b, 1.6);
          d.line([d.at(0.28, 0.66), d.at(0.62, 0.6)], c.b, 1.2);
        } else d.rose(d.at(0, 0.45), 0.24, c.b, INK);
        d.line([d.at(-0.95, 0.94), d.at(0, 0.99), d.at(0.95, 0.94)], c.b, 1.8);
      });
      if (r.front) {
        d.ink(d.poly([d.at(-0.34, -0.12), d.at(-0.62, 0.14), d.at(-0.36, 0.18), d.at(0.0, 0.46)]), c.a, 0.7);
        d.ink(d.poly([d.at(0.34, -0.12), d.at(0.64, 0.14), d.at(0.38, 0.2), d.at(0.04, 0.46)]), c.a, 0.7);
      }
      d.arms([0.19, 0.15, 0.13], c.a, (m) => { d.line([mix(m.e, m.w, 0.5), mix(m.e, m.w, 1.1)], c.b, 1.4); d.line([mix(m.s, m.e, 0.3), mix(m.s, m.e, 0.5)], c.b, 1); });
      const sh = r.a.s;
      d.rose(add(sh, r.side, 0.02 * d.u), 0.13, c.b, INK);
      d.rose(add(add(sh, r.side, -0.17 * d.u), r.down, 0.08 * d.u), 0.09, c.s, c.b);
      // 허리 리본: 춤추면 길게 날립니다
      const w = d.at(0.72, 0.96), t1 = add(add(w, r.down, 0.42 * d.u), d.sway, 1.1), t2 = add(add(w, r.down, 0.85 * d.u), d.sway, 2.1);
      d.ink(d.tube([w, t1, t2], [0.045, 0.05, 0.07]), c.b, 0.8);
    },
    hat(d) { d.rose(d.hd(0.84, -0.56), 0.11, d.c.b, INK); d.rose(d.hd(0.98, -0.16), 0.07, d.c.s, d.c.b); },
  },
  {
    id: 'scent', name: '향기 꽃잎 드레스', mood: '맑고 산뜻하게', spark: 'flower', stage: ['#8f7fd6', '#d9c8ff', '#fff3b8'],
    palettes: [
      { a: '#e9ddff', b: '#b79cf2', s: '#fff3b8', l: '#f7f3ff', k: '#b79cf2' },
      { a: '#d5f5e6', b: '#7fcfae', s: '#ffd9e8', l: '#f3fffa', k: '#7fcfae' },
      { a: '#ffe1ea', b: '#ff9dbb', s: '#fff3b8', l: '#fff6f9', k: '#ff9dbb' },
      { a: '#d8ecff', b: '#86b8f0', s: '#fff3b8', l: '#f2f9ff', k: '#86b8f0' },
    ],
    draw(d) {
      const { c, r } = d;
      d.legs([0.16, 0.12, 0.1], c.l);
      d.shoes(c.k, c.s, 0.95);
      const s3 = d.skirt({ length: 0.92, flare: 0.62, waist: 0.6, wave: 0.07 }); d.ink(s3.path, c.b);
      const s2 = d.skirt({ length: 0.62, flare: 0.5, waist: 0.6, wave: 0.07 }); d.ink(s2.path, c.a);
      const s1 = d.skirt({ length: 0.32, flare: 0.36, waist: 0.6, wave: 0.06 }); d.ink(s1.path, c.s);
      const q = d.body({ hem: 0.9, flare: 0.6, waist: 0.68, shoulder: 1.05 });
      d.ink(q, c.a);
      d.inside(q, () => { for (let y = 0.3; y < 0.9; y += 0.17) for (let x = -0.6; x <= 0.61; x += 0.3) d.dot(d.at(x + ((y * 10) % 3 > 1.5 ? 0.15 : 0), y), 0.022, c.b); });
      d.arms([0.16, 0.13, 0.17], c.l, (m, g) => { g.fillStyle = c.b; g.fill(d.cuff(m.e, m.w, 0.86, 1.4, 0.3, 0.3)); });
      for (const m of [r.a, r.b]) { const p = mix(m.s, m.e, 0.14); d.dot(p, 0.225, c.a, true); d.line([add(p, r.down, -0.12 * d.u), add(p, r.down, 0.12 * d.u)], c.b, 0.9); }
      d.ink(d.blob([d.at(-0.4, -0.14), d.at(-0.42, 0.14), d.at(0, 0.18), d.at(0.42, 0.14), d.at(0.4, -0.14), d.at(0, -0.06)]), c.s, 0.8);
      if (r.front) d.flower(d.at(0, 0.22), 0.1, c.b, c.s); else { d.ribbon(d.at(0, 0.86), 0.24, c.s); }
      d.line([d.at(-0.6, 0.86), d.at(0, 0.91), d.at(0.6, 0.86)], c.b, 2.2);
    },
    hat(d) { const { c } = d; [-0.86, -0.46, 0, 0.46, 0.86].forEach((x, i) => d.flower(d.hd(x, -0.42 - Math.sqrt(1 - x * x) * 0.55), i === 2 ? 0.12 : 0.095, i % 2 ? c.s : c.b, i % 2 ? c.b : c.s, 5, i)); },
  },
  {
    id: 'picnic', name: '들판 소풍 니트', mood: '엉뚱하고 발랄하게', spark: 'leaf', stage: ['#2f8f4e', '#a8e06c', '#fff06a'],
    palettes: [
      { a: '#7ac74f', b: '#ffffff', s: '#ff7a59', l: '#ffcf3f', k: '#ff7a59', p: '#3d7fd9' },
      { a: '#ffcf3f', b: '#fff7e0', s: '#4aa3df', l: '#ff7a59', k: '#7ac74f', p: '#d9534a' },
      { a: '#ff9ecb', b: '#ffffff', s: '#59b37a', l: '#6bb7ff', k: '#ffcf3f', p: '#7b5bd1' },
      { a: '#8fb8ff', b: '#fffbe6', s: '#ffb347', l: '#7ac74f', k: '#ffffff', p: '#e0628f' },
    ],
    draw(d) {
      const { c, r } = d;
      d.legs([0.15, 0.125, 0.115], c.l, (m, g) => { g.fillStyle = c.b; for (let t = 0.1; t < 1; t += 0.24) g.fill(d.cuff(m.k, m.a, t, t + 0.11, 0.3, 0.3)); });
      d.shoes(c.k, c.b, 1.15);
      const s = d.skirt({ length: 0.95, flare: 0.44, waist: 0.66 });
      d.ink(s.path, c.s);
      d.inside(s.path, () => {
        const cols = [c.s, c.b, c.a, c.l], n = s.hem.length - 1;
        for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
          const at = (ii, t) => mix(mix(s.wA, s.wB, ii / n), s.hem[ii], t);
          d.ctx.fillStyle = cols[(i + j * 3) % 4]; d.ctx.fill(d.poly([at(i, j / 3), at(i + 1, j / 3), at(i + 1, (j + 1) / 3 + 0.01), at(i, (j + 1) / 3 + 0.01)]));
        }
        d.pleats(s, 'rgba(36,22,74,.35)', 0, 0.6);
      });
      d.arms([0.18, 0.16, 0.12], c.b, (m) => {
        for (const o of [-0.09, 0.03, 0.14]) d.line([add(m.s, r.side, o * d.u), add(m.e, r.side, o * d.u), add(m.w, r.side, o * d.u)], c.p, 0.9);
        for (let t = 0.05; t < 1; t += 0.2) { for (const [f, g] of [[m.s, m.e], [m.e, m.w]]) { const n = perp(unit(sub(g, f))), p = mix(f, g, t); d.line([add(p, n, 0.3 * d.u), add(p, n, -0.3 * d.u)], c.p, 0.9); } }
      });
      const q = d.body({ hem: 1.1, flare: 0.92, waist: 0.92, shoulder: 0.98 });
      d.ink(q, c.a);
      d.inside(q, () => {
        for (let y = 0.0; y < 1.2; y += 0.115) for (let x = -1; x <= 1; x += 0.2) d.line([d.at(x - 0.06, y), d.at(x, y + 0.05), d.at(x + 0.06, y)], 'rgba(36,22,74,.2)', 0.7);
        d.line([d.at(-1.1, 1.0), d.at(0, 1.05), d.at(1.1, 1.0)], c.b, 1.4);
      });
      d.flower(d.at(r.front ? 0.0 : 0.1, 0.52), 0.2, c.b, c.l, 7);
      d.ink(d.poly([d.at(-0.34, -0.14), d.at(0, 0.06), d.at(-0.26, 0.24), d.at(-0.52, 0.02)]), c.b, 0.7);
      d.ink(d.poly([d.at(0.34, -0.14), d.at(0, 0.06), d.at(0.26, 0.24), d.at(0.52, 0.02)]), c.b, 0.7);
    },
    hat(d) {
      const { c } = d;
      d.ink(d.blob([d.hd(-1.05, -0.38), d.hd(-1.05, -1.25), d.hd(0, -1.5), d.hd(1.05, -1.25), d.hd(1.05, -0.38)]), c.s);
      d.ink(d.blob([d.hd(-1.12, -0.3), d.hd(-1.12, -0.72), d.hd(1.12, -0.72), d.hd(1.12, -0.3)]), c.l, 0.8);
      d.dot(d.hd(0, -1.42), 0.09, c.b, true);
    },
  },
  {
    id: 'denim', name: '금빛 데님', mood: '여유롭고 레트로하게', spark: 'coin', stage: ['#7a3e12', '#f0a23a', '#ffe7a8'],
    palettes: [
      { a: '#4a7fc1', b: '#ffc93c', s: '#fff4d6', l: '#3c69a3', k: '#a8562a' },
      { a: '#24406e', b: '#ffc93c', s: '#ffe3ea', l: '#2c4d82', k: '#d9843b' },
      { a: '#a9cdf0', b: '#e8912d', s: '#fff4d6', l: '#8cb7e0', k: '#7a3e12' },
      { a: '#f3e6cc', b: '#c9781f', s: '#4a7fc1', l: '#e6d3ad', k: '#7a3e12' },
    ],
    draw(d) {
      const { c, r } = d;
      for (const m of [r.a, r.b]) {
        const q = d.tube([m.h, m.k], [0.2, 0.15]); d.ink(q, c.l);
        const f = d.cuff(m.k, m.a, -0.02, 1.08, 0.155, 0.3); d.ink(f, c.l);
        d.ctx.fillStyle = c.l; d.ctx.fill(d.tube([m.h, m.k], [0.2, 0.15]));
        d.inside(f, () => { d.line([mix(m.k, m.a, 0.3), mix(m.k, m.a, 1.2)], 'rgba(255,255,255,.35)', 2); });
        [-0.18, 0, 0.18].forEach((o) => d.star(add(mix(m.k, m.a, 0.94), perp(unit(sub(m.a, m.k))), o * d.u), 0.055, c.b, false));
      }
      for (const m of [r.a, r.b]) d.ink(d.tube([add(m.a, r.down, 0.1 * d.u), add(m.f, r.down, 0.04 * d.u)], [0.1, 0.11]), c.k);
      const t = d.body({ hem: 1.05, flare: 0.72, waist: 0.72 }); d.ink(t, c.s);
      d.inside(t, () => { for (let y = 0.1; y < 1; y += 0.16) d.line([d.at(-0.9, y), d.at(0.9, y)], c.b, 1.2); });
      const q = d.body({ hem: 1.0, flare: 0.86, waist: 0.88, shoulder: 1.16 });
      if (r.front) {
        d.ctx.save();
        const open = new Path2D(); open.rect(-5000, -5000, 12000, 12000);
        open.addPath(d.poly([d.at(-0.2, -0.4), d.at(0.2, -0.4), d.at(0.3, 1.4), d.at(-0.3, 1.4)]));
        d.ctx.clip(open, 'evenodd'); d.ink(q, c.a); d.ctx.restore();
        d.line([d.at(-0.22, -0.05), d.at(-0.29, 1.0)], INK, 1.6); d.line([d.at(0.22, -0.05), d.at(0.29, 1.0)], INK, 1.6);
      } else d.ink(q, c.a);
      d.inside(q, () => {
        for (const k of [-1, 1]) {
          d.line([d.at(k * 0.32, 0.36), d.at(k * 0.82, 0.32)], c.b, 0.9, [3, 2.4]);
          d.line([d.at(k * 0.4, 0.4), d.at(k * 0.4, 0.62), d.at(k * 0.55, 0.68), d.at(k * 0.7, 0.62), d.at(k * 0.7, 0.4)], c.b, 0.9, [3, 2.4]);
          d.line([d.at(k * 0.3, 0.9), d.at(k * 0.95, 0.87)], c.b, 0.9, [3, 2.4]);
        }
        if (!r.front) d.star(d.at(0, 0.5), 0.2, c.b);
      });
      d.line([d.at(-0.7, 1.06), d.at(0, 1.1), d.at(0.7, 1.06)], c.k, 3.4); d.dot(d.at(0, 1.1), 0.075, c.b, true);
      d.arms([0.185, 0.15, 0.135], c.a, (m) => { d.line([m.s, m.e, m.w], c.b, 0.8, [3, 2.4]); d.ctx.fillStyle = c.s; d.ctx.fill(d.cuff(m.e, m.w, 0.84, 1.4, 0.3, 0.3)); });
      if (r.front) for (const k of [-1, 1]) d.ink(d.poly([d.at(k * 0.2, -0.14), d.at(k * 0.56, 0.08), d.at(k * 0.36, 0.24), d.at(k * 0.2, 0.08)]), c.a, 0.7);
    },
    hat(d) {
      const { c } = d;
      d.ink(d.blob([d.hd(-1.08, -0.3), d.hd(-1.0, -0.82), d.hd(0, -1.0), d.hd(1.0, -0.82), d.hd(1.08, -0.3), d.hd(0, -0.56)]), c.b);
      [-0.6, -0.2, 0.2, 0.6].forEach((x) => d.dot(d.hd(x, -0.72), 0.024, c.s));
      const k = d.hd(1.05, -0.5); d.ink(d.blob([k, add(k, v(0.22 * d.u, 0.1 * d.u)), add(add(k, v(0.16 * d.u, 0.28 * d.u)), d.sway, 0.5)]), c.b, 0.8);
    },
  },
  {
    id: 'space', name: '은하 탐험복', mood: '신비롭고 강하게', spark: 'planet', stage: ['#101c4f', '#3f6ee0', '#8ef0ff'],
    palettes: [
      { a: '#eef3fb', b: '#3f6ee0', s: '#8ef0ff', l: '#eef3fb', k: '#3f6ee0' },
      { a: '#cfd6ee', b: '#8a3fe0', s: '#ffb0f2', l: '#cfd6ee', k: '#8a3fe0' },
      { a: '#24305f', b: '#8ef0ff', s: '#ffe94a', l: '#24305f', k: '#8ef0ff' },
      { a: '#ffe9d6', b: '#ff6a3d', s: '#8ef0ff', l: '#ffe9d6', k: '#ff6a3d' },
    ],
    draw(d) {
      const { c, r } = d;
      d.legs([0.2, 0.175, 0.15], c.l, (m, g) => { g.fillStyle = c.b; g.fill(d.cuff(m.h, m.k, 0.78, 1.0, 0.3, 0.3)); g.fill(d.cuff(m.k, m.a, 0, 0.1, 0.3, 0.3)); });
      d.shoes(c.k, c.s, 1.3, 0.38);
      const q = d.body({ hem: 1.16, flare: 0.72, waist: 0.76, shoulder: 1.14 });
      d.ink(q, c.a);
      d.inside(q, (g) => {
        for (const k of [-1, 1]) { g.fillStyle = c.b; g.fill(d.poly([d.at(k * 0.5, -0.3), d.at(k * 1.4, -0.3), d.at(k * 1.4, 1.4), d.at(k * 0.66, 1.4), d.at(k * 0.5, 0.6)])); }
        d.line([d.at(-1, 0.9), d.at(0, 0.95), d.at(1, 0.9)], INK, 3); d.line([d.at(-1, 0.9), d.at(0, 0.95), d.at(1, 0.9)], c.s, 1.7);
      });
      if (r.front) {
        d.ink(d.poly([d.at(-0.34, 0.3), d.at(0.34, 0.3), d.at(0.3, 0.64), d.at(-0.3, 0.64)]), c.s, 0.7);
        [['#ff5c7a', -0.17], ['#ffd23f', 0], ['#42c97a', 0.17]].forEach(([col, x]) => d.dot(d.at(x, 0.4), 0.034, col, true));
        d.line([d.at(-0.2, 0.54), d.at(-0.08, 0.5), d.at(0.02, 0.57), d.at(0.2, 0.52)], INK, 0.8);
      } else { d.ink(d.blob([d.at(-0.5, 0.18), d.at(0.5, 0.18), d.at(0.5, 0.82), d.at(-0.5, 0.82)]), c.s); d.star(d.at(0, 0.5), 0.12, c.b); }
      d.arms([0.18, 0.15, 0.13], c.a, (m, g) => { g.fillStyle = c.b; g.fill(d.cuff(m.s, m.e, 0.42, 0.56, 0.3, 0.3)); g.fill(d.cuff(m.e, m.w, 0.7, 1.4, 0.3, 0.3)); g.fillStyle = c.s; g.fill(d.cuff(m.e, m.w, 0.62, 0.7, 0.3, 0.3)); });
      d.ink(d.blob([d.at(-0.66, -0.06), d.at(0, -0.13), d.at(0.66, -0.06), d.at(0.56, 0.1), d.at(0, 0.15), d.at(-0.56, 0.1)]), c.s);
    },
    hat(d) {
      const { c } = d;
      d.line([d.hd(-1.0, -0.2), d.hd(-0.75, -0.8), d.hd(0, -1.08), d.hd(0.75, -0.8), d.hd(1.0, -0.2)], INK, 4.4);
      d.line([d.hd(-1.0, -0.2), d.hd(-0.75, -0.8), d.hd(0, -1.08), d.hd(0.75, -0.8), d.hd(1.0, -0.2)], c.b, 2.6);
      for (const k of [-1, 1]) { const tip = add(d.hd(k * 0.62, -1.7), d.sway, 0.35); d.line([d.hd(k * 0.5, -0.94), tip], INK, 1.6); d.dot(tip, 0.075, c.s, true); d.dot(d.hd(k * 1.02, -0.08), 0.085, c.b, true); }
    },
  },
  {
    id: 'cheer', name: '응원 가디건', mood: '다정하고 신나게', spark: 'heart', stage: ['#c2334d', '#ff8c8c', '#fff1c9'],
    palettes: [
      { a: '#fff1c9', b: '#e2455c', s: '#e2455c', l: '#2b2f55', k: '#ffffff' },
      { a: '#5fb0e8', b: '#ffffff', s: '#2b4f9e', l: '#24305f', k: '#fff1c9' },
      { a: '#ffb6c9', b: '#ffffff', s: '#7b5bd1', l: '#3a2b5c', k: '#ffffff' },
      { a: '#6cc4a1', b: '#fff1c9', s: '#1f6b55', l: '#23453c', k: '#ffffff' },
    ],
    draw(d) {
      const { c, r } = d;
      d.legs([0.165, 0.13, 0.11], c.l);
      for (const m of [r.a, r.b]) { d.ink(d.cuff(m.k, m.a, 0.4, 1.0, 0.145, 0.13), '#ffffff', 0.8); d.inside(d.cuff(m.k, m.a, 0.4, 1.0, 0.145, 0.13), (g) => { g.fillStyle = c.b === '#ffffff' ? c.s : c.b; g.fill(d.cuff(m.k, m.a, 0.48, 0.55, 0.3, 0.3)); g.fill(d.cuff(m.k, m.a, 0.61, 0.68, 0.3, 0.3)); }); }
      d.shoes(c.k, c.s, 1.15);
      const s = d.skirt({ length: 0.64, flare: 0.42, waist: 0.66 });
      d.ink(s.path, c.s);
      d.inside(s.path, () => { d.hemBand(s, 0.78, 0.86, '#ffffff'); d.pleats(s, 'rgba(36,22,74,.4)', 0.05); });
      const q = d.body({ hem: 1.08, flare: 0.86, waist: 0.88, shoulder: 1.14 });
      d.ink(q, c.a);
      d.inside(q, (g) => {
        if (r.front) {
          g.fillStyle = '#ffffff'; g.fill(d.poly([d.at(-0.3, -0.2), d.at(0.3, -0.2), d.at(0, 0.5)]));
          d.line([d.at(-0.32, -0.12), d.at(0, 0.5), d.at(0, 1.2)], c.b, 3.2); d.line([d.at(0.32, -0.12), d.at(0, 0.5)], c.b, 3.2);
          [0.6, 0.76, 0.92].forEach((y) => d.dot(d.at(0, y), 0.03, c.s, true));
        }
        d.line([d.at(-1.1, 1.02), d.at(0, 1.07), d.at(1.1, 1.02)], c.b, 3);
      });
      if (r.front) d.heart(d.at(0.46, 0.42), 0.14, c.b); else d.heart(d.at(0, 0.46), 0.26, c.b);
      d.arms([0.19, 0.165, 0.14], c.a, (m, g) => { g.fillStyle = c.b; g.fill(d.cuff(m.s, m.e, 0.5, 0.6, 0.3, 0.3)); g.fill(d.cuff(m.s, m.e, 0.68, 0.78, 0.3, 0.3)); g.fill(d.cuff(m.e, m.w, 0.82, 1.4, 0.3, 0.3)); });
    },
    hat(d) { const col = d.c.b === '#ffffff' ? d.c.s : d.c.b; d.ribbon(d.hd(0, -1.05), 0.26, col, d.r.tilt); },
  },
];
export const byId = Object.fromEntries(OUTFITS.map((o) => [o.id, o]));

// 노래 색 하나로 네 명 분의 옷을 만듦. 겉옷 밝기만 달리해서 한 팀처럼 보이게 함
export function teamColors(text) {
  const [a, b, s, l, k, p] = text.split(' '), rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const blend = (h, to, t) => { const x = rgb(h), y = rgb(to); return '#' + x.map((v0, i) => Math.round(v0 + (y[i] - v0) * t).toString(16).padStart(2, '0')).join(''); };
  const light = rgb(a).reduce((x, y) => x + y) / 765, dark = light < 0.36;
  const shift = [(h) => h, (h) => blend(h, '#ffffff', light > 0.8 ? 0.6 : 0.4), (h) => (dark ? blend(h, '#ffffff', 0.2) : light > 0.66 ? blend(h, b, 0.42) : blend(h, INK, 0.26)), (h) => blend(h, b, 0.2)];
  return shift.map((f) => ({ a: f(a), b, s, l: l === a ? f(l) : l, k, p: p || l }));
}

// ---------- 캐릭터 얼굴과 손 ----------
const LOOKS = [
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

// ---------- 한 사람 그리기 ----------
// mode: 'camera' 는 옷만(얼굴과 손은 만화 카메라 화면이 보임), 'character' 는 캐릭터 전체, 'hanger' 는 옷만
export function drawDancer(ctx, rig, outfit, slot, { mode, sway = v(0, 0), t = 0, pop = 0, restoreHands, palettes = outfit.palettes } = {}) {
  const look = LOOKS[slot % LOOKS.length];
  const pal = palettes[slot % palettes.length];
  const d = new Pen(ctx, rig, pal, sway);
  const chibi = mode === 'character';
  d.headR = rig.u * (chibi ? 0.36 : 0.27);
  ctx.save();
  if (pop > 0) { // 갈아입을 때 통통 튀는 효과
    const c = mix(rig.neck, rig.hip, 0.6), k = 1 + Math.sin(pop * Math.PI) * 0.12;
    ctx.translate(c.x, c.y); ctx.scale(k, 2 - k); ctx.translate(-c.x, -c.y);
  }
  if (chibi) {
    rig = d.r = { ...rig, head: add(rig.neck, unit(sub(rig.head, rig.neck)), Math.max(dist(rig.head, rig.neck), rig.u * 0.56)) };
    drawHeadBack(d, look);
    d.ink(d.tube([rig.neck, d.hd(0, 0.6)], [0.11, 0.11]), look.skin, 0.9);
  }
  const hand = (m) => d.dot(m.hand, 0.095, look.skin, true);
  if (chibi) { hand(rig.a); hand(rig.b); }
  outfit.draw(d);
  if (chibi) {
    for (const m of [rig.a, rig.b]) if (dist(m.hand, mix(rig.neck, rig.hip, 0.5)) < rig.u * 0.85) hand(m);
    drawHead(d, look, t + slot * 0.9);
  } else if (restoreHands) restoreHands(rig);
  if (mode !== 'hanger') outfit.hat(d);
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
