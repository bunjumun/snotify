/* The Scioto: a flat mirror of the city, broken by moving ripples. The mirror is a second, smaller render from below the surface. */
import * as THREE from 'three';
import { ATMOS_GLSL, GLOOM } from './atmosphere.js';
import { Config } from './config.js';
import { pairs } from './util.js';

const NEAR = 520; // metres from the water at which the mirror stops being worth its cost

export class River {
  constructor() {
    this.cells = []; this.group = new THREE.Group();
    this.target = new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, samples: 0 }); this.matrix = new THREE.Matrix4(); this.cam = new THREE.PerspectiveCamera();
    this.uniforms = { tMirror: { value: this.target.texture }, uMatrix: { value: this.matrix }, uTime: { value: 0 }, uMirror: { value: 0 }, uGloom: GLOOM };
    this.material = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: this.uniforms,
      vertexShader: 'uniform mat4 uMatrix; varying vec4 vM; varying vec3 vP; void main() { vP = position; vM = uMatrix * vec4(position, 1.); gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: `uniform sampler2D tMirror; uniform float uTime, uMirror, uGloom; varying vec4 vM; varying vec3 vP; ${ATMOS_GLSL}
        float wave(vec2 p) { return aNoise(p * vec2(.16, .5) + uTime * vec2(.05, .32)) * .9 + aNoise(p * vec2(.7, 1.7) - uTime * vec2(.2, .45)) * .42 + aNoise(p * 3.6 + uTime * .8) * .13; }
        void main() {
          vec3 v = vP - cameraPosition; float d = length(v); v /= d; float e = .06 + d * .0016, w0 = wave(vP.xz), sharp = 1. / (1. + d * .006);
          vec2 g = vec2(wave(vP.xz + vec2(e, 0.)) - w0, wave(vP.xz + vec2(0., e)) - w0) / e; vec3 n = normalize(vec3(-g.x * .085 * sharp, 1., -g.y * .085 * sharp));
          vec3 r = reflect(v, n); r.y = abs(r.y) + .01; vec3 sky = overcast(skyColor(normalize(r), uTime, 0.), r, uGloom);
          vec2 uv = vM.xy / vM.w + n.xz * vec2(.55, 1.1) * (.35 + .65 * sharp); vec3 mir = mix(sky, texture2D(tMirror, clamp(uv, .002, .998)).rgb, uMirror);
          float f = .04 + .96 * pow(1. - max(dot(-v, n), 0.), 4.); vec3 deep = mix(vec3(.055, .060, .045), vec3(.10, .085, .055), aNoise(vP.xz * .02));
          vec3 c = mix(deep, min(mir, vec3(9.)), clamp(f * 1.1, 0., .94)); gl_FragColor = vec4(mix(c, overcast(hazeColor(v), v, uGloom), hazeAmount(d, cameraPosition.y, v.y)), 1.);
        }` });
    const spare = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)), this.material); spare.frustumCulled = false; this.group.add(spare); // so the shader is ready before the first water arrives
  }
  add(tiles) {
    const pos = [], y = Config.waterY;
    for (const t of tiles) for (const rings of t.water || []) {
      const R = rings.map((r) => pairs(r).map(([x, z]) => new THREE.Vector2(x, z))), all = R.flat(); this.cells.push(all[0].clone(), all[all.length >> 1].clone());
      for (const f of THREE.ShapeUtils.triangulateShape(R[0], R.slice(1))) for (const i of f) pos.push(all[i].x, y, all[i].y);
    }
    if (!pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); this.group.add(new THREE.Mesh(g, this.material));
  }
  setSize(w, h, k) { this.scale = k; if (k) this.target.setSize(Math.max(2, Math.round(w * k)), Math.max(2, Math.round(h * k))); }
  render(renderer, scene, camera, time, hide) {
    this.uniforms.uTime.value = time; const p = camera.position, near = this.scale > 0 && this.cells.some((c) => Math.hypot(c.x - p.x, c.y - p.z) < NEAR); this.uniforms.uMirror.value = near ? 1 : 0; if (!near) return;
    const y = Config.waterY, c = this.cam, fwd = camera.getWorldDirection(new THREE.Vector3()), up = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    c.position.set(p.x, 2 * y - p.y, p.z); c.up.set(up.x, -up.y, up.z); c.lookAt(c.position.x + fwd.x, c.position.y - fwd.y, c.position.z + fwd.z); c.updateMatrixWorld(); c.projectionMatrix.copy(camera.projectionMatrix);
    // lookAt rebuilds a right-handed view, so the picture comes out mirrored left to right; the matrix below samples it the same way
    this.matrix.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; hide.forEach((o) => { o.visible = false; }); this.group.visible = false;
    renderer.setRenderTarget(this.target); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(null);
    // no clip plane needed: nothing in the city sits below the water line
    renderer.shadowMap.autoUpdate = auto; hide.forEach((o) => { o.visible = true; }); this.group.visible = true;
  }
}
