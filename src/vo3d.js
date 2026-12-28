// Source of lib/vo3d.js. Build: npx esbuild src/vo3d.js --bundle --minify --format=esm --legal-comments=eof --outfile=lib/vo3d.js (needs three@0.180.0).
// Vo in 3D: the app's own drawing (viewBox 42 x 42) given depth, plus the small things it works with.
// Only what is on the screen is drawn. See stage() for what the page can ask of it.
import * as T from "three";

const U = 0.1; // one unit of the drawing
const at = (x, y) => [(x - 21) * U, (19.5 - y) * U];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;

/* ---- the body: a soft pill and a tail, melted together ---- */
const body = (x, y, z) => {
  const dz = z * 1.14, qx = Math.max(Math.abs(x) - 0.4, 0), qy = Math.max(Math.abs(y) - 0.15, 0);
  const pill = Math.hypot(qx, qy, dz) - 1.4;
  const ax = -0.42, ay = -1.0, bx = -1.16, by = -2.06, az = 0.05;
  const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1);
  const tail = Math.hypot(x - mix(ax, bx, t), y - mix(ay, by, t), z - az) - mix(0.52, 0.1, t);
  const k = 0.32, h = Math.max(k - Math.abs(pill - tail), 0) / k;
  return Math.min(pill, tail) - h * h * k * 0.25;
};
const grad = (x, y, z, e = 0.004) => new T.Vector3(body(x + e, y, z) - body(x - e, y, z), body(x, y + e, z) - body(x, y - e, z), body(x, y, z + e) - body(x, y, z - e)).normalize();
const front = (x, y) => { let a = 0, b = 2; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; body(x, y, m) < 0 ? (a = m) : (b = m); } return a; };

/* long work is cut up, so that the page keeps scrolling while it is done */
let since = 0;
const breathe = async () => { if (performance.now() - since > 7) { await new Promise((ok) => setTimeout(ok)); since = performance.now(); } };

/** Surface nets over the field, then every point is pulled onto the surface: smooth from any side. */
async function skin(n) {
  const lo = [-2.1, -2.4, -1.5], size = [4.2, 4.2, 3], c = Math.max(...size) / n, d = size.map((s) => Math.ceil(s / c) + 1);
  const f = new Float32Array(d[0] * d[1] * d[2]), id = (i, j, k) => i + d[0] * (j + d[1] * k), P = (i, a) => lo[a] + i * c;
  for (let k = 0; k < d[2]; k++, await breathe()) for (let j = 0; j < d[1]; j++) for (let i = 0; i < d[0]; i++) f[id(i, j, k)] = body(P(i, 0), P(j, 1), P(k, 2));
  const pos = [], idx = [], cell = new Int32Array(f.length).fill(-1);
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < d[2] - 1; k++) for (let j = 0; j < d[1] - 1; j++, await breathe()) for (let i = 0; i < d[0] - 1; i++) {
    const v = []; for (let q = 0; q < 8; q++) v.push(f[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]);
    let x = 0, y = 0, z = 0, m = 0;
    for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]); x += mix(a & 1, b & 1, t); y += mix((a >> 1) & 1, (b >> 1) & 1, t); z += mix(a >> 2, b >> 2, t); m++; }
    if (!m) continue;
    const p = [P(i + x / m, 0), P(j + y / m, 1), P(k + z / m, 2)];
    for (let r = 0; r < 3; r++) { const g = grad(...p), s = body(...p); p[0] -= g.x * s; p[1] -= g.y * s; p[2] -= g.z * s; }
    cell[id(i, j, k)] = pos.length / 3; pos.push(...p);
  }
  const quad = (a, b, e, g, flip) => { if (a < 0 || b < 0 || e < 0 || g < 0) return; flip ? idx.push(a, e, b, b, e, g) : idx.push(a, b, e, b, g, e); };
  for (let k = 1; k < d[2] - 1; k++, await breathe()) for (let j = 1; j < d[1] - 1; j++) for (let i = 1; i < d[0] - 1; i++) {
    const s = f[id(i, j, k)] < 0;
    if (s !== f[id(i + 1, j, k)] < 0) quad(cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j - 1, k)], cell[id(i, j, k)], !s);
    if (s !== f[id(i, j + 1, k)] < 0) quad(cell[id(i - 1, j, k - 1)], cell[id(i, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], s);
    if (s !== f[id(i, j, k + 1)] < 0) quad(cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i - 1, j, k)], cell[id(i, j, k)], !s);
  }
  // the drawing's own shading: pale at the top left, amber at the foot, coral on the cheeks
  const nor = [], col = [], stops = [[0, "#ffebb8"], [0.34, "#fdcb62"], [0.7, "#f8b740"], [1, "#e08a1a"]].map(([a, h]) => [a, new T.Color(h)]), cheek = new T.Color("#ee7350"), c3 = new T.Color();
  for (let i = 0; i < pos.length; i += 3) {
    if (i % 600 === 0) await breathe();
    const [x, y, z] = pos.slice(i, i + 3), g = grad(x, y, z); nor.push(g.x, g.y, g.z);
    const t = clamp(Math.hypot(x + 0.75, y - 1.15) / 3.1, 0, 1), s = stops.findIndex(([a]) => a >= t) || 1, [a, ca] = stops[s - 1], [b, cb] = stops[s];
    c3.copy(ca).lerp(cb, (t - a) / (b - a));
    if (z > 0) for (const cx of [9.5, 32.5]) { const [ex, ey] = at(cx, 25.5), r = Math.hypot((x - ex) / 0.42, (y - ey) / 0.27); c3.lerp(cheek, 0.62 * (1 - T.MathUtils.smoothstep(r, 0.35, 1.25))); }
    col.push(c3.r, c3.g, c3.b);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); geo.setAttribute("normal", new T.Float32BufferAttribute(nor, 3)); geo.setAttribute("color", new T.Float32BufferAttribute(col, 3)); geo.setIndex(idx);
  return geo;
}

const gloss = (color, more = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.14, ...more });

/** A stroke of the face, laid on the body. */
function stroke(q, r, mat) {
  const p = []; for (let i = 0; i <= 18; i++) { const t = i / 18, a = (1 - t) ** 2, b = 2 * t * (1 - t), c = t * t, [x, y] = at(a * q[0] + b * q[2] + c * q[4], a * q[1] + b * q[3] + c * q[5]); p.push(new T.Vector3(x, y, front(x, y) + 0.015)); }
  const g = new T.Group(), curve = new T.CatmullRomCurve3(p);
  g.add(new T.Mesh(new T.TubeGeometry(curve, 28, r, 12), mat));
  for (const e of [p[0], p.at(-1)]) { const s = new T.Mesh(new T.SphereGeometry(r, 14, 10), mat); s.position.copy(e); g.add(s); }
  return g;
}

let hide;
async function makeVo(fine) {
  const vo = new T.Group(), hop = new T.Group(), dark = new T.MeshPhysicalMaterial({ color: "#241500", roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05 });
  hop.position.y = -1.55; const inner = new T.Group(); inner.position.y = 1.55; hop.add(inner); vo.add(hop);
  inner.add(new T.Mesh(await (hide ??= skin(fine ? 88 : 60)), new T.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.36, clearcoat: 1, clearcoatRoughness: 0.16, emissive: "#8a4a00", emissiveIntensity: 0.3 })));
  const open = new T.Group(), smile = new T.Group(), white = new T.MeshBasicMaterial({ color: "#fff" }), eyes = [];
  for (const cx of [15, 27]) {
    const [x, y] = at(cx, 19), eye = new T.Group(), ball = new T.Mesh(new T.SphereGeometry(1, 28, 20), dark), dot = new T.Mesh(new T.SphereGeometry(0.075, 14, 10), white);
    ball.scale.set(0.25, 0.34, 0.12); dot.position.set(0.085, 0.13, 0.105); dot.scale.z = 0.5;
    eye.add(ball, dot); eye.position.set(x, y, front(x, y)); eye.quaternion.setFromUnitVectors(new T.Vector3(0, 0, 1), grad(x, y, front(x, y))); eye.userData = { x, y }; eyes.push(eye); open.add(eye);
  }
  smile.add(stroke([12, 20.5, 15, 16, 18, 20.5], 0.1, dark), stroke([24, 20.5, 27, 16, 30, 20.5], 0.1, dark));
  const mouths = { calm: [16, 26, 21, 30, 26, 26], ask: [18.4, 27.1, 21, 30.4, 23.6, 27.1], work: [17, 27, 21, 29, 25, 27], happy: [15, 25, 21, 32, 27, 25] };
  for (const k in mouths) { mouths[k] = stroke(mouths[k], 0.1, dark); mouths[k].visible = k === "calm"; inner.add(mouths[k]); }
  smile.visible = false; inner.add(open, smile);
  return { vo, hop, inner, open, smile, eyes, mouths };
}

/* ---- the things it works with ---- */
function rounded(w, h, r) { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
const solid = (shape, depth, bevel, mat) => { const g = new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 8, curveSegments: 24 }); g.translate(0, 0, -depth / 2); return new T.Mesh(g, mat); };
const line = (pts, r, mat) => { const g = new T.Group(), v = pts.map(([x, y]) => new T.Vector3(x, y, 0)); for (let i = 1; i < v.length; i++) { const a = v[i - 1], b = v[i], m = new T.Mesh(new T.CapsuleGeometry(r, a.distanceTo(b), 8, 18), mat); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.clone().sub(a).normalize()); g.add(m); } return g; };

function makeProps() {
  const lilac = gloss("#a88ae6"), honey = gloss("#f6b13a"), paper = gloss("#ffffff", { emissive: "#fff3e0", emissiveIntensity: 0.16 }), plum = gloss("#4a3b6b"), coral = gloss("#ee6a46");
  const lens = new T.Group(), hoop = new T.Mesh(new T.TorusGeometry(0.62, 0.13, 22, 64), lilac), glass = new T.Mesh(new T.CircleGeometry(0.6, 48), new T.MeshPhysicalMaterial({ color: "#e8dcff", transparent: true, opacity: 0.22, roughness: 0.05, clearcoat: 1 })), grip = line([[0.52, -0.52], [1.05, -1.05]], 0.15, honey);
  lens.add(hoop, glass, grip); lens.position.set(-0.2, 0.2, 0);
  const s = new T.Shape(); [[-0.62, 0.95], [-0.62, -0.78], [-0.2, -0.4], [0.08, -1.02], [0.42, -0.86], [0.15, -0.26], [0.7, -0.2]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const arrow = solid(s, 0.16, 0.1, paper);
  const key = new T.Group(), cap = solid(rounded(1.25, 1.25, 0.3), 0.3, 0.13, honey), foot = solid(rounded(1.5, 1.5, 0.34), 0.12, 0.1, plum), letter = new T.Group();
  letter.add(line([[-0.27, -0.33], [0, 0.35], [0.27, -0.33]], 0.065, plum), line([[-0.16, -0.1], [0.16, -0.1]], 0.055, plum)); letter.position.z = 0.29; cap.add(letter); cap.position.z = 0.32; key.add(foot, cap); key.userData.cap = cap;
  const toggle = new T.Group(), track = gloss("#6a5c86"), knob = new T.Mesh(new T.SphereGeometry(0.44, 36, 26), paper); knob.scale.z = 0.62; knob.position.set(-0.45, 0, 0.26);
  toggle.add(solid(rounded(2, 1.08, 0.53), 0.16, 0.1, track), knob); toggle.userData = { knob, track, off: new T.Color("#6a5c86"), on: new T.Color("#f6b13a") };
  const tick = new T.Group(), coin = new T.Mesh(new T.CylinderGeometry(0.82, 0.82, 0.26, 64), coral), rim = new T.Mesh(new T.TorusGeometry(0.8, 0.13, 18, 64), coral); coin.rotation.x = Math.PI / 2; const mark = line([[-0.34, 0.0], [-0.08, -0.28], [0.38, 0.28]], 0.095, paper); mark.position.z = 0.16; tick.add(coin, rim, mark);
  return [lens, arrow, key, toggle, tick].map((o) => { const g = new T.Group(); g.add(o); g.scale.setScalar(0.0001); g.visible = false; return { g, o, s: 0, v: 0, on: false, t: 0 }; });
}
// where they stand around Vo: on a wide stage, and on a narrow one
const WIDE = [[-6.6, 0.75, 0.28], [-3.75, -0.65, 0.22], [3.65, -0.95, -0.24], [6.6, 0.1, -0.26], [4.1, 1.5, -0.14]];
const TIGHT = [[-2.65, 1.5, 0.28], [-2.65, -1.05, 0.22], [2.6, -1.15, -0.24], [2.6, 1.45, -0.26], [0.2, 2.62, 0]];

/** Soft boxes for the reflections: no picture to download. */
function studio(renderer) {
  const s = new T.Scene(), box = (c, i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new T.Color("#8d7f96"); box("#fff4dc", 7, 9, 5, -3, 7, 5); box("#c9b0ff", 5, 3, 7, 9, 1, 1); box("#ffb089", 3, 5, 3, -8, -3, 2); box("#ffffff", 3, 8, 1.2, 0, 3, 9);
  const p = new T.PMREMGenerator(renderer), t = p.fromScene(s, 0.03).texture; p.dispose(); return t;
}

/**
 * A stage in a canvas. `props`: with the small things around it. Returns what the page can do:
 * look(x, y) in window pixels, mood(name), hop(), show(n) the first n things, enter(0..1).
 */
export async function stage(canvas, { props = false, zoom = 1, still = false } = {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.12;
  const small = innerWidth < 760, scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 0.1, 80);
  await breathe(); scene.environment = studio(renderer); await breathe(); scene.environmentIntensity = 0.62;
  const sun = new T.DirectionalLight("#fff1d6", 2.1), rim = new T.DirectionalLight("#b79bff", 3.2), low = new T.DirectionalLight("#ff9d6b", 0.7);
  sun.position.set(-3, 5, 6); rim.position.set(4, 3, -5); low.position.set(-4, -4, 3); scene.add(sun, rim, low);
  const me = await makeVo(!small), things = props ? makeProps() : [], world = new T.Group(); world.add(me.vo, ...things.map((t) => t.g)); scene.add(world);
  const s = { yaw: 0, pitch: 0, vy: 0, vp: 0, ty: 0, tp: 0, hop: 0, vh: 0, lift: 0, vl: 0, enter: 1, blink: 2.4, mood: "calm", gaze: [0, 0] };
  let visible = false, last = 0, spots = WIDE, W = 0, H = 0;

  const fit = () => {
    const r = canvas.getBoundingClientRect(); if (!r.width || (Math.round(r.width) === W && Math.round(r.height) === H)) return;
    W = Math.round(r.width); H = Math.round(r.height);
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.6 : 1.8)); renderer.setSize(W, H, false);
    const a = W / H; cam.aspect = a; spots = a > 2.2 ? WIDE : TIGHT;
    const high = props ? (spots === WIDE ? 5.6 : 7.2) : 4.9 / zoom, wide = props ? (spots === WIDE ? 16.4 : 8.3) : 4.6 / zoom;
    cam.position.set(0, 0, Math.max(high, wide / a) / 2 / Math.tan((13 * Math.PI) / 180)); cam.updateProjectionMatrix();
    things.forEach((t, i) => t.g.position.set(spots[i][0], spots[i][1], 0));
  };
  const spring = (x, v, to, k, c, dt) => { v += (k * (to - x) - c * v) * dt; return [x + v * dt, v]; };

  function step(dt, now) {
    [s.yaw, s.vy] = spring(s.yaw, s.vy, s.ty, 70, 13, dt); [s.pitch, s.vp] = spring(s.pitch, s.vp, s.tp, 70, 13, dt);
    [s.hop, s.vh] = spring(s.hop, s.vh, 0, 190, 11, dt); s.vl -= 26 * dt; s.lift += s.vl * dt; if (s.lift < 0) { if (s.vl < -2.4) s.vh += s.vl * 0.55; s.lift = 0; s.vl = 0; }
    const breath = still ? 0 : Math.sin(now * 1.7) * 0.012;
    me.hop.scale.set(1 - s.hop * 0.42 - breath, 1 + s.hop + breath, 1 - s.hop * 0.42 - breath);
    me.vo.position.y = s.lift - (1 - s.enter) * 3.4 + (props && spots === WIDE ? 0.12 : 0);
    me.vo.rotation.set(s.pitch, s.yaw, -s.yaw * 0.1 + (1 - s.enter) * 0.5);
    s.blink -= dt; if (s.blink < -0.13) s.blink = 2.2 + ((now * 7.3) % 2.6);
    const lid = s.blink < 0 && !still ? 0.1 : s.mood === "ask" ? 1.14 : s.mood === "work" ? 0.84 : 1;
    s.gaze[0] += (clamp(s.ty * 0.2, -0.13, 0.13) - s.gaze[0]) * Math.min(1, dt * 12); s.gaze[1] += (clamp(-s.tp * 0.2, -0.1, 0.1) - s.gaze[1]) * Math.min(1, dt * 12);
    for (const e of me.eyes) { const x = e.userData.x + s.gaze[0], y = e.userData.y + s.gaze[1]; e.position.set(x, y, front(x, y)); e.scale.y += (lid - e.scale.y) * Math.min(1, dt * 38); }
    things.forEach((t, i) => {
      [t.s, t.v] = spring(t.s, t.v, t.on ? 1 : 0, 120, t.on ? 11 : 20, dt); t.t = t.on ? t.t + dt : 0;
      const k = Math.max(t.s, 0) * (spots === WIDE ? 1 : 0.82); t.g.visible = k > 0.01; t.g.scale.setScalar(Math.max(k, 0.0001));
      const f = still ? 0 : now * 0.9 + i * 1.7;
      t.g.position.y = spots[i][1] + Math.sin(f) * 0.09 - (1 - t.s) * 0.5; t.g.rotation.set(-0.16 + Math.sin(f * 0.8) * 0.08, spots[i][0] > 0 ? -0.42 + Math.cos(f * 0.7) * 0.1 : 0.42 + Math.cos(f * 0.7) * 0.1, spots[i][2] + (1 - t.s) * 1.4);
      const press = Math.exp(-(((t.t - 0.62) / 0.09) ** 2)); // each does its one thing just after it lands
      if (i === 1) t.o.position.set(-press * 0.12, press * 0.16, -press * 0.3);
      if (i === 2) t.o.userData.cap.position.z = 0.32 - press * 0.2;
      if (i === 3) { const u = t.o.userData, q = T.MathUtils.smoothstep(t.t, 0.45, 0.72); u.knob.position.x = mix(-0.45, 0.45, q); u.track.color.copy(u.off).lerp(u.on, q); }
      if (i === 4) t.o.rotation.y = (1 - T.MathUtils.smoothstep(t.t, 0, 0.7)) * -5;
    });
  }
  function draw(ms) {
    if (!visible) return; requestAnimationFrame(draw);
    let dt = Math.min((ms - last) / 1000 || 0.016, 0.06); last = ms; fit();
    for (; dt > 0; dt -= 0.012) step(Math.min(dt, 0.012), ms / 1000);
    renderer.render(scene, cam);
  }
  fit(); await renderer.compileAsync(scene, cam);
  new IntersectionObserver(([x]) => { const on = x.isIntersecting; if (on && !visible) { visible = true; last = performance.now(); requestAnimationFrame(draw); } visible = on; }, { rootMargin: "80px" }).observe(canvas);
  const api = {
    look(x, y) { const r = canvas.getBoundingClientRect(), dx = (x - r.x - r.width / 2) / Math.max(innerWidth * 0.42, 1), dy = (y - r.y - r.height / 2) / Math.max(innerHeight * 0.55, 1); s.ty = clamp(dx, -1, 1) * 0.55; s.tp = clamp(dy, -1, 1) * 0.42; },
    mood(m) { if (m === s.mood) return; s.mood = m; for (const k in me.mouths) me.mouths[k].visible = k === m; me.open.visible = m !== "happy"; me.smile.visible = m === "happy"; if (!still) s.vh -= 1.9; },
    hop(v = 7) { if (s.lift < 0.05) { s.vh -= 2.2; s.vl = v; } },
    show(n) { things.forEach((t, i) => (t.on = i < n)); },
    enter(v) { s.enter = clamp(v, 0, 1); },
  };
  return api;
}
