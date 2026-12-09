const opciones = ['piedra', 'papel', 'tijera'];

let victorias = 0;
let derrotas = 0;
let empates = 0;

// Elementos del DOM
const spanVictorias = document.getElementById('victorias');
const spanEmpates = document.getElementById('empates');
const spanDerrotas = document.getElementById('derrotas');
const detalleJugada = document.getElementById('detalle-jugada');
const mensajeResultado = document.getElementById('mensaje-resultado');
const botonesOpcion = document.querySelectorAll('.btn-opcion');
const btnReiniciar = document.getElementById('btn-reiniciar');

// Escuchar clics en Piedra, Papel o Tijera
botonesOpcion.forEach((boton) => {
    boton.addEventListener('click', () => {
        const eleccionUsuario = boton.dataset.eleccion;
        jugarRonda(eleccionUsuario);
    });
});

// Reiniciar contadores
btnReiniciar.addEventListener('click', () => {
    victorias = 0;
    derrotas = 0;
    empates = 0;
    actualizarMarcador();
    detalleJugada.textContent = 'Elige una opción para empezar';
    mensajeResultado.textContent = '';
    mensajeResultado.className = '';
});

function obtenerEleccionOrdenador() {
    const indiceAleatorio = Math.floor(Math.random() * opciones.length);
    return opciones[indiceAleatorio];
}

function jugarRonda(usuario) {
    const ordenador = obtenerEleccionOrdenador();

    detalleJugada.textContent = `Tú elegiste ${capitalizar(usuario)} — Ordenador eligió ${capitalizar(ordenador)}`;
    mensajeResultado.className = '';

    if (usuario === ordenador) {
        empates++;
        mensajeResultado.textContent = '¡Empate!';
        mensajeResultado.classList.add('empate');
    } else if (
        (usuario === 'piedra' && ordenador === 'tijera') ||
        (usuario === 'papel' && ordenador === 'piedra') ||
        (usuario === 'tijera' && ordenador === 'papel')
    ) {
        victorias++;
        mensajeResultado.textContent = '¡Ganaste!';
        mensajeResultado.classList.add('ganaste');
    } else {
        derrotas++;
        mensajeResultado.textContent = 'Perdiste';
        mensajeResultado.classList.add('perdiste');
    }

    actualizarMarcador();
}

function actualizarMarcador() {
    spanVictorias.textContent = victorias;
    spanEmpates.textContent = empates;
    spanDerrotas.textContent = derrotas;
}

function capitalizar(texto) {
    return texto.charAt(0).toUpperCase() + texto.slice(1);
}