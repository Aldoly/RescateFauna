// Arma los formularios automáticamente a partir de los campos de cada colección
const Formularios = {
  // HTML de un campo
  campo(nombre, campo, valor) {
    const id = `f_${nombre}`;
    const req = campo.requerido ? ' <span class="requerido" aria-hidden="true">*</span>' : '';
    const requerido = campo.requerido ? 'required' : '';
    const ancho = ['textarea', 'punto'].includes(campo.tipo) ? 'ancho' : '';

    let control = '';
    switch (campo.tipo) {
      case 'textarea':
        control = `<textarea id="${id}" name="${nombre}" ${requerido}>${esc(valor)}</textarea>`;
        break;
      case 'numero':
        control = `<input type="number" step="any" id="${id}" name="${nombre}" value="${esc(valor)}" ${requerido}>`;
        break;
      case 'fecha':
        control = `<input type="date" id="${id}" name="${nombre}" value="${fechaInput(valor)}" ${requerido}>`;
        break;
      case 'password':
        control = `<input type="password" id="${id}" name="${nombre}" autocomplete="new-password" placeholder="${valor === undefined ? '' : 'Dejar vacía para no cambiarla'}">`;
        break;
      case 'booleano':
        return `<div class="campo campo-check">
          <input type="checkbox" id="${id}" name="${nombre}" ${valor ? 'checked' : ''}>
          <label for="${id}">${esc(campo.label)}</label>
        </div>`;
      case 'select': {
        const op = (o) => `<option value="${esc(o)}" ${o === valor ? 'selected' : ''}>${esc(campo.etiquetas?.[o] || o)}</option>`;
        const lista = campo.grupos
          ? Object.entries(campo.grupos).map(([g, ops]) => `<optgroup label="${esc(g)}">${ops.map(op).join('')}</optgroup>`).join('')
          : campo.opciones.map(op).join('');
        control = `<select id="${id}" name="${nombre}" ${requerido}>
          <option value="">Seleccione…</option>${lista}
        </select>`;
        break;
      }
      case 'ref': {
        const docs = [...(Cache.datos[campo.ref]?.values() || [])];
        control = `<select id="${id}" name="${nombre}" ${requerido}>
          <option value="">Seleccione…</option>
          ${docs.map((d) => `<option value="${d._id}" ${d._id === valor ? 'selected' : ''}>${esc(nombreDoc(campo.ref, d))}</option>`).join('')}
        </select>`;
        break;
      }
      case 'lista':
        control = `<input type="text" id="${id}" name="${nombre}" value="${esc(Array.isArray(valor) ? valor.join(', ') : '')}">`;
        if (campo.sugerencias) control += `<p class="campo-ayuda">Opciones: ${esc(campo.sugerencias.join(', '))}</p>`;
        break;
      case 'punto':
        return `<div class="campo ancho"><label>${esc(campo.label)}${req}</label>${Lugar.html(nombre, valor)}</div>`;
      case 'foto':
        return `<div class="campo ancho"><label>${esc(campo.label)}${req}</label>${Fotos.html(nombre, valor || '')}
          <p class="campo-ayuda">También puede pegar un link: <input type="url" class="foto-link" data-para="${nombre}" placeholder="https://…" value="${esc(valor && !String(valor).startsWith('/uploads/') ? valor : '')}"></p></div>`;
      default:
        control = `<input type="text" id="${id}" name="${nombre}" value="${esc(valor)}" placeholder="${esc(campo.placeholder || '')}" ${requerido}>`;
        if (campo.sugerir) {
          control = `<div class="con-boton">${control}<button type="button" class="btn btn-secundario btn-chico" data-sugerir="${nombre}">Sugerir número</button></div>`;
        }
    }
    const ayuda = campo.ayuda ? `<p class="campo-ayuda">${esc(campo.ayuda)}</p>` : '';
    return `<div class="campo ${campo.sugerir ? 'ancho' : ''} ${ancho}"><label for="${id}">${esc(campo.label)}${req}</label>${control}${ayuda}</div>`;
  },

  // Activa los selectores de ubicación y de fotos
  activarCampos(contenedor, coleccion) {
    contenedor.querySelectorAll('[data-sugerir]').forEach((b) => {
      b.addEventListener('click', () => this.sugerirAutorizacion(contenedor));
    });
    const lugarManual = contenedor.querySelector('[name="lugar"]');
    if (lugarManual) lugarManual.addEventListener('input', () => { lugarManual.dataset.auto = '0'; });
    // "Otra causa" solo se muestra si la causa es "otro"
    const causa = contenedor.querySelector('[name="causa"]');
    const detalle = contenedor.querySelector('[name="causa_detalle"]');
    if (causa && detalle) {
      const campoDetalle = detalle.closest('.campo');
      const revisar = () => { campoDetalle.hidden = causa.value !== 'otro'; };
      causa.addEventListener('change', revisar);
      revisar();
    }
    contenedor.querySelectorAll('[data-foto]').forEach((b) => Fotos.activar(b));
    contenedor.querySelectorAll('.foto-link').forEach((input) => {
      input.addEventListener('input', () => {
        const oculto = contenedor.querySelector(`[name="${input.dataset.para}"]`);
        if (input.value.trim()) oculto.value = input.value.trim();
      });
    });
    contenedor.querySelectorAll('[data-lugar]').forEach((bloque) => {
      const sel = Lugar.activar(bloque, {
        alCambiar: (lat, lng, nombreLugar) => {
          // Si el formulario tiene un campo "lugar" vacío, se llena con el nombre del sitio
          const lugar = contenedor.querySelector('[name="lugar"]');
          if (lugar && (!lugar.value.trim() || lugar.dataset.auto === '1') && nombreLugar) {
            lugar.value = nombreLugar;
            lugar.dataset.auto = '1';
          }
          if (coleccion === 'reportes') this.sugerirCentro(contenedor, lat, lng);
        }
      });
      if (sel.mapa) App.mapasModal.push(sel.mapa);
    });
  },

  // Genera un número de autorización con el formato del sistema:
  // SINAC-<siglas del área>-LIB-<año>-<4 números>
  async sugerirAutorizacion(contenedor) {
    const input = contenedor.querySelector('[name="autorizacion_sinac"]');
    let siglas = 'CR';
    try {
      const pacienteId = contenedor.querySelector('[name="paciente_id"]')?.value;
      if (pacienteId) {
        await Promise.all([Cache.cargar('pacientes'), Cache.cargar('centros_rescate'), Cache.cargar('areas_conservacion')]);
        const p = Cache.datos.pacientes.get(pacienteId);
        const c = p && Cache.datos.centros_rescate.get(p.centro_id);
        const a = c && Cache.datos.areas_conservacion.get(c.area_id);
        if (a?.siglas) siglas = a.siglas.toUpperCase();
      }
    } catch { /* se usa CR */ }
    const numero = String(Math.floor(1000 + Math.random() * 9000));
    input.value = `SINAC-${siglas}-LIB-${new Date().getFullYear()}-${numero}`;
    input.focus();
  },

  // En reportes: muestra el centro de rescate más cercano junto al campo "Centro asignado"
  async sugerirCentro(contenedor, lat, lng) {
    const select = contenedor.querySelector('[name="centro_id"]');
    if (!select) return;
    let caja = contenedor.querySelector('.sugerencia-centro');
    if (!caja) {
      caja = document.createElement('div');
      caja.className = 'sugerencia-centro';
      select.insertAdjacentElement('afterend', caja);
    }
    caja.textContent = 'Buscando el centro más cercano…';
    try {
      const centros = await API.centrosCercanos(lat, lng);
      if (!centros.length) {
        caja.innerHTML = 'No hay centros con espacio a menos de 100 km.';
        return;
      }
      const c = centros[0];
      caja.innerHTML = `<span>Más cercano con espacio: <strong>${esc(c.nombre)}</strong> · ${km(c.distancia_m)}</span>
        ${select.value === c._id ? '<span class="sugerencia-ok">✓ Elegido</span>' : '<button type="button" class="btn btn-chico btn-primario">Usar este</button>'}`;
      const btn = caja.querySelector('button');
      if (btn) btn.onclick = () => { select.value = c._id; this.sugerirCentro(contenedor, lat, lng); };
    } catch {
      caja.textContent = '';
    }
  },

  // Lee los valores del formulario y los deja listos para enviar a la API
  leer(form, definicion) {
    const datos = {};
    for (const [nombre, campo] of Object.entries(definicion.campos)) {
      if (campo.auto) continue;
      if (campo.tipo === 'foto') {
        datos[nombre] = form.elements[nombre]?.value || '';
        continue;
      }
      if (campo.tipo === 'punto') {
        const lat = form.elements[`${nombre}_lat`]?.value;
        const lng = form.elements[`${nombre}_lng`]?.value;
        datos[nombre] = lat && lng ? { lat: Number(lat), lng: Number(lng) } : null;
        continue;
      }
      const el = form.elements[nombre];
      if (!el) continue;
      datos[nombre] = campo.tipo === 'booleano' ? el.checked : el.value;
    }
    return datos;
  },

  validar(datos, definicion) {
    const faltan = Object.entries(definicion.campos)
      .filter(([n, c]) => c.requerido && !c.auto && (datos[n] === '' || datos[n] == null))
      .map(([, c]) => c.label);
    return faltan.length ? `Complete: ${faltan.join(', ')}` : '';
  },

  // Abre la ventana para crear o editar un registro
  // iniciales: valores para rellenar un registro nuevo (ej. { usuario_id: '...' })
  async abrir(coleccion, doc = null, alGuardar = () => {}, iniciales = {}) {
    const def = App.meta[coleccion];
    await Cache.cargarReferencias(coleccion);

    const modal = document.getElementById('modal');
    const form = document.getElementById('modalForm');
    const cuerpo = document.getElementById('modalCuerpo');
    const error = document.getElementById('modalError');
    const guardar = document.getElementById('modalGuardar');

    document.getElementById('modalTitulo').textContent = doc ? `Editar: ${nombreDoc(coleccion, doc)}` : `Nuevo registro en ${def.titulo.toLowerCase()}`;
    error.textContent = '';

    const campos = Object.entries(def.campos)
      .filter(([, c]) => !c.auto && c.tipo !== 'poligono')
      .map(([n, c]) => this.campo(n, c, doc ? doc[n] : (c.tipo === 'password' ? undefined : (iniciales[n] ?? ''))))
      .join('');
    cuerpo.innerHTML = `<div class="form-rejilla">${campos}</div>`;

    form.onsubmit = async (e) => {
      e.preventDefault();
      const datos = this.leer(form, def);
      const falta = this.validar(datos, def);
      if (falta) { error.textContent = falta; return; }
      guardar.disabled = true;
      try {
        const res = doc ? await API.actualizar(coleccion, doc._id, datos) : await API.crear(coleccion, datos);
        Cache.borrar(coleccion);
        modal.close();
        aviso(doc ? 'Cambios guardados' : 'Registro creado');
        alGuardar(res);
      } catch (err) {
        error.textContent = err.message;
      } finally {
        guardar.disabled = false;
      }
    };

    modal.showModal();
    this.activarCampos(cuerpo, coleccion);
    // Si es un reporte ya ubicado, sugiere el centro de una vez
    if (coleccion === 'reportes' && doc?.ubicacion?.coordinates) {
      this.sugerirCentro(cuerpo, doc.ubicacion.coordinates[1], doc.ubicacion.coordinates[0]);
    }
    const primero = cuerpo.querySelector('input, select, textarea');
    if (primero) primero.focus();
  }
};

// Botones para cerrar la ventana
document.getElementById('modalCerrar').addEventListener('click', () => document.getElementById('modal').close());
document.getElementById('modalCancelar').addEventListener('click', () => document.getElementById('modal').close());
// Al cerrar la ventana se borran sus mapas
document.getElementById('modal').addEventListener('close', () => {
  App.mapasModal.forEach((m) => m && m.remove());
  App.mapasModal = [];
});
