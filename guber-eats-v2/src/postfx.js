/* Film finish: HDR scene, bloom, contact shadows, sun shafts, ACES, a warm grade. Grown from v1's PostFX. */
import * as THREE from 'three';
import { GLOOM, SUN } from './atmosphere.js';

const VERT = 'varying vec2 vUv; void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
const LEVELS = 5;

export class PostFX {
  constructor(renderer) {
    this.r = renderer; const type = THREE.HalfFloatType; this.rt = new THREE.WebGLRenderTarget(1, 1, { type, samples: 4 }); this.rt.depthTexture = new THREE.DepthTexture(1, 1); this.rt.depthTexture.type = THREE.UnsignedIntType;
    this.levels = Array.from({ length: LEVELS }, () => new THREE.WebGLRenderTarget(1, 1, { type, depthBuffer: false })); this.shafts = new THREE.WebGLRenderTarget(1, 1, { type, depthBuffer: false });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.quad = new THREE.Mesh(g); this.quad.frustumCulled = false; this.qs = new THREE.Scene(); this.qs.add(this.quad); this.qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const mat = (uniforms, fragmentShader) => new THREE.ShaderMaterial({ vertexShader: VERT, depthTest: false, depthWrite: false, toneMapped: false, uniforms, fragmentShader }), U = (value) => ({ value });
    this.down = mat({ tSrc: U(null), uTexel: U(new THREE.Vector2()), uFirst: U(0) }, `uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uFirst; varying vec2 vUv;
      void main() { vec2 o = uTexel; vec3 c = texture2D(tSrc, vUv).rgb * 4. + texture2D(tSrc, vUv - o).rgb + texture2D(tSrc, vUv + o).rgb + texture2D(tSrc, vUv + vec2(-o.x, o.y)).rgb + texture2D(tSrc, vUv + vec2(o.x, -o.y)).rgb; c = min(c / 8., vec3(24.));
        if (uFirst > .5) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(.85, 1.9, l); } gl_FragColor = vec4(c, 1.); }`);
    this.ray = mat({ tDepth: U(null), uSun: U(new THREE.Vector2()), uOn: U(0) }, `uniform sampler2D tDepth; uniform vec2 uSun; uniform float uOn; varying vec2 vUv;
      void main() { if (uOn < .01) { gl_FragColor = vec4(0.); return; } vec2 st = (uSun - vUv) / 28.; vec2 p = vUv + st * fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5); float s = 0.; for (int i = 0; i < 28; i++) { s += step(.99999, texture2D(tDepth, clamp(p, 0., 1.)).x) * (1. - float(i) / 40.); p += st; } gl_FragColor = vec4(vec3(s / 19.) * exp(-length(uSun - vUv) * 2.1) * uOn, 1.); }`);
    this.comp = mat({ tScene: U(null), tDepth: U(null), tRay: U(null), tB: U(null), uRes: U(new THREE.Vector2()), uNear: U(.3), uFar: U(3000), uProjY: U(1), uTime: U(0), uDash: U(0), uTrip: U(0), uTint: U(new THREE.Vector3(1, 1, 1)), uSat: U(1), uFade: U(0), tB0: U(null), tB1: U(null), tB2: U(null), tB3: U(null), tB4: U(null) }, `
      uniform sampler2D tScene, tDepth, tRay, tB0, tB1, tB2, tB3, tB4; uniform vec2 uRes; uniform float uNear, uFar, uProjY, uTime, uDash, uTrip, uSat, uFade; uniform vec3 uTint; varying vec2 vUv;
      float h12(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
      vec3 b4(sampler2D t, vec2 u, vec2 p) { return .25 * (texture2D(t, u - p).rgb + texture2D(t, u + p).rgb + texture2D(t, u + vec2(-p.x, p.y)).rgb + texture2D(t, u + vec2(p.x, -p.y)).rgb); }
      float lin(vec2 u) { float z = texture2D(tDepth, u).x * 2. - 1.; return 2. * uNear * uFar / (uFar + uNear - z * (uFar - uNear)); }
      float ao(vec2 u) { float c = lin(u); if (c > 220.) return 1.; float R = 1.7, px = min(R * uProjY * .5 * uRes.y / c, 90.), a0 = h12(gl_FragCoord.xy) * 6.2832, o = 0.;
        for (int i = 0; i < 12; i++) { float t = (float(i) + .5) / 12., a = a0 + float(i) * 2.39996, dz = c - lin(u + vec2(cos(a), sin(a)) * px * t / uRes); o += smoothstep(.04 + c * .002, .45, dz) * (1. - smoothstep(R * .8, R * 2.4, dz)); } return 1. - .62 * o / 12. * (1. - smoothstep(90., 220., c)); }
      vec3 aces(vec3 x) { return clamp((x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14), 0., 1.); }
      void main() { vec2 d = vUv - .5, px = 1. / uRes, uv = vUv + uTrip * .006 * vec2(sin(vUv.y * 11. + uTime * 2.1), cos(vUv.x * 9. + uTime * 1.7)); vec3 c = texture2D(tScene, uv).rgb; if (uTrip > .01) { vec2 o = d * .007 * uTrip * (1.2 + sin(uTime * 1.9)); c.r = texture2D(tScene, uv + o).r; c.b = texture2D(tScene, uv - o).b; } if (uDash > .01) { for (int i = 1; i < 8; i++) c += texture2D(tScene, .5 + d * (1. - float(i) * .013 * uDash)).rgb; c /= 8.; }
        c *= ao(vUv); c += (b4(tB0, vUv, px * 2.) * .35 + b4(tB1, vUv, px * 4.) * .5 + b4(tB2, vUv, px * 8.) * .7 + b4(tB3, vUv, px * 16.) * .9 + b4(tB4, vUv, px * 32.)) * .15; c += texture2D(tRay, vUv).rgb * vec3(1., .52, .22) * .26;
        c = aces(c * 1.02); float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.06 * uSat + .5 * uTrip) * uTint; c = max(c, 0.) * (1. - uFade) + uFade; if (uTrip > .01) { float a = uTrip * (.55 * sin(uTime * .9 + length(d) * 5.)); vec3 k = vec3(.57735); c = max(c * cos(a) + cross(k, c) * sin(a) + k * dot(k, c) * (1. - cos(a)), 0.); } c = mix(c, c * vec3(.98, .99, 1.04) + vec3(.008, .006, .012), 1. - smoothstep(0., .4, l)); c *= 1. - .3 * smoothstep(.35, .95, length(d * vec2(1.1, 1.)));
        c = mix(1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, c * 12.92, step(c, vec3(.0031308))); gl_FragColor = vec4(c + (h12(gl_FragCoord.xy + fract(uTime * 7.31) * 517.) - .5) * .022, 1.); }`);
  }
  /** Ease toward an era's look: [tint, saturation, faded blacks]. */
  grade([tint, sat, fade], k) { const U = this.comp.uniforms; U.uTint.value.lerp(new THREE.Vector3(...tint), k); U.uSat.value += (sat - U.uSat.value) * k; U.uFade.value += (fade - U.uFade.value) * k; }
  setSize(w, h, dpr) { const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr)); this.rt.setSize(W, H); this.comp.uniforms.uRes.value.set(W, H); this.levels.forEach((t, i) => t.setSize(Math.max(1, W >> i + 1), Math.max(1, H >> i + 1))); this.shafts.setSize(Math.max(1, W >> 2), Math.max(1, H >> 2)); }
  pass(material, target) { this.quad.material = material; this.r.setRenderTarget(target); this.r.render(this.qs, this.qc); }
  render(scene, camera, time, dash, trip = 0) {
    const r = this.r; r.setRenderTarget(this.rt); r.clear(); r.render(scene, camera); let src = this.rt; const D = this.down.uniforms, R = this.ray.uniforms, C = this.comp.uniforms;
    this.levels.forEach((t, i) => { D.tSrc.value = src.texture; D.uTexel.value.set(1 / src.width, 1 / src.height); D.uFirst.value = i ? 0 : 1; this.pass(this.down, t); src = t; });
    const s = SUN.clone().multiplyScalar(1000).add(camera.position).project(camera), ahead = camera.getWorldDirection(new THREE.Vector3()).dot(SUN); R.uSun.value.set(s.x * .5 + .5, s.y * .5 + .5); R.uOn.value = Math.max(0, Math.min(1, (ahead - 0.35) * 2.5)) * (1 - Math.min(1, GLOOM.value * 1.3)); R.tDepth.value = this.rt.depthTexture; this.pass(this.ray, this.shafts);
    C.tScene.value = this.rt.texture; C.tDepth.value = this.rt.depthTexture; C.tRay.value = this.shafts.texture; this.levels.forEach((t, i) => { C['tB' + i].value = t.texture; }); C.uNear.value = camera.near; C.uFar.value = camera.far; C.uProjY.value = camera.projectionMatrix.elements[5]; C.uTime.value = time; C.uDash.value = dash; C.uTrip.value = trip; this.pass(this.comp, null);
  }
}
