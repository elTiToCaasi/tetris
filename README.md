# Tetris (HTML/JS)

Pequeña implementación de Tetris en JavaScript con canvas. No requiere dependencias ni servidor: basta con abrir el archivo `index.html` en un navegador moderno.

## Características

- Tablero de `10 x 20` celdas, piezas estándar (I, J, L, O, S, Z, T).
- Previsualización de la siguiente pieza (“Next”).
- Pieza fantasma (ghost) que muestra la posición de caída.
- Sistema de puntuación y niveles con incremento de velocidad.
- Contador de líneas y de “Top Outs” (cuando la pila desborda por arriba).
- Pausa y reinicio desde botones o atajos de teclado.

## Controles

- Flecha izquierda/derecha: mover pieza a izquierda/derecha.
- Flecha abajo: “soft drop” (bajar una fila; suma +1 punto por paso válido).
- Flecha arriba: rotar en sentido horario.
- Barra espaciadora: “hard drop” (dejar caer hasta el fondo; +2 puntos por fila recorrida).
- P: pausar/continuar.
- R: reiniciar la partida.

También hay botones “Pause” y “Restart” en la barra lateral.

## Puntuación y niveles

- Limpieza de líneas en una sola caída:
  - 1 línea: 100 puntos
  - 2 líneas: 300 puntos
  - 3 líneas: 500 puntos
  - 4 líneas (tetris): 800 puntos
- El total por limpieza se multiplica por el nivel actual.
- Soft drop: +1 punto por fila descendida manualmente sin colisión.
- Hard drop: +2 puntos por fila descendida.
- El nivel comienza en 1 y aumenta cada 10 líneas completadas (`nivel = 1 + floor(líneas/10)`).
- La velocidad de caída aumenta con el nivel: el intervalo de caída desciende desde ~1000 ms hasta un mínimo de 100 ms.

## Fin de la partida

La partida termina si la pieza se fusiona con el tablero por encima del borde superior (overflow). En ese caso:

- Se muestra “Game Over”.
- Se incrementa el contador de “Top Outs”.

## Cómo ejecutar

Opción 1: abrir el juego directamente

1. Navega a la carpeta del proyecto `tetris/`.
2. Abre `index.html` con tu navegador (doble clic o “Abrir con…”).

Opción 2: servir como sitio estático (opcional)

- Puedes usar cualquier servidor HTTP estático (por ejemplo, `npx serve` o extensiones de “Live Server” en editores). No hay dependencias; es solo para comodidad durante el desarrollo.

## Estructura del proyecto

- `index.html`: estructura del DOM, canvas del tablero y panel lateral.
- `style.css`: estilos del tablero, panel y botones.
- `main.js`: lógica del juego (tablero, piezas, cola aleatoria, colisiones, rotación, puntaje, loop de animación).

## Capturas

Coloca tus capturas en `tetris/docs/` y se mostrarán aquí si usas estos nombres:

![Partida en curso](docs/captura-juego.png)

![Fin del juego](docs/captura-gameover.png)

Sugerencia rápida: abre `index.html`, inicia una partida y usa la herramienta de capturas de tu sistema. Guarda como `docs/captura-juego.png` (partida) y `docs/captura-gameover.png` (pantalla de fin).

## Detalles técnicos

- Piezas y colores: definidas en tablas (`SHAPES` y `COLORS`).
- Generación de piezas: sistema de “bolsa” de 7 (se barajan todas las piezas y se consumen en orden antes de reponer).
- Rotación: rotación de la matriz con pruebas de desplazamiento lateral sencillas (wall kicks básicos) para evitar colisiones inmediatas.
- Colisiones y fusión: detección contra bordes y bloques ya colocados; cuando una pieza no puede bajar más, se fusiona con el tablero y se comprueban líneas completas.
- Pieza fantasma: se calcula la posición final de caída simulado para dibujarla con transparencia.
- HUD: muestra `Score`, `Lines`, `Level` y `Top Outs`; se actualiza tras caídas, limpiezas y eventos relevantes.

## Requisitos

- Navegador moderno con soporte para Canvas y ES6.

## Créditos

- Código y estilos incluidos en este repositorio (`index.html`, `style.css`, `main.js`).

¡Disfruta jugando!
