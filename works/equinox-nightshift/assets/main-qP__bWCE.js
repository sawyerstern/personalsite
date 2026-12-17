import { r as reactExports, j as jsxRuntimeExports, c as createRoot } from "./react-GSw2dXbr.js";
import Lenis from "https://cdn.jsdelivr.net/npm/lenis@1.1.13/+esm";
import { gsap } from "https://cdn.jsdelivr.net/npm/gsap@3.12.5/+esm";
import { ScrollTrigger } from "https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js/+esm";
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/+esm";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js/+esm";
import { RoomEnvironment } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js/+esm";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js/+esm";
(function polyfill() {
  const relList = document.createElement("link").relList;
  if (relList && relList.supports && relList.supports("modulepreload")) {
    return;
  }
  for (const link of document.querySelectorAll('link[rel="modulepreload"]')) {
    processPreload(link);
  }
  new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type !== "childList") {
        continue;
      }
      for (const node of mutation.addedNodes) {
        if (node.tagName === "LINK" && node.rel === "modulepreload")
          processPreload(node);
      }
    }
  }).observe(document, { childList: true, subtree: true });
  function getFetchOpts(link) {
    const fetchOpts = {};
    if (link.integrity) fetchOpts.integrity = link.integrity;
    if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
    if (link.crossOrigin === "use-credentials")
      fetchOpts.credentials = "include";
    else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
    else fetchOpts.credentials = "same-origin";
    return fetchOpts;
  }
  function processPreload(link) {
    if (link.ep)
      return;
    link.ep = true;
    const fetchOpts = getFetchOpts(link);
    fetch(link.href, fetchOpts);
  }
})();
const BASE = "./assets/";
const cache = /* @__PURE__ */ new Map();
let manifestP = null;
const manifest = () => manifestP ?? (manifestP = fetch(BASE + "manifest.json").then((r) => r.ok ? r.json() : {}).catch(() => ({})));
async function hasAsset(path) {
  const m = await manifest();
  return !!m.optional?.includes(path);
}
function assetUrl(path, onBytes) {
  if (cache.has(path)) return cache.get(path);
  const p = (async () => {
    try {
      const r = await fetch(BASE + path);
      if (!r.ok || !r.body) return null;
      const total = Number(r.headers.get("content-length")) || 0;
      const reader = r.body.getReader();
      const chunks = [];
      let got = 0;
      for (; ; ) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        got += value.length;
        onBytes?.(got, total);
      }
      const type = path.endsWith(".json") ? "application/json" : path.endsWith(".webp") ? "image/webp" : path.endsWith(".png") ? "image/png" : "image/jpeg";
      return URL.createObjectURL(new Blob(chunks, { type }));
    } catch {
      return null;
    }
  })();
  cache.set(path, p);
  return p;
}
function Loader({ onModel, onDone }) {
  const [pct, setPct] = reactExports.useState(0);
  const [done, setDone] = reactExports.useState(false);
  reactExports.useEffect(() => {
    let mb = 0;
    assetUrl("athlete.gltf.json", (n, t) => {
      mb = n;
      setPct(t ? n / t : Math.min(0.95, n / 39e5));
    }).then((u) => {
      onModel(u);
      setPct(1);
      document.fonts?.ready.then(() => setTimeout(() => {
        setDone(true);
        onDone();
      }, 500));
    });
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "loader" + (done ? " done" : ""), role: "status", "aria-live": "polite", "aria-hidden": done, children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap", style: { color: "var(--ink)", letterSpacing: ".42em" }, children: "Equinox Nightshift" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bar", children: /* @__PURE__ */ jsxRuntimeExports.jsx("i", { style: { width: `${Math.round(pct * 100)}%` } }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "row cap", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Loading the city" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        Math.round(pct * 100),
        "%"
      ] })
    ] })
  ] }) });
}
let ctx = null;
let master, hum, shimmer, shimmerGain;
let on = false;
const listeners = /* @__PURE__ */ new Set();
function noise(c, brown = true) {
  const len = c.sampleRate * 4, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    d[i] = brown ? (last = (last + 0.02 * w) / 1.02) * 3.5 : w;
  }
  const s = c.createBufferSource();
  s.buffer = buf;
  s.loop = true;
  return s;
}
function build() {
  ctx = new AudioContext();
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  hum = ctx.createGain();
  hum.gain.value = 0.5;
  hum.connect(master);
  const b = noise(ctx);
  const lp = ctx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 380;
  b.connect(lp).connect(hum);
  b.start();
  const o = ctx.createOscillator();
  o.frequency.value = 55;
  const og = ctx.createGain();
  og.gain.value = 0.05;
  o.connect(og).connect(hum);
  o.start();
  shimmerGain = ctx.createGain();
  shimmerGain.gain.value = 0;
  shimmerGain.connect(master);
  const w = noise(ctx, false);
  shimmer = ctx.createBiquadFilter();
  shimmer.type = "bandpass";
  shimmer.frequency.value = 5200;
  shimmer.Q.value = 6;
  w.connect(shimmer).connect(shimmerGain);
  w.start();
}
const sound = {
  get on() {
    return on;
  },
  subscribe(f) {
    listeners.add(f);
    return () => {
      listeners.delete(f);
    };
  },
  async toggle() {
    if (!ctx) build();
    on = !on;
    await ctx.resume();
    master.gain.setTargetAtTime(on ? 0.35 : 0, ctx.currentTime, 0.4);
    listeners.forEach((f) => f(on));
  },
  /** 0 = day, 1 = deep night: more shimmer, less traffic. */
  setNight(n) {
    if (!ctx || !on) return;
    shimmerGain.gain.setTargetAtTime(0.012 * n, ctx.currentTime, 0.5);
    hum.gain.setTargetAtTime(0.55 - 0.3 * n, ctx.currentTime, 0.5);
  },
  tick() {
    blip(2600, 0.025, 0.06);
  },
  latch() {
    blip(900, 0.09, 0.25);
    setTimeout(() => blip(300, 0.12, 0.18), 70);
  }
};
function blip(freq, dur, vol) {
  if (!ctx || !on) return;
  const t = ctx.currentTime, s = noise(ctx, false), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = "bandpass";
  f.frequency.value = freq;
  f.Q.value = 3;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(1e-4, t + dur);
  s.connect(f).connect(g).connect(master);
  s.start(t);
  s.stop(t + dur + 0.02);
}
const nav = navigator;
const isTouch = matchMedia("(pointer: coarse)").matches;
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const lowPower = isTouch || nav.deviceMemory && nav.deviceMemory <= 4 || nav.hardwareConcurrency && nav.hardwareConcurrency <= 4 || nav.connection?.saveData;
const pixelRatio = () => Math.min(window.devicePixelRatio || 1, lowPower ? 1.25 : 2);
gsap.registerPlugin(ScrollTrigger);
let lenis = null;
function initScroll() {
  if (reducedMotion || lenis) return;
  lenis = new Lenis({ lerp: 0.085, smoothWheel: true, wheelMultiplier: 0.9 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1e3));
  gsap.ticker.lagSmoothing(0);
}
function scrollToEl(el) {
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.6, offset: 0 });
  else el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
}
const CHAPTERS = [
  { id: "opening", no: "00", name: "Opening" },
  { id: "shift", no: "01", name: "The Shift" },
  { id: "people", no: "02", name: "The People" },
  { id: "city", no: "03", name: "The City" },
  { id: "experience", no: "04", name: "The Experience" },
  { id: "campaign", no: "05", name: "Behind the Campaign" }
];
function Chrome() {
  const [cur, setCur] = reactExports.useState("opening");
  const [on2, setOn] = reactExports.useState(false);
  reactExports.useEffect(() => sound.subscribe(setOn), []);
  reactExports.useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setCur(e.target.id)), { rootMargin: "-45% 0px -45% 0px" });
    CHAPTERS.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    });
    const key = (e) => {
      const t = e.target;
      if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || t.getAttribute("role") === "slider" || e.metaKey || e.ctrlKey || e.altKey) return;
      const i = "012345".indexOf(e.key);
      if (i >= 0) {
        e.preventDefault();
        go(CHAPTERS[i].id);
      }
    };
    addEventListener("keydown", key);
    return () => {
      io.disconnect();
      removeEventListener("keydown", key);
    };
  }, []);
  const go = (id) => {
    const el = document.getElementById(id);
    scrollToEl(id === "opening" ? el : el);
    el?.querySelector('h2,[tabindex="-1"]')?.focus?.({ preventScroll: true });
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("header", { className: "top", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("a", { className: "brand", href: "#opening", onClick: (e) => {
        e.preventDefault();
        go("opening");
      }, children: "Equinox Nightshift" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "snd", "aria-pressed": on2, onClick: () => sound.toggle(), "aria-label": on2 ? "Turn sound off" : "Turn sound on", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("i", { "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", {}),
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", {}),
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", {})
        ] }),
        on2 ? "Sound on" : "Sound off"
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("nav", { className: "rail", "aria-label": "Chapters", children: CHAPTERS.map((c) => /* @__PURE__ */ jsxRuntimeExports.jsxs("a", { href: "#" + c.id, "aria-current": cur === c.id, onClick: (e) => {
      e.preventDefault();
      go(c.id);
    }, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
        c.no,
        " ",
        c.name
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("i", { "aria-hidden": "true" })
    ] }, c.id)) })
  ] });
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01$1 = (x) => Math.min(1, Math.max(0, x));
const ease = (t) => t * t * (3 - 2 * t);
const C = (h) => new THREE.Color(h);
const SKY = [
  [0, C("#5f7397"), C("#d79a6a"), C("#ffbf73")],
  [0.25, C("#3d3f6b"), C("#b8656a"), C("#ff8a4c")],
  [0.5, C("#1a1d3d"), C("#4b2f55"), C("#c2524a")],
  [0.72, C("#070a18"), C("#101632"), C("#2a2f55")],
  [1, C("#04060d"), C("#070b1a"), C("#141a33")]
];
function skyAt(p) {
  let i = 0;
  while (i < SKY.length - 2 && p > SKY[i + 1][0]) i++;
  const [a, b] = [SKY[i], SKY[i + 1]];
  const t = clamp01$1((p - a[0]) / (b[0] - a[0]));
  return [0, 1, 2].map((k) => a[k + 1].clone().lerp(b[k + 1], t));
}
const skyVert = `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
const skyFrag = `
uniform vec3 uTop,uMid,uHor; uniform float uNight; varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  float y=vUv.y;
  vec3 c = y<0.5 ? mix(uHor,uMid,smoothstep(0.38,0.5,y)) : mix(uMid,uTop,smoothstep(0.5,0.85,y));
  vec2 g=floor(vUv*vec2(900.,420.)); float s=step(0.9975,h(g))*smoothstep(0.55,0.8,y)*uNight;
  c+=s*vec3(0.9,0.95,1.);
  gl_FragColor=vec4(c,1.);
}`;
const bVert = `
attribute vec3 aSize; attribute float aSeed;
varying vec2 vUv; varying vec3 vN; varying float vSeed; varying vec3 vSize; varying float vDepth;
void main(){
  vUv=uv; vN=normal; vSeed=aSeed; vSize=aSize;
  vec4 mv=viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);
  vDepth=-mv.z; gl_Position=projectionMatrix*mv;
}`;
const bFrag = `
uniform float uLights; uniform vec3 uBase,uFog,uRefl; uniform float uFogNear,uFogFar;
varying vec2 vUv; varying vec3 vN; varying float vSeed; varying vec3 vSize; varying float vDepth;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){
  bool side=abs(vN.x)>0.5; bool top=vN.y>0.5;
  float w = side? vSize.z : vSize.x;
  vec2 cells=vec2(max(1.,floor(w*0.16)), max(1.,floor(vSize.y*0.2)));
  vec2 g=vUv*cells; vec2 id=floor(g); vec2 f=fract(g);
  float win=step(.22,f.x)*step(f.x,.78)*step(.28,f.y)*step(f.y,.78);
  if(top) win=0.;
  float r=h(id+vec2(vSeed*91.7, side?3.1:0.));
  float lit=step(r, clamp(uLights*1.6 - vSeed*0.9, 0., 1.)*0.52);
  vec3 col=uBase*(side?0.62:1.0)*(top?1.3:1.0);
  col += win*(1.-lit)*uRefl*(0.25+0.5*h(id*2.3));
  col += win*lit*mix(vec3(1.,.78,.5),vec3(.85,.9,1.),h(id*5.1))*(0.55+0.7*h(id*1.7));
  col = mix(col,uFog,smoothstep(uFogNear,uFogFar,vDepth)*0.85);
  gl_FragColor=vec4(col,1.);
}`;
function createOpening(canvas, modelUrl) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: "high-performance" });
  renderer.setPixelRatio(pixelRatio());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 9e3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const skyU = { uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uNight: { value: 0 } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(16e3, 6e3), new THREE.ShaderMaterial({ uniforms: skyU, vertexShader: skyVert, fragmentShader: skyFrag, depthWrite: false }));
  sky.position.set(4200, 0, 0);
  sky.rotation.y = -Math.PI / 2;
  scene.add(sky);
  const sunMat = new THREE.MeshBasicMaterial({ color: "#ffd59a", toneMapped: false, fog: false });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(38, 48), sunMat);
  const glowMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
    uniforms: { uColor: { value: new THREE.Color("#ff9a4a") }, uStrength: { value: 1 } },
    vertexShader: skyVert,
    fragmentShader: `uniform vec3 uColor; uniform float uStrength; varying vec2 vUv; void main(){ float d=length(vUv-.5)*2.; float a=pow(max(0.,1.-d),2.6)*uStrength; gl_FragColor=vec4(uColor*a,a); }`
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1100, 1100), glowMat);
  const sunGroup = new THREE.Group();
  sunGroup.add(glow, sun);
  glow.position.x = -1;
  scene.add(sunGroup);
  sunGroup.rotation.y = -Math.PI / 2;
  const bU = { uLights: { value: 0 }, uBase: { value: new THREE.Color("#0e1018") }, uFog: { value: new THREE.Color() }, uRefl: { value: new THREE.Color() }, uFogNear: { value: 700 }, uFogFar: { value: 3200 } };
  const bMat = new THREE.ShaderMaterial({ uniforms: bU, vertexShader: bVert, fragmentShader: bFrag });
  const N = lowPower ? 480 : 950;
  const box = new THREE.BoxGeometry(1, 1, 1);
  box.translate(0, 0.5, 0);
  const city = new THREE.InstancedMesh(box, bMat, N + 12);
  const aSize = new Float32Array((N + 12) * 3), aSeed = new Float32Array(N + 12);
  const m = new THREE.Matrix4();
  let rnd = 7;
  const rand = () => (rnd = rnd * 16807 % 2147483647) / 2147483647;
  const ground = -470;
  let k = 0;
  const put = (x, z, w, d, hgt) => {
    m.compose(new THREE.Vector3(x, ground, z), new THREE.Quaternion(), new THREE.Vector3(w, hgt, d));
    city.setMatrixAt(k, m);
    aSize.set([w, hgt, d], k * 3);
    aSeed[k] = rand();
    k++;
  };
  for (let i = 0; i < N; i++) {
    const band = i % 3;
    const x = band === 0 ? 650 + rand() * 300 : band === 1 ? 1e3 + rand() * 600 : 1700 + rand() * 900;
    const z = -1400 + rand() * 2600 + (band === 2 ? -600 + rand() * 1200 : 0);
    const w = 26 + rand() * 50, d = 26 + rand() * 50;
    const midtown = Math.exp(-(((z - 0) / 700) ** 2));
    const hgt = 230 + rand() * 210 + midtown * rand() * 240 + (rand() > 0.94 ? 160 : 0);
    put(x, z, w, d, hgt);
  }
  const towers = [[1250, 140, 700], [1100, -300, 640], [1600, 560, 660], [950, 470, 560]];
  for (const [x, z, hgt] of towers) {
    put(x, z, 80, 80, hgt * 0.62);
    put(x, z, 56, 56, hgt * 0.82);
    put(x, z, 32, 32, hgt);
  }
  city.count = k;
  box.setAttribute("aSize", new THREE.InstancedBufferAttribute(aSize, 3));
  box.setAttribute("aSeed", new THREE.InstancedBufferAttribute(aSeed, 1));
  city.frustumCulled = false;
  scene.add(city);
  const antMat = new THREE.MeshBasicMaterial({ color: "#111521" });
  for (const [x, z, hgt] of towers.slice(0, 2)) {
    const a = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 3, 140, 6), antMat);
    a.position.set(x, ground + hgt + 70, z);
    scene.add(a);
  }
  const deckMat = new THREE.MeshStandardMaterial({ color: "#040405", roughness: 1, metalness: 0, envMap: env, envMapIntensity: 0.05 });
  const deck = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: "#030304" }));
  deck.rotation.x = -Math.PI / 2;
  scene.add(deck);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 80), deckMat);
  parapet.position.set(9, 0.35, 0);
  scene.add(parapet);
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 80), new THREE.MeshStandardMaterial({ color: "#9aa3ad", metalness: 1, roughness: 0.25, envMap: env }));
  rail.position.set(9, 0.72, 0);
  scene.add(rail);
  scene.fog = new THREE.Fog("#000", 2e3, 3e3);
  const hemi = new THREE.HemisphereLight("#ffd8b0", "#101018", 0.4);
  scene.add(hemi);
  const key = new THREE.DirectionalLight("#ffb070", 2.4);
  scene.add(key);
  scene.add(key.target);
  const fill = new THREE.DirectionalLight("#8fb4ff", 0);
  fill.position.set(-4, 3, 6);
  scene.add(fill);
  const rimU = { value: new THREE.Color("#ffb070") };
  const bodyMat = new THREE.MeshStandardMaterial({ color: "#0c0d10", roughness: 0.42, metalness: 0.35, envMap: env, envMapIntensity: 0.6 });
  bodyMat.onBeforeCompile = (s) => {
    s.uniforms.uRim = rimU;
    s.fragmentShader = "uniform vec3 uRim;\n" + s.fragmentShader.replace(
      "#include <dithering_fragment>",
      `float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vViewPosition))), 3.0);
       gl_FragColor.rgb += uRim * rim * 1.4;
       #include <dithering_fragment>`
    );
  };
  const chrome = new THREE.MeshStandardMaterial({ color: "#d9dee6", metalness: 1, roughness: 0.18, envMap: env, envMapIntensity: 1.4 });
  const bell = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.2, 16), chrome);
  handle.rotation.z = Math.PI / 2;
  bell.add(handle);
  for (const s of [-1, 1]) {
    const head = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.09, 6), chrome);
    head.rotation.z = Math.PI / 2;
    head.position.x = s * 0.13;
    bell.add(head);
  }
  scene.add(bell);
  let foreArm = null, upperArm = null, hand = null, spine = null;
  const base = /* @__PURE__ */ new Map();
  const ready = new Promise((res, rej) => {
    (async () => {
      const { gltf, bin } = await (await fetch(modelUrl)).json();
      const raw = Uint8Array.from(atob(bin), (ch) => ch.charCodeAt(0));
      const js = new TextEncoder().encode(JSON.stringify(gltf));
      const jsLen = Math.ceil(js.length / 4) * 4, binLen = Math.ceil(raw.length / 4) * 4;
      const out = new ArrayBuffer(12 + 8 + jsLen + 8 + binLen), dv = new DataView(out), u8 = new Uint8Array(out);
      dv.setUint32(0, 1179937895, true);
      dv.setUint32(4, 2, true);
      dv.setUint32(8, out.byteLength, true);
      dv.setUint32(12, jsLen, true);
      dv.setUint32(16, 1313821514, true);
      u8.fill(32, 20, 20 + jsLen);
      u8.set(js, 20);
      dv.setUint32(20 + jsLen, binLen, true);
      dv.setUint32(24 + jsLen, 5130562, true);
      u8.set(raw, 28 + jsLen);
      return out;
    })().then((buf) => new GLTFLoader().parse(buf, "", (g) => {
      const model = g.scene;
      model.traverse((o) => {
        const mesh = o;
        if (mesh.isMesh) {
          mesh.material = bodyMat;
          mesh.frustumCulled = false;
        }
      });
      const mixer = new THREE.AnimationMixer(model);
      const idle = g.animations.find((a) => a.name === "idle") ?? g.animations[0];
      if (idle) {
        mixer.clipAction(idle).play();
        mixer.setTime(0.6);
      }
      scene.add(model);
      const by = (n) => model.getObjectByName("mixamorig" + n) ?? model.getObjectByName("mixamorig:" + n);
      foreArm = by("RightForeArm");
      upperArm = by("RightArm");
      hand = by("RightHand");
      spine = by("Spine2");
      for (const b of [foreArm, upperArm, hand, spine]) if (b) base.set(b, b.quaternion.clone());
      res();
      draw();
    }, rej)).catch(rej);
  });
  const v = new THREE.Vector3(), q = new THREE.Quaternion(), pq = new THREE.Quaternion();
  const worldRot = (b, axis, angle) => {
    b.quaternion.copy(base.get(b));
    b.parent.updateWorldMatrix(true, false);
    b.parent.getWorldQuaternion(pq);
    q.setFromAxisAngle(axis, angle);
    const local = pq.clone().invert().multiply(q).multiply(pq);
    b.quaternion.premultiply(local);
    b.updateWorldMatrix(false, true);
  };
  let progress = 0, active = true, raf = 0;
  const X = new THREE.Vector3(1, 0, 0);
  const sunNdc = new THREE.Vector3();
  function apply() {
    const p = progress;
    const curl = ease(clamp01$1(p / 0.72));
    const night = clamp01$1((p - 0.15) / 0.6);
    if (foreArm && upperArm && spine) {
      worldRot(spine, X, -0.04 * curl);
      worldRot(upperArm, X, -0.12 * curl);
      worldRot(foreArm, X, -2.35 * curl);
      if (hand) worldRot(hand, X, -0.25 * curl);
      hand.getWorldPosition(v);
      bell.position.copy(v).add(new THREE.Vector3(0, -0.02, 0.05));
    }
    const [top, mid, hor] = skyAt(p);
    skyU.uTop.value.copy(top);
    skyU.uMid.value.copy(mid);
    skyU.uHor.value.copy(hor);
    skyU.uNight.value = clamp01$1((p - 0.5) / 0.3);
    bU.uFog.value.copy(hor).lerp(mid, 0.3);
    bU.uRefl.value.set("#ffb070").lerp(new THREE.Color("#1c2440"), night);
    bU.uLights.value = clamp01$1((p - 0.12) / 0.6);
    bU.uBase.value.set("#141620").lerp(new THREE.Color("#07080d"), night);
    const sy = lerp(0.34, -0.42, ease(clamp01$1(p / 0.62)));
    sunNdc.set(0.1, sy, 0.5).unproject(camera).sub(camera.position).normalize();
    const dist = 3700;
    sunGroup.position.copy(camera.position).addScaledVector(sunNdc, dist);
    const sunCol = new THREE.Color("#ffe0a8").lerp(new THREE.Color("#ff5a3a"), clamp01$1(p / 0.55));
    sunMat.color.copy(sunCol);
    glowMat.uniforms.uColor.value.copy(sunCol).multiplyScalar(0.8);
    glowMat.uniforms.uStrength.value = 1 - clamp01$1((p - 0.35) / 0.3);
    key.position.copy(sunGroup.position).multiplyScalar(0.01);
    key.target.position.set(0, 1, 0);
    key.color.copy(sunCol);
    key.intensity = lerp(2.6, 0, clamp01$1(p / 0.6));
    fill.intensity = lerp(0, 0.9, night);
    hemi.color.set("#ffd8b0").lerp(new THREE.Color("#5a6a99"), night);
    hemi.intensity = lerp(0.45, 0.25, night);
    rimU.value.set("#ffb070").lerp(new THREE.Color("#9db8ff"), night).multiplyScalar(lerp(1, 0.55, night));
    renderer.toneMappingExposure = lerp(1.05, 1.25, night);
  }
  function draw() {
    apply();
    renderer.render(scene, camera);
  }
  const loop = () => {
    raf = 0;
    if (active) draw();
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const portrait = w / h < 0.9;
    camera.fov = portrait ? 40 : 26;
    camera.position.set(-3.4, 1.2, portrait ? 0.1 : 0.8);
    camera.lookAt(10, 1.7, portrait ? 0.1 : 0.8);
    camera.updateProjectionMatrix();
    schedule();
  }
  resize();
  return {
    ready,
    setProgress(p) {
      progress = p;
      schedule();
    },
    resize,
    setActive(a) {
      active = a;
      if (a) schedule();
    },
    dispose() {
      cancelAnimationFrame(raf);
      renderer.dispose();
      pmrem.dispose();
    }
  };
}
const SOURCES = {
  wong: {
    label: 'Wong et al., "Prevalence of Overnight Work (1 a.m. to 5 a.m.) Among United States Workers," American Journal of Industrial Medicine (Wiley), 2025',
    short: "Wong et al., Am J Ind Med, 2025"
  },
  hnhn: {
    label: "Healthy Nurse, Healthy Nation 2025 Report",
    short: "Healthy Nurse, Healthy Nation, 2025"
  },
  benefits: {
    label: "Equinox, official member benefits: select club amenities include sauna, cold plunge and spa services; offerings vary by club",
    short: "Equinox member benefits"
  },
  hours: {
    label: "Equinox Hudson Yards and Wall Street public club pages, hours as posted December 2026",
    short: "Equinox club pages, Dec 2026"
  }
};
const CLUB_HOURS = {
  name: "Equinox Hudson Yards",
  monThu: [330, 1380]
};
const SESSIONS = [
  {
    id: "gear",
    name: "Gearing Up",
    time: "5:30 PM",
    minutes: 1050,
    focus: "Strength · energy · focus",
    body: "Before a 12-hour shift: a quick, energising class and a meal on the way out.",
    line: "Walk in ready.",
    proposed: true
  },
  {
    id: "off",
    name: "Off the Clock",
    time: "3:00 AM",
    minutes: 180,
    focus: "Small group · late-night community",
    body: "For late and overtime finishes: small-group sessions that combine light movement and recovery, a chance to unplug, connect and recharge.",
    line: "The community the day crowd never sees.",
    proposed: true
  },
  {
    id: "wired",
    name: "Tired But Wired",
    time: "7:30 AM",
    minutes: 450,
    focus: "Stretch · sauna* · breakfast",
    body: "Physically exhausted, mentally still switched on: calming classes, sauna access and blackout wind-down rooms to leave work mode behind.",
    line: "Your shift is over. Let your body know.",
    proposed: true
  }
];
const PEOPLE = [
  {
    id: "nurse",
    role: "The Nurse",
    name: "ICU, nights",
    shift: "7:00 PM – 7:30 AM",
    shiftEnd: 450,
    hue: 205,
    segment: "Healthcare",
    segmentRole: "Primary target, reached through hospital partners",
    segmentWhy: "Shift volume · employer access. Schedules run through the night, teams are already close-knit, and the need for fitness and recovery is clear.",
    stops: [
      { t: "7:30 AM", title: "Clock out", text: "Twelve hours on her feet. The rest of the city is just starting its day." },
      { t: "8:00 AM", title: "Tired But Wired", text: "Calming mobility and breathwork. Sauna where the club has one." },
      { t: "8:45 AM", title: "Wind down", text: "A blackout room and breakfast before the commute home." },
      { t: "9:30 AM", title: "Home to sleep", text: "Body told the shift is over." }
    ],
    research: [
      { figure: "26%", text: "of healthcare workers work overnight hours, nearly double the overall rate: about 2.3 million people.", source: "wong" },
      { figure: "52%", text: "of nurses scored at risk on physical activity, and about 50% on nutrition.", source: "hnhn" }
    ]
  },
  {
    id: "bartender",
    role: "The Bartender",
    name: "Cocktail bar, close",
    shift: "6:00 PM – 2:00 AM",
    shiftEnd: 120,
    hue: 28,
    segment: "Hospitality & nightlife",
    segmentRole: "Secondary audience; test willingness to pay before expanding",
    segmentWhy: "Schedule fit · community · cultural reach. The people working when the city plays.",
    stops: [
      { t: "2:00 AM", title: "Last call", text: "Bar closed, floor mopped, still wide awake." },
      { t: "2:45 AM", title: "Off the Clock", text: "Small-group movement and recovery with other people on the same clock." },
      { t: "3:45 AM", title: "Recover", text: "Stretch and a quiet room instead of a car or another bar." },
      { t: "4:30 AM", title: "Home", text: "Asleep before the sun is up." }
    ],
    research: [
      { figure: "14%", text: "of U.S. wage and salary workers work overnight hours (1 a.m. to 5 a.m.).", source: "wong" },
      { text: "Proposed launch test: willingness to pay among hospitality workers, before any expansion." }
    ]
  },
  {
    id: "dj",
    role: "The DJ",
    name: "Club residency",
    shift: "10:00 PM – 4:00 AM",
    shiftEnd: 240,
    hue: 265,
    segment: "Creatives & freelancers",
    segmentRole: "Secondary segment",
    segmentWhy: "Autonomy · less concentrated. Irregular hours, no employer benefit, a scene of their own.",
    stops: [
      { t: "4:00 AM", title: "Set ends", text: "Ears ringing, adrenaline still up." },
      { t: "4:30 AM", title: "Off the Clock", text: "Light movement and recovery as the night thins out." },
      { t: "5:30 AM", title: "Cold plunge, sauna", text: "Where the club offers them." },
      { t: "6:15 AM", title: "Home at blue hour", text: "The quiet half hour before the city wakes." }
    ],
    research: [
      { text: "Other secondary segment considered: global tech and finance (irregular calls, varied schedules)." },
      { text: "Creatives are less concentrated, so they are reached through the scene: social films and nightlife districts, not employers." }
    ]
  }
];
const PINS = [
  { id: "nyu", kind: "hospital", name: "NYU Langone · Bellevue", lat: 40.7405, lon: -73.9748, detail: "26% of healthcare workers work overnight hours, about 2.3 million people nationally.", source: "wong" },
  { id: "wc", kind: "hospital", name: "NewYork-Presbyterian Weill Cornell", lat: 40.7644, lon: -73.9542, detail: "52% of nurses scored at risk on physical activity; about 50% on nutrition.", source: "hnhn" },
  { id: "sinai", kind: "hospital", name: "Mount Sinai", lat: 40.79, lon: -73.9526, detail: "Hospital employers are the proposed distribution route: membership offered, and possibly subsidised, as a staff benefit." },
  { id: "cuimc", kind: "hospital", name: "NewYork-Presbyterian Columbia", lat: 40.841, lon: -73.942, detail: "Healthcare runs 24/7. Wellness was built around the 9-to-5." },
  { id: "les", kind: "nightlife", name: "Lower East Side", lat: 40.719, lon: -73.988, detail: "Hospitality and nightlife: schedule fit, community and cultural reach. The secondary audience to test." },
  { id: "ev", kind: "nightlife", name: "East Village", lat: 40.7275, lon: -73.984, detail: "Clocked Out: short films of real night-shift routines at 3 a.m. (proposed)." },
  { id: "mp", kind: "nightlife", name: "Meatpacking", lat: 40.7405, lon: -74.006, detail: 'Out-of-home: "Clock out. Level up." at staff exits and early-morning transit (proposed).' },
  { id: "hk", kind: "nightlife", name: "Hell's Kitchen", lat: 40.7638, lon: -73.9918, detail: "Bars and theatres clear out after midnight: the Off the Clock crowd." },
  { id: "hy", kind: "club", name: "Equinox Hudson Yards", lat: 40.7537, lon: -74.0012, detail: "Open today 5:30 AM – 11 PM Mon–Thu, to 10 PM Fri, 7 AM – 9 PM weekends.", source: "hours" },
  { id: "ws", kind: "club", name: "Equinox Wall Street", lat: 40.7071, lon: -74.0107, detail: "Open today 5:30 AM – 10 PM Mon–Thu, to 9 PM Fri, 8 AM – 7 PM weekends.", source: "hours" },
  { id: "p1", kind: "pilot", name: "Pilot zone · East Side medical corridor", lat: 40.747, lon: -73.979, proposed: true, detail: "Proposed first test: late sessions at a club near a major hospital cluster. Measure sign-ups, overnight usage, staffing and safety costs, and revenue before expanding." },
  { id: "p2", kind: "pilot", name: "Pilot zone · Upper East Side hospitals", lat: 40.77, lon: -73.956, proposed: true, detail: "Proposed second site if the first proves demand: employer partnership with a hospital, membership offered as a staff benefit." }
];
const SPACES = [
  {
    id: "floor",
    name: "The Floor",
    word: "Open",
    img: "deck/gym-night-hq.jpg",
    text: "The full training floor, lit low, with the skyline outside.",
    today: "Training floors exist at every club; most close around 10 to 11 PM.",
    proposed: "Kept open through the night at pilot clubs."
  },
  {
    id: "strength",
    name: "Strength",
    word: "Power",
    text: "Gearing Up before a shift: strength, energy, focus, in and out.",
    today: "Strength training and coached classes exist during club hours.",
    proposed: "A 5:30 PM pre-shift class built for 12-hour days."
  },
  {
    id: "restore",
    name: "Restore",
    word: "Slow",
    text: "Calming, low-intensity classes for the hours after a shift.",
    today: "Recovery-focused classes exist on daytime timetables.",
    proposed: "Tired But Wired at 7:30 AM, timed to shift change."
  },
  {
    id: "meditate",
    name: "Stillness",
    word: "Quiet",
    text: "Blackout wind-down rooms to tell the body the shift is over.",
    today: "Not a standard club space.",
    proposed: "Blackout wind-down rooms (pilot feature)."
  },
  {
    id: "mobility",
    name: "Mobility",
    word: "Loosen",
    text: "Stretching and mobility for people who spent twelve hours standing.",
    today: "Stretch areas exist during club hours.",
    proposed: "Guided mobility inside Off the Clock and Tired But Wired."
  },
  {
    id: "recovery",
    name: "Recovery",
    word: "Heat · cold",
    img: "deck/recovery-hq.jpg",
    text: "Sauna, cold plunge and spa, as the first thing after work rather than the last.",
    today: "Select clubs include sauna, cold plunge and spa services; offerings vary by club.",
    proposed: "Recovery spaces open overnight at pilot clubs."
  }
];
const LOCKERS = [
  {
    no: "02",
    title: "The Opportunity",
    object: "badge",
    slide: "Slide 2",
    teaser: "Fitness has a schedule problem.",
    body: [
      { p: "We built wellness around the 9-to-5. Healthcare runs 24/7." },
      { list: [["14%", "of U.S. wage and salary workers work overnight hours (1 a.m. to 5 a.m.)"], ["26%", "of healthcare workers do: nearly double, about 2.3 million people"]] },
      { p: "Healthcare, hospitality and essential workers are left out of a model built around daytime schedules. That gap is the opportunity." }
    ],
    sources: ["wong"]
  },
  {
    no: "03",
    title: "PESTLE",
    object: "compass",
    slide: "Slide 3",
    teaser: "External signals, business moves.",
    body: [
      { list: [
        ["Political", "Employer wellness programs → explore workplace and hospital partnerships"],
        ["Economic", "Off-peak usage hypothesis: clubs may have unused overnight capacity → test a separate access tier"],
        ["Social", 'Recovery over "grind" culture → lead with restoration'],
        ["Technology", "Sleep wearables and app habits → opt-in, shift-aware guidance"],
        ["Legal", "Health claims and late-night rules → review safety and compliance"],
        ["Environmental", "Night lighting and energy use → set operational guardrails"]
      ] },
      { p: "Each signal is a planning hypothesis, not proof of feasibility. Staffing, safety, claims, energy and noise are why this starts as a small pilot." }
    ]
  },
  {
    no: "04",
    title: "Five Forces",
    object: "knight",
    slide: "Slide 4",
    teaser: "Own what access-only gyms cannot.",
    body: [
      { list: [
        ["Rivalry", "24-hour access vs. premium experience → premium and after hours"],
        ["Buyer power", "Easy to switch memberships → ritual and community"],
        ["Substitutes", "Home gyms, Peloton, wearables → live recovery and a scene"],
        ["New entrants", "The after-hours format can be copied → a local partner network"],
        ["Supplier power", "Late-night trainers need incentives → a piloted staffing model"]
      ] },
      { h: "The position", p: "Not cheaper access. Better care at different hours." }
    ]
  },
  {
    no: "05",
    title: "Positioning",
    object: "map",
    slide: "Slide 5",
    teaser: "Premium fitness. On your clock.",
    body: [
      { p: "Premium clubs own the experience but are built around daytime. 24-hour gyms own flexibility but compete on price. Nightshift sits where premium meets night-ready." },
      { h: "Positioning statement", p: "For night-shift professionals: the premium fitness membership that runs on your clock. Off-peak classes, recovery spaces and community built around real shift rhythms." }
    ]
  },
  {
    no: "08",
    title: "Who Works When the City Plays",
    object: "lanyard",
    slide: "Slide 8",
    teaser: "Four segments, one to lead.",
    body: [
      { list: [
        ["Healthcare", "Partner route: shift volume, employer access"],
        ["Hospitality & nightlife", "Schedule fit, community, cultural reach"],
        ["Global tech / finance", "Secondary: irregular calls, varied schedules"],
        ["Creatives & freelancers", "Secondary: autonomy, less concentrated"]
      ] },
      { p: "Why healthcare: about 52% of nurses scored at risk on physical activity, and about 50% on nutrition." },
      { p: "Note: the slide labels hospitality the primary target; the speaker notes choose healthcare as primary and hospitality as secondary. This site follows the notes." }
    ],
    sources: ["hnhn"]
  },
  {
    no: "06",
    title: "The Big Idea",
    object: "key",
    slide: "Slides 6 and 11",
    teaser: "Your hours. Elevated.",
    body: [
      { p: "Not a late slot. A different fitness ritual: someone preparing for a shift and someone coming home from one need different things, and the club should feel designed for them." },
      { h: "Lines considered", list: [["The Other 9 to 5", "considered"], ["Own the Night", "considered"], ["Shift Change", "kept as the name of the programming"], ["Your Hours. Elevated.", "chosen: premium, inclusive, recovery-first"]] },
      { h: "Ruled out", p: 'No "grind harder" framing. No unverified 24/7 or medical-benefit claims. No suggestion that every club becomes 24/7.' }
    ]
  },
  {
    no: "07",
    title: "Shift Change",
    object: "watch",
    slide: "Slide 7",
    teaser: "Programming that follows the body clock.",
    body: [
      { list: SESSIONS.map((s) => [s.time, `${s.name}: ${s.focus}. ${s.body}`]) },
      { p: "First tested at clubs near major hospitals. *Amenities and session times are proposed pilot features, subject to each club's facilities and approval." }
    ]
  },
  {
    no: "09",
    title: "The Campaign",
    object: "poster",
    slide: "Slide 9",
    teaser: "Turn the shift into a culture.",
    body: [
      { list: [
        ["Streets", '"Clock out. Level up." posters at hospital staff entrances and on early-morning transit'],
        ["Social", "Clocked Out: short films of real night-shift routines at 3 a.m., about recovery and feeling understood"],
        ["Workplaces", "Hospitals introduce the membership to staff and may help subsidise it; employers invest in the people who keep them running around the clock (CSR)"]
      ] },
      { p: "One campaign, three touchpoints: streets, social, workplaces. All proposed." }
    ]
  },
  {
    no: "12",
    title: "The Price Barrier",
    object: "tag",
    slide: "Slide 12",
    teaser: "A premium concept must feel worth it, and be viable after hours.",
    body: [
      { list: [
        ["Targeted access", "An off-peak tier that uses quieter-hour capacity, not blanket discounting"],
        ["Distribution", "Employer and hospital partnerships that may cover part of the cost as a staff benefit"],
        ["Proof before scale", "Test demand, staffing and contribution margin first"]
      ] },
      { p: "Replacing a nurse can cost tens of thousands of dollars, so a wellness benefit could support retention. That has to be validated, not assumed." },
      { h: "Pilot measures", p: "Sign-ups · overnight usage · staffing and safety costs · actual revenue." },
      { p: 'We see your hours. Not "work harder."' }
    ]
  },
  {
    no: "10",
    title: "Process",
    object: "notebook",
    slide: "Slides 10 and 11",
    teaser: "AI built options. People made choices.",
    body: [
      { list: [
        ["Research", "AI scanned shift-work and recovery patterns → human check: claims verified against published sources"],
        ["Segment", "AI explored candidate personas → human check: the segment was chosen by people"],
        ["Create", "AI drafted images and slogans → human check: matched to the Equinox tone"],
        ["Review", "AI simulated nurse and bartender feedback → human check: assumptions flagged for real testing"]
      ] },
      { p: "AI-generated images are concept art. Simulated personas do not replace interviews or experiments." }
    ]
  },
  {
    no: "14",
    title: "Sources",
    object: "folder",
    slide: "Slide 14",
    teaser: "Evidence and disclosure.",
    body: [
      { p: "An independent concept by Sawyer. Not an official Equinox product and not affiliated with or endorsed by Equinox. Late-night sessions, prices, off-peak capacity, partnerships and operating feasibility all require validation." },
      { p: "Photographs are AI-generated concept art. The athlete in the opening is a stock 3D character standing in for filmed footage." }
    ],
    sources: ["wong", "hnhn", "benefits", "hours"]
  }
];
const fmt = (m) => {
  m = (Math.round(m) % 1440 + 1440) % 1440;
  let h = Math.floor(m / 60);
  const mm = m % 60;
  const ap = h < 12 ? "AM" : "PM";
  h = h % 12 || 12;
  return `${h}:${String(mm).padStart(2, "0")} ${ap}`;
};
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const seg = (p, a, b) => clamp01((p - a) / (b - a));
function Opening({ modelUrl }) {
  const sec = reactExports.useRef(null);
  const canvas = reactExports.useRef(null);
  const clock = reactExports.useRef(null);
  const note = reactExports.useRef(null);
  const black = reactExports.useRef(null);
  const cue = reactExports.useRef(null);
  const lines = reactExports.useRef([]);
  const [step, setStep] = reactExports.useState(0);
  const sceneRef = reactExports.useRef(null);
  const paint = (p) => {
    sceneRef.current?.setProgress(Math.min(p / 0.8, 1));
    const curl = seg(p, 0, 0.58);
    if (clock.current) {
      clock.current.textContent = fmt(1127 + (1380 - 1127) * curl);
      clock.current.parentElement.style.opacity = String(1 - seg(p, 0.74, 0.8));
    }
    if (note.current) note.current.style.opacity = String(seg(p, 0.56, 0.62) * (1 - seg(p, 0.74, 0.79)));
    if (cue.current) cue.current.style.opacity = String(1 - seg(p, 0, 0.04));
    if (black.current) black.current.style.opacity = String(seg(p, 0.74, 0.82));
    lines.current.forEach((l, i) => {
      if (!l) return;
      const a = 0.83 + i * 0.045, t = seg(p, a, a + 0.05);
      l.style.opacity = String(t);
      l.style.transform = `translateY(${(1 - t) * 30}px)`;
    });
    sound.setNight(seg(p, 0.1, 0.6));
  };
  reactExports.useEffect(() => {
    if (!canvas.current || !modelUrl) return;
    let disposed = false;
    (async () => {
      const m = await manifest();
      if (disposed) return;
      if (m.curl?.count) {
        sceneRef.current = await frameSequence(canvas.current, m.curl);
      } else {
        const s = createOpening(canvas.current, modelUrl);
        sceneRef.current = s;
        await s.ready;
      }
      const st = ScrollTrigger.getById("opening");
      paint(reducedMotion ? [0, 0.62, 1][step] : st?.progress ?? 0);
    })();
    const onR = () => sceneRef.current?.resize();
    addEventListener("resize", onR);
    return () => {
      disposed = true;
      removeEventListener("resize", onR);
      sceneRef.current?.dispose();
    };
  }, [modelUrl]);
  reactExports.useEffect(() => {
    if (reducedMotion) return;
    const st = ScrollTrigger.create({
      id: "opening",
      trigger: sec.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => paint(s.progress),
      onToggle: (s) => sceneRef.current?.setActive(s.isActive)
    });
    paint(0);
    return () => st.kill();
  }, []);
  reactExports.useEffect(() => {
    if (reducedMotion) paint([0, 0.62, 1][step]);
  }, [step]);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("section", { id: "opening", ref: sec, className: "opening", style: reducedMotion ? { height: "100vh" } : void 0, "aria-label": "Opening: sunset to night", children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "stage", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("canvas", { ref: canvas, "aria-hidden": "true" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "scrim", "aria-hidden": "true" }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "clock", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap", children: "Manhattan, tonight" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "d chromeText", ref: clock, children: "6:47 PM" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "note", ref: note, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "d md", children: [
        "Most clubs",
        /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
        "close at 11."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "it chromeText nightStarts", children: "Then the night shift starts." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { margin: "14px 0 0", color: "#d9dde3", fontSize: 14 }, children: "Equinox Hudson Yards, Monday to Thursday: 5:30 AM to 11 PM." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cue cap", ref: cue, children: [
      "Scroll to lift",
      /* @__PURE__ */ jsxRuntimeExports.jsx("i", {})
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "black", ref: black }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "title", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h1", { className: "d xl", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "l", style: { display: "block" }, ref: (el) => lines.current[0] = el, children: "The city never sleeps." }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "l chromeText", style: { display: "block" }, ref: (el) => lines.current[1] = el, children: "Neither do we." })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "sig l", ref: (el) => lines.current[2] = el, children: "Equinox Nightshift" })
    ] }),
    reducedMotion && /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "btn rm-step", onClick: () => setStep((s) => (s + 1) % 3), children: ["Show 11 PM", "Show title", "Back to sunset"][step] })
  ] }) });
}
async function frameSequence(c, spec) {
  const dir = innerWidth / innerHeight < 0.9 && spec.mobileDir ? spec.mobileDir : spec.dir;
  const imgs = Array(spec.count).fill(null);
  const ctx2 = c.getContext("2d");
  let p = 0;
  const load = (i) => assetUrl(`${dir}/${String(i + 1).padStart(4, "0")}.webp`).then((u) => {
    if (!u) return;
    const im = new Image();
    im.onload = () => {
      imgs[i] = im;
      draw();
    };
    im.src = u;
  });
  const order = [...Array(spec.count).keys()].sort((a, b) => a % 8 - b % 8 || a - b);
  (async () => {
    for (let k = 0; k < order.length; k += 6) await Promise.all(order.slice(k, k + 6).map(load));
  })();
  function draw() {
    const w = c.clientWidth * devicePixelRatio, h = c.clientHeight * devicePixelRatio;
    if (c.width !== w) {
      c.width = w;
      c.height = h;
    }
    let i = Math.round(p * (spec.count - 1));
    let im = imgs[i];
    for (let d = 1; !im && d < spec.count; d++) im = imgs[i - d] ?? imgs[i + d];
    if (!im) return;
    const s = Math.max(w / im.width, h / im.height);
    ctx2.drawImage(im, (w - im.width * s) / 2, (h - im.height * s) / 2, im.width * s, im.height * s);
  }
  return { setProgress(v) {
    p = v;
    draw();
  }, resize: draw, setActive() {
  }, dispose() {
  } };
}
function useAsset(path, optional = false) {
  const [url, setUrl] = reactExports.useState(null);
  reactExports.useEffect(() => {
    let live = true;
    if (!path) return;
    (async () => {
      if (optional && !await hasAsset(path)) return;
      const u = await assetUrl(path);
      if (live) setUrl(u);
    })();
    return () => {
      live = false;
    };
  }, [path, optional]);
  return url;
}
function useReveal() {
  const ref = reactExports.useRef(null);
  reactExports.useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("on")), { threshold: 0.15 });
    root.querySelectorAll(".reveal").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}
function useNear(ref, margin = "200px") {
  const [near, setNear] = reactExports.useState(false);
  reactExports.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return near;
}
const inRange = (m, [a, b]) => a <= b ? m >= a && m < b : m >= a || m < b;
function offerAt(m) {
  const open = inRange(m, CLUB_HOURS.monThu);
  const s = (id) => SESSIONS.find((x) => x.id === id);
  if (inRange(m, [1020, 1200])) return { open, title: s("gear").name, sub: s("gear").focus, line: s("gear").line, proposed: true, time: s("gear").time };
  if (inRange(m, [1200, 1380])) return { open, title: "The floor", sub: "Strength · classes · recovery", line: "Open today. Most night workers are already at work.", proposed: false };
  if (inRange(m, [1380, 120])) return { open, title: "Open late", sub: "Training floor · recovery spaces", line: "Today the doors are locked. Nightshift keeps them open.", proposed: true };
  if (inRange(m, [120, 330])) return { open, title: s("off").name, sub: s("off").focus, line: s("off").line, proposed: true, time: s("off").time };
  if (inRange(m, [330, 600])) return { open, title: s("wired").name, sub: s("wired").focus, line: s("wired").line, proposed: true, time: s("wired").time };
  return { open, title: "Daytime", sub: "The 9-to-5 crowd", line: "The schedule the whole wellness industry was built around.", proposed: false };
}
function grade(m) {
  const h = m / 60;
  if (h >= 17 && h < 20) return { img: "night", tint: "rgba(255,140,60,.28)", f: "brightness(.9) saturate(1.1)" };
  if (h >= 20 || h < 5) return { img: "night", tint: "rgba(10,20,60,.35)", f: "brightness(.75)" };
  if (h >= 5 && h < 9) return { img: "dawn", tint: "rgba(120,150,210,.18)", f: "brightness(.95)" };
  return { img: "night", tint: "rgba(220,225,235,.38)", f: "brightness(1.25) saturate(.3) contrast(.85)" };
}
function Shift() {
  const [m, setM] = reactExports.useState(180);
  const [touched, setTouched] = reactExports.useState(false);
  const dial = reactExports.useRef(null);
  const ref = useReveal();
  const night = useAsset("deck/gym-night-hq.jpg");
  const dawn = useAsset("deck/recovery-hq.jpg");
  const o = offerAt(m), g = grade(m);
  const last = reactExports.useRef(m);
  const set = (v) => {
    v = (Math.round(v / 15) * 15 % 1440 + 1440) % 1440;
    if (v !== last.current) {
      sound.tick();
      last.current = v;
    }
    setM(v);
    setTouched(true);
  };
  const fromPointer = (e) => {
    const r = dial.current.getBoundingClientRect();
    const a = Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2)));
    set((a / (2 * Math.PI) * 1440 + 1440) % 1440);
  };
  const key = (e) => {
    const d = { ArrowRight: 30, ArrowUp: 30, ArrowLeft: -30, ArrowDown: -30, PageUp: 60, PageDown: -60 }[e.key];
    if (d) {
      e.preventDefault();
      set(m + d);
    }
  };
  const R = 200, ang = (x) => x / 1440 * 2 * Math.PI - Math.PI / 2;
  const P = (x, r) => [250 + r * Math.cos(ang(x)), 250 + r * Math.sin(ang(x))];
  const arc = (a, b, r) => {
    if (b <= a) b += 1440;
    const [x1, y1] = P(a, r), [x2, y2] = P(b, r);
    return `M${x1} ${y1}A${r} ${r} 0 ${b - a > 720 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  const [hx, hy] = P(m, R);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { id: "shift", className: "ch", ref, "aria-labelledby": "shift-h", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shiftBg", "aria-hidden": "true", children: [
      night && /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: night, alt: "", style: { opacity: g.img === "night" ? 1 : 0, filter: g.f } }),
      dawn && /* @__PURE__ */ jsxRuntimeExports.jsx("img", { src: dawn, alt: "", style: { opacity: g.img === "dawn" ? 1 : 0, filter: g.f } }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "tint", style: { background: g.tint } })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chHead", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chNo", children: "01" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "shift-h", className: "d lg", tabIndex: -1, children: "The Shift" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cap", children: "Concept image, AI-generated" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "shift", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "div",
        {
          className: "dial",
          ref: dial,
          onPointerDown: (e) => {
            e.target.setPointerCapture?.(e.pointerId);
            fromPointer(e);
          },
          onPointerMove: (e) => e.buttons && fromPointer(e),
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { viewBox: "0 0 500 500", "aria-hidden": "true", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("defs", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("linearGradient", { id: "chr", x1: "0", y1: "0", x2: "1", y2: "1", children: [
                /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0", stopColor: "#6b717b" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: ".3", stopColor: "#f3f5f8" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: ".55", stopColor: "#8a919c" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: ".8", stopColor: "#e3e7ec" }),
                /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "1", stopColor: "#5d636d" })
              ] }) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "250", cy: "250", r: R, fill: "none", stroke: "rgba(255,255,255,.1)", strokeWidth: "1" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: arc(CLUB_HOURS.monThu[0], CLUB_HOURS.monThu[1], R + 18), stroke: "rgba(255,255,255,.55)", strokeWidth: "2", fill: "none" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: arc(CLUB_HOURS.monThu[1], CLUB_HOURS.monThu[0], R + 18), stroke: "#8fb4ff", strokeWidth: "2", strokeDasharray: "2 6", fill: "none" }),
              [...Array(96)].map((_, i) => {
                const [x1, y1] = P(i * 15, R - (i % 4 ? 6 : 14)), [x2, y2] = P(i * 15, R);
                return /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1, y1, x2, y2, stroke: i % 4 ? "rgba(255,255,255,.18)" : "rgba(255,255,255,.5)" }, i);
              }),
              SESSIONS.map((s) => {
                const [x, y] = P(s.minutes, R - 30);
                return /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: x, cy: y, r: "4", fill: "#8fb4ff" }, s.id);
              }),
              [[0, "12 AM"], [360, "6 AM"], [720, "12 PM"], [1080, "6 PM"]].map(([v, t]) => {
                const [x, y] = P(v, R + 44);
                return /* @__PURE__ */ jsxRuntimeExports.jsx("text", { x, y: y + 4, textAnchor: "middle", fill: "#8d95a3", fontSize: "12", letterSpacing: "2", fontFamily: "Inter", children: t }, t);
              }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("line", { x1: "250", y1: "250", x2: hx, y2: hy, stroke: "url(#chr)", strokeWidth: "2" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: hx, cy: hy, r: "15", fill: "url(#chr)" }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "250", cy: "250", r: "3", fill: "#f1f2f4" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "center", children: [
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "d chromeText", children: fmt(m) }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap", style: { marginTop: 10 }, children: touched ? o.title : "Drag the hour" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx(
              "div",
              {
                role: "slider",
                tabIndex: 0,
                "aria-label": "Hour of the night",
                "aria-valuemin": 0,
                "aria-valuemax": 1439,
                "aria-valuenow": m,
                "aria-valuetext": fmt(m),
                onKeyDown: key,
                style: { position: "absolute", left: `${hx / 500 * 100}%`, top: `${hy / 500 * 100}%`, width: 44, height: 44, margin: "-22px 0 0 -22px", borderRadius: "50%" }
              }
            )
          ]
        }
      ),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "shiftInfo", "aria-live": "polite", children: !touched ? /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "d md", style: { maxWidth: "11ch" }, children: [
        "Every hour has someone at work. ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "it mute", children: "Drag the clock." })
      ] }) : /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap", children: o.time ? `Shift Change · ${o.time}` : fmt(m) }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "d lg", style: { marginTop: 8 }, children: o.title }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mute", style: { margin: "10px 0 0" }, children: o.sub }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "it", style: { fontSize: "clamp(22px,2.4vw,30px)", margin: "16px 0 0" }, children: o.line })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "row2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cap", children: "Today" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "status" + (o.open ? "" : " closed"), children: o.open ? "Open" : "Closed" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "src", children: [
              CLUB_HOURS.name,
              ", Mon–Thu 5:30 AM – 11 PM · ",
              SOURCES.hours.short
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "row2", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cap", children: "Nightshift" }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "status", children: "Open" }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { marginTop: 10 }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mark " + (o.proposed ? "p" : "t"), children: o.proposed ? "Proposed" : "Exists today" }) })
          ] })
        ] })
      ] }) })
    ] })
  ] });
}
function Silhouette({ id, hue }) {
  const rim = `hsl(${hue},80%,78%)`;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("svg", { className: "sil", viewBox: "0 0 300 420", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("defs", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("linearGradient", { id: "r" + id, x1: "0", x2: "1", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0", stopColor: rim, stopOpacity: ".95" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: ".35", stopColor: rim, stopOpacity: "0" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("radialGradient", { id: "g" + id, cx: ".3", cy: ".3", r: ".8", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0", stopColor: `hsl(${hue},60%,30%)`, stopOpacity: ".55" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "1", stopColor: "#000", stopOpacity: "0" })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("ellipse", { cx: "150", cy: "170", rx: "190", ry: "220", fill: `url(#g${id})` }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M150 52c-34 0-58 27-58 62 0 22 9 40 22 52l-4 22c-46 10-80 34-92 74L6 420h288l-12-158c-12-40-46-64-92-74l-4-22c13-12 22-30 22-52 0-35-24-62-58-62z", fill: "#030406", stroke: `url(#r${id})`, strokeWidth: "2.2" }),
    id === "nurse" && /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "none", stroke: rim, strokeOpacity: ".7", strokeWidth: "2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M110 196c10 40 22 70 40 92 18-22 30-52 40-92" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "136", y: "288", width: "28", height: "38", rx: "3" })
    ] }),
    id === "bartender" && /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "none", stroke: rim, strokeOpacity: ".7", strokeWidth: "2", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M196 196c24 6 46 18 60 36l-10 70c-12-24-30-40-56-48z" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M204 214l40 22M200 232l38 22" })
    ] }),
    id === "dj" && /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { fill: "none", stroke: rim, strokeOpacity: ".8", strokeWidth: "3", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M96 196c0-20 24-36 54-36s54 16 54 36" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "84", y: "190", width: "22", height: "32", rx: "8" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "194", y: "190", width: "22", height: "32", rx: "8" })
    ] })
  ] });
}
function Portrait({ p, on: on2, pick }) {
  const photo = useAsset(`people/${p.id}.jpg`, true);
  const bg = photo ? { backgroundImage: `url(${photo})`, backgroundSize: "cover", backgroundPosition: "center" } : { background: `radial-gradient(ellipse 60% 45% at 38% 34%, hsla(${p.hue},70%,62%,.34), transparent 70%), radial-gradient(ellipse 30% 70% at 85% 60%, hsla(${p.hue},40%,40%,.25), transparent 70%), linear-gradient(180deg,#0b0f18,#030406)` };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "portrait", "aria-pressed": on2, onClick: pick, "aria-label": `${p.role}: follow their night`, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bgp", style: bg }),
    !photo && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "word", "aria-hidden": "true", children: p.id }),
    !photo && /* @__PURE__ */ jsxRuntimeExports.jsx(Silhouette, { id: p.id, hue: p.hue }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "meta", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap", children: p.shift }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "d md", style: { marginTop: 6 }, children: p.role })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "cap", "aria-hidden": "true", children: on2 ? "Following" : "Follow" })
    ] })
  ] });
}
function People() {
  const [sel, setSel] = reactExports.useState(null);
  const [stop, setStop] = reactExports.useState(0);
  const [more, setMore] = reactExports.useState(false);
  const p = PEOPLE.find((x) => x.id === sel);
  const pick = (id) => {
    setSel((s) => s === id ? null : id);
    setStop(0);
    setMore(false);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { id: "people", className: "ch", "aria-labelledby": "people-h", style: { background: "linear-gradient(180deg,var(--black),var(--navy) 60%,var(--black))" }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chHead", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chNo", children: "02" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "people-h", className: "d lg", tabIndex: -1, children: "The People" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "it mute", style: { fontSize: "clamp(20px,2vw,26px)", margin: 0, maxWidth: "26ch" }, children: "Choose someone. Follow their night." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "people", children: PEOPLE.map((x) => /* @__PURE__ */ jsxRuntimeExports.jsx(Portrait, { p: x, on: sel === x.id, pick: () => pick(x.id) }, x.id)) }),
    p && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "journey", "aria-live": "polite", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cap", children: [
          p.role,
          " · ",
          p.name,
          " · illustrative persona"
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "stops", role: "tablist", "aria-label": "Their night", children: p.stops.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { role: "tab", "aria-selected": stop === i, "aria-current": stop === i, onClick: () => setStop(i), children: s.t }, i)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsx(
          "input",
          {
            className: "scrub",
            type: "range",
            min: 0,
            max: 300,
            value: stop * 100,
            "aria-label": "Scrub through their night",
            onChange: (e) => setStop(Math.round(+e.target.value / 100))
          }
        ),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "d lg", style: { marginTop: 18 }, children: p.stops[stop].title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { fontSize: 18, maxWidth: "40ch", margin: "14px 0 0" }, children: p.stops[stop].text }),
        stop > 0 && stop < 3 && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { style: { marginTop: 14 }, children: /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mark p", children: "Proposed session" }) })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap", children: "Segment" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "d md", style: { marginTop: 8 }, children: p.segment }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mute", style: { margin: "10px 0 18px" }, children: p.segmentRole }),
        !more ? /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "btn", onClick: () => setMore(true), children: "Why this segment" }) : /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { marginTop: 0 }, children: p.segmentWhy }),
          p.research.map((r, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { borderTop: "1px solid var(--hair)", padding: "14px 0" }, children: [
            r.figure && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "fig chromeText", children: r.figure }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { margin: "6px 0 0" }, children: r.text }),
            r.source && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "src", children: SOURCES[r.source].short })
          ] }, i))
        ] })
      ] })
    ] })
  ] });
}
const Queens = [
  [
    [
      -73.8205,
      40.80101
    ],
    [
      -73.8137,
      40.79708
    ],
    [
      -73.81225,
      40.79813
    ],
    [
      -73.8054,
      40.79617
    ],
    [
      -73.79641,
      40.79573
    ],
    [
      -73.79443,
      40.79481
    ],
    [
      -73.79495,
      40.79177
    ],
    [
      -73.79281,
      40.78878
    ],
    [
      -73.79028,
      40.79032
    ],
    [
      -73.78318,
      40.79087
    ],
    [
      -73.78434,
      40.79175
    ],
    [
      -73.78175,
      40.79113
    ],
    [
      -73.78079,
      40.79404
    ],
    [
      -73.78326,
      40.79492
    ],
    [
      -73.77936,
      40.79669
    ],
    [
      -73.77687,
      40.79645
    ],
    [
      -73.77063,
      40.78846
    ],
    [
      -73.77427,
      40.78676
    ],
    [
      -73.77634,
      40.78849
    ],
    [
      -73.7682,
      40.77944
    ],
    [
      -73.76678,
      40.77981
    ],
    [
      -73.76816,
      40.7794
    ],
    [
      -73.7651,
      40.7738
    ],
    [
      -73.75864,
      40.76736
    ],
    [
      -73.75494,
      40.76609
    ],
    [
      -73.75107,
      40.76176
    ],
    [
      -73.74656,
      40.75934
    ],
    [
      -73.74466,
      40.75656
    ],
    [
      -73.75507,
      40.76753
    ],
    [
      -73.75439,
      40.76875
    ],
    [
      -73.75557,
      40.77153
    ],
    [
      -73.75337,
      40.77321
    ],
    [
      -73.75552,
      40.7777
    ],
    [
      -73.75081,
      40.78289
    ],
    [
      -73.70273,
      40.75325
    ],
    [
      -73.70135,
      40.75078
    ],
    [
      -73.70002,
      40.73924
    ],
    [
      -73.70766,
      40.72783
    ],
    [
      -73.71829,
      40.72604
    ],
    [
      -73.73033,
      40.72216
    ],
    [
      -73.72689,
      40.70998
    ],
    [
      -73.72563,
      40.67959
    ],
    [
      -73.72756,
      40.67416
    ],
    [
      -73.72833,
      40.66304
    ],
    [
      -73.72593,
      40.65773
    ],
    [
      -73.72523,
      40.652
    ],
    [
      -73.73514,
      40.64973
    ],
    [
      -73.74144,
      40.64689
    ],
    [
      -73.74227,
      40.64012
    ],
    [
      -73.73996,
      40.63514
    ],
    [
      -73.74247,
      40.63512
    ],
    [
      -73.74096,
      40.6373
    ],
    [
      -73.74397,
      40.63788
    ],
    [
      -73.74373,
      40.63902
    ],
    [
      -73.7448,
      40.63708
    ],
    [
      -73.74679,
      40.63678
    ],
    [
      -73.74533,
      40.63837
    ],
    [
      -73.74702,
      40.63691
    ],
    [
      -73.74617,
      40.6404
    ],
    [
      -73.74729,
      40.64319
    ],
    [
      -73.74885,
      40.64517
    ],
    [
      -73.75476,
      40.64781
    ],
    [
      -73.74742,
      40.64141
    ],
    [
      -73.74855,
      40.63541
    ],
    [
      -73.76501,
      40.62941
    ],
    [
      -73.77077,
      40.62003
    ],
    [
      -73.77173,
      40.62359
    ],
    [
      -73.77518,
      40.61926
    ],
    [
      -73.77174,
      40.62361
    ],
    [
      -73.77619,
      40.62743
    ],
    [
      -73.77924,
      40.62732
    ],
    [
      -73.78522,
      40.62006
    ],
    [
      -73.78446,
      40.61703
    ],
    [
      -73.78091,
      40.6136
    ],
    [
      -73.7914,
      40.60761
    ],
    [
      -73.79117,
      40.60847
    ],
    [
      -73.79481,
      40.61038
    ],
    [
      -73.8008,
      40.61193
    ],
    [
      -73.79457,
      40.62262
    ],
    [
      -73.78968,
      40.62261
    ],
    [
      -73.78347,
      40.62812
    ],
    [
      -73.78265,
      40.63025
    ],
    [
      -73.7895,
      40.63427
    ],
    [
      -73.79812,
      40.63104
    ],
    [
      -73.79081,
      40.63431
    ],
    [
      -73.79222,
      40.63589
    ],
    [
      -73.81819,
      40.64633
    ],
    [
      -73.82125,
      40.64914
    ],
    [
      -73.82348,
      40.65537
    ],
    [
      -73.82234,
      40.65936
    ],
    [
      -73.8187,
      40.66111
    ],
    [
      -73.8113,
      40.66063
    ],
    [
      -73.81867,
      40.66213
    ],
    [
      -73.82352,
      40.66008
    ],
    [
      -73.82498,
      40.65543
    ],
    [
      -73.82311,
      40.648
    ],
    [
      -73.82614,
      40.65008
    ],
    [
      -73.82636,
      40.64833
    ],
    [
      -73.82853,
      40.64913
    ],
    [
      -73.83094,
      40.65163
    ],
    [
      -73.83161,
      40.65375
    ],
    [
      -73.82901,
      40.65611
    ],
    [
      -73.83222,
      40.65446
    ],
    [
      -73.82897,
      40.65721
    ],
    [
      -73.83016,
      40.6598
    ],
    [
      -73.82909,
      40.65733
    ],
    [
      -73.83185,
      40.65489
    ],
    [
      -73.8329,
      40.65748
    ],
    [
      -73.83194,
      40.65617
    ],
    [
      -73.8326,
      40.65783
    ],
    [
      -73.83097,
      40.65823
    ],
    [
      -73.83338,
      40.65805
    ],
    [
      -73.83106,
      40.64856
    ],
    [
      -73.83434,
      40.6481
    ],
    [
      -73.8357,
      40.64867
    ],
    [
      -73.83874,
      40.66245
    ],
    [
      -73.83998,
      40.6619
    ],
    [
      -73.83979,
      40.66049
    ],
    [
      -73.83592,
      40.6455
    ],
    [
      -73.84951,
      40.64413
    ],
    [
      -73.85242,
      40.64739
    ],
    [
      -73.8494,
      40.65143
    ],
    [
      -73.85251,
      40.65055
    ],
    [
      -73.85592,
      40.65131
    ],
    [
      -73.86136,
      40.65641
    ],
    [
      -73.85983,
      40.65698
    ],
    [
      -73.85964,
      40.65846
    ],
    [
      -73.86125,
      40.65872
    ],
    [
      -73.85977,
      40.65828
    ],
    [
      -73.86088,
      40.65691
    ],
    [
      -73.86317,
      40.65828
    ],
    [
      -73.85762,
      40.66012
    ],
    [
      -73.85843,
      40.66345
    ],
    [
      -73.85568,
      40.66387
    ],
    [
      -73.85763,
      40.67166
    ],
    [
      -73.86039,
      40.67127
    ],
    [
      -73.86235,
      40.67916
    ],
    [
      -73.86329,
      40.67908
    ],
    [
      -73.8641,
      40.68237
    ],
    [
      -73.86603,
      40.68192
    ],
    [
      -73.86892,
      40.69515
    ],
    [
      -73.87402,
      40.69419
    ],
    [
      -73.88963,
      40.68424
    ],
    [
      -73.89015,
      40.685
    ],
    [
      -73.89252,
      40.68342
    ],
    [
      -73.89417,
      40.68528
    ],
    [
      -73.89647,
      40.68234
    ],
    [
      -73.90116,
      40.68788
    ],
    [
      -73.90123,
      40.69144
    ],
    [
      -73.9058,
      40.69413
    ],
    [
      -73.90426,
      40.6957
    ],
    [
      -73.91181,
      40.69994
    ],
    [
      -73.91068,
      40.70105
    ],
    [
      -73.9129,
      40.70236
    ],
    [
      -73.91181,
      40.70343
    ],
    [
      -73.92189,
      40.7094
    ],
    [
      -73.92075,
      40.71053
    ],
    [
      -73.92412,
      40.71514
    ],
    [
      -73.92057,
      40.716
    ],
    [
      -73.92224,
      40.71638
    ],
    [
      -73.92515,
      40.72232
    ],
    [
      -73.92442,
      40.72359
    ],
    [
      -73.92037,
      40.72368
    ],
    [
      -73.9249,
      40.72451
    ],
    [
      -73.92923,
      40.72826
    ],
    [
      -73.93804,
      40.73051
    ],
    [
      -73.94162,
      40.73584
    ],
    [
      -73.94594,
      40.73751
    ],
    [
      -73.94146,
      40.73925
    ],
    [
      -73.93859,
      40.74293
    ],
    [
      -73.94002,
      40.74321
    ],
    [
      -73.94271,
      40.73912
    ],
    [
      -73.94715,
      40.7379
    ],
    [
      -73.9538,
      40.73982
    ],
    [
      -73.96073,
      40.73808
    ],
    [
      -73.96261,
      40.7388
    ],
    [
      -73.95978,
      40.7435
    ],
    [
      -73.96065,
      40.74413
    ],
    [
      -73.95878,
      40.74456
    ],
    [
      -73.95965,
      40.74522
    ],
    [
      -73.95849,
      40.74499
    ],
    [
      -73.95932,
      40.74554
    ],
    [
      -73.95679,
      40.74884
    ],
    [
      -73.95318,
      40.74773
    ],
    [
      -73.9562,
      40.74969
    ],
    [
      -73.95507,
      40.74963
    ],
    [
      -73.9435,
      40.7645
    ],
    [
      -73.93984,
      40.76799
    ],
    [
      -73.9349,
      40.77004
    ],
    [
      -73.93444,
      40.77146
    ],
    [
      -73.93781,
      40.77356
    ],
    [
      -73.93638,
      40.77692
    ],
    [
      -73.93391,
      40.77812
    ],
    [
      -73.92861,
      40.77659
    ],
    [
      -73.91717,
      40.78419
    ],
    [
      -73.90986,
      40.79095
    ],
    [
      -73.90033,
      40.78901
    ],
    [
      -73.89593,
      40.78565
    ],
    [
      -73.89875,
      40.78278
    ],
    [
      -73.90115,
      40.78271
    ],
    [
      -73.90258,
      40.78029
    ],
    [
      -73.90129,
      40.78186
    ],
    [
      -73.89438,
      40.78424
    ],
    [
      -73.89606,
      40.78316
    ],
    [
      -73.89536,
      40.78166
    ],
    [
      -73.8946,
      40.78225
    ],
    [
      -73.89534,
      40.78159
    ],
    [
      -73.89306,
      40.78185
    ],
    [
      -73.89275,
      40.78297
    ],
    [
      -73.89165,
      40.78219
    ],
    [
      -73.89301,
      40.7818
    ],
    [
      -73.8912,
      40.77856
    ],
    [
      -73.89252,
      40.7774
    ],
    [
      -73.89183,
      40.77488
    ],
    [
      -73.89009,
      40.77778
    ],
    [
      -73.88945,
      40.77353
    ],
    [
      -73.88392,
      40.77413
    ],
    [
      -73.88488,
      40.77999
    ],
    [
      -73.87871,
      40.78059
    ],
    [
      -73.8797,
      40.78288
    ],
    [
      -73.87516,
      40.78151
    ],
    [
      -73.87125,
      40.78604
    ],
    [
      -73.86978,
      40.78534
    ],
    [
      -73.86788,
      40.78736
    ],
    [
      -73.86987,
      40.78509
    ],
    [
      -73.86849,
      40.78366
    ],
    [
      -73.87256,
      40.78082
    ],
    [
      -73.85505,
      40.7722
    ],
    [
      -73.85646,
      40.77032
    ],
    [
      -73.85821,
      40.77032
    ],
    [
      -73.85625,
      40.76889
    ],
    [
      -73.86275,
      40.76676
    ],
    [
      -73.85884,
      40.76206
    ],
    [
      -73.85696,
      40.76407
    ],
    [
      -73.85758,
      40.76307
    ],
    [
      -73.85659,
      40.76272
    ],
    [
      -73.85818,
      40.7624
    ],
    [
      -73.85661,
      40.76165
    ],
    [
      -73.85859,
      40.76192
    ],
    [
      -73.85069,
      40.75945
    ],
    [
      -73.8493,
      40.76024
    ],
    [
      -73.84987,
      40.7611
    ],
    [
      -73.85207,
      40.76039
    ],
    [
      -73.84981,
      40.76127
    ],
    [
      -73.84859,
      40.76018
    ],
    [
      -73.83913,
      40.76599
    ],
    [
      -73.83959,
      40.76711
    ],
    [
      -73.84449,
      40.76546
    ],
    [
      -73.84781,
      40.76677
    ],
    [
      -73.8486,
      40.76982
    ],
    [
      -73.84977,
      40.76994
    ],
    [
      -73.84867,
      40.77076
    ],
    [
      -73.8513,
      40.77181
    ],
    [
      -73.84898,
      40.77356
    ],
    [
      -73.84897,
      40.77802
    ],
    [
      -73.84964,
      40.77948
    ],
    [
      -73.85148,
      40.77896
    ],
    [
      -73.84982,
      40.77963
    ],
    [
      -73.85236,
      40.77917
    ],
    [
      -73.84956,
      40.77988
    ],
    [
      -73.85167,
      40.78004
    ],
    [
      -73.84949,
      40.78007
    ],
    [
      -73.85094,
      40.78112
    ],
    [
      -73.84925,
      40.78226
    ],
    [
      -73.85528,
      40.78198
    ],
    [
      -73.85953,
      40.78553
    ],
    [
      -73.85813,
      40.78705
    ],
    [
      -73.85284,
      40.78821
    ],
    [
      -73.8548,
      40.78861
    ],
    [
      -73.85447,
      40.79026
    ],
    [
      -73.85265,
      40.79112
    ],
    [
      -73.85369,
      40.79402
    ],
    [
      -73.85263,
      40.79494
    ],
    [
      -73.84906,
      40.79336
    ],
    [
      -73.84871,
      40.79542
    ],
    [
      -73.84625,
      40.79616
    ],
    [
      -73.84355,
      40.79491
    ],
    [
      -73.84328,
      40.79617
    ],
    [
      -73.84226,
      40.79558
    ],
    [
      -73.84287,
      40.79692
    ],
    [
      -73.84159,
      40.7954
    ],
    [
      -73.84042,
      40.79768
    ],
    [
      -73.8379,
      40.79851
    ],
    [
      -73.84026,
      40.79759
    ],
    [
      -73.8384,
      40.79676
    ],
    [
      -73.83706,
      40.79385
    ],
    [
      -73.83728,
      40.78901
    ],
    [
      -73.83293,
      40.78852
    ],
    [
      -73.83144,
      40.78918
    ],
    [
      -73.83137,
      40.79137
    ],
    [
      -73.82793,
      40.79288
    ],
    [
      -73.82946,
      40.79682
    ],
    [
      -73.82506,
      40.79738
    ],
    [
      -73.8205,
      40.80101
    ]
  ],
  [
    [
      -73.76669,
      40.61425
    ],
    [
      -73.76516,
      40.61375
    ],
    [
      -73.76506,
      40.61204
    ],
    [
      -73.76024,
      40.61082
    ],
    [
      -73.76155,
      40.60903
    ],
    [
      -73.75998,
      40.61088
    ],
    [
      -73.75561,
      40.61008
    ],
    [
      -73.74576,
      40.61199
    ],
    [
      -73.74315,
      40.60726
    ],
    [
      -73.73815,
      40.60271
    ],
    [
      -73.73809,
      40.59769
    ],
    [
      -73.7401,
      40.59621
    ],
    [
      -73.74183,
      40.5967
    ],
    [
      -73.73993,
      40.59606
    ],
    [
      -73.73812,
      40.59739
    ],
    [
      -73.73764,
      40.59442
    ],
    [
      -73.74663,
      40.5943
    ],
    [
      -73.75354,
      40.59095
    ],
    [
      -73.76134,
      40.59173
    ],
    [
      -73.77584,
      40.59032
    ],
    [
      -73.81352,
      40.58347
    ],
    [
      -73.83387,
      40.57765
    ],
    [
      -73.87028,
      40.56417
    ],
    [
      -73.89492,
      40.55708
    ],
    [
      -73.90691,
      40.5556
    ],
    [
      -73.94047,
      40.54285
    ],
    [
      -73.94074,
      40.54182
    ],
    [
      -73.93985,
      40.55456
    ],
    [
      -73.92616,
      40.56155
    ],
    [
      -73.91766,
      40.56283
    ],
    [
      -73.91188,
      40.56499
    ],
    [
      -73.91197,
      40.56587
    ],
    [
      -73.90684,
      40.56286
    ],
    [
      -73.90151,
      40.56295
    ],
    [
      -73.89628,
      40.56523
    ],
    [
      -73.89566,
      40.56706
    ],
    [
      -73.89261,
      40.56859
    ],
    [
      -73.88431,
      40.5687
    ],
    [
      -73.88446,
      40.5679
    ],
    [
      -73.8839,
      40.56891
    ],
    [
      -73.87761,
      40.56886
    ],
    [
      -73.85044,
      40.58213
    ],
    [
      -73.8393,
      40.58186
    ],
    [
      -73.82852,
      40.58485
    ],
    [
      -73.82481,
      40.58715
    ],
    [
      -73.82146,
      40.58677
    ],
    [
      -73.81359,
      40.5917
    ],
    [
      -73.8117,
      40.59159
    ],
    [
      -73.81149,
      40.5929
    ],
    [
      -73.81133,
      40.59175
    ],
    [
      -73.81107,
      40.59302
    ],
    [
      -73.80991,
      40.59225
    ],
    [
      -73.80961,
      40.59358
    ],
    [
      -73.80603,
      40.59201
    ],
    [
      -73.80573,
      40.59076
    ],
    [
      -73.80582,
      40.59186
    ],
    [
      -73.80417,
      40.59185
    ],
    [
      -73.80784,
      40.59338
    ],
    [
      -73.80711,
      40.59529
    ],
    [
      -73.80491,
      40.59509
    ],
    [
      -73.80244,
      40.59264
    ],
    [
      -73.80329,
      40.59428
    ],
    [
      -73.80235,
      40.5945
    ],
    [
      -73.80521,
      40.59673
    ],
    [
      -73.80469,
      40.59769
    ],
    [
      -73.80092,
      40.59939
    ],
    [
      -73.79233,
      40.59995
    ],
    [
      -73.78779,
      40.60313
    ],
    [
      -73.78617,
      40.60305
    ],
    [
      -73.79107,
      40.5972
    ],
    [
      -73.79088,
      40.59503
    ],
    [
      -73.79018,
      40.59607
    ],
    [
      -73.78976,
      40.59474
    ],
    [
      -73.78907,
      40.59802
    ],
    [
      -73.78351,
      40.60256
    ],
    [
      -73.78367,
      40.60532
    ],
    [
      -73.77857,
      40.60964
    ],
    [
      -73.77422,
      40.60889
    ],
    [
      -73.7746,
      40.60742
    ],
    [
      -73.77601,
      40.60919
    ],
    [
      -73.77459,
      40.6073
    ],
    [
      -73.77469,
      40.60432
    ],
    [
      -73.77818,
      40.60039
    ],
    [
      -73.78011,
      40.60073
    ],
    [
      -73.78191,
      40.59911
    ],
    [
      -73.78133,
      40.59775
    ],
    [
      -73.78005,
      40.59686
    ],
    [
      -73.77497,
      40.60174
    ],
    [
      -73.77359,
      40.59812
    ],
    [
      -73.76812,
      40.59782
    ],
    [
      -73.77116,
      40.59942
    ],
    [
      -73.769,
      40.60939
    ],
    [
      -73.77223,
      40.6115
    ],
    [
      -73.7734,
      40.61109
    ],
    [
      -73.77296,
      40.61015
    ],
    [
      -73.77417,
      40.61183
    ],
    [
      -73.77339,
      40.61368
    ],
    [
      -73.76669,
      40.61425
    ]
  ],
  [
    [
      -73.82338,
      40.63899
    ],
    [
      -73.82108,
      40.62973
    ],
    [
      -73.81611,
      40.6246
    ],
    [
      -73.81889,
      40.62263
    ],
    [
      -73.81571,
      40.62149
    ],
    [
      -73.81543,
      40.62012
    ],
    [
      -73.81777,
      40.6175
    ],
    [
      -73.81643,
      40.61428
    ],
    [
      -73.81408,
      40.61456
    ],
    [
      -73.81616,
      40.61294
    ],
    [
      -73.8154,
      40.61038
    ],
    [
      -73.8145,
      40.61106
    ],
    [
      -73.81476,
      40.60846
    ],
    [
      -73.81553,
      40.60616
    ],
    [
      -73.81739,
      40.60516
    ],
    [
      -73.81849,
      40.59939
    ],
    [
      -73.8212,
      40.59478
    ],
    [
      -73.83241,
      40.59462
    ],
    [
      -73.83485,
      40.59554
    ],
    [
      -73.83239,
      40.5978
    ],
    [
      -73.82806,
      40.59768
    ],
    [
      -73.82598,
      40.59947
    ],
    [
      -73.82465,
      40.59815
    ],
    [
      -73.82377,
      40.60004
    ],
    [
      -73.82147,
      40.59999
    ],
    [
      -73.82445,
      40.6008
    ],
    [
      -73.82294,
      40.60258
    ],
    [
      -73.8229,
      40.60585
    ],
    [
      -73.81962,
      40.61048
    ],
    [
      -73.82088,
      40.61226
    ],
    [
      -73.82161,
      40.60848
    ],
    [
      -73.82556,
      40.61413
    ],
    [
      -73.82726,
      40.61338
    ],
    [
      -73.83092,
      40.61501
    ],
    [
      -73.83402,
      40.61438
    ],
    [
      -73.83342,
      40.62678
    ],
    [
      -73.83114,
      40.63275
    ],
    [
      -73.83341,
      40.6385
    ],
    [
      -73.83222,
      40.63893
    ],
    [
      -73.82809,
      40.63588
    ],
    [
      -73.82592,
      40.63575
    ],
    [
      -73.82443,
      40.63622
    ],
    [
      -73.82419,
      40.63995
    ],
    [
      -73.82338,
      40.63899
    ]
  ],
  [
    [
      -73.83668,
      40.59495
    ],
    [
      -73.83257,
      40.59212
    ],
    [
      -73.83423,
      40.59193
    ],
    [
      -73.83256,
      40.59133
    ],
    [
      -73.83254,
      40.59022
    ],
    [
      -73.83495,
      40.58973
    ],
    [
      -73.8336,
      40.58933
    ],
    [
      -73.8372,
      40.5897
    ],
    [
      -73.83989,
      40.5928
    ],
    [
      -73.84136,
      40.59213
    ],
    [
      -73.84386,
      40.59343
    ],
    [
      -73.83903,
      40.59625
    ],
    [
      -73.83668,
      40.59495
    ]
  ],
  [
    [
      -73.8134,
      40.60436
    ],
    [
      -73.80986,
      40.6019
    ],
    [
      -73.81029,
      40.59899
    ],
    [
      -73.81158,
      40.59814
    ],
    [
      -73.81501,
      40.60206
    ],
    [
      -73.8134,
      40.60436
    ]
  ]
];
const Brooklyn = [
  [
    [
      -73.9544,
      40.73911
    ],
    [
      -73.94652,
      40.73693
    ],
    [
      -73.94707,
      40.7344
    ],
    [
      -73.94557,
      40.73661
    ],
    [
      -73.94519,
      40.73548
    ],
    [
      -73.94452,
      40.73628
    ],
    [
      -73.94239,
      40.73543
    ],
    [
      -73.9381,
      40.72973
    ],
    [
      -73.92924,
      40.7274
    ],
    [
      -73.92458,
      40.71916
    ],
    [
      -73.92888,
      40.71772
    ],
    [
      -73.92947,
      40.71572
    ],
    [
      -73.9322,
      40.71497
    ],
    [
      -73.93124,
      40.71372
    ],
    [
      -73.93328,
      40.71098
    ],
    [
      -73.9319,
      40.71134
    ],
    [
      -73.93036,
      40.70872
    ],
    [
      -73.93078,
      40.71216
    ],
    [
      -73.93185,
      40.71256
    ],
    [
      -73.93042,
      40.71317
    ],
    [
      -73.93085,
      40.7149
    ],
    [
      -73.92844,
      40.71553
    ],
    [
      -73.92823,
      40.71711
    ],
    [
      -73.92364,
      40.71732
    ],
    [
      -73.92306,
      40.71634
    ],
    [
      -73.92489,
      40.71527
    ],
    [
      -73.92075,
      40.71053
    ],
    [
      -73.92189,
      40.7094
    ],
    [
      -73.91181,
      40.70343
    ],
    [
      -73.9129,
      40.70236
    ],
    [
      -73.91068,
      40.70105
    ],
    [
      -73.91181,
      40.69994
    ],
    [
      -73.90426,
      40.6957
    ],
    [
      -73.9058,
      40.69413
    ],
    [
      -73.90123,
      40.69144
    ],
    [
      -73.90116,
      40.68788
    ],
    [
      -73.89647,
      40.68234
    ],
    [
      -73.89417,
      40.68528
    ],
    [
      -73.89252,
      40.68342
    ],
    [
      -73.88452,
      40.68668
    ],
    [
      -73.87402,
      40.69419
    ],
    [
      -73.86842,
      40.69472
    ],
    [
      -73.86603,
      40.68192
    ],
    [
      -73.8641,
      40.68237
    ],
    [
      -73.86329,
      40.67908
    ],
    [
      -73.86235,
      40.67916
    ],
    [
      -73.86039,
      40.67127
    ],
    [
      -73.85763,
      40.67166
    ],
    [
      -73.85568,
      40.66387
    ],
    [
      -73.85843,
      40.66345
    ],
    [
      -73.85762,
      40.66012
    ],
    [
      -73.86317,
      40.65828
    ],
    [
      -73.86328,
      40.65694
    ],
    [
      -73.85696,
      40.65059
    ],
    [
      -73.8584,
      40.647
    ],
    [
      -73.85717,
      40.64368
    ],
    [
      -73.86289,
      40.64255
    ],
    [
      -73.8667,
      40.64002
    ],
    [
      -73.86563,
      40.63879
    ],
    [
      -73.86867,
      40.64093
    ],
    [
      -73.87061,
      40.64486
    ],
    [
      -73.87257,
      40.64558
    ],
    [
      -73.87933,
      40.65462
    ],
    [
      -73.8699,
      40.63893
    ],
    [
      -73.868,
      40.63812
    ],
    [
      -73.87445,
      40.63666
    ],
    [
      -73.87852,
      40.639
    ],
    [
      -73.88215,
      40.64374
    ],
    [
      -73.88558,
      40.64404
    ],
    [
      -73.88771,
      40.64787
    ],
    [
      -73.891,
      40.64935
    ],
    [
      -73.8888,
      40.64605
    ],
    [
      -73.88941,
      40.64694
    ],
    [
      -73.8882,
      40.64714
    ],
    [
      -73.88806,
      40.64512
    ],
    [
      -73.87864,
      40.63829
    ],
    [
      -73.87714,
      40.63598
    ],
    [
      -73.88364,
      40.63094
    ],
    [
      -73.88405,
      40.62956
    ],
    [
      -73.88263,
      40.62827
    ],
    [
      -73.88369,
      40.62756
    ],
    [
      -73.88513,
      40.62883
    ],
    [
      -73.88753,
      40.62833
    ],
    [
      -73.89238,
      40.62373
    ],
    [
      -73.89577,
      40.62252
    ],
    [
      -73.91633,
      40.63204
    ],
    [
      -73.91751,
      40.63144
    ],
    [
      -73.90229,
      40.62441
    ],
    [
      -73.90294,
      40.62362
    ],
    [
      -73.9007,
      40.62163
    ],
    [
      -73.89647,
      40.62143
    ],
    [
      -73.89586,
      40.61452
    ],
    [
      -73.89095,
      40.61283
    ],
    [
      -73.89396,
      40.61121
    ],
    [
      -73.89108,
      40.61228
    ],
    [
      -73.8897,
      40.61145
    ],
    [
      -73.89335,
      40.60674
    ],
    [
      -73.89983,
      40.6055
    ],
    [
      -73.90133,
      40.61172
    ],
    [
      -73.90249,
      40.61181
    ],
    [
      -73.90133,
      40.61048
    ],
    [
      -73.90879,
      40.61744
    ],
    [
      -73.90797,
      40.61574
    ],
    [
      -73.9096,
      40.61639
    ],
    [
      -73.90226,
      40.61042
    ],
    [
      -73.90164,
      40.60576
    ],
    [
      -73.90524,
      40.60491
    ],
    [
      -73.90597,
      40.60638
    ],
    [
      -73.90864,
      40.60666
    ],
    [
      -73.90803,
      40.60536
    ],
    [
      -73.90889,
      40.60654
    ],
    [
      -73.90985,
      40.606
    ],
    [
      -73.90833,
      40.60407
    ],
    [
      -73.91365,
      40.60398
    ],
    [
      -73.91674,
      40.60681
    ],
    [
      -73.91709,
      40.60882
    ],
    [
      -73.9145,
      40.61165
    ],
    [
      -73.91422,
      40.61493
    ],
    [
      -73.91642,
      40.61357
    ],
    [
      -73.91587,
      40.61291
    ],
    [
      -73.91663,
      40.61344
    ],
    [
      -73.91573,
      40.61183
    ],
    [
      -73.91811,
      40.61021
    ],
    [
      -73.91801,
      40.60815
    ],
    [
      -73.91901,
      40.60827
    ],
    [
      -73.91814,
      40.60765
    ],
    [
      -73.91935,
      40.60804
    ],
    [
      -73.91825,
      40.60723
    ],
    [
      -73.91952,
      40.60774
    ],
    [
      -73.91443,
      40.60286
    ],
    [
      -73.90904,
      40.60268
    ],
    [
      -73.91073,
      40.60202
    ],
    [
      -73.90894,
      40.60161
    ],
    [
      -73.89881,
      40.60366
    ],
    [
      -73.8922,
      40.60339
    ],
    [
      -73.88398,
      40.60557
    ],
    [
      -73.88269,
      40.60422
    ],
    [
      -73.88329,
      40.60292
    ],
    [
      -73.87879,
      40.58803
    ],
    [
      -73.87672,
      40.58491
    ],
    [
      -73.8797,
      40.58014
    ],
    [
      -73.89552,
      40.57677
    ],
    [
      -73.89709,
      40.57989
    ],
    [
      -73.89656,
      40.58301
    ],
    [
      -73.89831,
      40.58684
    ],
    [
      -73.89973,
      40.58717
    ],
    [
      -73.89903,
      40.58767
    ],
    [
      -73.90427,
      40.58691
    ],
    [
      -73.90652,
      40.58803
    ],
    [
      -73.90644,
      40.58703
    ],
    [
      -73.91148,
      40.58608
    ],
    [
      -73.91204,
      40.59451
    ],
    [
      -73.91513,
      40.59878
    ],
    [
      -73.92152,
      40.60192
    ],
    [
      -73.92486,
      40.59982
    ],
    [
      -73.93017,
      40.60403
    ],
    [
      -73.93207,
      40.6029
    ],
    [
      -73.93109,
      40.60172
    ],
    [
      -73.9272,
      40.59991
    ],
    [
      -73.91421,
      40.5892
    ],
    [
      -73.91919,
      40.58596
    ],
    [
      -73.92476,
      40.58563
    ],
    [
      -73.92808,
      40.5877
    ],
    [
      -73.92395,
      40.59114
    ],
    [
      -73.92863,
      40.58857
    ],
    [
      -73.93058,
      40.58989
    ],
    [
      -73.93002,
      40.59409
    ],
    [
      -73.9326,
      40.59493
    ],
    [
      -73.93121,
      40.58953
    ],
    [
      -73.92973,
      40.58861
    ],
    [
      -73.93125,
      40.58685
    ],
    [
      -73.92857,
      40.58706
    ],
    [
      -73.92529,
      40.58464
    ],
    [
      -73.9135,
      40.5861
    ],
    [
      -73.91246,
      40.58335
    ],
    [
      -73.9173,
      40.58319
    ],
    [
      -73.91191,
      40.58296
    ],
    [
      -73.91154,
      40.58179
    ],
    [
      -73.92444,
      40.58356
    ],
    [
      -73.95349,
      40.58299
    ],
    [
      -73.9533,
      40.582
    ],
    [
      -73.94274,
      40.581
    ],
    [
      -73.93258,
      40.58126
    ],
    [
      -73.9315,
      40.57566
    ],
    [
      -73.94428,
      40.5758
    ],
    [
      -73.9725,
      40.57258
    ],
    [
      -73.97325,
      40.57163
    ],
    [
      -73.98283,
      40.57154
    ],
    [
      -73.98336,
      40.56953
    ],
    [
      -73.98376,
      40.5714
    ],
    [
      -74.00209,
      40.56959
    ],
    [
      -74.00303,
      40.57219
    ],
    [
      -74.01202,
      40.57489
    ],
    [
      -74.01303,
      40.57791
    ],
    [
      -74.01148,
      40.58008
    ],
    [
      -74.00605,
      40.58198
    ],
    [
      -73.99822,
      40.58147
    ],
    [
      -73.98843,
      40.57882
    ],
    [
      -73.98605,
      40.58172
    ],
    [
      -73.98801,
      40.57967
    ],
    [
      -73.99163,
      40.58108
    ],
    [
      -73.99026,
      40.58462
    ],
    [
      -73.99547,
      40.58221
    ],
    [
      -74.00018,
      40.58307
    ],
    [
      -74.00036,
      40.58419
    ],
    [
      -73.99809,
      40.58536
    ],
    [
      -73.99957,
      40.58624
    ],
    [
      -73.99408,
      40.58869
    ],
    [
      -73.99796,
      40.58727
    ],
    [
      -73.99535,
      40.58933
    ],
    [
      -74.00037,
      40.58647
    ],
    [
      -73.99788,
      40.58834
    ],
    [
      -73.99946,
      40.58923
    ],
    [
      -73.99719,
      40.59161
    ],
    [
      -74.00023,
      40.59148
    ],
    [
      -73.99839,
      40.59353
    ],
    [
      -74.00106,
      40.59254
    ],
    [
      -74.00363,
      40.59608
    ],
    [
      -74.0109,
      40.60072
    ],
    [
      -74.03005,
      40.60476
    ],
    [
      -74.03604,
      40.6093
    ],
    [
      -74.04023,
      40.61503
    ],
    [
      -74.04162,
      40.62056
    ],
    [
      -74.04106,
      40.63019
    ],
    [
      -74.03681,
      40.63898
    ],
    [
      -74.03876,
      40.63959
    ],
    [
      -74.03672,
      40.63914
    ],
    [
      -74.03571,
      40.64064
    ],
    [
      -74.03676,
      40.64161
    ],
    [
      -74.03407,
      40.64431
    ],
    [
      -74.03231,
      40.64357
    ],
    [
      -74.03052,
      40.64527
    ],
    [
      -74.02821,
      40.64402
    ],
    [
      -74.02605,
      40.64626
    ],
    [
      -74.02939,
      40.6488
    ],
    [
      -74.02572,
      40.64662
    ],
    [
      -74.02467,
      40.64709
    ],
    [
      -74.0263,
      40.64817
    ],
    [
      -74.02415,
      40.64762
    ],
    [
      -74.02554,
      40.64978
    ],
    [
      -74.02484,
      40.6506
    ],
    [
      -74.02605,
      40.65099
    ],
    [
      -74.02424,
      40.65113
    ],
    [
      -74.02542,
      40.65193
    ],
    [
      -74.02285,
      40.65117
    ],
    [
      -74.02537,
      40.65272
    ],
    [
      -74.02125,
      40.65083
    ],
    [
      -74.02381,
      40.65304
    ],
    [
      -74.02119,
      40.65284
    ],
    [
      -74.0232,
      40.6541
    ],
    [
      -74.02163,
      40.65365
    ],
    [
      -74.02164,
      40.65488
    ],
    [
      -74.01862,
      40.65349
    ],
    [
      -74.02005,
      40.65534
    ],
    [
      -74.01787,
      40.65406
    ],
    [
      -74.01715,
      40.65478
    ],
    [
      -74.0198,
      40.65649
    ],
    [
      -74.01665,
      40.65534
    ],
    [
      -74.01911,
      40.65737
    ],
    [
      -74.01585,
      40.65621
    ],
    [
      -74.01769,
      40.65845
    ],
    [
      -74.01505,
      40.65695
    ],
    [
      -74.01442,
      40.65761
    ],
    [
      -74.01746,
      40.65945
    ],
    [
      -74.01554,
      40.66076
    ],
    [
      -74.01184,
      40.65891
    ],
    [
      -74.01111,
      40.65971
    ],
    [
      -74.01402,
      40.66153
    ],
    [
      -74.01265,
      40.66198
    ],
    [
      -74.0086,
      40.65952
    ],
    [
      -74.00746,
      40.66056
    ],
    [
      -74.01037,
      40.6624
    ],
    [
      -74.00955,
      40.66327
    ],
    [
      -74.00428,
      40.66144
    ],
    [
      -74.00592,
      40.66311
    ],
    [
      -74.00349,
      40.66224
    ],
    [
      -74.00767,
      40.66479
    ],
    [
      -74.00363,
      40.66273
    ],
    [
      -74.00486,
      40.66506
    ],
    [
      -74.00114,
      40.6629
    ],
    [
      -73.99953,
      40.6644
    ],
    [
      -74.00292,
      40.66646
    ],
    [
      -73.99903,
      40.66844
    ],
    [
      -73.99877,
      40.6716
    ],
    [
      -74.0003,
      40.66872
    ],
    [
      -74.00289,
      40.66735
    ],
    [
      -74.00586,
      40.66799
    ],
    [
      -74.00697,
      40.66605
    ],
    [
      -74.00544,
      40.67092
    ],
    [
      -74.00755,
      40.66705
    ],
    [
      -74.00709,
      40.66859
    ],
    [
      -74.00985,
      40.66852
    ],
    [
      -74.01154,
      40.66509
    ],
    [
      -74.0169,
      40.66485
    ],
    [
      -74.01934,
      40.67162
    ],
    [
      -74.01751,
      40.67103
    ],
    [
      -74.01649,
      40.66493
    ],
    [
      -74.01228,
      40.66573
    ],
    [
      -74.01034,
      40.66908
    ],
    [
      -74.01163,
      40.67058
    ],
    [
      -74.01425,
      40.66973
    ],
    [
      -74.01175,
      40.67066
    ],
    [
      -74.0152,
      40.67075
    ],
    [
      -74.01423,
      40.67213
    ],
    [
      -74.01569,
      40.67104
    ],
    [
      -74.01298,
      40.67333
    ],
    [
      -74.01512,
      40.67216
    ],
    [
      -74.01632,
      40.67291
    ],
    [
      -74.01496,
      40.67468
    ],
    [
      -74.0188,
      40.67225
    ],
    [
      -74.01727,
      40.67361
    ],
    [
      -74.01783,
      40.67526
    ],
    [
      -74.01888,
      40.67509
    ],
    [
      -74.01791,
      40.67651
    ],
    [
      -74.01995,
      40.6771
    ],
    [
      -74.01825,
      40.67855
    ],
    [
      -74.01928,
      40.67965
    ],
    [
      -74.01282,
      40.68362
    ],
    [
      -74.01213,
      40.68291
    ],
    [
      -74.01411,
      40.68171
    ],
    [
      -74.01302,
      40.68041
    ],
    [
      -74.00967,
      40.68327
    ],
    [
      -74.01193,
      40.68389
    ],
    [
      -74.00798,
      40.68628
    ],
    [
      -74.00588,
      40.6862
    ],
    [
      -74.00298,
      40.69043
    ],
    [
      -74.00096,
      40.69013
    ],
    [
      -74.00174,
      40.69241
    ],
    [
      -73.99457,
      40.70438
    ],
    [
      -73.97834,
      40.706
    ],
    [
      -73.97751,
      40.7032
    ],
    [
      -73.97596,
      40.70472
    ],
    [
      -73.97693,
      40.7028
    ],
    [
      -73.97533,
      40.70295
    ],
    [
      -73.97601,
      40.70195
    ],
    [
      -73.97455,
      40.70159
    ],
    [
      -73.97574,
      40.69957
    ],
    [
      -73.97412,
      40.70131
    ],
    [
      -73.97239,
      40.70017
    ],
    [
      -73.97319,
      40.70167
    ],
    [
      -73.97078,
      40.69998
    ],
    [
      -73.97284,
      40.70273
    ],
    [
      -73.96949,
      40.70052
    ],
    [
      -73.97284,
      40.70335
    ],
    [
      -73.96899,
      40.70175
    ],
    [
      -73.97466,
      40.70607
    ],
    [
      -73.97255,
      40.7062
    ],
    [
      -73.97463,
      40.70768
    ],
    [
      -73.9711,
      40.70585
    ],
    [
      -73.97232,
      40.70908
    ],
    [
      -73.97026,
      40.70689
    ],
    [
      -73.97018,
      40.70493
    ],
    [
      -73.96752,
      40.70344
    ],
    [
      -73.9693,
      40.70509
    ],
    [
      -73.97001,
      40.71045
    ],
    [
      -73.96727,
      40.71699
    ],
    [
      -73.96297,
      40.72203
    ],
    [
      -73.96211,
      40.72515
    ],
    [
      -73.95794,
      40.72465
    ],
    [
      -73.96162,
      40.72587
    ],
    [
      -73.961,
      40.72877
    ],
    [
      -73.96229,
      40.73405
    ],
    [
      -73.95838,
      40.7381
    ],
    [
      -73.9544,
      40.73911
    ]
  ],
  [
    [
      -73.9199,
      40.5996
    ],
    [
      -73.91626,
      40.59816
    ],
    [
      -73.91338,
      40.59472
    ],
    [
      -73.91295,
      40.59205
    ],
    [
      -73.91524,
      40.59159
    ],
    [
      -73.92182,
      40.59733
    ],
    [
      -73.92213,
      40.59866
    ],
    [
      -73.9199,
      40.5996
    ]
  ],
  [
    [
      -73.83342,
      40.62678
    ],
    [
      -73.83434,
      40.61437
    ],
    [
      -73.83779,
      40.61556
    ],
    [
      -73.83496,
      40.61778
    ],
    [
      -73.83514,
      40.62549
    ],
    [
      -73.83342,
      40.62678
    ]
  ]
];
const Manhattan = [
  [
    [
      -73.92641,
      40.87762
    ],
    [
      -73.92619,
      40.87706
    ],
    [
      -73.92457,
      40.87743
    ],
    [
      -73.9224,
      40.87678
    ],
    [
      -73.92261,
      40.87441
    ],
    [
      -73.92126,
      40.87308
    ],
    [
      -73.92056,
      40.873
    ],
    [
      -73.91979,
      40.87361
    ],
    [
      -73.9208,
      40.87419
    ],
    [
      -73.92118,
      40.87514
    ],
    [
      -73.92088,
      40.87546
    ],
    [
      -73.91886,
      40.87464
    ],
    [
      -73.91929,
      40.87365
    ],
    [
      -73.9185,
      40.87319
    ],
    [
      -73.91758,
      40.87455
    ],
    [
      -73.91787,
      40.8739
    ],
    [
      -73.91568,
      40.87453
    ],
    [
      -73.9125,
      40.87373
    ],
    [
      -73.91117,
      40.87298
    ],
    [
      -73.91043,
      40.87149
    ],
    [
      -73.91092,
      40.86944
    ],
    [
      -73.91147,
      40.86945
    ],
    [
      -73.91108,
      40.86904
    ],
    [
      -73.91255,
      40.86651
    ],
    [
      -73.91392,
      40.86475
    ],
    [
      -73.91492,
      40.86458
    ],
    [
      -73.91441,
      40.86417
    ],
    [
      -73.9159,
      40.86431
    ],
    [
      -73.9152,
      40.86395
    ],
    [
      -73.91539,
      40.86308
    ],
    [
      -73.91729,
      40.86168
    ],
    [
      -73.91944,
      40.85886
    ],
    [
      -73.92159,
      40.86007
    ],
    [
      -73.92187,
      40.85918
    ],
    [
      -73.92094,
      40.85812
    ],
    [
      -73.92036,
      40.85816
    ],
    [
      -73.92238,
      40.85658
    ],
    [
      -73.92234,
      40.85568
    ],
    [
      -73.92152,
      40.8566
    ],
    [
      -73.92972,
      40.84523
    ],
    [
      -73.93492,
      40.83523
    ],
    [
      -73.93516,
      40.83268
    ],
    [
      -73.93383,
      40.81972
    ],
    [
      -73.93434,
      40.80956
    ],
    [
      -73.93356,
      40.8076
    ],
    [
      -73.93031,
      40.80379
    ],
    [
      -73.92903,
      40.80108
    ],
    [
      -73.92928,
      40.79585
    ],
    [
      -73.9302,
      40.79459
    ],
    [
      -73.93583,
      40.79109
    ],
    [
      -73.93708,
      40.78937
    ],
    [
      -73.93613,
      40.78893
    ],
    [
      -73.93715,
      40.78917
    ],
    [
      -73.93812,
      40.78718
    ],
    [
      -73.93983,
      40.78526
    ],
    [
      -73.94324,
      40.78333
    ],
    [
      -73.94387,
      40.78127
    ],
    [
      -73.94321,
      40.77932
    ],
    [
      -73.94272,
      40.77954
    ],
    [
      -73.94254,
      40.77909
    ],
    [
      -73.94289,
      40.77861
    ],
    [
      -73.942,
      40.77619
    ],
    [
      -73.94293,
      40.77468
    ],
    [
      -73.95442,
      40.76218
    ],
    [
      -73.95918,
      40.75786
    ],
    [
      -73.97094,
      40.74447
    ],
    [
      -73.9707,
      40.74399
    ],
    [
      -73.97136,
      40.74384
    ],
    [
      -73.97109,
      40.74366
    ],
    [
      -73.97189,
      40.74272
    ],
    [
      -73.97266,
      40.73922
    ],
    [
      -73.97249,
      40.7358
    ],
    [
      -73.97441,
      40.73641
    ],
    [
      -73.97403,
      40.73613
    ],
    [
      -73.97447,
      40.73628
    ],
    [
      -73.97414,
      40.73596
    ],
    [
      -73.97451,
      40.73589
    ],
    [
      -73.97306,
      40.73518
    ],
    [
      -73.97276,
      40.73551
    ],
    [
      -73.97354,
      40.73494
    ],
    [
      -73.97444,
      40.73532
    ],
    [
      -73.97341,
      40.73128
    ],
    [
      -73.97148,
      40.72925
    ],
    [
      -73.97149,
      40.72735
    ],
    [
      -73.97351,
      40.71877
    ],
    [
      -73.97671,
      40.71154
    ],
    [
      -73.978,
      40.71056
    ],
    [
      -73.98128,
      40.71022
    ],
    [
      -73.98124,
      40.70982
    ],
    [
      -73.98839,
      40.70913
    ],
    [
      -73.9888,
      40.70997
    ],
    [
      -73.99808,
      40.70851
    ],
    [
      -74.00119,
      40.70686
    ],
    [
      -74.00098,
      40.70642
    ],
    [
      -74.00141,
      40.70618
    ],
    [
      -74.00058,
      40.70543
    ],
    [
      -74.00144,
      40.70487
    ],
    [
      -74.00257,
      40.70552
    ],
    [
      -74.00197,
      40.70474
    ],
    [
      -74.00243,
      40.70468
    ],
    [
      -74.00332,
      40.70563
    ],
    [
      -74.00363,
      40.70543
    ],
    [
      -74.00297,
      40.70477
    ],
    [
      -74.00364,
      40.70542
    ],
    [
      -74.00459,
      40.70479
    ],
    [
      -74.0035,
      40.7038
    ],
    [
      -74.00481,
      40.70464
    ],
    [
      -74.00519,
      40.70442
    ],
    [
      -74.00493,
      40.70421
    ],
    [
      -74.00535,
      40.70431
    ],
    [
      -74.00427,
      40.70302
    ],
    [
      -74.00566,
      40.7041
    ],
    [
      -74.0066,
      40.70369
    ],
    [
      -74.00549,
      40.70243
    ],
    [
      -74.00679,
      40.70357
    ],
    [
      -74.00931,
      40.70195
    ],
    [
      -74.0087,
      40.70114
    ],
    [
      -74.00776,
      40.70155
    ],
    [
      -74.00835,
      40.70067
    ],
    [
      -74.0096,
      40.70187
    ],
    [
      -74.01117,
      40.70148
    ],
    [
      -74.01082,
      40.7002
    ],
    [
      -74.01115,
      40.7009
    ],
    [
      -74.01163,
      40.70046
    ],
    [
      -74.01209,
      40.70068
    ],
    [
      -74.01196,
      40.70004
    ],
    [
      -74.01239,
      40.70062
    ],
    [
      -74.01261,
      40.70011
    ],
    [
      -74.01311,
      40.70051
    ],
    [
      -74.01311,
      40.69977
    ],
    [
      -74.01395,
      40.70099
    ],
    [
      -74.01422,
      40.70011
    ],
    [
      -74.01429,
      40.70064
    ],
    [
      -74.01467,
      40.70021
    ],
    [
      -74.01432,
      40.70066
    ],
    [
      -74.01464,
      40.70082
    ],
    [
      -74.01507,
      40.70032
    ],
    [
      -74.01467,
      40.70083
    ],
    [
      -74.01715,
      40.70271
    ],
    [
      -74.01757,
      40.70418
    ],
    [
      -74.01867,
      40.70444
    ],
    [
      -74.01748,
      40.70467
    ],
    [
      -74.01889,
      40.70473
    ],
    [
      -74.01934,
      40.70609
    ],
    [
      -74.01912,
      40.70698
    ],
    [
      -74.01854,
      40.70692
    ],
    [
      -74.01819,
      40.70782
    ],
    [
      -74.01886,
      40.70805
    ],
    [
      -74.01777,
      40.71283
    ],
    [
      -74.0178,
      40.71235
    ],
    [
      -74.01662,
      40.71216
    ],
    [
      -74.01632,
      40.71341
    ],
    [
      -74.01754,
      40.71361
    ],
    [
      -74.01772,
      40.71307
    ],
    [
      -74.01671,
      40.71862
    ],
    [
      -74.01321,
      40.71832
    ],
    [
      -74.01307,
      40.71892
    ],
    [
      -74.01291,
      40.71971
    ],
    [
      -74.01452,
      40.72019
    ],
    [
      -74.01452,
      40.72053
    ],
    [
      -74.01297,
      40.72033
    ],
    [
      -74.01316,
      40.72125
    ],
    [
      -74.01254,
      40.7215
    ],
    [
      -74.01165,
      40.72587
    ],
    [
      -74.0152,
      40.72636
    ],
    [
      -74.01512,
      40.72679
    ],
    [
      -74.01154,
      40.72645
    ],
    [
      -74.01138,
      40.72823
    ],
    [
      -74.01439,
      40.72846
    ],
    [
      -74.01404,
      40.73069
    ],
    [
      -74.01116,
      40.73045
    ],
    [
      -74.01094,
      40.73302
    ],
    [
      -74.014,
      40.73333
    ],
    [
      -74.01073,
      40.73344
    ],
    [
      -74.01083,
      40.73401
    ],
    [
      -74.01202,
      40.73406
    ],
    [
      -74.01081,
      40.73428
    ],
    [
      -74.01048,
      40.73806
    ],
    [
      -74.01114,
      40.73839
    ],
    [
      -74.01045,
      40.73836
    ],
    [
      -74.01039,
      40.73917
    ],
    [
      -74.01158,
      40.73926
    ],
    [
      -74.01153,
      40.73987
    ],
    [
      -74.01237,
      40.73975
    ],
    [
      -74.01231,
      40.74019
    ],
    [
      -74.01151,
      40.73997
    ],
    [
      -74.01146,
      40.74058
    ],
    [
      -74.01266,
      40.74075
    ],
    [
      -74.00949,
      40.74074
    ],
    [
      -74.00941,
      40.74115
    ],
    [
      -74.01212,
      40.74176
    ],
    [
      -74.00952,
      40.74149
    ],
    [
      -74.00909,
      40.74289
    ],
    [
      -74.01215,
      40.74356
    ],
    [
      -74.01202,
      40.74394
    ],
    [
      -74.0089,
      40.74392
    ],
    [
      -74.00873,
      40.74488
    ],
    [
      -74.00992,
      40.74533
    ],
    [
      -74.01017,
      40.74494
    ],
    [
      -74.00997,
      40.74532
    ],
    [
      -74.01047,
      40.74539
    ],
    [
      -74.01076,
      40.74501
    ],
    [
      -74.01053,
      40.74538
    ],
    [
      -74.0111,
      40.74545
    ],
    [
      -74.01139,
      40.74507
    ],
    [
      -74.01115,
      40.74545
    ],
    [
      -74.01174,
      40.74552
    ],
    [
      -74.01184,
      40.74513
    ],
    [
      -74.01178,
      40.7456
    ],
    [
      -74.01168,
      40.74598
    ],
    [
      -74.00946,
      40.74575
    ],
    [
      -74.00937,
      40.74634
    ],
    [
      -74.01159,
      40.74661
    ],
    [
      -74.01148,
      40.747
    ],
    [
      -74.00924,
      40.74676
    ],
    [
      -74.00914,
      40.74736
    ],
    [
      -74.01141,
      40.74763
    ],
    [
      -74.0113,
      40.74801
    ],
    [
      -74.00906,
      40.74779
    ],
    [
      -74.00895,
      40.74841
    ],
    [
      -74.01122,
      40.74868
    ],
    [
      -74.01111,
      40.74905
    ],
    [
      -74.00995,
      40.74893
    ],
    [
      -74.00956,
      40.74994
    ],
    [
      -74.01076,
      40.75041
    ],
    [
      -74.00925,
      40.74999
    ],
    [
      -74.00853,
      40.75188
    ],
    [
      -74.00933,
      40.75237
    ],
    [
      -74.00843,
      40.75216
    ],
    [
      -74.00997,
      40.75293
    ],
    [
      -74.00835,
      40.75235
    ],
    [
      -74.00774,
      40.75434
    ],
    [
      -74.0048,
      40.75781
    ],
    [
      -74.00528,
      40.75803
    ],
    [
      -74.00503,
      40.75836
    ],
    [
      -74.007,
      40.75923
    ],
    [
      -74.00651,
      40.75989
    ],
    [
      -74.0045,
      40.75908
    ],
    [
      -74.00381,
      40.75951
    ],
    [
      -74.00432,
      40.75991
    ],
    [
      -74.00367,
      40.75971
    ],
    [
      -74.00393,
      40.76
    ],
    [
      -74.00234,
      40.76154
    ],
    [
      -74.00456,
      40.76252
    ],
    [
      -74.0022,
      40.76173
    ],
    [
      -74.00153,
      40.76264
    ],
    [
      -74.00361,
      40.76378
    ],
    [
      -74.00139,
      40.76285
    ],
    [
      -74.00097,
      40.76342
    ],
    [
      -74.00315,
      40.76433
    ],
    [
      -74.00315,
      40.76474
    ],
    [
      -73.99962,
      40.76356
    ],
    [
      -73.99915,
      40.76421
    ],
    [
      -74.00229,
      40.76556
    ],
    [
      -74.00202,
      40.76589
    ],
    [
      -73.99888,
      40.76457
    ],
    [
      -73.99827,
      40.76555
    ],
    [
      -74.00156,
      40.767
    ],
    [
      -74.00131,
      40.76725
    ],
    [
      -73.99807,
      40.76587
    ],
    [
      -73.99738,
      40.76682
    ],
    [
      -74.00065,
      40.76825
    ],
    [
      -74.00039,
      40.7685
    ],
    [
      -73.99716,
      40.76713
    ],
    [
      -73.99646,
      40.7681
    ],
    [
      -73.99974,
      40.76951
    ],
    [
      -73.99947,
      40.76976
    ],
    [
      -73.99707,
      40.76873
    ],
    [
      -73.99657,
      40.76942
    ],
    [
      -73.99903,
      40.77046
    ],
    [
      -73.99876,
      40.77083
    ],
    [
      -73.99631,
      40.7698
    ],
    [
      -73.99542,
      40.77103
    ],
    [
      -73.9959,
      40.77145
    ],
    [
      -73.99494,
      40.77147
    ],
    [
      -73.99711,
      40.77255
    ],
    [
      -73.99691,
      40.77283
    ],
    [
      -73.99477,
      40.77193
    ],
    [
      -73.99445,
      40.77238
    ],
    [
      -73.99669,
      40.7735
    ],
    [
      -73.99416,
      40.77249
    ],
    [
      -73.99383,
      40.77293
    ],
    [
      -73.99618,
      40.77399
    ],
    [
      -73.99394,
      40.77318
    ],
    [
      -73.99227,
      40.77512
    ],
    [
      -73.99206,
      40.7755
    ],
    [
      -73.99239,
      40.77556
    ],
    [
      -73.99093,
      40.77757
    ],
    [
      -73.9904,
      40.77759
    ],
    [
      -73.98887,
      40.77969
    ],
    [
      -73.99155,
      40.77957
    ],
    [
      -73.98889,
      40.77988
    ],
    [
      -73.98547,
      40.78536
    ],
    [
      -73.98617,
      40.78607
    ],
    [
      -73.98712,
      40.78521
    ],
    [
      -73.98613,
      40.78624
    ],
    [
      -73.98543,
      40.78541
    ],
    [
      -73.98508,
      40.78592
    ],
    [
      -73.98577,
      40.7862
    ],
    [
      -73.98502,
      40.78601
    ],
    [
      -73.98466,
      40.78653
    ],
    [
      -73.98595,
      40.78649
    ],
    [
      -73.98462,
      40.78659
    ],
    [
      -73.96414,
      40.81577
    ],
    [
      -73.95882,
      40.82152
    ],
    [
      -73.959,
      40.82241
    ],
    [
      -73.95991,
      40.82257
    ],
    [
      -73.9596,
      40.82299
    ],
    [
      -73.95893,
      40.82271
    ],
    [
      -73.95853,
      40.82184
    ],
    [
      -73.9582,
      40.82228
    ],
    [
      -73.95814,
      40.82302
    ],
    [
      -73.95956,
      40.82369
    ],
    [
      -73.95632,
      40.82794
    ],
    [
      -73.95504,
      40.82741
    ],
    [
      -73.95454,
      40.82786
    ],
    [
      -73.95132,
      40.83245
    ],
    [
      -73.95016,
      40.8344
    ],
    [
      -73.94843,
      40.83986
    ],
    [
      -73.94612,
      40.84389
    ],
    [
      -73.94696,
      40.85047
    ],
    [
      -73.94348,
      40.85228
    ],
    [
      -73.94187,
      40.85387
    ],
    [
      -73.93243,
      40.86757
    ],
    [
      -73.93257,
      40.86904
    ],
    [
      -73.93235,
      40.86976
    ],
    [
      -73.93205,
      40.8696
    ],
    [
      -73.93191,
      40.87113
    ],
    [
      -73.92998,
      40.87434
    ],
    [
      -73.92901,
      40.87574
    ],
    [
      -73.92641,
      40.87762
    ]
  ]
];
const Bronx = [
  [
    [
      -73.87295,
      40.90444
    ],
    [
      -73.85947,
      40.90052
    ],
    [
      -73.85958,
      40.90244
    ],
    [
      -73.85816,
      40.90231
    ],
    [
      -73.85718,
      40.90529
    ],
    [
      -73.85601,
      40.90531
    ],
    [
      -73.85681,
      40.90616
    ],
    [
      -73.85374,
      40.90779
    ],
    [
      -73.85459,
      40.90894
    ],
    [
      -73.85107,
      40.91037
    ],
    [
      -73.85348,
      40.90753
    ],
    [
      -73.84482,
      40.90553
    ],
    [
      -73.84489,
      40.90419
    ],
    [
      -73.84139,
      40.90417
    ],
    [
      -73.83839,
      40.89407
    ],
    [
      -73.79301,
      40.88336
    ],
    [
      -73.79555,
      40.88069
    ],
    [
      -73.79744,
      40.87514
    ],
    [
      -73.79981,
      40.87416
    ],
    [
      -73.80252,
      40.87051
    ],
    [
      -73.80339,
      40.87251
    ],
    [
      -73.80432,
      40.87116
    ],
    [
      -73.80302,
      40.86916
    ],
    [
      -73.80588,
      40.86907
    ],
    [
      -73.80842,
      40.87119
    ],
    [
      -73.80487,
      40.86823
    ],
    [
      -73.80465,
      40.86665
    ],
    [
      -73.803,
      40.86704
    ],
    [
      -73.80306,
      40.86582
    ],
    [
      -73.7978,
      40.87226
    ],
    [
      -73.79479,
      40.8732
    ],
    [
      -73.79317,
      40.87706
    ],
    [
      -73.7944,
      40.87764
    ],
    [
      -73.79289,
      40.87926
    ],
    [
      -73.78956,
      40.88126
    ],
    [
      -73.78952,
      40.879
    ],
    [
      -73.78438,
      40.87842
    ],
    [
      -73.78719,
      40.87273
    ],
    [
      -73.78508,
      40.87359
    ],
    [
      -73.78526,
      40.87175
    ],
    [
      -73.78359,
      40.87378
    ],
    [
      -73.7832,
      40.87067
    ],
    [
      -73.7856,
      40.86834
    ],
    [
      -73.78599,
      40.86959
    ],
    [
      -73.78795,
      40.86985
    ],
    [
      -73.79139,
      40.86814
    ],
    [
      -73.79265,
      40.86414
    ],
    [
      -73.7919,
      40.86083
    ],
    [
      -73.79455,
      40.85889
    ],
    [
      -73.79435,
      40.85653
    ],
    [
      -73.79872,
      40.85491
    ],
    [
      -73.79781,
      40.85195
    ],
    [
      -73.80029,
      40.84814
    ],
    [
      -73.80418,
      40.85334
    ],
    [
      -73.80353,
      40.8556
    ],
    [
      -73.80484,
      40.86161
    ],
    [
      -73.80593,
      40.86194
    ],
    [
      -73.80613,
      40.85988
    ],
    [
      -73.80781,
      40.86036
    ],
    [
      -73.80768,
      40.85854
    ],
    [
      -73.81096,
      40.86239
    ],
    [
      -73.81396,
      40.8641
    ],
    [
      -73.8151,
      40.86306
    ],
    [
      -73.81641,
      40.86118
    ],
    [
      -73.81382,
      40.86055
    ],
    [
      -73.81273,
      40.85888
    ],
    [
      -73.81231,
      40.85416
    ],
    [
      -73.81641,
      40.85408
    ],
    [
      -73.81712,
      40.85127
    ],
    [
      -73.81513,
      40.84917
    ],
    [
      -73.81611,
      40.84645
    ],
    [
      -73.81356,
      40.84715
    ],
    [
      -73.81503,
      40.8455
    ],
    [
      -73.81319,
      40.84623
    ],
    [
      -73.81326,
      40.84523
    ],
    [
      -73.81285,
      40.84632
    ],
    [
      -73.81288,
      40.84513
    ],
    [
      -73.81228,
      40.84654
    ],
    [
      -73.81254,
      40.84498
    ],
    [
      -73.8117,
      40.84668
    ],
    [
      -73.81266,
      40.84421
    ],
    [
      -73.81414,
      40.84482
    ],
    [
      -73.81337,
      40.8438
    ],
    [
      -73.81437,
      40.84309
    ],
    [
      -73.81567,
      40.84438
    ],
    [
      -73.81824,
      40.84434
    ],
    [
      -73.81473,
      40.84138
    ],
    [
      -73.81431,
      40.83962
    ],
    [
      -73.81648,
      40.8377
    ],
    [
      -73.81488,
      40.83103
    ],
    [
      -73.81275,
      40.82825
    ],
    [
      -73.80993,
      40.82819
    ],
    [
      -73.81385,
      40.8268
    ],
    [
      -73.81292,
      40.82635
    ],
    [
      -73.8138,
      40.8253
    ],
    [
      -73.81211,
      40.82555
    ],
    [
      -73.81397,
      40.82419
    ],
    [
      -73.80909,
      40.82587
    ],
    [
      -73.80698,
      40.82539
    ],
    [
      -73.80462,
      40.81903
    ],
    [
      -73.79738,
      40.81576
    ],
    [
      -73.79903,
      40.81554
    ],
    [
      -73.80134,
      40.81239
    ],
    [
      -73.80305,
      40.81245
    ],
    [
      -73.80705,
      40.81653
    ],
    [
      -73.80505,
      40.81289
    ],
    [
      -73.80224,
      40.8102
    ],
    [
      -73.80101,
      40.81071
    ],
    [
      -73.79229,
      40.80685
    ],
    [
      -73.79086,
      40.80734
    ],
    [
      -73.79057,
      40.80456
    ],
    [
      -73.79339,
      40.8042
    ],
    [
      -73.80186,
      40.80897
    ],
    [
      -73.80393,
      40.80853
    ],
    [
      -73.80992,
      40.81293
    ],
    [
      -73.8162,
      40.81385
    ],
    [
      -73.82536,
      40.81103
    ],
    [
      -73.83018,
      40.81083
    ],
    [
      -73.83217,
      40.8085
    ],
    [
      -73.83162,
      40.80494
    ],
    [
      -73.83744,
      40.8062
    ],
    [
      -73.84043,
      40.81254
    ],
    [
      -73.83888,
      40.82214
    ],
    [
      -73.84233,
      40.82907
    ],
    [
      -73.83885,
      40.83369
    ],
    [
      -73.83972,
      40.83957
    ],
    [
      -73.83959,
      40.83404
    ],
    [
      -73.84311,
      40.82979
    ],
    [
      -73.84,
      40.81993
    ],
    [
      -73.84199,
      40.81877
    ],
    [
      -73.84617,
      40.81068
    ],
    [
      -73.85114,
      40.8144
    ],
    [
      -73.85538,
      40.81429
    ],
    [
      -73.84915,
      40.8123
    ],
    [
      -73.84997,
      40.80858
    ],
    [
      -73.84871,
      40.80824
    ],
    [
      -73.84952,
      40.80806
    ],
    [
      -73.84754,
      40.80593
    ],
    [
      -73.84808,
      40.80492
    ],
    [
      -73.85605,
      40.80459
    ],
    [
      -73.8592,
      40.80627
    ],
    [
      -73.85895,
      40.81027
    ],
    [
      -73.86013,
      40.80961
    ],
    [
      -73.85939,
      40.80816
    ],
    [
      -73.86066,
      40.80963
    ],
    [
      -73.86766,
      40.81058
    ],
    [
      -73.87078,
      40.81449
    ],
    [
      -73.87652,
      40.81613
    ],
    [
      -73.87057,
      40.81209
    ],
    [
      -73.86811,
      40.80675
    ],
    [
      -73.87235,
      40.80017
    ],
    [
      -73.87271,
      40.80117
    ],
    [
      -73.87814,
      40.80132
    ],
    [
      -73.87843,
      40.8027
    ],
    [
      -73.88505,
      40.80213
    ],
    [
      -73.88922,
      40.80585
    ],
    [
      -73.89015,
      40.80496
    ],
    [
      -73.88937,
      40.80593
    ],
    [
      -73.89271,
      40.80634
    ],
    [
      -73.89173,
      40.80505
    ],
    [
      -73.89275,
      40.80634
    ],
    [
      -73.89484,
      40.80572
    ],
    [
      -73.8951,
      40.80686
    ],
    [
      -73.89528,
      40.80577
    ],
    [
      -73.89559,
      40.80658
    ],
    [
      -73.90222,
      40.80495
    ],
    [
      -73.91169,
      40.79662
    ],
    [
      -73.91905,
      40.79899
    ],
    [
      -73.92293,
      40.80237
    ],
    [
      -73.92763,
      40.8027
    ],
    [
      -73.93286,
      40.81012
    ],
    [
      -73.93314,
      40.83519
    ],
    [
      -73.92862,
      40.84468
    ],
    [
      -73.92256,
      40.85319
    ],
    [
      -73.91227,
      40.86363
    ],
    [
      -73.90665,
      40.87575
    ],
    [
      -73.91033,
      40.87904
    ],
    [
      -73.91776,
      40.87566
    ],
    [
      -73.92274,
      40.87891
    ],
    [
      -73.9249,
      40.87889
    ],
    [
      -73.92039,
      40.88765
    ],
    [
      -73.9115,
      40.91377
    ],
    [
      -73.91033,
      40.91553
    ],
    [
      -73.87295,
      40.90444
    ]
  ],
  [
    [
      -73.79019,
      40.85861
    ],
    [
      -73.78804,
      40.85756
    ],
    [
      -73.78848,
      40.8544
    ],
    [
      -73.78691,
      40.85406
    ],
    [
      -73.78796,
      40.85347
    ],
    [
      -73.78338,
      40.85159
    ],
    [
      -73.7846,
      40.8511
    ],
    [
      -73.7842,
      40.85006
    ],
    [
      -73.78154,
      40.8494
    ],
    [
      -73.78267,
      40.84814
    ],
    [
      -73.78098,
      40.84846
    ],
    [
      -73.78264,
      40.84807
    ],
    [
      -73.78148,
      40.84788
    ],
    [
      -73.78216,
      40.84664
    ],
    [
      -73.7804,
      40.84693
    ],
    [
      -73.78251,
      40.84641
    ],
    [
      -73.78315,
      40.84531
    ],
    [
      -73.78182,
      40.84576
    ],
    [
      -73.78306,
      40.84509
    ],
    [
      -73.78182,
      40.84548
    ],
    [
      -73.78337,
      40.84444
    ],
    [
      -73.77993,
      40.84388
    ],
    [
      -73.78347,
      40.84365
    ],
    [
      -73.78289,
      40.84249
    ],
    [
      -73.78023,
      40.84378
    ],
    [
      -73.78023,
      40.84288
    ],
    [
      -73.78286,
      40.84248
    ],
    [
      -73.7802,
      40.84205
    ],
    [
      -73.78185,
      40.84165
    ],
    [
      -73.7808,
      40.84126
    ],
    [
      -73.78282,
      40.83634
    ],
    [
      -73.78583,
      40.83721
    ],
    [
      -73.78574,
      40.83923
    ],
    [
      -73.78816,
      40.84049
    ],
    [
      -73.78761,
      40.8412
    ],
    [
      -73.79179,
      40.84673
    ],
    [
      -73.78976,
      40.84953
    ],
    [
      -73.79102,
      40.85043
    ],
    [
      -73.78951,
      40.8513
    ],
    [
      -73.79099,
      40.85126
    ],
    [
      -73.78966,
      40.8515
    ],
    [
      -73.79089,
      40.85155
    ],
    [
      -73.79016,
      40.85225
    ],
    [
      -73.79248,
      40.85152
    ],
    [
      -73.79017,
      40.85228
    ],
    [
      -73.79312,
      40.85158
    ],
    [
      -73.79042,
      40.85302
    ],
    [
      -73.79282,
      40.85249
    ],
    [
      -73.79081,
      40.8532
    ],
    [
      -73.79288,
      40.85294
    ],
    [
      -73.79106,
      40.85392
    ],
    [
      -73.79246,
      40.8536
    ],
    [
      -73.79107,
      40.85394
    ],
    [
      -73.79254,
      40.85385
    ],
    [
      -73.79129,
      40.85458
    ],
    [
      -73.79315,
      40.85647
    ],
    [
      -73.79201,
      40.85623
    ],
    [
      -73.79288,
      40.85748
    ],
    [
      -73.79186,
      40.857
    ],
    [
      -73.7924,
      40.85785
    ],
    [
      -73.79184,
      40.85703
    ],
    [
      -73.79019,
      40.85861
    ]
  ],
  [
    [
      -73.76783,
      40.85444
    ],
    [
      -73.76939,
      40.85254
    ],
    [
      -73.76861,
      40.85079
    ],
    [
      -73.7696,
      40.84759
    ],
    [
      -73.76789,
      40.84529
    ],
    [
      -73.76901,
      40.8451
    ],
    [
      -73.77157,
      40.8475
    ],
    [
      -73.77089,
      40.84975
    ],
    [
      -73.77296,
      40.85216
    ],
    [
      -73.77173,
      40.85248
    ],
    [
      -73.77296,
      40.8538
    ],
    [
      -73.77235,
      40.85967
    ],
    [
      -73.76947,
      40.85933
    ],
    [
      -73.76533,
      40.85504
    ],
    [
      -73.76783,
      40.85444
    ]
  ],
  [
    [
      -73.88885,
      40.79871
    ],
    [
      -73.87288,
      40.79145
    ],
    [
      -73.87081,
      40.7879
    ],
    [
      -73.87309,
      40.78585
    ],
    [
      -73.87831,
      40.78536
    ],
    [
      -73.88905,
      40.78737
    ],
    [
      -73.8903,
      40.78988
    ],
    [
      -73.89218,
      40.79039
    ],
    [
      -73.89282,
      40.79282
    ],
    [
      -73.89179,
      40.79678
    ],
    [
      -73.88885,
      40.79871
    ]
  ],
  [
    [
      -73.78452,
      40.86048
    ],
    [
      -73.7852,
      40.85883
    ],
    [
      -73.78743,
      40.85894
    ],
    [
      -73.78452,
      40.86048
    ]
  ],
  [
    [
      -73.7746,
      40.86207
    ],
    [
      -73.77529,
      40.86123
    ],
    [
      -73.7746,
      40.86207
    ]
  ]
];
const nyc = {
  "Staten Island": [
    [
      [
        -74.08221,
        40.64828
      ],
      [
        -74.079,
        40.64814
      ],
      [
        -74.07445,
        40.64507
      ],
      [
        -74.07334,
        40.64578
      ],
      [
        -74.0727,
        40.64444
      ],
      [
        -74.07166,
        40.64503
      ],
      [
        -74.07229,
        40.64427
      ],
      [
        -74.07094,
        40.64335
      ],
      [
        -74.07211,
        40.64246
      ],
      [
        -74.07033,
        40.64253
      ],
      [
        -74.07314,
        40.64185
      ],
      [
        -74.07019,
        40.64201
      ],
      [
        -74.07289,
        40.64092
      ],
      [
        -74.06998,
        40.64107
      ],
      [
        -74.07308,
        40.64051
      ],
      [
        -74.07238,
        40.63816
      ],
      [
        -74.07349,
        40.63723
      ],
      [
        -74.07049,
        40.63716
      ],
      [
        -74.07342,
        40.63689
      ],
      [
        -74.07209,
        40.63665
      ],
      [
        -74.07336,
        40.63654
      ],
      [
        -74.07298,
        40.63031
      ],
      [
        -74.06802,
        40.62879
      ],
      [
        -74.07291,
        40.63
      ],
      [
        -74.07226,
        40.62461
      ],
      [
        -74.06976,
        40.62121
      ],
      [
        -74.06545,
        40.6192
      ],
      [
        -74.06668,
        40.61807
      ],
      [
        -74.06426,
        40.61817
      ],
      [
        -74.0651,
        40.61751
      ],
      [
        -74.06034,
        40.6119
      ],
      [
        -74.06,
        40.61278
      ],
      [
        -74.0565,
        40.60725
      ],
      [
        -74.05381,
        40.60591
      ],
      [
        -74.05341,
        40.60052
      ],
      [
        -74.05223,
        40.59982
      ],
      [
        -74.06215,
        40.59203
      ],
      [
        -74.06503,
        40.58899
      ],
      [
        -74.06436,
        40.58827
      ],
      [
        -74.07096,
        40.58318
      ],
      [
        -74.07066,
        40.58163
      ],
      [
        -74.07499,
        40.57924
      ],
      [
        -74.07336,
        40.57828
      ],
      [
        -74.07508,
        40.57916
      ],
      [
        -74.07535,
        40.57789
      ],
      [
        -74.07926,
        40.57567
      ],
      [
        -74.07868,
        40.57508
      ],
      [
        -74.0805,
        40.57498
      ],
      [
        -74.08595,
        40.5703
      ],
      [
        -74.08622,
        40.56853
      ],
      [
        -74.08725,
        40.56908
      ],
      [
        -74.091,
        40.56674
      ],
      [
        -74.09407,
        40.56273
      ],
      [
        -74.09661,
        40.56209
      ],
      [
        -74.09782,
        40.55905
      ],
      [
        -74.1008,
        40.55832
      ],
      [
        -74.10135,
        40.55558
      ],
      [
        -74.1031,
        40.5559
      ],
      [
        -74.10484,
        40.55303
      ],
      [
        -74.10735,
        40.55415
      ],
      [
        -74.11279,
        40.54788
      ],
      [
        -74.11655,
        40.54787
      ],
      [
        -74.12245,
        40.54477
      ],
      [
        -74.13071,
        40.53454
      ],
      [
        -74.13691,
        40.52928
      ],
      [
        -74.13893,
        40.53003
      ],
      [
        -74.14038,
        40.53522
      ],
      [
        -74.13381,
        40.53564
      ],
      [
        -74.12739,
        40.54243
      ],
      [
        -74.13111,
        40.54639
      ],
      [
        -74.13586,
        40.54645
      ],
      [
        -74.13718,
        40.54579
      ],
      [
        -74.13638,
        40.54485
      ],
      [
        -74.13751,
        40.54558
      ],
      [
        -74.13687,
        40.54468
      ],
      [
        -74.13795,
        40.546
      ],
      [
        -74.13887,
        40.54513
      ],
      [
        -74.13762,
        40.54425
      ],
      [
        -74.13954,
        40.5443
      ],
      [
        -74.13834,
        40.54355
      ],
      [
        -74.14039,
        40.54403
      ],
      [
        -74.13922,
        40.54317
      ],
      [
        -74.14132,
        40.54309
      ],
      [
        -74.14034,
        40.54223
      ],
      [
        -74.14141,
        40.54302
      ],
      [
        -74.14026,
        40.54196
      ],
      [
        -74.14135,
        40.54258
      ],
      [
        -74.14096,
        40.54143
      ],
      [
        -74.1423,
        40.54225
      ],
      [
        -74.1413,
        40.53714
      ],
      [
        -74.14219,
        40.53792
      ],
      [
        -74.14158,
        40.53709
      ],
      [
        -74.1437,
        40.53721
      ],
      [
        -74.14922,
        40.53424
      ],
      [
        -74.15619,
        40.52861
      ],
      [
        -74.16227,
        40.52719
      ],
      [
        -74.17,
        40.52305
      ],
      [
        -74.17206,
        40.52332
      ],
      [
        -74.17758,
        40.51923
      ],
      [
        -74.18104,
        40.52071
      ],
      [
        -74.18483,
        40.51934
      ],
      [
        -74.19521,
        40.50998
      ],
      [
        -74.19967,
        40.51143
      ],
      [
        -74.19936,
        40.51301
      ],
      [
        -74.2076,
        40.51184
      ],
      [
        -74.21758,
        40.50334
      ],
      [
        -74.23124,
        40.50183
      ],
      [
        -74.23679,
        40.5
      ],
      [
        -74.23985,
        40.49758
      ],
      [
        -74.24433,
        40.49755
      ],
      [
        -74.24676,
        40.49613
      ],
      [
        -74.24917,
        40.49657
      ],
      [
        -74.25316,
        40.50013
      ],
      [
        -74.25531,
        40.50414
      ],
      [
        -74.25559,
        40.50771
      ],
      [
        -74.25369,
        40.50943
      ],
      [
        -74.25453,
        40.50997
      ],
      [
        -74.25332,
        40.50986
      ],
      [
        -74.25353,
        40.51168
      ],
      [
        -74.25005,
        40.51511
      ],
      [
        -74.25056,
        40.51611
      ],
      [
        -74.24922,
        40.51508
      ],
      [
        -74.24994,
        40.51614
      ],
      [
        -74.24828,
        40.51649
      ],
      [
        -74.24941,
        40.51698
      ],
      [
        -74.24644,
        40.51597
      ],
      [
        -74.247,
        40.51718
      ],
      [
        -74.24521,
        40.51729
      ],
      [
        -74.24563,
        40.51808
      ],
      [
        -74.24232,
        40.51833
      ],
      [
        -74.23982,
        40.52009
      ],
      [
        -74.24293,
        40.52123
      ],
      [
        -74.2428,
        40.52401
      ],
      [
        -74.24397,
        40.52491
      ],
      [
        -74.24151,
        40.53104
      ],
      [
        -74.24205,
        40.53435
      ],
      [
        -74.24534,
        40.53691
      ],
      [
        -74.24444,
        40.53807
      ],
      [
        -74.2456,
        40.54095
      ],
      [
        -74.24803,
        40.54309
      ],
      [
        -74.24336,
        40.54787
      ],
      [
        -74.2422,
        40.54695
      ],
      [
        -74.24039,
        40.54766
      ],
      [
        -74.23642,
        40.55051
      ],
      [
        -74.23642,
        40.55233
      ],
      [
        -74.23332,
        40.55251
      ],
      [
        -74.23071,
        40.55556
      ],
      [
        -74.22087,
        40.55594
      ],
      [
        -74.21859,
        40.55467
      ],
      [
        -74.21875,
        40.55603
      ],
      [
        -74.21775,
        40.55501
      ],
      [
        -74.21604,
        40.55554
      ],
      [
        -74.21197,
        40.55844
      ],
      [
        -74.21138,
        40.56349
      ],
      [
        -74.20802,
        40.57052
      ],
      [
        -74.2044,
        40.58371
      ],
      [
        -74.20465,
        40.58929
      ],
      [
        -74.20201,
        40.5909
      ],
      [
        -74.20305,
        40.59114
      ],
      [
        -74.20203,
        40.591
      ],
      [
        -74.19751,
        40.5968
      ],
      [
        -74.19876,
        40.60171
      ],
      [
        -74.20282,
        40.60827
      ],
      [
        -74.20244,
        40.61328
      ],
      [
        -74.20038,
        40.61643
      ],
      [
        -74.20163,
        40.62312
      ],
      [
        -74.20079,
        40.63035
      ],
      [
        -74.19531,
        40.63523
      ],
      [
        -74.19462,
        40.63739
      ],
      [
        -74.18652,
        40.64339
      ],
      [
        -74.18484,
        40.64413
      ],
      [
        -74.18365,
        40.64224
      ],
      [
        -74.18367,
        40.64461
      ],
      [
        -74.18004,
        40.64429
      ],
      [
        -74.17997,
        40.64527
      ],
      [
        -74.17907,
        40.64465
      ],
      [
        -74.17959,
        40.64192
      ],
      [
        -74.17919,
        40.64299
      ],
      [
        -74.17636,
        40.64233
      ],
      [
        -74.17667,
        40.64339
      ],
      [
        -74.17437,
        40.64514
      ],
      [
        -74.17134,
        40.64286
      ],
      [
        -74.17159,
        40.64103
      ],
      [
        -74.17298,
        40.64049
      ],
      [
        -74.17105,
        40.64259
      ],
      [
        -74.17119,
        40.64174
      ],
      [
        -74.16653,
        40.64142
      ],
      [
        -74.1661,
        40.64241
      ],
      [
        -74.16417,
        40.63999
      ],
      [
        -74.164,
        40.64107
      ],
      [
        -74.16385,
        40.63989
      ],
      [
        -74.16325,
        40.64096
      ],
      [
        -74.16168,
        40.64061
      ],
      [
        -74.16228,
        40.63877
      ],
      [
        -74.1609,
        40.63939
      ],
      [
        -74.16035,
        40.63844
      ],
      [
        -74.15986,
        40.63993
      ],
      [
        -74.15932,
        40.63781
      ],
      [
        -74.15901,
        40.63882
      ],
      [
        -74.15719,
        40.63795
      ],
      [
        -74.15698,
        40.63928
      ],
      [
        -74.15707,
        40.63795
      ],
      [
        -74.1557,
        40.63752
      ],
      [
        -74.15469,
        40.63919
      ],
      [
        -74.1546,
        40.63734
      ],
      [
        -74.1528,
        40.63713
      ],
      [
        -74.1523,
        40.63827
      ],
      [
        -74.1512,
        40.63773
      ],
      [
        -74.1514,
        40.6394
      ],
      [
        -74.14946,
        40.63741
      ],
      [
        -74.14888,
        40.63871
      ],
      [
        -74.14856,
        40.63744
      ],
      [
        -74.14878,
        40.63888
      ],
      [
        -74.14386,
        40.63889
      ],
      [
        -74.1423,
        40.64031
      ],
      [
        -74.13435,
        40.64189
      ],
      [
        -74.12949,
        40.64135
      ],
      [
        -74.12931,
        40.64034
      ],
      [
        -74.12891,
        40.64119
      ],
      [
        -74.12703,
        40.63932
      ],
      [
        -74.12637,
        40.64133
      ],
      [
        -74.12416,
        40.64013
      ],
      [
        -74.12276,
        40.64143
      ],
      [
        -74.11993,
        40.6412
      ],
      [
        -74.11996,
        40.64221
      ],
      [
        -74.1191,
        40.64147
      ],
      [
        -74.1194,
        40.64238
      ],
      [
        -74.11862,
        40.64153
      ],
      [
        -74.11884,
        40.64254
      ],
      [
        -74.11729,
        40.64159
      ],
      [
        -74.11722,
        40.64303
      ],
      [
        -74.11535,
        40.64247
      ],
      [
        -74.11395,
        40.64414
      ],
      [
        -74.10974,
        40.64546
      ],
      [
        -74.0988,
        40.64505
      ],
      [
        -74.08571,
        40.64888
      ],
      [
        -74.08221,
        40.64828
      ]
    ],
    [
      [
        -74.15946,
        40.64145
      ],
      [
        -74.16111,
        40.64184
      ],
      [
        -74.16146,
        40.64429
      ],
      [
        -74.15743,
        40.6433
      ],
      [
        -74.15946,
        40.64145
      ]
    ]
  ],
  Queens,
  Brooklyn,
  Manhattan,
  Bronx
};
const LAT0 = 40.758, LON0 = -73.9855, KX = Math.cos(LAT0 * Math.PI / 180) * 111.32, KZ = 110.57;
const proj = (lon, lat) => new THREE.Vector2((lon - LON0) * KX, (lat - LAT0) * KZ);
const KIND = {
  hospital: { label: "Hospitals", color: "#f4f6fb", h: 2.2 },
  nightlife: { label: "Nightlife", color: "#7aa2ff", h: 1.4 },
  club: { label: "Equinox today", color: "#c8ced8", h: 1.8 },
  pilot: { label: "Proposed pilot", color: "#ff6a5a", h: 2.6 }
};
function inPoly(x, y, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if (a.y > y !== b.y > y && x < (b.x - a.x) * (y - a.y) / (b.y - a.y) + a.x) c = !c;
  }
  return c;
}
function City() {
  const wrap = reactExports.useRef(null);
  const canvas = reactExports.useRef(null);
  const pinEls = reactExports.useRef({});
  const api = reactExports.useRef(null);
  const [sel, setSel] = reactExports.useState(null);
  const [kinds, setKinds] = reactExports.useState({ hospital: true, nightlife: true, club: true, pilot: true });
  const kindsRef = reactExports.useRef(kinds);
  kindsRef.current = kinds;
  const near = useNear(wrap);
  const nearRef = reactExports.useRef(near);
  nearRef.current = near;
  reactExports.useEffect(() => {
    const c = canvas.current;
    const renderer = new THREE.WebGLRenderer({ canvas: c, antialias: !lowPower, alpha: false });
    renderer.setPixelRatio(pixelRatio());
    renderer.setClearColor("#03050a");
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog("#03050a", 30, 70);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    const controls = new OrbitControls(camera, c);
    controls.enableDamping = true;
    controls.minDistance = 5;
    controls.maxDistance = 38;
    controls.maxPolarAngle = 1.2;
    controls.enablePan = false;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.35;
    controls.addEventListener("start", () => controls.autoRotate = false);
    const world = new THREE.Group();
    world.rotation.y = -0.51;
    scene.add(world);
    const water = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshBasicMaterial({ color: "#060b17" }));
    water.rotation.x = -Math.PI / 2;
    water.position.y = -0.02;
    world.add(water);
    const shapeOf = (ring) => {
      const pts = ring.map(([lo, la]) => proj(lo, la));
      return { pts, shape: new THREE.Shape(pts.map((p) => new THREE.Vector2(p.x, p.y))) };
    };
    const edgeMat = (op) => new THREE.LineBasicMaterial({ color: "#8fb4ff", transparent: true, opacity: op });
    let man = [];
    for (const [name, polys] of Object.entries(nyc)) {
      for (const ring of polys) {
        const { pts, shape } = shapeOf(ring);
        if (name === "Manhattan") {
          man = pts;
          const g = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false });
          g.rotateX(-Math.PI / 2);
          world.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#0c111d" })));
          const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), edgeMat(0.55));
          world.add(e);
        } else {
          const g = new THREE.ShapeGeometry(shape);
          g.rotateX(-Math.PI / 2);
          world.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#080b13" })));
          const ln = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, 0.01, -p.y))), edgeMat(0.14));
          world.add(ln);
        }
      }
    }
    const box = new THREE.Box2().setFromPoints(man);
    const N = lowPower ? 4e3 : 9e3, pos = [], col = [];
    const warm = new THREE.Color("#ffd2a0"), cool = new THREE.Color("#bcd0ff");
    for (let i = 0; pos.length < N * 3 && i < N * 8; i++) {
      const x = box.min.x + Math.random() * (box.max.x - box.min.x), y = box.min.y + Math.random() * (box.max.y - box.min.y);
      if (!inPoly(x, y, man)) continue;
      const dense = Math.exp(-((y - 0) ** 2) / 6) + Math.exp(-((y + 6) ** 2) / 3);
      if (Math.random() > 0.35 + dense) continue;
      pos.push(x, 0.24 + Math.random() * 0.25 * (0.3 + dense), -y);
      const cc = Math.random() < 0.6 ? warm : cool;
      col.push(cc.r, cc.g, cc.b);
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    pg.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    world.add(new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.05, vertexColors: true, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })));
    const beams = {};
    const anchors = {};
    for (const p of PINS) {
      const v = proj(p.lon, p.lat);
      const k = KIND[p.kind];
      const g = new THREE.CylinderGeometry(0.02, 0.05, k.h, 8, 1, true);
      g.translate(0, k.h / 2 + 0.22, 0);
      const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: k.color, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }));
      mesh.position.set(v.x, 0, -v.y);
      world.add(mesh);
      beams[p.id] = mesh;
      if (p.kind === "pilot") {
        const ring = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.74, 64), new THREE.MeshBasicMaterial({ color: k.color, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(v.x, 0.25, -v.y);
        world.add(ring);
        beams[p.id + "_r"] = ring;
      }
      anchors[p.id] = new THREE.Vector3(v.x, k.h + 0.3, -v.y);
    }
    camera.position.set(9, 13, 16);
    controls.target.set(0, 0, 0);
    const resize = () => {
      const w = c.clientWidth, h = c.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 55 : 38;
      camera.updateProjectionMatrix();
    };
    resize();
    addEventListener("resize", resize);
    const tmp = new THREE.Vector3();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!nearRef.current) return;
      controls.update();
      for (const p of PINS) {
        const vis = kindsRef.current[p.kind];
        beams[p.id].visible = vis;
        if (beams[p.id + "_r"]) beams[p.id + "_r"].visible = vis;
        const el = pinEls.current[p.id];
        if (!el) continue;
        tmp.copy(anchors[p.id]);
        world.localToWorld(tmp);
        tmp.project(camera);
        const on2 = vis && tmp.z < 1;
        el.style.display = on2 ? "" : "none";
        el.style.transform = `translate(${(tmp.x + 1) / 2 * c.clientWidth}px, ${(1 - tmp.y) / 2 * c.clientHeight}px)`;
      }
      renderer.render(scene, camera);
    };
    loop();
    api.current = {
      focus(p) {
        controls.autoRotate = false;
        const t = p ? world.localToWorld(anchors[p.id].clone().setY(0)) : new THREE.Vector3();
        const dist = p ? 9 : 22;
        const dir = camera.position.clone().sub(controls.target).normalize();
        const to = t.clone().addScaledVector(dir, dist);
        gsap.to(controls.target, { x: t.x, y: t.y, z: t.z, duration: 1.4, ease: "power3.inOut" });
        gsap.to(camera.position, { x: to.x, y: Math.max(to.y, 4), z: to.z, duration: 1.4, ease: "power3.inOut" });
      }
    };
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      controls.dispose();
      renderer.dispose();
    };
  }, []);
  const choose = (p) => {
    setSel(p);
    api.current?.focus(p);
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { id: "city", className: "ch", "aria-labelledby": "city-h", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chHead", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chNo", children: "03" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "city-h", className: "d lg", tabIndex: -1, children: "The City" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "it mute", style: { fontSize: "clamp(20px,2vw,26px)", margin: 0, maxWidth: "30ch" }, children: "Where the night shift works, and where Nightshift would open first." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "city", ref: wrap, children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("canvas", { ref: canvas, "aria-label": "3D map of Manhattan at night. Use the place buttons to explore." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "legend", role: "group", "aria-label": "Show on map", children: Object.keys(KIND).map((k) => /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { "aria-pressed": kinds[k], style: { color: KIND[k].color }, onClick: () => setKinds((s) => ({ ...s, [k]: !s[k] })), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("i", {}),
        " ",
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { style: { color: "var(--ink)" }, children: KIND[k].label })
      ] }, k)) }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "pins", children: PINS.map((p) => /* @__PURE__ */ jsxRuntimeExports.jsxs(
        "button",
        {
          ref: (el) => pinEls.current[p.id] = el,
          className: "pin k-" + p.kind,
          "aria-pressed": sel?.id === p.id,
          onClick: () => choose(sel?.id === p.id ? null : p),
          "aria-label": `${p.name}, ${KIND[p.kind].label}`,
          children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("i", {}),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: p.name })
          ]
        },
        p.id
      )) }),
      !sel && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "hint cap", children: "Drag to orbit · select a light" }),
      sel && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "panel", role: "region", "aria-live": "polite", "aria-label": sel.name, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "x", onClick: () => choose(null), "aria-label": "Close", children: "×" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap", style: { color: KIND[sel.kind].color }, children: KIND[sel.kind].label }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "d md", style: { margin: "8px 40px 12px 0", fontSize: "clamp(26px,3vw,40px)" }, children: sel.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { margin: 0 }, children: sel.detail }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { marginTop: 14, display: "flex", gap: 8, flexWrap: "wrap" }, children: [
          sel.proposed || sel.kind === "nightlife" && /proposed/.test(sel.detail) ? /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mark p", children: "Proposed" }) : null,
          sel.kind === "club" && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mark t", children: "Exists today" })
        ] }),
        sel.source && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "src", children: SOURCES[sel.source].label })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "src", style: { marginTop: 16 }, children: "Shoreline from NYC borough boundary data; locations approximate. Pilot zones are proposals, not existing clubs." })
  ] });
}
const HUE = {
  strength: "radial-gradient(ellipse at 30% 40%,rgba(200,210,225,.28),transparent 60%),linear-gradient(160deg,#141821,#050608)",
  restore: "radial-gradient(ellipse at 70% 30%,rgba(120,150,220,.3),transparent 60%),linear-gradient(160deg,#0d1424,#050608)",
  meditate: "radial-gradient(circle at 50% 45%,rgba(255,200,140,.25),transparent 35%),#030304",
  mobility: "radial-gradient(ellipse at 20% 80%,rgba(140,160,190,.25),transparent 60%),linear-gradient(200deg,#11151d,#050608)"
};
function SpaceSlide({ s }) {
  const deck = useAsset(s.img);
  const own = useAsset(`spaces/${s.id}.jpg`, true);
  const [open, setOpen] = reactExports.useState(false);
  const img = own ?? deck;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("article", { className: "space", "aria-label": s.name, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "bgp", style: img ? { backgroundImage: `url(${img})` } : { background: HUE[s.id] } }),
    !img && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { "aria-hidden": "true", className: "d", style: { position: "absolute", right: "4%", top: "8%", fontSize: "clamp(60px,10vw,160px)", color: "transparent", WebkitTextStroke: "1px rgba(255,255,255,.14)" }, children: s.word }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "in", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "d lg", style: { fontSize: "clamp(40px,6vw,96px)" }, children: s.name }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "btn", "aria-expanded": open, onClick: () => setOpen((o) => !o), children: open ? "Close" : "Step inside" })
      ] }),
      open && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "detail", children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { gridColumn: "1/-1", margin: 0, fontSize: 18 }, children: s.text }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mark t", children: "Exists today" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mute", style: { margin: "10px 0 0" }, children: s.today })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mark p", children: "Proposed" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "mute", style: { margin: "10px 0 0" }, children: s.proposed })
        ] })
      ] })
    ] })
  ] });
}
function itinerary(end) {
  const a = (end + 30) % 1440;
  const openToday = (m) => m >= CLUB_HOURS.monThu[0] && m < CLUB_HOURS.monThu[1];
  const today = openToday(a) ? `If you arrive at ${fmt(a)} on a weeknight, ${CLUB_HOURS.name} is open today.` : `At ${fmt(a)} on a weeknight, ${CLUB_HOURS.name} is closed today. This is the gap Nightshift fills.`;
  const h = end / 60;
  if (h >= 23 || h < 5) return { ritual: "Off the Clock", today, steps: [
    { at: a, what: "Off the Clock", note: "Small-group light movement and recovery with people on the same clock", proposed: true },
    { at: a + 45, what: "Recovery", note: "Stretch, then sauna or cold plunge where the club offers them", proposed: true },
    { at: a + 80, what: "Quiet room", note: "Lights down before the ride home", proposed: true },
    { at: a + 110, what: "Home", note: "Asleep before sunrise" }
  ] };
  if (h >= 5 && h < 11) return { ritual: "Tired But Wired", today, steps: [
    { at: a, what: "Tired But Wired", note: "A calming class to bring the nervous system down", proposed: true },
    { at: a + 35, what: "Sauna*", note: "At clubs that have one; offerings vary by club" },
    { at: a + 55, what: "Breakfast and blackout room", note: "Wind down in the dark before going home", proposed: true },
    { at: a + 95, what: "Home to sleep", note: "Your shift is over. Let your body know." }
  ] };
  if (h >= 11 && h < 17) return { ritual: "The Floor", today, steps: [
    { at: a, what: "Open floor", note: "You finish while the club is already open" },
    { at: a + 50, what: "Recovery", note: "Sauna or cold plunge at select clubs" },
    { at: a + 80, what: "Home", note: "Nightshift is built for later finishes than yours" }
  ] };
  return { ritual: "Gearing Up", today, steps: [
    { at: a, what: openToday(a) ? "Open floor" : "Open late", note: openToday(a) ? "Open today until 11 PM on weeknights" : "Kept open by Nightshift", proposed: !openToday(a) },
    { at: a + 50, what: "Recovery", note: "Sauna or cold plunge at select clubs" },
    { at: a + 80, what: "Home", note: "Or Gearing Up at 5:30 PM before your next shift", proposed: true }
  ] };
}
function Experience() {
  const reel = reactExports.useRef(null);
  const [end, setEnd] = reactExports.useState("07:30");
  const [name, setName] = reactExports.useState("");
  const [copied, setCopied] = reactExports.useState(false);
  const card = reactExports.useRef(null);
  const mins = reactExports.useMemo(() => {
    const [h, m] = end.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  }, [end]);
  const it = itinerary(mins);
  const move = (d) => reel.current?.scrollBy({ left: d * reel.current.clientWidth * 0.8, behavior: reducedMotion ? "auto" : "smooth" });
  const tilt = (e) => {
    if (reducedMotion || !card.current) return;
    const r = card.current.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.current.style.transform = `rotateY(${(x - 0.5) * 18}deg) rotateX(${(0.5 - y) * 14}deg)`;
    card.current.style.setProperty("--mx", `${x * 100}%`);
    card.current.style.setProperty("--my", `${y * 100}%`);
  };
  const text = `Equinox Nightshift itinerary (concept)
Shift ends ${fmt(mins)}
` + it.steps.map((s) => `${fmt(s.at)}  ${s.what}: ${s.note}${s.proposed ? " (proposed)" : ""}`).join("\n");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2e3);
    } catch {
      setCopied(false);
    }
  };
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { id: "experience", className: "ch", "aria-labelledby": "exp-h", children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chHead", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chNo", children: "04" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "exp-h", className: "d lg", tabIndex: -1, children: "The Experience" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "it mute", style: { fontSize: "clamp(20px,2vw,26px)", margin: 0, maxWidth: "30ch" }, children: "Not cheaper access. Better care at different hours." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(
      "div",
      {
        className: "reel",
        ref: reel,
        tabIndex: 0,
        "aria-label": "Spaces in the club. Use left and right arrows.",
        onKeyDown: (e) => {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            move(1);
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            move(-1);
          }
        },
        children: SPACES.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx(SpaceSlide, { s }, s.id))
      }
    ),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "reelNav", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "cap", style: { marginRight: "auto", alignSelf: "center" }, children: [
        isTouch ? "Swipe" : "Six spaces",
        " · images are AI concept art"
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "btn", onClick: () => move(-1), "aria-label": "Previous space", children: "←" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "btn", onClick: () => move(1), "aria-label": "Next space", children: "→" })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "builder", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { className: "d md", children: "When does your shift end?" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "field", style: { marginTop: 24 }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "cap", htmlFor: "shiftEnd", children: "Shift ends" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { id: "shiftEnd", type: "time", value: end, onChange: (e) => setEnd(e.target.value) })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chips", role: "group", "aria-label": "Common shift ends", children: [["02:00", "2 AM bar close"], ["04:00", "4 AM club close"], ["07:30", "7:30 AM hospital"], ["23:30", "11:30 PM swing"]].map(([v, l]) => /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "btn" + (end === v ? " solid" : ""), onClick: () => setEnd(v), children: l }, v)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "field", style: { marginTop: 22 }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("label", { className: "cap", htmlFor: "memberName", children: "Name on card (optional)" }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("input", { id: "memberName", className: "small", value: name, maxLength: 22, autoComplete: "off", onChange: (e) => setName(e.target.value), placeholder: "Night member" })
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ol", { className: "itin", "aria-live": "polite", children: it.steps.map((s, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("li", { children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("b", { children: fmt(s.at) }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { fontWeight: 500 }, children: [
              s.what,
              " ",
              s.proposed && /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "mark p", style: { marginLeft: 6 }, children: "Proposed" })
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "mute", style: { fontSize: 15 }, children: s.note })
          ] })
        ] }, i)) }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "src", children: [
          it.today,
          " Sessions are proposed pilot features."
        ] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "btn", onClick: copy, style: { marginTop: 12 }, children: copied ? "Copied" : "Copy itinerary" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cardWrap", onPointerMove: tilt, onPointerLeave: () => card.current && (card.current.style.transform = ""), children: /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "card", ref: card, role: "img", "aria-label": `Concept membership card for ${name || "Night member"}, shift ends ${fmt(mins)}, ritual ${it.ritual}`, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "shine" }),
        /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "c", children: [
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "wm", children: [
              "Equinox",
              /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
              "Nightshift"
            ] }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chip" })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "nm", children: name || "Night member" }),
            /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "meta", style: { marginTop: 12 }, children: [
              /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { children: [
                "Shift ends ",
                fmt(mins)
              ] }),
              /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: it.ritual })
            ] })
          ] }),
          /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "meta", style: { opacity: 0.7 }, children: [
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Your hours. Elevated." }),
            /* @__PURE__ */ jsxRuntimeExports.jsx("span", { children: "Concept card" })
          ] })
        ] })
      ] }) })
    ] })
  ] });
}
const S = { fill: "none", stroke: "url(#lk)", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" };
const OBJECTS = {
  badge: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "30", y: "20", width: "40", height: "60", rx: "4" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "40", y: "12", width: "20", height: "10", rx: "2" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "50", cy: "42", r: "9" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M38 66h24M42 72h16" })
  ] }),
  compass: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "50", cy: "50", r: "32" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "50", cy: "50", r: "3" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M50 22l7 28-7 28-7-28z" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M50 14v6M50 80v6M14 50h6M80 50h6" })
  ] }),
  knight: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M34 84h34M38 76h26l-3-14c8-6 9-18 2-28l-10-10-4 6-8 2-9 14 4 4 9-4-4 12z" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "49", cy: "36", r: "1.5" })
  ] }),
  map: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M18 26l20-8 24 8 20-8v58l-20 8-24-8-20 8z" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M38 18v58M62 26v58" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "70", cy: "40", r: "5" })
  ] }),
  lanyard: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M30 10l20 36 20-36" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "34", y: "46", width: "32", height: "40", rx: "4" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M42 58h16M42 66h16M42 74h10" })
  ] }),
  key: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "34", cy: "50", r: "14" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "34", cy: "50", r: "5" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M48 50h36M74 50v10M82 50v8" })
  ] }),
  watch: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "34", y: "8", width: "32", height: "18", rx: "3" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "34", y: "74", width: "32", height: "18", rx: "3" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "50", cy: "50", r: "24" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M50 36v14l9 6" })
  ] }),
  poster: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "26", y: "12", width: "48", height: "76" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M34 54h32M34 62h32M34 70h20" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "58", cy: "30", r: "9" })
  ] }),
  tag: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M20 50l26-26h30v30L50 80z" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("circle", { cx: "64", cy: "36", r: "5" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M40 52l12 12" })
  ] }),
  notebook: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("rect", { x: "28", y: "12", width: "44", height: "76", rx: "3" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M36 12v76M44 30h20M44 40h20M44 50h14" })
  ] }),
  folder: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M16 30h24l6 8h38v44H16z" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M16 46h68" })
  ] }),
  towel: /* @__PURE__ */ jsxRuntimeExports.jsxs("g", { ...S, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M22 40h56v40H22z" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M22 40c0-10 8-18 18-18h20c10 0 18 8 18 18" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("path", { d: "M22 56h56M22 64h56" })
  ] })
};
const ALL = [
  {
    no: "01",
    title: "The Concept",
    object: "towel",
    slide: "Slides 1 and 13",
    teaser: "For people who work while the city sleeps.",
    body: [
      { p: "Equinox Nightshift: a premium fitness and recovery concept for people who work while the rest of the city sleeps." },
      { p: "Imagine finishing a 12-hour shift, finally having time for yourself, and realising that almost everything in the wellness industry is designed around someone else's schedule." },
      { h: "The close", p: "More than opening a gym at different hours: recognising the people who keep a 24-hour city running. The city never stops. Neither should your access to wellness." }
    ]
  },
  ...LOCKERS
];
function Lockers() {
  const [open, setOpen] = reactExports.useState({});
  const [file, setFile] = reactExports.useState(null);
  const dlg = reactExports.useRef(null);
  const toggle = (no) => {
    sound.latch();
    setOpen((o) => ({ ...o, [no]: !o[no] }));
  };
  const show = (l) => {
    setFile(l);
    requestAnimationFrame(() => dlg.current?.showModal());
  };
  const count = Object.values(open).filter(Boolean).length;
  return /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { id: "campaign", className: "ch", "aria-labelledby": "lk-h", style: { paddingBottom: 0 }, children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "chHead", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "chNo", children: "05" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("h2", { id: "lk-h", className: "d lg", tabIndex: -1, children: "Behind the Campaign" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "it mute", style: { fontSize: "clamp(20px,2vw,26px)", margin: 0, maxWidth: "30ch" }, children: [
        "Twelve lockers. The whole strategy. ",
        /* @__PURE__ */ jsxRuntimeExports.jsxs("span", { className: "cap", style: { fontStyle: "normal", marginLeft: 8 }, children: [
          count,
          "/12 open"
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { width: "0", height: "0", style: { position: "absolute" }, "aria-hidden": "true", children: /* @__PURE__ */ jsxRuntimeExports.jsx("defs", { children: /* @__PURE__ */ jsxRuntimeExports.jsxs("linearGradient", { id: "lk", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "0", stopColor: "#7d838d" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: ".35", stopColor: "#f6f8fb" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: ".6", stopColor: "#9aa1ab" }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("stop", { offset: "1", stopColor: "#e2e6eb" })
    ] }) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "room", children: /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "lockers", children: ALL.map((l) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "locker" + (open[l.no] ? " open" : ""), children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "inside", "aria-hidden": !open[l.no], children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", children: OBJECTS[l.object] }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "t", children: l.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "s", children: l.teaser }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "link open-file", tabIndex: open[l.no] ? 0 : -1, onClick: () => show(l), children: "Open the file" })
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("button", { className: "door", "aria-expanded": !!open[l.no], "aria-label": `Locker ${l.no}: ${l.title}. ${open[l.no] ? "Close" : "Open"}`, onClick: () => toggle(l.no), children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "vents" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "num", children: l.no }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "handle" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "lbl", children: l.title }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("span", { className: "vents b" })
      ] })
    ] }, l.no)) }) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("dialog", { className: "file", ref: dlg, onClose: () => setFile(null), "aria-labelledby": "file-h", children: file && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "fi", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("button", { className: "x", onClick: () => dlg.current?.close(), "aria-label": "Close file", children: "×" }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { className: "cap", children: [
        "Locker ",
        file.no,
        " · ",
        file.slide
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("h3", { id: "file-h", className: "d md", style: { margin: "10px 0 6px" }, children: file.title }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "it", style: { fontSize: 22, margin: "0 0 8px" }, children: file.teaser }),
      file.body.map((b, i) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { children: [
        b.h && /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap", style: { marginTop: 22 }, children: b.h }),
        b.p && /* @__PURE__ */ jsxRuntimeExports.jsx("p", { style: { maxWidth: "62ch" }, children: b.p }),
        b.list && /* @__PURE__ */ jsxRuntimeExports.jsx("dl", { children: b.list.map(([k, v]) => /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { display: "contents" }, children: [
          /* @__PURE__ */ jsxRuntimeExports.jsx("dt", { children: k }),
          /* @__PURE__ */ jsxRuntimeExports.jsx("dd", { children: v })
        ] }, k)) })
      ] }, i)),
      file.sources && /* @__PURE__ */ jsxRuntimeExports.jsxs("div", { style: { marginTop: 18 }, children: [
        /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "cap", children: "Sources" }),
        /* @__PURE__ */ jsxRuntimeExports.jsx("ul", { style: { paddingLeft: 18, color: "#cdd2da" }, children: file.sources.map((s) => /* @__PURE__ */ jsxRuntimeExports.jsx("li", { style: { margin: "6px 0" }, children: SOURCES[s].label }, s)) })
      ] })
    ] }) })
  ] });
}
function Close() {
  const ref = useReveal();
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsxs("section", { className: "close", ref, "aria-label": "Close", children: [
      /* @__PURE__ */ jsxRuntimeExports.jsxs("h2", { className: "d xl reveal", children: [
        "The city",
        /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
        "never stops."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsxs("p", { className: "d md reveal chromeText", style: { marginTop: 28 }, children: [
        "Neither should your",
        /* @__PURE__ */ jsxRuntimeExports.jsx("br", {}),
        "access to wellness."
      ] }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { className: "reveal", style: { marginTop: 56, font: "800 15px var(--display)", letterSpacing: ".5em", textTransform: "uppercase" }, children: "Your hours. Elevated." })
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("footer", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Equinox Nightshift is an independent, speculative concept by Sawyer. It is not an official Equinox product and is not affiliated with or endorsed by Equinox. Late-night sessions, prices, off-peak capacity, partnerships and operating feasibility all require validation." }),
      /* @__PURE__ */ jsxRuntimeExports.jsx("p", { children: "Photographs are AI-generated concept art from the original presentation. The athlete in the opening is a stock 3D character (three.js example model) standing in for filmed footage. Statistics: Wong et al., American Journal of Industrial Medicine, 2025; Healthy Nurse, Healthy Nation 2025 Report. Club hours: Equinox public club pages, December 2026." })
    ] })
  ] });
}
function App() {
  const [modelUrl, setModelUrl] = reactExports.useState(null);
  const [entered, setEntered] = reactExports.useState(false);
  reactExports.useEffect(() => {
    if (entered) {
      initScroll();
      requestAnimationFrame(() => ScrollTrigger.refresh());
    }
  }, [entered]);
  return /* @__PURE__ */ jsxRuntimeExports.jsxs(jsxRuntimeExports.Fragment, { children: [
    /* @__PURE__ */ jsxRuntimeExports.jsx(Loader, { onModel: setModelUrl, onDone: () => setEntered(true) }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Chrome, {}),
    /* @__PURE__ */ jsxRuntimeExports.jsxs("main", { children: [
      /* @__PURE__ */ jsxRuntimeExports.jsx(Opening, { modelUrl }),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Shift, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsx(People, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsx(City, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Experience, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Lockers, {}),
      /* @__PURE__ */ jsxRuntimeExports.jsx(Close, {})
    ] }),
    /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "vig", "aria-hidden": "true" }),
    /* @__PURE__ */ jsxRuntimeExports.jsx(Grain, {})
  ] });
}
function Grain() {
  const [bg, setBg] = reactExports.useState("");
  reactExports.useEffect(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 160;
    const x = c.getContext("2d"), d = x.createImageData(160, 160);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = Math.random() * 255;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    setBg(c.toDataURL());
  }, []);
  return /* @__PURE__ */ jsxRuntimeExports.jsx("div", { className: "grain", "aria-hidden": "true", style: { backgroundImage: bg ? `url(${bg})` : void 0 } });
}
createRoot(document.getElementById("root")).render(/* @__PURE__ */ jsxRuntimeExports.jsx(App, {}));
