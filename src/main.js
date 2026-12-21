import '@fontsource/chango/latin-400.css';
import '@fontsource/familjen-grotesk/latin-700.css';
import './estilo.css';
import * as THREE from 'three';
import * as F from './fichas.js';
import * as D from './murales.js';
import * as S from './sonido.js';

const $ = id => document.getElementById(id);
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const { PI, sin, cos, min, max, abs, hypot, floor, exp, random, round, atan2, tan, sqrt } = Math;
const mezcla = (a, b, t) => a + (b - a) * t, suave = t => (t = max(0, min(1, t)), t * t * (3 - 2 * t));
const lienzo = $('escena');

// ---------- Escena ----------
const renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false;
const escena = new THREE.Scene();
escena.background = new THREE.Color('#06352a');
escena.fog = new THREE.Fog('#06352a', 150, 420);
const camara = new THREE.PerspectiveCamera(38, 1, .5, 900);
const sol = new THREE.DirectionalLight('#fff0d2', 2.5);
sol.position.set(-60, 110, -46);
sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -82, right: 82, top: 72, bottom: -72, near: 10, far: 260 });
sol.shadow.normalBias = .06;
const frontal = new THREE.DirectionalLight('#fff4e0', 1.5); // para que se lea lo que está de pie
frontal.position.set(10, 25, 90);
escena.add(sol, frontal, new THREE.HemisphereLight('#fffaf0', '#3d7a63', 1.75), F.malla);
{ // paño de la mesa
  const l = document.createElement('canvas'), c = l.getContext('2d');
  l.width = l.height = 256;
  c.fillStyle = '#12705a'; c.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { c.fillStyle = random() < .5 ? '#ffffff0d' : '#00000012'; c.fillRect(random() * 256, random() * 256, 1 + random() * 3, 1); }
  const t = new THREE.CanvasTexture(l);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(50, 50); t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200).rotateX(-PI / 2), new THREE.MeshLambertMaterial({ map: t }));
  m.receiveShadow = true;
  escena.add(m);
}

// ---------- El mural: casi siete mil fichas, más la cabecera que las empuja ----------
const PX = 1.06, PZ = .9, Z0 = -32, ZC = Z0 - 1.15, BORDE = { x: 53, z0: ZC - 2.4, z1: Z0 + PZ * D.FILAS + 1 };
const color = c => new THREE.Color(c), CREMA = color('#fff1d0'), ROJO = color('#e5352b');
const campo = [], tmpF = new THREE.Color(), tmpE = new THREE.Color();
for (let f = 0; f < D.FILAS; f++) for (let k = 0; k < D.COLS; k++) campo.push(F.parar((k - (D.COLS - 1) / 2 + (f % 2 ? .25 : -.25)) * PX, Z0 + f * PZ, 0, 1, 'mural', CREMA, CREMA));
const meta = F.parar(0, ZC, 0, 1, 'camino', ROJO, ROJO, [6, 6]);
{
  const primera = campo.slice(0, D.COLS), abajo = x => primera.filter(f => abs(f.x - x) < PX * .75);
  meta.enlaces = abajo(0);
  for (const s of [-1, 1]) {
    let antes = meta;
    for (let k = 1; k <= D.COLS / 2; k++) {
      const f = F.parar(s * k * PX, ZC, s, 0, 'cabecera', ROJO, ROJO);
      f.enlaces = abajo(f.x);
      antes.enlaces.push(f);
      antes = f;
    }
  }
}
const BASE = F.fichas.length;
const aro = new THREE.Mesh(new THREE.RingGeometry(2.1, 2.5, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ffc527', transparent: true, depthWrite: false }));
aro.position.set(0, .04, ZC);
escena.add(aro);

// Los murales salen barajados y ninguno se repite hasta haberlos visto todos, aunque se cierre la página
let vistos = [];
try { vistos = JSON.parse(localStorage.getItem('tumbatodo-vistos')) || []; } catch { /* sin memoria no pasa nada */ }
function sortear() {
  const todos = D.MURALES.map(m => m.nombre), ultimo = vistos.at(-1);
  let quedan = todos.filter(n => !vistos.includes(n));
  if (!quedan.length) { vistos = []; quedan = todos.filter(n => n !== ultimo); }
  const nombre = quedan[floor(random() * quedan.length)];
  vistos.push(nombre);
  try { localStorage.setItem('tumbatodo-vistos', JSON.stringify(vistos)); } catch { /* igual */ }
  return { nombre, i: todos.indexOf(nombre) };
}
let mural = sortear(), titulo = true; // titulo: las fichas de pie dicen TUMBA TODO
function vestir(frente, espalda) { // cambia lo que se ve de pie y lo que aparece al caer
  const a = frente && D.repartir(frente), b = espalda && D.repartir(espalda);
  campo.forEach((f, i) => {
    if (a) tmpF.setRGB(a[i * 3], a[i * 3 + 1], a[i * 3 + 2], THREE.SRGBColorSpace);
    if (b) { tmpE.setRGB(b[i * 3], b[i * 3 + 1], b[i * 3 + 2], THREE.SRGBColorSpace); f.brillo = (b[i * 3] + b[i * 3 + 1] + b[i * 3 + 2]) / 3; }
    F.pintar(f, a && tmpF, b && tmpE);
  });
}

// ---------- Caminos ----------
const PASO = 1.06, MAX_CAMINO = 1500;
const PALETA = ['#fff1d0', '#ffc527', '#ff8a2a', '#e5352b', '#ff8a2a', '#ffc527'].map(color);
let trazos = [];
let estado = 'lista', tiempo = 0, reloj = -1, orden = [], van = 0, fin = 0, guia = [], tMeta = Infinity, sucio = true, rebobinando = null;
const cuantas = () => F.fichas.length - BASE;
function ficha(x, z, nx, nz, trazo) {
  if (cuantas() >= MAX_CAMINO) return null;
  // Donde ya pasa otro camino se deja el hueco: así se cruzan sin chocarse
  const propias = new Set(trazo.slice(-4));
  for (let i = F.fichas.length - 1; i >= BASE; i--) { const o = F.fichas[i]; if (!propias.has(o) && hypot(o.x - x, o.z - z) < .8) return null; }
  const n = cuantas(), c = PALETA[floor(n / 5) % PALETA.length], f = F.parar(x, z, nx, nz, 'camino', c, c, [floor(random() * 7), floor(random() * 7)]);
  f.nace = tiempo;
  trazo.push(f);
  return f;
}
function encarar(f, nx, nz) { const l = hypot(nx, nz) || 1; f.nx = nx / l; f.nz = nz / l; f.ang = -1; }
function sembrar(puntos, trazo) { // recorre una curva y para fichas a paso parejo
  const c = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => V(x, 0, z)), false, 'centripetal');
  c.arcLengthDivisions = 600;
  const n = round(c.getLength() / PASO);
  for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); ficha(p.x, p.z, t.x, t.z, trazo); }
}
function caminoInicial() {
  const t = [];
  sembrar([[-22, 41], [-33, 45], [-44, 39], [-55, 44], [-60, 33], [-56, 20], [-61, 7], [-56, -6], [-61, -20], [-57, -36], [-44, -45], [-30, -39], [-15, -46], [-3, -43], [0, ZC - 1.2]], t);
  trazos = [t];
}
function borrarCaminos() { F.recortar(BASE); trazos = []; }

// ---------- Partida ----------
const poner = e => { estado = e; document.body.dataset.estado = e; $('principal').textContent = e === 'caida' ? 'Rebobinar' : '¡Tumba!'; };
const miles = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f');
let relojAviso;
function avisar(t, seg = 5) {
  $('aviso').textContent = t;
  $('aviso').classList.remove('fuera');
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => $('aviso').classList.add('fuera'), seg * 1000);
}
function tumbar(f) {
  if (estado !== 'lista') return;
  S.despertar();
  const opciones = f ? [[f, 1], [f, -1]] : trazos.flatMap(t => t.length ? [[t[0], 1], [t.at(-1), -1]] : []);
  if (f && f.tipo !== 'camino') opciones.length = 1; // las del mural caen hacia adelante
  if (!opciones.length) opciones.push([meta, 1]);
  let mejor = null;
  for (const [g, s] of opciones) { const n = F.empujar(g, s).length; if (!mejor || n > mejor.n) mejor = { g, s, n }; }
  orden = F.empujar(mejor.g, mejor.s);
  orden.forEach((o, i) => { o.puesto = i; });
  van = 0; reloj = 0;
  fin = orden.at(-1).t + .7;
  tMeta = meta.t;
  // La cámara sigue la cadena que lleva hasta el mural
  let u = meta.t < Infinity ? meta : orden.filter(o => o.tipo === 'camino').at(-1);
  guia = [];
  for (; u; u = u.por) guia.unshift(u);
  if (guia.length < 12) guia = [];
  poner('cayendo');
}
function terminar() {
  poner('caida');
  $('hora').value = 1;
  const completo = campo.every(f => f.t < Infinity);
  $('nombre').textContent = completo ? mural.nombre : orden.length < 40 ? 'Casi, casi' : 'Faltaron algunas';
  $('total').textContent = `${miles(orden.length)} ${orden.length === 1 ? 'ficha' : 'fichas'} en el suelo${completo ? '' : '. Rebobina y empuja un camino que llegue a la ficha roja'}`;
  $('revelado').hidden = false;
  if (completo) S.final();
}
function rebobinar(luego) {
  if (estado === 'rebobina') { rebobinando.luego = luego; return; } // vale lo último que se pidió
  if (estado === 'cayendo') levantar();
  if (estado !== 'caida') return luego?.();
  $('revelado').hidden = true;
  rebobinando = { de: reloj, t: 0, dura: min(2.6, .6 + reloj * .16), luego };
  poner('rebobina');
}
function levantar() {
  for (const f of F.fichas) f.t = Infinity;
  reloj = -1; orden = []; guia = []; tMeta = Infinity;
  poner('lista');
}
function cambiar(nuevo, hoja, aviso) { // levanta todo y esconde otro dibujo
  rebobinar(() => { mural = nuevo; titulo = false; vestir(D.pintarFrente('?'), hoja); if (!trazos.length) caminoInicial(); sucio = true; avisar(aviso); });
}

// ---------- Cámara ----------
const VISTA = { mesa: { x: 63, z0: -48, z1: 47 }, mural: { x: 53.5, z0: -34, z1: 34 } };
const vistas = {};
function encuadrar() {
  renderer.setPixelRatio(min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight, false);
  camara.aspect = innerWidth / innerHeight;
  camara.updateProjectionMatrix();
  // Busca la distancia justa para que entre todo, dejando sitio a los letreros y botones
  const parado = camara.aspect < .8, sup = 1 - 2 * 76 / innerHeight;
  for (const [n, v] of Object.entries(VISTA)) {
    const inf = -1 + 2 * (parado ? 190 : n === 'mural' ? 140 : 84) / innerHeight;
    const e = (n === 'mural' ? 68 : parado ? 62 : 52) * PI / 180;
    let d = 60, sitios = [];
    for (; d < 500 && !sitios.length; d += 3) for (let zc = -90; zc <= 60; zc += 3) {
      camara.position.set(0, sin(e) * d, zc + cos(e) * d); camara.lookAt(0, 0, zc); camara.updateMatrixWorld();
      const ok = [[-v.x, v.z0], [v.x, v.z0], [-v.x, v.z1], [v.x, v.z1]].every(([x, z]) => { const p = V(x, z === v.z0 ? 1.8 : 0, z).project(camara); return abs(p.x) < .97 && p.y < sup && p.y > inf; });
      if (ok) sitios.push(zc);
    }
    vistas[n] = { az: 0, el: e, d, x: 0, z: sitios[sitios.length >> 1] ?? 0 };
  }
  escena.fog.near = vistas.mesa.d * 1.15; escena.fog.far = vistas.mesa.d * 2.6;
  sucio = true;
}
const cam = { az: 0, el: 1, d: 100, x: 0, z: 0 }, raton = { x: 0, y: 0 };
function enGuia(t) { // punto de la cadena a esa hora
  if (t <= guia[0].t) return [guia[0].x, guia[0].z];
  let a = 0, b = guia.length - 1;
  if (t >= guia[b].t) return [guia[b].x, guia[b].z];
  while (b - a > 1) { const m = (a + b) >> 1; if (guia[m].t > t) b = m; else a = m; }
  const p = guia[a], q = guia[b], k = (t - p.t) / (q.t - p.t);
  return [mezcla(p.x, q.x, k), mezcla(p.z, q.z, k)];
}
const suavizado = (t, r) => { let x = 0, z = 0; for (let i = -3; i <= 3; i++) { const p = enGuia(t + i * r / 3); x += p[0] / 7; z += p[1] / 7; } return [x, z]; };
let trazando = null, toque = null;
function enfocar(dt) {
  let v = estado === 'caida' || (estado === 'cayendo' && !guia.length) ? vistas.mural : vistas.mesa, rapidez = 2.2;
  if (estado === 'cayendo' && guia.length) {
    const u = guia.at(-1).t, k = suave((reloj - u + .9) / 3.4), [x, z] = suavizado(min(reloj, u) + .25, .5), [ax, az] = suavizado(min(reloj, u) - .75, .5);
    const cerca = { az: hypot(ax - x, az - z) < .3 ? cam.az : atan2(ax - x, az - z), el: .5, d: 15, x, z }, m = tMeta < Infinity ? vistas.mural : vistas.mesa;
    let da = m.az - cerca.az; da = atan2(sin(da), cos(da));
    if (abs(da) > 2.6) da = -abs(da); // siempre da la vuelta por el mismo lado
    v = { az: cerca.az + da * k, el: mezcla(cerca.el, m.el, k) + sin(k * PI) * .18, d: mezcla(cerca.d, m.d, k), x: mezcla(x, m.x, k), z: mezcla(z, m.z, k) };
    rapidez = mezcla(4.5, 7, k);
  }
  const f = 1 - exp(-dt * rapidez);
  let da = v.az - cam.az; da = atan2(sin(da), cos(da));
  cam.az += da * f;
  for (const c of ['el', 'd', 'x', 'z']) cam[c] += (v[c] - cam[c]) * f;
  const mece = (estado === 'lista' || estado === 'caida') && !toque, az = cam.az + (mece ? raton.x * .07 : 0), el = min(1.5, cam.el + (mece ? raton.y * .04 : 0));
  camara.position.set(cam.x + sin(az) * cos(el) * cam.d, max(2.5, sin(el) * cam.d), cam.z + cos(az) * cos(el) * cam.d);
  camara.lookAt(cam.x, 0, cam.z);
}

// ---------- Ciclo ----------
const ESCALERA = [5, 7, 8, 9, 10, 9, 8, 7];
function sonar(f) {
  const pan = f.x / 60, i = f.puesto;
  if (f.tipo === 'camino') S.toc(ESCALERA[floor(i / 2) % 8] + floor(i / 16) % 4, .22, pan);
  else S.lluvia(4 + (f.brillo ?? .5) * 13, .2, pan);
}
function paso(dt) {
  tiempo += dt;
  if (estado === 'cayendo') {
    reloj += dt;
    while (van < orden.length && orden[van].t <= reloj) sonar(orden[van++]);
    $('cuenta').textContent = miles(van);
    if (reloj > fin) terminar();
  } else if (estado === 'rebobina') {
    const r = rebobinando, antes = van;
    r.t += dt;
    reloj = r.de * (1 - suave(r.t / r.dura));
    while (van > 0 && orden[van - 1].t > reloj) van--;
    if (van !== antes) S.lluvia(3 + 14 * van / orden.length, .16, 0);
    $('cuenta').textContent = miles(van);
    if (r.t >= r.dura) { levantar(); rebobinando = null; r.luego?.(); }
  }
  aro.visible = estado === 'lista';
  aro.scale.setScalar(1 + .12 * sin(tiempo * 4));
}
function dibujar(dt) {
  enfocar(dt);
  if (F.mover(reloj, tiempo) || sucio) { renderer.shadowMap.needsUpdate = true; sucio = false; }
  renderer.render(escena, camara);
}

// ---------- Tocar y dibujar ----------
const rayo = new THREE.Raycaster(), suelo = new THREE.Plane(V(0, 1, 0), 0), apoyo = V();
const apuntar = e => rayo.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2), camara);
function enMesa(e) {
  apuntar(e);
  if (!rayo.ray.intersectPlane(suelo, apoyo)) return null;
  let x = max(-76, min(76, apoyo.x)), z = max(-62, min(60, apoyo.z));
  if (abs(x) < BORDE.x && z > BORDE.z0 && z < BORDE.z1) { // el camino bordea el mural
    const cerca = min(BORDE.x - abs(x), z - BORDE.z0, BORDE.z1 - z);
    if (cerca === z - BORDE.z0) z = BORDE.z0; else if (cerca === BORDE.z1 - z) z = BORDE.z1; else x = BORDE.x * (x < 0 ? -1 : 1);
  }
  return { x, z };
}
function fichaEn(e) {
  apuntar(e);
  const r = rayo.ray, c = V(), radio = (e.pointerType === 'mouse' ? 7 : 16) * 2 * tan(camara.fov * PI / 360) / innerHeight;
  let m = null, nota = Infinity;
  for (const f of F.fichas) {
    c.set(f.x, .9, f.z).sub(r.origin);
    const l = c.dot(r.direction), d = sqrt(max(0, c.lengthSq() - l * l));
    if (d < max(.95, radio * l) && d * 6 + l < nota) { nota = d * 6 + l; m = f; }
  }
  return m;
}
function empezarTrazo(p) {
  // Si arranca pegado al final de otro camino, lo continúa
  const previo = trazos.find(t => t.length && hypot(t.at(-1).x - p.x, t.at(-1).z - p.z) < 4), u = previo?.at(-1);
  trazando = { t: previo || [], x: u?.x ?? p.x, z: u?.z ?? p.z, qx: p.x, qz: p.z, nuevo: !previo, u: u || null };
  if (!previo) trazos.push(trazando.t);
}
function seguirTrazo(p) {
  const s = trazando;
  s.qx = mezcla(s.qx, p.x, .55); s.qz = mezcla(s.qz, p.z, .55);
  for (let d; (d = hypot(s.qx - s.x, s.qz - s.z)) >= PASO;) {
    const nx = (s.qx - s.x) / d, nz = (s.qz - s.z) / d;
    if (s.nuevo) { s.u = ficha(s.x, s.z, nx, nz, s.t); s.nuevo = false; }
    s.x += nx * PASO; s.z += nz * PASO;
    const antes = s.u, f = ficha(s.x, s.z, nx, nz, s.t);
    if (antes && f) encarar(antes, antes.nx + nx, antes.nz + nz);
    if (f) S.toc(2 + cuantas() % 9, .12, s.x / 60);
    s.u = f;
  }
  sucio = true;
}
function cerrarTrazo() {
  const s = trazando;
  trazando = null;
  if (s.t.length < 2) { trazos = trazos.filter(t => t.length > 1); return; }
  const u = s.t.at(-1), d = hypot(u.x, u.z - ZC);
  if (d < 11 && d > 1.6) { // ya casi llega: se completa solo hasta la ficha roja
    const antes = s.t.length;
    sembrar([[u.x + u.nx * PASO, u.z + u.nz * PASO], [u.x * .45, min(ZC - 2.6, u.z + u.nz * 2)], [0, ZC - 1.2]], s.t);
    if (s.t.length > antes) avisar('¡Conectado! Ahora empuja la primera ficha');
  } else if (trazos.length === 1) avisar('Lleva el camino hasta la ficha roja, detrás del mural');
}
lienzo.addEventListener('pointerdown', e => {
  S.despertar();
  if (estado !== 'lista' || toque) return;
  try { lienzo.setPointerCapture(e.pointerId); } catch { /* puntero sintético */ }
  toque = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
lienzo.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') { raton.x = e.clientX / innerWidth * 2 - 1; raton.y = 1 - e.clientY / innerHeight * 2; }
  if (toque?.id !== e.pointerId || estado !== 'lista') return;
  if (!trazando) {
    if (hypot(e.clientX - toque.x, e.clientY - toque.y) < 9) return;
    const p = enMesa({ clientX: toque.x, clientY: toque.y });
    if (!p) return;
    empezarTrazo(p);
  }
  const todos = e.getCoalescedEvents?.() ?? [];
  for (const c of todos.length ? todos : [e]) { const p = enMesa(c); if (p) seguirTrazo(p); }
});
for (const t of ['pointerup', 'pointercancel']) lienzo.addEventListener(t, e => {
  if (toque?.id !== e.pointerId) return;
  toque = null;
  if (trazando) return cerrarTrazo();
  if (t === 'pointercancel' || estado !== 'lista') return;
  const f = fichaEn(e);
  if (f) tumbar(f);
});

$('principal').onclick = () => estado === 'caida' ? rebobinar() : tumbar();
$('otro').onclick = () => {
  S.despertar();
  const m = sortear();
  cambiar(m, D.pintarMural(m.i), 'Hay otro dibujo escondido. ¿Cuál será?');
};
$('foto').onclick = () => $('archivo').click();
$('archivo').onchange = async e => {
  const a = e.target.files[0];
  e.target.value = '';
  if (!a) return;
  let hoja;
  try { hoja = await D.pintarFoto(a); } catch { return avisar('No pude abrir esa imagen. Prueba con una JPG o PNG'); }
  cambiar({ nombre: '¡Tu foto!' }, hoja, 'Tu foto está escondida entre las fichas');
};
$('texto').onclick = () => $('escribir').showModal();
$('escribir').querySelector('form').onsubmit = e => {
  const t = $('mensaje').value.trim();
  if (e.submitter?.value !== 'no' && t) cambiar({ nombre: t }, D.pintarMensaje(t), 'Mensaje escondido. Pásale la pantalla a alguien');
};
$('borrar').onclick = () => { borrarCaminos(); sucio = true; avisar('Dibuja tu camino y llévalo hasta la ficha roja', 9); };
$('guardar').onclick = () => {
  dibujar(.001);
  lienzo.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'tumbatodo.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); });
};
$('hora').oninput = e => {
  const v = +e.target.value;
  reloj = v * fin;
  van = orden.filter(f => f.t <= reloj).length;
  $('revelado').hidden = v < .98;
  S.lluvia(3 + 14 * v, .16, 0);
};
$('sonido').onclick = e => { const si = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', si); S.despertar(); S.silenciar(!si); if (si) S.toc(9); };
addEventListener('resize', encuadrar);

// ---------- Inicio ----------
encuadrar();
Object.assign(cam, vistas.mesa);
vestir(D.pintarFrente('TUMBA TODO'), D.pintarMural(mural.i));
caminoInicial();
document.fonts.load('40px Chango').then(() => { if (titulo) { vestir(D.pintarFrente('TUMBA TODO')); sucio = true; } }, () => {});
setTimeout(() => $('aviso').classList.add('fuera'), 9000);
if (import.meta.env.DEV) window.juego = { mural: () => mural.nombre, cambiar, tumbar, paso, dibujar, renderer, camara, F, D, V, ver: () => ({ estado, reloj, fin, van, caen: orden.length, total: F.fichas.length, camino: cuantas(), trazos: trazos.length, tMeta, tri: renderer.info.render.triangles }) };
let antes = performance.now();
renderer.setAnimationLoop(ahora => {
  const dt = min(.05, max(.001, (ahora - antes) / 1000));
  antes = ahora;
  paso(dt);
  dibujar(dt);
});
