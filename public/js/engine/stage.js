// 렌더러, 후처리, 카메라, 시간·날씨 전환을 맡는 무대
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { AOPass, filmShader } from './grade.js';
import { U, frame } from './glsl.js';
import { env, setSky, makeSky } from './sky.js';
import { makeRain, makeSnow } from './weather.js';

const WHITE = new THREE.Color('#fff5ea'), GROUND = new THREE.Color('#96999c');
const MOON = new THREE.Vector3(-.3, .42, -.86).normalize();
const curve = (a) => new THREE.CatmullRomCurve3(a.map((q) => new THREE.Vector3(...q)), false, 'centripetal');
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const WX = { clear: { over: 0, cloud: .42, rain: 0, snow: 0, bow: 0, wind: .35 }, rain: { over: 1, cloud: .9, rain: 1, snow: 0, bow: 0, wind: .75 }, snow: { over: .74, cloud: .8, rain: 0, snow: 1, bow: 0, wind: .3 }, rainbow: { over: .06, cloud: .6, rain: 0, snow: 0, bow: 1, wind: .4 } };

const PK = new THREE.Vector3(), PC = new THREE.PerspectiveCamera();
export class Stage {
  constructor(canvas, builders, ctx) {
    this.builders = builders; this.ctx = ctx; this.places = {}; this.t = 0; this.open = 0; this.openTo = 0; this.hourTo = 13; this.wx = 'clear'; this.w = { ...WX.clear };
    this.mouse = new THREE.Vector2(); this.view = { x: 0, y: 0, yaw: 0, pitch: 0, yawTo: 0, pitchTo: 0, zoom: 1, zoomTo: 1, dolly: 1 }; this.still = matchMedia('(prefers-reduced-motion: reduce)').matches; this.hooks = [];
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; this.fresh = true; r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.ACESFilmicToneMapping; r.transmissionResolutionScale = .6;
    this.cam = new THREE.PerspectiveCamera(47, 1, .06, 12000);
    this.sky = makeSky(); this.sun = new THREE.DirectionalLight('#fff', 3); this.sun.castShadow = true; this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .025; this.sun.shadow.radius = 3; this.hemi = new THREE.HemisphereLight('#fff', '#8a7a66', 1);
    // 창에서 방 안으로 들어오는 부드러운 하늘빛
    this.fill = new THREE.SpotLight('#fff', 1, 14, 1.15, 1, 1.2); this.fill.position.set(.4, 2.9, -2.6); this.fill.castShadow = true; this.fill.shadow.mapSize.set(1024, 1024); this.fill.shadow.bias = -.0006; this.fill.shadow.normalBias = .02; this.fill.shadow.radius = 9;
    this.rig = [this.sky, this.sun, this.sun.target, this.hemi, this.fill, this.fill.target];
    this.pm = new THREE.PMREMGenerator(r); this.envScene = new THREE.Scene(); this.envSky = new THREE.Mesh(this.sky.geometry, this.sky.material); this.envSky.frustumCulled = false; this.envScene.add(this.envSky); this.envKey = '';
    const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.comp = new EffectComposer(r, rt); this.rp = new RenderPass(new THREE.Scene(), this.cam); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .2, .6, 1.05);
    this.film = new ShaderPass(filmShader); this.ao = new AOPass(this.cam);
    for (const t of [this.comp.renderTarget1, this.comp.renderTarget2]) t.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    this.comp.addPass(this.rp); this.comp.addPass(this.ao); this.comp.addPass(this.bloom); this.comp.addPass(new OutputPass()); this.comp.addPass(this.film);
    this.q = 2; this.autoQ = true; this.fps = []; setSky(13, 0); addEventListener('resize', () => this.size());
  }
  setQuality(q) { // 0 가볍게, 1 보통, 2 선명하게
    this.q = q; this.fresh = true; const s = [1024, 1024, 2048][q]; if (this.sun.shadow.mapSize.x !== s) { this.sun.shadow.mapSize.set(s, s); this.sun.shadow.map?.dispose(); this.sun.shadow.map = null; }
    this.bloom.enabled = q > 0; this.ao.enabled = q > 0; this.fill.castShadow = q > 0; for (const k in this.places) this.tuneWater(this.places[k]); this.size();
  }
  tuneWater(p) { p.scene.traverse((o) => { if (o.isReflector) { const t = o.material.uniforms.tDiffuse.value?.image; const z = [384, 640, 1024][this.q]; o.getRenderTarget().setSize(z, z); void t; } }); }
  size() {
    const w = innerWidth, h = innerHeight, pr = Math.min(devicePixelRatio || 1, [.75, 1, 1.5][this.q]); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.comp.setPixelRatio(pr); this.comp.setSize(w, h); this.bloom.setSize(w * pr / 2, h * pr / 2); this.cam.aspect = w / h; if (this.place) this.lens();
    for (const k in this.places) this.places[k].snow.material.uniforms.uPx.value = h * pr; this.px = h * pr;
  }
  lens() { const a = this.cam.aspect, f = this.place.cam.fov; this.cam.fov = (a < 1 ? f + (1 - a) * 26 : f) * this.view.zoom; this.cam.setViewOffset(innerWidth, innerHeight, this.shift || 0, this.rise || 0, innerWidth, innerHeight); }
  go(id) {
    let p = this.places[id]; if (!p) { p = this.places[id] = this.builders[id](this.ctx); p.rain = makeRain(3600, p.precip.min, p.precip.max); p.snow = makeSnow(3400, p.precip.min, p.precip.max); p.scene.add(p.rain, p.snow); this.tuneWater(p); }
    this.place = p; p.scene.add(...this.rig); const c = this.sun.shadow.camera; c.left = c.bottom = -p.shadow; c.right = c.top = p.shadow; c.near = 1; c.far = 80; this.sun.shadow.normalBias = .02 + p.shadow * .007; c.updateProjectionMatrix(); this.sun.target.position.set(...p.center); this.fill.target.position.set(0, .3, 3.2);
    this.rp.scene = p.scene; U.uMoonDir.value.copy(p.moon?.dir || MOON); U.uMoonR.value = p.moon?.r || .024; U.uCity.value = p.city || 0; U.uFlash.value.setRGB(0, 0, 0); this.cine = null; this.fresh = true; this.view.dolly = 1; this.view.yawTo = this.view.pitchTo = this.view.yaw = this.view.pitch = 0; this.envKey = ''; this.size(); this.onPlace?.(p); return p;
  }
  weather(k) { this.wx = k; }
  /** 영화 모드: 창밖으로 날아갔다 돌아오는 카메라 */
  film3(on = true) { const c = this.place.cine; if (!on || !c) { if (this.cine) { this.cine = null; this.view.dolly = .6; this.onCine?.(false); } return; } this.cine = { t: 0, c, p: curve(c.pos), l: curve(c.look), hit: false, from: this.openTo }; this.openTo = 1; this.open = Math.max(this.open, .85); this.onCine?.(true); }
  jump(hour, wx) { this.hourTo = hour; env.hour = hour; if (wx) { this.wx = wx; Object.assign(this.w, WX[wx]); U.uSnowAcc.value = WX[wx].snow; U.uWet.value = WX[wx].rain; } }
  step(dt) {
    this.t += dt; const t = this.t, w = this.w, g = WX[this.wx], p = this.place; frame.id++; U.uTime.value = t; const fu = this.film.uniforms; fu.uT.value = this.still ? 0 : t; fu.uNight.value = env.night; fu.uGlow.value = Math.min(1, U.uGlow.value);
    for (const k in w) w[k] = damp(w[k], g[k], k === 'rain' || k === 'snow' ? .9 : 1.3, dt);
    U.uCloud.value = w.cloud; U.uRain.value = w.rain; U.uSnow.value = w.snow; U.uRainbow.value = w.bow; U.uWind.value = w.wind; U.uWet.value = damp(U.uWet.value, g.rain, g.rain ? .35 : .07, dt); U.uSnowAcc.value = damp(U.uSnowAcc.value, g.snow, g.snow ? .16 : .3, dt);
    // 시간은 가까운 방향으로 흘러가며 해가 실제로 움직인다
    let d = this.hourTo - env.hour; if (d > 12) d -= 24; if (d < -12) d += 24; setSky(env.hour + d * (1 - Math.exp(-dt * 1.15)), w.over * (p.over ?? 1));
    this.open = damp(this.open, this.openTo, 2.2, dt);
    const s = this.sun, e = env; s.color.copy(e.lightCol); s.intensity = e.sunInt; s.position.copy(e.lightDir).multiplyScalar(36).add(s.target.position);
    this.hemi.color.copy(e.ambCol).lerp(WHITE, .45 * (1 - e.night)); this.hemi.groundColor.set('#a58a6c').lerp(GROUND, (1 - e.night) * (1 - Math.min(1, e.lamp * 1.4)) * .4).multiplyScalar(.5); this.hemi.intensity = .05 + e.amb * .72; this.fill.color.copy(e.ambCol).lerp(WHITE, .5 * (1 - e.night)); this.fill.intensity = e.amb * 19 * (1 - e.night * .62);
    p.scene.fog.color.copy(U.uFogCol.value); p.fogBase ??= p.scene.fog.density; p.scene.fog.density = p.fogBase * (1 + w.over * 1.6 + w.snow * 1.2);
    p.rain.visible = w.rain > .02; p.snow.visible = w.snow > .02; U.uDisc.value = 1;
    p.win.set(this.open, Math.max(w.rain, w.snow * .25), this.fogGlass ? Math.max(w.rain * .30, w.snow * .10) : 0, this.q, w.snow); p.update(dt, t, e, this.state);
    const key = [Math.round(e.hour * 4), Math.round(w.over * 6), p.id].join(); if (key !== this.envKey && (!this.envKey || (this.envWait = (this.envWait || 0) + dt) > .35)) { this.envKey = key; this.envWait = 0; U.uDisc.value = 0; const rt = this.pm.fromScene(this.envScene, .02, .1, 10); U.uDisc.value = 1; this.envRT?.dispose(); this.envRT = rt; p.scene.environment = rt.texture; } else if (this.envRT) p.scene.environment = this.envRT.texture;
    p.scene.environmentIntensity = p.env; this.r.toneMappingExposure = 1.12 + e.night * .16; this.bloom.strength = .15 + e.lamp * .07;
    // 카메라: 숨쉬듯 흔들리고, 마우스를 따라 앞뒤 사물이 서로 다르게 움직인다
    const v = this.view, c = p.cam, k = this.still ? 0 : 1; v.x = damp(v.x, this.mouse.x * k, 2.6, dt); v.y = damp(v.y, this.mouse.y * k, 2.6, dt); v.yaw = damp(v.yaw, v.yawTo, 5, dt); v.pitch = damp(v.pitch, v.pitchTo, 5, dt); v.dolly = damp(v.dolly, 0, 1.25, dt); if (Math.abs(v.zoom - v.zoomTo) > .0005) { v.zoom = damp(v.zoom, v.zoomTo, 5, dt); this.lens(); }
    this.cam.position.set(c.pos[0] + v.x * c.range[0] + Math.sin(t * .21) * .02 * k, c.pos[1] + v.y * c.range[1] + Math.sin(t * .33) * .012 * k, c.pos[2] + v.dolly * v.dolly * 1.1 * k);
    const L = new THREE.Vector3(c.look[0] + v.x * c.range[0] * .30, c.look[1] + v.y * .05, c.look[2]).sub(this.cam.position); L.applyAxisAngle(new THREE.Vector3(0, 1, 0), v.yaw); L.applyAxisAngle(new THREE.Vector3(Math.cos(v.yaw), 0, -Math.sin(v.yaw)), v.pitch); this.cam.lookAt(L.add(this.cam.position));
    // 옷장을 열면 친구 앞으로 다가간다
    this.near = damp(this.near || 0, this.peek ? 1 : 0, 3.2, dt); if (this.peek) this.peekAt = this.peek; if (this.near > .002 && this.peekAt) { const n = this.near * this.near * (3 - 2 * this.near), q = this.cam.quaternion.clone(), f = this.peekAt, tall = this.cam.aspect < 1 ? .82 : .60; this.cam.position.lerp(PK.set(f.x + v.x * .10, f.y + .16 + v.y * .03, f.z + tall), n); PC.position.copy(this.cam.position); PC.lookAt(f.x, f.y + .125, f.z); this.cam.quaternion.copy(q).slerp(PC.quaternion, n); }
    U.uFree.value.z = 0; if (fu.uBars.value > .001 || this.cine) fu.uBars.value = damp(fu.uBars.value, this.cine ? 1 : 0, 4, dt); fu.uFade.value = 1;
    if (this.cine) { const q = this.cine, u = Math.min(1, q.t += dt / q.c.dur), s = u * u * u * (u * (u * 6 - 15) + 10) * .5 + u * .5; q.p.getPoint(s, this.cam.position); const L2 = q.l.getPoint(Math.min(1, s + .015)); this.cam.position.x += Math.sin(t * .5) * .05; this.cam.position.y += Math.sin(t * .37) * .04; this.cam.lookAt(L2); if (q.c.at && !q.hit && u > q.c.at[0]) { q.hit = true; q.c.at[1](); }
      if (this.cam.position.z < -.8) U.uFree.value.set(this.cam.position.x - Math.sin(this.cam.rotation.y) * 9, this.cam.position.z - 9, 1); fu.uFade.value = Math.min(1, (1 - u) * q.c.dur / 1.4); if (u >= 1) { this.film3(false); this.view.dolly = 1; } }
    // 서랍이 열리면 풍경의 중심을 남은 화면 쪽으로 옮긴다
    if (Math.abs((this.shift || 0) - (this.shiftTo || 0)) > .5) { this.shift = damp(this.shift || 0, this.shiftTo || 0, 5, dt); this.lens(); }
    if (Math.abs((this.rise || 0) - (this.riseTo || 0)) > .5) { this.rise = damp(this.rise || 0, this.riseTo || 0, 5, dt); this.lens(); }
    this.hooks.forEach((h) => h(dt, t, e));
  }
  render() { this.r.shadowMap.needsUpdate = this.fresh || frame.id % 3 === 0; this.fresh = false; this.comp.render(); } // 그림자는 3프레임마다
  measure(ms) { if (!this.autoQ || document.hidden) return; this.fps.push(ms); if (this.fps.length < 90) return; const m = [...this.fps].sort((a, b) => a - b)[45]; this.fps = []; if (m > 30 && this.q > 0) { this.setQuality(this.q - 1); this.onQuality?.(this.q); } }
}
