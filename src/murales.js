// Cada mural se dibuja en una hoja de 480 x 360 y luego cada ficha toma un pedacito de color.
import { MURALES, rayos } from './dibujos.js';
export const COLS = 96, FILAS = 72;
const { PI, sin, cos } = Math;
const hoja = () => { const l = document.createElement('canvas'); l.width = 480; l.height = 360; return l; };

function lapiz(c) {
  const o = {
    fondo(...cs) { const g = c.createLinearGradient(0, 0, 0, 360); cs.forEach((k, i) => g.addColorStop(i / Math.max(1, cs.length - 1), k)); c.fillStyle = g; c.fillRect(0, 0, 480, 360); return o; },
    e(k, x, y, rx, ry = rx, giro = 0) { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, rx, ry, giro, 0, PI * 2); c.fill(); return o; },
    p(k, ...n) { c.fillStyle = k; c.beginPath(); for (let i = 0; i < n.length; i += 2) c.lineTo(n[i], n[i + 1]); c.closePath(); c.fill(); return o; },
    s(k, d) { c.fillStyle = k; c.fill(new Path2D(d)); return o; },
    l(k, g, d) { c.strokeStyle = k; c.lineWidth = g; c.lineCap = c.lineJoin = 'round'; c.stroke(new Path2D(d)); return o; },
    r(k, x, y, w, h) { c.fillStyle = k; c.fillRect(x, y, w, h); return o; },
    m(f) { f(); c.save(); c.translate(480, 0); c.scale(-1, 1); f(); c.restore(); return o; }, // lo mismo, en espejo
  };
  return o;
}
export { MURALES };

const pintarEn = d => { const l = hoja(), c = l.getContext('2d'); d(lapiz(c), c); return l; };
export const pintarMural = i => pintarEn(MURALES[i].d);

function renglones(c, texto, ancho, alto) { // el tamaño más grande que entra
  const pal = texto.trim().split(/\s+/);
  for (let t = 200; t > 24; t -= 4) {
    c.font = `${t}px Chango, Impact, sans-serif`;
    const l = [];
    for (const p of pal) { const u = l.at(-1); if (u && c.measureText(u + ' ' + p).width <= ancho) l[l.length - 1] = u + ' ' + p; else l.push(p); }
    if (l.every(x => c.measureText(x).width <= ancho) && l.length * t * 1.02 <= alto) return { t, l };
  }
  return { t: 24, l: [texto] };
}
function letrero(c, texto, tintas, borde) {
  const { t, l } = renglones(c, texto, 440, 320);
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  l.forEach((x, i) => {
    const y = 184 + (i - (l.length - 1) / 2) * t * 1.02;
    if (borde) { c.strokeStyle = borde; c.lineWidth = 16; c.strokeText(x, 240, y); }
    c.fillStyle = tintas[i % tintas.length]; c.fillText(x, 240, y);
  });
}
export const pintarFrente = texto => pintarEn((o, c) => { o.fondo('#fff1d0'); letrero(c, texto, ['#e5352b']); });
export const pintarMensaje = texto => pintarEn((o, c) => {
  rayos(o.fondo('#1277d6'), 240, 180, '#1277d6', '#0c5fb3', 22);
  const K = ['#ffc527', '#e5352b', '#fff1d0', '#19c37d', '#ff7ab0'];
  for (let i = 0; i < 90; i++) { const a = i * 2.4, r = 70 + i * 2.6; c.save(); c.translate(240 + cos(a) * r * 1.15, 180 + sin(a) * r); c.rotate(a * 3); c.fillStyle = K[i % 5]; c.fillRect(-7, -5, 14, 10); c.restore(); }
  letrero(c, texto, ['#fff1d0', '#ffc527'], '#1d1410');
});
export async function pintarFoto(archivo) { // la foto no sale de este equipo
  const b = await createImageBitmap(archivo, { imageOrientation: 'from-image' });
  const l = hoja(), c = l.getContext('2d'), k = Math.max(480 / b.width, 360 / b.height), w = b.width * k, h = b.height * k;
  c.filter = 'saturate(1.3) contrast(1.08)';
  c.drawImage(b, (480 - w) / 2, (360 - h) * .38, w, h); // un poco hacia arriba, donde suelen estar las caras
  b.close();
  return l;
}

// Color promedio que le toca a cada ficha (las filas impares van corridas media ficha)
export function repartir(l) {
  const d = l.getContext('2d').getImageData(0, 0, 480, 360).data, r = new Float32Array(COLS * FILAS * 3);
  for (let f = 0; f < FILAS; f++) for (let k = 0; k < COLS; k++) {
    const x0 = Math.min(475, k * 5 + (f % 2 ? 2 : 0)), y0 = f * 5;
    let a = 0, b = 0, c = 0;
    for (let y = y0; y < y0 + 5; y++) for (let x = x0; x < x0 + 5; x++) { const i = (y * 480 + x) * 4; a += d[i]; b += d[i + 1]; c += d[i + 2]; }
    r.set([a / 6375, b / 6375, c / 6375], (f * COLS + k) * 3);
  }
  return r;
}
