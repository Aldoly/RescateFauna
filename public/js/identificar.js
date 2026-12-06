// Guía para identificar al animal en el formulario de reporte.
// 1) Escribir el nombre (con sugerencias del catálogo o búsqueda en Wikipedia), o
// 2) Escoger el tipo de animal y responder colores, tamaño y señas:
//    se muestran las especies que más se parecen, con su foto y consejos.
const Identificar = {
  TIPOS: {
    perezoso: { nombre: 'Perezoso', como: '¿Cómo es el perezoso?',
      consejo: 'No lo jale de las garras y no le dé comida ni agua. Si está en el suelo, cúbralo con una toalla y espere al equipo.' },
    mono: { nombre: 'Mono', como: '¿Cómo es el mono?',
      consejo: 'Los monos pueden morder fuerte. No lo toque sin guantes gruesos, no le dé comida y vigílelo de lejos.' },
    ave: { nombre: 'Ave', como: '¿Cómo es el ave?',
      consejo: 'Cúbrala con una toalla y colóquela en una caja de cartón con huecos, en un lugar oscuro y tranquilo. No le dé agua ni comida.' },
    serpiente: { nombre: 'Serpiente', como: '¿Cómo es la serpiente?',
      consejo: 'Trate TODA serpiente como venenosa. No la toque ni intente atraparla. Aleje a niños y mascotas y vigílela a más de 2 metros. Si alguien es mordido, llame al 911.' },
    rana: { nombre: 'Rana o sapo', como: '¿Cómo es la rana o el sapo?',
      consejo: 'Algunas tienen toxinas en la piel. No la toque con las manos secas; si la tocó, lávese bien. Manténgala húmeda y a la sombra.' },
    reptil: { nombre: 'Lagartija, iguana o cocodrilo', como: '¿Cómo es el reptil?',
      consejo: 'Pueden morder y dar coletazos. Si es un cocodrilo o caimán, aléjese al menos 10 metros y avise de inmediato.' },
    tortuga: { nombre: 'Tortuga', como: '¿Cómo es la tortuga?',
      consejo: 'Manténgala a la sombra y no la voltee. Si es de mar, no la devuelva al agua: espere al equipo.' },
    felino: { nombre: 'Felino', como: '¿Cómo es el felino?',
      consejo: 'Es un animal salvaje y puede ser peligroso. No se acerque ni lo acorrale. Aléjese despacio y vigílelo de lejos.' },
    mamifero: { nombre: 'Otro mamífero', como: '¿Cómo es el animal?',
      consejo: 'Use guantes o una toalla gruesa; muchos muerden o arañan. Los murciélagos nunca se tocan con las manos. No le dé comida ni agua.' }
  },

  COLORES: {
    verde: '#4C9A50', café: '#8B5E3C', gris: '#9AA0A0', negro: '#222', blanco: '#FFFFFF',
    beige: '#E3D2B0', amarillo: '#E7C12E', naranja: '#E58A2B', rojo: '#C8372D', azul: '#2F6FB5'
  },
  TAMANOS: {
    pequeño: 'Pequeño (menos que un gato)',
    mediano: 'Mediano (como un gato o perro pequeño)',
    grande: 'Grande (más que un perro mediano)'
  },

  CONSEJO_GENERAL: 'No le dé comida ni agua. Si es seguro, cúbralo con una toalla y colóquelo en una caja con huecos, en un lugar tranquilo y oscuro.',

  // HTML del bloque "¿Qué animal es?"
  html() {
    return `
      <div class="campo">
        <label for="r_especie">Nombre del animal</label>
        <div class="autocompletar">
          <input id="r_especie" type="text" autocomplete="off" placeholder="Escriba el nombre: perezoso, boa, tucán, perro…" role="combobox" aria-expanded="false" aria-controls="r_especie_lista">
          <ul class="lugar-sugerencias" id="r_especie_lista" role="listbox" hidden></ul>
        </div>
      </div>
      <div class="tipos-animal">
        <span class="etiqueta-campo">¿No sabe el nombre? Escoja qué tipo de animal es:</span>
        <div class="tipos-lista" role="group" aria-label="Tipo de animal">
          ${Object.entries(this.TIPOS).map(([k, t]) => `
            <button type="button" class="tipo" data-tipo="${k}" aria-pressed="false">${esc(t.nombre)}</button>`).join('')}
        </div>
      </div>
      <div class="guia" id="guia" hidden></div>
      <p class="animal-elegido" id="animalElegido" aria-live="polite" hidden></p>`;
  },

  // Activa el bloque. ficha: elemento donde va la foto y los consejos (debajo del mapa)
  montar(contenedor, ficha, especies) {
    const st = { especie: null, tipo: '', nuevo: null, filtros: { colores: new Set(), tamano: '', senas: new Set() } };
    const input = contenedor.querySelector('#r_especie');
    const lista = contenedor.querySelector('#r_especie_lista');
    const guia = contenedor.querySelector('#guia');
    const elegido = contenedor.querySelector('#animalElegido');
    const sinTildes = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    let coincidencias = [];
    let fichaActual = '';

    // ---------- Ficha debajo del mapa ----------
    const fichaGeneral = () => {
      fichaActual = '';
      ficha.innerHTML = `<div class="ficha-especie general"><div class="ficha-especie-texto">
        <h3>Antes de acercarse</h3><p>${esc(this.CONSEJO_GENERAL)}</p></div></div>`;
    };
    const fichaTipo = (tipo) => {
      const t = this.TIPOS[tipo];
      fichaActual = `tipo:${tipo}`;
      ficha.innerHTML = `<div class="ficha-especie">
        <div class="ficha-especie-foto"><span class="ficha-icono" aria-hidden="true">${icono('pacientes', 48)}</span></div>
        <div class="ficha-especie-texto"><h3>${esc(t.nombre)}</h3><p class="cientifico">Especie sin identificar</p>
        <p>${esc(t.consejo)}</p></div></div>`;
    };
    const fichaEspecie = async (s) => {
      const clave = `esp:${s.nombre_comun}`;
      fichaActual = clave;
      const t = this.TIPOS[s.categoria];
      ficha.innerHTML = `<div class="ficha-especie">
        <div class="ficha-especie-foto" data-foto><span>Cargando foto…</span></div>
        <div class="ficha-especie-texto">
          <h3>${esc(s.nombre_comun)}</h3>
          ${s.nombre_cientifico ? `<p class="cientifico">${esc(s.nombre_cientifico)}</p>` : ''}
          ${s.peligrosa ? '<p class="peligro">Cuidado: puede ser peligroso. No lo toque sin protección.</p>' : ''}
          <p>${esc(s.indicaciones_manejo || (t ? t.consejo : this.CONSEJO_GENERAL))}</p>
          ${s.estado_conservacion && !['preocupación menor'].includes(s.estado_conservacion) ? `<p class="conservacion">Estado: ${esc(s.estado_conservacion)}</p>` : ''}
        </div></div>`;
      const url = await ImagenEspecie.buscar(s);
      const caja = ficha.querySelector('[data-foto]');
      if (!caja || fichaActual !== clave) return;
      caja.innerHTML = url ? `<img src="${esc(url)}" alt="${esc(s.nombre_comun)}"><small>Imagen: Wikipedia</small>` : `<span class="ficha-icono">${icono('pacientes', 48)}</span>`;
    };
    const fichaNueva = async (nombre) => {
      const clave = `nuevo:${nombre}`;
      fichaActual = clave;
      ficha.innerHTML = `<div class="ficha-especie">
        <div class="ficha-especie-foto" data-foto><span>Buscando…</span></div>
        <div class="ficha-especie-texto"><h3>${esc(nombre)}</h3><p class="cientifico">Buscando información…</p></div></div>`;
      const info = await ImagenEspecie.buscarTexto(nombre);
      if (fichaActual !== clave) return;
      st.nuevo = { nombre, info };
      ficha.innerHTML = `<div class="ficha-especie">
        <div class="ficha-especie-foto">${info?.imagen ? `<img src="${esc(info.imagen)}" alt="${esc(nombre)}"><small>Imagen: Wikipedia</small>` : `<span class="ficha-icono">${icono('pacientes', 48)}</span>`}</div>
        <div class="ficha-especie-texto">
          <h3>${esc(info?.titulo || nombre)}</h3>
          <p class="cientifico">Animal nuevo: se agregará al catálogo al enviar el reporte.</p>
          ${info?.extracto ? `<p class="extracto">${esc(info.extracto)}</p>` : '<p>No encontramos información de este animal.</p>'}
          <p><strong>Consejo:</strong> ${esc(st.tipo ? this.TIPOS[st.tipo].consejo : this.CONSEJO_GENERAL)}</p>
          ${info?.url ? `<p><a href="${esc(info.url)}" target="_blank" rel="noopener">Leer más en Wikipedia</a></p>` : ''}
        </div></div>`;
    };

    const mostrarElegido = () => {
      let texto = '';
      if (st.especie) texto = `Animal: <strong>${esc(st.especie.nombre_comun)}</strong>`;
      else if (st.nuevo) texto = `Animal nuevo: <strong>${esc(st.nuevo.nombre)}</strong>`;
      else if (st.tipo) texto = `Tipo: <strong>${esc(this.TIPOS[st.tipo].nombre)}</strong> (sin identificar)`;
      elegido.hidden = !texto;
      elegido.innerHTML = texto ? `${texto} <button type="button" class="enlace" data-limpiar>Cambiar</button>` : '';
    };

    // ---------- Elegir ----------
    const marcarTipo = (tipo) => {
      st.tipo = tipo;
      contenedor.querySelectorAll('[data-tipo]').forEach((b) => {
        const activo = b.dataset.tipo === tipo;
        b.classList.toggle('activo', activo);
        b.setAttribute('aria-pressed', String(activo));
      });
    };
    const elegirEspecie = (s) => {
      st.especie = s;
      st.nuevo = null;
      input.value = s.nombre_comun;
      lista.hidden = true;
      if (s.categoria) marcarTipo(s.categoria);
      guia.querySelectorAll('.candidato').forEach((c) => c.classList.toggle('elegido', c.dataset.id === s._id));
      fichaEspecie(s);
      mostrarElegido();
    };
    const elegirNuevo = (nombre) => {
      st.especie = null;
      input.value = nombre;
      lista.hidden = true;
      fichaNueva(nombre);
      st.nuevo = { nombre, info: null };
      mostrarElegido();
    };
    const limpiar = () => {
      st.especie = null;
      st.nuevo = null;
      input.value = '';
      marcarTipo('');
      guia.hidden = true;
      guia.innerHTML = '';
      fichaGeneral();
      mostrarElegido();
      input.focus();
    };
    elegido.addEventListener('click', (e) => { if (e.target.closest('[data-limpiar]')) limpiar(); });

    // ---------- Escribir el nombre ----------
    const abrirLista = () => {
      const escrito = input.value.trim();
      const q = sinTildes(escrito);
      if (!q) { lista.hidden = true; return; }
      coincidencias = especies.filter((s) => sinTildes(s.nombre_comun).includes(q) || sinTildes(s.nombre_cientifico).includes(q)).slice(0, 7);
      const exacta = especies.some((s) => sinTildes(s.nombre_comun) === q);
      lista.innerHTML = coincidencias.map((s, i) => {
        const t = this.TIPOS[s.categoria];
        return `<li role="option" data-i="${i}"><strong>${esc(s.nombre_comun)}</strong>${s.nombre_cientifico ? ` <small>${esc(s.nombre_cientifico)}</small>` : ''}${t ? `<span class="opcion-tipo">${esc(t.nombre)}</span>` : ''}</li>`;
      }).join('') + (!exacta ? `<li role="option" data-nuevo="1" class="opcion-nueva">${icono('buscar', 16)} Buscar "${esc(escrito)}" y agregarlo como animal nuevo</li>` : '');
      lista.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    };
    input.addEventListener('input', () => {
      st.especie = null;
      st.nuevo = null;
      mostrarElegido();
      abrirLista();
    });
    input.addEventListener('focus', () => { if (input.value.trim() && !st.especie) abrirLista(); });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (lista.hidden) return;
        if (coincidencias[0]) elegirEspecie(coincidencias[0]);
        else if (input.value.trim()) elegirNuevo(input.value.trim());
      }
      if (e.key === 'Escape') lista.hidden = true;
    });
    input.addEventListener('blur', () => setTimeout(() => {
      lista.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      const escrito = input.value.trim();
      if (!escrito || st.especie || st.nuevo) return;
      const exacta = especies.find((s) => sinTildes(s.nombre_comun) === sinTildes(escrito) || sinTildes(s.nombre_cientifico) === sinTildes(escrito));
      if (exacta) elegirEspecie(exacta); else elegirNuevo(escrito);
    }, 180));
    lista.addEventListener('mousedown', (e) => {
      const li = e.target.closest('li');
      if (!li) return;
      e.preventDefault();
      if (li.dataset.nuevo) elegirNuevo(input.value.trim());
      else elegirEspecie(coincidencias[Number(li.dataset.i)]);
    });

    // ---------- Guía por tipo ----------
    const pintarGuia = () => {
      const tipo = st.tipo;
      const t = this.TIPOS[tipo];
      const deTipo = especies.filter((s) => s.categoria === tipo);
      const colores = [...new Set(deTipo.flatMap((s) => s.colores || []))].filter((c) => this.COLORES[c]);
      const senas = [...new Set(deTipo.flatMap((s) => s.senas || []))];
      const f = st.filtros;

      // Puntaje: cuántos rasgos coinciden
      const puntuados = deTipo.map((s) => {
        let p = 0;
        const coinciden = [];
        (s.colores || []).forEach((c) => { if (f.colores.has(c)) { p += 2; coinciden.push(c); } });
        if (f.tamano && s.tamano === f.tamano) { p += 2; coinciden.push(s.tamano); }
        if (f.tamano && s.tamano && s.tamano !== f.tamano) p -= 2;
        (s.senas || []).forEach((x) => { if (f.senas.has(x)) { p += 3; coinciden.push(x); } });
        return { s, p, coinciden };
      }).sort((a, b) => b.p - a.p || a.s.nombre_comun.localeCompare(b.s.nombre_comun));
      const hayFiltros = f.colores.size || f.tamano || f.senas.size;
      const mostrar = puntuados.slice(0, 12);
      const nFiltros = f.colores.size + (f.tamano ? 1 : 0) + f.senas.size;

      guia.innerHTML = `
        <div class="guia-cabeza">
          <div>
            <h3>¿Cuál se parece más?</h3>
            <p class="campo-ayuda">Toque la foto del animal que vio. Si no está seguro, use los filtros.</p>
          </div>
          <button type="button" class="enlace-verde" data-no-seguro>No estoy seguro</button>
        </div>

        <details class="guia-filtros" ${nFiltros ? 'open' : ''}>
          <summary>${icono('buscar', 16)} Filtrar por color, tamaño y señas${nFiltros ? ` <span class="contador">${nFiltros}</span>` : ''}</summary>
          ${colores.length ? `<div class="guia-grupo"><span class="etiqueta-campo">Color</span><div class="chips">
            ${colores.map((c) => `<button type="button" class="chip ${f.colores.has(c) ? 'activo' : ''}" data-color="${esc(c)}" aria-pressed="${f.colores.has(c)}">
              <i style="background:${this.COLORES[c]}"></i>${esc(c)}</button>`).join('')}</div></div>` : ''}
          <div class="guia-grupo"><span class="etiqueta-campo">Tamaño</span><div class="chips">
            ${Object.entries(this.TAMANOS).map(([k, v]) => `<button type="button" class="chip ${f.tamano === k ? 'activo' : ''}" data-tamano="${k}" aria-pressed="${f.tamano === k}" title="${esc(v)}">${esc(k.charAt(0).toUpperCase() + k.slice(1))}</button>`).join('')}</div>
            <p class="campo-ayuda">Pequeño: menos que un gato · Grande: más que un perro mediano</p></div>
          ${senas.length ? `<div class="guia-grupo"><span class="etiqueta-campo">Señas</span><div class="chips">
            ${senas.map((x) => `<button type="button" class="chip ${f.senas.has(x) ? 'activo' : ''}" data-sena="${esc(x)}" aria-pressed="${f.senas.has(x)}">${esc(x)}</button>`).join('')}</div></div>` : ''}
          ${nFiltros ? '<button type="button" class="enlace-verde" data-quitar-filtros>Quitar filtros</button>' : ''}
        </details>

        ${mostrar.length ? `<div class="candidatos">${mostrar.map(({ s, p }, i) => `
          <button type="button" class="candidato ${st.especie?._id === s._id ? 'elegido' : ''}" data-es="${s._id}" aria-pressed="${st.especie?._id === s._id}">
            <span class="candidato-foto" data-foto-de="${s._id}">${icono('pacientes', 30)}</span>
            ${st.especie?._id === s._id ? `<span class="candidato-check">${icono('check', 16)}</span>` : ''}
            ${hayFiltros && i === 0 && p > 0 ? '<span class="candidato-cinta">Más parecido</span>' : ''}
            <span class="candidato-texto">
              <strong>${esc(s.nombre_comun)}</strong>
              <small>${esc((s.senas || [])[0] || '')}</small>
              ${s.peligrosa ? '<span class="candidato-peligro">Peligroso</span>' : ''}
            </span>
          </button>`).join('')}</div>`
          : '<p class="campo-ayuda">Todavía no hay animales de este tipo en el catálogo. Escriba el nombre arriba.</p>'}`;
      guia.hidden = false;

      // Fotos de los candidatos
      mostrar.forEach(async ({ s }) => {
        const url = await ImagenEspecie.buscar(s);
        const caja = guia.querySelector(`[data-foto-de="${s._id}"]`);
        if (caja && url) caja.innerHTML = `<img src="${esc(url)}" alt="${esc(s.nombre_comun)}" loading="lazy">`;
      });
    };

    guia.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      const f = st.filtros;
      if (b.dataset.color) { f.colores.has(b.dataset.color) ? f.colores.delete(b.dataset.color) : f.colores.add(b.dataset.color); pintarGuia(); }
      else if (b.dataset.tamano) { f.tamano = f.tamano === b.dataset.tamano ? '' : b.dataset.tamano; pintarGuia(); }
      else if (b.dataset.sena) { f.senas.has(b.dataset.sena) ? f.senas.delete(b.dataset.sena) : f.senas.add(b.dataset.sena); pintarGuia(); }
      else if (b.dataset.es) { elegirEspecie(especies.find((s) => s._id === b.dataset.es)); pintarGuia(); }
      else if (b.dataset.quitarFiltros !== undefined) { st.filtros = { colores: new Set(), tamano: '', senas: new Set() }; pintarGuia(); }
      else if (b.dataset.noSeguro !== undefined) {
        st.especie = null;
        st.nuevo = null;
        input.value = '';
        fichaTipo(st.tipo);
        mostrarElegido();
        guia.hidden = true;
      }
    });

    contenedor.querySelectorAll('[data-tipo]').forEach((b) => {
      b.addEventListener('click', () => {
        const tipo = b.dataset.tipo;
        if (st.tipo === tipo && !guia.hidden) { guia.hidden = true; return; }
        if (st.tipo !== tipo) {
          st.filtros = { colores: new Set(), tamano: '', senas: new Set() };
          if (st.especie && st.especie.categoria !== tipo) { st.especie = null; input.value = ''; }
        }
        marcarTipo(tipo);
        if (!st.especie && !st.nuevo) fichaTipo(tipo);
        mostrarElegido();
        pintarGuia();
      });
    });

    fichaGeneral();

    return {
      // Datos para enviar con el reporte
      valor() {
        return {
          especie_id: st.especie ? st.especie._id : '',
          especie_nombre: !st.especie && st.nuevo ? st.nuevo.nombre : '',
          tipo_animal: st.especie?.categoria || st.tipo || ''
        };
      }
    };
  }
};
