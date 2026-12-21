# Tumbatodo

Más de 7 000 fichas de dominó paradas sobre una mesa. Empujas una, corre la cadena y **al caer aparece un dibujo escondido**.

Juguete 3D para el navegador, hecho con [Three.js](https://threejs.org).

![Mesa con las fichas de pie que forman la palabra Tumbatodo](docs/inicio.jpg)

## Cómo cae

| La cámara persigue la cadena | El dibujo aparece ficha por ficha |
| --- | --- |
| ![Fichas de colores cayendo en curva](docs/cadena.jpg) | ![Mural a medio caer](docs/mitad.jpg) |
| **Seis murales: este es el de la llama** | **O escondes tu propio mensaje** |
| ![Mural de una llama](docs/llama.jpg) | ![Mural que dice Feliz cumple Ana](docs/mensaje.jpg) |

## Qué puedes hacer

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
| `src/murales.js` | Los dibujos, la foto y el mensaje |
| `src/sonido.js` | Marimba y lluvia |

## Otras webs de la serie

[Mini planeta](https://github.com/Iptonx/mini-planeta) · [Vuelo de papel](https://github.com/Iptonx/vuelo-de-papel) · [Sombra secreta](https://github.com/Iptonx/sombra-secreta) · [Bolaza](https://github.com/Iptonx/bolaza)
