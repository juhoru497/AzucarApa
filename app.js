// ======= CONFIGURACIÓN =======

const MOMENTOS = [
  { key: 'al_levantarse', label: 'Al levantarse', tipo: 'precomida', permiteFoto: false },
  { key: 'post_desayuno',  label: '2h post desayuno', tipo: 'postcomida', permiteFoto: true },
  { key: 'pre_almuerzo',  label: 'antes del almuerzo', tipo: 'precomida', permiteFoto: false },
  { key: 'post_almuerzo',  label: '2h post almuerzo', tipo: 'postcomida', permiteFoto: true },
  { key: 'pre_cena',  label: 'antes de la cena', tipo: 'precomida', permiteFoto: false },
  { key: 'post_cena',  label: '2h post cena', tipo: 'postcomida', permiteFoto: true },
  { key: 'las_3am',  label: 'A las 3am', tipo: 'precomida', permiteFoto: false },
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
let modoEdicion = false;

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
const elBtnCancelar = document.getElementById('btn-cancelar');
const elBtnBorrar = document.getElementById('btn-borrar');
const elBtnExportar = document.getElementById('btn-exportar');
const elBtnEditar = document.getElementById('btn-editar');
const elBtnFoto = document.getElementById('btn-foto');
const elFotoPreview = document.getElementById('foto-preview');
const elInputFoto = document.getElementById('input-foto');
const elBtnQuitarFoto = document.getElementById('btn-quitar-foto');
const elFotoContainer = document.getElementById('foto-container');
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
      modoEdicion = false;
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
  renderFoto();
  elEditarPanel.hidden = !modoEdicion;
  elBtnEditar.hidden = modoEdicion;
}
// ======= ======= =======





// ======= Navegación de fechas (solo hacia atrás, nunca futuro) =======
elBtnFechaAnterior.addEventListener('click', () => {
  momentoSeleccionado = MOMENTOS[0].key;
  modoEdicion = false;
  fechaSeleccionada.setDate(fechaSeleccionada.getDate() - 1);
  elInputValor.value = ''; // limpiar input al cambiar de fecha
  render();
});

elBtnFechaSiguiente.addEventListener('click', () => {
  momentoSeleccionado = MOMENTOS[0].key;
  modoEdicion = false;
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
  modoEdicion = false;
  renderValor();
  render();
});

elBtnCancelar.addEventListener('click', () => {
  modoEdicion = false;
  elInputValor.value = '';
  render();
});

elBtnEditar.addEventListener('click', () => {
  modoEdicion = true;
  const valorActual = obtenerRegistro(fechaSeleccionada, momentoSeleccionado);
  elInputValor.value = valorActual === null ? '' : String(valorActual);
  render();
});

elBtnBorrar.addEventListener('click', () => {
  const confirmar = confirm('¿Seguro que quieres borrar este registro?');
  if (confirmar) {
    borrarRegistro(fechaSeleccionada, momentoSeleccionado);
    borrarImagen(fechaSeleccionada, momentoSeleccionado);
    renderValor();
    renderFoto();
  }
});
// ======= ======= =======





// ======= EXPORTAR PDF =======
function recolectarTodosLosRegistros() {
  const registros = {}; // { "2026-07-17": { valores: {...}, imagenes: {...} } }

  for (let i = 0; i < localStorage.length; i++) {
    const clave = localStorage.key(i);
    if (!clave.startsWith('azucar_')) continue; // ignorar otras claves ajenas

    if (clave.startsWith('azucar_img_')) {
      const partesImg = clave.split('_');
      const fechaStrImg = partesImg[2];
      const momentoKeyImg = partesImg.slice(3).join('_');
      const dataURL = localStorage.getItem(clave);

      if (!registros[fechaStrImg]) registros[fechaStrImg] = { valores: {}, imagenes: {} };
      registros[fechaStrImg].imagenes[momentoKeyImg] = dataURL;
      continue;
    }

    // clave tiene forma: azucar_2026-07-17_antes_desayuno
    const partes = clave.split('_');
    const fechaStr = partes[1];
    const momentoKey = partes.slice(2).join('_');
    const valor = Number(localStorage.getItem(clave));

    if (!registros[fechaStr]) registros[fechaStr] = { valores: {}, imagenes: {} };
    registros[fechaStr].valores[momentoKey] = valor;
  }

  // Ordenar las fechas de más antigua a más reciente
  const fechasOrdenadas = Object.keys(registros).sort();
  return fechasOrdenadas.map(fecha => ({ fecha, valores: registros[fecha].valores, imagenes: registros[fecha].imagenes }));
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
  const imagenesParaTabla = [];

  doc.setFontSize(16);
  doc.text('Registro de Azúcar en Sangre', 14, 18);
  doc.setFontSize(10);
  doc.text(`Generado el ${fechaLegible(new Date())}`, 14, 25);

  const columnas = ['Fecha', ...MOMENTOS.map(m => m.label)];

  const filas = datos.map((dia, rowIndex) => {
    const fila = [dia.fecha];
    MOMENTOS.forEach((m, indice) => {
      const v = dia.valores[m.key];
      const foto = m.permiteFoto ? dia.imagenes[m.key] : null;

      if (foto) {
        imagenesParaTabla.push({ rowIndex, colIndex: indice + 1, dataURL: foto });
      }

      fila.push(v !== undefined ? String(v) : '-');
    });
    return fila;
  });

  doc.autoTable({
    head: [columnas],
    body: filas,
    startY: 32,
    styles: { fontSize: 9, halign: 'center', valign: 'top' },
    headStyles: { fillColor: [44, 110, 145] }, // mismo azul de la app
    didParseCell(data) {
      if (data.section !== 'body') return;
      const imagen = imagenesParaTabla.find(item => item.rowIndex === data.row.index && item.colIndex === data.column.index);
      if (imagen) {
        data.cell.styles.minCellHeight = 35;
        data.cell.styles.fontSize = 8;
        data.cell.styles.cellPadding = { top: 3, right: 2, bottom: 3, left: 2 };
      }
    },
    didDrawCell(data) {
      if (data.section !== 'body') return;
      const imagen = imagenesParaTabla.find(item => item.rowIndex === data.row.index && item.colIndex === data.column.index);
      if (!imagen) return;

      const margen = 2;
      const tamanioImagen = 22;
      const anchoImagen = tamanioImagen;
      const altoImagen = tamanioImagen;
      const x = data.cell.x + (data.cell.width - anchoImagen) / 2;
      const y = data.cell.y + data.cell.height - altoImagen - margen;

      doc.addImage(imagen.dataURL, 'JPEG', x, y, anchoImagen, altoImagen);
    },
  });

  doc.save(`azucar_${fechaISO(new Date())}.pdf`);
}

elBtnExportar.addEventListener('click', exportarPDF);
// ======= ======= =======





// ======= FOTOS =======
function claveImagen(fecha, momentoKey) {
  return `azucar_img_${fechaISO(fecha)}_${momentoKey}`;
}

function obtenerImagen(fecha, momentoKey) {
  return localStorage.getItem(claveImagen(fecha, momentoKey)); // null si no existe
}

function guardarImagen(fecha, momentoKey, dataURL) {
  localStorage.setItem(claveImagen(fecha, momentoKey), dataURL);
}

function borrarImagen(fecha, momentoKey) {
  localStorage.removeItem(claveImagen(fecha, momentoKey));
}

// Redimensiona y comprime una imagen antes de guardarla
function comprimirImagen(archivo) {
  return new Promise((resolve, reject) => {
    const lector = new FileReader();
    lector.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const ANCHO_MAX = 800;
        const escala = Math.min(1, ANCHO_MAX / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = img.width * escala;
        canvas.height = img.height * escala;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const dataURL = canvas.toDataURL('image/jpeg', 0.6); // calidad 60%
        resolve(dataURL);
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    lector.onerror = reject;
    lector.readAsDataURL(archivo);
  });
}



elInputFoto.addEventListener('change', async () => {
  const momento = MOMENTOS.find(m => m.key === momentoSeleccionado);
  if (!momento || !momento.permiteFoto) {
    elInputFoto.value = '';
    return;
  }

  const archivo = elInputFoto.files[0];
  if (!archivo) return;

  const dataURL = await comprimirImagen(archivo);
  guardarImagen(fechaSeleccionada, momentoSeleccionado, dataURL);
  renderFoto();
});

elBtnQuitarFoto.addEventListener('click', () => {
  const confirmar = confirm('¿Quitar esta foto?');
  if (confirmar) {
    borrarImagen(fechaSeleccionada, momentoSeleccionado);
    renderFoto();
  }
});



function renderFoto() {
  const momento = MOMENTOS.find(m => m.key === momentoSeleccionado);
  const permiteFoto = Boolean(momento && momento.permiteFoto);

  elFotoContainer.hidden = !permiteFoto;
  elBtnFoto.hidden = !permiteFoto;
  elInputFoto.disabled = !permiteFoto;

  if (!permiteFoto) {
    elFotoPreview.hidden = true;
    elBtnQuitarFoto.hidden = true;
    elInputFoto.value = '';
    return;
  }

  const dataURL = obtenerImagen(fechaSeleccionada, momentoSeleccionado);
  if (dataURL) {
    elFotoPreview.src = dataURL;
    elFotoPreview.hidden = false;
    elBtnQuitarFoto.hidden = false;
  } else {
    elFotoPreview.hidden = true;
    elBtnQuitarFoto.hidden = true;
  }
  elInputFoto.value = '';
}
// ======= ======= =======





// ======= INICIO =======
render();





// ======= REGISTRAR SERVICE WORKER (para funcionar offline) =======
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .then(() => console.log('Service worker registrado correctamente'))
      .catch((err) => console.error('Error registrando service worker:', err));
  });
}