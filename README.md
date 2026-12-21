# Tumbatodo

Más de 7 000 fichas de dominó paradas sobre una mesa. Empujas una, corre la cadena y **al caer aparece un dibujo escondido**.

Juguete 3D para el navegador, hecho con [Three.js](https://threejs.org).

**[▶ Abrirlo ahora](https://iptonx.github.io/tumbatodo/)** (en computadora o celular, sin instalar nada)

![Mesa con las fichas de pie que forman la palabra Tumbatodo](docs/inicio.jpg)

## Cómo cae

| La cámara persigue la cadena | El dibujo aparece ficha por ficha |
| --- | --- |
| ![Fichas de colores cayendo en curva](docs/cadena.jpg) | ![Mural a medio caer](docs/mitad.jpg) |
| **Hay de todo: un ovni robándose una vaca** | **Un pulpo pianista** |
| ![Mural de un ovni con una vaca](docs/ovni.jpg) | ![Mural de un pulpo tocando piano](docs/pulpo.jpg) |
| **Un tiburón con hambre** | **O tu propio mensaje** |
| ![Mural de un tiburón](docs/tiburon.jpg) | ![Mural que dice Feliz cumple Ana](docs/mensaje.jpg) |

## Qué puedes hacer

- **Descubrir 25 murales:** salen barajados y no se repiten hasta que los viste todos. Uno es un caleidoscopio que cada vez sale distinto.
- **Empujar cualquier ficha:** tócala o usa el botón ¡Tumba!
- **Dibujar tu camino:** arrastra el mouse o el dedo sobre la mesa. Si termina cerca de la ficha roja, se conecta solo.
- **Esconder una foto o un mensaje:** la foto no se sube a ningún lado, se queda en tu equipo.
- **Rebobinar:** las fichas se levantan solas; con la barra de tiempo las mueves cuadro a cuadro.
- **Guardar** el mural como imagen.

## Probarlo

Necesitas [Node.js](https://nodejs.org).

```bash
npm install
npm run dev     # http://localhost:5204
npm run build   # deja todo en dist/index.html
```

`dist/index.html` es un solo archivo: se abre con doble clic y funciona sin internet.

## Por dentro

- **El tiempo se puede retroceder:** al empujar una ficha se calcula a qué hora cae cada una (con Dijkstra). El ángulo sale de esa hora, por eso se puede rebobinar.
- **Todas las fichas en un solo dibujo:** es una `InstancedMesh`; las sombras solo se recalculan si algo se movió.
- **Suena según lo que cae:** el camino toca una marimba y el mural suena como lluvia, más aguda donde el dibujo es más claro.
- **Sin modelos ni audios descargados:** todo se arma con código.

| Archivo | Qué tiene |
| --- | --- |
| `src/main.js` | Mesa, caminos, cámara y controles |
| `src/fichas.js` | Las fichas y la caída en cadena |
| `src/dibujos.js` | Los 25 dibujos escondidos |
| `src/murales.js` | Pasa un dibujo, foto o mensaje a colores de fichas |
| `src/sonido.js` | Marimba y lluvia |

## Otras webs de la serie

[Mini planeta](https://github.com/Iptonx/mini-planeta) · [Vuelo de papel](https://github.com/Iptonx/vuelo-de-papel) · [Sombra secreta](https://github.com/Iptonx/sombra-secreta) · [Bolaza](https://github.com/Iptonx/bolaza)
