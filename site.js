(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---- Vo, as drawn in the app ---- */
const MOUTH = { calm: "M16 26 Q21 30 26 26", listening: "M19 26.5 Q21 30.5 23 26.5", think: "M18 28 Q21 28 24 28", work: "M17 27 Q21 29 25 27", ask: "M19 27 Q21 31 23 27", happy: "M15 25 Q21 32 27 25" };
let drawn = 0;
const vo = (mood, n = ++drawn) => `<svg class="vo" data-mood="${mood}" viewBox="0 0 42 42" aria-hidden="true"><defs><radialGradient id="b${n}" cx="32%" cy="22%" r="95%"><stop offset="0" stop-color="#ffedbf"/><stop offset=".36" stop-color="#f9c65c"/><stop offset=".7" stop-color="#f6b94a"/><stop offset="1" stop-color="#d9891c"/></radialGradient><linearGradient id="r${n}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7a4a00" stop-opacity=".4"/></linearGradient></defs><g class="vo-rip"><path d="M0 13 Q-4 19.5 0 26"/><path d="M42 13 Q46 19.5 42 26"/></g><g class="vo-bob"><g class="vo-body"><path d="M11 33 L9 41 L20 34 Z" fill="url(#b${n})"/><rect x="3" y="4" width="36" height="31" rx="14" fill="url(#b${n})"/><rect x="3.6" y="4.6" width="34.8" height="29.8" rx="13.4" fill="none" stroke="url(#r${n})" stroke-width="1.2"/><ellipse cx="13" cy="10" rx="6.5" ry="2.8" fill="#fff6dd" opacity=".75" transform="rotate(-12 13 10)"/><g class="vo-cheeks"><ellipse cx="9.5" cy="25.5" rx="3" ry="1.8"/><ellipse cx="32.5" cy="25.5" rx="3" ry="1.8"/></g><g class="vo-eyes"><g class="eye-open"><ellipse cx="15" cy="19" rx="2.6" ry="3.4"/><ellipse cx="27" cy="19" rx="2.6" ry="3.4"/><circle class="glint" cx="15.9" cy="17.6" r=".9"/><circle class="glint" cx="27.9" cy="17.6" r=".9"/></g><path class="eye-happy" d="M12 20.5 Q15 16 18 20.5 M24 20.5 Q27 16 30 20.5"/></g><path class="vo-mouth" d="${MOUTH[mood]}"/></g></g><g class="vo-orbit"><circle cx="21" cy="-1" r="1.6"/><circle cx="27" cy="2" r="1.6"/><circle cx="15" cy="2" r="1.6"/></g></svg>`;
const mood = (holder, m) => {
  const v = $(".vo", holder);
  if (!v || v.dataset.mood === m) return;
  v.dataset.mood = m;
  $(".vo-mouth", v).setAttribute("d", MOUTH[m]);
  if (!calm) $(".vo-body", v).animate([{ transform: "scale(1)" }, { transform: "scale(1.08,.9)", offset: .3 }, { transform: "scale(.95,1.06)", offset: .65 }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
};

$$("[data-vo]").forEach((e) => (e.innerHTML = vo(e.dataset.vo)));

const links = $("#links"), menu = $("#menu");
const openMenu = (on) => { links.classList.toggle("open", on); menu.setAttribute("aria-expanded", on); };
menu.onclick = () => openMenu(!links.classList.contains("open"));
if (!$(".hero")) return;

/* ---- small drawings ---- */
$("#cal").innerHTML = Array.from({ length: 20 }, (_, i) => `<i class="${{ 1: "x", 6: "y", 8: "z", 12: "x", 14: "y", 17: "z" }[i] ?? ""}"></i>`).join("");
$("#wave").innerHTML = "<i></i>".repeat(innerWidth < 640 ? 34 : 64);



/* ---- things to press ---- */
/* the Windows box, to practise on */
const ss = $("#ss");
const box = (n, text, m) => { ss.dataset.step = n; $("#ss-said").textContent = text ?? ""; if (m) mood($(".ss2 [data-vo]"), m); };
$("#ss-more").onclick = () => { box(1); $("#ss-run").focus({ preventScroll: true }); };
$("#ss-run").onclick = () => { box(2, "That is all. The real installer opens now, and Windows does not ask again for this file.", "happy"); $("#ss-again").focus({ preventScroll: true }); };
$("#ss-no").onclick = () => { box(2, "Closed, and nothing was started. You can open the installer again whenever you like.", "calm"); $("#ss-again").focus({ preventScroll: true }); };
$("#ss-again").onclick = () => { box(0); $("#ss-more").focus({ preventScroll: true }); };
$$("[data-copy]").forEach((b) => (b.onclick = () => navigator.clipboard.writeText($(`#${b.dataset.copy}`).textContent).then(() => { b.textContent = "Copied"; setTimeout(() => (b.textContent = "Copy"), 1600); }).catch(() => getSelection().selectAllChildren($(`#${b.dataset.copy}`)))));
/* after a press on Download, a word about what Windows will ask */
const got = $("#got");
$$('a[href$="setup.exe"]').forEach((a) => a.addEventListener("click", () => { got.hidden = false; }));
$("#got-x").onclick = () => { got.hidden = true; };
$("a", got).onclick = () => { got.hidden = true; };



const ring = $("#cring rect"), LINE = "Press “Send” in Mail: sends the message";
let clock = 0, left = 5;
const card = (title, text, face, done) => { $("#card-title").textContent = title; $("#card-text").textContent = text; mood($("#card-vo"), face); $("#card-no").hidden = done; $("#card-yes").textContent = done ? "Play again" : "Do it now"; if (done) { clearInterval(clock); clock = 0; ring.style.transition = "none"; ring.style.strokeDashoffset = 100; } };
const count = () => {
  clearInterval(clock); left = 5; card(LINE, "Runs in 5 s unless you stop it", "ask", false);
  ring.style.transition = "none"; ring.style.strokeDashoffset = 0; ring.getBoundingClientRect();
  ring.style.transition = "stroke-dashoffset 5s linear"; ring.style.strokeDashoffset = 100;
  clock = setInterval(() => { left--; left ? ($("#card-text").textContent = `Runs in ${left} s unless you stop it`) : card("Sent", "The countdown ended, so the message went out.", "happy", true); }, 1000);
};
$("#card-no").onclick = () => card("Stopped", "Nothing was sent.", "calm", true);
$("#card-yes").onclick = () => clock ? card("Sent", "You pressed Do it now.", "happy", true) : count();

const caps = [$("#esc1"), $("#esc2")], said = $("#esc-said");
let last = 0;
const esc = () => {
  const now = performance.now(), second = now - last < 900;
  last = second ? 0 : now;
  caps[second ? 1 : 0].classList.add("down");
  said.textContent = second ? "Stopped. That is all it takes." : "Once more.";
  if (second && clock) card("Stopped", "You pressed Esc twice. Nothing was sent.", "calm", true);
  setTimeout(() => { if (second || last === now) { caps.forEach((c) => c.classList.remove("down")); if (!second) said.textContent = "Press Esc twice. Go on, try it."; } }, second ? 500 : 900);
};
caps.forEach((c) => (c.onclick = esc));
addEventListener("keydown", (e) => { if (e.key === "Escape" && !e.repeat) { openMenu(false); esc(); } });

$("#only").onclick = (e) => { const b = e.currentTarget, on = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", on); $(".sw", b).classList.toggle("on", on); $("#desk").dataset.only = on ? 1 : 0; };
const clip = $("#clip");
$("#tabs").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; $$("#tabs button").forEach((x) => x.setAttribute("aria-pressed", x === b)); clip.poster = `media/${b.dataset.clip}.jpg`; clip.src = `media/${b.dataset.clip}.mp4`; clip.play().catch(() => {}); };
/* films play only while they are looked at, and load only when they are near */
$$("video").forEach((v) => {
  const load = () => { if (v.src) return; v.src = innerWidth < 900 && v.dataset.small ? v.dataset.small : v.dataset.src; };
  new IntersectionObserver(([x], o) => { if (x.isIntersecting) { load(); o.disconnect(); } }, { rootMargin: "600px" }).observe(v);
  if (calm) v.controls = true;
  else new IntersectionObserver(([x]) => { if (x.isIntersecting) { load(); v.play().catch(() => (v.controls = true)); } else v.pause(); }, { threshold: .35 }).observe(v);
});
/* the real recordings: one after the other, or the one that is picked */
const take = $("#take"), takes = $$(".takes button"), told = {
  book: take.getAttribute("aria-label"),
  settings: "Screen recording: Vocca switches dark mode on and sounds off.",
  show: "Screen recording: Vocca writes the steps for booking a check-up and numbers each place on the form.",
};
const showTake = (b) => {
  const n = b.dataset.take;
  takes.forEach((x) => x.setAttribute("aria-pressed", x === b));
  take.poster = `media/real-${n}.jpg`; take.setAttribute("aria-label", told[n]);
  take.src = `media/real-${n}${innerWidth < 900 ? "-720" : ""}.mp4`;
  if (!calm) take.play().catch(() => {});
};
takes.forEach((b) => (b.onclick = () => showTake(b)));
if (!calm) {
  take.onended = () => showTake(takes[(takes.findIndex((b) => b.getAttribute("aria-pressed") === "true") + 1) % takes.length]);
  take.ontimeupdate = () => ($("#take-bar").style.transform = `scaleX(${take.duration ? take.currentTime / take.duration : 0})`);
}
$("#code").onclick = async (e) => { const b = e.currentTarget; try { await navigator.clipboard.writeText("VOCCALAUNCH100"); b.textContent = "Copied"; setTimeout(() => (b.textContent = "VOCCALAUNCH100"), 1200); } catch {} };
const track = $("#track"), step = (d) => track.scrollBy({ left: d * 340, behavior: "smooth" });
$("#prev").onclick = () => step(-1); $("#next").onclick = () => step(1);
let foc = 1450;
if (!calm) setInterval(() => { foc = foc > 1 ? foc - 1 : 1500; $("#foc").textContent = `${foc / 60 | 0}:${String(foc % 60).padStart(2, "0")}`; }, 1000);
/* the big Vo looks at the pointer */
const eyes = $("#giant .vo-eyes");
if (!calm) addEventListener("pointermove", (e) => { const r = $("#giant").getBoundingClientRect(); if (r.top > innerHeight || r.bottom < 0) return; const x = e.clientX - r.x - r.width / 2, y = e.clientY - r.y - r.height / 2, d = Math.hypot(x, y) || 1, k = Math.min(1, d / 300); eyes.style.transform = `translate(${x / d * 3.4 * k}px,${y / d * 2.6 * k}px)`; }, { passive: true });

/* the pictures of the films wait until someone comes near: the first screen goes first */
const near = new IntersectionObserver((all) => all.forEach((x) => { if (!x.isIntersecting) return; near.unobserve(x.target); if (!x.target.getAttribute("poster")) x.target.poster = x.target.dataset.poster; }), { rootMargin: "150% 0px" });
$$("[data-poster]").forEach((v) => near.observe(v));

/* ---- scroll ---- */
if (window.gsap && window.ScrollTrigger && !calm) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  document.documentElement.classList.add("moves");
  let lenis;
  if (window.Lenis) { lenis = new Lenis({ lerp: .11 }); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
  $$('a[href^="#"]').forEach((a) => a.addEventListener("click", (e) => { const to = $(a.getAttribute("href")); if (!to) return; e.preventDefault(); openMenu(false); lenis ? lenis.scrollTo(to, { duration: 1.4 }) : to.scrollIntoView({ behavior: "smooth" }); }));

  /* text that depends on where the timeline is, forwards and back */
  const pick = (list, t) => list.reduce((a, x) => (t >= x[0] ? x : a), list[0]);

  /* 1. hero: Vo turns on dark mode, for the page as well */
  const day = $(".day"), nite = day.cloneNode(true), ghost = day.cloneNode(true);
  nite.className = "layer nite"; ghost.className = "layer ghost";
  for (const c of [nite, ghost]) { c.setAttribute("aria-hidden", "true"); c.inert = true; $(".run", c).replaceChildren(); $$("[data-vo]", c).forEach((e) => (e.innerHTML = vo(e.dataset.vo))); $(".stick").append(c); }
  const pc = $(".day .pc"), box = $(".day .pc .in"), sw = $(".day .target"), voHome = $(".day .bar [data-vo]"), fly = $(".ghost .flyer"), ASK = "Turn on dark mode";
  const at = (e) => { const a = e.getBoundingClientRect(), b = box.getBoundingClientRect(), em = parseFloat(getComputedStyle(box).fontSize) * (b.width / box.offsetWidth); return { x: (a.x + a.width / 2 - b.x) / em, y: (a.y + a.height / 2 - b.y) / em }; };
  const says = $$(".hero .say"), steps = $$(".hero .step"), sws = $$(".hero .target"), faces = $$(".hero .bar [data-vo]");
  const hero = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".stick", start: "top top", end: "+=260%", pin: true, pinSpacer: ".hero .pin" /* already in the page: a new one would start every CSS animation again */, scrub: .5, invalidateOnRefresh: true }, onUpdate() {
    const t = hero.time(), n = Math.round(gsap.utils.clamp(0, 1, (t - 1) / 1.1) * ASK.length);
    const [, line, info, face] = pick([[0, "", "", "calm"], [2.25, "Press “Dark mode”", "Step 1", "work"], [4.6, "Done", "1 step", "happy"]], t);
    says.forEach((s) => { s.textContent = line || ASK.slice(0, n) || "Talk or type"; s.classList.toggle("ph", !line && !n); });
    steps.forEach((s) => (s.textContent = info)); faces.forEach((f) => mood(f, face));
    sws.forEach((s) => s.classList.toggle("on", t >= 3.45));
    const r = sw.getBoundingClientRect(), l = day.getBoundingClientRect();
    nite.style.setProperty("--cx", `${r.x + r.width / 2 - l.x}px`); nite.style.setProperty("--cy", `${r.y + r.height / 2 - l.y}px`); pull(t / 1.5);
  } });
  hero.to(".hero .head", { y: () => -innerHeight * .5, opacity: 0, duration: 1 }, 0)
    .to(".hero .pc", { y: () => -(pc.offsetTop - Math.max(86, (innerHeight - pc.offsetHeight) / 2 - innerHeight * .03)), duration: 1 }, 0)
    .fromTo(".hero .send", { scale: 1 }, { scale: .8, duration: .08, yoyo: true, repeat: 1 }, 2.12)
    .fromTo(fly, { "--fx": () => at(voHome).x, opacity: 0 }, { "--fx": () => at(sw).x + .6, duration: 1.05, ease: "power1.inOut" }, 2.35)
    .fromTo(fly, { "--fy": () => at(voHome).y }, { "--fy": () => at(sw).y + 1.7, duration: 1.05, ease: "power3.in" }, 2.35)
    .to(fly, { opacity: 1, duration: .1 }, 2.35)
    .fromTo($(".rip", fly), { scale: .3, opacity: 1 }, { scale: 1.7, opacity: 0, duration: .5, immediateRender: false }, 3.42)
    .fromTo(nite, { "--r": "0%" }, { "--r": "150%", duration: 1.3, ease: "power1.in" }, 3.5)
    .to(fly, { opacity: 0, duration: .2 }, 4.7)
    .fromTo(".hero .after", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .4 }, 4.6)
    .to({}, { duration: .5 });
  /* the AI logos: the page shows pictures of the tiles at once, and site.css says where. The 3D takes their places when it is ready; until then the pictures go into Vocca themselves */
  let ai; const stick = $(".stick"), sheet = $("#logos"), tiles = $$(".tiles b"), run = $$(".day .run b"), gap = (v) => gsap.utils.clamp(0, 1, v);
  const narrow = () => innerWidth <= 900, mid = (e, r) => { const b = e.getBoundingClientRect(); return [b.x + b.width / 2 - r.x, b.y + b.height / 2 - r.y]; };
  const stands = (e) => [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight / 2, e.offsetWidth];
  const inView = (i, r) => { const a = mid(run[i], r); return a[0] > -60 && a[0] < r.width + 60 ? run[i] : run[i + 9]; };
  const where = () => { const r = sheet.getBoundingClientRect(); return { home: mid(voHome, r), spots: tiles.map((e, i) => (narrow() ? [...mid(inView(i, r), r), 54] : stands(e))) }; };
  const pull = (v) => {
    if (ai) return ai.pull(v);
    if (narrow()) return; // there they leave with the headline
    const { home, spots } = where();
    tiles.forEach((e, i) => { const x = gap(v * 1.75 - i * .085), b = x * x * (3 - 2 * x), [sx, sy] = spots[i]; e.style.transform = b ? `translate(${(home[0] - sx) * b}px,${(home[1] - sy) * b - Math.sin(b * Math.PI) * 60}px) rotate(${b * 70}deg) scale(${Math.min(1, (1 - b) * 1.25)})` : ""; });
  };
  const net = navigator.connection, thin = net && (net.saveData || /2g/.test(net.effectiveType));
  const wake = async () => {
    if (thin) return; // the pictures stay: the page is whole without the 3D
    try {
      const { logos } = await import("./lib/vo3d.js?v=3"), three = await logos(sheet, where), r = sheet.getBoundingClientRect();
      stick.classList.add("hold"); await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f))); // the pictures stand still before their places are read
      three.pull(hero.time() / 1.5);
      three.begin(tiles.map((e, i) => { const b = narrow() ? inView(i, r) : e; return mid(b.firstChild, r)[1] - mid(b, r)[1]; }));
      ai = three; stick.classList.add("deep"); setTimeout(() => stick.classList.remove("hold"), 500); // nothing moves while one fades into the other
      addEventListener("pointermove", (e) => ai.point(e.clientX, e.clientY), { passive: true });
    } catch (e) { console.info("3D is off:", e.message); }
  };
  (window.requestIdleCallback ?? ((f) => setTimeout(f, 100)))(wake, { timeout: 800 });

  /* 2. words light up as they are read */
  const words = $("#words");
  words.innerHTML = words.textContent.split(" ").map((w) => `<span>${w}</span>`).join(" ");
  const spans = $$("#words span"), said = spans.map((w) => w.textContent.toLowerCase());
  const cues = ["looks", "clicks", "types", "fills", "checks"].map((k) => said.findIndex((w) => w.startsWith(k))), answers = said.indexOf("answers");
  let big, end3, lit = -1;
  const read = gsap.timeline({ scrollTrigger: { trigger: ".say-it", start: "top top", end: "+=190%", pin: true, scrub: .4 }, onUpdate: follow })
    .fromTo(spans, { opacity: .16 }, { opacity: 1, stagger: .1, duration: .1, ease: "none" })
    .fromTo(".hing", { opacity: 0 }, { opacity: 1, duration: .2 })
    .fromTo(".bubble", { scale: 0, transformOrigin: "0 100%" }, { scale: 1, duration: .3, ease: "back.out(2)" }, "<").to({}, { duration: .4 });
  /* Vo reads along: it looks at the word that is lit, and each thing it can do comes out on its own word */
  function follow() {
    if (!big) return;
    const n = Math.min(spans.length, Math.floor(read.time() / .1)), r = (spans[n] ?? $(".bubble")).getBoundingClientRect(), had = cues.filter((c) => lit >= c).length, has = cues.filter((c) => n >= c).length;
    big.look(r.x + r.width / 2, r.y + r.height / 2);
    if (n === lit) return;
    lit = n; big.show(has); if (has > had) big.hop(4.5);
    big.mood(n >= answers ? "happy" : n < cues[0] ? "calm" : n >= cues[1] && n < cues[4] ? "work" : "ask");
  }
  /* the 3D is fetched once the page itself is up, and the drawn Vo stays if it cannot run */
  const deep = async () => {
    if (thin) return;
    try {
      const { stage } = await import("./lib/vo3d.js?v=3");
      $(".say-it").classList.add("deep");
      big = await stage($("#stage"), { props: true });
      gsap.fromTo({ v: 0 }, { v: 0 }, { v: 1, ease: "none", scrollTrigger: { trigger: ".say-it", start: "top 70%", end: "top top", scrub: true, onUpdate: (x) => big.enter(x.progress) } });
      big.enter(0); follow();
      await new Promise((ok) => setTimeout(ok, 400));
      const g = $("#giant"), c = document.createElement("canvas"); g.append(c);
      c.style.opacity = 0; end3 = await stage(c, { zoom: 1.02 }); c.style.opacity = 1; g.classList.add("deep");
      ScrollTrigger.create({ trigger: g, start: "top bottom", end: "bottom bottom", scrub: true, onUpdate: (x) => end3.enter(.25 + x.progress * .75) });
      end3.enter(.25);
      addEventListener("pointermove", (e) => end3.look(e.clientX, e.clientY), { passive: true });
      let calmDown; g.onclick = () => { end3.hop(8.5); end3.mood("happy"); clearTimeout(calmDown); calmDown = setTimeout(() => end3.mood("calm"), 1500); };
    } catch (e) { if (!big) $(".say-it").classList.remove("deep"); console.info("3D is off:", e.message); }
  };
  const soon = () => (window.requestIdleCallback ?? ((f) => setTimeout(f, 300)))(deep, { timeout: 2500 });
  document.readyState === "complete" ? soon() : addEventListener("load", soon);

  /* the film opens up to the edges of the window */
  $$(".film .screen, .real .screen").forEach((s) => gsap.fromTo(s, { scale: .74, borderRadius: 60 }, { scale: 1, borderRadius: 30, ease: "none", scrollTrigger: { trigger: s, start: "top 95%", end: "center 52%", scrub: .5 } }));

  /* 3. three ways, one pinned stage */
  const rows = $$(".row"), r1 = rows[0], r2 = rows[1], r3 = rows[2];
  const reel = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: ".rows3", start: "top top", end: "+=420%", pin: true, scrub: .5 }, onUpdate() {
    const t = reel.time(), s = pick([[0, "Step 1"], [.7, "Step 2"], [1.3, "Step 3"], [2, "Done"]], t)[1];
    $(".step", r1).textContent = s; mood($(".bar [data-vo]", r1), t >= 2 ? "happy" : "work");
  } });
  const swap = (a, b, t) => reel.to(a, { autoAlpha: 0, duration: .35 }, t).fromTo($(".txt", b), { y: 60 }, { y: 0, duration: .5 }, t + .2).fromTo($(".stage", b), { y: 90, scale: .94 }, { y: 0, scale: 1, duration: .5 }, t + .2).fromTo(b, { autoAlpha: 0 }, { autoAlpha: 1, duration: .35 }, t + .2);
  const ink = (el, t, d) => reel.fromTo(el, { strokeDashoffset: 100 }, { strokeDashoffset: 0, duration: d, ease: "power1.inOut" }, t);
  reel.fromTo($(".a", r1), { xPercent: 52, y: 30, scale: .7, opacity: 0 }, { y: 0, scale: .92, opacity: 1, duration: .45 }, .15)
    .fromTo($(".b", r1), { xPercent: -45, y: 40, scale: .7, opacity: 0 }, { y: 14, scale: .92, opacity: 1, duration: .45 }, .75)
    .to($$(".half", r1), { xPercent: 0, y: 0, scale: 1, duration: .6 }, 1.35)
    .from($$(".cal .x,.cal .y,.cal .z", r1), { scale: 0, stagger: .05, duration: .25 }, 1.75);
  swap(r1, r2, 2.6);
  reel.fromTo($(".b1", r2), { scale: 0 }, { scale: 1, duration: .2, ease: "back.out(2)" }, 3.75).fromTo($(".ctx", r2), { opacity: 0, scale: .8, transformOrigin: "0 0" }, { opacity: 1, scale: 1, duration: .25 }, 4).fromTo($(".b2", r2), { scale: 0 }, { scale: 1, duration: .2, ease: "back.out(2)" }, 4.75);
  ink($$(".r1 *", r2), 3.35, .5); ink($$(".r2 *", r2), 4.3, .5);
  swap(r2, r3, 5.5);
  ink($$(".ink *", r3), 6.25, .8);
  reel.fromTo($(".q", r3), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: .3 }, 7).to($(".q", r3), { opacity: 0, y: -20, duration: .25 }, 7.7).fromTo($(".ans", r3), { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }, 7.8).to({}, { duration: .7 });

  /* 4. hold, talk, let go, tidy */
  const bars = $$("#wave i"), amp = { v: 0 }, dict = $("#dict"), end = Object.assign(document.createElement("span"), { textContent: "?" });
  const first = $("#dict span"), rest = first.textContent;
  dict.append(end);
  const voice = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".stickv", start: "top top", end: "+=230%", pin: true, scrub: .4, invalidateOnRefresh: true }, onUpdate() { first.textContent = voice.time() > 3.5 ? "So " : rest; } });
  voice.to(".keys .cap", { y: 9, boxShadow: "0 1px 0 #0c0911", backgroundColor: "#f6b94a", color: "#2a1b00", duration: .2 }, .1)
    .to(amp, { v: 1, duration: .25 }, .2)
    .fromTo("#dict > :not(:last-child)", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .16, stagger: .2 }, .4)
    .to(amp, { v: 0, duration: .2 }, 2.7)
    .to(".keys .cap", { y: 0, boxShadow: "0 10px 0 #0c0911", backgroundColor: "#241e2e", color: "#fff", duration: .2 }, 2.7)
    .fromTo("#dict s", { textDecorationColor: "rgba(161,58,32,0)" }, { textDecorationColor: "rgba(161,58,32,1)", duration: .2 }, 2.9)
    .fromTo("#dict s", { width: "auto" }, { width: 0, opacity: 0, duration: .5, ease: "power2.inOut" }, 3.2)
    .fromTo(end, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1, duration: .25, ease: "back.out(3)" }, 3.6)
    .fromTo(".styles li", { opacity: .25 }, { opacity: 1, stagger: .15, duration: .3 }, 3.5).to({}, { duration: .5 });
  gsap.ticker.add((t) => { const r = $("#wave").getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) bars.forEach((b, i) => { const c = Math.sin(i / bars.length * Math.PI), n = Math.abs(Math.sin(t * 5 + i * .7) * Math.sin(t * 3.1 + i * .33)); b.style.transform = `scaleY(${.05 + amp.v * c * (.15 + .8 * n)})`; }); });

  /* 5. control */
  gsap.from(".cgrid .panel", { y: 90, scale: .96, duration: .9, stagger: .12, ease: "power3.out", scrollTrigger: { trigger: ".cgrid", start: "top 82%" } });
  ScrollTrigger.create({ trigger: "#count-panel", start: "top 60%", once: true, onEnter: count });

  /* 6. names run with the scroll */
  $$(".tr").forEach((tr) => { const one = tr.innerHTML; tr.innerHTML = one.repeat(5); const d = +tr.dataset.dir; gsap.fromTo(tr, { xPercent: d < 0 ? 0 : -45 }, { xPercent: d < 0 ? -45 : 0, ease: "none", scrollTrigger: { trigger: ".ai", start: "top bottom", end: "bottom top", scrub: .6 } }); });
  const cents = { v: 0 };
  gsap.to(cents, { v: .06, duration: 1.2, ease: "power1.out", onUpdate: () => ($("#cents").textContent = cents.v.toFixed(2)), scrollTrigger: { trigger: ".money", start: "top 85%" } });

  /* 7. small things: sideways on wide screens, a native scroller on small ones */
  gsap.matchMedia().add("(min-width: 901px)", () => {
    const far = () => track.scrollWidth - innerWidth;
    gsap.to(track, { x: () => -far(), ease: "none", scrollTrigger: { trigger: ".stickm", start: "top top", end: () => `+=${far()}`, pin: true, scrub: .5, invalidateOnRefresh: true } });
    gsap.from($$(".tile .v > *"), { y: 60, scale: .8, stagger: .07, duration: .7, ease: "back.out(1.6)", scrollTrigger: { trigger: "#track", start: "top 75%" } });
  });

  /* 8. start, price, end */
  gsap.from(".frame", { rotateX: 24, scale: .86, transformPerspective: 1200, transformOrigin: "50% 100%", ease: "none", scrollTrigger: { trigger: ".frame", start: "top bottom", end: "top 35%", scrub: .5 } });
  gsap.from(".start li", { x: -30, opacity: 0, stagger: .15, duration: .6, scrollTrigger: { trigger: ".start ol", start: "top 80%" } });
  const amt = { v: 999 };
  gsap.to(amt, { v: 199, duration: 1.3, ease: "power3.out", onUpdate: () => ($("#amt").textContent = Math.round(amt.v)), scrollTrigger: { trigger: ".price", start: "top 65%" } });
  gsap.from("#giant .vo", { yPercent: 60, ease: "none", scrollTrigger: { trigger: "#giant", start: "top bottom", end: "bottom bottom", scrub: .5 } });

  /* the Vo in the bar keeps up with the page */
  $$("section[data-mood]").forEach((s) => ScrollTrigger.create({ trigger: s, start: "top 45%", end: "bottom 45%", refreshPriority: -1, onToggle: (x) => { if (!x.isActive) return; mood($("#nav-vo"), s.dataset.mood); $$("#links a").forEach((a) => a.classList.toggle("on", a.getAttribute("href") === `#${s.id}`)); } }));
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  addEventListener("load", () => ScrollTrigger.refresh());
} else {
  /* no motion: show the finished states */
  $$("#dict s").forEach((e) => e.remove());
  $("#dict").textContent = "So can we move the call to Friday?";
}
})();
