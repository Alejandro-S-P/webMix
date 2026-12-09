// =====================================================
//  CALCULADORA
// =====================================================

// ---------- 1. Elementos del HTML ----------
const pantalla = document.getElementById("pantalla");
const historial = document.getElementById("historial");
const teclado = document.getElementById("teclado");

// ---------- 2. Estado ----------
let actual = "0";        // lo que se ve en pantalla (texto, con "." como decimal)
let anterior = null;     // primer número de la operación
let operador = null;     // "+", "-", "*" o "/"
let nuevoNumero = true;  // true = el próximo dígito empieza un número nuevo
let hayError = false;

// Para mostrar bonitos los símbolos
const SIMBOLOS = { "+": "+", "-": "−", "*": "×", "/": "÷" };

// ---------- 3. Mostrar en pantalla ----------
function mostrar() {
  // En España el decimal se escribe con coma
  const texto = hayError ? actual : actual.replace(".", ",");
  pantalla.textContent = texto;

  // Si el número es largo, reducimos el tamaño de la letra
  pantalla.classList.remove("mediano", "pequeno");
  if (texto.length > 14) {
    pantalla.classList.add("pequeno");
  } else if (texto.length > 9) {
    pantalla.classList.add("mediano");
  }
}

function formatear(numero) {
  // toPrecision(12) evita cosas como 0.1 + 0.2 = 0.30000000000000004
  return String(parseFloat(numero.toPrecision(12)));
}

// ---------- 4. Cálculo ----------
function calcular(a, b, op) {
  switch (op) {
    case "+": return a + b;
    case "-": return a - b;
    case "*": return a * b;
    case "/": return b === 0 ? null : a / b; // null = división entre cero
  }
}

function mostrarError(mensaje) {
  hayError = true;
  actual = mensaje;
  anterior = null;
  operador = null;
  nuevoNumero = true;
  historial.textContent = "";
  mostrar();
}

// ---------- 5. Acciones ----------
function escribirDigito(digito) {
  if (hayError) borrarTodo();

  if (nuevoNumero) {
    actual = digito;
    nuevoNumero = false;
  } else if (actual === "0") {
    actual = digito;          // evita números como "007"
  } else if (actual.replace("-", "").replace(".", "").length < 12) {
    actual += digito;         // límite de 12 dígitos
  }
  mostrar();
}

function escribirPunto() {
  if (hayError) borrarTodo();

  if (nuevoNumero) {
    actual = "0.";
    nuevoNumero = false;
  } else if (!actual.includes(".")) {
    actual += ".";
  }
  mostrar();
}

function elegirOperador(op) {
  if (hayError) return;

  // Si ya había una operación pendiente y se ha escrito el segundo número,
  // la resolvemos antes de seguir (así 2 + 3 + 4 funciona encadenado)
  if (operador !== null && !nuevoNumero) {
    const resultado = calcular(anterior, parseFloat(actual), operador);
    if (resultado === null) {
      mostrarError("No se puede dividir entre 0");
      return;
    }
    actual = formatear(resultado);
  }

  anterior = parseFloat(actual);
  operador = op;
  nuevoNumero = true;
  historial.textContent = formatear(anterior).replace(".", ",") + " " + SIMBOLOS[op];
  mostrar();
}

function igual() {
  if (hayError || operador === null) return;

  const segundo = parseFloat(actual);
  const resultado = calcular(anterior, segundo, operador);

  if (resultado === null) {
    mostrarError("No se puede dividir entre 0");
    return;
  }

  historial.textContent =
    formatear(anterior).replace(".", ",") + " " + SIMBOLOS[operador] + " " +
    formatear(segundo).replace(".", ",") + " =";

  actual = formatear(resultado);
  anterior = null;
  operador = null;
  nuevoNumero = true;
  mostrar();
}

function borrarTodo() {
  actual = "0";
  anterior = null;
  operador = null;
  nuevoNumero = true;
  hayError = false;
  historial.textContent = "";
  mostrar();
}

function borrarUltimo() {
  if (hayError) {
    borrarTodo();
    return;
  }
  if (nuevoNumero) return; // no se borra un resultado

  actual = actual.slice(0, -1);
  if (actual === "" || actual === "-") {
    actual = "0";
    nuevoNumero = true;
  }
  mostrar();
}

function cambiarSigno() {
  if (hayError || actual === "0") return;
  actual = actual.startsWith("-") ? actual.slice(1) : "-" + actual;
  mostrar();
}

function porcentaje() {
  if (hayError) return;
  actual = formatear(parseFloat(actual) / 100);
  nuevoNumero = true;
  mostrar();
}

// ---------- 6. Eventos del ratón ----------
// Un solo listener en el contenedor para todos los botones (delegación de eventos)
teclado.addEventListener("click", function (evento) {
  const boton = evento.target.closest("button");
  if (!boton) return;

  if (boton.dataset.numero !== undefined) {
    escribirDigito(boton.dataset.numero);
  } else if (boton.dataset.operador !== undefined) {
    elegirOperador(boton.dataset.operador);
  } else {
    switch (boton.dataset.accion) {
      case "punto":         escribirPunto();  break;
      case "igual":         igual();          break;
      case "borrar-todo":   borrarTodo();     break;
      case "borrar-ultimo": borrarUltimo();   break;
      case "signo":         cambiarSigno();   break;
      case "porcentaje":    porcentaje();     break;
    }
  }
});

// ---------- 7. Eventos del teclado ----------
document.addEventListener("keydown", function (evento) {
  const tecla = evento.key;

  if (tecla >= "0" && tecla <= "9") {
    escribirDigito(tecla);
  } else if (tecla === "." || tecla === ",") {
    escribirPunto();
  } else if (["+", "-", "*", "/"].includes(tecla)) {
    elegirOperador(tecla);
  } else if (tecla === "Enter" || tecla === "=") {
    igual();
  } else if (tecla === "Backspace") {
    borrarUltimo();
  } else if (tecla === "Escape" || tecla === "Delete") {
    borrarTodo();
  } else if (tecla === "%") {
    porcentaje();
  } else {
    return; // otras teclas: no hacemos nada
  }

  evento.preventDefault(); // evita que Enter active el botón enfocado, o que "/" abra la búsqueda del navegador
});

// Estado inicial
mostrar();