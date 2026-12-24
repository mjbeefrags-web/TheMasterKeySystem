export const NOISE = /* glsl */`
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float hash3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float vn3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y), mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * vn(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
float fbm3(vec3 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 3; i++) { s += a * vn3(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
`
/** Everything that stands in a world passes its own `varying vec3 vW`. */
export const WORLD_VERT = /* glsl */`varying vec3 vW; varying vec2 vUv; void main() { vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`
/** A sky that is always around the eye. */
export const SKY_VERT = /* glsl */`varying vec3 vD; void main() { vD = position; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(position, 1.0); gl_Position = p.xyww; }`
export const POST_VERT = /* glsl */`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`
export const POST_FRAG = /* glsl */`
precision highp float; varying vec2 vUv; uniform sampler2D tDiffuse; uniform float uTime, uWash, uGrain, uVig, uBend, uBreath; uniform vec3 uWashCol;
${NOISE}
void main() {
  vec2 uv = vUv;
  if (uBend > 0.001) uv += uBend * 0.006 * vec2(sin(uv.y * 13.0 + uTime * 0.9), cos(uv.x * 11.0 + uTime * 0.7));
  vec3 c = texture2D(tDiffuse, uv).rgb;
  vec3 k = max(c - 0.72, 0.0); c = min(c, 0.72) + 0.28 * (1.0 - exp(-k * 1.9)); // soft shoulder, so light stays light and not paint
  vec2 e = vUv - 0.5; c *= 1.0 - dot(e, e) * uVig;
  c *= 1.0 + uBreath; c = mix(c, uWashCol, uWash);
  c += (hash(vUv * 917.0 + fract(uTime * 7.0)) - 0.5) * uGrain;
  gl_FragColor = vec4(c, 1.0);
}`
