/* One sunset for everything: sky, haze and the light that reaches every surface agree because they share this file. */
import * as THREE from 'three';
import { Config } from './config.js';

export const SUN = new THREE.Vector3(...Config.sun).normalize();
const v3 = (v) => `vec3(${v.x.toFixed(5)}, ${v.y.toFixed(5)}, ${v.z.toFixed(5)})`;

/** How overcast it is, shared by the sky and the river. Everything else hears it through the fog: colour is (gloom, snow, wet), density is extra haze. weather-view.js sets them all. */
export const GLOOM = { value: 0 };

export const ATMOS_GLSL = `
const vec3 SUN = ${v3(SUN)};
float aHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float aNoise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(aHash(i), aHash(i + vec2(1, 0)), f.x), mix(aHash(i + vec2(0, 1)), aHash(i + vec2(1, 1)), f.x), f.y); }
float aFbm(vec2 p) { float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a * aNoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= .5; } return s; }
/* Haze colour looking along d: gold toward the sun, mauve away from it. */
vec3 hazeColor(vec3 d) {
  float s = max(dot(normalize(vec3(d.x, d.y * .6, d.z)), SUN), 0.);
  return mix(vec3(.205, .185, .27), vec3(.60, .29, .14), .10 + .90 * pow(s, 2.)) + vec3(1.0, .50, .16) * pow(s, 14.) * .34;
}
/* Exponential haze that thins with height, integrated along the view ray. */
float hazeAmount(float dist, float y0, float dy) {
  const float D = .00088, B = .012; float t = B * dy * dist; float k = abs(t) > 1e-3 ? (1. - exp(-t)) / t : 1.;
  return 1. - exp(-D * dist * exp(-B * max(y0, 0.)) * k);
}
/** Under cloud the sunset turns to one flat cold grey. */
vec3 overcast(vec3 c, vec3 d, float g) { return mix(c, vec3(.215, .22, .265) * (.85 + .3 * smoothstep(-.1, .5, d.y)), g); }
vec3 skyColor(vec3 d, float time, float clouds) {
  float h = max(d.y, 0.), s = max(dot(d, SUN), 0.);
  vec3 c = mix(hazeColor(d), vec3(.23, .205, .35), smoothstep(0., .30, h)); c = mix(c, vec3(.065, .095, .22), smoothstep(.18, .85, h));
  c += vec3(1., .52, .2) * (pow(s, 7.) * .14 + pow(s, 60.) * .7);
  if (clouds > .5 && d.y > .004) {
    vec2 p = d.xz / (d.y + .11) * 1.05 + time * .0022; float n = aFbm(p * vec2(1., 1.5)), lit = aFbm(p * vec2(1., 1.5) + SUN.xz * .16);
    float cover = smoothstep(.44, .74, n) * smoothstep(.004, .10, d.y); float edge = clamp((n - lit) * 5. + .45, 0., 1.);
    vec3 cc = mix(vec3(.17, .13, .21), mix(vec3(.74, .33, .27), vec3(1.6, .80, .34), pow(s, 3.)), edge); c = mix(c, cc, cover * .86);
  }
  return c + vec3(26., 15., 6.) * smoothstep(.99955, .99985, dot(d, SUN));
}`;

/** Replace Three's fog with the haze above, for every built-in material at once. Call before any material compiles. */
export function installHaze() {
  const C = THREE.ShaderChunk;
  C.fog_pars_vertex = '#ifdef USE_FOG\n varying vec3 vHazeView;\n#endif';
  C.fog_vertex = '#ifdef USE_FOG\n vHazeView = mvPosition.xyz;\n#endif';
  C.fog_pars_fragment = `#ifdef USE_FOG\n varying vec3 vHazeView; uniform vec3 fogColor; uniform float fogDensity;\n${ATMOS_GLSL}\n#endif`;
  C.fog_fragment = `#ifdef USE_FOG
    float hzD = length(vHazeView); vec3 hzW = (vec4(vHazeView / hzD, 0.) * viewMatrix).xyz;
    gl_FragColor.rgb = mix(gl_FragColor.rgb, overcast(hazeColor(hzW), hzW, fogColor.r), hazeAmount(hzD * (1. + fogDensity), cameraPosition.y, hzW.y));
  #endif`;
  /* Snow settles in patches on what faces up, less on the road. Rain darkens it and makes it shine. */
  /* The reflections were made at sunset. Under cloud they lose the sun and its colour. */
  C.lights_fragment_maps += `\n#if defined(USE_FOG) && defined(RE_IndirectSpecular)
    radiance = mix(radiance, vec3(.3, .31, .36) * min(1., .4 + dot(radiance, vec3(.4))), fogColor.r);
  #endif`;
  C.normal_fragment_maps += `\n#if defined(USE_FOG) && defined(STANDARD)
    if (fogColor.g + fogColor.b > .002) {
      float wxUp = smoothstep(.6, .92, dot(normal, (viewMatrix * vec4(0., 1., 0., 0.)).xyz)); vec3 wxP = cameraPosition + (vec4(vHazeView, 0.) * viewMatrix).xyz; float wxN = aNoise(wxP.xz * .45) * .65 + aNoise(wxP.xz * 1.9) * .35;
      float wxWet = fogColor.b * wxUp; diffuseColor.rgb *= 1. - .42 * wxWet; roughnessFactor = mix(roughnessFactor, .24 + .3 * wxN, wxWet * .9);
      float wxSnow = wxUp * smoothstep(1. - fogColor.g, 1.35 - fogColor.g, wxN + .3 * fogColor.g) * (wxP.y < .05 ? .6 : 1.); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8, .83, .9), wxSnow); roughnessFactor = mix(roughnessFactor, .9, wxSnow);
    }
  #endif`;
}

export function buildSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uTime: { value: 0 }, uClouds: { value: 1 }, uGloom: GLOOM },
    vertexShader: 'varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(modelViewMatrix)) * vec4(position, 1.); gl_Position = p.xyww; }',
    fragmentShader: `varying vec3 vD; uniform float uTime, uClouds, uGloom; ${ATMOS_GLSL}\nvoid main() { vec3 d = normalize(vD); gl_FragColor = vec4(overcast(min(skyColor(d, uTime, uClouds), vec3(mix(40., 1.2, min(1., uGloom * 1.5)))), d, uGloom * .96), 1.); }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), mat); sky.frustumCulled = false; sky.renderOrder = -10; return sky;
}

export function buildLights(scene, renderer) {
  const sun = new THREE.DirectionalLight(0xff9f58, 5.6), S = Config.shadow; sun.castShadow = true; sun.shadow.mapSize.set(S.size, S.size);
  Object.assign(sun.shadow.camera, { left: -S.extent, right: S.extent, top: S.extent, bottom: -S.extent, near: 1, far: S.depth * 1.5 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.12;
  scene.add(sun, sun.target, new THREE.HemisphereLight(0x9aa0ba, 0x5e4632, 0.62));
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), sky = buildSky(); es.add(sky);
  scene.environment = pm.fromScene(es, 0.01, 0.1, 100).texture; scene.environmentIntensity = 0.75; sky.geometry.dispose(); pm.dispose();
  return sun;
}

/** Keep the shadow box ahead of the camera, moved in whole texels so edges do not crawl. */
export function followSun(sun, x, z, heading) {
  const S = Config.shadow, texel = S.extent * 2 / sun.shadow.mapSize.x, right = new THREE.Vector3(0, 1, 0).cross(SUN).normalize(), up = SUN.clone().cross(right);
  const c = new THREE.Vector3(x + Math.sin(heading) * S.extent * 0.55, 0, z + Math.cos(heading) * S.extent * 0.55), snap = (v) => Math.round(v / texel) * texel;
  const t = right.clone().multiplyScalar(snap(c.dot(right))).addScaledVector(up, snap(c.dot(up))).addScaledVector(SUN, c.dot(SUN));
  sun.target.position.copy(t); sun.position.copy(t).addScaledVector(SUN, S.depth); sun.target.updateMatrixWorld();
}
