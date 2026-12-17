// The Human Archive: scene, interaction and navigation.
// Content lives in archive.js; you should rarely need to edit this file.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js';
import { gsap } from 'gsap';
import Lenis from 'lenis';

{
const A = window.ARCHIVE;
const $ = s => document.querySelector(s);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
const SYS = A.SYSTEMS;
const REG = Object.fromEntries(A.REGIONS.map(r => [r.id, r]));
const NODE = Object.fromEntries(A.NODES.map(n => [n.id, n]));
const LINKS = {};
for (const n of A.NODES) for (const l of n.links || []) {
  if (!NODE[l]) continue;
  (LINKS[n.id] ||= new Set()).add(l); (LINKS[l] ||= new Set()).add(n.id);
}
const col = sys => new THREE.Color((SYS[sys] || {}).color || '#7fe7ff');
$('#owner').textContent = A.owner ? 'An anatomy of ' + A.owner : '';
$('#status').textContent = 'Building the body';

// ---------- renderer ----------
const canvas = $('#gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color('#04070c');
scene.fog = new THREE.FogExp2('#04070c', 0.09);
const camera = new THREE.PerspectiveCamera(35, 1, 0.01, 60);
camera.position.set(0, 3.4, 8);
const controls = new OrbitControls(camera, canvas);
controls.target.set(0, 0.95, 0);
controls.enableDamping = true; controls.dampingFactor = 0.07;
controls.minDistance = 0.3; controls.maxDistance = 6; controls.enablePan = false;
controls.rotateSpeed = 0.6; controls.zoomSpeed = 0.8;
controls.autoRotate = !reduced; controls.autoRotateSpeed = 0.35;
controls.enabled = false;

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.7, 0.5, 0.12);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const U = { time: { value: 0 }, scale: { value: 800 } };

// ---------- materials ----------
// every visual layer registers here so systems can be dimmed and brightened
const layers = [];
function reg(mat, sys, base) { layers.push({ mat, sys, base, cur: 0 }); return mat; }
function setOpacity(l, o) { if (l.mat.uniforms) l.mat.uniforms.uOpacity.value = o; else l.mat.opacity = o; }

function pointsMat(color, sys, base = 1) {
  return reg(new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uTime: U.time, uScale: U.scale, uOpacity: { value: 0 } },
    vertexShader: `attribute float aSize; attribute float aPhase; varying float vT; uniform float uTime; uniform float uScale;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv;
      vT = 0.55+0.45*sin(uTime*1.7+aPhase); gl_PointSize = max(1.0, aSize*uScale/-mv.z); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vT;
      void main(){ float d = length(gl_PointCoord-.5); float a = smoothstep(.5,0.,d); gl_FragColor = vec4(uColor*vT, a*a*uOpacity); }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
  }), sys, base);
}
function lineMat(color, sys, base) {
  return reg(new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }), sys, base);
}
function fresnelMat(color, sys, base, power = 2.2, scan = 1) {
  return reg(new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uTime: U.time, uOpacity: { value: 0 }, uPow: { value: power }, uScan: { value: scan } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz);
      vY = (modelMatrix*vec4(position,1.)).y; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOpacity; uniform float uTime; uniform float uPow; uniform float uScan;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main(){ float f = pow(1.-abs(dot(normalize(vN),normalize(vV))), uPow);
        float s = mod(uTime*.22, 2.6) - .4; float scan = smoothstep(.035, 0., abs(vY - s)) * .7 * uScan;
        float rings = smoothstep(.93, 1., fract(vY*70.)) * .12 * uScan;
        vec3 c = uColor*(f*1.15 + .035 + scan*(.3+f) + rings*f);
        gl_FragColor = vec4(c, uOpacity); }`,
    transparent: true, depthWrite: false, depthFunc: THREE.LessEqualDepth, blending: THREE.AdditiveBlending
  }), sys, base);
}
function pts(arr, sizes, mat, parent) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const n = arr.length / 3;
  g.setAttribute('aSize', new THREE.Float32BufferAttribute(sizes ?? Array.from({ length: n }, () => rand(.003, .007)), 1));
  g.setAttribute('aPhase', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => rand(0, 6.28)), 1));
  const p = new THREE.Points(g, mat); p.renderOrder = 1; parent.add(p); return p;
}
function lines(curves, mat, parent, n = 64) {
  const arr = [];
  for (const c of curves) { const ps = c.getPoints(n); for (let i = 0; i < ps.length - 1; i++) arr.push(...ps[i].toArray(), ...ps[i + 1].toArray()); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  const l = new THREE.LineSegments(g, mat); l.renderOrder = 1; parent.add(l); return l;
}
const curve = ps => new THREE.CatmullRomCurve3(ps.map(p => Array.isArray(p) ? V(...p) : p));

// ---------- the body ----------
const body = new THREE.Group(); scene.add(body);
const groups = {}; for (const k of Object.keys(SYS)) { groups[k] = new THREE.Group(); body.add(groups[k]); }

// skeleton of key points (feet at y=0)
const J = {};
for (const s of [1, -1]) {
  const k = s > 0 ? 'R' : 'L';
  J['sh' + k] = V(.19 * s, 1.4, 0); J['el' + k] = V(.255 * s, 1.12, -.012); J['wr' + k] = V(.3 * s, .86, .02);
  J['hip' + k] = V(.09 * s, .9, 0); J['kn' + k] = V(.1 * s, .5, .012); J['an' + k] = V(.1 * s, .09, -.01);
}

// skin: one merged surface drawn twice (depth first, then glow) so overlaps don't double up
const parts = [];
function put(g, pos, quat, scl) { g = g.toNonIndexed(); g.deleteAttribute('uv'); g.applyMatrix4(new THREE.Matrix4().compose(pos || V(0, 0, 0), quat || new THREE.Quaternion(), scl || V(1, 1, 1))); parts.push(g); }
function seg(a, b, ra, rb) {
  const d = b.clone().sub(a), len = d.length();
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize());
  put(new THREE.CylinderGeometry(rb, ra, len, 28, 6, true), a.clone().add(b).multiplyScalar(.5), q);
  put(new THREE.SphereGeometry(ra, 24, 16), a); put(new THREE.SphereGeometry(rb, 24, 16), b);
}
const torso = [[.001, .84], [.085, .855], [.145, .91], [.163, .98], [.15, 1.05], [.132, 1.12], [.14, 1.2], [.158, 1.28], [.168, 1.35], [.172, 1.4], [.145, 1.45], [.075, 1.485], [.05, 1.5]].map(p => new THREE.Vector2(...p));
put(new THREE.LatheGeometry(torso, 56), null, null, V(1, 1, .64));
seg(V(0, 1.46, -.005), V(0, 1.565, 0), .05, .046);
put(new THREE.SphereGeometry(1, 48, 32), V(0, 1.648, .004), null, V(.09, .116, .104));
put(new THREE.SphereGeometry(1, 32, 24), V(0, 1.585, .028), null, V(.068, .055, .075));
for (const s of [1, -1]) {
  const k = s > 0 ? 'R' : 'L';
  put(new THREE.SphereGeometry(.062, 24, 16), V(.172 * s, 1.405, 0));
  seg(J['sh' + k], J['el' + k], .047, .037);
  seg(J['el' + k], J['wr' + k], .036, .026);
  put(new THREE.SphereGeometry(1, 24, 16), V(.31 * s, .8, .024), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, .12 * s)), V(.018, .05, .042));
  for (let f = 0; f < 4; f++) { const z = -.012 + f * .016; seg(V(.315 * s, .765, z + .006), V(.322 * s, .705 + Math.abs(f - 1.5) * .008, z + .01), .0085, .0062); }
  seg(V(.305 * s, .8, .055), V(.315 * s, .755, .07), .009, .007);
  seg(J['hip' + k], J['kn' + k], .078, .05);
  seg(J['kn' + k], J['an' + k], .049, .03);
  put(new THREE.SphereGeometry(1, 24, 16), V(.1 * s, .035, .045), null, V(.036, .03, .1));
}
const skinGeo = mergeGeometries(parts);
const skinDepth = new THREE.Mesh(skinGeo, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, depthWrite: true }));
skinDepth.renderOrder = 2; body.add(skinDepth);
const skin = new THREE.Mesh(skinGeo, fresnelMat('#6fdcff', 'skin', .62));
skin.renderOrder = 3; body.add(skin);

// shimmer on the skin
{
  const s = new MeshSurfaceSampler(new THREE.Mesh(skinGeo)).build(); const p = V(0, 0, 0); const arr = [];
  for (let i = 0; i < 9000; i++) { s.sample(p); arr.push(p.x, p.y, p.z); }
  pts(arr, arr.map(() => rand(.0015, .0035)).slice(0, 9000), pointsMat('#8fe9ff', 'skin', .35), body);
}

// --- nervous system: brain, spinal cord, nerves
const nerveCurves = [];
{
  const g = groups.nervous; const arr = [], P = [];
  for (let i = 0; i < 5200; i++) {
    const u = rand(0, Math.PI * 2), v = Math.acos(rand(-1, .75)); const sh = Math.cbrt(rand(.55, 1));
    let x = Math.sin(v) * Math.cos(u), y = Math.cos(v), z = Math.sin(v) * Math.sin(u);
    const fold = 1 + .07 * Math.sin(u * 9 + v * 4) * Math.sin(v * 11) + (Math.abs(x) < .06 ? -.12 : 0);
    const p = V(x * .074 * sh * fold, y * .07 * sh * fold, z * .088 * sh * fold).add(V(0, 1.68, -.002));
    P.push(p); arr.push(p.x, p.y, p.z);
  }
  for (let i = 0; i < 900; i++) { const p = V(rand(-.04, .04), rand(-.018, .018), rand(-.022, .022)); if (p.lengthSq() > .0012) continue; p.add(V(0, 1.615, -.06)); P.push(p); arr.push(p.x, p.y, p.z); }
  pts(arr, arr.map(() => rand(.0012, .0032)).slice(0, arr.length / 3), pointsMat('#9af0ff', 'nervous', .7), g);
  const seg2 = [];
  for (let i = 0; i < 1400; i++) { const a = P[(Math.random() * P.length) | 0], b = P[(Math.random() * P.length) | 0]; if (a.distanceTo(b) < .03) seg2.push(curve([a, b])); }
  lines(seg2, lineMat('#7fe7ff', 'nervous', .22), g, 1);
  nerveCurves.push(curve([[0, 1.62, -.03], [0, 1.52, -.045], [0, 1.4, -.07], [0, 1.25, -.078], [0, 1.08, -.07], [0, .95, -.05]]));
  for (const s of [1, -1]) {
    const k = s > 0 ? 'R' : 'L';
    const w = J['wr' + k];
    for (let f = 0; f < 3; f++) nerveCurves.push(curve([[0, 1.43, -.06], [.1 * s, 1.42, -.03], J['sh' + k].clone().add(V(0, -.02, 0)), J['el' + k].clone().add(V(0, 0, .01 * f)), w.clone().add(V(0, 0, .01 * f - .01)), [.318 * s, .76, -.01 + f * .02], [.322 * s, .71, -.005 + f * .02]]));
    for (let f = 0; f < 2; f++) nerveCurves.push(curve([[0, .97, -.06], [.07 * s, .9, -.03], J['hip' + k].clone().add(V(.01 * s, -.08, .02 * f)), J['kn' + k].clone().add(V(0, 0, -.025 + .02 * f)), J['an' + k], [.1 * s, .03, .1 + .02 * f]]));
    for (let r = 0; r < 9; r++) { const y = 1.36 - r * .03; nerveCurves.push(curve([[0, y, -.075], [.08 * s, y - .005, -.06], [.135 * s, y - .02, 0], [.07 * s, y - .03, .07]])); }
  }
  // fine branches
  const br = [];
  for (const c of nerveCurves) for (let i = 0; i < 6; i++) {
    let p = c.getPoint(Math.random()); const ps = [p.clone()]; const d = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(.012);
    for (let j = 0; j < 4; j++) { p = p.clone().add(d.clone().add(V(rand(-.006, .006), rand(-.006, .006), rand(-.006, .006)))); ps.push(p); }
    br.push(curve(ps));
  }
  lines(nerveCurves, lineMat('#a6f3ff', 'nervous', .5), g, 120);
  lines(br, lineMat('#7fe7ff', 'nervous', .22), g, 8);
}

// --- circulatory: heart, arteries
const HEART = V(.035, 1.29, .05);
const vessels = [];
let heart;
{
  const g = groups.circulatory; const arr = [];
  for (let i = 0; i < 1600; i++) {
    const t = rand(0, Math.PI * 2), s = Math.pow(Math.random(), .35);
    const x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
    arr.push(x * s * .0024, y * s * .0024, rand(-1, 1) * .022 * Math.sqrt(1 - s * s * .8));
  }
  heart = pts(arr, null, pointsMat('#ff6c85', 'circulatory', 1), g);
  heart.position.copy(HEART); heart.rotation.z = -.45;
  const glow = new THREE.Sprite(reg(new THREE.SpriteMaterial({ map: glowTex(), color: '#ff4466', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 'circulatory', .55));
  glow.scale.setScalar(.16); glow.position.copy(HEART); glow.renderOrder = 1; g.add(glow); heart.userData.glow = glow;
  const h = HEART.clone();
  vessels.push(curve([h, [.02, 1.38, .02], [0, 1.47, .025], [.02, 1.56, .02], [.03, 1.64, -.02]]), curve([h, [-.01, 1.38, .02], [-.02, 1.47, .025], [-.02, 1.56, .02], [-.03, 1.64, -.02]]));
  for (const s of [1, -1]) {
    const k = s > 0 ? 'R' : 'L';
    vessels.push(curve([h, [.06 * s, 1.37, .02], J['sh' + k].clone().add(V(0, -.03, .015)), J['el' + k].clone().add(V(-.01 * s, 0, .02)), J['wr' + k].clone().add(V(0, 0, .02)), [.312 * s, .78, .04], [.32 * s, .72, .03]]));
    vessels.push(curve([h, [.0, 1.12, .0], [.03 * s, .95, .01], J['hip' + k].clone().add(V(-.02 * s, -.05, .035)), J['kn' + k].clone().add(V(-.01 * s, 0, .025)), J['an' + k].clone().add(V(0, 0, .02)), [.1 * s, .03, .12]]));
  }
  lines(vessels, lineMat('#ff5f7a', 'circulatory', .7), g, 120);
  const cap = [];
  for (const c of vessels) for (let i = 0; i < 10; i++) { let p = c.getPoint(rand(.1, 1)); const ps = [p]; for (let j = 0; j < 3; j++) { p = p.clone().add(V(rand(-.015, .015), rand(-.015, .015), rand(-.012, .012))); ps.push(p); } cap.push(curve(ps)); }
  lines(cap, lineMat('#ff5f7a', 'circulatory', .3), g, 6);
}

// --- respiratory: lungs and airway
const lungs = [];
{
  const g = groups.respiratory;
  for (const s of [1, -1]) {
    const arr = [];
    for (let i = 0; i < 2600; i++) {
      const p = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)); if (p.lengthSq() > 1) { i--; continue; }
      const y = p.y; const w = 1 - Math.max(0, y) * .45;
      arr.push(p.x * .06 * w, p.y * .1, p.z * .06 * w);
    }
    const l = pts(arr, arr.map(() => rand(.002, .005)).slice(0, arr.length / 3), pointsMat('#9bf0c8', 'respiratory', .75), g);
    l.position.set(.078 * s, 1.285, .005); lungs.push(l);
  }
  const air = [curve([[0, 1.53, .03], [0, 1.45, .025], [0, 1.37, .015]])];
  const tree = (p, d, depth) => { if (!depth) return; for (const k of [-1, 1]) { const dd = d.clone().applyAxisAngle(V(0, 0, 1), k * rand(.3, .6)).applyAxisAngle(V(0, 1, 0), rand(-.6, .6)).multiplyScalar(.75); const q = p.clone().add(dd); air.push(curve([p, q])); tree(q, dd, depth - 1); } };
  for (const s of [1, -1]) { const st = V(.03 * s, 1.36, .015); air.push(curve([[0, 1.37, .015], st])); tree(st, V(.025 * s, -.035, 0), 5); }
  lines(air, lineMat('#c8ffe6', 'respiratory', .55), g, 4);
}

// --- digestive: stomach and intestine
{
  const g = groups.digestive; const ps = [];
  for (let r = 0; r < 6; r++) { const y = 1.11 - r * .028; const dir = r % 2 ? -1 : 1; for (let i = 0; i <= 6; i++) ps.push(V(dir * (-.085 + i * .028), y + Math.sin(i * 1.3 + r) * .008, .045 + Math.cos(i + r) * .015)); }
  const c = new THREE.CatmullRomCurve3(ps);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(c, 300, .009, 8, false), fresnelMat('#ffa36b', 'digestive', .9, 1.6, 0));
  tube.renderOrder = 1; g.add(tube);
  const arr = []; for (let i = 0; i < 900; i++) { const p = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)); if (p.lengthSq() > 1) continue; arr.push(-.045 + p.x * .045, 1.18 + p.y * .03, .04 + p.z * .03); }
  pts(arr, null, pointsMat('#ffb27f', 'digestive', .8), g);
}

// --- skeleton
{
  const g = groups.skeletal; const bones = [];
  for (const s of [1, -1]) {
    const k = s > 0 ? 'R' : 'L';
    for (const o of [-.006, .006]) bones.push(curve([J['el' + k].clone().add(V(o, 0, 0)), J['wr' + k].clone().add(V(o, 0, o))]), curve([J['kn' + k].clone().add(V(o, 0, 0)), J['an' + k].clone().add(V(o * .6, 0, 0))]));
    bones.push(curve([J['sh' + k], J['el' + k]]), curve([J['hip' + k].clone().add(V(.01 * s, .01, 0)), J['kn' + k]]), curve([[.02 * s, 1.44, .045], [.1 * s, 1.445, .03], [.175 * s, 1.42, .005]]));
    for (let r = 0; r < 11; r++) {
      const y0 = 1.39 - r * .026, a = .118 + .025 * Math.sin((r + 2) / 13 * Math.PI), b = .078; const ps = [];
      for (let i = 0; i <= 20; i++) { const th = (.06 + i / 20 * (r < 7 ? .82 : .6)) * Math.PI; ps.push(V(a * Math.sin(th) * s, y0 - .035 * th / Math.PI + .01, -b * Math.cos(th) - .01)); }
      bones.push(curve(ps));
    }
    const pel = []; for (let i = 0; i <= 20; i++) { const th = i / 20 * Math.PI; pel.push(V(s * (.03 + .1 * Math.sin(th)), .98 - .06 * Math.sin(th * .5) - .05 * (i / 20), -.04 * Math.cos(th))); } bones.push(curve(pel));
    for (let f = 0; f < 4; f++) bones.push(curve([[.31 * s, .82, -.008 + f * .014], [.316 * s, .77, -.008 + f * .016], [.322 * s, .71, -.004 + f * .016]]));
  }
  bones.push(curve([[0, 1.43, .06], [0, 1.33, .078], [0, 1.22, .075]]));
  lines(bones, lineMat('#e9e4ff', 'skeletal', .38), g, 24);
  const vert = []; for (let i = 0; i < 26; i++) { const p = nerveCurves[0].getPoint(.05 + i / 27); vert.push(p.x, p.y, p.z - .012); }
  pts(vert, vert.map(() => .014).slice(0, 26), pointsMat('#f3f0ff', 'skeletal', .85), g);
  const skull = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1, 2)), lineMat('#e9e4ff', 'skeletal', .16));
  skull.scale.set(.083, .104, .095); skull.position.set(0, 1.652, .004); skull.renderOrder = 1; g.add(skull);
}

// --- muscle fibres along the limbs (hands and making)
{
  const g = groups.muscular; const fib = [];
  const along = (a, b, r, n) => { const d = b.clone().sub(a).normalize(); const t1 = V(0, 0, 1).cross(d).normalize(); const t2 = d.clone().cross(t1); for (let i = 0; i < n; i++) { const th = i / n * Math.PI * 2 + rand(-.1, .1); const off = t1.clone().multiplyScalar(Math.cos(th) * r).add(t2.clone().multiplyScalar(Math.sin(th) * r)); fib.push(curve([a.clone().add(off.clone().multiplyScalar(.6)), a.clone().lerp(b, .5).add(off.clone().multiplyScalar(1.12)), b.clone().add(off.clone().multiplyScalar(.6))])); } };
  for (const k of ['R', 'L']) { along(J['sh' + k], J['el' + k], .036, 14); along(J['el' + k], J['wr' + k], .027, 14); along(J['hip' + k], J['kn' + k], .058, 18); along(J['kn' + k], J['an' + k], .034, 14); }
  lines(fib, lineMat('#ffd9a8', 'muscular', .22), g, 16);
}

// --- marrow: stem cells in the femurs
{
  const g = groups.marrow; const arr = [];
  for (const k of ['R', 'L']) for (let i = 0; i < 500; i++) { const p = J['hip' + k].clone().lerp(J['kn' + k], rand(.08, .92)); arr.push(p.x + rand(-.008, .008), p.y, p.z + rand(-.008, .008)); }
  pts(arr, arr.map(() => rand(.003, .008)).slice(0, 1000), pointsMat('#ff8fd0', 'marrow', .9), g);
}

// --- immune: lymph nodes
{
  const g = groups.immune; const arr = [], cs = [];
  const sites = [[.165, 1.36, 0], [-.165, 1.36, 0], [.04, 1.53, .02], [-.04, 1.53, .02], [.08, .88, .05], [-.08, .88, .05], [0, 1.15, .02]];
  for (const s of sites) for (let i = 0; i < 26; i++) arr.push(s[0] + rand(-.014, .014), s[1] + rand(-.014, .014), s[2] + rand(-.014, .014));
  pts(arr, arr.map(() => rand(.004, .009)).slice(0, arr.length / 3), pointsMat('#b6ff7a', 'immune', .9), g);
  for (let i = 0; i < sites.length; i++) cs.push(curve([sites[i], [0, 1.2, .02], sites[(i + 3) % sites.length]]));
  lines(cs, lineMat('#b6ff7a', 'immune', .14), g, 40);
}

// --- senses: eyes and voice
{
  const g = groups.sensory;
  for (const s of [1, -1]) { const e = new THREE.Sprite(reg(new THREE.SpriteMaterial({ map: glowTex(), color: '#d8ccff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 'sensory', 1)); e.scale.setScalar(.035); e.position.set(.035 * s, 1.638, .088); e.renderOrder = 4; g.add(e); }
  const lar = new THREE.Mesh(new THREE.TorusGeometry(.018, .003, 8, 32), fresnelMat('#c9b8ff', 'sensory', .9, 1.2, 0));
  lar.position.set(0, 1.5, .035); lar.rotation.x = Math.PI / 2; lar.renderOrder = 1; g.add(lar);
  lines([curve([[0, 1.5, .03], [.035, 1.6, .06], [.035, 1.638, .085]]), curve([[0, 1.5, .03], [-.035, 1.6, .06], [-.035, 1.638, .085]])], lineMat('#c9b8ff', 'sensory', .4), g, 20);
}

// --- genome: a double helix beside the body, like a specimen label
const helix = new THREE.Group(); helix.position.set(.62, 0, 0); groups.genome.add(helix);
{
  const a = [], b = [], rungs = [];
  for (let i = 0; i < 520; i++) { const y = .3 + i / 520 * 1.35, t = y * 15; a.push(Math.cos(t) * .07, y, Math.sin(t) * .07); b.push(Math.cos(t + Math.PI) * .07, y, Math.sin(t + Math.PI) * .07); }
  pts(a, a.map(() => .007).slice(0, 520), pointsMat('#ffc26b', 'genome', 1), helix);
  pts(b, b.map(() => .007).slice(0, 520), pointsMat('#ffd9a0', 'genome', 1), helix);
  for (let i = 0; i < 520; i += 10) rungs.push(curve([V(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]), V(b[i * 3], b[i * 3 + 1], b[i * 3 + 2])]));
  lines(rungs, lineMat('#ffe1b0', 'genome', .5), helix, 1);
  const ring = []; for (let i = 0; i <= 64; i++) { const t = i / 64 * Math.PI * 2; ring.push(V(Math.cos(t) * .16, 0, Math.sin(t) * .16)); }
  lines([curve(ring)], lineMat('#ffc26b', 'genome', .35), helix, 64).position.y = .26;
}

// --- plinth and dust
{
  const ring = [];
  for (const r of [.35, .55, .8, 1.15, 1.6]) { const ps = []; for (let i = 0; i <= 96; i++) { const t = i / 96 * Math.PI * 2; ps.push(V(Math.cos(t) * r, 0, Math.sin(t) * r)); } ring.push(curve(ps)); }
  for (let i = 0; i < 24; i++) { const t = i / 24 * Math.PI * 2; ring.push(curve([V(Math.cos(t) * .35, 0, Math.sin(t) * .35), V(Math.cos(t) * 1.6, 0, Math.sin(t) * 1.6)])); }
  lines(ring, lineMat('#3b9fc0', 'base', .18), scene, 96);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.6, 64), reg(new THREE.MeshBasicMaterial({ map: glowTex('#2fc6ff'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }), 'base', .5));
  disc.rotation.x = -Math.PI / 2; disc.position.y = .001; scene.add(disc);
}
const dust = (() => { const arr = []; for (let i = 0; i < 1600; i++) { const p = V(rand(-1, 1), rand(-1, 1), rand(-1, 1)).normalize().multiplyScalar(rand(.6, 5)); arr.push(p.x, p.y + 1, p.z); } return pts(arr, arr.map(() => rand(.004, .012)).slice(0, 1600), pointsMat('#7fb8cc', 'base', .45), scene); })();

function glowTex(c = '#ffffff') {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, c); gr.addColorStop(.25, c + '88'); gr.addColorStop(1, c + '00');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function ringTex() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128; const x = cv.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(.12, '#fff'); gr.addColorStop(.2, 'rgba(255,255,255,.15)'); gr.addColorStop(.62, 'rgba(255,255,255,.0)'); gr.addColorStop(.7, 'rgba(255,255,255,.85)'); gr.addColorStop(.78, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(cv);
}

// ---------- hotspots ----------
const RT = ringTex();
const hot = A.REGIONS.map(r => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: RT, color: col(r.system), transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.position.set(...r.at); s.renderOrder = 10; s.scale.setScalar(.045); scene.add(s);
  const hit = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 8), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, depthTest: false }));
  hit.position.copy(s.position); hit.userData.region = r.id; scene.add(hit);
  return { r, s, hit, phase: Math.random() * 6 };
});
const hits = hot.map(h => h.hit);

// ---------- arcs: the visitor's pathway through the body ----------
const arcs = [];
function arc(a, b, color, faint) {
  const pa = V(...a), pb = V(...b); const mid = pa.clone().add(pb).multiplyScalar(.5);
  const out = V(mid.x, 0, mid.z); if (out.lengthSq() < .001) out.set(0, 0, 1); out.normalize();
  const c = new THREE.QuadraticBezierCurve3(pa, mid.clone().add(out.multiplyScalar(.28 + pa.distanceTo(pb) * .25)).add(V(0, .08, .12)), pb);
  const m = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uTime: U.time, uBorn: { value: U.time.value }, uOpacity: { value: faint ? .35 : 1 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `uniform vec3 uColor; uniform float uTime; uniform float uBorn; uniform float uOpacity; varying vec2 vUv;
      void main(){ float grow = clamp((uTime-uBorn)*.9, 0., 1.); if (vUv.x > grow) discard;
        float f = fract(vUv.x*4. - uTime*.7); float a = .25 + .75*smoothstep(.0,.15,f)*smoothstep(.5,.15,f);
        gl_FragColor = vec4(uColor*a*.9, uOpacity); }`,
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending
  });
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(c, 80, faint ? .0012 : .002, 6), m); mesh.renderOrder = 9; scene.add(mesh);
  const o = { mesh, faint }; arcs.push(o); return o;
}
function clearFaint() { for (let i = arcs.length - 1; i >= 0; i--) if (arcs[i].faint) { scene.remove(arcs[i].mesh); arcs[i].mesh.geometry.dispose(); arcs.splice(i, 1); } }

// ---------- signals travelling along nerves and vessels ----------
const sig = [];
const sigPts = (() => {
  for (let i = 0; i < 90; i++) sig.push({ c: nerveCurves[(Math.random() * nerveCurves.length) | 0], t: Math.random(), v: rand(.12, .3) });
  for (let i = 0; i < 50; i++) sig.push({ c: vessels[(Math.random() * vessels.length) | 0], t: Math.random(), v: rand(.15, .25), blood: true });
  const nP = pts(new Array(90 * 3).fill(0), new Array(90).fill(.009), pointsMat('#e6fdff', 'nervous', 1), groups.nervous);
  const bP = pts(new Array(50 * 3).fill(0), new Array(50).fill(.009), pointsMat('#ff9aaa', 'circulatory', 1), groups.circulatory);
  return { nP, bP };
})();

// ---------- camera moves ----------
const HOME = { pos: V(0, 1.15, 3.3), tgt: V(0, .95, 0) };
// GSAP drives every flight: the camera body and the point it looks at move on
// slightly different curves, so the shot swings in rather than sliding.
let fly = null;
function flyTo(pos, tgt, dur = 1.7) {
  if (fly) fly.kill();
  controls.enabled = false;
  const d = reduced ? .3 : dur;
  fly = gsap.timeline({ onComplete: () => { fly = null; controls.enabled = introDone; } })
    .to(camera.position, { x: pos.x, y: pos.y, z: pos.z, duration: d, ease: 'power3.inOut' }, 0)
    .to(controls.target, { x: tgt.x, y: tgt.y, z: tgt.z, duration: d * .9, ease: 'power2.inOut' }, 0);
}
function stopFly() { if (fly) { fly.kill(); fly = null; controls.enabled = true; } }
function regionView(r) {
  const t = V(...r.at); const d = V(...(r.view || [0, 0, 1])).normalize().multiplyScalar(r.dist || .7);
  return { pos: t.clone().add(d), tgt: t };
}

// ---------- focus: dim other systems ----------
let focusSys = null, focusRegion = null, introDone = false;
function targetOpacity(l) {
  if (!introDone) return 0;
  if (!focusSys) return l.base;
  if (l.sys === focusSys) return l.base;
  if (l.sys === 'skin') return l.base * .55;
  if (l.sys === 'base') return l.base * .6;
  return l.base * .12;
}

// ---------- UI ----------
const panel = $('#panel'), pbody = $('#pbody'), tip = $('#tip');
const sysDot = s => `<i style="color:${esc((SYS[s] || {}).color)};background:${esc((SYS[s] || {}).color)}"></i>`;
const kindLine = n => [n.kind, n.year].filter(Boolean).map(esc).join(' · ');

$('#systems').innerHTML = '<button data-s="" class="on"><i style="background:#fff;color:#fff"></i>All systems</button>' +
  Object.entries(SYS).map(([k, s]) => `<button data-s="${esc(k)}" title="${esc(s.about)}">${sysDot(k)}${esc(s.name)}</button>`).join('');
$('#systems').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; touch();
  focusSys = b.dataset.s || null;
  for (const x of $('#systems').children) x.classList.toggle('on', x === b);
  const rs = A.REGIONS.filter(r => r.system === focusSys);
  if (rs.length === 1) nav(rs[0].id);
});

function nodeItem(n) {
  const r = REG[n.region] || {};
  return `<li><button data-node="${esc(n.id)}" style="color:${esc((SYS[r.system] || {}).color)}"><b>${esc(n.title)}</b><small>${kindLine(n) || esc(r.name)}</small></button></li>`;
}
function renderRegion(r) {
  const ns = A.NODES.filter(n => n.region === r.id);
  const out = new Set(); for (const n of ns) for (const l of LINKS[n.id] || []) if (NODE[l].region !== r.id) out.add(NODE[l].region);
  pbody.innerHTML = `<div class="sys">${sysDot(r.system)}${esc(SYS[r.system]?.name)}</div><h2>${esc(r.name)}</h2><p class="lede">${esc(r.line)}</p>
    <ul class="nodes">${ns.map(nodeItem).join('') || '<li class="kind">Nothing here yet.</li>'}</ul>
    ${out.size ? `<h3>Pathways out of here</h3><ul class="nodes">${[...out].map(id => `<li><button data-region="${esc(id)}" style="color:${esc(SYS[REG[id].system]?.color)}"><b>${esc(REG[id].name)}</b><small>${esc(REG[id].line)}</small></button></li>`).join('')}</ul>` : ''}
    ${A.sample ? '<p class="sample">Sample content. Edit archive.js to fill the body with your own work.</p>' : ''}`;
}
function renderNode(n) {
  const r = REG[n.region];
  const links = [...(LINKS[n.id] || [])].map(id => NODE[id]);
  const media = n.embed
    ? `<button class="embed" data-embed="${esc(n.embed)}" data-title="${esc(n.title)}"><b>${esc(n.embedLabel || 'Open')}</b><small>Opens full screen. Close it to come back to the body.</small></button>`
    : (n.media || []).length
    ? `<div class="media">${n.media.map(m => `<figure><img src="${esc(m.src)}" alt="${esc(m.caption)}" loading="lazy"><figcaption>${esc(m.caption)}</figcaption></figure>`).join('')}</div>`
    : `<div class="media"><div class="ph">Photo, figure or document</div><div class="ph">Add media in archive.js</div></div>`;
  pbody.innerHTML = `<button class="back" data-region="${esc(r.id)}">Back to ${esc(r.name)}</button>
    <div class="sys">${sysDot(r.system)}${esc(r.name)} · ${kindLine(n)}</div><h2 class="${n.title.length > 22 ? 'long' : ''}">${esc(n.title)}</h2><p class="lede">${esc(n.summary)}</p>
    <div class="body">${(n.body || '').split(/\n\s*\n/).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('')}</div>
    ${media}
    ${n.url ? `<p><a href="${esc(n.url)}" target="_blank" rel="noopener">Open link</a></p>` : ''}
    ${(n.tags || []).length ? `<div class="tags">${n.tags.map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
    ${links.length ? `<h3>Connected threads</h3><ul class="nodes">${links.map(nodeItem).join('')}</ul>` : ''}
    ${A.sample ? '<p class="sample">Sample content. Edit archive.js to fill the body with your own work.</p>' : ''}`;
}
pbody.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.embed) openViewer(b.dataset.embed, b.dataset.title);
  else if (b.dataset.node) nav(b.dataset.node); else if (b.dataset.region) nav(b.dataset.region);
});
$('#close').onclick = () => nav('');
const viewer = $('#viewer');
function openViewer(src, title) { const f = viewer.querySelector('iframe'); f.title = title || 'Document'; f.src = src; viewer.classList.add('open'); $('#viewerClose').focus(); }
function closeViewer() { viewer.classList.remove('open'); viewer.querySelector('iframe').src = 'about:blank'; }
$('#viewerClose').onclick = closeViewer;
$('#resetBtn').onclick = () => { focusSys = null; for (const x of $('#systems').children) x.classList.toggle('on', !x.dataset.s); nav(''); };
addEventListener('keydown', e => { if (e.key === 'Escape') { if (viewer.classList.contains('open')) closeViewer(); else if ($('#index').classList.contains('open')) $('#index').classList.remove('open'); else nav(''); } });

// index
$('#indexGrid').innerHTML = A.REGIONS.map(r => `<div><h4 style="color:${esc(SYS[r.system]?.color)}">${sysDot(r.system)}<button data-region="${esc(r.id)}" style="font-weight:600">${esc(r.name)}</button></h4><ul>${A.NODES.filter(n => n.region === r.id).map(n => `<li><button data-node="${esc(n.id)}">${esc(n.title)}</button></li>`).join('')}</ul></div>`).join('');
$('#indexBtn').onclick = () => { $('#index').classList.add('open'); revealIndex(); };
$('#indexClose').onclick = () => $('#index').classList.remove('open');
$('#indexGrid').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; $('#index').classList.remove('open'); if (!introDone) begin(); nav(b.dataset.node || b.dataset.region); });

// pathway breadcrumb
const trail = [];
function pushTrail(id, label, region) {
  if (trail.length && trail[trail.length - 1].id === id) return;
  const prev = [...trail].reverse().find(t => t.region);
  if (prev && prev.region !== region) arc(REG[prev.region].at, REG[region].at, SYS[REG[region].system].color, false);
  trail.push({ id, label, region }); if (trail.length > 9) trail.shift();
  const solid = arcs.filter(a => !a.faint); while (solid.length > 14) { const o = solid.shift(); scene.remove(o.mesh); arcs.splice(arcs.indexOf(o), 1); }
  $('#path').innerHTML = '<em>Your pathway</em>' + trail.map((t, i) => `${i ? '<s>›</s>' : ''}<button data-id="${esc(t.id)}" style="color:${esc(SYS[REG[t.region].system].color)}">${esc(t.label)}</button>`).join('');
  $('#path').classList.add('on');
}
$('#path').addEventListener('click', e => { const b = e.target.closest('button'); if (b) nav(b.dataset.id); });

// ---------- routing (#region or #node) ----------
function nav(id) { if (decodeURIComponent(location.hash.slice(1)) === id) route(); else location.hash = id; }
function route() {
  const id = decodeURIComponent(location.hash.slice(1));
  if (!introDone) return;
  const n = NODE[id], r = n ? REG[n.region] : REG[id];
  clearFaint();
  if (!r) { focusRegion = null; panel.classList.remove('open'); if (!$('#systems .on')?.dataset.s) focusSys = null; flyTo(HOME.pos.clone(), HOME.tgt.clone(), 1.9); return; }
  const changed = focusRegion !== r.id;
  focusRegion = r.id; focusSys = r.system;
  for (const x of $('#systems').children) x.classList.toggle('on', x.dataset.s === r.system);
  if (n) renderNode(n); else renderRegion(r);
  panel.classList.add('open'); panel.scrollTop = 0; scrollers.panel?.resize(); scrollers.panel?.scrollTo(0, { immediate: true, force: true });
  revealPanel();
  if (changed || !fly) { const v = regionView(r); flyTo(v.pos, v.tgt); }
  // faint arcs to everywhere this place connects
  const tgts = new Set(); for (const x of (n ? [n] : A.NODES.filter(m => m.region === r.id))) for (const l of LINKS[x.id] || []) if (NODE[l].region !== r.id) tgts.add(NODE[l].region);
  for (const t of tgts) arc(r.at, REG[t].at, SYS[REG[t].system].color, true);
  pushTrail(n ? n.id : r.id, n ? n.title : r.name, r.id);
  touch();
}
addEventListener('hashchange', route);

// ---------- pointer ----------
const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let hovered = null, down = null, lastTouch = 0;
function touch() { lastTouch = performance.now(); controls.autoRotate = false; $('#hint').style.opacity = 0; }
canvas.addEventListener('pointermove', e => { mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); mouse.inside = true; mouse.cx = e.clientX; mouse.cy = e.clientY; });
canvas.addEventListener('pointerleave', () => { mouse.inside = false; });
canvas.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY]; touch(); stopFly(); });
canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
  mouse.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  const h = pick(); if (h) nav(h);
});
canvas.addEventListener('wheel', touch, { passive: true });
function pick() { ray.setFromCamera(mouse, camera); const i = ray.intersectObjects(hits, false)[0]; return i ? i.object.userData.region : null; }

// ---------- resize, view offset so the body isn't hidden by the panel ----------
let shift = 0;
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  U.scale.value = h * renderer.getPixelRatio() / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)));
}
addEventListener('resize', resize); resize();

// ---------- loop ----------
const clock = new THREE.Clock();
const tmp = V(0, 0, 0);
function frame() {
  const dt = Math.min(clock.getDelta(), .05); const t = U.time.value += dt;
  // camera
  if (!controls.autoRotate && introDone && !focusRegion && performance.now() - lastTouch > 20000 && !reduced) controls.autoRotate = true;
  controls.update();
  // panel offset
  const open = panel.classList.contains('open'), mobile = innerWidth <= 760;
  const want = open ? (mobile ? innerHeight * .3 : Math.min(440, innerWidth) * .5) : 0;
  shift += (want - shift) * Math.min(1, dt * 4);
  if (Math.abs(shift) > .5) camera.setViewOffset(innerWidth, innerHeight, mobile ? 0 : shift, mobile ? shift : 0, innerWidth, innerHeight); else camera.clearViewOffset();
  // layers fade
  for (const l of layers) { const o = targetOpacity(l); l.cur += (o - l.cur) * Math.min(1, dt * 3); setOpacity(l, l.cur); }
  // life
  const ph = t % 1.05 / 1.05, beat = 1 + .16 * Math.exp(-(((ph - .05) * 14) ** 2)) + .08 * Math.exp(-(((ph - .28) * 16) ** 2));
  heart.scale.setScalar(beat); heart.userData.glow.scale.setScalar(.12 * beat * beat);
  for (const l of lungs) l.scale.set(1 + .05 * Math.sin(t * 1.1), 1 + .03 * Math.sin(t * 1.1), 1 + .05 * Math.sin(t * 1.1));
  helix.rotation.y = t * .25; dust.rotation.y = t * .01;
  // signals
  const nA = sigPts.nP.geometry.attributes.position, bA = sigPts.bP.geometry.attributes.position; let ni = 0, bi = 0;
  for (const s of sig) { s.t += dt * s.v * (s.blood ? .6 + (beat - 1) * 6 : 1); if (s.t > 1) { s.t = 0; } s.c.getPoint(s.t, tmp); if (s.blood) bA.setXYZ(bi++, tmp.x, tmp.y, tmp.z); else nA.setXYZ(ni++, tmp.x, tmp.y, tmp.z); }
  nA.needsUpdate = bA.needsUpdate = true;
  // hotspots
  let hov = null;
  if (introDone && mouse.inside && !fly) hov = pick();
  if (hov !== hovered) {
    hovered = hov; canvas.style.cursor = hov ? 'pointer' : '';
    if (hov) { const r = REG[hov]; tip.querySelector('b').textContent = r.name; tip.querySelector('span').textContent = SYS[r.system]?.about || ''; tip.style.color = SYS[r.system]?.color; }
    tip.classList.toggle('on', !!hov);
  }
  if (hov) { tip.style.left = mouse.cx + 'px'; tip.style.top = mouse.cy + 'px'; }
  for (const h of hot) {
    const on = h.r.id === hovered || h.r.id === focusRegion; const dimmed = focusSys && h.r.system !== focusSys;
    const o = !introDone ? 0 : on ? 1 : dimmed ? .3 : .75;
    h.s.material.opacity += (o - h.s.material.opacity) * Math.min(1, dt * 5);
    const camD = camera.position.distanceTo(h.s.position);
    h.s.scale.setScalar(Math.min(.07, camD * .02) * (on ? 1.5 : 1) * (1 + .12 * Math.sin(t * 2.4 + h.phase)));
  }
  for (const a of arcs) if (a.faint) a.mesh.material.uniforms.uOpacity.value = .3;
  composer.render();
}

// ---------- motion: GSAP reveals, Lenis scrolling inside the panel and index ----------
const scrollers = {};
if (!reduced) {
  // content is what Lenis measures, so the panel uses its inner body, which changes height
  for (const [k, el, inner] of [['panel', panel, pbody], ['index', $('#index'), $('#indexGrid')]]) {
    scrollers[k] = new Lenis({ wrapper: el, content: inner, lerp: .1, autoRaf: false });
  }
  gsap.ticker.add(t => { for (const l of Object.values(scrollers)) l.raf(t * 1000); });
  // the title card assembles itself while the body grows behind it
  gsap.from('#intro h1, #intro p, #begin', { y: 26, opacity: 0, duration: 1.2, stagger: .14, ease: 'expo.out', delay: .15, clearProps: 'transform,opacity' });
}
function revealPanel() {
  if (reduced) return;
  gsap.killTweensOf(pbody.children);
  gsap.from(pbody.children, { y: 18, opacity: 0, duration: .7, stagger: .045, ease: 'power3.out', delay: .12, clearProps: 'transform,opacity' });
}
function revealIndex() {
  if (reduced) return;
  scrollers.index?.resize(); scrollers.index?.scrollTo(0, { immediate: true, force: true });
  gsap.from('#index h2, #index > p, #indexGrid > div', { y: 22, opacity: 0, duration: .6, stagger: .035, ease: 'power3.out', clearProps: 'transform,opacity' });
}
function revealChrome() {
  if (reduced) return;
  gsap.from('#brand, #topbar .pill, #systems button', { y: -10, opacity: 0, duration: .8, stagger: .03, ease: 'power2.out', delay: .9, clearProps: 'transform,opacity' });
}

// ---------- start ----------
function begin() {
  if (introDone) return;
  introDone = true; $('#intro').classList.add('gone'); revealChrome();
  camera.position.set(0, 3.2, 7.5); controls.target.copy(HOME.tgt);
  const id = decodeURIComponent(location.hash.slice(1));
  if (NODE[id] || REG[id]) { flyTo(HOME.pos.clone(), HOME.tgt.clone(), 1.2); setTimeout(route, reduced ? 0 : 900); }
  else flyTo(HOME.pos.clone(), HOME.tgt.clone(), 3.6);
  setTimeout(() => { controls.enabled = true; }, 400);
}
$('#begin').onclick = begin;
$('#begin').disabled = false; $('#begin').textContent = 'Enter the body'; $('#status').textContent = '';
window.__archive = { scene, camera, nav, begin };
// one clock for everything: GSAP updates its tweens, then the scene renders
gsap.ticker.add(frame);
}
