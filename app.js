// ======= CONFIGURACIÓN =======

const MOMENTOS = [
  { key: 'pre_desayuno', label: 'Antes de desayunar', tipo: 'precomida' },
  { key: 'post_desayuno',  label: '2h post desayuno',   tipo: 'postcomida' },
  { key: 'pre_almuerzo',  label: 'antes del almuerzo',   tipo: 'precomida' },
  { key: 'post_almuerzo',  label: '2h post almuerzo',   tipo: 'postcomida' },
];

// Rangos médicos estándar (mg/dL). 
const RANGOS = {
  precomida:      { bajo: 70, normalMax: 100, altoMax: 125 },
  postcomida: { bajo: 70, normalMax: 140, altoMax: 180 },
};
// ======= ======= =======





// ======= ESTADO =======

let fechaSeleccionada = new Date();  // empieza en hoy
let momentoSeleccionado = MOMENTOS[0].key;

// Convierte un Date a texto tipo "2026-07-17" (para usar como parte de la clave)
function fechaISO(fecha) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Texto bonito tipo "Viernes, 17 de julio"
function fechaLegible(fecha) {
  return fecha.toLocaleDateString('es-CO', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
}

// Compara si dos fechas son "el mismo día" (ignorando la hora)
function esMismoDia(a, b) {
  return fechaISO(a) === fechaISO(b);
}
// ======= ======= =======





// ======= DATOS (localStorage) CRUD =======

function claveRegistro(fecha, momentoKey) {
  return `azucar_${fechaISO(fecha)}_${momentoKey}`;
}

function obtenerRegistro(fecha, momentoKey) {
  const valor = localStorage.getItem(claveRegistro(fecha, momentoKey));
  return valor === null ? null : Number(valor);
}

function guardarRegistro(fecha, momentoKey, valor) {
  localStorage.setItem(claveRegistro(fecha, momentoKey), String(valor));
}

function borrarRegistro(fecha, momentoKey) {
  localStorage.removeItem(claveRegistro(fecha, momentoKey));
}
// ======= ======= =======





// ======= CAMBIO COLOR NUMERO =======
function obtenerColor(valor, tipo) {
  const r = RANGOS[tipo];
  if (valor < r.bajo) return 'rojo';
  if (valor <= r.normalMax) return 'verde';
  if (valor <= r.altoMax) return 'amarillo';
  return 'rojo';
}

const COLORES_HEX = {
  verde: '#c8e6c9',
  amarillo: '#fff3b0',
  rojo: '#f8c4c4',
  neutro: '#e0e0e0',
};
// ======= ======= =======





// ======= REFERENCIAS AL DOM =======
const elFechaActual = document.getElementById('fecha-actual');
const elBtnFechaAnterior = document.getElementById('btn-fecha-anterior');
const elBtnFechaSiguiente = document.getElementById('btn-fecha-siguiente');
const elMomentosNav = document.getElementById('momentos-nav');
const elValorContainer = document.getElementById('valor-container');
const elValorNumero = document.getElementById('valor-numero');
const elEditarPanel = document.getElementById('editar-panel');
const elInputValor = document.getElementById('input-valor');
const elBtnGuardar = document.getElementById('btn-guardar');
const elBtnBorrar = document.getElementById('btn-borrar');
// ======= ======= =======





// ======= RENDER =======
function renderNav() {
  elMomentosNav.innerHTML = ''; // limpiar antes de redibujar
  MOMENTOS.forEach(momento => {
    const btn = document.createElement('button');
    btn.textContent = momento.label;
    btn.dataset.key = momento.key;
    if (momento.key === momentoSeleccionado) {
      btn.classList.add('activo');
    }
    btn.addEventListener('click', () => {
      momentoSeleccionado = momento.key;
      elInputValor.value = '';
      render();
    });
    elMomentosNav.appendChild(btn);
  });
}

function renderValor() {
  const momento = MOMENTOS.find(m => m.key === momentoSeleccionado);
  const valor = obtenerRegistro(fechaSeleccionada, momentoSeleccionado);

  if (valor === null) {
    elValorNumero.textContent = '--';
    elValorContainer.style.background = COLORES_HEX.neutro;
    elBtnBorrar.style.display = 'none';
    elInputValor.value = '';
  } else {
    elValorNumero.textContent = valor;
    const color = obtenerColor(valor, momento.tipo);
    elValorContainer.style.background = COLORES_HEX[color];
    elBtnBorrar.style.display = 'block';
    elInputValor.value = valor;
  }
}

function renderFecha() {
  elFechaActual.textContent = fechaLegible(fechaSeleccionada);

  // No permitir avanzar a fechas futuras
  const hoy = new Date();
  elBtnFechaSiguiente.disabled = esMismoDia(fechaSeleccionada, hoy);
}

function render() {
  renderFecha();
  renderNav();
  renderValor();
}
// ======= ======= =======





// ======= Navegación de fechas (solo hacia atrás, nunca futuro) =======
elBtnFechaAnterior.addEventListener('click', () => {
  momentoSeleccionado = MOMENTOS[0].key;
  fechaSeleccionada.setDate(fechaSeleccionada.getDate() - 1);
  elInputValor.value = ''; // limpiar input al cambiar de fecha
  render();
});

elBtnFechaSiguiente.addEventListener('click', () => {
  momentoSeleccionado = MOMENTOS[0].key;
  const hoy = new Date();
  if (!esMismoDia(fechaSeleccionada, hoy)) {
    fechaSeleccionada.setDate(fechaSeleccionada.getDate() + 1);
    elInputValor.value = '';
    render();
  }
});
// ======= ======= =======





// ======= CRUD con confirmacion al borrar =======
elBtnGuardar.addEventListener('click', () => {
  const valor = Number(elInputValor.value);

  if (!elInputValor.value || isNaN(valor) || valor <= 0) {
    alert('Por favor ingresa un número válido.');
    return;
  }

  guardarRegistro(fechaSeleccionada, momentoSeleccionado, valor);
  renderValor();
});

elBtnBorrar.addEventListener('click', () => {
  const confirmar = confirm('¿Seguro que quieres borrar este registro?');
  if (confirmar) {
    borrarRegistro(fechaSeleccionada, momentoSeleccionado);
    renderValor();
  }
});
// ======= ======= =======





// ======= INICIO =======
render();