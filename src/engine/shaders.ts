export const swarmVert = /* glsl */`
precision highp float;
attribute vec3 aFrom; attribute vec4 aFromCol; attribute vec3 aAlt; attribute vec4 aMeta; attribute float aSeed;
uniform float uTime, uMorph, uSize, uScale, uDrift, uPulseWidth, uWater, uLampR, uLampGain;
uniform float uPose[8], uGain[8], uPulse[8], uPhase[8];
uniform vec3 uTint[8]; uniform vec3 uLamp;
varying vec3 vCol; varying float vA;
void main() {
  int g = int(aMeta.x + 0.5);
  float pose = uPose[g];
  pose = clamp(pose * 1.35 - aSeed * 0.35, 0.0, 1.0);
  pose = pose * pose * (3.0 - 2.0 * pose);
  vec3 target = mix(position, aAlt, pose);
  float m = clamp(uMorph * 1.55 - aSeed * 0.55, 0.0, 1.0);
  m = m * m * (3.0 - 2.0 * m);
  vec3 p = mix(aFrom, target, m);
  float air = 4.0 * m * (1.0 - m);
  vec3 q = vec3(aSeed * 91.7, aSeed * 47.3, aSeed * 13.1);
  p += air * 0.35 * sin(q + p.yzx * 1.7 + uTime * 0.6);
  p += uDrift * sin(q * 6.2832 + uTime * (0.35 + aSeed * 0.5));

  float d = fract(aMeta.y - uPhase[g]); d = min(d, 1.0 - d);
  float pulse = uPulse[g] * exp(-d * d * uPulseWidth);
  float light = uGain[g] * aMeta.z * (1.0 + pulse * 2.6) + pulse * 0.35 * uGain[g];
  vec4 col = mix(aFromCol, vec4(uTint[g] * (1.0 + pulse * 0.5), light), m);

  vec4 world = modelMatrix * vec4(p, 1.0);
  if (uLampGain > 0.0) {
    float l = distance(world.xyz, uLamp) / uLampR;
    col.a *= mix(1.0, 0.09 + 1.7 * exp(-l * l * 1.6), uLampGain);
  }
  if (uWater > 0.5 && world.y < 0.0 && cameraPosition.y > 0.0) col.a *= 0.22 * exp(world.y * 0.35);
  vec4 mv = viewMatrix * world;
  gl_Position = projectionMatrix * mv;
  float px = uSize * aMeta.w * (1.0 + pulse * 0.7) * uScale / max(0.2, -mv.z);
  float thin = min(1.0, px / 1.3);
  gl_PointSize = clamp(px, 1.3, 26.0);
  vCol = col.rgb; vA = clamp(col.a, 0.0, 1.6) * thin * smoothstep(0.12, 0.9, -mv.z);
}`
export const swarmFrag = /* glsl */`
precision highp float;
uniform float uAdd; varying vec3 vCol; varying float vA;
void main() {
  float r = length(gl_PointCoord - 0.5) * 2.0;
  float a = smoothstep(1.0, 0.35, r) * vA;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vCol * a, min(a, 1.0) * (1.0 - uAdd));
}`
