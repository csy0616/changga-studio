// 렌더러, 후처리, 카메라, 시간·날씨 전환을 맡는 무대
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { AOPass, filmShader } from './grade.js';
import { U, frame } from './glsl.js';
import { env, setSky, makeSky } from './sky.js';
import { makeRain, makeSnow } from './weather.js';

const WHITE = new THREE.Color('#fff5ea'), GROUND = new THREE.Color('#96999c');
import { lean, release } from './lean.js';
import { makeSeat } from './seat.js';
import { makeDip } from './dip.js';
import { makeDagwa } from './dagwa.js';
const MOON = new THREE.Vector3(-.3, .42, -.86).normalize();
const curve = (a) => new THREE.CatmullRomCurve3(a.map((q) => new THREE.Vector3(...q)), false, 'centripetal');
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const WX = { clear: { over: 0, cloud: .24, rain: 0, snow: 0, bow: 0, wind: .35 }, rain: { over: 1, cloud: .9, rain: 1, snow: 0, bow: 0, wind: .75 }, snow: { over: .74, cloud: .8, rain: 0, snow: 1, bow: 0, wind: .3 }, rainbow: { over: .06, cloud: .6, rain: 0, snow: 0, bow: 1, wind: .4 } };

const CANDLE = new THREE.Color('#ffb676');
const EU = new THREE.Euler(), PK = new THREE.Vector3(), PC = new THREE.PerspectiveCamera();
export class Stage {
  constructor(canvas, builders, ctx) {
    this.builders = builders; this.ctx = ctx; this.places = {}; this.t = 0; this.open = 0; this.openTo = 0; this.hourTo = 13; this.wx = 'clear'; this.w = { ...WX.clear };
    this.mouse = new THREE.Vector2(); this.view = { x: 0, y: 0, yaw: 0, pitch: 0, yawTo: 0, pitchTo: 0, zoom: 1, zoomTo: 1, dolly: 1 }; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; this.hooks = [];
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.debug.checkShaderErrors = !!window.__shaderCheck; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; this.fresh = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.transmissionResolutionScale = .6;
    this.cam = new THREE.PerspectiveCamera(47, 1, .06, 12000);
    this.sky = makeSky(); this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true; this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .025; this.sun.shadow.radius = 3; this.hemi = new THREE.HemisphereLight('#fff', '#8a7a66', 1);
    // 창에서 방 안으로 들어오는 부드러운 하늘빛
    this.fill = new THREE.SpotLight('#fff', 1, 14, 1.15, 1, 1.2); this.fill.position.set(.4, 2.9, -2.6); this.fill.castShadow = true; this.fill.shadow.mapSize.set(1024, 1024); this.fill.shadow.bias = -.0006; this.fill.shadow.normalBias = .02; this.fill.shadow.radius = 9;
    this.rig = [this.sky, this.sun, this.sun.target, this.hemi, this.fill, this.fill.target];
    this.pm = new THREE.PMREMGenerator(r); this.envScene = new THREE.Scene(); this.envSky = new THREE.Mesh(this.sky.geometry, this.sky.material); this.envSky.frustumCulled = false; this.envScene.add(this.envSky); this.envKey = '';
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 }); this.comp = new EffectComposer(r, rt); this.rp = new RenderPass(new THREE.Scene(), this.cam); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .2, .6, 1.05);
    this.film = new ShaderPass(filmShader); this.ao = new AOPass(this.cam);
    for (const t of [this.comp.renderTarget1, this.comp.renderTarget2]) t.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.comp.addPass(this.rp); this.comp.addPass(this.ao); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass()); this.fxaa = new FXAAPass(); this.comp.addPass(this.fxaa); this.comp.addPass(this.film);
    this.q = 2; this.autoQ = true; this.fps = []; setSky(13, 0); addEventListener('resize', () => this.size());
  }
  setQuality(q) { // 0 가볍게, 1 보통, 2 선명하게
    const old = this.q; this.q = q; this.scale = 1; this.fresh = true; const s = [1024, 1024, 2048][q]; if (this.sun.shadow.mapSize.x !== s) { this.sun.shadow.mapSize.set(s, s); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.bloom.enabled = q > 0; this.ao.enabled = q > 0; // 계단 현상: 잔 삼각형이 많은 풍경에서 MSAA는 몇 배로 느려진다. '선명하게'를 직접 고를 때만 쓰고 나머지는 FXAA로 다듬는다
    const ms = q === 2 && !this.autoQ ? 4 : 0; this.fxaa.enabled = !ms; for (const t of [this.comp.renderTarget1, this.comp.renderTarget2]) if (t.samples !== ms) { t.samples = ms; t.dispose(); }
    for (const k in this.places) this.tuneWater(this.places[k]); this.size(); if (old !== q) this.onQuality?.(q);
  }
  /** 풍경 앞자리로 나가거나 방으로 돌아온다 */
  sit(on) {
    const p = this.place, f = p.front; on = !!(on && f); this.out = on; if (f) f.g.visible = on; p.room.visible = !on; this.xm?.(); const s = this.spot = on ? f : p, c = this.sun.shadow.camera, r = on ? 6 : p.shadow; c.left = c.bottom = -r; c.right = c.top = r; this.sun.shadow.normalBias = .02 + r * .007; c.updateProjectionMatrix();
    const at = this.at = on ? f.g : p.at || null, L = (v, x, y, z) => { v.set(x, y, z); if (at) at.localToWorld(v); }; at?.updateMatrixWorld(true); if (on) L(this.sun.target.position, 0, .5, 1.6); else this.sun.target.position.set(...p.center); L(this.fill.position, .4, 2.9, -2.6); L(this.fill.target.position, 0, .3, 3.2);
    this.sun.target.updateMatrixWorld(); this.fill.target.updateMatrixWorld(); this.fresh = true; this.lens(); return s;
  }
  /** 창문 끝까지 열기: 책상과 바닥만 두고 창틀, 벽, 천장, 가구를 옆으로 밀어낸다. 처음 쓸 때 방을 한 번 훑어 조각마다 갈 방향을 정한다 */
  split() {
    const p = this.place; if (p.parts) return p.parts; const L = p.parts = [], eye = new THREE.Vector3(...p.cam.pos), rm = p.room, inv = new THREE.Matrix4(), B = new THREE.Box3(), C = new THREE.Vector3(), D = new THREE.Vector3(); (p.at || rm).updateMatrixWorld(true); inv.copy((p.at || p.scene).matrixWorld).invert();
    const see = (o, deep) => {
      if (o.isLight || o === p.xmas) return; B.setFromObject(o); if (B.isEmpty()) return; B.applyMatrix4(inv); B.getCenter(C); B.getSize(D);
      if (B.max.y < .14 && D.y < .4) return; // 바닥과 깔개
      const desk = B.min.z > .72 && B.max.z < eye.z + .2 && B.max.y < 1.5 && Math.abs(C.x) < 1.55 && D.x < 3.1 && Math.abs(C.x) + D.x / 2 < 1.75; if (desk || o.userData.keep) return;
      const wide = B.min.x < -1.2 && B.max.x > 1.2; if (deep < 3 && !o.isMesh && o.children.length > 1 && (wide || (B.min.z < 1 && B.max.z > 1.6))) { [...o.children].forEach((c) => see(c, deep + 1)); return; }
      if (B.min.z > eye.z - .1) return; const w = new THREE.Group(), par = o.parent; par.add(w); w.add(o); const side = !wide && Math.abs(C.x) > .5; const dir = side ? new THREE.Vector3(Math.sign(C.x) * (D.x + 7), 0, 0) : new THREE.Vector3(0, C.y > eye.y - .25 ? 4.5 : -(B.max.y + 1.2), 0); L.push({ w, dir, d: side ? .10 * Math.min(1, B.min.z / 4) : C.y > eye.y ? .12 : 0 });
    };
    [...rm.children].forEach((c) => see(c, 0)); return L;
  }
  /** 사람 있음 / 없음 */
  crowd(on) { this.place?.scene.traverse((o) => { if (o.userData.folk) o.visible = on; }); }
  tuneWater(p) { p.scene.traverse((o) => { if (o.isReflector) { const z = [320, 512, 1024][this.q]; o.getRenderTarget().setSize(z, z); o.userData.every = [3, 2, 2][this.q]; o.userData.tiny = p.lean?.tiny; } }); }
  /** 화면 배율: 기기 배율을 그대로 쓰지 않고, 화질마다 그릴 점의 수에 상한을 둔다 */
  size() {
    const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, [1, 1.25, 1.5][this.q], Math.sqrt([.62e6, 1.35e6, 2.7e6][this.q] / (w * h))) * (this.scale || 1); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.comp.setPixelRatio(pr); this.comp.setSize(w, h); this.bloom.setSize(w * pr / 2, h * pr / 2); this.cam.aspect = w / h; if (this.place) this.lens();
    for (const k in this.places) this.places[k].snow.material.uniforms.uPx.value = h * pr; U.uRes.value = h * pr; U.uRes.value = h * pr; this.px = h * pr;
  }
  lens() { const a = this.cam.aspect, f = (this.spot || this.place).cam.fov; this.cam.fov = (a < 1 ? f + (1 - a) * 26 : f) * this.view.zoom; this.cam.setViewOffset(innerWidth, innerHeight, this.shift || 0, this.rise || 0, innerWidth, innerHeight); }
  go(id) {
    let p = this.places[id]; if (!p) { p = this.places[id] = this.builders[id](this.ctx); p.rain = makeRain(3600, p.precip.min, p.precip.max); p.snow = makeSnow(p.snowN || 3400, p.precip.min, p.precip.max); p.scene.add(p.rain, p.snow); if (p.seat) p.front = makeSeat(p.scene, p.seat, this.ctx); p.lean = lean(p.scene, p.cam.pos); this.tuneWater(p); }
    this.recent = [id, ...(this.recent || []).filter((k) => k !== id)]; for (const k of this.recent.slice(2)) if (!this.places[k].cold) { release(this.places[k]); this.places[k].cold = true; } p.cold = false; this.skip = 45; this.fps = [];
    this.place = p; p.scene.add(...this.rig); const c = this.sun.shadow.camera; c.left = c.bottom = -p.shadow; c.right = c.top = p.shadow; c.near = 1; c.far = 80; this.sun.shadow.normalBias = .02 + p.shadow * .007; c.updateProjectionMatrix();
    this.rp.scene = p.scene; U.uMoonDir.value.copy(p.moon?.dir || MOON); U.uMoonR.value = p.moon?.r || .024; U.uCity.value = p.city || 0; U.uFlash.value.setRGB(0, 0, 0); this.cine = null; this.fresh = true; this.view.dolly = 1; this.view.yawTo = this.view.pitchTo = this.view.yaw = this.view.pitch = 0; this.envKey = ''; this.spot = p; this.away = null; this.size(); this.sit(this.wantOut?.(id)); this.onPlace?.(p); return p;
  }
  weather(k) { this.wx = k; }
  /** 쉬러 나가기: 정해진 길을 걸어가 앉고, 거기서부터는 직접 둘러본다 */
  walk(on = true, way) {
    const w = way || this.place.walk; if (!w || this.cine) return; if (on) { const c = this.cam; this.away = { w, u: 0, dir: 1, p: curve([c.position.toArray(), ...w.path.slice(1)]), l: curve(w.look), rest: false }; if (!w.shut) this.openTo = 1; if (this.out) this.place.front.g.visible = false; this.place.room.visible = true; } else if (this.away) { this.away.dir = -1; this.away.rest = false; this.onRest?.(false); }
    this.view.yawTo = this.view.pitchTo = 0; this.view.zoomTo = 1;
  }
  /** 걸어 돌아오는 장면 없이 바로 방으로 */
  home() { if (!this.away) return; if (this.away.v?.done) this.away.v.done(); this.away = null; this.dip?.on && this.dip.hide(); this.dagwa?.hide(); this.feast?.hide(); this.view.yaw = this.view.yawTo = this.view.pitch = this.view.pitchTo = this.view.dolly = 0; this.sit(this.out); this.onHome?.(); }
  /** 쉬는 자리에서 노점 앞으로 다가가거나(v) 제자리로 돌아온다(null). 다 가면 약속이 풀린다 */
  visit(v) { const a = this.away; if (!a?.rest) return Promise.resolve(); this.view.yawTo = this.view.pitchTo = 0; if (!v && !a.v) return Promise.resolve(); if (v) { const m = new THREE.Matrix4(), p1 = new THREE.Vector3(...v.pos), q1 = new THREE.Quaternion().setFromRotationMatrix(m.lookAt(p1, new THREE.Vector3(...v.look), new THREE.Vector3(0, 1, 0))); a.v = { u: 0, dir: 1, p0: a.pose.p.clone(), q0: a.pose.q.clone(), p1, q1, back: a.v?.back || { p: a.pose.p.clone(), q: a.pose.q.clone() }, dur: v.dur }; } else { const b = a.v.back; a.v = { u: 0, dir: 1, p0: a.pose.p.clone(), q0: a.pose.q.clone(), p1: b.p, q1: b.q, back: b, home: 1, dur: a.v.dur }; } return new Promise((r) => { a.v.done = r; }); }
  /** 물가로 다가가 발을 담근다 */
  async wade(on = true, gaze = false) { const d = this.place.dip; if (on) { if (!d || !this.away?.rest) return false; const y = d.yaw || 0, fx = -Math.sin(y), fz = -Math.cos(y), pos = [d.pos[0], d.water + .78, d.pos[2]]; this.dip ||= makeDip(); if (!gaze) this.dip.lay(this.place.scene, { pos, yaw: y }); await this.visit({ pos, look: [pos[0] + fx * 1.2, d.water - .06, pos[2] + fz * 1.2], dur: d.dur || 1.9 }); if (!this.away) return false; this.dip.show(this.place.scene, { pos, water: d.water, yaw: y, pool: d.pool, gaze }); return true; } this.dip?.hide(); await this.visit(null); return true; }
  /** 고궁의 다과상을 앞에 차린다 */
  async tea(on = true) { const d = this.place.dagwa; if (on) { if (!d || !this.away?.rest) return false; this.dagwa ||= makeDagwa(); const cold = !this.dagwa.hot; if (cold) { this.dagwa.hot = 1; await this.dagwa.ready; if (!this.away) return false; this.place.scene.add(this.dagwa.g); await this.prewarm(this.dagwa.g); if (!this.away) { this.dagwa.g.removeFromParent(); return false; } } const v = this.dagwa.place(this.place.scene, this.away.v?.back || this.away.pose, d.floor, d.back); await Promise.all([this.dagwa.show(this.cam, this.still), this.visit(v)]); this.fresh = true; return !!this.away; } this.dagwa?.hide(); this.fresh = true; await this.visit(null); return true; }
  /** 처음 보이는 물건의 셰이더를 뒤에서 미리 만들어, 나타나는 순간 멈칫하지 않게 한다 */
  async prewarm(o) { try { const r = this.r, old = r.getRenderTarget(); r.setRenderTarget(this.comp.renderTarget1); const q = r.compileAsync(o, this.cam, this.place.scene); r.setRenderTarget(old); await Promise.race([q, new Promise((d) => setTimeout(d, 4000))]); } catch { /* 준비를 못 해도 그리는 데는 문제없다 */ } }
  /** 마시는 빠르기: 온천과 고궁, 정자에서는 차를 더 느긋하게 */
  get pace() { return { onsen: 1.85, hanok: 1.75, pavilion: 1.75 }[this.place?.id] || 1.15; }
  /** 먹는 빠르기 */
  get relish() { return { onsen: 1.62, hanok: 1.3, pavilion: 1.3 }[this.place?.id] || 1; }
  /** 영화 모드: 창밖으로 날아갔다 돌아오는 카메라 */
  film3(on = true, key = 'cine') { const c = this.place[key] || this.place.cine; if (!on || !c) { if (this.cine) { this.cine = null; this.view.dolly = .6; this.onCine?.(false); } return; } this.cine = { t: 0, c, p: curve(c.pos), l: curve(c.look), hit: false, from: this.openTo }; this.openTo = 1; this.open = Math.max(this.open, .85); this.onCine?.(true); }
  jump(hour, wx) { this.hourTo = hour; env.hour = hour; if (wx) { this.wx = wx; Object.assign(this.w, WX[wx]); U.uSnowAcc.value = WX[wx].snow; U.uWet.value = WX[wx].rain; } }
  step(dt) {
    this.t += dt; const t = this.t, w = this.w, g = WX[this.wx], p = this.place; frame.id++; U.uTime.value = t; const fu = this.film.uniforms; fu.uT.value = this.still ? 0 : t; fu.uNight.value = env.night; fu.uGlow.value = Math.min(1, U.uGlow.value);
    for (const k in w) w[k] = damp(w[k], g[k], k === 'rain' || k === 'snow' ? .9 : 1.3, dt);
    U.uCloud.value = w.cloud; U.uRain.value = w.rain; U.uSnow.value = w.snow; U.uRainbow.value = w.bow; U.uWind.value = w.wind; U.uWet.value = damp(U.uWet.value, g.rain, g.rain ? .35 : .07, dt); U.uSnowAcc.value = damp(U.uSnowAcc.value, g.snow, g.snow ? .16 : .3, dt);
    // 시간은 가까운 방향으로 흘러가며 해가 실제로 움직인다
    let d = this.hourTo - env.hour; if (d > 12) d -= 24; if (d < -12) d += 24; setSky(env.hour + d * (1 - Math.exp(-dt * 1.15)), w.over * (p.over ?? 1));
    this.open = damp(this.open, this.openTo, 2.2, dt);
    { const to = this.wideTo && !this.out && !this.away ? 1 : 0, u0 = this.wideU || 0; if (to !== u0 || this.wideAt !== p) { const L = to || u0 > 0 || p.parts ? this.split() : []; const u = this.wideU = this.wideAt !== p || this.still ? to : to > u0 ? Math.min(1, u0 + dt / 2.6) : Math.max(0, u0 - dt / 2.2); this.wideAt = p; if (p.near) p.near.visible = u < .35; for (const a of L) { const q = THREE.MathUtils.clamp((u - a.d) / .84, 0, 1), s = q < .5 ? 4 * q * q * q : 1 - (-2 * q + 2) ** 3 / 2; a.w.position.copy(a.dir).multiplyScalar(s); a.w.visible = q < .985; } this.xm?.(); if (u !== u0) { this.fresh = u === to || frame.id % 6 === 0; this.fillKey = -1; } } }
    const s = this.sun, e = env; s.color.copy(e.lightCol); s.intensity = e.sunInt; s.position.copy(e.lightDir).multiplyScalar(36).add(s.target.position);
    this.hemi.color.copy(e.ambCol).lerp(WHITE, .45 * (1 - e.night)); this.hemi.groundColor.set('#a58a6c').lerp(GROUND, (1 - e.night) * (1 - Math.min(1, e.lamp * 1.4)) * .4).multiplyScalar(.5); this.hemi.intensity = .05 + e.amb * .72; this.fill.color.copy(e.ambCol).lerp(WHITE, .5 * (1 - e.night)); this.fill.intensity = e.amb * 19 * (1 - e.night * .62);
    p.scene.fog.color.copy(U.uFogCol.value); p.fogBase ??= p.scene.fog.density; p.scene.fog.density = p.fogBase * (1 + w.over * 1.6 + w.snow * 1.2);
    p.rain.visible = w.rain > .02; p.snow.visible = w.snow > .02; U.uDisc.value = 1;
    p.win.set(this.open, Math.max(w.rain, w.snow * .25), this.fogGlass ? Math.max(w.rain * .30, w.snow * .10) : 0, this.q, w.snow); p.update(dt, t, e, this.state); if (this.at) this.fill.intensity *= .42; if (this.out) { this.spot.update(e, t); this.fill.color.lerp(CANDLE, e.lamp * .8); this.fill.intensity = Math.max(this.fill.intensity, e.lamp * 5); }
    const key = [Math.round(e.hour * 4), Math.round(w.over * 6), p.id].join(); if (key !== this.envKey && (!this.envKey || (this.envWait = (this.envWait || 0) + dt) > .35)) { this.envKey = key; this.envWait = 0; U.uDisc.value = 0; const rt = this.pm.fromScene(this.envScene, .02, .1, 10); U.uDisc.value = 1; this.envRT?.dispose(); this.envRT = rt; p.scene.environment = rt.texture; } else if (this.envRT) p.scene.environment = this.envRT.texture;
    p.scene.environmentIntensity = this.out ? p.seat.env ?? p.env * 1.5 : p.env; this.r.toneMappingExposure = 1.12 + e.night * .16; this.bloom.strength = .15 + e.lamp * .07;
    // 카메라: 숨쉬듯 흔들리고, 마우스를 따라 앞뒤 사물이 서로 다르게 움직인다
    const v = this.view, c = this.spot.cam, calm = this.steady || this.focus, sl = this.slow ? 1 : 0, k = this.still || calm ? 0 : sl ? .35 : 1, mk = k * .34, vd = sl ? 1.15 : 3.6; v.x = damp(v.x, this.mouse.x * mk, sl ? .5 : 1.2, dt); v.y = damp(v.y, this.mouse.y * mk, sl ? .5 : 1.2, dt); v.yaw = damp(v.yaw, v.yawTo, vd, dt); v.pitch = damp(v.pitch, v.pitchTo, vd, dt); v.dolly = damp(v.dolly, 0, 1.25, dt); if (Math.abs(v.zoom - v.zoomTo) > .0005) { v.zoom = damp(v.zoom, v.zoomTo, vd, dt); this.lens(); }
    this.cam.position.set(c.pos[0] + v.x * c.range[0] + Math.sin(t * .21) * .02 * k, c.pos[1] + v.y * c.range[1] + Math.sin(t * .33) * .012 * k, c.pos[2] + v.dolly * v.dolly * 1.1 * k);
    const L = new THREE.Vector3(c.look[0] + v.x * c.range[0] * .30, c.look[1] + v.y * .05, c.look[2]).sub(this.cam.position); L.applyAxisAngle(new THREE.Vector3(0, 1, 0), v.yaw); L.applyAxisAngle(new THREE.Vector3(Math.cos(v.yaw), 0, -Math.sin(v.yaw)), v.pitch); if (this.place.turn > 3 && !this.out) { const b = THREE.MathUtils.smoothstep(Math.abs(v.yaw), .5, 2.3); this.cam.position.z -= 1.5 * b; this.cam.position.y += .30 * b; } // 뒤를 볼 때는 책상 앞으로 몸을 빼서 방이 한눈에 들어오게
    this.cam.lookAt(L.add(this.cam.position));
    // 옷장을 열면 친구 앞으로 다가간다
    this.near = damp(this.near || 0, this.peek ? 1 : 0, 3.2, dt); if (this.peek) this.peekAt = this.peek; if (this.near > .002 && this.peekAt) { const n = this.near * this.near * (3 - 2 * this.near), q = this.cam.quaternion.clone(), f = this.peekAt, tall = this.cam.aspect < 1 ? .82 : .60; this.cam.position.lerp(PK.set(f.x + v.x * .10, f.y + .16 + v.y * .03, f.z + tall), n); PC.position.copy(this.cam.position); PC.lookAt(f.x, f.y + .125, f.z); this.cam.quaternion.copy(q).slerp(PC.quaternion, n); }
    if (this.at) { this.cam.position.applyMatrix4(this.at.matrixWorld); this.cam.quaternion.premultiply(this.at.quaternion); }
    U.uFree.value.z = 0; if (this.at) { PK.set(0, 0, -9).applyQuaternion(this.at.quaternion).add(this.cam.position); U.uFree.value.set(PK.x, PK.z, 1); } if (fu.uBars.value > .001 || this.cine) fu.uBars.value = damp(fu.uBars.value, this.cine ? 1 : 0, 4, dt); fu.uFade.value = 1;
    if (this.cine) { const q = this.cine, u = Math.min(1, q.t += dt / q.c.dur * (sl ? .6 : 1)), s = q.c.loop ? u : u * u * u * (u * (u * 6 - 15) + 10) * .5 + u * .5; q.p.getPoint(s, this.cam.position); const L2 = q.l.getPoint(Math.min(1, s + .015)); this.cam.position.x += Math.sin(t * .5) * .05; this.cam.position.y += Math.sin(t * .37) * .04; this.cam.lookAt(L2); if (q.c.at && !q.hit && u > q.c.at[0]) { q.hit = true; q.c.at[1](); }
      if (this.cam.position.z < -.8) U.uFree.value.set(this.cam.position.x - Math.sin(this.cam.rotation.y) * 9, this.cam.position.z - 9, 1); fu.uFade.value = Math.min(1, (1 - u) * q.c.dur / 1.4, q.n ? u * q.c.dur / 1.6 : 1); if (u >= 1 && q.c.loop) { q.t = 0; q.n = 1; } else if (u >= 1) { this.film3(false); this.view.dolly = 1; } }
    if (this.away) { const a = this.away, v = this.view; a.u = THREE.MathUtils.clamp(a.u + dt / a.w.dur * a.dir * (this.still ? 6 : sl ? .55 : 1), 0, 1); const s = a.u * a.u * (3 - 2 * a.u), mv = Math.sin(a.u * Math.PI) ** .5 * (this.still || a.dir < 0 ? 0 : sl ? .2 : 1), st = s * a.p.getLength() * 4.4; a.p.getPointAt(s, this.cam.position); a.l.getPoint(a.p.getUtoTmapping(s), PK); this.cam.position.y += Math.abs(Math.sin(st)) * .030 * mv + (this.still || calm ? 0 : Math.sin(t * .8) * .004); this.cam.position.x += Math.sin(st) * .012 * mv; this.cam.lookAt(PK); a.base ??= new THREE.Quaternion(); if (a.v && a.rest) { const w = a.v; w.u = Math.min(1, w.u + dt / (w.dur || 1.7) * (this.still ? 8 : sl ? .5 : .85)); const k = w.u * w.u * (3 - 2 * w.u); this.cam.position.lerpVectors(w.p0, w.p1, k); this.cam.position.y += Math.abs(Math.sin(k * 11)) * .022 * Math.sin(w.u * Math.PI) * (this.still ? 0 : sl ? .15 : .8); this.cam.quaternion.slerpQuaternions(w.q0, w.q1, k); a.pose.p.copy(this.cam.position); a.pose.q.copy(this.cam.quaternion); if (w.u >= 1 && w.done) { const d = w.done; w.done = null; if (w.home) a.v = null; d(); } } a.base.copy(this.cam.quaternion);
      EU.setFromQuaternion(this.cam.quaternion, 'YXZ'); EU.y += v.yaw + v.x * -.03; EU.x = THREE.MathUtils.clamp(EU.x + v.pitch + v.y * .02, this.dip?.on && !this.dip.noFeet ? -.98 : -1.2, 1.1); this.cam.quaternion.setFromEuler(EU); this.cam.updateMatrixWorld();
      if (this.cam.position.z < -.8) U.uFree.value.set(this.cam.position.x - Math.sin(EU.y) * 6, this.cam.position.z - 7, 1);
      if (a.dir > 0 && a.u >= 1 && !a.rest) { a.rest = true; a.pose = { p: this.cam.position.clone(), q: a.base.clone() }; this.onRest?.(true); } if (a.dir < 0 && a.u <= 0) { this.away = null; this.sit(this.out); this.view.dolly = 0; this.onHome?.(); }
      if (a.pose) { const f = this.fill, e2 = env; f.position.set(-.5, .75, .55).applyQuaternion(a.pose.q).add(a.pose.p); f.target.position.set(.05, -.32, -.6).applyQuaternion(a.pose.q).add(a.pose.p); f.target.updateMatrixWorld(); f.intensity = (e2.amb * 1.5 * (1 - e2.night) + .25 + e2.lamp * 1.5) * (a.w.lit ?? 1); f.color.set('#fff3e2').lerp(CANDLE, e2.lamp * .6); if (frame.id % (this.feast?.g.visible ? 20 : 90) === 0) this.fillKey = -1; } }
    // 서랍이 열리면 풍경의 중심을 남은 화면 쪽으로 옮긴다
    if (Math.abs((this.shift || 0) - (this.shiftTo || 0)) > .5) { this.shift = damp(this.shift || 0, this.shiftTo || 0, 5, dt); this.lens(); }
    if (Math.abs((this.rise || 0) - (this.riseTo || 0)) > .5) { this.rise = damp(this.rise || 0, this.riseTo || 0, 5, dt); this.lens(); }
    if (this.dip?.on) { this.dip.update(dt, t, e, this.px || 700); if (this.away?.rest && this.away.v && !this.away.v.home) this.cam.position.y += this.dipBob = (this.dipBob || 0) * Math.exp(-dt * 7); }
    this.hooks.forEach((h) => h(dt, t, e)); if (this.dagwa?.g.visible) this.dagwa.update(dt, t, e, this.fill); this.feast?.update(dt, t, e, this.cam, this.place.id === 'matsuri' ? .42 : this.place.id === 'newyork' ? .85 : 1);
  }
  /** 눈앞의 물건(다과상, 물에 담근 발, 손에 든 음식)만 비추는 등: 장소 전체를 다시 굽지 않고 그 물건의 그림자만 굽는다. 큰 그림자는 가만히 있을 때 가끔 갱신한다 */
  nearShadow(G, mv, calm, rest) {
    const n = frame.id, sun = this.fresh || (!mv && n % rest === 0); frame.calm = calm; this.fill.shadow.autoUpdate = this.sun.shadow.autoUpdate = false; this.sun.shadow.needsUpdate = sun; this.fill.shadow.needsUpdate = true; this.r.shadowMap.needsUpdate = true; this.fresh = false; this.fillKey = -1; this.place.lean.watch();
    if (sun) { this.comp.render(); return; } const key = this.place.id + G.map((g) => g.id).join(); if (this.casters?.key !== key) { const mine = new Set(); for (const g of G) mine.add(g); const L = this.casters = []; L.key = key; const see = (o) => { if (mine.has(o)) return; if (o.castShadow && !o.isLight) L.push(o); o.children.forEach(see); }; see(this.place.scene); }
    const L = this.casters; for (const o of L) o.castShadow = false; this.comp.render(); for (const o of L) o.castShadow = true;
  }
  render() {
    const T = this.dagwa?.g.visible && this.dagwa, D = this.dip?.on && this.dip; if (T) { this.nearShadow([T.g], T.moving, T.moving ? 1e9 : 8, 150); return; } if (D && this.away?.rest) { this.nearShadow([D.g, this.feast?.g].filter(Boolean), false, 0, 90); return; }
    frame.calm = 0; // 해 그림자는 몇 프레임에 한 번, 방 안의 옅은 그림자는 가끔만 다시 굽는다
    const n = frame.id, sun = this.fresh || n % (this.away?.rest ? [14, 9, 6] : [8, 5, 3])[this.q] === 0, fk = Math.round(this.open * 12); this.fill.shadow.autoUpdate = this.sun.shadow.autoUpdate = false; if (sun) this.sun.shadow.needsUpdate = true; const fill = this.fresh || fk !== this.fillKey || n % 240 === 1; if (fill) { this.fillKey = fk; this.fill.shadow.needsUpdate = true; }
    this.r.shadowMap.needsUpdate = sun || fill; this.fresh = false; this.place.lean.watch(); this.comp.render();
  }
  /** 첫 프레임 전에 셰이더를 뒤에서 준비한다. 다 될 때까지 화면은 멈추지 않고, 진행률을 알려 준다 */
  async warm(onStep) {
    const r = this.r, sc = this.place.scene, seen = new Set(), todo = []; sc.traverse((o) => { if (!o.material) return; const k = [].concat(o.material).map((m) => m.uuid).join() + (o.isInstancedMesh ? 1 : 0) + (o.instanceColor ? 1 : 0) + !!o.geometry?.attributes.color + o.receiveShadow; if (!seen.has(k)) { seen.add(k); todo.push(o); } });
    const nap = (ms) => new Promise((q) => setTimeout(q, ms)), t0 = performance.now(), ks = []; let i = 0;
    while (i < todo.length) { const a = performance.now(), old = r.getRenderTarget(); r.setRenderTarget(this.comp.renderTarget1); while (i < todo.length && performance.now() - a < 20) { const o = todo[i++], c = o.children; o.children = ks; r.compile(o, this.cam, sc); o.children = c; } r.setRenderTarget(old); onStep?.(i / todo.length * .4); await nap(0); }
    for (const o of this.place.prep || []) { const old = r.getRenderTarget(); r.setRenderTarget(this.comp.renderTarget1); r.compile(o, this.cam); r.setRenderTarget(old); await nap(0); }
    const list = r.info.programs.slice(); for (;;) { const left = list.filter((q) => !q.isReady()).length; onStep?.(.4 + .6 * (1 - left / Math.max(1, list.length))); if (!left || performance.now() - t0 > 90000) break; await nap(60); }
    // 텍스처도 미리 나눠 올린다
    const tx = new Set(); sc.traverse((o) => { for (const m of [].concat(o.material || [])) for (const k in m) if (m[k]?.isTexture && !m[k].isRenderTargetTexture && m[k].image) tx.add(m[k]); }); { let a = performance.now(); for (const x of tx) { r.initTexture(x); if (performance.now() - a > 20) { await nap(0); a = performance.now(); } } }
    // 주소표 읽기도 한 번에 몰리지 않게 나눠 한다
    let b = performance.now(); for (const q of list) { q.getUniforms(); q.getAttributes(); if (performance.now() - b > 20) { await nap(0); b = performance.now(); } }
  }
  /** 자동 화질: 짧게 재 보고, 느리면 해상도부터 조금씩 낮춘 뒤 화질을 내린다. 넉넉하면 다시 올린다 */
  measure(ms) {
    if (!this.autoQ || document.hidden || ms > 400 || this.dagwa?.g.visible && this.dagwa.moving) return; if (this.skip > 0) { this.skip--; return; } this.fps.push(ms); if (this.fps.length < 36) return; const m = [...this.fps].sort((a, b) => a - b)[20]; this.fps = []; const s = this.scale || 1;
    if (m > 21.5) { this.good = 0; this.cap = this.q * 10 + s * 5 - .1; if (s > .72 && m < 60) { this.scale = s - .14; this.size(); } else if (this.q > 0) { this.setQuality(this.q - 1); if (m > 45) { this.scale = .86; this.size(); } } else if (s > .5) { this.scale = s - .14; this.size(); } this.skip = 14; }
    else if (m < 17.6 && (this.good = (this.good || 0) + 1) >= 6) { this.good = 0; const up = s < 1 ? [this.q, Math.min(1, s + .14)] : [this.q + 1, 1]; if (up[0] < 3 && up[0] * 10 + up[1] * 5 < (this.cap ?? 99)) { if (up[0] !== this.q) this.setQuality(up[0]); this.scale = up[1]; this.size(); this.skip = 20; } }
  }
}
