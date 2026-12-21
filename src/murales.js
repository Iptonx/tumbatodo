// Cada mural se dibuja en una hoja de 480 x 360 y luego cada ficha toma un pedacito de color.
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
  };
  return o;
}
const rayos = (o, x, y, a, b, n = 20) => { for (let i = 0; i < n; i++) { const g = i / n * PI * 2, d = PI / n; o.p(i % 2 ? a : b, x, y, x + cos(g - d) * 700, y + sin(g - d) * 700, x + cos(g + d) * 700, y + sin(g + d) * 700); } return o; };

export const MURALES = [
  { nombre: 'Machu Picchu', d: o => {
    o.fondo('#2b3f9e', '#e8577a', '#ffb347', '#ffe08a').e('#fff3b0', 340, 110, 40)
      .p('#8d5aa8', 0, 210, 60, 140, 120, 185, 190, 120, 260, 200, 360, 130, 430, 180, 480, 140, 480, 360, 0, 360)
      .s('#2e6b4f', 'M150 260C185 230 200 90 235 48C262 30 280 80 300 120C330 180 350 220 400 250L400 360L120 360Z')
      .s('#4c9460', 'M150 260C185 230 200 90 235 48C240 100 220 200 250 300L130 330Z')
      .s('#1f5a45', 'M95 262C115 215 125 175 145 165C165 170 175 230 200 262Z')
      .s('#7cbf4b', 'M0 262C90 232 200 268 300 246C380 230 440 250 480 238L480 360L0 360Z');
    for (let i = 0; i < 4; i++) o.l(i % 2 ? '#e9dcb0' : '#4f9440', 8, `M-10 ${290 + i * 20}Q150 ${268 + i * 22} 300 ${290 + i * 18}T490 ${276 + i * 21}`);
    for (const [x, y, k] of [[60, 246, 1], [112, 262, 1.1], [330, 238, 1], [384, 250, 1.15], [230, 262, .9]]) o.r('#e0cfa8', x, y, 40 * k, 26 * k).p('#8a6a4a', x - 3, y, x + 20 * k, y - 20 * k, x + 43 * k, y).r('#4a3628', x + 14 * k, y + 8 * k, 11 * k, 18 * k);
  } },
  { nombre: 'Una llama bien peinada', d: o => {
    rayos(o.fondo('#ffc527'), 240, 190, '#ffc527', '#ff9d2e', 18)
      .s('#fff6e6', 'M150 360C145 290 165 250 172 200C160 130 190 88 240 88C290 88 320 130 308 200C315 250 335 290 330 360Z')
      .s('#fff6e6', 'M178 118C158 90 158 40 176 22C200 40 208 80 206 112Z').s('#fff6e6', 'M302 118C322 90 322 40 304 22C280 40 272 80 274 112Z')
      .s('#ff8fa8', 'M182 100C172 80 172 56 179 42C192 58 196 82 195 102Z').s('#ff8fa8', 'M298 100C308 80 308 56 301 42C288 58 284 82 285 102Z')
      .e('#fff', 210, 92, 24).e('#fff', 240, 80, 28).e('#fff', 270, 92, 24)
      .e('#1d1410', 196, 158, 15, 18).e('#1d1410', 284, 158, 15, 18).e('#fff', 201, 151, 5).e('#fff', 289, 151, 5)
      .e('#f0cfa0', 240, 206, 46, 36).e('#5a3a2c', 240, 190, 17, 11).l('#5a3a2c', 6, 'M240 200L240 214M218 216Q240 236 262 216')
      .r('#e5352b', 154, 278, 172, 16).r('#1277d6', 152, 294, 176, 14).r('#18a558', 150, 308, 180, 14);
    for (let i = 0; i < 7; i++) o.p('#ffe600', 157 + i * 24, 278, 169 + i * 24, 294, 181 + i * 24, 278);
    for (const [x, k] of [[168, '#e5352b'], [312, '#1277d6']]) o.l(k, 6, `M${x} 92L${x} 126`).e(k, x, 134, 13);
  } },
  { nombre: 'Un colibrí', d: o => o.fondo('#ffe3d3', '#ff9fb2')
    .l('#1a7a4a', 10, 'M480 40C430 80 420 120 372 132').s('#e5352b', 'M372 96C330 100 318 130 316 150C340 160 380 160 396 132Z').s('#ff6b5a', 'M372 96C350 110 336 130 316 150C330 120 345 100 372 96Z').e('#ffd23c', 322, 148, 9, 7)
    .s('#0e8f8a', 'M178 150C150 90 110 40 40 18C44 80 90 150 172 192Z').s('#16b9a4', 'M178 150C160 100 130 60 80 40C90 90 120 140 172 180Z').s('#5de0c0', 'M176 152C166 120 150 90 122 72C128 104 144 134 172 168Z')
    .s('#0b5c6e', 'M150 230C110 270 70 290 26 350C70 340 90 330 100 322C100 340 96 350 92 360C130 340 170 290 186 250Z')
    .s('#12a35a', 'M232 116C262 118 270 150 250 178C232 226 190 258 146 246C130 220 160 170 190 150C196 128 212 116 232 116Z')
    .s('#f5fff0', 'M246 160C240 206 200 244 160 246C180 220 200 190 214 166Z').s('#d61f6a', 'M212 160C222 176 246 176 256 156C258 140 240 146 212 160Z')
    .s('#0b6e86', 'M196 162C206 190 180 220 130 236C120 196 150 160 196 162Z').e('#1d1410', 238, 138, 8).e('#fff', 241, 135, 3).l('#1d1410', 6, 'M256 146L318 150') },
  { nombre: 'El tumi de oro', d: o => {
    rayos(o.fondo('#7a0f2b'), 240, 150, '#a3183b', '#6b0c25', 24)
      .s('#ffcf3f', 'M210 200L270 200L276 262L204 262Z').s('#ffb52a', 'M110 262L370 262C366 330 310 352 240 352C170 352 114 330 110 262Z').s('#ffe07a', 'M130 270L350 270C340 300 300 306 240 306C180 306 140 300 130 270Z')
      .s('#ffb52a', 'M128 118C120 40 180 8 240 8C300 8 360 40 352 118L312 128L168 128Z');
    for (let i = 0; i < 9; i++) { const a = PI + (i + .5) / 9 * PI; o.e(i % 2 ? '#18b8a0' : '#e5352b', 240 + cos(a) * 92, 112 + sin(a) * 82, 9); }
    o.r('#ffd95c', 176, 92, 128, 112).r('#e5a21c', 160, 128, 18, 60).r('#e5a21c', 302, 128, 18, 60).e('#18b8a0', 169, 158, 12).e('#18b8a0', 311, 158, 12)
      .e('#fff6d8', 210, 138, 17, 11).e('#fff6d8', 270, 138, 17, 11).e('#1d1410', 210, 138, 7).e('#1d1410', 270, 138, 7).p('#d18e14', 240, 138, 254, 170, 226, 170).r('#7a0f2b', 212, 180, 56, 8).r('#18b8a0', 206, 214, 68, 10).r('#e5352b', 206, 234, 68, 10);
  } },
  { nombre: 'El gallito de las rocas', d: o => o.fondo('#0f5d4a', '#1f8f5c')
    .s('#0b4739', 'M0 0L150 0C120 60 60 90 0 90Z').s('#2fb56e', 'M480 60C400 70 370 130 380 190C430 180 470 140 480 110Z').s('#0b4739', 'M0 250C60 240 110 280 120 360L0 360Z').l('#6b3d22', 20, 'M-10 318C120 296 300 330 490 292')
    .s('#1d1410', 'M250 210C320 220 360 260 372 306C330 320 290 316 250 300Z').s('#b9c4c0', 'M262 226C300 232 322 250 330 276C300 284 276 276 258 262Z')
    .s('#ff4a1c', 'M140 122C146 60 210 30 252 60C290 86 290 130 280 160C300 210 296 270 252 300C200 316 160 280 160 232C160 200 172 184 170 168C150 160 138 146 140 122Z')
    .s('#ff7a2e', 'M140 122C146 60 210 30 252 60C230 60 190 84 184 150C160 160 140 146 140 122Z').l('#c22a0c', 5, 'M176 160C176 110 206 76 250 66')
    .e('#ffe07a', 214, 128, 14).e('#1d1410', 214, 128, 8).p('#ffc527', 146, 128, 118, 142, 150, 150).l('#ffb52a', 8, 'M216 300L214 316M244 300L246 318') },
  { nombre: 'Un tablista en la ola', d: o => o.fondo('#ff6a3d', '#ffb347', '#ffe9a8').e('#fff6d0', 130, 120, 54)
    .s('#0a5c8a', 'M0 210L480 210L480 360L0 360Z').s('#0f7fb0', 'M0 262C100 250 200 280 260 270C200 200 260 60 400 50C350 80 330 120 350 160C370 200 430 190 480 160L480 360L0 360Z')
    .s('#19b3c9', 'M300 280C240 200 290 90 400 50C330 110 320 200 400 300Z').s('#7ee0dc', 'M330 284C280 210 300 120 380 64C340 120 330 210 372 290Z')
    .l('#ffffff', 16, 'M262 190C262 110 320 54 400 48C440 46 468 70 474 98').e('#fff', 420, 60, 20).e('#fff', 452, 82, 22).e('#fff', 470, 112, 18).e('#fff', 386, 52, 15)
    .l('#ffffff', 9, 'M0 300C60 286 120 312 190 298M60 338C140 322 220 350 320 330')
    .p('#ffd400', 176, 272, 290, 236, 300, 244, 190, 286).l('#1d1410', 15, 'M222 258L236 226L262 240M236 226L246 190').l('#1d1410', 10, 'M246 196L212 200M246 196L278 184').e('#1d1410', 250, 172, 13) },
];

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
