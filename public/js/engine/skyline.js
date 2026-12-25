// 바닷가 도시와 현수교. 건물마다 평면·꼭대기 모양이 다르고, 층과 창틀과 발코니는 실제 치수(미터)로 그린다
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { U } from './glsl.js';
import { outdoor } from './materials.js';
import { std, mesh, inst } from './props.js';

const C = new THREE.Color();
/** 외벽 재질: uv는 미터(둘레, 높이), aF = (외벽 종류, 씨앗, 층 높이, 창 너비) */
export function facade() {
  const m = outdoor(std('#ffffff', .72, 0, { vertexColors: true }), { snow: .7, fx: `if(abs(vWn.y)<.6){
    float ty=vF.x,sd=vF.y;vec2 g=vUm/vec2(vF.w,vF.z);vec2 id=floor(g),q=fract(g);vec2 fw=clamp(fwidth(g),.0001,1.);float far=smoothstep(.22,.75,max(fw.x,fw.y));
    vec3 vd=normalize(vWp-cameraPosition),rf=reflect(vd,normalize(vWn));vec3 skyc=mix(uHor,uTop,smoothstep(-.02,.55,rf.y));skyc=mix(skyc*.45,skyc,smoothstep(-.12,.03,rf.y+(h21(id+sd)-.5)*.03));
    float fr=.34+.66*pow(1.-clamp(dot(-vd,normalize(vWn)),0.,1.),3.);float r=h21(id+sd*97.),r2=h21(vec2(floor(id.x/3.),id.y)+sd*31.);
    float w=0.;vec3 wall=diffuseColor.rgb;
    if(ty<.5){ // 유리 커튼월: 층마다 가는 띠, 촘촘한 창틀
      float mu=smoothstep(.05+fw.x,.05,q.x)+smoothstep(.95-fw.x,.95,q.x);float sl=smoothstep(.20+fw.y,.20,q.y);w=(1.-min(1.,mu))*(1.-sl);wall*=mix(.9,1.12,sl);
    }else if(ty<1.5){ // 아파트: 발코니 난간과 깊은 그림자
      float pier=step(.80,fract(g.x*.25+.02));float band=smoothstep(.34+fw.y,.34,q.y);float mu=smoothstep(.06+fw.x,.06,q.x);w=(1.-band)*(1.-pier)*(1.-mu*.8)*smoothstep(.98,.94-fw.y,q.y);
      wall*=1.-.20*band*(1.-pier)*smoothstep(.10,.34,q.y);wall=mix(wall,wall*vec3(.55,.60,.66),(1.-pier)*smoothstep(.94-fw.y,.99,q.y)*.7);
    }else{ // 상가: 넓은 창과 1·2층 간판
      float a=smoothstep(.10,.10+fw.x,q.x)*smoothstep(.90,.90-fw.x,q.x),b=smoothstep(.24,.24+fw.y,q.y)*smoothstep(.86,.86-fw.y,q.y);w=a*b;
      if(vUm.y<vF.z*2.){float s=smoothstep(.72,.74,q.y);vec3 sg=.5+.5*cos(6.28*(h21(vec2(floor(g.x*.5),id.y)+sd*13.)+vec3(0.,.33,.67)));sg=mix(sg,vec3(.95,.92,.86),.45);wall=mix(wall,sg*.8,s);gSg=s*(.4+.6*r2);w*=1.-s;}
    }
    float avg=ty<.5?.70:ty<1.5?.44:.48;w=mix(w,avg,far);
    vec3 glass=mix(vec3(.05,.08,.10)+wall*.10,skyc,fr*.62);glass=mix(glass,vec3(.62,.60,.55)*(.3+.5*uHor),step(.72,r)*.28*(1.-far));
    diffuseColor.rgb=mix(wall,glass,w);diffuseColor.rgb*=1.-.22*smoothstep(26.,0.,vUm.y)*step(ty,1.5);gWin=w*.75;
    float on=step(ty<.5?.60:.52,mix(r2,r,.55)+.0);vec3 lc=mix(vec3(1.,.70,.40),vec3(.93,.95,1.),step(.70,h21(id.yx+sd*7.)));gFe=lc*w*mix(on*(.30+.8*r),.30,far)*(ty<.5?.75:1.);gFe+=diffuseColor.rgb*gSg*1.6;}` });
  const obc = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { obc(s, r);
    s.vertexShader = 'attribute vec4 aF;attribute vec2 aUm;varying vec4 vF;varying vec2 vUm;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=aF;vUm=aUm;');
    s.fragmentShader = 'varying vec4 vF;varying vec2 vUm;vec3 gFe=vec3(0.);float gSg=0.;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=gFe*smoothstep(.12,.7,uNight);'); };
  m.customProgramCacheKey = () => 'facade'; return m;
}
/** 평면 모양: 둥근 네모(p 큼) ~ 타원(p=2), 세 잎(l>0) */
const plan = (w, d, p, l = 0, n = 40) => [...Array(n)].map((_, i) => { const a = i / n * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (Math.abs(c) ** p + Math.abs(s) ** p) ** (-1 / p) * (1 + l * Math.cos(a * 3)); return [c * k * w / 2, s * k * d / 2]; });
export class City {
  constructor() { this.v = []; this.n = []; this.u = []; this.f = []; this.c = []; this.i = []; }
  /** 기둥꼴 덩어리 하나. top(x,z): 꼭대기 높이, sm: 둥글게 이어지는 벽 */
  mass(x, y, z, ry, pts, top, col, F, base = 0, taper = 0) {
    const N = pts.length, cs = Math.cos(ry), sn = Math.sin(ry), W = (p) => [x + p[0] * cs + p[1] * sn, z - p[0] * sn + p[1] * cs], cl = C.set(col).toArray(), per = [0]; for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; per.push(per[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
    const nr = pts.map((_, i) => { const a = pts[(i + N - 1) % N], b = pts[(i + 1) % N], q = [b[1] - a[1], -(b[0] - a[0])], l = Math.hypot(...q) || 1; return [(q[0] * cs + q[1] * sn) / l, (-q[0] * sn + q[1] * cs) / l]; });
    const push = (p, h, nn, u) => { this.v.push(p[0], y + h, p[1]); this.n.push(...nn); this.u.push(u, h - base); this.f.push(...F); this.c.push(...cl); };
    const flat = N <= 8; for (let i = 0; i < N; i++) { const j = (i + 1) % N, a = pts[i], b = pts[j], s = this.v.length / 3, na = flat ? (() => { const q = [b[1] - a[1], -(b[0] - a[0])], l = Math.hypot(...q); return [(q[0] * cs + q[1] * sn) / l, 0, (-q[0] * sn + q[1] * cs) / l]; })() : [nr[i][0], 0, nr[i][1]], nb = flat ? na : [nr[j][0], 0, nr[j][1]], ta = [a[0] * (1 - taper), a[1] * (1 - taper)], tb = [b[0] * (1 - taper), b[1] * (1 - taper)];
      push(W(a), base, na, per[i]); push(W(b), base, nb, per[i + 1]); push(W(tb), top(...b), nb, per[i + 1]); push(W(ta), top(...a), na, per[i]); this.i.push(s, s + 2, s + 1, s, s + 3, s + 2); }
    C.set(col).multiplyScalar(.42).toArray(cl); const s = this.v.length / 3, sc = 1 - taper; push(W([0, 0]), top(0, 0), [0, 1, 0], 0); pts.forEach((p) => push(W([p[0] * sc, p[1] * sc]), top(...p), [0, 1, 0], 0)); for (let i = 0; i < N; i++) this.i.push(s, s + 1 + (i + 1) % N, s + 1 + i);
  }
  /** 해운대 마린시티 같은 초고층: 휘어 잘린 꼭대기 */
  sail(x, y, z, ry, w, h, col, sd) { const p = plan(w, w * .62, 2.6), F = [0, sd, 3.5, 1.7]; this.mass(x, y, z, ry, p, () => h * .95, col, F, 0, .10); this.mass(x, y, z, ry, plan(w * .74, w * .46, 2.6), () => h, '#dfe5e8', [0, sd, 3.5, 1.7], h * .95); this.mass(x, y, z, ry, plan(w * .2, w * .2, 2, 0, 12), () => h + 9, '#9aa5ab', [1, 0, 9, 9], h); this.mass(x, y, z, ry, plan(w * .82, w * .74, 3.2), () => h * .88, col, [0, sd + .3, 3.5, 1.7], 0, .08); this.mass(x, y, z, ry, plan(w * 1.7, w * 1.4, 6), () => 15, '#c9c4ba', [2, sd, 5, 6]); }
  /** 세 잎 평면의 주상복합 */
  tri(x, y, z, ry, w, h, col, sd) { this.mass(x, y, z, ry, plan(w, w, 2, .17, 54), () => h * .93, col, [0, sd, 3.4, 1.6]); this.mass(x, y, z, ry, plan(w * .72, w * .72, 2, .15, 36), () => h, '#e4e8ea', [0, sd + .5, 3.4, 1.6], h * .93); this.mass(x, y, z, ry, plan(w * .30, w * .30, 2, 0, 16), () => h + 7, '#aab3b8', [1, 0, 7, 3], h); this.mass(x, y, z, ry, plan(w * 1.6, w * 1.3, 6), () => 18, '#d8d2c6', [2, sd, 5, 6]); }
  /** 판상형 아파트 */
  slab(x, y, z, ry, w, d, h, col, sd) { const q = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]; this.mass(x, y, z, ry, q, () => h, col, [1, sd, 2.95, 2.4]); for (const s of [-1, 1]) this.mass(x + Math.cos(ry) * s * w * .25, y, z - Math.sin(ry) * s * w * .25, ry, [[-3, -d / 2 - .8], [3, -d / 2 - .8], [3, d / 2 + .8], [-3, d / 2 + .8]], () => h + 5.5, C.set(col).multiplyScalar(.80).getStyle(), [1, sd, 2.95, 40]); }
  /** 해변 앞 상가·호텔 */
  shop(x, y, z, ry, w, d, h, col, sd) { const b = (a, c) => [[-a / 2, -c / 2], [a / 2, -c / 2], [a / 2, c / 2], [-a / 2, c / 2]]; this.mass(x, y, z, ry, b(w, d), () => h, col, [2, sd, 3.8, 3 + sd % 1 * 2.4]); this.mass(x, y, z, ry, b(w * .4, d * .4), () => h + 4, '#b8b4ac', [1, sd, 40, 40], h); this.mass(x, y, z, ry, b(w + .7, d + .7), () => h + .9, '#efece4', [1, sd, 40, 40], h - .3); }
  done(parent) { const g = new THREE.BufferGeometry(), A = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); A('position', this.v, 3); A('normal', this.n, 3); A('aUm', this.u, 2); A('aF', this.f, 4); A('color', this.c, 3); g.setIndex(this.i); const m = facade(); m.side = THREE.DoubleSide; return mesh(g, m, 0, 0, 0, parent, false); }
}

/** 광안대교: 복층 트러스 상판, 문형 주탑, 두 줄 주케이블과 행어, 앵커리지, 접속교 */
export function gwangan(parent, { x, y, z, ry, len = 1700 }) {
  const br = new THREE.Group(); br.position.set(x, y, z); br.rotation.y = ry; parent.add(br);
  const TX = 250, SIDE = 145, DY = 31, TD = 9, TH = 118, HW = 12.5, B = new THREE.BoxGeometry(1, 1, 1);
  const steel = outdoor(std('#ffffff', .48, .15)), W = '#dfe5e6', S = '#aebbc0', G = '#7f8c92', K = '#c2bdb1', L = [], add = (px, py, pz, sx, sy, sz, c = W, rz = 0, rx = 0) => L.push([px, py, pz, sx, sy, sz, 0, rx, rz, c]);
  // 상판 두 장, 현재(위아래 4줄), 사재, 수직재, 가로보
  add(0, DY, 0, len, .9, HW * 2, '#8b979c'); add(0, DY - TD, 0, len, .9, HW * 2, '#79868c');
  for (const s of [-1, 1]) { add(0, DY + .3, s * HW, len, 1.5, 1.1); add(0, DY - TD - .2, s * HW, len, 1.4, 1.1); add(0, DY + 1.9, s * (HW - .1), len, .18, .18, S); add(0, DY + 1.3, s * (HW - .1), len, .14, .14, S);
    const st = 11, n = Math.floor(len / st), a = Math.atan2(TD, st), dl = Math.hypot(TD, st); for (let i = 0; i < n; i++) { const px = -len / 2 + (i + .5) * st; add(px, DY - TD / 2, s * HW, dl, .72, .62, W, i % 2 ? a : -a); add(px - st / 2, DY - TD / 2, s * HW, .5, TD, .5, S); } }
  for (let i = 0; i < len / 22; i++) add(-len / 2 + i * 22, DY - TD - 1.2, 0, 1, 1.6, HW * 2 + 2, G);
  // 주탑: 위로 갈수록 가늘어지고 안쪽으로 살짝 기운 두 다리와 가로보
  const leg = new THREE.CylinderGeometry(.5, .5, 1, 4, 1).rotateY(Math.PI / 4), lp = leg.attributes.position; for (let i = 0; i < lp.count; i++) { const u = lp.getY(i) + .5, k = 1.4142 * (1 - .30 * u); lp.setXYZ(i, lp.getX(i) * k * 7.4, lp.getY(i) * TH, lp.getZ(i) * k * 6); } leg.computeVertexNormals();
  const towers = []; for (const t of [-TX, TX]) { for (const s of [-1, 1]) { const g = leg.clone().toNonIndexed(); g.rotateX(-s * .022).translate(t, TH / 2, s * (HW + 5)); g.computeVertexNormals(); towers.push(g);
      add(t, 1.5, s * (HW + 5), 21, 13, 17, K); }
    add(t, 1, 0, 19, 9, HW * 2 + 10, K); add(t, 7.6, 0, 24, 1.2, HW * 2 + 32, '#d2cdc1');
    for (const [h, d] of [[DY - TD - 5, 6], [DY + 33, 5.6], [TH - 23, 5], [TH - 4, 5.4]]) { add(t, h, 0, 5.4, d, HW * 2 + 9, W); add(t, h - d / 2 - .4, 0, 5.8, .8, HW * 2 + 6, S); }
    for (const s of [-1, 1]) { add(t, TH + 1.2, s * (HW + 3.6), 7, 2.6, 5, S); add(t, TH + 5, s * (HW + 3.6), .4, 6, .4, S); } }
  mesh(mergeGeometries(towers), outdoor(std(W, .5, .1)), 0, 0, 0, br, false);
  // 앵커리지: 케이블을 붙드는 큰 콘크리트 덩어리
  for (const s of [-1, 1]) { const ax = s * (TX + SIDE); add(ax, 6, 0, 46, 22, HW * 2 + 20, K); add(ax - s * 5, 19, 0, 26, 12, HW * 2 + 14, '#b3aea2'); add(ax, 17.4, 0, 48, .9, HW * 2 + 21, '#d6d1c6'); }
  // 접속교 교각: 위가 벌어진 T자
  for (let px = -len / 2 + 20; px < len / 2; px += 58) if (Math.abs(px) > TX + SIDE + 34) { for (const s of [-1, 1]) add(px, (DY - TD) / 2 - 2, s * 8, 4.6, DY - TD, 4.6, K); add(px, DY - TD - 3, 0, 5.4, 3.4, HW * 2 + 1, K); add(px, 0, 0, 13, 5, HW * 2 + 6, '#a8a397'); }
  // 가로등
  for (let px = -len / 2; px < len / 2; px += 33) for (const s of [-1, 1]) add(px, DY + 5, s * (HW - .6), .22, 8.6, .22, S);
  inst(B, steel, L, br);
  // 케이블: 가운데는 포물선, 옆은 앵커리지까지 거의 곧게
  const low = DY + 6, cy = (q) => { const a = Math.abs(q); if (a <= TX) return low + (TH - low) * (a / TX) ** 2; const u = (a - TX) / SIDE; return TH + (22 - TH) * u - 9 * 4 * u * (1 - u) * .5; };
  // 밤이면 케이블과 행어, 상판을 따라 색이 흐른다
  const led = (kind) => new THREE.ShaderMaterial({ uniforms: { ...U }, vertexShader: `varying vec3 vP;varying float vF;varying vec3 vN;void main(){vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      #endif
      vP=p.xyz;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*p;vF=-m.z;gl_Position=projectionMatrix*m;}`,
    fragmentShader: `varying vec3 vP;varying float vF;varying vec3 vN;uniform float uTime,uNight;uniform vec3 uFogCol,uHor,uTop;void main(){float t=uTime*.16,x=vP.x*.0085;
      vec3 a=mix(vec3(.16,.46,1.),vec3(.55,.30,1.),.5+.5*sin(x*1.3-t*1.6));a=mix(a,vec3(1.,.36,.62),smoothstep(.2,1.,sin(x*.8+t)));a=mix(a,vec3(.25,.95,.95),smoothstep(.3,1.,sin(x*1.9-t*.7+2.)));
      ${kind === 'hang' ? 'float w=smoothstep(.25,1.,sin(vP.x*.05-uTime*.55+vP.y*.03));a*=.16+.95*w;' : kind === 'deck' ? 'a=mix(vec3(1.,.80,.50),a,.30)*.9;' : 'a*=1.35;'}
      vec3 day=mix(uHor,vec3(.80,.85,.87),.5)*(.30+.55*clamp(vN.y*.5+.5,0.,1.));vec3 c=mix(day,a*1.7,smoothstep(.2,.8,uNight));gl_FragColor=vec4(mix(uFogCol,c,exp(-vF*.0004)),1.);}` });
  const cab = led('cable'), hangM = led('hang'), H = [], cz = HW + 2.8; for (const s of [-1, 1]) { for (const [a, b, n] of [[-TX - SIDE, -TX, 24], [-TX, TX, 90], [TX, TX + SIDE, 24]]) { const pts = [...Array(n + 1)].map((_, i) => { const q = a + (b - a) * i / n; return new THREE.Vector3(q, cy(q), s * cz); }); br.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n, .78, 7), cab)); }
    for (let q = -TX - SIDE + 24; q < TX + SIDE - 20; q += 10) { if (Math.abs(Math.abs(q) - TX) < 5) continue; const h = cy(q); if (h - DY > 2.5) H.push([q, (h + DY) / 2, s * cz, .30, h - DY, .30]); } add; }
  inst(B, hangM, H, br); inst(B, led('deck'), [[0, DY + 1.25, HW + .7, len, .5, .3], [0, DY - TD - .9, HW + .7, len, .32, .3], [0, DY + 1.25, -HW - .7, len, .5, .3]], br);
  // 두 층을 오가는 차량 불빛
  const N = 150, cp = new Float32Array(N * 3), cs = new Float32Array(N); for (let i = 0; i < N; i++) { const up = i % 2; cp.set([Math.random() * len, up ? DY + 1.7 : DY - TD + 1.6, 3 + (i % 3) * 3.2], i * 3); cs[i] = (up ? 1 : -1) * (15 + Math.random() * 8); }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cg.setAttribute('aV', new THREE.BufferAttribute(cs, 1));
  const cars = new THREE.Points(cg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...U }, vertexShader: `attribute float aV;uniform float uTime;varying float vD;void main(){vec3 p=position;p.x=mod(p.x+uTime*aV,${len.toFixed(1)})-${(len / 2).toFixed(1)};vD=aV;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=2.4;}`, fragmentShader: 'uniform float uNight;varying float vD;void main(){vec3 c=vD>0.?vec3(1.,.93,.78):vec3(1.,.18,.12);gl_FragColor=vec4(c*1.9,smoothstep(.15,.6,uNight));}' })); cars.frustumCulled = false; br.add(cars);
  // 주탑을 비추는 조명
  const glow = new THREE.Mesh(mergeGeometries([-TX, TX].flatMap((t) => [-1, 1].map((s) => new THREE.PlaneGeometry(9, TH - 8).translate(t, TH / 2 + 5, s * (HW + 5) + 4.6)))), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U }, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vU;uniform float uNight,uTime;void main(){float e=smoothstep(0.,.4,vU.x)*smoothstep(1.,.6,vU.x);vec3 c=mix(vec3(.35,.5,1.),vec3(.8,.4,.9),.5+.5*sin(uTime*.13));gl_FragColor=vec4(c*e*(.12+.42*pow(clamp(1.-vU.y,0.,1.),1.6)),1.)*smoothstep(.2,.8,uNight);}' })); br.add(glow);
  return br;
}
