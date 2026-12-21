import * as THREE from 'three';

// Fichas de dominó: miles en una sola malla. La caída no se simula paso a paso: al empujar una se
// calcula a qué hora cae cada ficha, y el ángulo sale del reloj. Por eso se puede rebobinar.
export const ANCHO = 1, ALTO = 1.8, GROSOR = .28;
const { PI, sin, cos, asin, min, max, abs, floor, hypot } = Math;
const TOPE = 9000;

const geo = new THREE.BoxGeometry(ANCHO, ALTO, GROSOR).translate(0, ALTO / 2, 0).toNonIndexed();
{ // cara: 0 canto, 1 frente, 2 espalda (la que queda arriba al caer)
  const n = geo.attributes.normal, c = new Float32Array(n.count);
  for (let i = 0; i < n.count; i++) c[i] = n.getZ(i) > .5 ? 1 : n.getZ(i) < -.5 ? 2 : 0;
  geo.setAttribute('cara', new THREE.BufferAttribute(c, 1));
}
const frente = new THREE.InstancedBufferAttribute(new Float32Array(TOPE * 3), 3);
const espalda = new THREE.InstancedBufferAttribute(new Float32Array(TOPE * 3), 3);
const puntos = new THREE.InstancedBufferAttribute(new Float32Array(TOPE * 2), 2); // -1: ficha lisa
geo.setAttribute('frente', frente);
geo.setAttribute('espalda', espalda);
geo.setAttribute('puntos', puntos);

const mat = new THREE.MeshLambertMaterial();
mat.onBeforeCompile = s => {
  s.vertexShader = `attribute float cara; attribute vec3 frente, espalda; attribute vec2 puntos;
    varying vec3 vTinta; varying vec2 vLugar; varying vec2 vPuntos;\n` + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    // El color escondido recién aparece cuando la ficha se inclina
    float cae = puntos.x < -.5 ? 1. - smoothstep(.72, .97, instanceMatrix[1].y / length(instanceMatrix[1].xyz)) : 1.;
    vec3 canto = vec3(.93, .82, .62);
    vTinta = cara < .5 ? (puntos.x < -.5 ? mix(canto, espalda * .82, cae) : canto) : cara < 1.5 ? frente : mix(vec3(1., .88, .63), espalda, cae);
    vLugar = vec2(position.x, position.y - ${(ALTO / 2).toFixed(2)});
    vPuntos = cara < .5 ? vec2(-1.) : puntos;`);
  s.fragmentShader = `varying vec3 vTinta; varying vec2 vLugar; varying vec2 vPuntos;
    float bolita(vec2 p, vec2 c){ return 1. - smoothstep(.07, .085, length(p - c)); }
    float cuenta(vec2 p, float n){ // los puntos del 0 al 6
      float d = .24, r = 0.;
      if (mod(n, 2.) > .5) r = max(r, bolita(p, vec2(0.)));
      if (n > 1.5) r = max(r, max(bolita(p, vec2(d, d)), bolita(p, vec2(-d, -d))));
      if (n > 3.5) r = max(r, max(bolita(p, vec2(-d, d)), bolita(p, vec2(d, -d))));
      if (n > 5.5) r = max(r, max(bolita(p, vec2(d, 0.)), bolita(p, vec2(-d, 0.))));
      return r;
    }\n` + s.fragmentShader.replace('#include <color_fragment>', `
    diffuseColor.rgb = vTinta;
    if (vPuntos.x > -.5) {
      float m = vLugar.y > 0. ? cuenta(vLugar - vec2(0., .45), vPuntos.x) : cuenta(vLugar + vec2(0., .45), vPuntos.y);
      m = max(m, (1. - smoothstep(.018, .03, abs(vLugar.y))) * step(abs(vLugar.x), .36));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.045, .03, .025), m);
    }`);
};
export const malla = new THREE.InstancedMesh(geo, mat, TOPE);
malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
malla.frustumCulled = false;
malla.castShadow = malla.receiveShadow = true;
malla.count = 0;

export const fichas = [];
// x, z: dónde; nx, nz: hacia dónde mira; enlaces: fichas que empuja sí o sí
export function parar(x, z, nx, nz, tipo, cF, cE, p) {
  if (fichas.length >= TOPE) return null;
  const i = fichas.length, f = { i, x, z, nx, nz, tipo, t: Infinity, s: 1, fin: PI / 2, dura: 1, ang: -1, enlaces: null, nace: 0 };
  fichas.push(f);
  pintar(f, cF, cE);
  puntos.setXY(i, p ? p[0] : -1, p ? p[1] : -1);
  puntos.needsUpdate = true;
  malla.count = fichas.length;
  return f;
}
export function pintar(f, cF, cE) {
  if (cF) { frente.setXYZ(f.i, cF.r, cF.g, cF.b); frente.needsUpdate = true; }
  if (cE) { espalda.setXYZ(f.i, cE.r, cE.g, cE.b); espalda.needsUpdate = true; }
}
export function recortar(n) { fichas.length = min(n, fichas.length); malla.count = fichas.length; }

// ---------- Rejilla para encontrar vecinas ----------
const CELDA = 2;
let rejilla = new Map();
const llave = (x, z) => (floor(x / CELDA) + 500) * 1000 + floor(z / CELDA) + 500;
export function indexar() {
  rejilla = new Map();
  for (const f of fichas) { const k = llave(f.x, f.z); if (rejilla.has(k)) rejilla.get(k).push(f); else rejilla.set(k, [f]); }
}
export function* cerca(x, z, r) {
  for (let i = floor((x - r) / CELDA); i <= floor((x + r) / CELDA); i++) for (let j = floor((z - r) / CELDA); j <= floor((z + r) / CELDA); j++) {
    const l = rejilla.get((i + 500) * 1000 + j + 500);
    if (l) yield* l;
  }
}

// ---------- La reacción en cadena ----------
const CURVA = 1.4;
const DURA = { camino: .115, cabecera: .11, mural: .28 };
const choca = d => asin(min(.98, max(.05, (d - GROSOR) / ALTO)));
function alcanza(a, b) { // ¿la ficha a, al caer, golpea a b?
  const dx = b.x - a.x, dz = b.z - a.z, ax = a.nx * a.s, az = a.nz * a.s, delante = dx * ax + dz * az, lado = abs(dx * az - dz * ax);
  return delante > .15 && delante < ALTO * .97 && lado < ANCHO * .86 ? delante : 0;
}
// Devuelve las fichas en orden de caída, cada una con su hora
export function empujar(primera, sentido = 1) {
  indexar();
  for (const f of fichas) f.t = Infinity;
  const cola = [], orden = [];
  const meter = (f, t, s, por) => { // montículo binario por hora
    if (t >= f.t) return;
    f.t = t; f.s = s; f.por = por;
    let i = cola.push([t, f]) - 1;
    while (i && cola[(i - 1) >> 1][0] > cola[i][0]) { const p = (i - 1) >> 1; [cola[p], cola[i]] = [cola[i], cola[p]]; i = p; }
  };
  const sacar = () => {
    const r = cola[0], u = cola.pop();
    if (cola.length) {
      cola[0] = u;
      for (let i = 0; ;) { let m = i; for (const h of [2 * i + 1, 2 * i + 2]) if (h < cola.length && cola[h][0] < cola[m][0]) m = h; if (m === i) break; [cola[m], cola[i]] = [cola[i], cola[m]]; i = m; }
    }
    return r;
  };
  meter(primera, 0, sentido, null);
  while (cola.length) {
    const [t, f] = sacar();
    if (t > f.t || f.lista === empujar.vez) continue;
    f.lista = empujar.vez;
    orden.push(f);
    f.dura = DURA[f.tipo];
    let apoyo = 9;
    for (const g of cerca(f.x, f.z, ALTO + .3)) {
      const d = g !== f && alcanza(f, g);
      if (!d) continue;
      apoyo = min(apoyo, d);
      const c = g.nx * f.nx * f.s + g.nz * f.nz * f.s;
      if (abs(c) < .12 || f.tipo === 'cabecera' || g.tipo === 'cabecera') continue; // de canto no se cae
      meter(g, t + f.dura * (choca(d) / (PI / 2)) ** (1 / CURVA), c > 0 ? 1 : -1, f);
    }
    f.fin = PI / 2 - (apoyo < 9 ? asin(min(1, GROSOR / apoyo)) : 0);
    if (f.enlaces) for (const g of f.enlaces) meter(g, t + f.dura * .45, 1, f);
  }
  empujar.vez++;
  return orden;
}
empujar.vez = 1;

export const angulo = (f, reloj) => {
  const u = (reloj - f.t) / f.dura;
  if (!(u > 0)) return 0;
  if (u < 1) return f.fin * u ** CURVA;
  const v = u - 1; // rebotito
  return f.fin - .07 * exp1(v) * abs(sin(v * 3.2));
};
const exp1 = v => v > 4 ? 0 : Math.exp(-v * 1.6) * (1 - v / 4);

const nacer = u => u >= 1 ? 1 : u <= 0 ? .001 : 1 - (1 - u) ** 3 * cos(u * 5);
export function mover(reloj, ahora) { // true si algo cambió
  const m = malla.instanceMatrix.array;
  let hubo = false;
  for (const f of fichas) {
    const a = angulo(f, reloj), k = f.nace > ahora - .5 ? nacer((ahora - f.nace) / .35) : 1, v = a + k * 10;
    if (v === f.ang) continue;
    f.ang = v;
    hubo = true;
    const o = f.i * 16, s = sin(a), c = cos(a), fx = f.nx * f.s, fz = f.nz * f.s, g = GROSOR / 2 * (1 - c);
    m[o] = f.nz * k; m[o + 1] = 0; m[o + 2] = -f.nx * k; m[o + 3] = 0;
    m[o + 4] = fx * s * k; m[o + 5] = c * k; m[o + 6] = fz * s * k; m[o + 7] = 0;
    m[o + 8] = f.s * fx * c * k; m[o + 9] = -f.s * s * k; m[o + 10] = f.s * fz * c * k; m[o + 11] = 0;
    m[o + 12] = f.x + fx * g; m[o + 13] = GROSOR / 2 * s; m[o + 14] = f.z + fz * g; m[o + 15] = 1;
  }
  if (hubo) malla.instanceMatrix.needsUpdate = true;
  return hubo;
}
