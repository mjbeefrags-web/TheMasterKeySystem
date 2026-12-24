/** The lie of the night country. The worker plants trees on it, the shader draws it, the camera walks it. */
export const LAKE = { x: 0, z: -78, r: 24, level: -0.6 }
export const land = (x: number, z: number) => {
  const d = Math.hypot(x - LAKE.x, z - LAKE.z), t = Math.min(1, Math.max(0, (d - LAKE.r) / 9)), k = t * t * (3 - 2 * t)
  return (0.5 * Math.sin(x * 0.07 + 1) * Math.cos(z * 0.06) + 0.25 * Math.sin(x * 0.17 + z * 0.13)) * k - 12 * (1 - k)
}
export const LAND_GLSL = /* glsl */`
float land(vec2 p) { float d = length(p - vec2(0.0, -78.0)), k = smoothstep(24.0, 33.0, d); return (0.5 * sin(p.x * 0.07 + 1.0) * cos(p.y * 0.06) + 0.25 * sin(p.x * 0.17 + p.y * 0.13)) * k - 12.0 * (1.0 - k); }`
