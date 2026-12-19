/** Deterministic organic closed curves, the contour language shared by every map on the site. */
export function contour(cx, cy, radius, seed = 1, wobble = 0.16, points = 14) {
  const pts = Array.from({ length: points }, (_, i) => {
    const a = (i / points) * Math.PI * 2
    const n =
      Math.sin(a * 2 + seed * 1.7) * 0.55 + Math.sin(a * 3 - seed * 2.3) * 0.3 + Math.cos(a * 5 + seed * 0.9) * 0.15
    const r = radius * (1 + n * wobble)
    return [cx + Math.cos(a) * r * 1.12, cy + Math.sin(a) * r * 0.92]
  })
  const at = (i) => pts[(i + points) % points]
  const f = (n) => n.toFixed(1)
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`
  for (let i = 0; i < points; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`
  }
  return `${d}Z`
}

/** A hill: nested contours around one summit. */
export const hill = (cx, cy, size, rings, seed) =>
  Array.from({ length: rings }, (_, i) =>
    contour(cx + i * 3, cy - i * 2, size * (1 - i / (rings + 0.6)), seed + i * 0.16, 0.26),
  )
