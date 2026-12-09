// =====================================================
//  TETRIS
// =====================================================

// ---------- 1. Constantes ----------
const COLUMNAS = 10;
const FILAS = 20;
const TAM = 30; // tamaño de cada cuadradito en píxeles

// Cada pieza es una matriz: 1 = hay bloque, 0 = vacío
const FORMAS = {
  I: [
    [0, 0, 0, 0],
    [1, 1, 1, 1],
    [0, 0, 0, 0],
    [0, 0, 0, 0]
  ],
  J: [
    [1, 0, 0],
    [1, 1, 1],
    [0, 0, 0]
  ],
  L: [
    [0, 0, 1],
    [1, 1, 1],
    [0, 0, 0]
  ],
  O: [
    [1, 1],
    [1, 1]
  ],
  S: [
    [0, 1, 1],
    [1, 1, 0],
    [0, 0, 0]
  ],
  T: [
    [0, 1, 0],
    [1, 1, 1],
    [0, 0, 0]
  ],
  Z: [
    [1, 1, 0],
    [0, 1, 1],
    [0, 0, 0]
  ]
};

const COLORES = {
  I: "#3ec9d6",
  J: "#4a78e0",
  L: "#f29a3a",
  O: "#f2d23a",
  S: "#5cc46a",
  T: "#b363d6",
  Z: "#e05656"
};

// Puntos por número de líneas completadas de golpe (se multiplica por el nivel)
const PUNTOS_POR_LINEAS = [0, 100, 300, 500, 800];

// ---------- 2. Elementos del HTML ----------
const canvas = document.getElementById("tablero");
const ctx = canvas.getContext("2d");
const canvasSiguiente = document.getElementById("siguiente");
const ctxSiguiente = canvasSiguiente.getContext("2d");

const elPuntos = document.getElementById("puntos");
const elLineas = document.getElementById("lineas");
const elNivel = document.getElementById("nivel");

const elMensaje = document.getElementById("mensaje");
const elTitulo = document.getElementById("titulo");
const elSubtitulo = document.getElementById("subtitulo");
const elBoton = document.getElementById("boton");

// ---------- 3. Estado del juego ----------
let tablero;            // matriz FILAS x COLUMNAS (null = vacío, o la letra de la pieza)
let pieza;              // pieza que está cayendo
let siguiente;          // la próxima pieza
let bolsa = [];         // "bolsa" de las 7 piezas para que no se repitan demasiado

let puntos = 0;
let lineas = 0;
let nivel = 1;

let estado = "inicio";  // "inicio" | "jugando" | "pausa" | "fin"
let intervalo = 1000;   // milisegundos entre cada bajada automática
let acumulado = 0;      // tiempo acumulado desde la última bajada
let ultimoTiempo = 0;

// ---------- 4. Crear piezas y tablero ----------
function crearTablero() {
  const matriz = [];
  for (let y = 0; y < FILAS; y++) {
    matriz.push(new Array(COLUMNAS).fill(null));
  }
  return matriz;
}

// Saca una letra de la bolsa. Cuando se vacía, la rellena y la mezcla.
function tomarDeLaBolsa() {
  if (bolsa.length === 0) {
    bolsa = Object.keys(FORMAS);
    // Mezcla de Fisher-Yates
    for (let i = bolsa.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bolsa[i], bolsa[j]] = [bolsa[j], bolsa[i]];
    }
  }
  return bolsa.pop();
}

function crearPieza(tipo) {
  // Copiamos la matriz para no modificar la original al rotar
  const forma = FORMAS[tipo].map(fila => [...fila]);
  return {
    tipo: tipo,
    forma: forma,
    x: Math.floor((COLUMNAS - forma[0].length) / 2),
    y: 0
  };
}

// ---------- 5. Colisiones ----------
// Devuelve true si la forma, colocada en (x, y), choca con algo
function colisiona(forma, x, y) {
  for (let f = 0; f < forma.length; f++) {
    for (let c = 0; c < forma[f].length; c++) {
      if (forma[f][c] === 0) continue;

      const tableroX = x + c;
      const tableroY = y + f;

      // Fuera de los límites (laterales o suelo)
      if (tableroX < 0 || tableroX >= COLUMNAS || tableroY >= FILAS) {
        return true;
      }
      // Choca con un bloque ya fijado
      if (tableroY >= 0 && tablero[tableroY][tableroX] !== null) {
        return true;
      }
    }
  }
  return false;
}

// ---------- 6. Movimientos ----------
function mover(dx) {
  if (!colisiona(pieza.forma, pieza.x + dx, pieza.y)) {
    pieza.x += dx;
  }
}

// Gira la matriz 90º en el sentido de las agujas del reloj
function rotarMatriz(matriz) {
  return matriz[0].map((_, i) => matriz.map(fila => fila[i]).reverse());
}

function rotar() {
  const nuevaForma = rotarMatriz(pieza.forma);
  // Si al rotar choca con una pared, probamos a desplazarla un poco
  const desplazamientos = [0, -1, 1, -2, 2];
  for (const d of desplazamientos) {
    if (!colisiona(nuevaForma, pieza.x + d, pieza.y)) {
      pieza.forma = nuevaForma;
      pieza.x += d;
      return;
    }
  }
}

// Baja una casilla. Si no puede, fija la pieza.
function bajar() {
  acumulado = 0;
  if (!colisiona(pieza.forma, pieza.x, pieza.y + 1)) {
    pieza.y++;
    return true;
  }
  fijarPieza();
  return false;
}

function caidaRapida() {
  let casillas = 0;
  while (!colisiona(pieza.forma, pieza.x, pieza.y + 1)) {
    pieza.y++;
    casillas++;
  }
  puntos += casillas * 2;
  fijarPieza();
}

// ---------- 7. Fijar pieza y limpiar líneas ----------
function fijarPieza() {
  for (let f = 0; f < pieza.forma.length; f++) {
    for (let c = 0; c < pieza.forma[f].length; c++) {
      if (pieza.forma[f][c] === 1) {
        const y = pieza.y + f;
        if (y >= 0) {
          tablero[y][pieza.x + c] = pieza.tipo;
        }
      }
    }
  }
  limpiarLineas();
  nuevaPieza();
  actualizarMarcadores();
}

function limpiarLineas() {
  let borradas = 0;

  for (let y = FILAS - 1; y >= 0; y--) {
    const completa = tablero[y].every(celda => celda !== null);
    if (completa) {
      tablero.splice(y, 1);                              // quita la fila
      tablero.unshift(new Array(COLUMNAS).fill(null));   // añade una vacía arriba
      borradas++;
      y++; // volvemos a mirar la misma posición, ahora hay otra fila
    }
  }

  if (borradas > 0) {
    puntos += PUNTOS_POR_LINEAS[borradas] * nivel;
    lineas += borradas;
    nivel = Math.floor(lineas / 10) + 1;
    intervalo = Math.max(100, 1000 - (nivel - 1) * 90);
  }
}

function nuevaPieza() {
  pieza = siguiente;
  siguiente = crearPieza(tomarDeLaBolsa());

  // Si la pieza nueva ya choca nada más aparecer, se acabó
  if (colisiona(pieza.forma, pieza.x, pieza.y)) {
    terminarJuego();
  }
}

// ---------- 8. Dibujo ----------
function dibujarBloque(contexto, x, y, color, tam) {
  const px = x * tam;
  const py = y * tam;

  contexto.fillStyle = color;
  contexto.fillRect(px + 1, py + 1, tam - 2, tam - 2);

  // Un brillo arriba y una sombra abajo para dar sensación de relieve
  contexto.fillStyle = "rgba(255, 255, 255, 0.25)";
  contexto.fillRect(px + 1, py + 1, tam - 2, 4);
  contexto.fillStyle = "rgba(0, 0, 0, 0.25)";
  contexto.fillRect(px + 1, py + tam - 5, tam - 2, 4);
}

function dibujarCuadricula() {
  ctx.strokeStyle = "#1b2636";
  ctx.lineWidth = 1;
  for (let x = 1; x < COLUMNAS; x++) {
    ctx.beginPath();
    ctx.moveTo(x * TAM + 0.5, 0);
    ctx.lineTo(x * TAM + 0.5, FILAS * TAM);
    ctx.stroke();
  }
  for (let y = 1; y < FILAS; y++) {
    ctx.beginPath();
    ctx.moveTo(0, y * TAM + 0.5);
    ctx.lineTo(COLUMNAS * TAM, y * TAM + 0.5);
    ctx.stroke();
  }
}

// Calcula dónde caería la pieza (para dibujar la "sombra")
function posicionFantasma() {
  let y = pieza.y;
  while (!colisiona(pieza.forma, pieza.x, y + 1)) {
    y++;
  }
  return y;
}

function dibujar() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  dibujarCuadricula();

  // Bloques ya fijados
  for (let y = 0; y < FILAS; y++) {
    for (let x = 0; x < COLUMNAS; x++) {
      const tipo = tablero[y][x];
      if (tipo !== null) {
        dibujarBloque(ctx, x, y, COLORES[tipo], TAM);
      }
    }
  }

  if (!pieza) return;

  // Sombra de la pieza
  const yFantasma = posicionFantasma();
  ctx.globalAlpha = 0.2;
  for (let f = 0; f < pieza.forma.length; f++) {
    for (let c = 0; c < pieza.forma[f].length; c++) {
      if (pieza.forma[f][c] === 1) {
        dibujarBloque(ctx, pieza.x + c, yFantasma + f, COLORES[pieza.tipo], TAM);
      }
    }
  }
  ctx.globalAlpha = 1;

  // Pieza actual
  for (let f = 0; f < pieza.forma.length; f++) {
    for (let c = 0; c < pieza.forma[f].length; c++) {
      if (pieza.forma[f][c] === 1) {
        dibujarBloque(ctx, pieza.x + c, pieza.y + f, COLORES[pieza.tipo], TAM);
      }
    }
  }
}

function dibujarSiguiente() {
  ctxSiguiente.clearRect(0, 0, canvasSiguiente.width, canvasSiguiente.height);
  if (!siguiente) return;

  const tam = 24;
  const forma = siguiente.forma;

  // Para centrar la pieza buscamos qué filas/columnas tienen bloques
  let minF = forma.length, maxF = -1, minC = forma[0].length, maxC = -1;
  for (let f = 0; f < forma.length; f++) {
    for (let c = 0; c < forma[f].length; c++) {
      if (forma[f][c] === 1) {
        minF = Math.min(minF, f);
        maxF = Math.max(maxF, f);
        minC = Math.min(minC, c);
        maxC = Math.max(maxC, c);
      }
    }
  }
  const ancho = (maxC - minC + 1) * tam;
  const alto = (maxF - minF + 1) * tam;
  const offsetX = (canvasSiguiente.width - ancho) / 2 / tam;
  const offsetY = (canvasSiguiente.height - alto) / 2 / tam;

  for (let f = minF; f <= maxF; f++) {
    for (let c = minC; c <= maxC; c++) {
      if (forma[f][c] === 1) {
        dibujarBloque(ctxSiguiente, c - minC + offsetX, f - minF + offsetY, COLORES[siguiente.tipo], tam);
      }
    }
  }
}

function actualizarMarcadores() {
  elPuntos.textContent = puntos;
  elLineas.textContent = lineas;
  elNivel.textContent = nivel;
  dibujarSiguiente();
}

// ---------- 9. Mensajes (inicio, pausa, fin) ----------
function mostrarMensaje(titulo, subtitulo, textoBoton) {
  elTitulo.textContent = titulo;
  elSubtitulo.textContent = subtitulo;
  elBoton.textContent = textoBoton;
  elMensaje.classList.remove("oculto");
  elBoton.focus();
}

function ocultarMensaje() {
  elMensaje.classList.add("oculto");
  elBoton.blur();
}

// ---------- 10. Control del juego ----------
function empezar() {
  tablero = crearTablero();
  bolsa = [];
  puntos = 0;
  lineas = 0;
  nivel = 1;
  intervalo = 1000;
  acumulado = 0;

  siguiente = crearPieza(tomarDeLaBolsa());
  nuevaPieza();
  actualizarMarcadores();

  estado = "jugando";
  ocultarMensaje();
  ultimoTiempo = performance.now();
  requestAnimationFrame(bucle);
}

function pausar() {
  if (estado === "jugando") {
    estado = "pausa";
    mostrarMensaje("Pausa", "Pulsa P para continuar", "Continuar");
  } else if (estado === "pausa") {
    estado = "jugando";
    ocultarMensaje();
    ultimoTiempo = performance.now();
    requestAnimationFrame(bucle);
  }
}

function terminarJuego() {
  estado = "fin";
  mostrarMensaje("Fin de la partida", "Has hecho " + puntos + " puntos", "Jugar otra vez");
}

// Bucle principal: se ejecuta unas 60 veces por segundo
function bucle(tiempo) {
  if (estado !== "jugando") return;

  const delta = tiempo - ultimoTiempo;
  ultimoTiempo = tiempo;
  acumulado += delta;

  if (acumulado >= intervalo) {
    bajar();
    actualizarMarcadores();
  }

  dibujar();
  requestAnimationFrame(bucle);
}

// ---------- 11. Eventos ----------
document.addEventListener("keydown", function (evento) {
  const tecla = evento.key;

  // Empezar o reiniciar con Enter
  if (tecla === "Enter" && (estado === "inicio" || estado === "fin")) {
    empezar();
    return;
  }

  if (tecla === "p" || tecla === "P") {
    pausar();
    return;
  }

  if (estado !== "jugando") return;

  switch (tecla) {
    case "ArrowLeft":
      mover(-1);
      break;
    case "ArrowRight":
      mover(1);
      break;
    case "ArrowDown":
      if (bajar()) puntos += 1;
      actualizarMarcadores();
      break;
    case "ArrowUp":
      rotar();
      break;
    case " ":
      caidaRapida();
      actualizarMarcadores();
      break;
    default:
      return; // otras teclas: no hacemos nada
  }

  evento.preventDefault(); // evita que las flechas y el espacio muevan la página
  dibujar();
});

elBoton.addEventListener("click", function () {
  if (estado === "pausa") {
    pausar();
  } else {
    empezar();
  }
});

// Estado inicial: tablero vacío y pantalla de inicio
tablero = crearTablero();
dibujar();