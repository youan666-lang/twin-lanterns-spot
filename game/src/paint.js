// paint.js — small canvas primitives every scene painter shares.
// A Painter is bound to one panel: all coordinates are panel-local
// (0..560 wide, 0..470 tall) so the same scene code draws both panels.

export class Painter {
  constructor(ctx, ox, oy) {
    this.c = ctx;
    this.ox = ox;
    this.oy = oy;
  }

  x(v) { return this.ox + v; }
  y(v) { return this.oy + v; }

  sky(top, bottom) {
    const g = this.c.createLinearGradient(0, this.oy, 0, this.oy + 470);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    this.c.fillStyle = g;
    this.c.fillRect(this.ox, this.oy, 560, 470);
  }

  rect(x, y, w, h, color) {
    this.c.fillStyle = color;
    this.c.fillRect(this.x(x), this.y(y), w, h);
  }

  roundRect(x, y, w, h, r, color) {
    const c = this.c;
    c.fillStyle = color;
    c.beginPath();
    c.roundRect(this.x(x), this.y(y), w, h, r);
    c.fill();
  }

  circle(x, y, r, color) {
    const c = this.c;
    c.fillStyle = color;
    c.beginPath();
    c.arc(this.x(x), this.y(y), r, 0, Math.PI * 2);
    c.fill();
  }

  ring(x, y, r, color, width = 3) {
    const c = this.c;
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.arc(this.x(x), this.y(y), r, 0, Math.PI * 2);
    c.stroke();
  }

  ellipse(x, y, rx, ry, color, rot = 0) {
    const c = this.c;
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(this.x(x), this.y(y), rx, ry, rot, 0, Math.PI * 2);
    c.fill();
  }

  poly(points, color) {
    const c = this.c;
    c.fillStyle = color;
    c.beginPath();
    points.forEach(([px, py], i) => {
      if (i === 0) c.moveTo(this.x(px), this.y(py));
      else c.lineTo(this.x(px), this.y(py));
    });
    c.closePath();
    c.fill();
  }

  line(x1, y1, x2, y2, color, width = 3) {
    const c = this.c;
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(this.x(x1), this.y(y1));
    c.lineTo(this.x(x2), this.y(y2));
    c.stroke();
  }

  curve(points, color, width = 3) {
    const c = this.c;
    c.strokeStyle = color;
    c.lineWidth = width;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(this.x(points[0][0]), this.y(points[0][1]));
    for (let i = 1; i < points.length - 1; i++) {
      const mx = (points[i][0] + points[i + 1][0]) / 2;
      const my = (points[i][1] + points[i + 1][1]) / 2;
      c.quadraticCurveTo(this.x(points[i][0]), this.y(points[i][1]), this.x(mx), this.y(my));
    }
    const last = points[points.length - 1];
    c.lineTo(this.x(last[0]), this.y(last[1]));
    c.stroke();
  }

  text(str, x, y, size, color, align = 'center', weight = '700') {
    const c = this.c;
    c.fillStyle = color;
    c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.fillText(str, this.x(x), this.y(y));
  }

  star(x, y, r, color) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rad = i % 2 === 0 ? r : r * 0.45;
      pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad]);
    }
    this.poly(pts, color);
  }

  heart(x, y, s, color) {
    const c = this.c;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(this.x(x), this.y(y + s * 0.9));
    c.bezierCurveTo(this.x(x - s * 1.3), this.y(y), this.x(x - s * 0.7), this.y(y - s), this.x(x), this.y(y - s * 0.35));
    c.bezierCurveTo(this.x(x + s * 0.7), this.y(y - s), this.x(x + s * 1.3), this.y(y), this.x(x), this.y(y + s * 0.9));
    c.fill();
  }

  glow(x, y, r, color) {
    const g = this.c.createRadialGradient(this.x(x), this.y(y), 0, this.x(x), this.y(y), r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(255,220,150,0)');
    this.c.fillStyle = g;
    this.c.beginPath();
    this.c.arc(this.x(x), this.y(y), r, 0, Math.PI * 2);
    this.c.fill();
  }

  lantern(x, y, body, cap = '#5b3a29') {
    this.glow(x, y, 42, 'rgba(255,205,110,0.35)');
    this.line(x, y - 34, x, y - 18, cap, 3);
    this.ellipse(x, y, 17, 21, body);
    this.ellipse(x, y, 8, 20, 'rgba(255,255,255,0.28)');
    this.rect(x - 9, y - 24, 18, 6, cap);
    this.rect(x - 9, y + 18, 18, 6, cap);
    this.line(x, y + 24, x, y + 36, '#c94f4f', 3);
    this.circle(x, y + 39, 3.5, '#c94f4f');
  }

  tree(x, y, s, leaf, trunk = '#5b4232') {
    this.rect(x - 4 * s, y - 34 * s, 8 * s, 36 * s, trunk);
    this.circle(x, y - 58 * s, 30 * s, leaf);
    this.circle(x - 24 * s, y - 40 * s, 21 * s, leaf);
    this.circle(x + 24 * s, y - 40 * s, 21 * s, leaf);
    this.circle(x - 10 * s, y - 66 * s, 16 * s, 'rgba(255,255,255,0.16)');
  }

  pine(x, y, s, color) {
    this.rect(x - 3 * s, y - 14 * s, 6 * s, 16 * s, '#4c3627');
    this.poly([[x, y - 92 * s], [x - 24 * s, y - 44 * s], [x + 24 * s, y - 44 * s]], color);
    this.poly([[x, y - 72 * s], [x - 30 * s, y - 18 * s], [x + 30 * s, y - 18 * s]], color);
  }

  house(x, y, w, h, wall, roof, lit = true) {
    this.rect(x, y, w, h, wall);
    this.poly([[x - 8, y + 2], [x + w / 2, y - h * 0.55], [x + w + 8, y + 2]], roof);
    this.rect(x + w * 0.38, y + h * 0.45, w * 0.24, h * 0.55, '#4c3627');
    this.circle(x + w * 0.56, y + h * 0.72, 3, '#e8c877');
    const win = lit ? '#ffd98a' : '#33455e';
    this.rect(x + w * 0.12, y + h * 0.28, w * 0.18, h * 0.26, win);
    this.rect(x + w * 0.7, y + h * 0.28, w * 0.18, h * 0.26, win);
    this.line(x + w * 0.21, y + h * 0.28, x + w * 0.21, y + h * 0.54, '#4c3627', 2);
    this.line(x + w * 0.79, y + h * 0.28, x + w * 0.79, y + h * 0.54, '#4c3627', 2);
  }

  cat(x, y, s, fur, patch = null) {
    this.ellipse(x, y, 26 * s, 16 * s, fur);
    this.circle(x + 24 * s, y - 14 * s, 14 * s, fur);
    this.poly([[x + 14 * s, y - 24 * s], [x + 18 * s, y - 38 * s], [x + 24 * s, y - 25 * s]], fur);
    this.poly([[x + 26 * s, y - 26 * s], [x + 34 * s, y - 38 * s], [x + 36 * s, y - 22 * s]], fur);
    this.curve([[x - 24 * s, y - 2 * s], [x - 42 * s, y - 16 * s], [x - 38 * s, y - 34 * s]], fur, 7 * s);
    if (patch) this.ellipse(x - 6 * s, y - 6 * s, 12 * s, 9 * s, patch);
    this.circle(x + 29 * s, y - 16 * s, 2.2 * s, '#26303c');
    this.line(x + 34 * s, y - 8 * s, x + 44 * s, y - 10 * s, 'rgba(38,48,60,0.6)', 1.4);
    this.line(x + 34 * s, y - 6 * s, x + 44 * s, y - 3 * s, 'rgba(38,48,60,0.6)', 1.4);
    this.rect(x + 8 * s, y + 10 * s, 7 * s, 12 * s, fur);
    this.rect(x - 16 * s, y + 10 * s, 7 * s, 12 * s, fur);
  }

  bird(x, y, s, body, wing) {
    this.ellipse(x, y, 16 * s, 11 * s, body, -0.25);
    this.circle(x + 14 * s, y - 8 * s, 8 * s, body);
    this.poly([[x + 21 * s, y - 9 * s], [x + 31 * s, y - 6 * s], [x + 21 * s, y - 4 * s]], '#e8a13c');
    this.ellipse(x - 2 * s, y - 2 * s, 10 * s, 6 * s, wing, -0.5);
    this.poly([[x - 14 * s, y - 2 * s], [x - 28 * s, y - 10 * s], [x - 25 * s, y + 3 * s]], wing);
    this.circle(x + 16 * s, y - 10 * s, 1.8 * s, '#26303c');
    this.line(x + 2 * s, y + 10 * s, x + 2 * s, y + 17 * s, '#e8a13c', 2);
    this.line(x + 8 * s, y + 10 * s, x + 8 * s, y + 17 * s, '#e8a13c', 2);
  }

  flower(x, y, petal, center = '#f4c95d', s = 1) {
    this.line(x, y + 16 * s, x, y + 2 * s, '#3f7a4a', 2.5);
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      this.circle(x + Math.cos(a) * 7 * s, y + Math.sin(a) * 7 * s, 6 * s, petal);
    }
    this.circle(x, y, 4.5 * s, center);
  }

  boat(x, y, s, hull, sail) {
    this.poly([[x - 42 * s, y], [x + 42 * s, y], [x + 30 * s, y + 18 * s], [x - 30 * s, y + 18 * s]], hull);
    this.line(x, y, x, y - 58 * s, '#4c3627', 4 * s);
    this.poly([[x + 3 * s, y - 56 * s], [x + 3 * s, y - 6 * s], [x + 34 * s, y - 6 * s]], sail);
    this.poly([[x - 3 * s, y - 48 * s], [x - 3 * s, y - 6 * s], [x - 26 * s, y - 6 * s]], 'rgba(255,255,255,0.85)');
  }

  cloud(x, y, s, color) {
    this.ellipse(x, y, 34 * s, 15 * s, color);
    this.circle(x - 20 * s, y + 3 * s, 15 * s, color);
    this.circle(x + 18 * s, y + 3 * s, 17 * s, color);
    this.circle(x + 2 * s, y - 9 * s, 18 * s, color);
  }

  moon(x, y, r, color = '#f6e7bd') {
    this.glow(x, y, r * 2.6, 'rgba(246,231,189,0.4)');
    this.circle(x, y, r, color);
    this.circle(x - r * 0.35, y - r * 0.2, r * 0.16, 'rgba(190,170,120,0.5)');
    this.circle(x + r * 0.3, y + r * 0.35, r * 0.12, 'rgba(190,170,120,0.5)');
  }

  sun(x, y, r, color = '#ffd166') {
    this.glow(x, y, r * 2.8, 'rgba(255,209,102,0.45)');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.line(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25,
        x + Math.cos(a) * r * 1.65, y + Math.sin(a) * r * 1.65, color, 5);
    }
    this.circle(x, y, r, color);
  }

  flag(x, y, s, color) {
    this.line(x, y, x, y - 44 * s, '#4c3627', 3);
    this.poly([[x, y - 44 * s], [x + 30 * s, y - 37 * s], [x, y - 29 * s]], color);
  }

  bunting(x1, y1, x2, y2, colors, n = 9) {
    const sag = 26;
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      pts.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag]);
    }
    this.curve(pts, 'rgba(60,44,32,0.75)', 2);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t + Math.sin(t * Math.PI) * sag;
      this.poly([[px - 9, py], [px + 9, py], [px, py + 17]], colors[i % colors.length]);
    }
  }
}
