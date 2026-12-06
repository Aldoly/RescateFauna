// Funciones de ayuda que usan todas las vistas

// Evita que texto de la base de datos se interprete como HTML
function esc(valor) {
  return String(valor ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function fecha(valor, conHora = false) {
  if (!valor) return '—';
  const d = new Date(valor);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('es-CR', {
    day: 'numeric', month: 'short', year: 'numeric',
    ...(conHora ? { hour: '2-digit', minute: '2-digit' } : {})
  });
}

function fechaInput(valor) {
  if (!valor) return '';
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
}

function km(metros) {
  return `${(metros / 1000).toFixed(1)} km`;
}

function claseEstado(texto) {
  return String(texto || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '-');
}

function etiqueta(texto, mostrar) {
  if (!texto) return '—';
  return `<span class="etiqueta e-${claseEstado(texto)}">${esc(mostrar || texto)}</span>`;
}

function aviso(mensaje, tipo = 'ok') {
  const caja = document.getElementById('avisos');
  const el = document.createElement('div');
  el.className = `aviso ${tipo === 'error' ? 'error' : ''}`;
  el.textContent = mensaje;
  caja.appendChild(el);
  setTimeout(() => el.remove(), tipo === 'error' ? 6000 : 3500);
}

// ---------- Nombres de referencias ----------
// Guarda en memoria los documentos de otras colecciones para mostrar
// "María Fernández" en vez de un _id largo.
const Cache = {
  datos: {},
  async cargar(coleccion, forzar = false) {
    if (!this.datos[coleccion] || forzar) {
      const docs = await API.listar(coleccion, { limite: 1000 });
      this.datos[coleccion] = new Map(docs.map((d) => [d._id, d]));
    }
    return this.datos[coleccion];
  },
  borrar(coleccion) { delete this.datos[coleccion]; },
  // Carga todas las colecciones a las que apunta una colección
  async cargarReferencias(coleccion, forzar = false) {
    const campos = App.meta[coleccion].campos;
    const refs = new Set(Object.values(campos).filter((c) => c.tipo === 'ref').map((c) => c.ref));
    // la etiqueta de un voluntario es su usuario, así que también hace falta usuarios
    if (refs.has('voluntarios')) refs.add('usuarios');
    await Promise.all([...refs].map((r) => this.cargar(r, forzar)));
  }
};

// Texto corto que identifica un documento
function nombreDoc(coleccion, doc) {
  if (!doc) return '—';
  const def = App.meta[coleccion];
  const campoEtiqueta = def?.etiqueta;
  let valor = doc[campoEtiqueta];
  const campo = def?.campos[campoEtiqueta];
  if (campo?.tipo === 'ref') {
    const sub = Cache.datos[campo.ref]?.get(valor);
    return sub ? nombreDoc(campo.ref, sub) : '—';
  }
  if (coleccion === 'donaciones') return `${doc.moneda || ''} ${Number(doc.monto || 0).toLocaleString('es-CR')}`;
  if (coleccion === 'traslados') {
    const rep = Cache.datos.reportes?.get(doc.reporte_id);
    return `${rep?.codigo || 'Traslado'} · ${doc.estado || ''}`;
  }
  if (typeof valor === 'string' && valor.length > 60) valor = `${valor.slice(0, 57)}…`;
  return valor || '(sin nombre)';
}

function nombreRef(coleccion, id) {
  if (!id) return '—';
  const doc = Cache.datos[coleccion]?.get(id);
  return doc ? nombreDoc(coleccion, doc) : '—';
}

// Muestra un valor según su tipo de campo
function mostrarValor(campo, valor) {
  switch (campo.tipo) {
    case 'ref': return esc(nombreRef(campo.ref, valor));
    case 'fecha': return fecha(valor);
    case 'booleano': return valor ? 'Sí' : '<span class="etiqueta e-no">No</span>';
    case 'lista': return Array.isArray(valor) && valor.length ? esc(valor.join(', ')) : '—';
    case 'select': return etiqueta(valor, campo.etiquetas?.[valor]);
    case 'punto':
      return valor?.coordinates ? `${valor.coordinates[1].toFixed(4)}, ${valor.coordinates[0].toFixed(4)}` : '—';
    case 'numero': return valor == null ? '—' : Number(valor).toLocaleString('es-CR');
    case 'historial':
      return Array.isArray(valor) ? valor.map((h) => `${esc(h.estado)} (${fecha(h.fecha)})`).join('<br>') : '—';
    case 'textarea': {
      const t = String(valor || '');
      return esc(t.length > 80 ? `${t.slice(0, 77)}…` : t) || '—';
    }
    default: {
      if (typeof valor === 'string' && /^(https?:\/\/|\/uploads\/)/.test(valor)) {
        return `<a href="${esc(valor)}" target="_blank" rel="noopener">${valor.startsWith('/uploads/') ? 'Ver foto' : 'Abrir enlace'}</a>`;
      }
      return esc(valor) || '—';
    }
  }
}

// Coordenadas de Costa Rica para centrar los mapas
const CR_CENTRO = [9.75, -84.1];

function crearMapa(elemento, zoom = 8, centro = CR_CENTRO) {
  if (typeof L === 'undefined') {
    elemento.innerHTML = '<p class="vacio">El mapa necesita internet para cargarse.</p>';
    return null;
  }
  const mapa = L.map(elemento, { preferCanvas: true }).setView(centro, zoom);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 18,
    attribution: '&copy; OpenStreetMap'
  }).addTo(mapa);
  return mapa;
}

function marcador(lat, lng, color, texto) {
  const icono = L.divIcon({
    className: '',
    html: `<div class="marcador" style="background:${color}"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
  const m = L.marker([lat, lng], { icon: icono });
  if (texto) m.bindPopup(texto);
  return m;
}
