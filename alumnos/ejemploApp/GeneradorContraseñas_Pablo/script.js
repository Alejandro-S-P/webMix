const passwordOutput = document.getElementById('passwordOutput');
const lengthInput = document.getElementById('length');
const lengthVal = document.getElementById('lengthVal');
const uppercaseEl = document.getElementById('uppercase');
const lowercaseEl = document.getElementById('lowercase');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');
const generateBtn = document.getElementById('generateBtn');
const copyBtn = document.getElementById('copyBtn');

const CHARS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?'
};

// Actualizar el número visual de longitud al mover el deslizador
lengthInput.addEventListener('input', (e) => {
  lengthVal.textContent = e.target.value;
});

function generatePassword() {
  const length = +lengthInput.value;
  let allowedChars = '';
  let password = '';

  if (uppercaseEl.checked) allowedChars += CHARS.uppercase;
  if (lowercaseEl.checked) allowedChars += CHARS.lowercase;
  if (numbersEl.checked) allowedChars += CHARS.numbers;
  if (symbolsEl.checked) allowedChars += CHARS.symbols;

  if (allowedChars === '') {
    alert('Por favor, selecciona al menos un tipo de carácter.');
    return;
  }

  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * allowedChars.length);
    password += allowedChars[randomIndex];
  }

  passwordOutput.value = password;
}

// Copiar al portapapeles
copyBtn.addEventListener('click', () => {
  if (!passwordOutput.value) return;

  navigator.clipboard.writeText(passwordOutput.value).then(() => {
    const originalText = copyBtn.textContent;
    copyBtn.textContent = '¡Copiado!';
    setTimeout(() => {
      copyBtn.textContent = originalText;
    }, 1500);
  });
});

generateBtn.addEventListener('click', generatePassword);

// Generar una contraseña inicial al cargar la página
generatePassword();