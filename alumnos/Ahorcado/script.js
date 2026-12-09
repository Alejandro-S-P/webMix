const wordEl = document.getElementById('word');
const keyboardEl = document.getElementById('keyboard');
const messageEl = document.getElementById('message');
const playBtn = document.getElementById('play-btn');
const categoriaEl = document.querySelector('#categoria span');
const figureParts = document.querySelectorAll('.figure-part');

// Banco de palabras con categorías
const bancoPalabras = [
    { palabra: 'JAVASCRIPT', categoria: 'Programación' },
    { palabra: 'ELEFANTE', categoria: 'Animales' },
    { palabra: 'GUITARRA', categoria: 'Instrumentos' },
    { palabra: 'ARGENTINA', categoria: 'Países' },
    { palabra: 'ASTRONAUTA', categoria: 'Profesiones' },
    { palabra: 'CHOCOLATE', categoria: 'Comida' },
    { palabra: 'MURCIELAGO', categoria: 'Animales' },
    { palabra: 'ALGORITMO', categoria: 'Programación' }
];

const letrasAbecedario = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'.split('');

let palabraSecreta = '';
let letrasAdivinadas = [];
let errores = 0;
const maxErrores = figureParts.length;
let juegoTerminado = false;

// Iniciar o reiniciar el juego
function iniciarJuego() {
    letrasAdivinadas = [];
    errores = 0;
    juegoTerminado = false;
    messageEl.textContent = '';
    playBtn.style.display = 'none';

    // Ocultar partes del cuerpo
    figureParts.forEach(part => (part.style.display = 'none'));

    // Elegir palabra aleatoria
    const seleccion = bancoPalabras[Math.floor(Math.random() * bancoPalabras.length)];
    palabraSecreta = seleccion.palabra;
    categoriaEl.textContent = seleccion.categoria;

    dibujarPalabra();
    generarTeclado();
}

// Mostrar los guiones y letras adivinadas
function dibujarPalabra() {
    wordEl.innerHTML = palabraSecreta
        .split('')
        .map(letra => `
            <span class="letter">
                ${letrasAdivinadas.includes(letra) ? letra : ''}
            </span>
        `)
        .join('');

    // Comprobar si ganó
    const palabraActual = wordEl.innerText.replace(/\n/g, '');
    if (palabraActual === palabraSecreta) {
        finalizarJuego(true);
    }
}

// Crear los botones del teclado
function generarTeclado() {
    keyboardEl.innerHTML = '';
    letrasAbecedario.forEach(letra => {
        const btn = document.createElement('button');
        btn.classList.add('key');
        btn.textContent = letra;
        btn.dataset.letra = letra;
        btn.addEventListener('click', () => manejarIntento(letra, btn));
        keyboardEl.appendChild(btn);
    });
}

// Lógica al pulsar una letra
function manejarIntento(letra, btn) {
    if (juegoTerminado || btn.disabled) return;

    btn.disabled = true;

    if (palabraSecreta.includes(letra)) {
        letrasAdivinadas.push(letra);
        btn.classList.add('correct');
        dibujarPalabra();
    } else {
        btn.classList.add('wrong');
        errores++;
        actualizarDibujo();
    }
}

// Mostrar una parte del ahorcado por cada error
function actualizarDibujo() {
    figureParts.forEach((part, index) => {
        if (index < errores) {
            part.style.display = 'block';
        }
    });

    if (errores >= maxErrores) {
        finalizarJuego(false);
    }
}

// Terminar partida
function finalizarJuego(ganado) {
    juegoTerminado = true;
    const botones = document.querySelectorAll('.key');
    botones.forEach(btn => (btn.disabled = true));

    if (ganado) {
        messageEl.textContent = '¡Felicidades! ¡Has ganado!';
        messageEl.style.color = '#22c55e';
    } else {
        messageEl.textContent = `Has perdido. La palabra era: ${palabraSecreta}`;
        messageEl.style.color = '#ef4444';
    }

    playBtn.style.display = 'block';
}

// Soporte para teclado físico
window.addEventListener('keydown', (e) => {
    if (juegoTerminado) return;
    const letra = e.key.toUpperCase();
    if (letrasAbecedario.includes(letra)) {
        const btn = document.querySelector(`.key[data-letra="${letra}"]`);
        if (btn && !btn.disabled) {
            manejarIntento(letra, btn);
        }
    }
});

playBtn.addEventListener('click', iniciarJuego);

// Arrancar por primera vez
iniciarJuego();