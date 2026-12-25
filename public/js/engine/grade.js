// 화면 명암: 깊이 버퍼로 틈새 그늘(AO)을 만들고, 마지막에 필름 톤으로 색을 다듬는다.
import * as THREE from 'three';
import { Pass, FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const VS = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class AOPass extends Pass {
  constructor(cam) {
    super(); this.cam = cam; this.rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
    const D = `uniform sampler2D tDepth;uniform mat4 uInv;uniform vec2 uRes;varying vec2 v;
      float raw(vec2 p){return texture2D(tDepth,p).r;}
      vec3 view(vec2 p){vec4 q=uInv*vec4(vec3(p,raw(p))*2.-1.,1.);return q.xyz/q.w;}`;
    this.ao = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tDepth: { value: null }, uInv: { value: new THREE.Matrix4() }, uRes: { value: new THREE.Vector2() }, uProj: { value: 1 } }, vertexShader: VS,
      fragmentShader: `${D}uniform float uProj;void main(){vec3 P=view(v);float z=-P.z;if(z>70.){gl_FragColor=vec4(1.);return;}
        vec2 e=1./uRes;vec3 l=view(v-vec2(e.x,0.)),r=view(v+vec2(e.x,0.)),d=view(v-vec2(0.,e.y)),u=view(v+vec2(0.,e.y));
        vec3 dx=abs(l.z-P.z)<abs(r.z-P.z)?P-l:r-P,dy=abs(d.z-P.z)<abs(u.z-P.z)?P-d:u-P;vec3 N=normalize(cross(dx,dy));
        float R=mix(.10,.9,smoothstep(3.,16.,z));float s=min(R*uProj/z,.16);float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283,o=0.;
        for(int i=0;i<14;i++){float f=(float(i)+.5)/14.;a+=2.39996;vec2 q=v+vec2(cos(a)*uRes.y/uRes.x,sin(a))*s*sqrt(f);vec3 w=view(q)-P;float L=max(length(w),1e-5);o+=max(dot(w/L,N)-.10,0.)*smoothstep(R*1.5,R*.4,L);}
        o=1.-clamp(o/14.*2.5,0.,.82);gl_FragColor=vec4(vec3(mix(o,1.,smoothstep(45.,70.,z))),1.);}` }));
    this.mix = new FullScreenQuad(new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { tC: { value: null }, tA: { value: this.rt.texture }, uRes: { value: new THREE.Vector2() } }, vertexShader: VS,
      fragmentShader: `uniform sampler2D tC,tA;uniform vec2 uRes;varying vec2 v;void main(){vec4 c=texture2D(tC,v);float a=0.;for(int i=-1;i<3;i++)for(int j=-1;j<3;j++)a+=texture2D(tA,v+(vec2(i,j)-.5)/uRes).r;a/=16.;if(!(a>=0.))a=1.;if(!(c.r>=0.&&c.g>=0.&&c.b>=0.&&c.r+c.g+c.b<3000.))c=vec4(0.,0.,0.,1.);
        float l=dot(c.rgb,vec3(.3,.59,.11));a=mix(a,1.,smoothstep(.8,2.,l));gl_FragColor=vec4(c.rgb*mix(vec3(a),vec3(pow(a,.82),a,pow(a,1.08)),.6),c.a);}` }));
  }
  setSize(w, h) { this.rt.setSize(w >> 1, h >> 1); this.ao.material.uniforms.uRes.value.set(w / 2, h / 2); this.mix.material.uniforms.uRes.value.set(w / 2, h / 2); }
  render(r, write, read) {
    const u = this.ao.material.uniforms; u.tDepth.value = read.depthTexture; u.uInv.value.copy(this.cam.projectionMatrixInverse); u.uProj.value = this.cam.projectionMatrix.elements[5] * .5; r.setRenderTarget(this.rt); this.ao.render(r);
    this.mix.material.uniforms.tC.value = read.texture; r.setRenderTarget(this.renderToScreen ? null : write); this.mix.render(r);
  }
}
export const filmShader = { uniforms: { tDiffuse: { value: null }, uT: { value: 0 }, uFade: { value: 1 }, uNight: { value: 0 }, uGlow: { value: 0 }, uBars: { value: 0 } }, vertexShader: VS,
  fragmentShader: `uniform sampler2D tDiffuse;uniform float uT,uFade,uNight,uGlow,uBars;varying vec2 v;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){vec2 q=v-.5;float r2=dot(q,q);vec3 c;c.r=texture2D(tDiffuse,v+q*r2*.0024).r;c.g=texture2D(tDiffuse,v).g;c.b=texture2D(tDiffuse,v-q*r2*.0024).b;
      // 어두운 곳은 깊게, 밝은 곳은 부드럽게 눕히는 S자 곡선
      float l=dot(c,vec3(.3,.59,.11));float s=l*l*(3.-2.*l);float k=mix(.52,.34,uNight);float nl=mix(l,s,k)*mix(.985,1.03,uNight);c*=nl/max(l,.001);
      c=mix(vec3(nl),c,mix(1.19,1.10,uNight));vec3 sh=mix(vec3(-.012,.004,.018),vec3(-.004,.0,.016),uNight),hi=mix(vec3(.014,.006,-.010),vec3(.018,.004,-.012),uGlow);
      c+=sh*(1.-smoothstep(0.,.5,nl))*smoothstep(0.,.06,nl)+hi*smoothstep(.45,1.,nl);c*=1.-r2*.44;c+=(h(gl_FragCoord.xy+fract(uT)*61.)-.5)*.024*(1.-nl*.6);
      c*=1.-step(.5-.062,abs(q.y))*uBars;gl_FragColor=vec4(c*uFade,1.);}` };
