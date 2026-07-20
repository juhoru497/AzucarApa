// ======= CONFIGURACIÓN =======

const MOMENTOS = [
  { key: 'al_levantarse', label: 'Al levantarse', tipo: 'precomida' },
  { key: 'post_desayuno',  label: '2h post desayuno',   tipo: 'postcomida' },
  { key: 'pre_almuerzo',  label: 'antes del almuerzo',   tipo: 'precomida' },
  { key: 'post_almuerzo',  label: '2h post almuerzo',   tipo: 'postcomida' },
  { key: 'pre_cena',  label: 'antes de la cena',   tipo: 'precomida' },
  { key: 'post_cena',  label: '2h post cena',   tipo: 'postcomida' },
  { key: 'las_3am',  label: 'A las 3am',   tipo: 'precomida' },
];



// Rangos médicos estándar (mg/dL). 
const RANGOS = {
  precomida:      { bajo: 70, normalMax: 130 },
  postcomida: { bajo: 70, normalMax: 180 },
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
  if (valor < r.bajo) return 'alerta';
  if (valor > r.normalMax) return 'alerta';
  return 'neutro';
}

const COLORES_HEX = {
  neutro: '#e0e0e0',
  alerta: '#bcbcbc',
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
const elBtnExportar = document.getElementById('btn-exportar');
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





// ======= EXPORTAR PDF =======
function recolectarTodosLosRegistros() {
  const registros = {}; // { "2026-07-17": { antes_desayuno: 120, post_almuerzo: 140 } }

  for (let i = 0; i < localStorage.length; i++) {
    const clave = localStorage.key(i);
    if (!clave.startsWith('azucar_')) continue; // ignorar otras claves ajenas

    // clave tiene forma: azucar_2026-07-17_antes_desayuno
    const partes = clave.split('_');
    const fechaStr = partes[1];
    const momentoKey = partes.slice(2).join('_');
    const valor = Number(localStorage.getItem(clave));

    if (!registros[fechaStr]) registros[fechaStr] = {};
    registros[fechaStr][momentoKey] = valor;
  }

  // Ordenar las fechas de más antigua a más reciente
  const fechasOrdenadas = Object.keys(registros).sort();
  return fechasOrdenadas.map(fecha => ({ fecha, valores: registros[fecha] }));
}

//Construir y descargar el PDF
function exportarPDF() {
  const datos = recolectarTodosLosRegistros();

  if (datos.length === 0) {
    alert('Todavía no hay registros para exportar.');
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text('Registro de Azúcar en Sangre', 14, 18);
  doc.setFontSize(10);
  doc.text(`Generado el ${fechaLegible(new Date())}`, 14, 25);

  const columnas = ['Fecha', ...MOMENTOS.map(m => m.label)];

  const filas = datos.map(dia => {
    const fila = [dia.fecha];
    MOMENTOS.forEach(m => {
      const v = dia.valores[m.key];
      fila.push(v !== undefined ? String(v) : '-');
    });
    return fila;
  });

  doc.autoTable({
    head: [columnas],
    body: filas,
    startY: 32,
    styles: { fontSize: 10, halign: 'center' },
    headStyles: { fillColor: [44, 110, 145] }, // mismo azul de la app
  });

  doc.save(`azucar_${fechaISO(new Date())}.pdf`);
}

elBtnExportar.addEventListener('click', exportarPDF);




// ======= INICIO =======
render();