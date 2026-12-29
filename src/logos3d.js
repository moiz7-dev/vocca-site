// The AI logos of the first screen, as small 3D tiles. Bundled into lib/vo3d.js (see 3d.js).
// The camera is set so that one unit is one pixel of the page: the page says where things are, in pixels.
import * as T from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { studio, breathe } from "./vo3d.js";

const mix = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ease = (t) => t * t * (3 - 2 * t);
// file, tile colour; the logos keep the colours of their own files
const LOGOS = [["claude", "#fffdf9"], ["openai", "#fffdf9"], ["gemini", "#fffdf9"], ["grok", "#17131f"], ["deepseek", "#fffdf9"], ["mistral", "#fffdf9"], ["ollama", "#fffdf9"], ["groq", "#f55036"], ["openrouter", "#17131f"]];

function tile() {
  const s = new T.Shape(), a = 0.44, r = 0.2;
  s.moveTo(-a + r, -a); s.lineTo(a - r, -a); s.quadraticCurveTo(a, -a, a, -a + r); s.lineTo(a, a - r); s.quadraticCurveTo(a, a, a - r, a); s.lineTo(-a + r, a); s.quadraticCurveTo(-a, a, -a, a - r); s.lineTo(-a, -a + r); s.quadraticCurveTo(-a, -a, -a + r, -a);
  const g = new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 6, curveSegments: 14 });
  g.translate(0, 0, -0.05); return g;
}

/** Gemini is one shape under three washes of colour: they are painted once and laid over the shape. */
async function wash(text) {
  const img = new Image(); img.src = "data:image/svg+xml," + encodeURIComponent(text); await img.decode();
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = "#3186ff"; g.fillRect(0, 0, 256, 256); g.drawImage(img, 0, 0, 256, 256);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.repeat.set(1 / 24, 1 / 24); return t;
}

async function logo(name) {
  const text = await (await fetch(`media/ai/${name}.svg`)).text(), group = new T.Group();
  const paths = new SVGLoader().parse(text.replace(/url\([^)]*\)/g, "none")).paths, map = name === "gemini" ? await wash(text) : null;
  for (const p of map ? paths.slice(0, 1) : paths) {
    const color = new T.Color(map ? "#fff" : p.userData.style.fill), flat = (k) => new T.MeshBasicMaterial({ color: color.clone().multiplyScalar(k), map, side: T.DoubleSide, toneMapped: false });
    group.add(new T.Mesh(new T.ExtrudeGeometry(SVGLoader.createShapes(p), { depth: 1.5, bevelEnabled: false, curveSegments: 10 }), [flat(1), flat(0.72)]));
  }
  const k = 0.66 / 24, face = new T.Group(), both = new T.Group(); group.scale.set(k, -k, k); group.position.set(-0.33, 0.33, 0.1);
  face.add(group); const rear = face.clone(); rear.rotation.y = Math.PI; both.add(face, rear); return both; // on both sides, for when it turns
}

function shade() {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d"), r = g.createRadialGradient(64, 64, 8, 64, 64, 64);
  r.addColorStop(0, "rgba(70,35,0,.42)"); r.addColorStop(0.55, "rgba(70,35,0,.16)"); r.addColorStop(1, "rgba(70,35,0,0)"); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, toneMapped: false });
}

/**
 * `where()` gives, in pixels of the canvas: `home` [x, y], where the tiles go when they are drawn in, and `spots`, one
 * [x, y, size] for each. The page shows pictures of the same tiles until this is ready (media/ai/tiles.webp, made with
 * still()). begin(dy) starts from that very pose, each dy pixels lower, and wakes up from there: nobody sees the change.
 * Also: pull(0..1) draws them all home, and point(x, y) is the pointer.
 */
export async function logos(canvas, where) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = T.NeutralToneMapping; renderer.toneMappingExposure = 1.1;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(6, 1, 1000, 40000), tan = Math.tan((3 * Math.PI) / 180); // far away and zoomed in: a tile looks the same wherever it stands, as its picture does
  await breathe(); scene.environment = studio(renderer); scene.environmentIntensity = 0.7; await breathe();
  const sun = new T.DirectionalLight("#fff6e6", 2.3), rim = new T.DirectionalLight("#ffd9a8", 1.1); sun.position.set(-3, 5, 7); rim.position.set(4, 2, -4); scene.add(sun, rim);
  const box = tile(), dark = shade(), plane = new T.PlaneGeometry(1, 1);
  const things = await Promise.all(LOGOS.map(async ([name, color], i) => {
    const g = new T.Group(), body = new T.Group(), s = new T.Mesh(plane, dark);
    body.add(new T.Mesh(box, new T.MeshPhysicalMaterial(color === "#17131f" ? { color, roughness: 0.6, envMapIntensity: 0.45 } : { color, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25 })), await logo(name));
    s.scale.set(1.7, 1.5, 1); s.position.set(0.05, -0.3, -0.6); s.renderOrder = -1; g.add(s, body); scene.add(g);
    return { g, body, dy: 0, side: i % 2 || i === 8 ? -0.3 : 0.3, tx: 0, ty: 0, near: 0, turn: 0, i };
  }));
  let W = 0, H = 0, last = 0, begun = Infinity, visible = false, empty = false, pulled = 0, next = 3.2, who = 0; const mouse = [-1e4, -1e4];
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || (w === W && h === H)) return; W = w; H = h; renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8)); renderer.setSize(W, H, false); cam.aspect = W / H; cam.position.z = H / 2 / tan; cam.updateProjectionMatrix(); };

  function step(dt, now) {
    const { home, spots } = where(), age = now - begun, wake = ease(clamp((age - 0.9) / 1.6, 0, 1)), r = canvas.getBoundingClientRect();
    if (age > next) { next = age + 1.7; who = (who + 4) % things.length; things[who].turn = 1; } // one after another, each takes a turn
    for (const t of things) {
      const { i, g, body } = t, [x, y, size] = spots[i], k = 1 - ease(clamp(pulled * 1.75 - i * 0.085, 0, 1)), f = now * 0.8 + i * 2.1;
      const px = mix(home[0], x + Math.sin(f * 0.7) * size * 0.05 * wake, k), py = mix(home[1], y + mix(t.dy, Math.sin(f) * size * 0.09, wake), k) - Math.sin(k * Math.PI) * 60;
      const dx = mouse[0] - r.x - px, dy = mouse[1] - r.y - py, close = Math.exp(-(dx * dx + dy * dy) / (size * size * 2.4)) * wake;
      t.near += (close - t.near) * Math.min(1, dt * 9); t.tx += (clamp(dy / 500, -0.5, 0.5) - t.tx) * Math.min(1, dt * 5); t.ty += (clamp(dx / 700, -0.5, 0.5) - t.ty) * Math.min(1, dt * 5);
      t.turn = Math.max(0, t.turn - dt / 1.1); const spin = ease(1 - t.turn);
      g.position.set(px - W / 2 - dx * t.near * 0.14, H / 2 - py + dy * t.near * 0.14, i * 4);
      g.scale.setScalar(Math.max(size * clamp(k * 1.25, 0, 1) * (1 + t.near * 0.16 + Math.sin(t.turn * Math.PI) * 0.12), 0.001)); g.visible = k > 0.015;
      const turned = (x > W / 2 ? -0.3 : 0.3) * Math.min(1, Math.abs(x - W / 2) / 300) + t.ty + Math.cos(f * 0.8) * 0.16;
      body.rotation.set((t.tx + Math.sin(f * 0.9) * 0.14) * wake, mix(t.side, turned, wake) + spin * Math.PI * 2 + (1 - k) * 2.4, (i % 2 ? 1 : -1) * 0.12 + (1 - k) * 1.2);
    }
  }
  function draw(ms) {
    if (!visible) return; requestAnimationFrame(draw);
    const now = ms / 1000; let dt = Math.min(now - last, 0.05); last = now; fit();
    if (pulled >= 1 && empty) return;
    for (; dt > 0; dt -= 0.012) step(Math.min(dt, 0.012), now);
    renderer.render(scene, cam); empty = pulled >= 1;
  }
  fit(); await renderer.compileAsync(scene, cam);
  const watch = new IntersectionObserver(([x]) => { const on = x.isIntersecting; if (on && !visible) { visible = true; last = performance.now() / 1000; requestAnimationFrame(draw); } visible = on; });
  return {
    pull(v) { pulled = clamp(v, 0, 1); }, point(x, y) { mouse[0] = x; mouse[1] = y; },
    begin(dy) { things.forEach((t, i) => (t.dy = dy[i] ?? 0)); begun = last = performance.now() / 1000; fit(); step(0.001, begun); renderer.render(scene, cam); watch.observe(canvas); },
    /** One tile as it stands in the pictures, 1.3 times its size around it and without its shade (site.css draws that), as a PNG of n x n. */
    still(i, n) {
      fit(); begun = 1e9; step(0.001, 0); things.forEach((t) => (t.g.visible = t.i === i));
      const [x, y, size] = where().spots[i], a = size * 1.3; dark.visible = false; cam.setViewOffset(W, H, x - a / 2, y - a / 2, a, a); renderer.setPixelRatio(1); renderer.setSize(n, n, false); renderer.render(scene, cam);
      const out = canvas.toDataURL(); cam.clearViewOffset(); dark.visible = true; W = 0; return out;
    },
  };
}
