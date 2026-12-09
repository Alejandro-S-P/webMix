let tiempoRestante = 0;
let intervalo = null;

function obtenerElementos() {
  return {
    minutos: document.getElementById("minutos"),
    segundos: document.getElementById("segundos"),
    display: document.getElementById("display"),
    aviso: document.getElementById("aviso"),
    btnIniciar: document.getElementById("btnIniciar"),
    btnReiniciar: document.getElementById("btnReiniciar")
  };
}

function formatearTiempo(segundos) {
  const mins = Math.floor(segundos / 60);
  const segs = segundos %% 60;
  return `${String(mins).padStart(2, "0")}:${String(segs).padStart(2, "0")}`;
}

function actualizarPantalla() {
  const { display } = obtenerElementos();
  if (display) {
    display.textContent = formatearTiempo(tiempoRestante);
  }
}

function mostrarAviso(mensaje, esError = false) {
  const { aviso } = obtenerElementos();
  if (aviso) {
    aviso.textContent = mensaje;
    aviso.style.color = esError ? "#c0392b" : "#1e8449";
  }
}

function iniciarCuentaAtras() {
  const { minutos, segundos } = obtenerElementos();
  const minsVal = parseInt(minutos.value, 10);
  const segsVal = parseInt(segundos.value, 10);

  if (isNaN(minsVal) || isNaN(segsVal) || minsVal < 0 || segsVal < 0) {
    mostrarAviso("Introduce valores validos ^(0 o superiores^).", true);
    return;
  }

  const totalSegundos = minsVal * 60 + segsVal;
  if (totalSegundos <= 0) {
    mostrarAviso("El tiempo debe ser mayor que 0 segundos.", true);
    return;
  }

  clearInterval(intervalo);
  tiempoRestante = totalSegundos;
  mostrarAviso("Cuenta atras en marcha...");
  actualizarPantalla();

  intervalo = setInterval(() => {
    if (tiempoRestante > 0) {
      tiempoRestante--;
      actualizarPantalla();
    } else {
      clearInterval(intervalo);
      mostrarAvisoFinal();
    }
  }, 1000);
}

function reiniciarCuentaAtras() {
  clearInterval(intervalo);
  tiempoRestante = 0;
  actualizarPantalla();
  mostrarAviso("Cuenta atras reiniciada.");
}

function mostrarAvisoFinal() {
  mostrarAviso("Aviso: la cuenta atras ha finalizado.");
  alert("Tiempo finalizado");
}

document.addEventListener("DOMContentLoaded", () => {
  const { btnIniciar, btnReiniciar } = obtenerElementos();
  if (btnIniciar) {
    btnIniciar.addEventListener("click", iniciarCuentaAtras);
  }
  if (btnReiniciar) {
    btnReiniciar.addEventListener("click", reiniciarCuentaAtras);
  }
  actualizarPantalla();
});
