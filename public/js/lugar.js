// Selector de ubicación: buscar un lugar por nombre, usar "mi ubicación"
// o hacer clic en el mapa. Muestra el nombre del lugar (ej. "San Pedro, Montes de Oca").
// Usa Nominatim de OpenStreetMap para convertir nombres <-> coordenadas.
const Lugar = {
  // HTML del selector. "nombre" es el nombre del campo (ej. ubicacion)
  html(nombre, valor, conMapa = true) {
    const lat = valor?.coordinates ? valor.coordinates[1] : '';
    const lng = valor?.coordinates ? valor.coordinates[0] : '';
    return `
      <div class="lugar" data-lugar="${nombre}">
        <div class="lugar-buscar">
          <input type="search" class="lugar-texto" placeholder="Escriba un lugar: Heredia, Cruz Roja Cartago, Parque La Sabana…" aria-label="Buscar un lugar" autocomplete="off">
          <button type="button" class="btn btn-secundario lugar-mia">${icono('ubicacion', 18)}<span>Mi ubicación</span></button>
        </div>
        <ul class="lugar-sugerencias" role="listbox" hidden></ul>
        <p class="lugar-elegido" aria-live="polite">${lat ? 'Cargando nombre del lugar…' : 'Busque el lugar, use su ubicación o haga clic en el mapa.'}</p>
        ${conMapa ? '<div class="mapa-mini"></div>' : ''}
        <input type="hidden" name="${nombre}_lat" value="${lat}">
        <input type="hidden" name="${nombre}_lng" value="${lng}">
      </div>`;
  },

  // Activa un selector. opciones.mapa: elemento del mapa (si no, usa el .mapa-mini de adentro)
  // opciones.alCambiar(lat, lng, nombreLugar)
  activar(bloque, opciones = {}) {
    const nombre = bloque.dataset.lugar;
    const inLat = bloque.querySelector(`[name="${nombre}_lat"]`);
    const inLng = bloque.querySelector(`[name="${nombre}_lng"]`);
    const texto = bloque.querySelector('.lugar-texto');
    const lista = bloque.querySelector('.lugar-sugerencias');
    const elegido = bloque.querySelector('.lugar-elegido');
    const divMapa = opciones.mapa || bloque.querySelector('.mapa-mini');
    const tiene = inLat.value && inLng.value;

    const mapa = crearMapa(divMapa, tiene ? 14 : 8, tiene ? [Number(inLat.value), Number(inLng.value)] : CR_CENTRO);
    let pin = null;

    const poner = async (lat, lng, nombreConocido, mover = true) => {
      inLat.value = Number(lat).toFixed(6);
      inLng.value = Number(lng).toFixed(6);
      if (mapa) {
        if (pin) pin.setLatLng([lat, lng]); else pin = L.marker([lat, lng]).addTo(mapa);
        if (mover) mapa.setView([lat, lng], Math.max(mapa.getZoom(), 14));
      }
      elegido.classList.add('listo');
      elegido.innerHTML = `${icono('pin', 18)}<span>${esc(nombreConocido || 'Buscando el nombre del lugar…')}</span>`;
      const nombreLugar = nombreConocido || await this.nombreDe(lat, lng);
      if (inLat.value !== Number(lat).toFixed(6)) return; // ya cambió a otro punto
      elegido.innerHTML = `${icono('pin', 18)}<span>${esc(nombreLugar)}</span>`;
      if (opciones.alCambiar) opciones.alCambiar(Number(lat), Number(lng), nombreLugar);
    };

    if (tiene) poner(Number(inLat.value), Number(inLng.value), null, false);
    if (mapa) {
      mapa.on('click', (e) => poner(e.latlng.lat, e.latlng.lng, null, false));
      setTimeout(() => mapa.invalidateSize(), 250);
    }

    // Botón "Mi ubicación"
    const btnMia = bloque.querySelector('.lugar-mia');
    btnMia.addEventListener('click', () => {
      if (!navigator.geolocation) return aviso('Su navegador no permite obtener la ubicación. Busque el lugar o márquelo en el mapa.', 'error');
      btnMia.disabled = true;
      btnMia.querySelector('span').textContent = 'Buscando…';
      navigator.geolocation.getCurrentPosition(
        (p) => {
          btnMia.disabled = false;
          btnMia.querySelector('span').textContent = 'Mi ubicación';
          poner(p.coords.latitude, p.coords.longitude);
        },
        () => {
          btnMia.disabled = false;
          btnMia.querySelector('span').textContent = 'Mi ubicación';
          aviso('No se pudo obtener su ubicación. Revise el permiso del navegador o márquela en el mapa.', 'error');
        },
        { enableHighAccuracy: true, timeout: 12000 }
      );
    });

    // Buscador con sugerencias
    let espera;
    let resultados = [];
    const cerrar = () => { lista.hidden = true; lista.innerHTML = ''; };
    texto.addEventListener('input', () => {
      clearTimeout(espera);
      const q = texto.value.trim();
      if (q.length < 2) return cerrar();
      espera = setTimeout(async () => {
        resultados = await this.buscar(q);
        if (texto.value.trim() !== q) return;
        lista.innerHTML = resultados.length
          ? resultados.map((r, i) => `<li role="option" tabindex="-1" data-i="${i}">${esc(r.nombre)}</li>`).join('')
          : '<li class="sin-resultados">No encontramos ese lugar. Pruebe con el distrito o cantón.</li>';
        lista.hidden = false;
      }, 300);
    });
    lista.addEventListener('mousedown', (e) => {
      const li = e.target.closest('[data-i]');
      if (!li) return;
      e.preventDefault();
      const r = resultados[Number(li.dataset.i)];
      texto.value = '';
      cerrar();
      poner(r.lat, r.lng, r.nombre);
    });
    texto.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (resultados[0] && !lista.hidden) {
          const r = resultados[0];
          texto.value = '';
          cerrar();
          poner(r.lat, r.lng, r.nombre);
        }
      }
      if (e.key === 'Escape') cerrar();
    });
    texto.addEventListener('blur', () => setTimeout(cerrar, 150));

    return { mapa, poner };
  },

  memoria: new Map(),

  // Coordenadas -> nombre del lugar
  async nombreDe(lat, lng) {
    const clave = `${Number(lat).toFixed(4)},${Number(lng).toFixed(4)}`;
    if (this.memoria.has(clave)) return this.memoria.get(clave);
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&zoom=16&accept-language=es`);
      const d = await r.json();
      const a = d.address || {};
      const partes = [
        a.road,
        a.suburb || a.neighbourhood || a.village || a.hamlet,
        a.city_district || a.town || a.city || a.municipality || a.county,
        a.state
      ].filter(Boolean);
      const nombre = [...new Set(partes)].slice(0, 4).join(', ') || d.display_name || `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`;
      this.memoria.set(clave, nombre);
      return nombre;
    } catch {
      return `${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)}`;
    }
  },

  // Nombre -> lugares de Costa Rica. Sugiere mientras escribe (como en Uber):
  // primero Photon (acepta palabras a medias), si no encuentra usa Nominatim.
  async buscar(q) {
    const lista = [];
    try {
      const r = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=7&bbox=-86.1,8.0,-82.5,11.3`);
      const d = await r.json();
      for (const f of d.features || []) {
        const p = f.properties || {};
        if (p.countrycode && p.countrycode !== 'CR') continue;
        const partes = [p.name, p.street, p.district || p.locality, p.city || p.county, p.state].filter(Boolean);
        const nombre = [...new Set(partes)].slice(0, 4).join(', ');
        if (nombre && !lista.some((x) => x.nombre === nombre)) {
          lista.push({ lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], nombre });
        }
      }
    } catch { /* se intenta con Nominatim */ }
    if (lista.length) return lista.slice(0, 6);
    try {
      const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=cr&limit=5&accept-language=es&q=${encodeURIComponent(q)}`);
      const d = await r.json();
      return d.map((x) => ({
        lat: Number(x.lat),
        lng: Number(x.lon),
        nombre: x.display_name.replace(/, Costa Rica$/, '').split(', ').slice(0, 4).join(', ')
      }));
    } catch {
      return [];
    }
  }
};

// ---------- Fotos ----------
const Fotos = {
  originales: new WeakMap(), // foto original de cada campo, para volver a acomodarla

  // Convierte un archivo o Blob en una imagen cargada
  cargarImagen(origen) {
    return new Promise((ok, mal) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => mal(new Error('Ese archivo no parece una foto válida.'));
      if (typeof origen === 'string') {
        img.crossOrigin = 'anonymous';
        img.src = origen;
      } else {
        const lector = new FileReader();
        lector.onload = () => { img.src = lector.result; };
        lector.onerror = () => mal(new Error('No se pudo leer la foto.'));
        lector.readAsDataURL(origen);
      }
    });
  },

  // Sube una imagen ya acomodada (dataURL JPEG). Devuelve { url, tamano_kb }
  subirDataUrl(dataUrl) {
    return API.pedir('POST', '/subir', { imagen: dataUrl });
  },

  // ---------- Editor para acomodar la foto ----------
  // Devuelve un dataURL JPEG 1280x960 (4:3) o null si la persona cancela.
  editar(img) {
    return new Promise((resolver) => {
      const dlg = document.createElement('dialog');
      dlg.className = 'editor-foto';
      dlg.setAttribute('aria-labelledby', 'editorTitulo');
      dlg.innerHTML = `
        <div class="editor-cabeza">
          <h2 id="editorTitulo">Acomodar la foto</h2>
          <p>Arrastre la foto para moverla. Use el control para acercar o alejar.</p>
        </div>
        <div class="editor-marco"><canvas width="640" height="480" aria-label="Vista previa de la foto"></canvas>
          <span class="editor-ayuda">${icono('mover', 16)} Arrastre para mover</span></div>
        <div class="editor-controles">
          <button type="button" class="btn btn-secundario btn-chico" data-alejar aria-label="Alejar">${icono('alejar', 18)}</button>
          <input type="range" min="1" max="4" step="0.01" value="1" aria-label="Acercar o alejar">
          <button type="button" class="btn btn-secundario btn-chico" data-acercar aria-label="Acercar">${icono('acercar', 18)}</button>
          <button type="button" class="btn btn-secundario btn-chico" data-girar>${icono('girar', 18)} Girar</button>
          <button type="button" class="enlace-verde" data-centrar>Centrar</button>
        </div>
        <div class="editor-pie">
          <button type="button" class="btn btn-secundario" data-cancelar>Cancelar</button>
          <button type="button" class="btn btn-primario" data-usar>${icono('check', 18)} Usar esta foto</button>
        </div>`;
      document.body.appendChild(dlg);

      const canvas = dlg.querySelector('canvas');
      const ctx = canvas.getContext('2d');
      const rango = dlg.querySelector('input[type=range]');
      const W = canvas.width;
      const H = canvas.height;
      let rot = 0;      // 0, 90, 180, 270
      let zoom = 1;
      let x = 0;        // desplazamiento en píxeles del canvas
      let y = 0;

      const tam = () => {
        const giro = rot % 180 !== 0;
        const iw = giro ? img.height : img.width;
        const ih = giro ? img.width : img.height;
        const base = Math.max(W / iw, H / ih); // cubrir todo el marco
        return { iw, ih, esc: base * zoom };
      };
      const limitar = () => {
        const { iw, ih, esc: e } = tam();
        const maxX = Math.max(0, (iw * e - W) / 2);
        const maxY = Math.max(0, (ih * e - H) / 2);
        x = Math.min(maxX, Math.max(-maxX, x));
        y = Math.min(maxY, Math.max(-maxY, y));
      };
      const dibujar = (c = ctx, ancho = W, alto = H) => {
        const f = ancho / W;
        const { esc: e } = tam();
        c.save();
        c.fillStyle = '#1E3A2B';
        c.fillRect(0, 0, ancho, alto);
        c.translate(ancho / 2 + x * f, alto / 2 + y * f);
        c.rotate((rot * Math.PI) / 180);
        c.scale(e * f, e * f);
        c.drawImage(img, -img.width / 2, -img.height / 2);
        c.restore();
      };
      const actualizar = () => { limitar(); dibujar(); };

      // Arrastrar con mouse o dedo
      let arrastre = null;
      canvas.addEventListener('pointerdown', (e) => {
        arrastre = { px: e.clientX, py: e.clientY, x, y };
        canvas.setPointerCapture(e.pointerId);
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!arrastre) return;
        const r = canvas.getBoundingClientRect();
        const f = W / r.width;
        x = arrastre.x + (e.clientX - arrastre.px) * f;
        y = arrastre.y + (e.clientY - arrastre.py) * f;
        actualizar();
      });
      const soltar = () => { arrastre = null; };
      canvas.addEventListener('pointerup', soltar);
      canvas.addEventListener('pointercancel', soltar);
      canvas.addEventListener('wheel', (e) => {
        e.preventDefault();
        zoom = Math.min(4, Math.max(1, zoom * (e.deltaY < 0 ? 1.08 : 0.92)));
        rango.value = zoom;
        actualizar();
      }, { passive: false });

      rango.addEventListener('input', () => { zoom = Number(rango.value); actualizar(); });
      dlg.querySelector('[data-acercar]').onclick = () => { zoom = Math.min(4, zoom + 0.25); rango.value = zoom; actualizar(); };
      dlg.querySelector('[data-alejar]').onclick = () => { zoom = Math.max(1, zoom - 0.25); rango.value = zoom; actualizar(); };
      dlg.querySelector('[data-girar]').onclick = () => { rot = (rot + 90) % 360; x = 0; y = 0; actualizar(); };
      dlg.querySelector('[data-centrar]').onclick = () => { x = 0; y = 0; zoom = 1; rango.value = 1; actualizar(); };

      // Teclado: flechas mueven, + y - acercan
      dlg.addEventListener('keydown', (e) => {
        const paso = 20;
        const acciones = { ArrowLeft: () => { x -= paso; }, ArrowRight: () => { x += paso; }, ArrowUp: () => { y -= paso; }, ArrowDown: () => { y += paso; },
          '+': () => { zoom = Math.min(4, zoom + 0.1); }, '-': () => { zoom = Math.max(1, zoom - 0.1); } };
        if (acciones[e.key] && e.target === canvas) { e.preventDefault(); acciones[e.key](); rango.value = zoom; actualizar(); }
      });
      canvas.tabIndex = 0;

      const terminar = (valor) => { dlg.close(); dlg.remove(); resolver(valor); };
      dlg.querySelector('[data-cancelar]').onclick = () => terminar(null);
      dlg.addEventListener('cancel', (e) => { e.preventDefault(); terminar(null); });
      dlg.querySelector('[data-usar]').onclick = () => {
        const salida = document.createElement('canvas');
        salida.width = 1280;
        salida.height = 960;
        dibujar(salida.getContext('2d'), 1280, 960);
        try {
          terminar(salida.toDataURL('image/jpeg', 0.85));
        } catch {
          aviso('No se puede usar esa imagen porque viene de otra página protegida. Descárguela primero o tome una captura.', 'error');
          terminar(null);
        }
      };

      dlg.showModal();
      actualizar();
      canvas.focus();
    });
  },

  // HTML de un campo para subir foto
  html(nombre, valor = '') {
    return `
      <div class="foto-campo" data-foto="${nombre}">
        <div class="foto-zona" tabindex="-1">
          <input type="file" accept="image/*" class="foto-archivo" aria-label="Elegir una foto">
          <span class="foto-vacia" ${valor ? 'hidden' : ''}>
            <span class="foto-vacia-icono">${icono('foto', 26)}</span>
            <strong>Arrastre una foto aquí</strong>
            <small>o haga clic para elegirla · también puede pegarla con Ctrl + V</small>
          </span>
          <img class="foto-previa" alt="Vista previa de la foto" ${valor ? `src="${esc(valor)}"` : 'hidden'}>
          <span class="foto-soltar" aria-hidden="true">Suelte la foto aquí</span>
        </div>
        <input type="hidden" name="${nombre}" value="${esc(valor)}">
        <input type="hidden" name="${nombre}_kb" value="">
        <div class="foto-acciones" ${valor ? '' : 'hidden'}>
          <button type="button" class="btn btn-secundario btn-chico" data-acomodar>${icono('editar', 16)} Acomodar</button>
          <button type="button" class="btn btn-secundario btn-chico" data-cambiar>${icono('foto', 16)} Cambiar</button>
          <button type="button" class="enlace foto-quitar">Quitar foto</button>
        </div>
        <p class="campo-ayuda foto-estado" aria-live="polite"></p>
      </div>`;
  },

  activar(bloque) {
    const nombre = bloque.dataset.foto;
    const zona = bloque.querySelector('.foto-zona');
    const archivo = bloque.querySelector('.foto-archivo');
    const oculto = bloque.querySelector(`[name="${nombre}"]`);
    const kb = bloque.querySelector(`[name="${nombre}_kb"]`);
    const previa = bloque.querySelector('.foto-previa');
    const vacia = bloque.querySelector('.foto-vacia');
    const acciones = bloque.querySelector('.foto-acciones');
    const estado = bloque.querySelector('.foto-estado');

    const quitar = () => {
      oculto.value = '';
      kb.value = '';
      previa.hidden = true;
      previa.removeAttribute('src');
      vacia.hidden = false;
      acciones.hidden = true;
      archivo.value = '';
      estado.textContent = '';
      Fotos.originales.delete(bloque);
    };

    // Recibe una imagen (de archivo, arrastre o pegado), la acomoda y la sube
    const procesar = async (img) => {
      Fotos.originales.set(bloque, img);
      const lista = await Fotos.editar(img);
      if (!lista) return;
      estado.textContent = 'Subiendo foto…';
      bloque.classList.add('subiendo');
      try {
        const r = await Fotos.subirDataUrl(lista);
        oculto.value = r.url;
        kb.value = r.tamano_kb;
        previa.src = r.url;
        previa.hidden = false;
        vacia.hidden = true;
        acciones.hidden = false;
        estado.textContent = 'Foto lista.';
      } catch (err) {
        estado.textContent = err.message;
        aviso(err.message, 'error');
      } finally {
        bloque.classList.remove('subiendo');
      }
    };
    const desdeArchivo = async (f) => {
      if (!f || !f.type.startsWith('image/')) { aviso('El archivo debe ser una foto (JPG, PNG o WEBP).', 'error'); return; }
      try { await procesar(await Fotos.cargarImagen(f)); } catch (err) { aviso(err.message, 'error'); }
    };
    const desdeUrl = async (url) => {
      try {
        await procesar(await Fotos.cargarImagen(url));
      } catch {
        aviso('No se pudo usar esa imagen. Pruebe copiándola (clic derecho → Copiar imagen) y pegándola con Ctrl + V.', 'error');
      }
    };
    bloque._recibirArchivo = desdeArchivo;

    archivo.addEventListener('change', () => { desdeArchivo(archivo.files[0]); archivo.value = ''; });
    bloque.querySelector('.foto-quitar').addEventListener('click', quitar);
    bloque.querySelector('[data-cambiar]').addEventListener('click', () => archivo.click());
    bloque.querySelector('[data-acomodar]').addEventListener('click', async () => {
      const original = Fotos.originales.get(bloque);
      if (original) return procesar(original);
      try { await procesar(await Fotos.cargarImagen(oculto.value)); } catch { aviso('No se pudo abrir la foto para acomodarla.', 'error'); }
    });

    // Arrastrar y soltar (archivo de la compu o imagen de otra página)
    ['dragenter', 'dragover'].forEach((ev) => zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.add('encima'); }));
    ['dragleave', 'dragend'].forEach((ev) => zona.addEventListener(ev, () => zona.classList.remove('encima')));
    zona.addEventListener('drop', (e) => {
      e.preventDefault();
      zona.classList.remove('encima');
      const dt = e.dataTransfer;
      const f = [...(dt.files || [])].find((x) => x.type.startsWith('image/'));
      if (f) return desdeArchivo(f);
      // Imagen arrastrada desde otra página: viene como enlace
      const html = dt.getData('text/html');
      const src = (html.match(/<img[^>]+src="([^"]+)"/i) || [])[1] || dt.getData('text/uri-list') || dt.getData('text/plain');
      if (src && /^(https?:|data:image)/.test(src.trim())) return desdeUrl(src.trim());
      aviso('No reconocimos esa imagen. Pruebe arrastrar un archivo o pegarla con Ctrl + V.', 'error');
    });
  }
};

// Pegar una foto con Ctrl + V en cualquier parte del formulario
document.addEventListener('paste', (e) => {
  const items = [...(e.clipboardData?.items || [])];
  const item = items.find((i) => i.kind === 'file' && i.type.startsWith('image/'));
  if (!item) return;
  const modalAbierto = document.querySelector('dialog[open]:not(.editor-foto)');
  if (document.querySelector('dialog.editor-foto[open]')) return;
  const bloque = (modalAbierto || document.getElementById('vista'))?.querySelector('[data-foto]');
  if (!bloque || !bloque._recibirArchivo) return;
  e.preventDefault();
  bloque.scrollIntoView({ behavior: 'smooth', block: 'center' });
  bloque._recibirArchivo(item.getAsFile());
});

// ---------- Imagen de cada especie (desde Wikipedia) ----------
const ImagenEspecie = {
  memoria: new Map(),
  async buscar(especie) {
    // Primero Wikipedia en español; si no hay foto, la versión en inglés (nombre científico)
    const nombres = [especie.nombre_cientifico, especie.nombre_comun].filter(Boolean)
      .flatMap((n) => [{ n, w: 'es' }])
      .concat(especie.nombre_cientifico ? [{ n: especie.nombre_cientifico, w: 'en' }] : []);
    for (const { n: nombre, w } of nombres) {
      const n = `${w}:${nombre}`;
      if (this.memoria.has(n)) {
        const guardada = this.memoria.get(n);
        if (guardada) return guardada;
        continue;
      }
      try {
        const r = await fetch(`https://${w}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(nombre.replace(/ /g, '_'))}`);
        const d = r.ok ? await r.json() : null;
        const url = d && d.type !== 'disambiguation' ? d.thumbnail?.source || null : null;
        this.memoria.set(n, url);
        if (url) return url;
      } catch {
        this.memoria.set(n, null);
      }
    }
    return null;
  },

  // Busca cualquier animal escrito por la persona (ej. "perro", "tigre") en Wikipedia
  // y devuelve { titulo, extracto, imagen, url }
  async buscarTexto(texto) {
    const clave = `texto:${texto.toLowerCase()}`;
    if (this.memoria.has(clave)) return this.memoria.get(clave);
    let info = null;
    try {
      const b = await fetch(`https://es.wikipedia.org/w/api.php?action=opensearch&search=${encodeURIComponent(texto)}&limit=1&namespace=0&format=json&origin=*`);
      const [, titulos] = await b.json();
      const titulo = titulos && titulos[0];
      if (titulo) {
        const r = await fetch(`https://es.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titulo.replace(/ /g, '_'))}`);
        if (r.ok) {
          const d = await r.json();
          let extracto = d.extract || '';
          if (extracto.length > 320) extracto = `${extracto.slice(0, 317).replace(/\s+\S*$/, '')}…`;
          info = {
            titulo: d.title || titulo,
            extracto,
            imagen: d.thumbnail?.source || null,
            url: d.content_urls?.desktop?.page || null
          };
        }
      }
    } catch { info = null; }
    this.memoria.set(clave, info);
    return info;
  }
};
