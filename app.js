import { OUTFITS, byId, teamColors, buildRig, drawDancer, demoPose, posePoints, drawSpark, paintStage } from './outfits.js?v=5';
import { ARTISTS, MORE_ARTISTS, SPOTIFY_CLIENT_ID } from './songs.js?v=5';

const $ = (s) => document.querySelector(s);
const W = 1280, H = 720;
const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0';
const MODEL = (kind) => `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_${kind}/float16/1/pose_landmarker_${kind}.task`;

const store = {
  get(k, d) { try { const x = localStorage.getItem('dw:' + k); return x === null ? d : JSON.parse(x); } catch { return d; } },
  set(k, x) { try { localStorage.setItem('dw:' + k, JSON.stringify(x)); } catch { /* 저장이 막혀도 그대로 동작 */ } },
};

const state = {
  outfit: OUTFITS[0], pals: OUTFITS[0].palettes, colors: '', view: 'camera', camera: false,
  people: store.get('people', 4), quality: store.get('quality', 'full'), mirror: store.get('mirror', true), deviceId: store.get('device', ''),
  match: store.get('match', true), autoNext: store.get('autoNext', true),
};

const stage = $('#stage'), ctx = stage.getContext('2d');
stage.width = W; stage.height = H;
const video = $('#video');

// ---------- 안내 문구 ----------
let noteTimer;
function note(msg, keep = false) {
  const n = $('#note'); n.textContent = msg; n.hidden = !msg;
  clearTimeout(noteTimer); if (msg && !keep) noteTimer = setTimeout(() => { n.hidden = true; }, 5000);
}

// ---------- 카메라 화면을 만화 그림으로 바꾸기 (WebGL) ----------
const toon = (() => {
  const cv = document.createElement('canvas'); cv.width = 960; cv.height = 540;
  const gl = cv.getContext('webgl', { preserveDrawingBuffer: true, antialias: false });
  if (!gl) return null;
  const vs = 'attribute vec2 p;varying vec2 t;void main(){t=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  const fs = `precision mediump float;varying vec2 t;uniform sampler2D s;uniform vec2 px;uniform vec4 crop;uniform float mir;
  vec3 g(vec2 o){vec2 q=t+o*px;q.x=mix(q.x,1.-q.x,mir);return texture2D(s,crop.xy+vec2(q.x,1.-q.y)*crop.zw).rgb;}
  float l(vec3 c){return dot(c,vec3(.3,.59,.11));}
  void main(){
    vec3 best=vec3(0.);float mv=9.;
    for(int k=0;k<4;k++){vec2 d=vec2(k==0||k==2?-1.:1.,k<2?-1.:1.);vec3 m=vec3(0.),q=vec3(0.);
      for(int i=0;i<4;i++)for(int j=0;j<4;j++){vec3 c=g(d*vec2(float(i),float(j))*1.5);m+=c;q+=c*c;}
      m/=16.;q=abs(q/16.-m*m);float w=q.r+q.g+q.b;if(w<mv){mv=w;best=m;}}
    float a=l(best);float b=(floor(a*6.)+smoothstep(.35,.65,fract(a*6.)))/6.;
    vec3 c=best*(b+.06)/(a+.06);float y=l(c);c=clamp(mix(vec3(y),c,1.5),0.,1.);c=mix(c,vec3(1.,.97,1.),.08);
    float gx=l(g(vec2(2.,0.)))-l(g(vec2(-2.,0.))),gy=l(g(vec2(0.,2.)))-l(g(vec2(0.,-2.)));
    float e=smoothstep(.13,.3,length(vec2(gx,gy)));
    gl_FragColor=vec4(mix(c,vec3(.14,.086,.29),e*.85),1.);}`;
  const sh = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(x)); return null; } return x; };
  const a = sh(gl.VERTEX_SHADER, vs), b = sh(gl.FRAGMENT_SHADER, fs); if (!a || !b) return null;
  const pr = gl.createProgram(); gl.attachShader(pr, a); gl.attachShader(pr, b); gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const [k, x] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, x);
  const U = (n) => gl.getUniformLocation(pr, n), uPx = U('px'), uCrop = U('crop'), uMir = U('mir');
  return {
    cv,
    render(src, crop, mirror) {
      gl.viewport(0, 0, cv.width, cv.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      gl.uniform2f(uPx, 1 / cv.width, 1 / cv.height); gl.uniform4f(uCrop, crop.x, crop.y, crop.w, crop.h); gl.uniform1f(uMir, mirror ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
  };
})();
if (!toon) { state.view = 'character'; }

function cropOf(vw, vh) { // 화면 비율에 맞게 가운데를 잘라 씀
  const r = vw / vh, R = W / H;
  return r > R ? { x: (1 - R / r) / 2, y: 0, w: R / r, h: 1 } : { x: 0, y: (1 - r / R) / 2, w: 1, h: r / R };
}

// ---------- 몸 인식 ----------
let vision, landmarker, loading;
async function loadPose() {
  if (loading) return loading;
  loading = (async () => {
    note('몸 인식을 준비하고 있습니다. 처음에는 10초쯤 화면이 멈출 수 있습니다.', true);
    vision = vision || await import(`${MP}/vision_bundle.mjs`);
    const files = await vision.FilesetResolver.forVisionTasks(`${MP}/wasm`);
    const opt = (delegate) => ({ baseOptions: { modelAssetPath: MODEL(state.quality), delegate }, runningMode: 'VIDEO', numPoses: state.people, minPoseDetectionConfidence: 0.5, minPosePresenceConfidence: 0.5, minTrackingConfidence: 0.5 });
    let next;
    try { next = await vision.PoseLandmarker.createFromOptions(files, opt('GPU')); }
    catch (e) { console.warn('GPU 인식 실패, CPU로 다시 시도', e); next = await vision.PoseLandmarker.createFromOptions(files, opt('CPU')); }
    // 첫 인식은 준비 때문에 몇 초 걸리므로, 안내가 보이는 동안 빈 그림으로 미리 한 번 돌림
    await new Promise((r) => setTimeout(r, 60));
    const blank = document.createElement('canvas'); blank.width = 320; blank.height = 180; blank.getContext('2d').fillRect(0, 0, 320, 180);
    try { next.detectForVideo(blank, 1); } catch (e) { console.warn(e); }
    landmarker?.close?.(); landmarker = next;
    note('');
  })();
  try { await loading; } catch (e) {
    console.error(e);
    note('몸 인식 파일을 받지 못했습니다. 인터넷 연결이나 학교망 차단을 확인한 뒤 카메라를 다시 켜 주세요.', true);
    throw e;
  } finally { loading = null; }
}

// ---------- 사람 따라가기 ----------
let dancers = [], nextId = 1;
function follow(poses, now) {
  const found = [];
  for (const q of poses) {
    if ((q[11].v + q[12].v) / 2 < 0.5) continue;
    const c = { x: (q[11].x + q[12].x) / 2, y: (q[11].y + q[12].y) / 2 }, size = Math.max(Math.hypot(q[11].x - q[12].x, q[11].y - q[12].y), 24);
    if (found.some((o) => Math.hypot(o.c.x - c.x, o.c.y - c.y) < Math.max(o.size, size) * 0.35)) continue; // 같은 사람을 두 번 잡은 경우
    found.push({ q, c, size });
  }
  const free = new Set(dancers);
  const pairs = [];
  found.forEach((f, i) => dancers.forEach((d) => pairs.push([Math.hypot(d.c.x - f.c.x, d.c.y - f.c.y), i, d])));
  pairs.sort((a, b) => a[0] - b[0]);
  const used = new Set();
  for (const [dd, i, d] of pairs) {
    if (used.has(i) || !free.has(d) || dd > W * 0.22) continue;
    used.add(i); free.delete(d); update(d, found[i], now);
  }
  found.forEach((f, i) => {
    if (used.has(i)) return;
    const taken = new Set(dancers.map((d) => d.slot)); let slot = 0; while (taken.has(slot)) slot++;
    dancers.push({ id: nextId++, slot, p: f.q.map((a) => ({ ...a })), c: f.c, size: f.size, seen: now, born: now, ...motion() });
  });
  dancers = dancers.filter((d) => now - d.seen < 450);
}
const motion = () => ({ sway: { x: 0, y: 0 }, vel: { x: 0, y: 0 }, prev: null, hands: null });
function update(d, f, now) {
  f.q.forEach((n, i) => {
    const o = d.p[i], speed = Math.hypot(n.x - o.x, n.y - o.y) / d.size, k = Math.min(0.92, 0.28 + speed * 3.2);
    o.x += (n.x - o.x) * k; o.y += (n.y - o.y) * k; o.v += (n.v - o.v) * 0.4;
  });
  d.c = f.c; d.size += (f.size - d.size) * 0.3; d.seen = now;
}

// 치마·리본 흔들림과 반짝이는 음악이 아니라 '몸의 움직임'에만 반응합니다.
const sparks = [];
function animate(d, rig, dt, outfit) {
  const c = rig.hip, u = rig.u;
  if (d.prev && dt > 0) {
    const mx = Math.max(-u, Math.min(u, c.x - d.prev.x)), my = Math.max(-u, Math.min(u, c.y - d.prev.y));
    d.vel.x += (-d.sway.x * 90 - d.vel.x * 9) * dt - mx * 5; d.vel.y += (-d.sway.y * 90 - d.vel.y * 9) * dt - my * 3;
    d.sway.x = Math.max(-u * 0.4, Math.min(u * 0.4, d.sway.x + d.vel.x * dt)); d.sway.y = Math.max(-u * 0.16, Math.min(u * 0.16, d.sway.y + d.vel.y * dt));
  }
  d.prev = { ...c };
  const hands = [rig.a.hand, rig.b.hand];
  if (d.hands && dt > 0 && !reduced) hands.forEach((h, i) => {
    const s = Math.hypot(h.x - d.hands[i].x, h.y - d.hands[i].y) / u / dt;
    if (s > 3.2 && s < 40 && sparks.length < 90 && Math.random() < 0.5) sparks.push({ x: h.x, y: h.y, vx: (Math.random() - 0.5) * u * 1.6, vy: -Math.random() * u * 1.2, r: u * (0.07 + Math.random() * 0.08), rot: Math.random() * 6, w: (Math.random() - 0.5) * 5, life: 1, kind: outfit.spark, pal: state.pals[d.slot % state.pals.length] });
  });
  d.hands = hands.map((h) => ({ ...h }));
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- 무대 그리기 ----------
const backdrop = document.createElement('canvas'); backdrop.width = W; backdrop.height = H; let backdropFor = '';
function background() {
  if (backdropFor !== state.outfit.id) { const b = backdrop.getContext('2d'); b.globalAlpha = 1; paintStage(b, W, H, state.outfit); backdropFor = state.outfit.id; }
  ctx.drawImage(backdrop, 0, 0);
}
// 실제 카메라: 무대 뒤 큰 화면에 카메라 영상을 고치지 않고 그대로 보여 주고,
// 앞에서는 캐릭터가 옷을 입고 각자의 동작을 따라 함. 영상 속 사람의 모습이나 옷은 바꾸지 않음
const SCREEN = { x: 256, y: 18, w: 768, h: 432 }, SIZE = 62, FLOOR = 700;
function bigScreen(crop) {
  const { x, y, w, h } = SCREEN;
  ctx.fillStyle = '#24164a'; ctx.beginPath(); ctx.roundRect(x - 12, y - 12, w + 24, h + 24, 16); ctx.fill();
  ctx.fillRect(x + 90, y + h, 16, 90); ctx.fillRect(x + w - 106, y + h, 16, 90);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 6); ctx.clip();
  if (state.mirror) { ctx.translate(2 * x + w, 0); ctx.scale(-1, 1); }
  ctx.drawImage(video, crop.x * video.videoWidth, crop.y * video.videoHeight, crop.w * video.videoWidth, crop.h * video.videoHeight, x, y, w, h);
  ctx.restore();
}
function onStage(items, dt) { // 화면 속 위치 순서대로 무대 앞에 세우고, 크기는 모두 같게
  const ease = (k) => 1 - Math.exp(-dt * k), gap = Math.min(230, 1020 / items.length);
  for (const { d, rig } of items) {
    if (!d.on) d.on = { x: rig.hip.x, y: rig.hip.y, u: rig.u, fx: null };
    d.on.x += (rig.hip.x - d.on.x) * ease(1.4); d.on.y += (rig.hip.y - d.on.y) * ease(1.1); d.on.u += (rig.u - d.on.u) * ease(3);
  }
  return [...items].sort((a, b) => a.d.on.x - b.d.on.x).map(({ d, rig }, i) => {
    const o = d.on, goal = W / 2 + (i - (items.length - 1) / 2) * gap, k = SIZE / o.u;
    o.fx = o.fx === null ? goal : o.fx + (goal - o.fx) * ease(4);
    const lim = (v, m) => Math.max(-m, Math.min(m, v)), dx = lim((rig.hip.x - o.x) * k, 60), dy = lim((rig.hip.y - o.y) * k, 46);
    return { d, rig: buildRig(rig.p.map((q) => ({ x: o.fx + dx + (q.x - rig.hip.x) * k, y: FLOOR - SIZE * 2.3 + dy + (q.y - rig.hip.y) * k, v: q.v }))) };
  });
}
const demo = [0, 1, 2].map((i) => ({ slot: i, ...motion() }));
let last = 0, lastVideo = -1, changedAt = -9, burst = false;
function frame(ms) {
  requestAnimationFrame(frame);
  const t = ms / 1000, dt = Math.min(0.05, Math.max(0.001, t - last)); last = t;
  const pop = Math.max(0, 1 - (t - changedAt) / 0.42);
  const live = state.camera && video.readyState >= 2 && video.videoWidth;
  let list = [];

  if (live) {
    const crop = cropOf(video.videoWidth, video.videoHeight), fresh = video.currentTime !== lastVideo;
    if (fresh) {
      lastVideo = video.currentTime;
      if (landmarker && !loading) {
        try {
          const res = landmarker.detectForVideo(video, ms);
          follow((res.landmarks || []).map((lm) => lm.map((a) => { let x = (a.x - crop.x) / crop.w; if (state.mirror) x = 1 - x; return { x: x * W, y: ((a.y - crop.y) / crop.h) * H, v: a.visibility ?? 1 }; })), ms);
        } catch (e) { console.warn(e); }
      }
      if (state.view === 'camera' && toon) toon.render(video, crop, state.mirror);
    }
    if (state.view === 'camera' && toon) ctx.drawImage(toon.cv, 0, 0, W, H); else background();
    list = dancers.map((d) => ({ d, rig: buildRig(state.mirror ? d.p : flip(d.p)) }));
    if (state.view === 'real') { bigScreen(crop); list = onStage(list, dt); }
    $('#count').textContent = landmarker ? `${dancers.length}명` : '';
  } else {
    background();
    const time = reduced ? 1.2 : t;
    list = demo.map((d, i) => ({ d, rig: buildRig(demoPose(time, i, W * [0.5, 0.25, 0.75][i], H * [0.95, 0.89, 0.89][i], H * [0.74, 0.64, 0.64][i])) }));
  }

  const asCharacter = !live || state.view !== 'camera';
  list.sort((a, b) => a.rig.u - b.rig.u);
  for (const { d, rig } of list) {
    animate(d, rig, dt, state.outfit);
    const c = { x: rig.hip.x, y: Math.max(rig.a.f.y, rig.b.f.y) };
    if (asCharacter) { ctx.fillStyle = 'rgba(20,10,50,.28)'; ctx.beginPath(); ctx.ellipse(c.x, c.y + rig.u * 0.08, rig.u * 0.95, rig.u * 0.16, 0, 0, 7); ctx.fill(); }
    drawDancer(ctx, rig, state.outfit, d.slot, { mode: asCharacter ? 'character' : 'camera', sway: d.sway, t, pop, restoreHands: asCharacter ? null : showHands, palettes: state.pals });
  }
  if (burst && !reduced) for (const { d, rig } of list) for (let i = 0; i < 12; i++) { // 옷을 갈아입는 순간 반짝이가 터짐
    const a = (i / 12) * 6.283, u = rig.u;
    sparks.push({ x: rig.hip.x, y: rig.hip.y - u * 0.5, vx: Math.cos(a) * u * 2.6, vy: Math.sin(a) * u * 2.6 - u, r: u * 0.13, rot: a, w: 3, life: 1, kind: state.outfit.spark, pal: state.pals[d.slot % state.pals.length] });
  }
  burst = false;
  for (let i = sparks.length - 1; i >= 0; i--) {
    const s = sparks[i]; s.life -= dt * 1.1; if (s.life <= 0) { sparks.splice(i, 1); continue; }
    s.vy += 260 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.w * dt;
    drawSpark(ctx, s.kind, s.x, s.y, s.r, s.rot, s.pal, Math.min(1, s.life * 2));
  }
  if (live && landmarker && !loading && !dancers.length) hint('한 걸음 물러서서 머리부터 무릎까지 화면에 들어오게 서 주세요.'); else hint('');
}
let hintText = '';
function hint(s) { if (s !== hintText) { hintText = s; $('#hint').textContent = s; $('#hint').hidden = !s; } }
// 거울 끄기일 때 왼쪽·오른쪽 관절 번호를 맞바꿔 앞모습 판단을 유지
function flip(p) { const q = p.slice(); for (const [a, b] of [[7, 8], [11, 12], [13, 14], [15, 16], [19, 20], [23, 24], [25, 26], [27, 28], [31, 32]]) { q[a] = p[b]; q[b] = p[a]; } return q; }
// 몸 앞으로 온 손이 옷에 가려지지 않게, 만화 화면에서 손 부분만 다시 올림
function showHands(rig) {
  for (const m of [rig.a, rig.b]) {
    const dx = m.w.x - rig.neck.x, dy = m.w.y - rig.neck.y; if (Math.abs(dx) > rig.u * 0.95 || dy < -rig.u * 0.2 || dy > rig.u * 2.3) continue;
    const r = rig.u * 0.17, k = toon.cv.width / W, x = m.hand.x, y = m.hand.y;
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.drawImage(toon.cv, (x - r) * k, (y - r) * k, 2 * r * k, 2 * r * k, x - r, y - r, 2 * r, 2 * r); ctx.restore();
  }
}

// ---------- 카메라 ----------
const camError = {
  NotAllowedError: '카메라 권한이 꺼져 있습니다. 주소창 왼쪽 아이콘에서 카메라를 허용한 뒤 다시 눌러 주세요.',
  NotFoundError: '연결된 카메라를 찾지 못했습니다. 웹캠을 꽂고 다시 눌러 주세요.',
  NotReadableError: '다른 프로그램이 카메라를 쓰고 있습니다. 그 프로그램을 닫고 다시 눌러 주세요.',
};
async function startCamera() {
  if (!navigator.mediaDevices?.getUserMedia) { note('이 주소에서는 카메라를 켤 수 없습니다. https 주소로 열어 주세요.', true); return; }
  stopStream();
  try {
    const size = { width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } };
    let s;
    try { s = await navigator.mediaDevices.getUserMedia({ audio: false, video: state.deviceId ? { ...size, deviceId: { exact: state.deviceId } } : { ...size, facingMode: 'user' } }); }
    catch (e) { if (e.name !== 'OverconstrainedError') throw e; state.deviceId = ''; s = await navigator.mediaDevices.getUserMedia({ audio: false, video: size }); }
    video.srcObject = s; await video.play();
    state.camera = true; dancers = []; sync();
    const cams = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput');
    const cur = s.getVideoTracks()[0].getSettings().deviceId;
    $('#device').replaceChildren(...cams.map((d, i) => new Option(d.label || `카메라 ${i + 1}`, d.deviceId, false, d.deviceId === cur)));
  } catch (e) { console.warn(e); state.camera = false; sync(); note(camError[e.name] || '카메라를 켜지 못했습니다. 연결을 확인하고 다시 눌러 주세요.', true); return; }
  if (!landmarker) await loadPose().catch(() => {});
}
function stopStream() { video.srcObject?.getTracks().forEach((t) => t.stop()); video.srcObject = null; }
function stopCamera() { stopStream(); state.camera = false; dancers = []; note(''); sync(); }

// ---------- 옷걸이 ----------
function hangers() {
  const rail = $('#rail');
  rail.replaceChildren(...OUTFITS.map((o, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hang'; b.dataset.id = o.id; b.setAttribute('aria-pressed', 'false'); b.title = `${i + 1}번 키`;
    const c = document.createElement('canvas'); c.width = 220; c.height = 300; c.setAttribute('aria-hidden', 'true');
    const g = c.getContext('2d');
    const rig = buildRig(posePoints(110, 294, 278, { aL: [0.34, 0.04], aR: [0.34, 0.04], legL: 0.05, legR: 0.05 }));
    const n = rig.neck;
    g.strokeStyle = '#24164a'; g.lineWidth = 5; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(n.x - 30, n.y + 4); g.lineTo(n.x, n.y - 16); g.lineTo(n.x + 30, n.y + 4); g.moveTo(n.x, n.y - 16); g.lineTo(n.x, n.y - 26); g.arc(n.x + 8, n.y - 32, 9, Math.PI * 0.8, Math.PI * 2.1); g.stroke();
    drawDancer(g, rig, o, 0, { mode: 'hanger' });
    const s = document.createElement('span'); s.innerHTML = '<b></b><i></i>'; s.children[0].textContent = o.name; s.children[1].textContent = o.mood;
    b.append(c, s); b.onclick = () => wear(o.id);
    return b;
  }));
}
function wear(id, colors = '') {
  if (!byId[id]) return;
  if (state.outfit.id !== id || state.colors !== colors) { state.outfit = byId[id]; state.colors = colors; state.pals = colors ? teamColors(colors) : byId[id].palettes; changedAt = performance.now() / 1000; sparks.length = 0; burst = true; }
  document.querySelectorAll('.hang').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === id)));
  const cur = document.querySelector(`.hang[data-id="${id}"]`), rail = $('#rail');
  if (cur) rail.scrollTo({ left: cur.offsetLeft - rail.clientWidth / 2 + cur.offsetWidth / 2, behavior: reduced ? 'auto' : 'smooth' });
  $('#wearing').textContent = state.outfit.name;
}

// ---------- Spotify ----------
const mine = store.get('mine', []);
const builtIn = ARTISTS.flatMap((a) => a.songs.map((s) => ({ ...s, artist: a.name, outfit: a.outfit, uri: `spotify:track:${s.id}` })));
const allOf = (a) => ({ title: '인기곡 전체', artist: a.name, outfit: a.outfit, uri: `spotify:artist:${a.artistId}` });
const queue = () => [...builtIn, ...mine];
const isTrack = (uri) => /:track:/.test(uri || '');
let player, current = null, playing = false, wantPlay = false, startedAt = 0, dressedFor = '';

// 검색: 띄어쓰기, 대소문자, 기호를 무시하고 곡 제목·한글 발음·그룹 이름에서 찾음
const norm = (x) => (x || '').normalize('NFKC').replace(/[\u00c0-\u024f]/g, (c) => c.normalize('NFD')[0]).toLowerCase().replace(/[^0-9a-z가-힣ㄱ-ㅎㅏ-ㅣ]/g, '');
function matches(text, words) { const t = norm(text); return words.every((w) => t.includes(w)); }

// 가수 → 옷. 모르는 가수도 항상 같은 옷이 나오도록 가수 번호로 정함
const known = new Map([...ARTISTS.flatMap((a) => [[a.artistId, a.outfit], [norm(a.name), a.outfit], [norm(a.ko), a.outfit]]), ...Object.entries(MORE_ARTISTS).map(([n, o]) => [norm(n), o])]);
function outfitFor(artists) {
  for (const a of artists) { const o = known.get(a.id) || known.get(norm(a.name)) || known.get(norm(a.name.replace(/\(.*?\)/g, ''))); if (o) return o; }
  let h = 0; for (const c of artists[0]?.id || '') h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return OUTFITS[h % OUTFITS.length].id;
}

function songRow(s, label, extra) {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.className = 'song'; b.dataset.uri = s.uri;
  const name = document.createElement('span'), go = document.createElement('span');
  name.textContent = label;
  if (s.colors) { const dots = document.createElement('span'); dots.className = 'dots'; dots.setAttribute('aria-hidden', 'true'); dots.append(...s.colors.split(' ').slice(0, 3).map((c) => { const i = document.createElement('i'); i.style.background = c; return i; })); b.append(dots); }
  go.className = 'go'; go.textContent = '재생'; b.prepend(name); b.append(go); b.onclick = () => play(s);
  li.append(b); if (extra) li.append(extra); return li;
}
function songGroup(title, sub, outfit, rows) {
  const sec = document.createElement('section'), h = document.createElement('h3'), ul = document.createElement('ul');
  h.textContent = title; if (sub) { const m = document.createElement('small'); m.textContent = sub; h.append(m); }
  const tag = document.createElement('span'); tag.className = 'tag'; tag.textContent = outfit; h.append(tag); ul.append(...rows); sec.append(h, ul); return sec;
}
function songList() {
  const raw = $('#q').value.trim(), whole = norm(raw), words = raw.split(/\s+/).map(norm).filter(Boolean), out = [];
  const online = raw && linked();
  const hit = (text) => !whole || norm(text).includes(whole) || (words.length > 0 && matches(text, words));
  const my = mine.map((s, i) => [s, i]).filter(([s]) => hit(`${s.title} ${s.by || ''}`));
  if (my.length) out.push(songGroup('내가 튼 곡', '', '', my.map(([s, i]) => { const x = document.createElement('button'); x.type = 'button'; x.className = 'del'; x.textContent = '빼기'; x.setAttribute('aria-label', `${s.title} 빼기`); x.onclick = () => { mine.splice(i, 1); store.set('mine', mine); songList(); }; return songRow(s, s.by ? `${s.title} - ${s.by}` : s.title, x); })));
  for (const a of ARTISTS) {
    const group = `${a.ko} ${a.name}`, whole = hit(group);
    const songs = builtIn.filter((s) => s.artist === a.name && (whole || hit(`${s.title} ${s.alt || ''} ${group}`)));
    if (!whole && !songs.length) continue;
    out.push(songGroup(a.ko, a.name, byId[a.outfit].name, [...songs.map((s) => songRow(s, s.title)), ...(whole ? [songRow(allOf(a), '인기곡 전체')] : [])]));
  }
  if (online) out.push(webResults());
  else if (!out.length) {
    const d = document.createElement('div'), p = document.createElement('p'), l = document.createElement('a'); d.className = 'none';
    p.textContent = `'${raw}'은(는) 아직 옷장에 없는 곡입니다. Spotify에서 찾아 곡 링크를 복사한 뒤 위 검색창에 붙여 넣으면 재생할 수 있습니다. 아래 설정에서 'Spotify 전체 검색'을 연결하면 여기서 바로 찾을 수 있습니다.`;
    l.href = `https://open.spotify.com/search/${encodeURIComponent(raw)}`; l.target = '_blank'; l.rel = 'noopener'; l.className = 'btn'; l.textContent = 'Spotify에서 찾기'; d.append(p, l); out.push(d);
  }
  $('#songs').replaceChildren(...out); mark();
  if (online && !linkSearch(raw)) lookup(raw);
}
function mark() { document.querySelectorAll('.song').forEach((b) => { const on = b.dataset.uri === current?.uri; b.setAttribute('aria-current', String(on)); b.querySelector('.go').textContent = on && playing ? '재생 중' : '재생'; }); }
function setPlaying(x) { if (x !== playing) { playing = x; mark(); } }
function sizeEmbed() { const f = document.querySelector('.player iframe'); if (f) f.style.height = isTrack(current?.uri) ? '152px' : '352px'; }

// 재생을 누르면 그 곡의 그룹에 맞춘 옷으로 바로 갈아입힘
function play(s) {
  s = builtIn.find((q) => q.uri === s.uri) || s; // 검색 결과라도 목록에 있는 곡이면 그 노래의 색을 씀
  if (s.link) keep(s);
  current = s; playing = false; wantPlay = true; startedAt = performance.now(); dressedFor = ''; mark(); sizeEmbed();
  if (state.match && s.outfit) wear(s.outfit, s.colors);
  if (!player) { note('Spotify 재생기를 아직 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.'); return; }
  (player.loadEntity || player.loadUri).call(player, s.uri);
  setTimeout(() => { if (wantPlay && current === s) player.play(); }, 900);
}
function step(k) {
  const q = queue(); let i = q.findIndex((s) => s.uri === current?.uri);
  if (i < 0) { i = q.findIndex((s) => s.artist === current?.artist); i = i < 0 ? (k > 0 ? -1 : 0) : i - (k > 0 ? 1 : 0); }
  play(q[(i + k + q.length) % q.length]);
}
window.onSpotifyIframeApiReady = (api) => {
  $('#embed-wait').hidden = true;
  const first = current || builtIn[0];
  api.createController($('#embed'), { uri: first.uri, width: '100%', height: 152 }, (c) => {
    player = c; if (!current) { current = first; mark(); } sizeEmbed();
    c.addListener('ready', () => { sizeEmbed(); if (wantPlay) c.play(); });
    // Spotify 재생기 안의 재생 버튼을 눌렀거나 목록에서 다음 곡으로 넘어갔을 때도 옷을 맞춤
    c.addListener('playback_started', (e) => {
      const uri = e?.data?.playingURI || current?.uri; if (uri === dressedFor) return; dressedFor = uri;
      const song = queue().find((q) => q.uri === uri);
      if (song && isTrack(current?.uri)) { current = song; mark(); }
      if (state.match) { const x = song || current; wear(x?.outfit, x?.colors); }
    });
    c.addListener('playback_update', (e) => {
      // 곡이 끝나면 Spotify 는 position 이 duration 과 같은 신호를 두 번 보냄 (isPaused 는 false 그대로)
      const d = e?.data || {}, fresh = performance.now() - startedAt < 2500;
      const atEnd = d.duration > 0 && d.position >= d.duration - 60, old = isTrack(current?.uri) && d.playingURI && d.playingURI !== current.uri;
      if (fresh && (atEnd || old)) return; // 방금 넘어온 곡에 뒤늦게 도착한 앞 곡의 신호는 무시
      const ended = atEnd;
      if (typeof d.isPaused === 'boolean') setPlaying(!d.isPaused && !ended);
      if (!d.isPaused && d.position > 0) wantPlay = false;
      if (ended && state.autoNext && isTrack(current?.uri)) step(1);
    });
  });
};
function loadSpotify() {
  const s = document.createElement('script'); s.src = 'https://open.spotify.com/embed/iframe-api/v1'; s.async = true;
  s.onerror = () => { $('#embed-wait').textContent = 'Spotify에 연결하지 못했습니다. 인터넷 연결이나 학교망 차단을 확인하고 새로고침해 주세요.'; };
  document.body.append(s);
}
const parseLink = (x) => { const m = x.trim().match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?|spotify:)(track|playlist|album|artist)[/:]([A-Za-z0-9]{22})/); return m && { type: m[1], uri: `spotify:${m[1]}:${m[2]}`, url: `https://open.spotify.com/${m[1]}/${m[2]}` }; };
function typed() { // 검색창에 Spotify 링크를 붙여 넣으면 곡 추가로 넘어감
  const link = parseLink($('#q').value); $('#paste').hidden = !link; $('#songs').hidden = !!link; if (!link) songList();
}
async function submit(ev) {
  ev.preventDefault();
  const got = parseLink($('#q').value);
  if (!got) { $('#songs .song')?.click(); return; } // Enter: 첫 번째 결과 재생
  const mineToo = builtIn.find((s) => s.uri === got.uri);
  let title = { track: '추가한 곡', playlist: '추가한 재생목록', album: '추가한 앨범', artist: '추가한 가수' }[got.type];
  if (!mineToo) try { const r = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(got.url)}`); if (r.ok) title = (await r.json()).title || title; } catch { /* 제목 없이도 추가 */ }
  const outfit = $('#who').value, old = mine.find((s) => s.uri === got.uri);
  if (old) old.outfit = outfit; else if (!mineToo) mine.unshift({ title, uri: got.uri, outfit });
  store.set('mine', mine); $('#q').value = ''; typed(); play(mineToo || mine.find((s) => s.uri === got.uri));
}

// ---------- Spotify 전체 검색 (Client ID 를 연결했을 때) ----------
// 로그인은 비밀번호나 Client Secret 이 필요 없는 PKCE 방식이고, 계정 권한은 하나도 요청하지 않습니다.
const HOME = location.origin + location.pathname.replace(/index\.html$/, '');
const clientId = () => SPOTIFY_CLIENT_ID || store.get('clientId', '');
const linked = () => !!(clientId() && store.get('token', null));
let web = { q: '', items: null, error: '', hidden: 0 }, webTimer, webRun = 0;
const linkSearch = (q) => web.q === q && (web.items || web.error);
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function login() {
  const id = clientId(); if (!/^[0-9a-f]{32}$/i.test(id)) { note('Client ID 32자리를 먼저 붙여 넣어 주세요.'); return; }
  const verifier = b64(crypto.getRandomValues(new Uint8Array(48))), st = b64(crypto.getRandomValues(new Uint8Array(12)));
  store.set('login', { verifier, st });
  const challenge = b64(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier)));
  location.href = 'https://accounts.spotify.com/authorize?' + new URLSearchParams({ client_id: id, response_type: 'code', redirect_uri: HOME, state: st, code_challenge_method: 'S256', code_challenge: challenge });
}
async function tokenRequest(body) {
  const r = await fetch('https://accounts.spotify.com/api/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: clientId(), ...body }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.error || `HTTP ${r.status}`); e.code = j.error; throw e; }
  store.set('token', { access: j.access_token, refresh: j.refresh_token || body.refresh_token, until: Date.now() + (j.expires_in - 60) * 1000 });
}
async function finishLogin() {
  const u = new URLSearchParams(location.search); if (!u.has('state') || !(u.has('code') || u.has('error'))) return;
  const saved = store.get('login', null); history.replaceState(null, '', HOME); store.set('login', null);
  if (u.has('error')) { note('Spotify 로그인이 취소되었습니다. 설정에서 다시 시도할 수 있습니다.', true); return; }
  if (!saved || saved.st !== u.get('state')) { note('로그인 정보가 맞지 않습니다. 설정에서 다시 로그인해 주세요.', true); return; }
  try { await tokenRequest({ grant_type: 'authorization_code', code: u.get('code'), redirect_uri: HOME, code_verifier: saved.verifier }); note('Spotify 전체 검색을 연결했습니다. 아무 노래나 검색해 보세요.'); }
  catch (e) { console.warn(e); note('Spotify 연결에 실패했습니다. Client ID와 Redirect URI를 확인하고 다시 로그인해 주세요.', true); }
  account(); songList();
}
async function access() {
  let t = store.get('token', null);
  if (t.until < Date.now()) { await tokenRequest({ grant_type: 'refresh_token', refresh_token: t.refresh }); t = store.get('token', null); }
  return t.access;
}
function lookup(q) {
  clearTimeout(webTimer); const run = ++webRun;
  webTimer = setTimeout(async () => {
    const next = { q, items: null, error: '', hidden: 0 };
    try {
      const get = async () => fetch('https://api.spotify.com/v1/search?' + new URLSearchParams({ q, type: 'track', limit: '10' }), { headers: { Authorization: `Bearer ${await access()}` } });
      let r = await get();
      if (r.status === 401) { store.set('token', { ...store.get('token', {}), until: 0 }); r = await get(); }
      if (!r.ok) { const e = new Error(`HTTP ${r.status}`); e.code = r.status; throw e; }
      const all = (await r.json()).tracks?.items?.filter(Boolean) || [], ok = all.filter((t) => !t.explicit);
      next.hidden = all.length - ok.length;
      next.items = ok.map((t) => ({ title: t.name, by: t.artists.map((a) => a.name).join(', '), artist: t.artists[0]?.name, outfit: outfitFor(t.artists), uri: t.uri, link: t.external_urls?.spotify, cover: t.album?.images?.at(-1)?.url }));
    } catch (e) {
      console.warn(e);
      if (e.code === 'invalid_grant') { store.set('token', null); account(); }
      next.error = { invalid_grant: '로그인 기간이 끝났습니다. 설정에서 Spotify에 다시 로그인해 주세요.', 403: 'Spotify가 이 계정의 검색을 막았습니다. 개발자 앱의 사용자 목록과 Premium 구독을 확인해 주세요.', 429: '검색을 너무 많이 했습니다. 잠시 뒤 다시 검색해 주세요.' }[e.code] || 'Spotify 검색에 실패했습니다. 인터넷 연결을 확인하고 다시 검색해 주세요.';
    }
    if (run !== webRun) return; web = next; if ($('#q').value.trim() === q) songList();
  }, 350);
}
function webResults() {
  const raw = $('#q').value.trim(), ready = web.q === raw;
  const sec = songGroup('Spotify 검색 결과', '', '', ready && web.items ? web.items.map((s) => {
    const li = songRow(s, s.title), name = li.querySelector('.song > span'), by = document.createElement('small'); by.textContent = `${s.by}, ${byId[s.outfit].name}`; name.append(by);
    if (s.cover) { const a = document.createElement('a'), im = document.createElement('img'); a.href = s.link; a.target = '_blank'; a.rel = 'noopener'; a.title = 'Spotify에서 열기'; im.src = s.cover; im.alt = `${s.title} 앨범 표지, Spotify에서 열기`; im.width = im.height = 44; a.append(im); li.prepend(a); }
    return li;
  }) : []);
  const say = !ready ? '찾고 있습니다.' : web.error || (!web.items.length ? '검색 결과가 없습니다.' : '') || '';
  const more = ready && web.hidden ? `청소년에게 맞지 않는 표시(Explicit)가 있는 ${web.hidden}곡은 뺐습니다.` : '';
  for (const x of [say, more]) if (x) { const p = document.createElement('p'); p.className = 'small'; p.textContent = x; sec.append(p); }
  return sec;
}
function keep(s) { // 검색해서 튼 곡은 다음에 바로 찾을 수 있게 남겨 둠
  if (queue().some((q) => q.uri === s.uri)) return; mine.unshift({ title: s.title, by: s.by, artist: s.artist, outfit: s.outfit, uri: s.uri }); mine.length = Math.min(mine.length, 30); store.set('mine', mine);
}
function account() {
  $('#home').textContent = HOME; $('#cid').value = clientId(); $('#cid').readOnly = !!SPOTIFY_CLIENT_ID;
  $('#login').textContent = linked() ? '연결 끊기' : 'Spotify 로그인'; $('#linked').textContent = linked() ? '연결됨. 검색창에서 Spotify의 모든 곡을 찾을 수 있습니다.' : 'Premium 계정과 Spotify 개발자 앱의 Client ID가 필요합니다. 만드는 방법은 안내 문서에 있습니다.';
}

// ---------- 화면 조작 ----------
function sync() {
  $('#cam').textContent = state.camera ? '카메라 끄기' : '카메라 켜기'; $('#cam').setAttribute('aria-pressed', String(state.camera));
  for (const b of document.querySelectorAll('[data-view]')) { b.setAttribute('aria-pressed', String(b.dataset.view === state.view)); if (b.dataset.view === 'camera') b.disabled = !toon; }
  $('#count').hidden = !state.camera; $('#idle').hidden = state.camera;
}
const VIEWS = ['real', 'camera', 'character'];
function setView(x) {
  if (x === 'camera' && !toon) return; state.view = x; for (const d of dancers) d.on = d.prev = d.hands = null; sync();
  if (x === 'real' && state.camera) note('큰 화면에는 실제 모습이 그대로 나오고, 앞에서는 캐릭터가 옷을 입고 따라 춤춥니다.');
}
async function big() {
  const on = !document.body.classList.contains('big'); document.body.classList.toggle('big', on); $('#full').textContent = on ? '원래 크기' : '무대 크게';
  try { if (on) await document.documentElement.requestFullscreen(); else if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* 전체 화면이 막혀도 큰 무대는 유지 */ }
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('big')) { document.body.classList.remove('big'); $('#full').textContent = '무대 크게'; } });

$('#cam').onclick = () => (state.camera ? stopCamera() : startCamera());
document.querySelectorAll('[data-view]').forEach((b) => { b.onclick = () => setView(b.dataset.view); });
$('#full').onclick = big; $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
$('#find').onsubmit = submit; $('#q').oninput = typed;
$('#cid').onchange = (e) => { store.set('clientId', e.target.value.trim()); store.set('token', null); account(); };
$('#login').onclick = () => { if (linked()) { store.set('token', null); account(); songList(); } else { if (!SPOTIFY_CLIENT_ID) store.set('clientId', $('#cid').value.trim()); login(); } };
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText(HOME); $('#copy').textContent = '복사됨'; setTimeout(() => { $('#copy').textContent = '주소 복사'; }, 1500); } catch { getSelection().selectAllChildren($('#home')); } };
{ const g = (label, items) => { const x = document.createElement('optgroup'); x.label = label; x.append(...items); return x; };
  $('#who').append(g('이 그룹의 곡', ARTISTS.map((a) => new Option(`${a.ko} (${byId[a.outfit].name})`, a.outfit))), g('다른 가수의 곡', OUTFITS.map((o) => new Option(`${o.name}, ${o.mood}`, o.id)))); }
$('#people').value = state.people; $('#quality').value = state.quality; $('#mirror').checked = state.mirror; $('#match').checked = state.match; $('#auto').checked = state.autoNext;
const reload = () => { if (state.camera) loadPose().catch(() => {}); else { landmarker?.close?.(); landmarker = null; } };
$('#people').onchange = (e) => { state.people = +e.target.value; store.set('people', state.people); reload(); };
$('#quality').onchange = (e) => { state.quality = e.target.value; store.set('quality', state.quality); reload(); };
$('#mirror').onchange = (e) => { state.mirror = e.target.checked; store.set('mirror', state.mirror); dancers = []; };
$('#device').onchange = (e) => { state.deviceId = e.target.value; store.set('device', state.deviceId); if (state.camera) startCamera(); };
$('#match').onchange = (e) => { state.match = e.target.checked; store.set('match', state.match); if (state.match && current) wear(current.outfit, current.colors); };
$('#auto').onchange = (e) => { state.autoNext = e.target.checked; store.set('autoNext', state.autoNext); };
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (/^[1-8]$/.test(e.key)) wear(OUTFITS[e.key - 1].id);
  else if (e.key === 'PageDown') { e.preventDefault(); step(1); } else if (e.key === 'PageUp') { e.preventDefault(); step(-1); }
  else if (e.code === 'KeyF') big(); else if (e.code === 'KeyV') setView(VIEWS.filter((x) => x !== 'camera' || toon).find((x, i, a) => a[(i + a.length - 1) % a.length] === state.view)); else if (e.code === 'KeyC') $('#cam').click();
});
addEventListener('pagehide', stopStream);

hangers(); account(); songList(); wear(state.outfit.id); sync(); finishLogin(); loadSpotify(); requestAnimationFrame(frame);
