const input = document.getElementById('password');
const toggle = document.getElementById('toggle');
const nivel = document.getElementById('nivel');
const etiqueta = document.getElementById('etiqueta');
const lista = document.getElementById('recomendaciones');

const MAX_PUNTOS = 7;
const COMUNES = ['123456', 'password', 'qwerty', 'abc123', 'contraseña', 'admin', '111111'];

function analizar(pw) {
  const recomendaciones = [];
  let puntos = 0;

  // Longitud (hasta 3 puntos)
  if (pw.length >= 8) puntos++; else recomendaciones.push('Usa al menos 8 caracteres.');
  if (pw.length >= 12) puntos++; else recomendaciones.push('Alárgala hasta 12 caracteres o más.');
  if (pw.length >= 16) puntos++;

  // Composición (hasta 4 puntos)
  if (/\p{Ll}/u.test(pw)) puntos++; else recomendaciones.push('Añade letras minúsculas.');
  if (/\p{Lu}/u.test(pw)) puntos++; else recomendaciones.push('Añade letras mayúsculas.');
  if (/\p{N}/u.test(pw)) puntos++; else recomendaciones.push('Añade números.');
  if (/[^\p{L}\p{N}]/u.test(pw)) puntos++; else recomendaciones.push('Añade símbolos (!, ?, #, ...).');

  // --- PATRONES DÉBILES (esto puede ir en el tercer commit) ---
  if (COMUNES.some(c => pw.toLowerCase().includes(c))) {
    puntos -= 2;
    recomendaciones.push('Evita palabras o secuencias comunes como "123456" o "password".');
  }
  if (/(.)\1{2,}/u.test(pw)) {
    puntos -= 1;
    recomendaciones.push('Evita repetir el mismo carácter varias veces seguidas.');
  }
  // --- FIN PATRONES ---

  return { puntos: Math.max(0, Math.min(MAX_PUNTOS, puntos)), recomendaciones };
}

function clasificar(puntos) {
  if (puntos <= 2) return { texto: 'Débil', color: '#ef4444' };
  if (puntos <= 4) return { texto: 'Media', color: '#f59e0b' };
  if (puntos <= 6) return { texto: 'Fuerte', color: '#22c55e' };
  return { texto: 'Muy fuerte', color: '#15803d' };
}

function actualizar() {
  const pw = input.value;
  lista.innerHTML = '';

  if (pw === '') {
    nivel.style.width = '0';
    etiqueta.textContent = 'Escribe algo para empezar';
    return;
  }

  const { puntos, recomendaciones } = analizar(pw);
  const { texto, color } = clasificar(puntos);

  nivel.style.width = (puntos / MAX_PUNTOS) * 100 + '%';
  nivel.style.background = color;
  etiqueta.textContent = 'Fortaleza: ' + texto;

  recomendaciones.forEach(r => {
    const li = document.createElement('li');
    li.textContent = r;
    lista.appendChild(li);
  });
}

input.addEventListener('input', actualizar);
toggle.addEventListener('click', () => {
  const oculto = input.type === 'password';
  input.type = oculto ? 'text' : 'password';
  toggle.textContent = oculto ? 'Ocultar' : 'Mostrar';
});