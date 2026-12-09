const pantalla = document.getElementById('pantalla');
const contenedorBotones = document.querySelector('.botones');

let operacionActual = '';

// Delegación de eventos para todos los botones
contenedorBotones.addEventListener('click', (evento) => {
    const boton = evento.target.closest('button');
    if (!boton) return;

    const valor = boton.dataset.valor;
    const accion = boton.dataset.accion;

    if (valor !== undefined) {
        agregarValor(valor);
    } else if (accion === 'limpiar') {
        limpiarPantalla();
    } else if (accion === 'borrar') {
        borrarUltimo();
    } else if (accion === 'calcular') {
        calcularResultado();
    }
});

function agregarValor(valor) {
    if (operacionActual === 'Error') {
        operacionActual = '';
    }
    operacionActual += valor;
    actualizarPantalla();
}

function limpiarPantalla() {
    operacionActual = '';
    actualizarPantalla();
}

function borrarUltimo() {
    if (operacionActual === 'Error') {
        operacionActual = '';
    } else {
        operacionActual = operacionActual.slice(0, -1);
    }
    actualizarPantalla();
}

function calcularResultado() {
    if (operacionActual === '') return;

    try {
        // Evalúa solo expresiones matemáticas válidas
        if (!/^[0-9+\-*/.() ]+$/.test(operacionActual)) {
            throw new Error('Expresión no válida');
        }

        const resultado = Function(`"use strict"; return (${operacionActual})`)();

        if (!isFinite(resultado)) {
            operacionActual = 'Error';
        } else {
            // Redondea decimales largos de punto flotante (ej. 0.1 + 0.2)
            operacionActual = String(Number(resultado.toFixed(8)));
        }
    } catch {
        operacionActual = 'Error';
    }

    actualizarPantalla();
}

function actualizarPantalla() {
    pantalla.value = operacionActual;
}

// Soporte para teclado físico
document.addEventListener('keydown', (evento) => {
    const tecla = evento.key;

    if (/^[0-9+\-*/.]$/.test(tecla)) {
        agregarValor(tecla);
    } else if (tecla === 'Enter') {
        evento.preventDefault();
        calcularResultado();
    } else if (tecla === 'Backspace') {
        borrarUltimo();
    } else if (tecla === 'Escape') {
        limpiarPantalla();
    }
});