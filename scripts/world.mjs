// Chapter horizons. Each is 1600 × 440, transparent above the skyline and solid
// at the foot in the colour of the chapter it opens. Light falls from the right.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

let seed = 91;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const path = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const H = 440;

mkdirSync("public/world", { recursive: true });
const plate = async (name, body) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="550" viewBox="0 0 1600 ${H}">${body}</svg>`;
  await sharp(Buffer.from(svg)).webp({ quality: 90, alphaQuality: 90 }).toFile(`public/world/${name}.webp`);
};

/** A windblown skyline from a few control heights. */
function dune(points, fill, extra = "") {
  let d = `M0 ${points[0]}`;
  const step = 1600 / (points.length - 1);
  for (let i = 1; i < points.length; i++)
    d += `C${(i - 0.45) * step} ${points[i - 1]} ${(i - 0.55) * step} ${points[i]} ${i * step} ${points[i]}`;
  return path(d + `V${H}H0Z`, fill, extra);
}

/** Flat-topped rock with an eroded lit face on its right side. */
function mesa(x, top, w, base, fill, lit) {
  const lean = w * 0.09;
  let cap = `M${x} ${base}L${x + lean * 0.4} ${top + (base - top) * 0.45}L${x + lean} ${top + 6}`;
  for (let i = 1; i <= 8; i++) cap += `L${x + lean + ((w - 2 * lean) * i) / 8} ${top + rand() * 12}`;
  const right = x + w - lean;
  return (
    path(`${cap}L${x + w - lean * 0.3} ${top + (base - top) * 0.5}L${x + w + 16} ${base}Z`, fill) +
    path(`M${right} ${top + 8}L${x + w - lean * 0.3} ${top + (base - top) * 0.5}L${x + w + 16} ${base}L${right - w * 0.16} ${base}L${right - w * 0.08} ${top + (base - top) * 0.45}Z`, lit) +
    many(14, () => {
      const sx = x + lean + rand() * (w - 2 * lean);
      return path(`M${sx} ${top + 16}l${rand() * 3} ${(base - top) * (0.2 + rand() * 0.6)} -3 4Z`, lit, 'opacity=".45"');
    })
  );
}

const walker = (x, y, c) =>
  `<g transform="translate(${x} ${y})" fill="${c}"><circle cy="-24" r="3"/><path d="M-3 -21h6l3 14h-3l1 7h-3l-2-6-3 6h-3l2-7h-4Z"/></g>`;

// Projects: a canyon with a monumental carved gate.
await plate(
  "canyon",
  mesa(-60, 150, 330, H, "#4d1f17", "#7d3020") +
    mesa(330, 232, 210, H, "#4d1f17", "#7d3020") +
    mesa(1290, 120, 380, H, "#4d1f17", "#8a3521") +
    // the gate
    path("M845 420L872 118H948L962 420Z M1052 420L1066 118H1142L1170 420Z M858 118L866 84H1148L1156 118Z M900 84V66H1114V84Z", "#38170f") +
    path("M925 118H948L962 420H938Z M1120 118H1142L1170 420H1146Z M1096 66h18v18h-18Z M1124 84h24l8 34h-28Z", "#93381f") +
    many(7, (i) => path(`M876 ${160 + i * 34}h68v3h-68Z M1070 ${160 + i * 34}h68v3h-68Z`, "#1c1210", 'opacity=".6"')) +
    dune([372, 342, 366, 390, 358, 384, 330], "#33150f") +
    mesa(-90, 268, 260, H, "#271310", "#4b1d15") +
    mesa(1440, 250, 260, H, "#271310", "#54201a") +
    dune([410, 388, 422, 398, 420, 392, 404], "#1c1210") +
    walker(1008, 394, "#0e0807"),
);

// Atlas: a high plateau and a broken astronomical ring.
await plate(
  "plateau",
  dune([300, 282, 318, 300, 262, 268, 300], "#2c2029") +
    path("M0 440V330H190L214 300H372L392 332H470V440Z M1060 440V318H1150L1170 270H1420L1446 312H1600V440Z", "#1f1c27") +
    path("M372 300L392 332H470V440H430L408 346H372Z M1420 270L1446 312H1600V336H1430L1400 284Z", "#453040") +
    `<g fill="none" stroke="#1f1c27" stroke-width="20"><path d="M1190 270A105 105 0 1 1 1386 232"/></g>` +
    `<g fill="none" stroke="#c9784a" stroke-width="2.5"><path d="M1246 172A105 105 0 0 1 1394 229"/><path d="M1224 262A80 80 0 1 1 1362 236" opacity=".6"/></g>` +
    path("M250 300L260 176H270L280 300Z M300 300L306 232H316L322 300Z", "#1f1c27") +
    path("M265 176H270L280 300H272Z", "#8d5140") +
    dune([388, 372, 398, 380, 366, 392, 376], "#171a23") +
    dune([420, 404, 426, 412, 420, 408, 428], "#10151d"),
);

// Experience: a dust front over rock settlements.
const window_ = (x, y, c = "#ffc36b") => `<path d="M${x} ${y + 7}v-4a2.5 3 0 0 1 5 0v4Z" fill="${c}"/>`;
const spire = (x, top, w, fill, lit, lights) =>
  path(`M${x} ${H}L${x + w * 0.16} ${top + 70}L${x + w * 0.34} ${top + 58}L${x + w * 0.42} ${top}L${x + w * 0.6} ${top + 8}L${x + w * 0.68} ${top + 52}L${x + w * 0.86} ${top + 74}L${x + w} ${H}Z`, fill) +
  path(`M${x + w * 0.6} ${top + 8}L${x + w * 0.68} ${top + 52}L${x + w * 0.86} ${top + 74}L${x + w} ${H}H${x + w * 0.74}L${x + w * 0.6} ${top + 80}Z`, lit) +
  many(lights, (i) => window_(x + w * 0.3 + (i % 5) * w * 0.075 + rand() * 6, top + 90 + Math.floor(i / 5) * 24 + rand() * 7));
await plate(
  "front",
  `<filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="24"/></filter>` +
    `<g filter="url(#soft)">` +
    many(260, () => {
      const x = rand() * 1700 - 50;
      const tall = 90 * Math.exp(-(((x - 1180) / 420) ** 2));
      return `<circle cx="${x}" cy="${290 - rand() * tall * 1.6}" r="${20 + rand() * 46}" fill="${["#8d4426", "#6d3020", "#b8602f"][Math.floor(rand() * 3)]}" opacity=".24"/>`;
    }) +
    `</g>` +
    dune([330, 316, 340, 300, 322, 296, 320], "#46201a") +
    spire(150, 190, 190, "#2e1711", "#63291b", 9) +
    spire(680, 236, 150, "#2e1711", "#63291b", 5) +
    spire(1210, 160, 240, "#2e1711", "#713020", 14) +
    dune([396, 372, 404, 378, 396, 370, 400], "#21130f") +
    dune([424, 408, 430, 414, 430, 410, 426], "#17110f"),
);

// Interests: an inhabited cliff at blue hour.
await plate(
  "cliff",
  dune([340, 300, 322, 350, 318, 336, 300], "#233a49") +
    path("M820 440L856 236L900 226L918 128L1010 116L1030 70L1180 62L1196 108L1300 96L1340 170L1436 164L1470 96L1600 84V440Z", "#182630") +
    path("M1180 62L1196 108L1212 440H1180Z M1436 164L1470 96L1480 440H1446Z M1010 116L1030 70L1044 440H1016Z", "#315265") +
    many(58, (i) => {
      const row = Math.floor(i / 12);
      const x = 908 + (i % 12) * 56 + (row % 2) * 22 + rand() * 12;
      const y = 150 + row * 46 + rand() * 8;
      return rand() < 0.3 ? "" : window_(x, y, rand() < 0.8 ? "#ffc36b" : "#91d7e8");
    }) +
    path("M920 196h190v4H920Z M1190 244h240v4H1190Z M1000 290h170v4h-170Z", "#3b6073") +
    path("M0 440V322L70 292L138 318L190 372L262 440Z", "#182630") +
    window_(72, 330) + window_(108, 350) + window_(64, 372) +
    dune([404, 384, 410, 394, 414, 396, 390], "#141f28") +
    dune([430, 418, 432, 420, 434, 424, 426], "#121a22"),
);

// Contact: open dunes under stars.
await plate(
  "rest",
  dune([300, 252, 330, 356, 320, 270, 318], "#1b2a37") +
    path("M267 252C380 262 420 330 560 352C420 350 330 300 267 252Z", "#416274") +
    dune([372, 392, 342, 304, 360, 386, 350], "#141c26") +
    path("M800 304C900 316 960 372 1110 386C960 392 870 346 800 304Z", "#2d4656") +
    walker(806, 305, "#06080b") +
    dune([420, 404, 424, 416, 388, 408, 418], "#0d0e13"),
);
