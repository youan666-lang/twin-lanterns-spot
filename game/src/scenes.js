// scenes.js — six hand-painted twin pictures.
// Each scene paints itself twice: once plain (left panel) and once with a
// set of difference indices switched on (right panel). A difference is a
// small, fair change — a colour, a count, a missing or extra detail —
// hidden inside a busy picture, never a whole object appearing from air.

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function starfield(p, seed, n, ymax = 210) {
  const rnd = seeded(seed);
  for (let i = 0; i < n; i++) {
    const x = 14 + rnd() * 532;
    const y = 12 + rnd() * ymax;
    const r = 1 + rnd() * 1.8;
    p.circle(x, y, r, `rgba(255,246,220,${0.45 + rnd() * 0.55})`);
  }
}

function waves(p, y0, color, seed = 7) {
  const rnd = seeded(seed);
  for (let row = 0; row < 4; row++) {
    for (let i = 0; i < 9; i++) {
      const x = 26 + i * 62 + rnd() * 22;
      const y = y0 + row * 22 + rnd() * 7;
      p.curve([[x - 16, y], [x - 5, y - 5], [x + 6, y], [x + 17, y - 4]], color, 2.4);
    }
  }
}

const nightMarket = {
  name: 'The Night Market',
  note: 'Lanterns, tea steam and one cat who owns the stall.',
  diffs: [
    { x: 486, y: 62, r: 34, label: 'the moon thins to a crescent' },
    { x: 280, y: 128, r: 30, label: 'the middle lantern turns teal' },
    { x: 112, y: 398, r: 40, label: 'the cat loses its patch' },
    { x: 150, y: 244, r: 34, label: 'the stall sign changes its menu' },
    { x: 88, y: 56, r: 24, label: 'a bright star goes out' },
    { x: 438, y: 356, r: 42, label: 'the boat sail changes colour' },
    { x: 332, y: 316, r: 28, label: 'one more jar joins the counter' },
    { x: 472, y: 222, r: 30, label: 'a lit window goes dark' },
    { x: 208, y: 202, r: 26, label: 'the hanging sign changes shape' },
    { x: 58, y: 428, r: 28, label: 'the flower pot is repainted' },
    { x: 430, y: 428, r: 30, label: 'a lantern reflection vanishes' },
    { x: 372, y: 96, r: 26, label: 'a bunting flag changes colour' },
  ],
  paint(p, d) {
    p.sky('#1d2a52', '#5b4a7a');
    starfield(p, 41, 70);
    if (!d.has(4)) p.star(88, 56, 9, '#ffe9a8');
    p.moon(486, 62, 27);
    if (d.has(0)) p.circle(472, 52, 24, '#27335e');
    p.poly([[0, 300], [120, 238], [250, 292], [380, 232], [560, 296], [560, 470], [0, 470]], '#2c3358');
    p.house(430, 196, 96, 84, '#6b5570', '#3d2c4a', true);
    if (d.has(7)) p.rect(497, 219, 17, 22, '#33455e');
    p.house(24, 214, 82, 70, '#7a5c66', '#43304a', true);
    p.bunting(30, 84, 280, 66, ['#e86a6a', '#f4c95d', '#5fb8a6', '#e8e3d8']);
    p.bunting(280, 66, 530, 92, d.has(11)
      ? ['#5fb8a6', '#f4c95d', '#8a6fd6', '#e86a6a']
      : ['#e86a6a', '#f4c95d', '#5fb8a6', '#e8e3d8']);
    p.lantern(96, 128, '#e86a6a');
    p.lantern(188, 106, '#f4a259');
    p.lantern(280, 128, d.has(1) ? '#3fa7a0' : '#e86a6a');
    p.lantern(372, 106, '#f4c95d');
    p.lantern(464, 130, '#e88bb0');
    // tea stall
    p.rect(70, 300, 190, 96, '#7a4a3a');
    p.rect(60, 388, 210, 12, '#5b3628');
    for (let i = 0; i < 6; i++) p.poly([[58 + i * 36, 262], [94 + i * 36, 262], [86 + i * 36, 292], [66 + i * 36, 292]], i % 2 ? '#e8e3d8' : '#c94f4f');
    p.rect(104, 226, 92, 34, '#f2e3c2');
    p.text(d.has(3) ? 'PIE' : 'TEA', 150, 244, 24, '#7a3b2e');
    p.line(208, 176, 208, 190, '#3d2c4a', 3);
    if (d.has(8)) p.star(208, 202, 14, '#f4c95d');
    else { p.circle(208, 202, 13, '#f4c95d'); p.circle(208, 202, 7, '#c94f4f'); }
    for (let i = 0; i < 4; i++) {
      p.roundRect(282 + i * 34, 296, 24, 34, 6, ['#5fb8a6', '#e8a13c', '#8a6fd6', '#e86a6a'][i]);
      p.rect(286 + i * 34, 290, 16, 7, '#5b3628');
    }
    if (d.has(6)) { p.roundRect(332, 300, 24, 30, 6, '#e8e3d8'); p.rect(336, 294, 16, 7, '#5b3628'); }
    p.rect(70, 330, 190, 8, '#5b3628');
    for (let i = 0; i < 5; i++) p.circle(96 + i * 38, 356, 11, ['#f4c95d', '#e88bb0', '#5fb8a6', '#f4a259', '#e8e3d8'][i]);
    p.curve([[150, 318], [142, 300], [152, 286]], 'rgba(255,255,255,0.55)', 3);
    p.curve([[178, 318], [186, 302], [176, 288]], 'rgba(255,255,255,0.45)', 3);
    // canal and boat
    p.rect(0, 400, 560, 70, '#23365e');
    waves(p, 414, 'rgba(150,190,235,0.5)', 9);
    p.boat(438, 362, 1, '#8a4a3a', d.has(5) ? '#5fb8a6' : '#f2e3c2');
    p.lantern(438, 322, '#f4c95d');
    if (!d.has(10)) { p.ellipse(430, 428, 12, 20, 'rgba(244,201,93,0.5)'); p.ellipse(430, 428, 5, 13, 'rgba(255,240,200,0.6)'); }
    p.ellipse(120, 428, 14, 18, 'rgba(232,106,106,0.45)');
    p.ellipse(280, 436, 12, 16, 'rgba(244,162,89,0.4)');
    p.cat(112, 398, 1, '#e8e3d8', d.has(2) ? null : '#8a6a52');
    p.poly([[42, 414], [74, 414], [68, 444], [48, 444]], d.has(9) ? '#3fa7a0' : '#c96a4a');
    p.flower(50, 404, '#e88bb0', '#f4c95d', 0.9);
    p.flower(66, 400, '#f4c95d', '#c94f4f', 0.9);
    p.flower(58, 392, '#e86a6a', '#f4c95d', 1);
    p.tree(322, 398, 0.85, '#2f5d50');
    p.circle(312, 336, 5, '#e86a6a'); p.circle(338, 352, 5, '#f4c95d'); p.circle(322, 322, 5, '#e88bb0');
  },
};

const lighthouseCove = {
  name: 'Lighthouse Cove',
  note: 'Salt air, striped stone and a very patient gull.',
  diffs: [
    { x: 452, y: 66, r: 36, label: 'a cloud drifts in over the sun' },
    { x: 150, y: 210, r: 40, label: 'a lighthouse stripe turns teal' },
    { x: 150, y: 96, r: 28, label: 'the lighthouse flag changes colour' },
    { x: 330, y: 110, r: 30, label: 'the gull flies off' },
    { x: 392, y: 368, r: 44, label: 'the sail gains a stripe' },
    { x: 452, y: 300, r: 30, label: 'the cottage window goes dark' },
    { x: 66, y: 330, r: 36, label: 'a small pine is missing' },
    { x: 250, y: 402, r: 28, label: 'the buoy is repainted' },
    { x: 508, y: 428, r: 30, label: 'a crab scuttles in' },
    { x: 150, y: 128, r: 26, label: 'the lamp is lit early' },
    { x: 292, y: 330, r: 28, label: 'a fence post is missing' },
    { x: 96, y: 434, r: 26, label: 'the shell changes colour' },
  ],
  paint(p, d) {
    p.sky('#a8d8ea', '#e8f4f2');
    p.sun(478, 62, 26);
    if (d.has(0)) p.cloud(452, 66, 1.15, 'rgba(255,255,255,0.95)');
    p.cloud(120, 58, 0.9, 'rgba(255,255,255,0.9)');
    p.cloud(300, 42, 0.7, 'rgba(255,255,255,0.8)');
    if (!d.has(3)) p.bird(330, 110, 1, '#f4f6f8', '#b9c9d4');
    p.bird(392, 84, 0.75, '#f4f6f8', '#b9c9d4');
    p.rect(0, 330, 560, 140, '#4a90b8');
    waves(p, 356, 'rgba(255,255,255,0.55)', 13);
    p.poly([[0, 470], [0, 330], [210, 306], [330, 352], [560, 338], [560, 470]], '#e8d9b0');
    p.poly([[0, 470], [0, 380], [180, 356], [300, 400], [560, 392], [560, 470]], '#f2e3c2');
    // lighthouse on its rock
    p.poly([[96, 330], [118, 268], [184, 268], [210, 330]], '#8a8f98');
    p.poly([[122, 272], [130, 150], [172, 150], [180, 272]], '#f4f1e8');
    p.poly([[127, 232], [129, 196], [174, 196], [176, 232]], d.has(1) ? '#3fa7a0' : '#d95f4b');
    p.poly([[131, 168], [132, 150], [171, 150], [172, 168]], '#d95f4b');
    p.rect(128, 118, 46, 32, '#33455e');
    p.circle(151, 134, 10, d.has(9) ? '#ffe9a8' : '#9fc6d8');
    if (d.has(9)) p.glow(151, 134, 44, 'rgba(255,233,168,0.55)');
    p.poly([[120, 120], [151, 92], [182, 120]], '#33455e');
    p.flag(151, 92, 0.8, d.has(2) ? '#3fa7a0' : '#d95f4b');
    p.rect(143, 238, 16, 34, '#33455e');
    p.house(408, 268, 92, 66, '#f2e3c2', '#c96a4a', true);
    if (d.has(5)) p.rect(474, 287, 17, 17, '#33455e');
    p.pine(238, 336, 1, '#3f7a5a');
    if (!d.has(6)) p.pine(66, 352, 0.72, '#3f7a5a');
    p.pine(528, 330, 0.9, '#356b4e');
    for (let i = 0; i < 6; i++) {
      if (d.has(10) && i === 3) continue;
      p.rect(252 + i * 26, 318, 6, 26, '#8a6a52');
    }
    p.line(248, 328, 390, 328, '#8a6a52', 4);
    p.boat(392, 368, 1.05, '#c96a4a', '#f4f1e8');
    if (d.has(4)) p.poly([[397, 338], [397, 362], [418, 362]], '#d95f4b');
    p.circle(250, 402, 13, d.has(7) ? '#f4c95d' : '#d95f4b');
    p.rect(238, 398, 24, 7, '#f4f1e8');
    p.circle(250, 386, 4, '#33455e');
    p.ellipse(96, 434, 15, 10, d.has(11) ? '#8a6fd6' : '#e88bb0');
    p.curve([[84, 434], [96, 426], [108, 434]], 'rgba(255,255,255,0.7)', 2.4);
    p.star(150, 446, 12, '#f4a259');
    p.ellipse(196, 428, 11, 8, '#e8e3d8');
    if (d.has(8)) {
      p.ellipse(508, 428, 17, 11, '#d95f4b');
      p.circle(488, 416, 8, '#d95f4b'); p.circle(528, 416, 8, '#d95f4b');
      p.circle(502, 420, 2.4, '#26303c'); p.circle(514, 420, 2.4, '#26303c');
      for (let i = 0; i < 3; i++) {
        p.line(494, 434 + i * 3, 480, 440 + i * 4, '#d95f4b', 3);
        p.line(522, 434 + i * 3, 536, 440 + i * 4, '#d95f4b', 3);
      }
    }
    p.flower(330, 420, '#e88bb0'); p.flower(356, 432, '#f4c95d'); p.flower(300, 438, '#e86a6a');
  },
};

const alpineBakery = {
  name: 'The Alpine Bakery',
  note: 'First snow, warm windows, bread by the dozen.',
  diffs: [
    { x: 280, y: 300, r: 36, label: 'one croissant leaves the tray' },
    { x: 404, y: 168, r: 32, label: 'a chimney smoke puff is missing' },
    { x: 84, y: 262, r: 38, label: 'the pine loses its snow cap' },
    { x: 196, y: 252, r: 30, label: 'the curtain changes colour' },
    { x: 352, y: 196, r: 38, label: 'the roof cat gains a patch' },
    { x: 280, y: 118, r: 30, label: 'the clock tells a different time' },
    { x: 452, y: 250, r: 28, label: 'an icicle melts away' },
    { x: 120, y: 424, r: 40, label: 'the sled is repainted' },
    { x: 486, y: 108, r: 30, label: 'the robin flies off' },
    { x: 280, y: 206, r: 28, label: 'the wreath bow changes colour' },
    { x: 496, y: 404, r: 30, label: 'a snowman button is missing' },
    { x: 60, y: 96, r: 30, label: 'the peak loses its snow' },
  ],
  paint(p, d) {
    p.sky('#bcd9ea', '#f2e8dc');
    p.sun(512, 54, 22);
    p.poly([[0, 250], [90, 92], [190, 250]], '#7a93ad');
    p.poly([[130, 250], [250, 66], [380, 250]], '#8aa6c0');
    p.poly([[330, 250], [450, 104], [560, 250]], '#7a93ad');
    if (!d.has(11)) p.poly([[62, 140], [90, 92], [118, 140], [102, 128], [90, 142], [76, 128]], '#ffffff');
    p.poly([[216, 118], [250, 66], [284, 118], [266, 104], [250, 120], [234, 104]], '#ffffff');
    p.poly([[424, 146], [450, 104], [476, 146], [462, 134], [450, 148], [438, 134]], '#ffffff');
    p.rect(0, 330, 560, 140, '#f4f7fa');
    p.ellipse(120, 420, 150, 42, '#e6eef6');
    p.ellipse(460, 436, 150, 40, '#e6eef6');
    // bakery
    p.rect(168, 218, 224, 150, '#a9714b');
    p.poly([[150, 224], [280, 148], [410, 224]], '#7a4a3a');
    p.poly([[150, 224], [280, 148], [410, 224], [396, 224], [280, 160], [164, 224]], '#ffffff');
    p.rect(386, 168, 26, 52, '#8a5a44');
    p.circle(399, 150, 12, 'rgba(255,255,255,0.85)');
    if (!d.has(1)) p.circle(408, 128, 16, 'rgba(255,255,255,0.75)');
    p.circle(420, 104, 20, 'rgba(255,255,255,0.6)');
    p.circle(280, 118, 24, '#f4f1e8');
    p.ring(280, 118, 24, '#7a4a3a', 5);
    p.line(280, 118, 280, 102, '#33455e', 3.4);
    p.line(280, 118, d.has(5) ? 264 : 294, d.has(5) ? 128 : 124, '#33455e', 3.4);
    p.rect(186, 238, 52, 44, '#ffd98a');
    p.poly([[186, 238], [212, 238], [212, 282], [186, 282]], d.has(3) ? '#3fa7a0' : '#c94f4f');
    p.rect(322, 238, 52, 44, '#ffd98a');
    p.poly([[348, 238], [374, 238], [374, 282], [348, 282]], '#c94f4f');
    p.rect(258, 286, 44, 82, '#5b3628');
    p.ring(280, 206, 17, '#3f7a4a', 7);
    p.circle(268, 194, 4, '#d95f4b'); p.circle(292, 194, 4, '#d95f4b'); p.circle(280, 222, 4, '#d95f4b');
    p.poly([[280, 224], [264, 236], [280, 234]], d.has(9) ? '#3fa7a0' : '#d95f4b');
    p.poly([[280, 224], [296, 236], [280, 234]], d.has(9) ? '#3fa7a0' : '#d95f4b');
    // bread tray in the window sill
    p.rect(196, 314, 168, 10, '#5b3628');
    const loaves = d.has(0) ? 4 : 5;
    for (let i = 0; i < loaves; i++) {
      const x = 222 + i * 34;
      p.ellipse(x, 302, 15, 10, '#e0a458');
      p.line(x - 7, 296, x - 2, 302, '#b97c36', 2.4);
      p.line(x + 1, 295, x + 6, 301, '#b97c36', 2.4);
    }
    p.cat(352, 196, 0.8, '#5a5f6a', d.has(4) ? '#e8e3d8' : null);
    if (!d.has(6)) p.poly([[446, 236], [458, 236], [452, 268]], '#cfe8f4');
    p.poly([[420, 236], [430, 236], [425, 258]], '#cfe8f4');
    p.poly([[478, 236], [488, 236], [483, 256]], '#cfe8f4');
    p.pine(84, 352, 1.15, '#356b4e');
    if (!d.has(2)) { p.poly([[66, 262], [84, 238], [102, 262], [90, 254], [84, 264], [76, 254]], '#ffffff'); }
    p.pine(492, 358, 1, '#2f5d50');
    p.poly([[476, 278], [492, 256], [508, 278]], '#ffffff');
    if (!d.has(8)) p.bird(486, 108, 0.85, '#8a6a52', '#c94f4f');
    // sled
    p.line(66, 442, 178, 442, '#8a6a52', 5);
    p.curve([[178, 442], [196, 438], [198, 424]], '#8a6a52', 5);
    p.rect(78, 416, 92, 12, d.has(7) ? '#3fa7a0' : '#c94f4f');
    p.rect(88, 428, 8, 14, '#8a6a52'); p.rect(148, 428, 8, 14, '#8a6a52');
    p.roundRect(96, 392, 52, 26, 6, '#e0a458');
    p.line(96, 405, 148, 405, '#b97c36', 3);
    // snowman
    p.circle(496, 428, 26, '#ffffff');
    p.circle(496, 388, 18, '#ffffff');
    p.circle(490, 384, 2.4, '#26303c'); p.circle(502, 384, 2.4, '#26303c');
    p.poly([[496, 390], [514, 394], [496, 396]], '#f4a259');
    p.circle(496, 420, 3.4, '#26303c');
    if (!d.has(10)) p.circle(496, 436, 3.4, '#26303c');
    p.line(478, 404, 452, 388, '#8a6a52', 4);
    p.line(514, 404, 538, 386, '#8a6a52', 4);
    p.rect(480, 362, 32, 8, '#33455e');
    p.rect(487, 338, 18, 26, '#33455e');
    const rnd = seeded(23);
    for (let i = 0; i < 60; i++) p.circle(8 + rnd() * 544, 10 + rnd() * 420, 1.6 + rnd() * 1.8, 'rgba(255,255,255,0.8)');
  },
};

const glasshouse = {
  name: 'The Botanical Glasshouse',
  note: 'Orchids, mist and a frog with opinions.',
  diffs: [
    { x: 280, y: 150, r: 34, label: 'the hanging orchid changes colour' },
    { x: 120, y: 404, r: 36, label: 'the watering can is repainted' },
    { x: 430, y: 140, r: 30, label: 'the butterfly flutters off' },
    { x: 280, y: 368, r: 38, label: 'the fountain jet stops' },
    { x: 356, y: 424, r: 30, label: 'a frog hops in' },
    { x: 168, y: 330, r: 30, label: 'the bench book changes colour' },
    { x: 452, y: 300, r: 36, label: 'a terracotta pot loses its stripe' },
    { x: 96, y: 180, r: 32, label: 'a hanging pot is missing' },
    { x: 486, y: 404, r: 28, label: 'the snail slides away' },
    { x: 280, y: 64, r: 28, label: 'the dome finial changes shape' },
    { x: 196, y: 428, r: 30, label: 'a mushroom sprouts' },
    { x: 372, y: 220, r: 32, label: 'a palm frond is missing' },
  ],
  paint(p, d) {
    p.sky('#dff2e2', '#f6efdc');
    p.sun(70, 56, 20);
    // glass dome
    const c = p.c;
    c.strokeStyle = 'rgba(90,140,150,0.65)';
    c.lineWidth = 4;
    c.beginPath();
    c.arc(p.x(280), p.y(330), 252, Math.PI, 0);
    c.stroke();
    for (const a of [0.25, 0.5, 0.75]) {
      c.beginPath();
      c.ellipse(p.x(280), p.y(330), 252 * Math.cos(a * Math.PI / 2) + 30, 252, 0, Math.PI, 0);
      c.stroke();
    }
    for (const yy of [150, 220, 286]) {
      const half = Math.sqrt(Math.max(0, 252 * 252 - (330 - yy) * (330 - yy)));
      p.line(280 - half, yy, 280 + half, yy, 'rgba(90,140,150,0.45)', 3);
    }
    if (d.has(9)) p.star(280, 62, 13, '#e8a13c');
    else { p.circle(280, 64, 10, '#e8a13c'); p.line(280, 74, 280, 84, '#5b7a6a', 4); }
    p.rect(0, 396, 560, 74, '#c9b18c');
    p.ellipse(280, 442, 270, 34, '#bfa67e');
    // palms and big leaves
    const palm = (x, y, s, flip, skipFrond) => {
      p.curve([[x, y], [x + 8 * flip * s, y - 60 * s], [x + 20 * flip * s, y - 110 * s]], '#7a5c44', 7 * s);
      const tx = x + 20 * flip * s, ty = y - 110 * s;
      const angles = [-2.7, -2.1, -1.5, -0.9, -0.3];
      angles.forEach((a, i) => {
        if (skipFrond && i === 1) return;
        const ex = tx + Math.cos(a) * 62 * s;
        const ey = ty + Math.sin(a) * 40 * s + 26 * s;
        p.curve([[tx, ty], [tx + Math.cos(a) * 36 * s, ty + Math.sin(a) * 34 * s], [ex, ey]], '#3f8a5a', 6 * s);
      });
    };
    palm(86, 410, 1, 1, false);
    palm(478, 410, 1.05, -1, d.has(11));
    palm(196, 404, 0.7, 1, false);
    // hanging plants
    const hanging = (x, y, flowerColor) => {
      p.line(x, y - 66, x, y - 14, '#7a6a52', 2.4);
      p.poly([[x - 20, y - 14], [x + 20, y - 14], [x + 13, y + 14], [x - 13, y + 14]], '#c96a4a');
      for (let i = -2; i <= 2; i++) {
        p.curve([[x + i * 7, y - 14], [x + i * 13, y + 6], [x + i * 11, y + 30 + Math.abs(i) * -4]], '#4a9a62', 4);
        p.circle(x + i * 11, y + 28 - Math.abs(i) * 4, 4.5, '#5fb87a');
      }
      if (flowerColor) { p.flower(x - 12, y - 22, flowerColor, '#f4c95d', 0.85); p.flower(x + 13, y - 18, flowerColor, '#f4c95d', 0.85); }
    };
    if (!d.has(7)) hanging(96, 196, '#e88bb0');
    hanging(280, 166, d.has(0) ? '#8a6fd6' : '#e86a6a');
    hanging(452, 196, '#f4a259');
    if (!d.has(2)) {
      p.ellipse(422, 134, 13, 8, '#8a6fd6', -0.6);
      p.ellipse(440, 134, 13, 8, '#b39ae0', 0.6);
      p.ellipse(431, 142, 4, 10, '#4c3a6a');
      p.curve([[429, 132], [422, 120], [416, 118]], '#4c3a6a', 2);
      p.curve([[433, 132], [440, 120], [446, 118]], '#4c3a6a', 2);
    }
    // fountain
    p.ellipse(280, 420, 74, 18, '#9fc6d8');
    p.ellipse(280, 414, 74, 16, '#bfe0ee');
    p.rect(270, 368, 20, 44, '#a8b6ba');
    p.ellipse(280, 368, 34, 10, '#c3d2d6');
    if (!d.has(3)) {
      p.curve([[280, 362], [262, 322], [238, 356]], 'rgba(120,190,225,0.85)', 4);
      p.curve([[280, 362], [298, 322], [322, 356]], 'rgba(120,190,225,0.85)', 4);
      p.curve([[280, 362], [280, 316], [280, 352]], 'rgba(150,210,240,0.9)', 4);
      p.circle(252, 344, 3, '#bfe0ee'); p.circle(308, 344, 3, '#bfe0ee'); p.circle(280, 330, 3, '#bfe0ee');
    }
    // bench with book
    p.rect(116, 344, 104, 10, '#8a6a52');
    p.rect(116, 322, 104, 8, '#8a6a52');
    p.rect(124, 354, 8, 34, '#6b4f3a'); p.rect(204, 354, 8, 34, '#6b4f3a');
    p.poly([[152, 344], [168, 336], [184, 344], [184, 330], [168, 323], [152, 330]], d.has(5) ? '#3fa7a0' : '#c94f4f');
    p.line(168, 323, 168, 336, '#f4f1e8', 2.4);
    // terracotta pots
    const pot = (x, y, stripe) => {
      p.poly([[x - 24, y], [x + 24, y], [x + 17, y + 38], [x - 17, y + 38]], '#c96a4a');
      p.rect(x - 27, y - 8, 54, 10, '#b85c3e');
      if (stripe) p.rect(x - 20, y + 16, 40, 7, '#f2e3c2');
      p.flower(x - 12, y - 24, '#e88bb0', '#f4c95d', 0.95);
      p.flower(x + 10, y - 30, '#f4c95d', '#c94f4f', 0.95);
      p.flower(x, y - 16, '#e86a6a', '#f4c95d', 0.85);
    };
    pot(452, 300, !d.has(6));
    pot(84, 306, true);
    // watering can
    const can = d.has(1) ? '#c94f4f' : '#3fa7a0';
    p.roundRect(92, 392, 56, 38, 8, can);
    p.poly([[92, 404], [58, 384], [52, 394], [92, 420]], can);
    p.circle(54, 388, 8, can);
    p.curve([[148, 398], [170, 386], [168, 414]], can, 6);
    p.rect(104, 380, 32, 12, can);
    if (d.has(4)) {
      p.ellipse(356, 428, 20, 13, '#5fb87a');
      p.circle(344, 414, 8, '#5fb87a'); p.circle(368, 414, 8, '#5fb87a');
      p.circle(344, 412, 3.4, '#ffffff'); p.circle(368, 412, 3.4, '#ffffff');
      p.circle(344, 412, 1.8, '#26303c'); p.circle(368, 412, 1.8, '#26303c');
      p.curve([[346, 428], [356, 434], [366, 428]], '#2f6b44', 2.6);
    }
    if (!d.has(8)) {
      p.ellipse(492, 432, 18, 9, '#a8c69a');
      p.circle(478, 420, 13, '#e0a458');
      p.ring(478, 420, 7, '#b97c36', 3);
      p.line(506, 424, 512, 408, '#a8c69a', 3.4);
      p.line(498, 424, 498, 408, '#a8c69a', 3.4);
      p.circle(512, 406, 3, '#26303c'); p.circle(498, 406, 3, '#26303c');
    }
    if (d.has(10)) {
      p.rect(190, 428, 12, 16, '#f2e3c2');
      p.poly([[178, 430], [196, 408], [214, 430]], '#c94f4f');
      p.circle(190, 422, 3.4, '#ffffff'); p.circle(202, 424, 2.8, '#ffffff');
    }
    p.flower(240, 442, '#e88bb0'); p.flower(322, 448, '#f4c95d'); p.flower(410, 446, '#e86a6a');
  },
};

const harborFestival = {
  name: 'The Harbor Festival',
  note: 'Bunting, balloons and boats dressed for a party.',
  diffs: [
    { x: 96, y: 120, r: 34, label: 'a balloon pops' },
    { x: 280, y: 84, r: 30, label: 'a bunting flag changes colour' },
    { x: 452, y: 330, r: 40, label: 'the ice-cream umbrella changes colour' },
    { x: 150, y: 368, r: 44, label: 'the sail number changes' },
    { x: 372, y: 120, r: 32, label: 'the kite changes colour' },
    { x: 508, y: 216, r: 28, label: 'the pier lamp is lit' },
    { x: 250, y: 428, r: 32, label: 'a fish crate is missing' },
    { x: 60, y: 262, r: 32, label: 'the anchor sign flips' },
    { x: 330, y: 210, r: 30, label: 'the gull flies off' },
    { x: 452, y: 150, r: 34, label: 'a ferris cabin changes colour' },
    { x: 196, y: 262, r: 30, label: 'the drum gains a stripe' },
    { x: 400, y: 428, r: 30, label: 'the cat loses its patch' },
  ],
  paint(p, d) {
    p.sky('#a5dcf0', '#fdf3d8');
    p.sun(52, 52, 22);
    p.cloud(220, 46, 0.8, 'rgba(255,255,255,0.9)');
    p.cloud(520, 40, 0.65, 'rgba(255,255,255,0.85)');
    // ferris wheel behind the pier
    const fx = 452, fy = 196, fr = 86;
    p.ring(fx, fy, fr, '#7a93ad', 5);
    p.ring(fx, fy, fr * 0.62, 'rgba(122,147,173,0.6)', 3);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.4;
      p.line(fx, fy, fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, 'rgba(122,147,173,0.7)', 3);
      const cx = fx + Math.cos(a) * fr, cy = fy + Math.sin(a) * fr;
      const colors = ['#e86a6a', '#f4c95d', '#5fb8a6', '#8a6fd6'];
      let col = colors[i % 4];
      if (d.has(9) && i === 6) col = '#3fa7a0';
      p.roundRect(cx - 13, cy - 4, 26, 20, 6, col);
    }
    p.circle(fx, fy, 10, '#e8a13c');
    p.line(fx, fy, fx - 44, 330, '#7a93ad', 6);
    p.line(fx, fy, fx + 44, 330, '#7a93ad', 6);
    p.rect(0, 340, 560, 130, '#4a90b8');
    waves(p, 366, 'rgba(255,255,255,0.5)', 31);
    p.rect(0, 398, 560, 72, '#a97c50');
    for (let i = 0; i < 8; i++) p.line(0, 410 + i * 8, 560, 410 + i * 8, 'rgba(90,60,38,0.35)', 2);
    for (let i = 0; i < 10; i++) p.rect(20 + i * 56, 398, 7, 72, 'rgba(90,60,38,0.3)');
    p.bunting(20, 66, 280, 52, d.has(1)
      ? ['#8a6fd6', '#f4c95d', '#5fb8a6', '#e86a6a']
      : ['#e86a6a', '#f4c95d', '#5fb8a6', '#e8e3d8'], 11);
    p.bunting(280, 52, 540, 70, ['#5fb8a6', '#e86a6a', '#f4c95d', '#8a6fd6'], 11);
    // balloons
    const balloon = (x, y, col) => {
      p.curve([[x, y + 26], [x - 6, y + 52], [x + 2, y + 78]], 'rgba(70,60,50,0.6)', 2);
      p.ellipse(x, y, 19, 24, col);
      p.ellipse(x - 6, y - 8, 6, 10, 'rgba(255,255,255,0.45)');
      p.poly([[x - 4, y + 24], [x + 4, y + 24], [x, y + 30]], col);
    };
    balloon(66, 132, '#e86a6a');
    if (!d.has(0)) balloon(102, 108, '#f4c95d');
    balloon(132, 140, '#5fb8a6');
    // kite
    const kite = d.has(4) ? '#8a6fd6' : '#e86a6a';
    p.poly([[372, 84], [398, 118], [372, 156], [346, 118]], kite);
    p.poly([[372, 84], [398, 118], [372, 118]], 'rgba(255,255,255,0.4)');
    p.curve([[372, 156], [356, 196], [376, 232], [360, 268]], 'rgba(70,60,50,0.55)', 2);
    p.poly([[362, 190], [376, 196], [364, 204]], '#f4c95d');
    p.poly([[370, 228], [384, 234], [372, 242]], '#5fb8a6');
    if (!d.has(8)) p.bird(330, 210, 0.9, '#f4f6f8', '#b9c9d4');
    // boats
    p.boat(150, 372, 1.15, '#c94f4f', '#f4f1e8');
    p.text(d.has(3) ? '9' : '7', 168, 344, 26, '#c94f4f');
    p.boat(320, 384, 0.85, '#3f7a8a', '#f4c95d');
    // anchor sign
    p.rect(52, 238, 8, 66, '#6b4f3a');
    p.circle(56, 262, 24, '#f2e3c2');
    p.ring(56, 262, 24, '#6b4f3a', 4);
    const flip = d.has(7) ? -1 : 1;
    p.line(56, 248, 56, 276, '#33455e', 4);
    p.line(44, 256, 68, 256, '#33455e', 4);
    p.curve([[40, 266], [44, 280], [56, 282], [68, 280], [72, 266]], '#33455e', 4);
    p.poly([[40, 266], [34, 258 + (flip < 0 ? 12 : 0)], [46, 262]], '#33455e');
    p.poly([[72, 266], [78, 258 + (flip < 0 ? 12 : 0)], [66, 262]], '#33455e');
    // drum
    p.ellipse(196, 244, 26, 9, '#f4f1e8');
    p.rect(170, 244, 52, 34, '#c94f4f');
    p.ellipse(196, 278, 26, 9, '#a83e3e');
    if (d.has(10)) p.rect(170, 256, 52, 8, '#f4c95d');
    p.line(176, 232, 192, 244, '#8a6a52', 4);
    p.line(218, 230, 202, 244, '#8a6a52', 4);
    p.circle(174, 230, 5, '#e0a458'); p.circle(220, 228, 5, '#e0a458');
    // ice-cream cart
    p.rect(414, 352, 84, 52, '#f4f1e8');
    p.rect(414, 352, 84, 14, '#e88bb0');
    p.circle(434, 412, 11, '#33455e'); p.circle(478, 412, 11, '#33455e');
    p.line(456, 352, 456, 300, '#6b4f3a', 5);
    const umb = d.has(2) ? '#5fb8a6' : '#e86a6a';
    for (let i = 0; i < 5; i++) {
      const a1 = Math.PI + (i / 5) * Math.PI;
      const a2 = Math.PI + ((i + 1) / 5) * Math.PI;
      p.poly([[456, 300], [456 + Math.cos(a1) * 58, 300 + Math.sin(a1) * 34], [456 + Math.cos(a2) * 58, 300 + Math.sin(a2) * 34]], i % 2 ? '#f4f1e8' : umb);
    }
    p.poly([[448, 338], [464, 338], [456, 356]], '#e0a458');
    p.circle(456, 334, 10, '#e88bb0');
    // pier lamp
    p.rect(504, 216, 7, 120, '#33455e');
    p.circle(508, 208, 13, d.has(5) ? '#ffe9a8' : '#cfe0ea');
    if (d.has(5)) p.glow(508, 208, 46, 'rgba(255,233,168,0.6)');
    p.poly([[492, 198], [508, 184], [524, 198]], '#33455e');
    // fish crates
    const crate = (x, y) => {
      p.rect(x, y, 52, 30, '#8a6a52');
      p.line(x, y + 10, x + 52, y + 10, '#6b4f3a', 3);
      p.line(x, y + 20, x + 52, y + 20, '#6b4f3a', 3);
      p.ellipse(x + 16, y - 2, 13, 6, '#9fc6d8', -0.2);
      p.ellipse(x + 36, y - 3, 13, 6, '#7fb2cc', 0.15);
    };
    crate(196, 424);
    if (!d.has(6)) crate(252, 424);
    crate(224, 392);
    p.cat(400, 428, 0.85, '#e8e3d8', d.has(11) ? null : '#5a5f6a');
  },
};

const desertObservatory = {
  name: 'The Desert Observatory',
  note: 'A telescope, a campfire and ten thousand stars.',
  diffs: [
    { x: 330, y: 150, r: 40, label: 'the telescope tilts the other way' },
    { x: 84, y: 330, r: 36, label: 'the cactus flower changes colour' },
    { x: 452, y: 404, r: 40, label: 'the fox gains a white tail tip' },
    { x: 150, y: 96, r: 34, label: 'a constellation star goes out' },
    { x: 496, y: 70, r: 34, label: 'the moon thins to a crescent' },
    { x: 196, y: 404, r: 36, label: 'the campfire flames die down' },
    { x: 104, y: 404, r: 34, label: 'the tent window goes dark' },
    { x: 280, y: 428, r: 30, label: 'the signpost arrow flips' },
    { x: 372, y: 330, r: 30, label: 'a lizard appears on the rock' },
    { x: 452, y: 262, r: 30, label: 'the lantern changes colour' },
    { x: 250, y: 60, r: 34, label: 'a satellite crosses the sky' },
    { x: 520, y: 330, r: 32, label: 'a small cactus is missing' },
  ],
  paint(p, d) {
    p.sky('#141c3d', '#3d3464');
    starfield(p, 97, 130, 300);
    p.curve([[40, 190], [180, 90], [360, 40], [540, 70]], 'rgba(220,225,255,0.16)', 34);
    p.curve([[40, 190], [180, 90], [360, 40], [540, 70]], 'rgba(240,242,255,0.14)', 16);
    // constellation
    const cons = [[104, 128], [132, 104], [158, 116], [178, 86], [206, 96]];
    for (let i = 0; i < cons.length - 1; i++) p.line(cons[i][0], cons[i][1], cons[i + 1][0], cons[i + 1][1], 'rgba(255,240,200,0.4)', 1.8);
    cons.forEach(([x, y], i) => {
      if (d.has(3) && i === 2) return;
      p.star(x, y, 6, '#ffe9a8');
    });
    if (d.has(10)) {
      p.line(218, 78, 282, 44, 'rgba(255,255,255,0.75)', 2.4);
      p.circle(286, 42, 4, '#ffffff');
      p.rect(278, 34, 16, 7, '#9fc6d8');
    }
    p.moon(496, 70, 25);
    if (d.has(4)) p.circle(483, 60, 22, '#1b2450');
    p.poly([[0, 340], [140, 292], [300, 332], [440, 296], [560, 336], [560, 470], [0, 470]], '#6b4a5e');
    p.poly([[0, 470], [0, 392], [200, 362], [400, 388], [560, 372], [560, 470]], '#8a5f4a');
    p.ellipse(150, 448, 190, 36, '#7a5340');
    p.ellipse(450, 452, 170, 34, '#7a5340');
    // observatory dome
    p.rect(262, 252, 140, 96, '#cfd6dd');
    p.rect(262, 252, 140, 14, '#a8b6ba');
    const c = p.c;
    c.fillStyle = '#e8edf2';
    c.beginPath();
    c.arc(p.x(332), p.y(252), 72, Math.PI, 0);
    c.fill();
    p.rect(318, 176, 30, 80, '#33455e');
    const tilt = d.has(0) ? 1 : -1;
    c.save();
    c.translate(p.x(333), p.y(196));
    c.rotate(tilt * 0.62);
    c.fillStyle = '#e8a13c';
    c.fillRect(-13, -86, 26, 92);
    c.fillStyle = '#c47f2a';
    c.fillRect(-13, -86, 26, 16);
    c.fillStyle = '#33455e';
    c.fillRect(-9, 2, 18, 14);
    c.restore();
    p.rect(316, 292, 34, 56, '#33455e');
    p.circle(342, 322, 3, '#e8c877');
    p.rect(278, 282, 24, 24, '#ffd98a');
    p.rect(364, 282, 24, 24, '#ffd98a');
    p.lantern(452, 262, d.has(9) ? '#5fb8a6' : '#f4a259');
    p.rect(448, 292, 8, 62, '#4c3627');
    // tent
    p.poly([[44, 438], [104, 356], [164, 438]], '#c96a4a');
    p.poly([[104, 356], [164, 438], [124, 438]], '#b85c3e');
    p.poly([[88, 438], [104, 396], [120, 438]], d.has(6) ? '#5b3628' : '#ffd98a');
    p.line(104, 356, 104, 438, '#8a4a3a', 3);
    p.flag(104, 356, 0.7, '#f4c95d');
    // campfire
    p.line(172, 430, 222, 418, '#5b3628', 8);
    p.line(222, 430, 172, 418, '#6b4230', 8);
    if (d.has(5)) {
      p.ellipse(197, 414, 13, 8, '#e86a4a');
      p.curve([[197, 404], [190, 388], [198, 374]], 'rgba(220,220,230,0.5)', 3.4);
    } else {
      p.glow(197, 398, 58, 'rgba(255,170,80,0.4)');
      p.poly([[178, 420], [197, 372], [216, 420]], '#f4762e');
      p.poly([[186, 420], [197, 388], [208, 420]], '#f4c95d');
      p.poly([[192, 420], [197, 402], [202, 420]], '#fff3d0');
    }
    p.circle(164, 434, 9, '#8a8f98'); p.circle(232, 434, 9, '#8a8f98'); p.circle(197, 440, 10, '#7a7f88');
    // cacti
    const cactus = (x, y, s, flower) => {
      p.roundRect(x - 11 * s, y - 84 * s, 22 * s, 84 * s, 11 * s, '#3f8a5a');
      p.roundRect(x - 34 * s, y - 62 * s, 14 * s, 34 * s, 7 * s, '#3f8a5a');
      p.roundRect(x - 34 * s, y - 36 * s, 26 * s, 13 * s, 6 * s, '#3f8a5a');
      p.roundRect(x + 20 * s, y - 72 * s, 14 * s, 38 * s, 7 * s, '#3f8a5a');
      p.roundRect(x + 8 * s, y - 42 * s, 26 * s, 13 * s, 6 * s, '#3f8a5a');
      if (flower) p.flower(x, y - 92 * s, flower, '#f4c95d', 0.95 * s);
    };
    cactus(84, 352, 1, d.has(1) ? '#f4c95d' : '#e86a8a');
    if (!d.has(11)) cactus(520, 356, 0.62, '#e88bb0');
    cactus(238, 372, 0.5, null);
    // signpost
    p.rect(276, 396, 8, 52, '#6b4f3a');
    const dir = d.has(7) ? -1 : 1;
    p.poly([[280, 402], [280 + dir * 46, 402], [280 + dir * 58, 412], [280 + dir * 46, 422], [280, 422]], '#a97c50');
    p.text('★', 280 + dir * 24, 413, 17, '#5b3628');
    // rock + lizard
    p.poly([[336, 356], [362, 322], [404, 330], [414, 356]], '#8a7a72');
    p.poly([[362, 322], [404, 330], [388, 356], [352, 356]], '#9a8a80');
    if (d.has(8)) {
      p.ellipse(374, 332, 17, 7, '#7ab86a', -0.15);
      p.circle(390, 328, 6, '#7ab86a');
      p.curve([[358, 334], [342, 340], [334, 332]], '#7ab86a', 4);
      p.circle(392, 326, 1.8, '#26303c');
      p.line(366, 338, 362, 346, '#7ab86a', 3.4);
      p.line(382, 338, 380, 346, '#7ab86a', 3.4);
    }
    // fox
    p.ellipse(452, 410, 34, 19, '#e08a4a');
    p.circle(486, 392, 17, '#e08a4a');
    p.poly([[474, 380], [476, 360], [486, 378]], '#e08a4a');
    p.poly([[490, 378], [500, 360], [502, 382]], '#e08a4a');
    p.poly([[474, 380], [477, 368], [484, 378]], '#5b3628');
    p.poly([[492, 378], [499, 368], [500, 380]], '#5b3628');
    p.ellipse(492, 402, 11, 8, '#f6ead8');
    p.circle(502, 398, 3.4, '#26303c');
    p.circle(488, 390, 2.6, '#26303c');
    p.curve([[420, 404], [388, 392], [378, 366]], '#e08a4a', 17);
    if (d.has(2)) p.circle(379, 364, 10, '#f6ead8');
    p.rect(428, 424, 9, 18, '#e08a4a'); p.rect(466, 424, 9, 18, '#e08a4a');
    p.rect(428, 438, 9, 6, '#5b3628'); p.rect(466, 438, 9, 6, '#5b3628');
    p.flower(140, 452, '#e88bb0', '#f4c95d', 0.8);
    p.flower(322, 452, '#f4c95d', '#c94f4f', 0.8);
  },
};

export const SCENES = [nightMarket, lighthouseCove, alpineBakery, glasshouse, harborFestival, desertObservatory];
export const PANEL_W = 560;
export const PANEL_H = 470;
