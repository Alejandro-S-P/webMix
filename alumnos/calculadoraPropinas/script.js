const inputCuenta = document.getElementById("cuenta");
const selectPorcentaje = document.getElementById("porcentaje");
const inputPersonas = document.getElementById("personas");
const btnCalcular = document.getElementById("calcular");

const spanPropinaTotal = document.getElementById("propina-total");
const spanTotalPagar = document.getElementById("total-pagar");
const spanTotalPersona = document.getElementById("total-persona");

btnCalcular.addEventListener("click", () => {
  const cuenta = parseFloat(inputCuenta.value);
  const porcentaje = parseFloat(selectPorcentaje.value);
  const personas = parseInt(inputPersonas.value, 10);

  if (isNaN(cuenta) || cuenta <= 0) {
    alert("Por favor, introduce un importe válido mayor que 0.");
    return;
  }

  if (isNaN(personas) || personas < 1) {
    alert("El número de personas debe ser al menos 1.");
    return;
  }

  const propina = cuenta * (porcentaje / 100);
  const total = cuenta + propina;
  const porPersona = total / personas;

  spanPropinaTotal.textContent = `${propina.toFixed(2)} €`;
  spanTotalPagar.textContent = `${total.toFixed(2)} €`;
  spanTotalPersona.textContent = `${porPersona.toFixed(2)} €`;
});
