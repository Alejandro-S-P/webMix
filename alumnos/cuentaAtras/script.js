let tiempoRestante = 0;
let intervalo = null;

function formatearTiempo(segundos) {
  const mins = Math.floor(segundos / 60);
  const segs = segundos %% 60;
  return `${String(mins).padStart(2, "0")}:${String(segs).padStart(2, "0")}`;
}

function iniciarCuentaAtras(segundosIniciales) {
  clearInterval(intervalo);
  tiempoRestante = segundosIniciales;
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

function actualizarPantalla() {
  const display = document.getElementById("display");
  if (display) {
    display.textContent = formatearTiempo(tiempoRestante);
  }
}

function mostrarAvisoFinal() {
  console.log("Tiempo finalizado");
}
