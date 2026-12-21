// Cada ficha suena a madera: una nota de marimba seca y un golpecito
let ctx, salida, activo = true, ultima = 0;
const notas = new Map(), { sin, exp, PI, random, min, max, round } = Math;
const PENTA = [0, 2, 4, 7, 9];
const hz = g => 196 * 2 ** ((12 * Math.floor(g / 5) + PENTA[g % 5]) / 12);

export function despertar() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      salida = ctx.createDynamicsCompressor();
      salida.threshold.value = -16;
      salida.connect(ctx.destination);
    }
    ctx.resume();
  } catch { ctx = null; }
}
export function silenciar(v) { activo = !v; }

function muestra(g) {
  if (notas.has(g)) return notas.get(g);
  const sr = ctx.sampleRate, b = ctx.createBuffer(1, round(sr * .4), sr), y = b.getChannelData(0), w = 2 * PI * hz(g);
  for (let i = 0; i < y.length; i++) {
    const t = i / sr;
    y[i] = (sin(w * t) * exp(-t * 13) + .35 * sin(w * 3.93 * t) * exp(-t * 38) + (random() * 2 - 1) * .5 * exp(-t * 260)) * min(1, t * 1500, (y.length - i) / 400);
  }
  notas.set(g, b);
  return b;
}
export function toc(grado, vol = .3, pan = 0, espera = 0) {
  if (!ctx || !activo) return;
  const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner();
  s.buffer = muestra(max(0, min(19, round(grado))));
  g.gain.value = vol;
  p.pan.value = max(-.8, min(.8, pan));
  s.connect(g).connect(p).connect(salida);
  s.start(ctx.currentTime + espera);
}
// Con miles cayendo a la vez se escuchan algunas, no todas
export function lluvia(grado, vol, pan) {
  if (!ctx || ctx.currentTime - ultima < .034) return;
  ultima = ctx.currentTime;
  toc(grado, vol, pan);
}
export const final = () => [5, 7, 9, 10, 12, 14].forEach((g, i) => toc(g, .32, (i - 2.5) * .2, i * .09));
