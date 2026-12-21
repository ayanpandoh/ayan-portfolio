// Offline print plates. Coordinates are in a 1600 × 1000 composition.
import sharp from "sharp";
let seed = 47;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const path = (d, fill) => '<path d="' + d + '" fill="' + fill + '"/>';
const circle = (x, y, r, fill) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const gradient = (id, colors, radial = false) =>
  `<${radial ? "radial" : "linear"}Gradient id="${id}" ${radial ? "" : 'x2="0" y2="1"'}>${colors.map((c, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${c}"/>`).join("")}</${radial ? "radial" : "linear"}Gradient>`;
const plate = async (name, body, w = 1600, h = 1000, scale = 1.5) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}">${body}</svg>`;
  await sharp(Buffer.from(svg))
    .webp({ quality: 93 })
    .toFile("public/desert/" + name + ".webp");
};
await plate(
  "night",
  gradient("h", ["#100f0e", "#151311", "#1e1612", "#ad4224", "#ff9d44"]) +
    path("M0 0H1600V1000H0Z", "url(#h)") +
    many(1050, () =>
      circle(
        rand() * 1600,
        rand() * 680,
        0.18 + rand() ** 5 * 1.4,
        ["#fff1d7", "#9a9083", "#63514a"][Math.floor(rand() * 3)],
      ),
    ) +
    many(
      12,
      () =>
        `<path transform="translate(${rand() * 1600} ${rand() * 500})" fill="#ffe8be" d="M0 -5L.6 -.6 4 0 .6 .6 0 5 -.6 .6 -4 0 -.6 -.6Z"/>`,
    ),
);
await plate(
  "sun",
  gradient("s", ["#ffe2a0", "#ffaf41", "#ff6925", "#d43620"]) +
    circle(300, 300, 298, "url(#s)") +
    '<clipPath id="disc">' +
    circle(300, 300, 298, "white") +
    '</clipPath><g clip-path="url(#disc)" opacity=".13">' +
    many(620, () => {
      let y = rand() * 600;
      return path(
        `M${rand() * 740 - 220} ${y}l${rand() * 370} -6 -120 ${rand() * 3}Z`,
        rand() > 0.5 ? "#ffecbc" : "#ac4016",
      );
    }) +
    "</g>",
  600,
  600,
  2,
);
function range(y, amp, col) {
  let a = 0;
  return path(
    "M0 1000" +
      many(801, (i) => {
        a = a * 0.94 + (rand() - 0.5) * 8;
        return (
          "L" +
          i * 2 +
          " " +
          (y +
            a +
            amp *
              (Math.sin(i / 55) +
                0.42 * Math.sin(i / 14) +
                0.18 * Math.cos(i / 4)))
        );
      }) +
      "V1000Z",
    col,
  );
}
await plate(
  "ridges",
  range(620, 17, "#ea8036") +
    range(650, 24, "#ae4026") +
    range(676, 26, "#77291f"),
);
// Preserve the original seeded grain sequence.
for (let i = 0; i < 181 * 37; i++) rand();
const dune = (d, c) => path(d + "V1100H0Z", c);
await plate(
  "distance",
  gradient("b", ["#ffb648", "#f36021", "#ac3020"]) +
    dune(
      "M0 635Q190 672 370 698T888 686Q1110 643 1230 624T1600 564",
      "url(#b)",
    ) +
    path("M1600 565Q1360 585 1230 624Q1170 651 938 716L1600 760Z", "#9c311c") +
    dune("M0 684Q330 735 575 706T930 694Q1200 745 1600 622", "#fa7629") +
    path("M0 684Q290 760 575 706Q436 760 0 790Z", "#ad371b"),
);
const wind = (x, y, n, w, col) =>
  many(n, () => {
    const dx = rand() * w;
    return path(
      `M${x + dx} ${y - rand() ** 2 * 50 * Math.sin((dx / w) * Math.PI)}l${rand() * 18} -1 -4 1Z`,
      col,
    );
  });
await plate(
  "crest",
  gradient("c", ["#ffb949", "#ff7624", "#bd391b"]) +
    dune("M0 630C300 663 463 844 907 740S1370 652 1600 700", "url(#c)") +
    path("M0 630C300 663 463 844 907 740Q635 844 0 868Z", "#b43c21") +
    dune("M0 800C337 718 597 856 967 767Q1260 686 1600 705", "#72241a") +
    wind(970, 738, 700, 294, "#ffd277"),
);
await plate(
  "front",
  gradient("d", ["#ffb448", "#ed521e", "#902419", "#341412"]) +
    dune(
      "M0 717C235 755 430 876 845 817C1189 768 1330 630 1600 663",
      "url(#d)",
    ) +
    path(
      "M1600 663C1330 630 1189 768 845 817C1100 802 1290 872 1600 752Z",
      "#84261b",
    ) +
    many(
      128,
      (i) =>
        `<path d="M0 ${718 + i * 1.55}C235 ${756 + i * 1.9} 430 ${876 + i * 1.6} 845 ${818 + i * 1.1}" stroke="#772316" opacity="${rand() * 0.27}" stroke-width="${rand() * 1.4}" fill="none"/>`,
    ) +
    dune("M0 843C440 925 957 960 1600 752", "#481911") +
    dune("M0 883Q419 1013 1034 912T1600 828", "#141210"),
);
const grain = Buffer.alloc(512 * 512);
for (let i = 0; i < grain.length; i++) grain[i] = Math.round(rand() * 255);
await sharp(grain, { raw: { width: 512, height: 512, channels: 1 } })
  .webp({ quality: 82 })
  .toFile("public/desert/paper.webp");
