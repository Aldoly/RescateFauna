// Página "Donar": la persona escoge un centro, el monto y cómo va a pagar.
// RescateFauna no cobra: el pago se hace directo al centro y aquí queda registrado.
const Donar = {
  MONTOS: { CRC: [2000, 5000, 10000, 25000], USD: [5, 10, 25, 50] },
  METODOS: [
    { valor: 'SINPE Móvil', titulo: 'SINPE Móvil', texto: 'Envíe el monto al número del centro y anote el comprobante.' },
    { valor: 'transferencia', titulo: 'Transferencia', texto: 'Pida los datos de la cuenta al centro y haga la transferencia.' },
    { valor: 'efectivo', titulo: 'En el centro', texto: 'Lleve su aporte en efectivo cuando visite el centro.' }
  ],

  dinero(monto, moneda) {
    return `${moneda === 'USD' ? '$' : '₡'}${Number(monto || 0).toLocaleString('es-CR')}`;
  },

  async vista(vista) {
    const [centrosMap, datos] = await Promise.all([Cache.cargar('centros_rescate', true), API.misDonaciones()]);
    const centros = [...centrosMap.values()].map((c) => {
      const pct = c.capacidad ? Math.min(100, Math.round((c.ocupacion || 0) / c.capacidad * 100)) : 0;
      const crc = datos.porCentro.find((x) => x._id.centro === c._id && x._id.moneda === 'CRC');
      const usd = datos.porCentro.find((x) => x._id.centro === c._id && x._id.moneda === 'USD');
      return { ...c, pct, crc: crc?.total || 0, usd: usd?.total || 0 };
    }).sort((a, b) => b.pct - a.pct);
    const masNecesita = centros[0];
    const totalCRC = datos.porCentro.filter((x) => x._id.moneda === 'CRC').reduce((s, x) => s + x.total, 0);
    const totalUSD = datos.porCentro.filter((x) => x._id.moneda === 'USD').reduce((s, x) => s + x.total, 0);
    const st = { centro: null, moneda: 'CRC', monto: 5000, metodo: 'SINPE Móvil' };

    vista.innerHTML = `
      <section class="donar-portada">
        <div>
          <h1>Ayude a que vuelvan al bosque</h1>
          <p>Su aporte llega directo a los centros de rescate: alimento, medicinas y traslados para los animales que la red atiende.</p>
        </div>
        <dl class="donar-cifras">
          <div><dt>Recaudado en la red</dt><dd>${this.dinero(totalCRC, 'CRC')}${totalUSD ? ` + ${this.dinero(totalUSD, 'USD')}` : ''}</dd></div>
          <div><dt>Personas que han donado</dt><dd>${datos.donantes}</dd></div>
          <div><dt>Centros de rescate</dt><dd>${centros.length}</dd></div>
        </dl>
      </section>

      <div class="donar">
        <form class="donar-pasos" id="formDonar" novalidate>
          <section class="panel">
            <h2><span class="paso-num">1</span>¿A qué centro quiere ayudar?</h2>
            <div class="centros-donar" role="radiogroup" aria-label="Centro de rescate">
              ${masNecesita ? `<label class="centro-donar destacado">
                <input type="radio" name="centro" value="${masNecesita._id}" data-necesita>
                <span class="centro-donar-caja">
                  <span class="centro-donar-icono">${icono('voluntarios', 22)}</span>
                  <strong>Donde más se necesite</strong>
                  <small>Hoy es ${esc(masNecesita.nombre)}, que está al ${masNecesita.pct}% de su capacidad.</small>
                </span>
              </label>` : ''}
              ${centros.map((c) => `<label class="centro-donar">
                <input type="radio" name="centro" value="${c._id}">
                <span class="centro-donar-caja">
                  <span class="centro-donar-icono">${icono('centros', 22)}</span>
                  <strong>${esc(c.nombre)}</strong>
                  <small>${esc(c.direccion || '')}</small>
                  <span class="ocupacion" title="Animales en el centro">
                    <span class="ocupacion-barra"><span style="width:${c.pct}%" class="${c.pct >= 90 ? 'lleno' : ''}"></span></span>
                    <small>${c.ocupacion || 0} de ${c.capacidad || 0} espacios ocupados</small>
                  </span>
                  ${(c.grupos_que_recibe || []).length ? `<small class="centro-grupos">Recibe: ${esc(c.grupos_que_recibe.join(', '))}</small>` : ''}
                </span>
              </label>`).join('')}
            </div>
          </section>

          <section class="panel">
            <h2><span class="paso-num">2</span>¿Cuánto quiere donar?</h2>
            <div class="moneda" role="radiogroup" aria-label="Moneda">
              <label class="opcion"><input type="radio" name="moneda" value="CRC" checked><span>Colones ₡</span></label>
              <label class="opcion"><input type="radio" name="moneda" value="USD"><span>Dólares $</span></label>
            </div>
            <div class="montos" id="montos"></div>
            <div class="campo monto-otro">
              <label for="d_monto">Otro monto</label>
              <div class="con-prefijo"><span id="prefijo">₡</span><input id="d_monto" name="monto" type="number" min="1" step="1" inputmode="numeric" value="5000"></div>
            </div>
          </section>

          <section class="panel">
            <h2><span class="paso-num">3</span>¿Cómo va a hacer el aporte?</h2>
            <div class="metodos" role="radiogroup" aria-label="Forma de pago">
              ${this.METODOS.map((m, i) => `<label class="metodo">
                <input type="radio" name="metodo" value="${esc(m.valor)}" ${i === 0 ? 'checked' : ''}>
                <span><strong>${esc(m.titulo)}</strong><small>${esc(m.texto)}</small></span>
              </label>`).join('')}
            </div>
            <div class="instrucciones" id="instrucciones"></div>
            <div class="form-rejilla">
              <div class="campo">
                <label for="d_ref">N.º de comprobante <span class="opcional">(opcional)</span></label>
                <input id="d_ref" name="referencia" placeholder="Ej.: 2026120612345678">
              </div>
              <div class="campo campo-check" style="align-self:end">
                <input type="checkbox" id="d_anonima" name="anonima">
                <label for="d_anonima">Donar de forma anónima</label>
              </div>
              <div class="campo ancho">
                <label for="d_com">Mensaje para el centro <span class="opcional">(opcional)</span></label>
                <textarea id="d_com" name="comentario" placeholder="Ej.: Para el alimento de los perezosos"></textarea>
              </div>
            </div>
          </section>
        </form>

        <aside class="donar-resumen">
          <div class="panel" id="resumenDonar"></div>
          <p class="donar-nota">${icono('alerta', 16)} RescateFauna no cobra ni guarda datos de tarjetas. El pago se hace directo al centro; aquí solo se registra para llevar el control.</p>
        </aside>
      </div>

      <section class="panel" id="misDonaciones" style="margin-top:1.25rem"></section>`;

    const form = document.getElementById('formDonar');
    const inMonto = document.getElementById('d_monto');

    const pintarMontos = () => {
      document.getElementById('montos').innerHTML = this.MONTOS[st.moneda].map((m) => `
        <button type="button" class="monto ${Number(st.monto) === m ? 'activo' : ''}" data-monto="${m}" aria-pressed="${Number(st.monto) === m}">${this.dinero(m, st.moneda)}</button>`).join('');
      document.getElementById('prefijo').textContent = st.moneda === 'USD' ? '$' : '₡';
    };
    const pintarInstrucciones = () => {
      const c = centros.find((x) => x._id === st.centro);
      const caja = document.getElementById('instrucciones');
      if (!c) { caja.innerHTML = '<p>Primero escoja el centro para ver cómo enviar su aporte.</p>'; return; }
      const textos = {
        'SINPE Móvil': `Envíe <strong>${this.dinero(st.monto, st.moneda)}</strong> por SINPE Móvil al <strong>${esc(c.telefono || 'número del centro')}</strong> (${esc(c.nombre)}). Luego escriba aquí el número de comprobante.`,
        transferencia: `Llame a ${esc(c.nombre)} al <strong>${esc(c.telefono || '—')}</strong> para pedir los datos de la cuenta. Cuando haga la transferencia, anote el comprobante.`,
        efectivo: `Puede llevar su aporte a ${esc(c.nombre)}${c.direccion ? ` (${esc(c.direccion)})` : ''}. Al registrarlo aquí, el centro sabrá que va en camino.`
      };
      caja.innerHTML = `<p>${textos[st.metodo]}</p>`;
    };
    const pintarResumen = () => {
      const c = centros.find((x) => x._id === st.centro);
      const valido = c && Number(st.monto) > 0;
      document.getElementById('resumenDonar').innerHTML = `
        <h2>Su donación</h2>
        <dl class="resumen-lista">
          <div><dt>Centro</dt><dd>${c ? esc(c.nombre) : '<span class="opcional">Sin escoger</span>'}</dd></div>
          <div><dt>Forma</dt><dd>${esc(this.METODOS.find((m) => m.valor === st.metodo).titulo)}</dd></div>
        </dl>
        <p class="resumen-total"><span>Total</span><strong>${this.dinero(st.monto, st.moneda)}</strong></p>
        <p class="error-form" id="errorDonar" role="alert"></p>
        <button type="button" class="btn btn-cafe btn-ancho" id="btnDonar" ${valido ? '' : 'disabled'}>${icono('voluntarios', 18)} Registrar donación</button>
        ${!c ? '<p class="campo-ayuda" style="text-align:center;margin-top:.5rem">Escoja un centro para continuar.</p>' : ''}`;
      document.getElementById('btnDonar').onclick = enviar;
    };
    const actualizar = () => { pintarMontos(); pintarInstrucciones(); pintarResumen(); };

    const pintarMias = () => {
      const caja = document.getElementById('misDonaciones');
      const mias = datos.mias;
      const total = (mon) => mias.filter((d) => d.moneda === mon).reduce((s, d) => s + d.monto, 0);
      caja.innerHTML = `
        <div class="panel-cabeza"><h2>Mis donaciones</h2>
          ${mias.length ? `<span class="campo-ayuda">Total: ${this.dinero(total('CRC'), 'CRC')}${total('USD') ? ` + ${this.dinero(total('USD'), 'USD')}` : ''}</span>` : ''}</div>
        ${mias.length ? `<ul class="mis-donaciones">${mias.map((d) => `
          <li><span class="kpi-icono verde">${icono('donaciones', 20)}</span>
            <span class="lista-texto"><strong>${this.dinero(d.monto, d.moneda)}</strong> para ${esc(d.centro || 'un centro')}
              <br><small>${esc(d.metodo || '')} · ${fecha(d.fecha, true)}${d.referencia ? ` · Comprobante ${esc(d.referencia)}` : ''}${d.anonima ? ' · Anónima' : ''}</small></span></li>`).join('')}</ul>`
          : '<p class="vacio">Todavía no ha registrado donaciones. ¡La primera puede ser hoy!</p>'}`;
    };

    const enviar = async () => {
      const btn = document.getElementById('btnDonar');
      const error = document.getElementById('errorDonar');
      error.textContent = '';
      if (!st.centro) { error.textContent = 'Escoja el centro.'; return; }
      if (!(Number(st.monto) > 0)) { error.textContent = 'Escriba un monto válido.'; return; }
      btn.disabled = true;
      btn.textContent = 'Registrando…';
      try {
        await API.crear('donaciones', {
          centro_id: st.centro,
          monto: Number(st.monto),
          moneda: st.moneda,
          metodo: st.metodo,
          referencia: form.referencia.value.trim(),
          anonima: form.anonima.checked,
          comentario: form.comentario.value.trim()
        });
        const c = centros.find((x) => x._id === st.centro);
        App.actualizarCampana();
        document.getElementById('resumenDonar').innerHTML = `
          <div class="gracias">
            <span class="gracias-icono">${icono('check', 30)}</span>
            <h2>¡Gracias!</h2>
            <p>Registramos su donación de <strong>${this.dinero(st.monto, st.moneda)}</strong> para <strong>${esc(c.nombre)}</strong>.</p>
            <p class="campo-ayuda">Si todavía no lo ha hecho, recuerde enviar el aporte por ${esc(st.metodo)}.</p>
            <button type="button" class="btn btn-secundario btn-ancho" id="otraDonacion">Hacer otra donación</button>
          </div>`;
        document.getElementById('otraDonacion').onclick = () => App.navegar();
        const nuevos = await API.misDonaciones();
        datos.mias = nuevos.mias;
        pintarMias();
      } catch (err) {
        error.textContent = err.message;
        btn.disabled = false;
        btn.innerHTML = `${icono('voluntarios', 18)} Registrar donación`;
      }
    };

    // Eventos
    form.addEventListener('change', (e) => {
      if (e.target.name === 'centro') st.centro = e.target.value;
      if (e.target.name === 'metodo') st.metodo = e.target.value;
      if (e.target.name === 'moneda') {
        st.moneda = e.target.value;
        st.monto = this.MONTOS[st.moneda][1];
        inMonto.value = st.monto;
      }
      actualizar();
    });
    inMonto.addEventListener('input', () => { st.monto = Number(inMonto.value) || 0; actualizar(); });
    document.getElementById('montos').addEventListener('click', (e) => {
      const b = e.target.closest('[data-monto]');
      if (!b) return;
      st.monto = Number(b.dataset.monto);
      inMonto.value = st.monto;
      actualizar();
    });

    actualizar();
    pintarMias();
  }
};
