// 물가에 걸터앉아 발 담그기. 발은 Blender로 빚은 모형이고, 발끝이 수면을 지나는 순간마다 물이 튀고 물결이 번진다
import * as THREE from 'three';
import { mesh } from './props.js';
import { trouser, jacket, cotton, HIP, SEAT, KZ, EDGE } from './hanbok.js';
import { hewn, granite } from './garden.js';
import { U as W } from './glsl.js';
import { loadFood, packed, FAIR } from './bake.js';

const ND = 1600, NS = 8, V = new THREE.Vector3(), G0 = new THREE.Color(), rnd = Math.random, cl = THREE.MathUtils.clamp;
/** 발목과 발가락이 움직이는 다리. 원점은 발바닥, +y가 무릎, +z가 발끝, +x가 새끼발가락 */
async function limb(flip = false) {
  const { foot: q } = await loadFood('foot', { soft: .05 }), g = q.g.clone(); if (flip) { const P = g.attributes.position, N = g.attributes.normal, ix = g.index.array; for (let i = 0; i < P.count; i++) { P.setX(i, -P.getX(i)); N.setX(i, -N.getX(i)); } for (let i = 0; i < ix.length; i += 3) { const k = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = k; } }
  const u = { uA: { value: 0 }, uT: { value: 0 }, uWl: { value: 0 }, uM: { value: flip ? -1 : 1 }, uCa: { value: 0 }, uWc: { value: new THREE.Color('#8fc4b6') }, uTime: W.uTime }, bend = (mat, key) => { packed(mat); const pk = mat.onBeforeCompile; mat.onBeforeCompile = (s) => { pk(s); Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uA,uT,uM,uWl,uTime;varying float vY;varying vec3 vW;
      void bx(inout vec3 q,inout vec3 n,vec2 c,float a){float s=sin(a),k=cos(a);q.yz-=c;q.yz=vec2(q.y*k-q.z*s,q.y*s+q.z*k)+c;n.yz=vec2(n.y*k-n.z*s,n.y*s+n.z*k);}`).replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvec3 qP=position;{float w=smoothstep(.092,.122,position.z),i=floor(clamp((position.x*uM+.032)/.0165,0.,4.));bx(qP,objectNormal,vec2(.014,.100),uT*w*(1.-.12*i));bx(qP,objectNormal,vec2(.078,-.034),uA*(1.-smoothstep(.062,.118,position.y)));}`).replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed=qP;vW=(modelMatrix*vec4(qP,1.)).xyz;vY=vW.y;{float dp=clamp(uWl-vY,0.,.35);vec2 o=vec2(sin(vW.z*31.+uTime*2.3)+.6*sin(vW.x*47.-uTime*3.1),cos(vW.x*29.+uTime*2.0)+.6*sin(vW.z*43.+uTime*2.7))*dp*.055;transformed+=(vec4(o.x,dp*.24,o.y,0.)*modelMatrix).xyz;}');
    s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + FAIR).replace('#include <common>', `#include <common>\nvarying float vY;varying vec3 vW;uniform float uWl,uCa,uTime;uniform vec3 uWc;
      float cN(vec2 p){p=mod(p,6.28318)-250.;vec2 q=p;float c=1.,t=uTime*.55;for(int n=0;n<4;n++){float tt=t*(1.-3.5/float(n+1));q=p+vec2(cos(tt-q.x)+sin(tt+q.y),sin(tt-q.y)+cos(tt+q.x));c+=1./length(vec2(p.x/(sin(q.x+tt)/.005),p.y/(cos(q.y+tt)/.005)));}c=1.17-pow(c/4.,1.4);return clamp(pow(abs(c),8.),0.,1.6);}
      float cH(vec2 p);float cH2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cH(i),cH(i+vec2(1.,0.)),f.x),mix(cH(i+vec2(0.,1.)),cH(i+vec2(1.,1.)),f.x),f.y);}
      float cH(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}`).replace('float roughnessFactor = max(.05, texture2D(normalMap, vNormalMapUv).b);', `float roughnessFactor = max(.05, texture2D(normalMap, vNormalMapUv).b);
{float h=vY-uWl,w=smoothstep(.17,.01,h);roughnessFactor=mix(max(roughnessFactor,.52),.34,w*.75);{float m1=cH2(vW.xz*38.+vW.y*21.),m2=cH2(vW.xz*130.+vW.y*90.);diffuseColor.rgb*=mix(vec3(1.012,.985,.978),vec3(.99,1.002,1.),m1)*(.98+.04*m2);}diffuseColor.rgb*=1.-.08*w;vec2 g=vec2(vW.x*210.+vW.y*60.,vW.z*210.-vW.y*130.),i=floor(g),f=fract(g)-.5;float r=cH(i);vec2 o=(vec2(cH(i+3.),cH(i+7.))-.5)*.5;float d=1.-smoothstep(.05,.05+.26*r,length((f-o)*vec2(1.,.75)));wet=d*step(.80,r)*w*step(0.,h);roughnessFactor=mix(roughnessFactor,.04,wet);}`).replace('#include <common>', '#include <common>\nfloat wet=0.;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
{float h=vY-uWl;float c=cN(vW.xz*13.+vec2(vW.y*6.,0.));float k=h<0.?1.:.42*exp(-h*9.);totalEmissiveRadiance+=diffuseColor.rgb*c*k*uCa*vec3(1.,.97,.88);totalEmissiveRadiance+=wet*vec3(.05,.055,.06);
        // 물에 잠긴 살은 물빛을 띠고, 수면이 닿는 자리는 가늘게 빛난다
        float dp=max(0.,-h);diffuseColor.rgb*=mix(vec3(1.),uWc,1.-exp(-dp*8.5));totalEmissiveRadiance+=vec3(.5,.55,.55)*uCa*smoothstep(.009,.0,abs(h-.002))*.09;}`)
      .replace('#include <opaque_fragment>', '{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=diffuseColor.rgb*vec3(.95,.50,.40)*pow(1.-nv,2.4)*.12*(.4+uCa);}\n#include <opaque_fragment>'); }; mat.customProgramCacheKey = () => 'limb' + key; return mat; };
  const G = new THREE.Group(), skin = q.m.clone(); skin.soft = .05; skin.normalScale.setScalar(.42); skin.sheen = .14; skin.sheenColor = new THREE.Color('#ffd2c4'); skin.sheenRoughness = .55; skin.clearcoat = 0; bend(skin, flip ? 'r' : 'l'); const o = new THREE.Mesh(g, skin); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; G.add(o); G.u = u; return G;
}
export function makeDip() {
  const g = new THREE.Group(); g.visible = false; const cloth = cotton(); g.add(jacket(cloth)); const KN = new THREE.Vector3(), DR = new THREE.Vector3(), QI = new THREE.Quaternion();
  const legs = [-1, 1].map((s) => { const k = new THREE.Group(); k.position.set(s * .114, HIP + .008, KZ); g.add(k); const sh = new THREE.Group(); k.add(sh); const tr = trouser(s, cloth); g.add(tr); // 무릎이 축
    return { k, sh, tr, s, a: 0, v: 0, up: 0, p: .5, y0: null, out: 0, u: null, ws: rnd() }; });
  // 걸터앉는 돌: 물 위로 한 뼘 올라온 넓적한 돌
  const seat = new THREE.Group(), H1 = hewn(3, .09), stone = granite([1.4, .8], .25); [[-.02, 0, 1.46, 1], [-1.30, .03, 1.06, 2], [1.24, -.02, 1.02, 3]].forEach(([x, z, w]) => { const m = mesh(H1, stone, x, SEAT - .16, .085 + z, seat); m.scale.set(w, .32, (.085 - EDGE) * 2 + .04); m.castShadow = m.receiveShadow = true; });
  Promise.all([limb(), limb(true)]).then((M) => legs.forEach((l, i) => { const m = M[i]; m.position.y = -.440; m.rotation.y = Math.PI + l.s * -.13; m.scale.set(1.04, 1, 1.04); l.sh.add(m); l.u = m.u; l.u.uWl.value = water; })).catch((e) => console.error('발 모형을 불러오지 못했어요', e.message));

  // 물방울: 날아가는 쪽으로 길게 늘어나는 물알과 고운 물보라
  const q0 = new THREE.PlaneGeometry(1, 1), dg = new THREE.InstancedBufferGeometry(); dg.index = q0.index; dg.setAttribute('position', q0.attributes.position); const aP = new Float32Array(ND * 4), aV = new Float32Array(ND * 4), IP = new THREE.InstancedBufferAttribute(aP, 4).setUsage(THREE.DynamicDrawUsage), IV = new THREE.InstancedBufferAttribute(aV, 4).setUsage(THREE.DynamicDrawUsage); dg.setAttribute('aP', IP); dg.setAttribute('aV', IV); dg.instanceCount = ND;
  const uL = { value: new THREE.Color(1, 1, 1) }, uS = { value: new THREE.Color(1, 1, 1) }, drops = new THREE.Mesh(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uL, uS }, vertexShader: `attribute vec4 aP,aV;varying vec2 v;varying float vM,vL;void main(){v=position.xy*2.;vM=aV.w;vec4 m=viewMatrix*vec4(aP.xyz,1.);vec2 d=(viewMatrix*vec4(aV.xyz,0.)).xy;float sp=length(d);vec2 t=sp>.05?d/sp:vec2(0.,1.);vL=1.+min(sp*.018/max(aP.w,.002),2.6)*(1.-vM);m.xy+=(t*position.y*vL+vec2(-t.y,t.x)*position.x)*aP.w*2.;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec2 v;varying float vM,vL;uniform vec3 uL,uS;void main(){float r=dot(v,v);if(r>1.)discard;if(vM>.5){gl_FragColor=vec4(uL*1.1,exp(-r*3.2)*.13*smoothstep(1.,.5,r));return;}float z=sqrt(1.-r);float rim=pow(1.-z,2.);float hl=smoothstep(.30,.02,length(v-vec2(-.32,.42)));float lo=smoothstep(.62,.1,length(v-vec2(.22,-.46)));vec3 c=uL*(.30+.75*lo+.5*rim)+uS*hl*1.5;gl_FragColor=vec4(c,(.16+.50*rim+.45*lo+hl)*smoothstep(1.,.80,r));}` })); drops.frustumCulled = false; drops.renderOrder = 6; let di = 0;
  const drop = (x, y, z, vx, vy, vz, s, mist = 0) => { const i = (di = (di + 1) % ND) * 4; aP[i] = x; aP[i + 1] = y; aP[i + 2] = z; aP[i + 3] = s; aV[i] = vx; aV[i + 1] = vy; aV[i + 2] = vz; aV[i + 3] = mist; };
  // 물막: 발이 물을 밀어 올리며 펼쳐지는 얇은 막. 솟아오르며 손가락처럼 갈라지고 구멍이 나 흩어진다
  const sg = new THREE.PlaneGeometry(1, 1, 56, 18), sheets = Array.from({ length: NS }, () => { const u = { uL, uS, uK: { value: 1 }, uR: { value: .3 }, uH: { value: .3 }, uW: { value: 1 }, uD: { value: 0 }, uZ: { value: 0 } }, m = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, vertexShader: `uniform float uK,uR,uH,uW,uD,uZ;varying vec2 v;varying vec3 vN,vP;float h1(float x){return fract(sin(x*91.7+uZ)*4375.5);}float n1(float x){float i=floor(x),f=fract(x);return mix(h1(i),h1(i+1.),f*f*(3.-2.*f));}
      vec3 P(vec2 q){float a=(q.x-.5)*uW,f=.34+.50*n1(q.x*7.)+.52*n1(q.x*19.)+.50*n1(q.x*43.);float ed=smoothstep(0.,.16,q.x)*smoothstep(1.,.84,q.x);float R=.05+uR*(sqrt(uK)*(.55+.55*q.y*f));float H=uH*f*ed*q.y*(3.4*uK*(1.-uK*.92))-q.y*q.y*uK*uK*.10;return vec3(sin(a+uD)*R,max(H,-.03),cos(a+uD)*R);}
      void main(){v=uv;vec3 p=P(uv),b=P(uv+vec2(.02,0.)),c=P(uv+vec2(0.,.05));vN=normalize(cross(b-p,c-p)+1e-5);vec4 m=modelViewMatrix*vec4(p,1.);vP=-m.xyz;vN=normalize(normalMatrix*vN);gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec2 v;varying vec3 vN,vP;uniform vec3 uL,uS;uniform float uK,uZ;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2))+uZ)*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){float q=n(v*vec2(38.,6.))*.55+n(v*vec2(94.,22.))*.45;float th=mix(.16,1.10,pow(uK,.62))*(.34+.95*v.y);float a=smoothstep(th,th+.10,q);float ed=1.-smoothstep(th+.02,th+.16,q);vec3 V=normalize(vP),N=normalize(vN);float fr=pow(1.-abs(dot(N,V)),2.2);float sp=pow(max(0.,abs(dot(N,normalize(vec3(-.3,.8,.5))))),40.);vec3 c=uL*(.55+.9*fr+.55*ed*a)+uS*sp*1.1;gl_FragColor=vec4(c,a*(.035+.20*fr+.50*ed*ed+sp*.7)*(1.-smoothstep(.72,1.,uK))*smoothstep(0.,.08,v.y+.05));}` })); m.visible = false; m.frustumCulled = false; m.renderOrder = 5; return { m, u, k: 1, d: .5 }; }); let si = 0;
  const sheet = (x, z, yaw, r, h, w, d) => { const s = sheets[si = (si + 1) % NS]; s.k = 0; s.d = d; s.m.visible = true; s.m.position.set(x, water - .004, z); s.u.uR.value = r; s.u.uH.value = h; s.u.uW.value = w; s.u.uD.value = yaw; s.u.uZ.value = rnd() * 50; };
  let ki = 0, water = 0, t0 = 0, pool = null, now = 0;
  const wave = (x, z, p) => { W.uKicks.value[ki = (ki + 1) % 8].set(x, z, now, p); };
  const burst = (x, z, yaw, n, sp, up, wide, big) => { for (let k = 0; k < n; k++) { const a = yaw + (rnd() - .5) * wide, s = sp * (.35 + rnd() * .95), h = up * (.35 + rnd() ** .7 * .9), r = rnd() * .09; drop(x + Math.sin(a) * r, water + rnd() * .03, z + Math.cos(a) * r, Math.sin(a) * s, h, Math.cos(a) * s, 0.0019 + rnd() ** 3.4 * big); } for (let k = 0; k < n * .14; k++) { const a = yaw + (rnd() - .5) * wide; drop(x, water + .03, z, Math.sin(a) * sp * .5, up * .5 * rnd(), Math.cos(a) * sp * .5, .03 + rnd() * .05, 1); } };
  const api = {
    g, onSplash: null, get on() { return g.visible; },
    show(sc, p) { water = p.water; pool = p.pool || null; W.uKickOn.value = 1; if (pool) { pool.visible = true; pool.position.x = p.pos[0]; pool.position.z = p.pos[2]; W.uDip.value.set(p.pos[0], p.pos[2], 1); } W.uKicks.value.forEach((q) => q.set(0, 0, -99, 0)); g.position.set(p.pos[0], p.pos[1], p.pos[2]); g.rotation.y = p.yaw || 0; this.lay(sc, p); sc.add(g, drops, ...sheets.map((r) => r.m)); g.visible = drops.visible = true; t0 = 0; this.deep = false; this.sk = 0; this.bare(!!p.gaze); legs.forEach((l) => { l.a = l.v = l.up = l.out = 0; l.y0 = null; if (l.u) l.u.uWl.value = water; }); },
    /** 물만 보기: 발과 옷, 앉은 돌을 감춘다 */
    noFeet: false, bare(v) { if (this.noFeet && !v) { t0 = 0; legs.forEach((l) => { l.y0 = null; }); } this.noFeet = !!v; g.children.forEach((o) => { o.visible = !v; }); seat.visible = !v; },
    /** 물만 볼 때 화면을 누르면 손끝으로 건드린 듯 물결만 번진다 */
    ripple() { const y = g.rotation.y, d = .7 + rnd() * .5, s = (rnd() - .5) * .7; wave(g.position.x - Math.sin(y) * d + Math.cos(y) * s, g.position.z - Math.cos(y) * d - Math.sin(y) * s, .30 + rnd() * .15); },
    /** 다가가기 전에 돌부터 놓는다 */
    lay(sc, p) { seat.position.set(...p.pos); seat.rotation.y = p.yaw || 0; sc.add(seat); },
    hide() { seat.removeFromParent(); g.visible = drops.visible = false; W.uKickOn.value = 0; if (pool) pool.visible = false; W.uDip.value.z = 0; for (const s of sheets) { s.m.visible = false; s.k = 1; s.m.removeFromParent(); } aP.fill(-99); aV.fill(0); g.removeFromParent(); drops.removeFromParent(); },
    /** 발 하나를 걷어찬다. power 0~1 */
    kick(power = .8, i = this.next = 1 - (this.next ?? 0)) { if (this.noFeet) return; const l = legs[i]; if (l.up > .25) return; l.up = 1; l.p = cl(power, .2, 1); },
    /** 푹 담그기: 무릎 아래를 물속으로 내린다 */
    soak(v = !this.deep) { this.deep = !!v; return this.deep; }, deep: false, sk: 0,
    /** 양발을 번갈아 첨벙첨벙 */
    paddle(n = 6, p = .8) { this.q = n; this.qp = p; this.qt = 0; },
    update(dt, t, e) {
      if (!g.visible) return; now = W.uTime.value; t0 += dt; uL.value.copy(e.ambCol).multiplyScalar(.35 + .75 * e.amb); { const q = uL.value, k = .10 * e.sunInt; q.r += e.lightCol.r * k; q.g += e.lightCol.g * k; q.b += e.lightCol.b * k; } { const q = uL.value, l = (q.r + q.g + q.b) / 3; q.lerp(G0.setRGB(l, l, l), .62); } uS.value.copy(e.lightCol).multiplyScalar(.25 + .75 * Math.min(1, e.sunInt * .4 + e.amb * .5));
      if (this.q > 0 && (this.qt -= dt) <= 0) { this.q--; this.qt = .27; this.kick(this.qp * (.8 + rnd() * .3)); }
      const sk0 = this.sk; this.sk += (Number(this.deep) - this.sk) * (1 - Math.exp(-dt * 2.6)); if (Math.abs(this.sk - Number(this.deep)) < .002) this.sk = Number(this.deep); const sk = this.sk * this.sk * (3 - 2 * this.sk); void sk0; const c = Math.min(1, t0 / 1.1), yaw = Math.atan2(-Math.sin(g.rotation.y), -Math.cos(g.rotation.y));
      if (!this.noFeet) legs.forEach((l, i) => {
        l.up = Math.max(0, l.up - dt * 2.05); const ph = 1 - l.up, tgt = l.up > 0 ? (.16 + .26 * l.p) * (ph < .40 ? Math.sin(ph / .40 * 1.571) : Math.cos((ph - .40) / .60 * 2.15) * (ph < .88 ? 1 : .6)) : Math.sin(t * .9 + i * 1.9) * .022; l.v += ((tgt - l.a) * 460 - l.v * 26) * dt; l.a += l.v * dt; l.sh.rotation.x = (1.36 - (1 - c) * .9) * (1 - sk) + (.74 + Math.sin(t * .6 + i * 1.4) * .035) * sk + l.a * (1 - sk * .35); l.sh.rotation.z = Math.sin(t * .7 + i * 2.2) * .02 - l.s * .05;
        if (l.u) { l.u.uA.value = .16 * (1 - sk) - .40 * sk + cl(l.v * .05, -.20, .26) + Math.sin(t * .8 + i * 1.7) * .07; l.u.uT.value = -.06 - Math.max(0, Math.sin(t * .55 + i * 2.4)) ** 8 * .42 + cl(l.v * .02, -.2, .2); l.u.uWl.value = water; l.u.uCa.value = Math.min(1.5, .10 + e.sunInt * .34 + e.lamp * .16); }
        KN.copy(l.k.position); l.tr.set(KN, DR.set(0, -1, 0).applyQuaternion(l.sh.quaternion)); void QI; l.sh.updateWorldMatrix(true, false); V.set(0, -.440, .070).applyMatrix4(l.sh.matrixWorld); const y = V.y - water, vy = l.y0 === null || dt <= 0 ? 0 : (y - l.y0) / dt;
        if (c >= 1 && l.y0 !== null && Math.abs(vy) > .16) {
          const pw = cl(Math.abs(vy) / 1.5, .30, 1);
          if (l.y0 < -.012 && y >= -.012) { burst(V.x, V.z, yaw, 90 + pw * 208 | 0, 1.5 * pw + .3, 2.3 * pw + .5, 1.5, .0075); sheet(V.x, V.z, yaw, .40 * pw + .12, .34 * pw + .08, 1.9, .56); wave(V.x, V.z, .35 + .45 * pw); l.out = .9; api.onSplash?.(pw * .75, l.s); } // 발등이 물을 퍼 올린다
          else if (l.y0 > .004 && y <= .004) { burst(V.x, V.z, yaw, 120 + pw * 240 | 0, 1.1 * pw + .3, 1.75 * pw + .5, 6.28, .0090); sheet(V.x, V.z, yaw + .9, .32 * pw + .10, .30 * pw + .08, 2.6, .50); sheet(V.x, V.z, yaw - 1.0, .32 * pw + .10, .27 * pw + .08, 2.6, .55); sheet(V.x, V.z, yaw + Math.PI, .16 * pw + .06, .20 * pw + .05, 2.2, .42); wave(V.x, V.z, .55 + .45 * pw); l.out = 0; api.onSplash?.(pw, l.s); } // 내려치며 왕관처럼 튄다
        }
        // 잠긴 다리: 정강이가 수면을 지나는 자리에서 물결이 갈라진다
        if (sk > .3) { const f = cl((HIP + .008 + .78) / Math.max(.05, Math.cos(l.sh.rotation.x)), 0, .42); V.set(0, -f, 0).applyMatrix4(l.sh.matrixWorld); l.rs = (l.rs || 0) - dt * (1 + Math.min(5, Math.abs(l.v) * 1.6)); if (l.rs < 0) { l.rs = .55 + rnd() * .5; wave(V.x, V.z, .13 + Math.min(.4, Math.abs(l.v) * .10)); } if (l.up > .9 && !l.hit) { l.hit = 1; burst(V.x, V.z, yaw, 60 + l.p * 80 | 0, .7 * l.p + .2, 1.1 * l.p + .35, 6.28, .0070); sheet(V.x, V.z, yaw, .22 * l.p + .08, .16 * l.p + .05, 2.8, .45); wave(V.x, V.z, .45 + .4 * l.p); api.onSplash?.(l.p * .8, l.s); } if (l.up <= 0) l.hit = 0; }
        if (y > .02 && l.out > 0) { l.out -= dt; if (rnd() < dt * 46) drop(V.x + (rnd() - .5) * .07, V.y - .01, V.z + (rnd() - .5) * .10, 0, -.1, 0, .0022 + rnd() * .0028); } l.y0 = y;
        l.ws -= dt; if (l.ws < 0) { l.ws = .7 + rnd() * .9; wave(V.x + (rnd() - .5) * .06, V.z + .06 + rnd() * .1, .10 + rnd() * .07); }
      });
      const f = Math.exp(-dt * .9), fm = Math.exp(-dt * 4); for (let i = 0; i < ND * 4; i += 4) { if (aP[i + 1] < -90) continue; const m = aV[i + 3] > .5; aV[i + 1] -= (m ? 1.2 : 9.8) * dt; aV[i] *= m ? fm : f; aV[i + 2] *= m ? fm : f; aP[i] += aV[i] * dt; aP[i + 1] += aV[i + 1] * dt; aP[i + 2] += aV[i + 2] * dt; if (aP[i + 1] < water && aV[i + 1] < 0) { if (!m && aP[i + 3] > .0055 && rnd() < .3) wave(aP[i], aP[i + 2], .09); aP[i + 1] = -99; aV[i + 1] = 0; } } IP.needsUpdate = IV.needsUpdate = true;
      for (const s of sheets) if (s.m.visible) { s.k += dt / s.d; if (s.k >= 1) s.m.visible = false; s.u.uK.value = s.k; }
    },
  }; void mesh; return api;
}
