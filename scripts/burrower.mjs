// Orthographic shell study. Sweep a corrugated cross-section along a bent
// centerline, painting rear segments first. Export separate depth planes.
import sharp from "sharp";
const W = 1000,
  H = 1240,
  pi = Math.PI,
  tau = pi * 2;
const { sin, cos, abs, pow, min, max, floor } = Math;
let seed = 14841;
function random() {
  return (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const salt = Float32Array.from({ length: 4096 }, () => random() - 0.5);
function noise(x) {
  let i = floor(x),
    f = x - i;
  return salt[i & 4095] * (1 - f) + salt[(i + 1) & 4095] * f;
}
function rock(a, b) {
  return (
    noise(13 * a + 0.12 * b) * 0.065 +
    noise(38 * a + 0.07 * b) * 0.034 +
    noise(a * 170 + b * 0.5) * 0.015 +
    0.014 * cos(7 * a + 0.14 * b) +
    0.008 * sin(a * 53 - b * 0.16)
  );
}
const clamp = (x) => max(0, min(1, x));
const buf = () => Buffer.alloc(W * H * 4);
const save = (name, data) =>
  sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 89 })
    .toFile("public/desert/" + name + ".webp");
function mark(p, x, y, l, tint = 1) {
  const k = (floor(y) * W + floor(x)) * 4;
  if (x < 0 || x >= W - 1 || y < 0 || y >= H - 1) return;
  const r = min(255, 25 + 230 * l),
    g = min(255, (15 + 135 * l) * tint),
    b = min(255, (11 + 65 * l) * tint);
  for (let n = 0; n < 2; n++)
    for (let m = 0; m < 2; m++) {
      const o = k + n * 4 + m * W * 4;
      p[o] = r;
      p[o + 1] = g;
      p[o + 2] = b;
      p[o + 3] = 255;
    }
}
function shell(p, index) {
  const collar = index === 0;
  const steps = collar ? 290 : 150;
  const N = 3300;
  for (let i = 0; i < N; i++) {
    const a = (tau * i) / N;
    const w =
      index +
      0.15 * sin(5 * a + index * 0.34) +
      0.038 * sin(21 * a + 0.5 * index);
    const u = cos(a),
      v = sin(a);
    const x0 = 392 + 37 * w - 1.33 * w * w,
      y0 = 342 + 59 * w;
    const angle = 0.53 - 0.03 * index,
      ax = cos(angle),
      ay = -sin(angle);
    const dx = ax * u - ay * 0.79 * v,
      dy = ay * u + ax * 0.79 * v;
    const stone = rock(a, index);
    const r0 = (343 + min(23, 4 * index)) * (1 + stone);
    const facet =
      noise(a * 22 + index * 0.6) * 0.2 + noise(a * 92 + index) * 0.085;
    const rimLight = clamp(-0.34 * dx - 0.86 * dy + 0.32);
    const split = abs(sin(19 * a + 0.22 * sin(8 * a) + index * 0.21));
    const n = noise(390 * a + 0.47 * index);
    for (let j = 0; j <= steps; j++) {
      const f = j / steps;
      const r =
        r0 * (1 - f * (collar ? 0.323 : 0.185)) +
        n * 3 +
        noise(j * 0.14 + a * 350) * 2;
      const groove = (0.5 + 0.5 * cos(f * 27 + noise(a * 13) * 2 + n * 2)) ** 4;
      const cut = split < 0.028 + 0.033 * sin(f * 9) && f < 0.56;
      const light = (collar ? 0.24 : 0.18) + rimLight * 0.51 + facet;
      const bevel = 0.35 + 0.7 * sin(pi * min(1, f * 1.4)) + 0.25 * cos(f * 4);
      let l =
        light * bevel * (0.72 + 0.28 * split) +
        0.07 * n +
        0.18 * (random() - 0.5) -
        groove * 0.085;
      if (f < 0.032) l += rimLight * 0.48;
      if (collar) l *= 1 - 0.86 * clamp((f - 0.52) * 2);
      if (cut) l *= 0.11;
      mark(p, x0 + dx * r, y0 + dy * r, max(0, l), 0.88 + f * 0.15);
    }
  }
}
const trunk = buf(),
  face = buf();
for (let i = 18; i > 0; i--) shell(trunk, i);
// Fill occluded seams between armor plates with the dark underlayer.
for (let y = 250; y < H; y++) {
  let a = 0,
    b = W - 1;
  while (a < b && !trunk[(y * W + a) * 4 + 3]) a++;
  while (b > a && !trunk[(y * W + b) * 4 + 3]) b--;
  for (let x = a; x < b; x++)
    if (!trunk[(y * W + x) * 4 + 3])
      trunk.writeUInt32BE(0x24130eff, (y * W + x) * 4);
}
await save("armor", trunk);
shell(face, 0);
await save("collar", face);
// Staggered quills taper into a shadowed, off-axis opening.
let teeth =
  '<ellipse cx="392" cy="342" rx="288" ry="233" transform="rotate(-30 392 342)" fill="#100b09"/>';
for (let ring = 0; ring < 6; ring++) {
  const count = 83 + ring * 18;
  for (let i = 0; i < count; i++) {
    const a = ((i + random() * 0.65) / count) * tau,
      u = cos(a),
      v = sin(a);
    const dx = 0.86 * u + 0.405 * v,
      dy = -0.51 * u + 0.68 * v;
    const root = 91 + ring * 33 + random() * 9,
      tip = root * (0.48 + random() * 0.33);
    const x = 392 + dx * root,
      y = 342 + dy * root;
    const tx = 407 + dx * tip,
      ty = 364 + dy * tip;
    const b = 1.4 + random() * 3.9;
    const light =
      (ring / 5) ** 1.5 * (0.48 + random() * 0.51) * (0.89 + 0.11 * sin(a));
    const color = `rgb(${floor(49 + 204 * light)},${floor(26 + 160 * light)},${floor(17 + 99 * light)})`;
    teeth += `<path d="M${x - dy * b} ${y + dx * b} Q${x * 0.6 + tx * 0.4 + dy * 6} ${y * 0.6 + ty * 0.4 - dx * 6} ${tx} ${ty} L${x + dy * b} ${y - dx * b}Z" fill="${color}"/>`;
  }
}
await sharp(
  Buffer.from(
    `<svg width="1000" height="1240" xmlns="http://www.w3.org/2000/svg">${teeth}</svg>`,
  ),
)
  .extract({ left: 100, top: 80, width: 600, height: 540 })
  .webp({ quality: 94 })
  .toFile("public/desert/quills.webp");
