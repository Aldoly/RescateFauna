// Cada función dibuja una pantalla de la aplicación dentro de <div id="vista">
const Vistas = {

  // ================= DASHBOARD DEL ADMINISTRADOR =================
  async dashboard(vista) {
    const e = await API.estadisticas();
    const c = e.conteos;
    const activos = e.porEstado.filter((x) => x._id !== 'cerrado').reduce((s, x) => s + x.total, 0);
    const enCentro = e.ocupacion.reduce((s, x) => s + (x.ocupacion || 0), 0);
    const crc = e.donaciones.find((d) => d._id === 'CRC');
    const usd = e.donaciones.find((d) => d._id === 'USD');

    vista.innerHTML = `
      <div class="encabezado">
        <div>
          <h1>Panel del administrador</h1>
          <p>Así van los rescates en todo el país.</p>
        </div>
        <a class="btn btn-cafe" href="#reportar">${icono('mas', 18)}Nuevo reporte</a>
      </div>

      <section class="panel resumen">
        <h2>Resumen</h2>
        <div class="kpis">
          ${Graficos.kpi('reportes', c.reportes, 'Reportes recibidos', 'verde')}
          ${Graficos.kpi('alerta', activos, 'Casos abiertos', 'rojo')}
          ${Graficos.kpi('centros', enCentro, 'Animales en centros', 'cafe')}
          ${Graficos.kpi('liberaciones', c.liberaciones, 'Animales liberados', 'musgo')}
        </div>
      </section>

      <div class="rejilla-3">
        <section class="panel">
          <h2>Usuarios</h2>
          <div class="usuarios-total">
            <span class="kpi-icono verde" aria-hidden="true">${icono('usuarios', 24)}</span>
            <div><strong class="numero-grande">${c.usuarios}</strong><span class="ficha-texto">cuentas registradas</span></div>
          </div>
          <ul class="lista-roles">
            ${e.porRol.map((r) => `<li><span>${esc(r._id)}</span><strong>${r.total}</strong></li>`).join('')}
          </ul>
        </section>
        <section class="panel">
          <h2>Reportes por estado</h2>
          ${Graficos.dona(e.porEstado)}
        </section>
        <section class="panel">
          <h2>Especies más reportadas</h2>
          ${Graficos.barras(e.porEspecie.map((x) => ({ nombre: x.nombre, total: x.total })))}
        </section>
      </div>

      <div class="rejilla-2-1">
        <section class="panel">
          <div class="panel-cabeza">
            <h2>Reportes por mes</h2>
            <span class="campo-ayuda">Últimos 6 meses</span>
          </div>
          ${Graficos.lineas(e.porMes)}
        </section>
        <section class="panel">
          <h2>Causas más comunes</h2>
          ${Graficos.barras(e.porCausa.map((x) => ({ nombre: x._id, total: x.total })), 'cafe')}
        </section>
      </div>

      <div class="rejilla-2">
        <section class="panel">
          <h2>Espacio en los centros de rescate</h2>
          ${e.ocupacion.length ? `<ul class="barras">${e.ocupacion.map((x) => {
            const pct = x.capacidad ? Math.min(100, (x.ocupacion / x.capacidad) * 100) : 0;
            return `<li class="${pct >= 90 ? 'lleno' : ''}"><div class="barra-etiqueta"><span>${esc(x.nombre)}</span><strong>${x.ocupacion || 0} / ${x.capacidad || 0}</strong></div>
              <div class="barra-fondo"><div class="barra-relleno" style="width:${pct}%"></div></div></li>`;
          }).join('')}</ul>` : '<p class="vacio">No hay centros registrados.</p>'}
        </section>
        <section class="panel">
          <h2>Donaciones y red de apoyo</h2>
          <div class="mini-kpis">
            <div><strong>₡${Number(crc?.total || 0).toLocaleString('es-CR')}</strong><span>en colones</span></div>
            <div><strong>$${Number(usd?.total || 0).toLocaleString('es-CR')}</strong><span>en dólares</span></div>
            <div><strong>${c.voluntarios}</strong><span>voluntarios</span></div>
            <div><strong>${c.centros_rescate}</strong><span>centros de rescate</span></div>
            <div><strong>${c.puntos_criticos}</strong><span>puntos críticos</span></div>
            <div><strong>${c.pacientes}</strong><span>expedientes</span></div>
          </div>
        </section>
      </div>

      <section class="panel">
        <div class="panel-cabeza">
          <h2>Últimos reportes</h2>
          <a href="#datos/reportes">Ver todos</a>
        </div>
        ${e.ultimos.length ? `<div class="tabla-envoltura plana"><table>
          <thead><tr><th>Código</th><th>Especie</th><th>Causa</th><th>Lugar</th><th>Prioridad</th><th>Estado</th><th>Fecha</th></tr></thead>
          <tbody>${e.ultimos.map((r) => `<tr>
            <td><a href="#seguimiento/${esc(r.codigo)}">${esc(r.codigo)}</a></td>
            <td>${esc(r.especie?.nombre_comun || '—')}</td>
            <td>${esc(r.causa)}</td>
            <td>${esc(r.direccion_referencia || '—')}</td>
            <td>${etiqueta(r.prioridad)}</td>
            <td>${etiqueta(r.estado)}</td>
            <td>${fecha(r.fecha_reporte)}</td></tr>`).join('')}</tbody></table></div>`
          : '<div class="vacio"><p>Todavía no hay reportes.</p></div>'}
      </section>`;
  },

  // ================= INICIO DEL CIUDADANO =================
  async inicioCiudadano(vista) {
    const r = await API.miResumen();
    const abiertos = r.porEstado.filter((x) => x._id !== 'cerrado').reduce((s, x) => s + x.total, 0);
    const total = r.porEstado.reduce((s, x) => s + x.total, 0);

    vista.innerHTML = `
      <section class="portada portada-foto">
        <div class="portada-contenido">
          <h1>¿Encontró un animal silvestre herido?</h1>
          <p>Repórtelo aquí con su ubicación y una foto. Avisamos a los voluntarios y centros de rescate más cercanos para que lleguen lo antes posible.</p>
          <div class="portada-acciones">
            <a class="btn btn-cafe btn-grande" href="#reportar">Reportar un animal</a>
            <a class="btn btn-transparente btn-grande" href="#seguimiento">Seguir mi reporte</a>
          </div>
        </div>
        <p class="credito">Volcán Arenal · Foto: Filiz Elaerts en Unsplash</p>
      </section>

      <div class="kpis kpis-ciudadano">
        ${Graficos.kpi('reportes', total, 'Reportes que ha hecho', 'verde')}
        ${Graficos.kpi('reloj', abiertos, 'Siguen en proceso', 'cafe')}
        ${Graficos.kpi('liberaciones', r.liberados, 'Animales liberados en la red', 'musgo')}
      </div>


      <section class="panel cta-donar">
        <span class="cta-donar-icono">${icono('voluntarios', 26)}</span>
        <div><h2>Apoye a los centros de rescate</h2>
          <p>Con un aporte ayuda con alimento, medicinas y traslados de los animales.</p></div>
        <a class="btn btn-cafe" href="#donar">Donar</a>
      </section>
      <div class="rejilla-2-1">
        <section class="panel">
          <div class="panel-cabeza">
            <h2>Mis reportes</h2>
            ${r.reportes.length ? '<a href="#reportar">Nuevo reporte</a>' : ''}
          </div>
          ${r.reportes.length ? `<ul class="mis-reportes">${r.reportes.map((x) => `
            <li>
              <a href="#seguimiento/${esc(x.codigo)}">
                <span class="mr-codigo">${esc(x.codigo)}</span>
                <span class="mr-texto"><strong>${esc(x.especie || 'Animal sin identificar')}</strong> · ${esc(x.causa)}<br>
                <small>${esc(x.direccion_referencia || 'Sin señas')} · ${fecha(x.fecha_reporte)}</small></span>
                ${etiqueta(x.estado)}
              </a>
            </li>`).join('')}</ul>`
          : `<div class="vacio"><p>Todavía no ha hecho reportes. Si ve un animal herido, repórtelo y aquí podrá ver cómo avanza.</p>
             <a class="btn btn-primario" href="#reportar">Hacer mi primer reporte</a></div>`}
        </section>

        <section class="panel" id="cajaAvisos">
          <div class="panel-cabeza">
            <h2>Avisos</h2>
            ${r.sinLeer ? '<button class="btn btn-secundario btn-chico" id="btnLeidas">Marcar todas como leídas</button>' : ''}
          </div>
          ${Avisos.html(r.notificaciones)}
        </section>
      </div>

      <section class="panel consejos">
        <h2>Qué hacer si encuentra un animal herido</h2>
        <ol class="pasos">
          <li><strong>Mantenga distancia.</strong> Muchos animales muerden o arañan cuando tienen miedo.</li>
          <li><strong>No le dé comida ni agua.</strong> Puede hacerle daño aunque parezca que tiene hambre.</li>
          <li><strong>Repórtelo aquí</strong> con la ubicación exacta y, si puede, una foto.</li>
          <li><strong>Espere al equipo de rescate</strong> en un lugar seguro. Si hay peligro para personas, llame al 911.</li>
        </ol>
      </section>`;

    Avisos.activar(document.getElementById('cajaAvisos'));
    const btn = document.getElementById('btnLeidas');
    if (btn) {
      btn.addEventListener('click', async () => {
        await API.marcarLeidas();
        App.actualizarCampana();
        Vistas.inicioCiudadano(vista);
      });
    }
  },
  // ================= INICIO DEL VOLUNTARIO =================
  async inicioVoluntario(vista) {
    let p;
    try {
      p = await API.panelVoluntario();
    } catch {
      // Tiene rol de voluntario pero todavía no tiene perfil
      await Vistas.inicioCiudadano(vista);
      vista.insertAdjacentHTML('afterbegin', '<div class="aviso-seguridad" style="margin:0 0 1rem">Su cuenta es de voluntario, pero falta completar su perfil (zona y horario). Pídale al administrador que lo complete en Voluntarios.</div>');
      return;
    }
    const v = p.voluntario;
    const activos = p.traslados.filter((t) => !['entregado', 'cancelado'].includes(t.estado));
    const terminados = p.traslados.filter((t) => t.estado === 'entregado');
    const PASOS = ['asignado', 'en camino', 'recogido', 'entregado'];
    const BOTON = { asignado: 'Voy en camino', 'en camino': 'Ya recogí al animal', recogido: 'Lo entregué en el centro' };
    const SIGUIENTE = { asignado: 'en camino', 'en camino': 'recogido', recogido: 'entregado' };
    const coord = (u) => (u?.coordinates ? `${u.coordinates[1]},${u.coordinates[0]}` : '');

    vista.innerHTML = `
      <div class="encabezado">
        <div>
          <h1>Panel de voluntario</h1>
          <p>Rescates pendientes a menos de ${p.radio_km} km de su zona.</p>
        </div>
        <label class="interruptor">
          <input type="checkbox" id="swDisponible" ${v.disponible ? 'checked' : ''}>
          <span class="interruptor-pista" aria-hidden="true"></span>
          <span id="txtDisponible">${v.disponible ? 'Disponible para rescates' : 'No disponible'}</span>
        </label>
      </div>

      <div class="kpis kpis-ciudadano">
        ${Graficos.kpi('alerta', p.cercanos.length, 'Rescates esperando cerca', 'rojo')}
        ${Graficos.kpi('traslados', activos.length, 'Traslados en curso', 'cafe')}
        ${Graficos.kpi('voluntarios', terminados.length, 'Animales que ha llevado al centro', 'verde')}
      </div>


      <section class="panel cta-donar">
        <span class="cta-donar-icono">${icono('voluntarios', 26)}</span>
        <div><h2>Apoye a los centros de rescate</h2>
          <p>Con un aporte ayuda con alimento, medicinas y traslados de los animales.</p></div>
        <a class="btn btn-cafe" href="#donar">Donar</a>
      </section>

      ${activos.length ? `
      <section class="panel" style="margin-bottom:1.25rem">
        <h2>Mis traslados en curso</h2>
        <div class="traslados">${activos.map((t) => {
          const paso = PASOS.indexOf(t.estado);
          const ruta = `https://www.google.com/maps/dir/?api=1&destination=${coord(t.centro?.ubicacion)}&waypoints=${coord(t.reporte?.ubicacion)}&travelmode=driving`;
          return `<article class="traslado">
            <header class="traslado-cabeza">
              <div><strong>${esc(t.reporte?.codigo || '')}</strong> · ${esc(t.especie || 'Animal sin identificar')} ${etiqueta(t.reporte?.prioridad)}</div>
              ${etiqueta(t.estado)}
            </header>
            <ol class="progreso">${PASOS.map((e, i) => `<li class="${i < paso ? 'hecho' : i === paso ? 'actual' : ''}">${esc(e)}</li>`).join('')}</ol>
            <div class="traslado-cuerpo">
              <div class="mapa-traslado" data-reporte="${coord(t.reporte?.ubicacion)}" data-centro="${coord(t.centro?.ubicacion)}"></div>
              <div class="traslado-datos">
                <p><strong>Cómo está:</strong> ${esc(t.reporte?.descripcion || '—')}</p>
                <p><strong>Recoger en:</strong> ${esc(t.reporte?.direccion_referencia || 'ver punto en el mapa')}</p>
                <p><strong>Quién reportó:</strong> ${esc(t.reportante_nombre || '—')}${t.reportante_telefono ? ` · <a href="tel:${esc(t.reportante_telefono)}">${esc(t.reportante_telefono)}</a>` : ''}</p>
                <p><strong>Llevar a:</strong> ${esc(t.centro?.nombre || 'Centro por confirmar')}${t.centro?.telefono ? ` · <a href="tel:${esc(t.centro.telefono)}">${esc(t.centro.telefono)}</a>` : ''}</p>
                <div class="portada-acciones">
                  <button class="btn btn-primario" data-avanzar="${t._id}" data-estado="${SIGUIENTE[t.estado]}">${BOTON[t.estado]}</button>
                  <a class="btn btn-secundario" href="${esc(ruta)}" target="_blank" rel="noopener">${icono('ruta', 18)}Abrir ruta</a>
                  <button class="btn btn-peligro" data-cancelar="${t._id}">No puedo hacerlo</button>
                </div>
              </div>
            </div>
          </article>`;
        }).join('')}</div>
      </section>` : ''}

      <div class="rejilla-2-1">
        <section class="panel">
          <h2>Rescates cerca de usted</h2>
          <div class="mapa-reporte" id="mapaVol" style="height:300px;margin-bottom:1rem"></div>
          ${p.cercanos.length ? `<ul class="rescates">${p.cercanos.map((r) => `
            <li class="rescate">
              ${r.foto_url ? `<img src="${esc(r.foto_url)}" alt="">` : `<span class="rescate-sin-foto" aria-hidden="true" ${r.especie ? `data-esp-comun="${esc(r.especie)}" data-esp-cientifico="${esc(r.especie_cientifico || '')}"` : ''}>${icono('pacientes', 26)}</span>`}
              <div class="rescate-texto">
                <p><strong>${esc(r.especie || 'Animal sin identificar')}</strong> · ${esc(r.causa === 'otro' && r.causa_detalle ? r.causa_detalle : r.causa)} ${etiqueta(r.prioridad)}</p>
                <p>${esc(r.descripcion)}</p>
                <small>${esc(r.codigo)} · ${esc(r.direccion_referencia || 'Sin señas')} · ${fecha(r.fecha_reporte, true)}</small>
              </div>
              <div class="rescate-accion">
                <span class="distancia">${km(r.distancia_m)}</span>
                <button class="btn btn-cafe btn-chico" data-aceptar="${r._id}">Aceptar rescate</button>
              </div>
            </li>`).join('')}</ul>`
          : '<p class="vacio">No hay rescates pendientes cerca de su zona en este momento. Le avisaremos cuando llegue uno.</p>'}
        </section>

        <section class="panel" id="cajaAvisos">
          <div class="panel-cabeza">
            <h2>Avisos</h2>
            ${p.sinLeer ? '<button class="btn btn-secundario btn-chico" id="btnLeidas">Marcar todas como leídas</button>' : ''}
          </div>
          ${Avisos.html(p.notificaciones)}
        </section>
      </div>`;

    const recargar = () => Vistas.inicioVoluntario(vista);
    Vistas.fotosDeEspecie(vista);

    // Mapa con su zona y los rescates pendientes
    const mapa = crearMapa(document.getElementById('mapaVol'), 10, [v.ubicacion.coordinates[1], v.ubicacion.coordinates[0]]);
    App.mapas.push(mapa);
    if (mapa) {
      const [vlng, vlat] = v.ubicacion.coordinates;
      L.circle([vlat, vlng], { radius: p.radio_km * 1000, color: '#2F6B3F', weight: 1.5, fillOpacity: 0.05 }).addTo(mapa);
      marcador(vlat, vlng, '#A47148', 'Su zona').addTo(mapa);
      p.cercanos.forEach((r) => {
        const [lng, lat] = r.ubicacion.coordinates;
        marcador(lat, lng, '#B5462F', `<strong>${esc(r.codigo)}</strong><br>${esc(r.especie || '')} · ${km(r.distancia_m)}`).addTo(mapa);
      });
      setTimeout(() => mapa.invalidateSize(), 200);
    }

    // Mapitas de cada traslado: punto del animal y centro de destino
    vista.querySelectorAll('.mapa-traslado').forEach((div) => {
      const rep = div.dataset.reporte.split(',').map(Number);
      const cen = div.dataset.centro ? div.dataset.centro.split(',').map(Number) : null;
      const m = crearMapa(div, 11, rep);
      App.mapas.push(m);
      if (!m) return;
      marcador(rep[0], rep[1], '#B5462F', 'Animal').addTo(m);
      if (cen && cen.length === 2) {
        marcador(cen[0], cen[1], '#2F6B3F', 'Centro de rescate').addTo(m);
        L.polyline([rep, cen], { color: '#2F6B3F', dashArray: '6 6', weight: 2.5 }).addTo(m);
        m.fitBounds([rep, cen], { padding: [25, 25] });
      }
      setTimeout(() => m.invalidateSize(), 200);
    });

    document.getElementById('swDisponible').addEventListener('change', async (e) => {
      try {
        await API.cambiarDisponible(e.target.checked);
        document.getElementById('txtDisponible').textContent = e.target.checked ? 'Disponible para rescates' : 'No disponible';
        aviso(e.target.checked ? 'Ahora recibirá avisos de rescates' : 'No le enviaremos avisos por ahora');
      } catch (err) { aviso(err.message, 'error'); e.target.checked = !e.target.checked; }
    });

    vista.querySelectorAll('[data-aceptar]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        try {
          const r = await API.aceptarRescate(b.dataset.aceptar);
          aviso(r.centro ? `Rescate aceptado. Llévelo a ${r.centro.nombre}.` : 'Rescate aceptado.');
          App.actualizarCampana();
          recargar();
        } catch (err) { aviso(err.message, 'error'); recargar(); }
      };
    });
    vista.querySelectorAll('[data-avanzar]').forEach((b) => {
      b.onclick = async () => {
        b.disabled = true;
        try {
          await API.avanzarTraslado(b.dataset.avanzar, b.dataset.estado);
          aviso(b.dataset.estado === 'entregado' ? '¡Gracias! El animal ya está en el centro.' : 'Estado actualizado');
          recargar();
        } catch (err) { aviso(err.message, 'error'); b.disabled = false; }
      };
    });
    vista.querySelectorAll('[data-cancelar]').forEach((b) => {
      b.onclick = async () => {
        if (!confirm('¿Seguro que no puede hacer este traslado? El reporte vuelve a quedar pendiente para otro voluntario.')) return;
        try {
          await API.avanzarTraslado(b.dataset.cancelar, 'cancelado');
          aviso('Traslado cancelado');
          recargar();
        } catch (err) { aviso(err.message, 'error'); }
      };
    });
    Avisos.activar(document.getElementById('cajaAvisos'));
    const btnLeidas = document.getElementById('btnLeidas');
    if (btnLeidas) btnLeidas.onclick = async () => { await API.marcarLeidas(); App.actualizarCampana(); recargar(); };
  },

  // ================= REPORTAR =================
  async reportar(vista) {
    // El administrador puede reportar a nombre de otra persona
    await Promise.all([Cache.cargar('especies', true), App.esAdmin ? Cache.cargar('usuarios', true) : null]);
    const def = App.meta.reportes.campos;
    const especies = [...Cache.datos.especies.values()].sort((a, b) => a.nombre_comun.localeCompare(b.nombre_comun));
    const usuarios = App.esAdmin ? [...Cache.datos.usuarios.values()].sort((a, b) => a.nombre.localeCompare(b.nombre)) : [];
    vista.innerHTML = `
      <div class="encabezado">
        <div>
          <h1>Reportar un animal herido</h1>
          <p>Mantenga distancia del animal mientras llena el reporte. Los campos con <span class="requerido">*</span> son obligatorios.</p>
        </div>
      </div>
      <div class="reportar">
        <form class="panel form-reporte" id="formReporte" novalidate>

          <fieldset>
            <legend><span class="paso-num">1</span>¿Qué animal es?</legend>
            <div id="bloqueAnimal">${Identificar.html()}</div>
          </fieldset>

          <fieldset>
            <legend><span class="paso-num">2</span>¿Qué le pasó?</legend>
            <div class="campo">
              <span class="etiqueta-campo" id="lblCausa">Causa <span class="requerido">*</span></span>
              <div class="opciones-radio" role="radiogroup" aria-labelledby="lblCausa" id="r_causas">
                ${def.causa.opciones.map((o) => `<label class="opcion"><input type="radio" name="causa" value="${esc(o)}"><span>${esc(o.charAt(0).toUpperCase() + o.slice(1))}</span></label>`).join('')}
              </div>
            </div>
            <div class="campo" id="r_otra" hidden>
              <label for="r_causa_detalle">Explique qué le pasó <span class="requerido">*</span></label>
              <input id="r_causa_detalle" name="causa_detalle" placeholder="Ej.: quedó atrapado en una malla">
            </div>
            <div class="campo">
              <span class="etiqueta-campo" id="lblUrgencia">Urgencia</span>
              <div class="urgencias" role="radiogroup" aria-labelledby="lblUrgencia">
                <label class="urgencia alta"><input type="radio" name="prioridad" value="alta"><span><strong>Alta</strong><small>Sangra o no se mueve</small></span></label>
                <label class="urgencia media"><input type="radio" name="prioridad" value="media" checked><span><strong>Media</strong><small>Herido pero alerta</small></span></label>
                <label class="urgencia baja"><input type="radio" name="prioridad" value="baja"><span><strong>Baja</strong><small>No parece herido</small></span></label>
              </div>
            </div>
            <div class="campo">
              <label for="r_desc">¿Cómo está el animal? <span class="requerido">*</span></label>
              <textarea id="r_desc" name="descripcion" required placeholder="Ej.: perezoso en el suelo junto a un poste, no se mueve mucho"></textarea>
            </div>
            <div class="campo">
              <label for="r_que">¿Qué pasó? <span class="opcional">(opcional)</span></label>
              <textarea id="r_que" name="que_paso" placeholder="Ej.: lo vi caer de un cable eléctrico cerca de la parada del bus"></textarea>
            </div>
            <div class="campo">
              <span class="etiqueta-campo">Foto del animal <span class="opcional">(opcional)</span></span>
              ${Fotos.html('foto_url')}
            </div>
          </fieldset>

          <fieldset>
            <legend><span class="paso-num">3</span>¿Dónde está? <span class="requerido">*</span></legend>
            ${Lugar.html('ubicacion', null, false)}
            <div class="campo" style="margin-top:1rem">
              <label for="r_lugar">Señas del lugar</label>
              <input id="r_lugar" name="direccion_referencia" placeholder="Ej.: 200 m norte de la iglesia, frente al poste amarillo">
            </div>
          </fieldset>

          <fieldset>
            <legend><span class="paso-num">4</span>¿Quién reporta?</legend>
            ${App.esAdmin ? `
              <div class="campo">
                <label for="r_usuario">Persona que reporta</label>
                <select id="r_usuario" name="usuario_id">
                  <option value="${App.usuario._id}">Yo (${esc(App.usuario.nombre)})</option>
                  ${usuarios.filter((u) => u._id !== App.usuario._id).map((u) => `<option value="${u._id}">${esc(u.nombre)} · ${esc(u.rol)}</option>`).join('')}
                  <option value="__nueva__">+ Agregar persona nueva</option>
                </select>
              </div>
              <div class="persona-nueva" id="r_nueva" hidden>
                <div class="form-rejilla">
                  <div class="campo"><label for="r_n_nombre">Nombre completo <span class="requerido">*</span></label><input id="r_n_nombre" name="n_nombre"></div>
                  <div class="campo"><label for="r_n_tel">Teléfono <span class="requerido">*</span></label><input id="r_n_tel" name="n_tel" type="tel" placeholder="8888-8888"></div>
                  <div class="campo ancho"><label for="r_n_correo">Correo (opcional)</label><input id="r_n_correo" name="n_correo" type="email"></div>
                </div>
                <p class="campo-ayuda">Se crea como ciudadano. Después la puede cambiar a voluntario en Usuarios.</p>
              </div>`
            : `<p class="quien-reporta"><span class="avatar avatar-chico">${esc(App.iniciales(App.usuario.nombre))}</span>
                <span><strong>${esc(App.usuario.nombre)}</strong><br><small>El reporte queda a su nombre y le avisamos cada cambio.</small></span></p>`}
          </fieldset>

          <p class="error-form" id="r_error" role="alert"></p>
          <button class="btn btn-primario btn-grande" type="submit" id="btnEnviar">Enviar reporte</button>
        </form>

        <div class="reportar-lateral">
          <div class="mapa-reporte panel" id="mapaReporte" style="padding:0"></div>
          <p class="campo-ayuda">Haga clic en el mapa para marcar el lugar exacto.</p>
          <div id="fichaEspecie"></div>
        </div>
      </div>
      <div id="resultadoReporte"></div>`;

    const form = document.getElementById('formReporte');

    // ---- Ubicación ----
    const selLugar = Lugar.activar(form.querySelector('[data-lugar]'), { mapa: document.getElementById('mapaReporte') });
    App.mapas.push(selLugar.mapa);

    // ---- Foto ----
    Fotos.activar(form.querySelector('[data-foto]'));

    // ---- Causa "otro" ----
    document.getElementById('r_causas').addEventListener('change', () => {
      const otra = form.causa.value === 'otro';
      document.getElementById('r_otra').hidden = !otra;
      if (otra) document.getElementById('r_causa_detalle').focus();
    });

    // ---- Persona nueva ----
    if (App.esAdmin) {
      form.usuario_id.addEventListener('change', () => {
        const nueva = form.usuario_id.value === '__nueva__';
        document.getElementById('r_nueva').hidden = !nueva;
        if (nueva) document.getElementById('r_n_nombre').focus();
      });
    }

    // ---- Animal: nombre o guía para identificarlo ----
    const animal = Identificar.montar(document.getElementById('bloqueAnimal'), document.getElementById('fichaEspecie'), especies);

    // ---- Enviar ----
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const error = document.getElementById('r_error');
      error.textContent = '';
      const lat = form.ubicacion_lat.value;
      const lng = form.ubicacion_lng.value;
      const faltan = [];
      if (!form.causa.value) faltan.push('qué le pasó');
      if (form.causa.value === 'otro' && !form.causa_detalle.value.trim()) faltan.push('la otra causa');
      if (!form.descripcion.value.trim()) faltan.push('cómo está el animal');
      if (!lat || !lng) faltan.push('la ubicación');
      const nueva = App.esAdmin && form.usuario_id.value === '__nueva__';
      if (nueva && (!form.n_nombre.value.trim() || !form.n_tel.value.trim())) faltan.push('nombre y teléfono de la persona');
      if (faltan.length) { error.textContent = `Falta: ${faltan.join(', ')}.`; return; }
      if (form.querySelector('.foto-campo.subiendo')) { error.textContent = 'Espere a que termine de subir la foto.'; return; }

      const btn = document.getElementById('btnEnviar');
      btn.disabled = true;
      btn.textContent = 'Enviando…';
      try {
        let usuarioId = App.usuario._id;
        if (App.esAdmin) {
          usuarioId = form.usuario_id.value;
          if (nueva) {
            const persona = await API.crear('usuarios', {
              nombre: form.n_nombre.value.trim(),
              telefono: form.n_tel.value.trim(),
              correo: form.n_correo.value.trim() || `sin-correo-${Date.now()}@rescatefauna.cr`,
              rol: 'ciudadano'
            });
            usuarioId = persona._id;
            Cache.borrar('usuarios');
          }
        }
        const r = await API.crear('reportes', {
          ...animal.valor(),
          causa: form.causa.value,
          causa_detalle: form.causa_detalle.value,
          descripcion: form.descripcion.value,
          que_paso: form.que_paso.value,
          direccion_referencia: form.direccion_referencia.value,
          prioridad: form.prioridad.value,
          foto_url: form.foto_url.value,
          foto_kb: form.foto_url_kb.value,
          usuario_id: usuarioId,
          ubicacion: { lat: Number(lat), lng: Number(lng) }
        });
        Cache.borrar('reportes');
        Cache.borrar('especies');
        aviso(`Reporte ${r.codigo} enviado`);
        Vistas.mostrarResultadoReporte(r);
        btn.textContent = 'Reporte enviado ✓';
        App.actualizarCampana();
      } catch (err) {
        error.textContent = err.message;
        btn.disabled = false;
        btn.textContent = 'Enviar reporte';
      }
    });
  },

  mostrarResultadoReporte(r) {
    const caja = document.getElementById('resultadoReporte');
    const vol = r.voluntarios_cercanos || [];
    const cen = r.centros_cercanos || [];
    caja.innerHTML = `
      <section class="resultado">
        <h2>Reporte ${esc(r.codigo)} recibido</h2>
        <p>${r.area ? `Le corresponde al ${esc(r.area.nombre)} (${esc(r.area.siglas)}).` : 'No se encontró el área de conservación del punto.'}
        Guarde el código para seguir el caso.</p>
        <div class="rejilla-2">
          <div>
            <h3>Voluntarios avisados (a menos de 20 km)</h3>
            ${vol.length ? `<ul class="lista-simple">${vol.map((v) => `<li><span>${esc(v.usuario?.nombre || 'Voluntario')}${v.tiene_vehiculo ? ` · ${esc(v.tipo_vehiculo)}` : ' · sin vehículo'}</span><span class="distancia">${km(v.distancia_m)}</span></li>`).join('')}</ul>`
              : '<p>No hay voluntarios disponibles a menos de 20 km. El administrador asignará el caso a la persona más cercana.</p>'}
          </div>
          <div>
            <h3>Centros de rescate con espacio</h3>
            ${cen.length ? `<ul class="lista-simple">${cen.map((c) => `<li><span>${esc(c.nombre)}<br><small>${esc(c.telefono || '')}</small></span><span class="distancia">${km(c.distancia_m)}</span></li>`).join('')}</ul>`
              : '<p>No hay centros con espacio a menos de 100 km.</p>'}
          </div>
        </div>
        <div class="portada-acciones">
          <a class="btn btn-primario" href="#seguimiento/${esc(r.codigo)}">Ver seguimiento</a>
          <button class="btn btn-secundario" type="button" onclick="App.navegar()">Hacer otro reporte</button>
        </div>
      </section>`;
    caja.scrollIntoView({ behavior: 'smooth' });
  },

  // Pone la foto de la especie (Wikipedia) en los reportes que no tienen foto propia
  fotosDeEspecie(raiz) {
    raiz.querySelectorAll('[data-esp-comun]').forEach(async (el) => {
      const url = await ImagenEspecie.buscar({ nombre_comun: el.dataset.espComun, nombre_cientifico: el.dataset.espCientifico });
      if (url && el.isConnected) {
        el.innerHTML = `<img src="${esc(url)}" alt="" loading="lazy">`;
        el.classList.add('foto-referencia');
        el.title = 'Foto de referencia de la especie';
      }
    });
  },

  // ================= SEGUIMIENTO =================
  async seguimiento(vista, codigo = '') {
    const ESTADOS = ['pendiente', 'asignado', 'en traslado', 'en centro', 'cerrado'];
    vista.innerHTML = `
      <div class="encabezado"><div>
        <h1>Seguir un reporte</h1>
        <p>Busque por código, animal o lugar, o elija un reporte de la lista.</p>
      </div></div>
      <div class="seguimiento">
        <aside class="panel seg-lista" aria-label="Lista de reportes">
          <form id="formSeg" class="seg-buscar" role="search">
            <span class="seg-lupa" aria-hidden="true">${icono('buscar', 18)}</span>
            <input type="search" name="q" placeholder="REP-0001, perezoso, Escazú…" aria-label="Buscar reporte" value="${esc(codigo)}">
          </form>
          <div class="chips seg-filtros" role="group" aria-label="Filtrar por estado">
            <button type="button" class="chip activo" data-estado="" aria-pressed="true">Todos</button>
            ${ESTADOS.map((e) => `<button type="button" class="chip" data-estado="${e}" aria-pressed="false">${esc(e)}</button>`).join('')}
          </div>
          ${!App.esAdmin ? '<label class="seg-mios"><input type="checkbox" id="soloMios"> Solo mis reportes</label>' : ''}
          <p class="campo-ayuda" id="segConteo"></p>
          <ul class="seg-items" id="segItems"><li class="cargando">Cargando reportes…</li></ul>
        </aside>
        <section class="seg-detalle" id="seg" aria-live="polite">
          <div class="panel seg-vacio">
            <span class="seg-vacio-icono" aria-hidden="true">${icono('reportes', 40)}</span>
            <h2>Elija un reporte</h2>
            <p>Aquí verá en qué va el caso: quién lo lleva, a qué centro va y cada atención que recibe el animal.</p>
          </div>
        </section>
      </div>`;

    const form = document.getElementById('formSeg');
    const lista = document.getElementById('segItems');
    let estado = '';
    let todos = [];
    let actual = '';

    const pintarLista = () => {
      const soloMios = document.getElementById('soloMios')?.checked;
      const items = todos.filter((r) => !soloMios || r.mio);
      document.getElementById('segConteo').textContent = `${items.length} reporte${items.length === 1 ? '' : 's'}`;
      lista.innerHTML = items.length ? items.map((r) => `
        <li><button type="button" class="seg-item ${r.codigo === actual ? 'activo' : ''}" data-codigo="${esc(r.codigo)}">
          <span class="seg-item-foto" ${!r.foto_url && r.especie ? `data-esp-comun="${esc(r.especie)}" data-esp-cientifico="${esc(r.especie_cientifico || '')}"` : ''}>${r.foto_url ? `<img src="${esc(r.foto_url)}" alt="">` : icono('pacientes', 22)}</span>
          <span class="seg-item-texto">
            <span class="seg-item-fila"><strong>${esc(r.codigo)}</strong>${r.mio ? '<span class="seg-mio">mío</span>' : ''}</span>
            <span>${esc(r.especie || 'Animal sin identificar')} · ${esc(r.causa === 'otro' && r.causa_detalle ? r.causa_detalle : r.causa)}</span>
            <small>${esc(r.direccion_referencia || 'Sin señas')} · ${fecha(r.fecha_reporte)}</small>
          </span>
          ${etiqueta(r.estado)}
        </button></li>`).join('')
        : '<li class="vacio">No hay reportes con esa búsqueda.</li>';
      Vistas.fotosDeEspecie(lista);
    };

    const cargarLista = async () => {
      try {
        todos = await API.reportesResumen({ q: form.q.value.trim(), estado });
        pintarLista();
      } catch (err) { lista.innerHTML = `<li class="vacio">${esc(err.message)}</li>`; }
    };

    const abrir = async (cod) => {
      actual = cod.toUpperCase();
      history.replaceState(null, '', `#seguimiento/${actual}`);
      lista.querySelectorAll('.seg-item').forEach((b) => b.classList.toggle('activo', b.dataset.codigo === actual));
      const caja = document.getElementById('seg');
      caja.innerHTML = '<div class="panel"><p class="cargando">Cargando reporte…</p></div>';
      try {
        const r = await API.seguimiento(actual);
        caja.innerHTML = Vistas.htmlSeguimiento(r, ESTADOS);
        Vistas.activarSeguimiento(caja, r);
        if (window.innerWidth < 900) caja.scrollIntoView({ behavior: 'smooth' });
      } catch (err) {
        caja.innerHTML = `<div class="panel seg-vacio"><h2>No encontramos ese reporte</h2><p>${esc(err.message)}. Revise el código o elíjalo de la lista.</p></div>`;
      }
    };

    // Buscar mientras escribe; Enter abre el código si existe
    let espera;
    form.q.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(cargarLista, 250); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = form.q.value.trim().toUpperCase();
      const exacto = todos.find((r) => r.codigo === q) || (todos.length === 1 ? todos[0] : null);
      if (exacto) abrir(exacto.codigo); else if (/^REP-\d+$/.test(q)) abrir(q);
    });
    vista.querySelectorAll('[data-estado]').forEach((b) => {
      b.addEventListener('click', () => {
        estado = b.dataset.estado;
        vista.querySelectorAll('[data-estado]').forEach((x) => { x.classList.toggle('activo', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        cargarLista();
      });
    });
    document.getElementById('soloMios')?.addEventListener('change', pintarLista);
    lista.addEventListener('click', (e) => {
      const b = e.target.closest('[data-codigo]');
      if (b) abrir(b.dataset.codigo);
    });

    if (codigo) form.q.value = '';
    await cargarLista();
    if (codigo) abrir(codigo);
  },

  htmlSeguimiento(r, ESTADOS) {
    const causa = r.causa === 'otro' && r.causa_detalle ? r.causa_detalle : r.causa;
    const esp = r.especie[0];
    const eventos = [{ fecha: r.fecha_reporte, icono: 'reportes', texto: 'Se recibió el reporte', detalle: causa }];
    r.traslados.forEach((t) => (t.historial || []).forEach((h) => eventos.push({
      fecha: h.fecha,
      icono: 'traslados',
      texto: `Traslado: ${h.estado}`,
      detalle: t.voluntario ? `Voluntario: ${t.voluntario}` : ''
    })));
    r.pacientes.forEach((p) => {
      eventos.push({ fecha: p.fecha_ingreso, icono: 'centros', texto: 'Ingresó al centro de rescate', detalle: `Expediente ${p.codigo_expediente}` });
      p.tratamientos.forEach((t) => eventos.push({ fecha: t.fecha, icono: 'tratamientos', texto: `Atención veterinaria (${t.tipo})`, detalle: t.diagnostico }));
      p.liberaciones.forEach((l) => eventos.push({ fecha: l.fecha, icono: 'liberaciones', texto: '¡Liberado!', detalle: l.lugar }));
    });
    if (r.fecha_cierre) eventos.push({ fecha: r.fecha_cierre, icono: 'buscar', texto: 'Caso cerrado', detalle: '' });
    eventos.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));

    const paso = ESTADOS.indexOf(r.estado);
    const dato = (ic, titulo, valor) => `<div class="seg-dato"><span class="seg-dato-icono">${icono(ic, 18)}</span>
      <div><dt>${titulo}</dt><dd>${valor}</dd></div></div>`;

    return `
      <article class="panel seg-cabecera">
        <div class="seg-foto" data-foto-reporte>${r.foto_url ? `<img src="${esc(r.foto_url)}" alt="Foto del reporte ${esc(r.codigo)}">` : icono('pacientes', 44)}</div>
        <div class="seg-titulo">
          <p class="seg-codigo">${esc(r.codigo)}</p>
          <h2>${esc(esp?.nombre_comun || 'Animal sin identificar')}</h2>
          ${esp?.nombre_cientifico ? `<p class="cientifico">${esc(esp.nombre_cientifico)}</p>` : ''}
          <div class="seg-etiquetas">${etiqueta(r.estado)} ${etiqueta(r.prioridad)} ${esp?.peligrosa ? '<span class="etiqueta e-alta">Peligroso</span>' : ''}</div>
          <p class="campo-ayuda">Reportado el ${fecha(r.fecha_reporte, true)}${r.reportante?.[0] ? ` por ${esc(r.reportante[0].nombre)}` : ''}</p>
        </div>
      </article>

      <section class="panel seg-progreso">
        <ol class="progreso">${ESTADOS.map((e, i) => `<li class="${i < paso || r.estado === 'cerrado' ? 'hecho' : i === paso ? 'actual' : ''}">${esc(e)}</li>`).join('')}</ol>
      </section>

      <div class="rejilla-2">
        <section class="panel">
          <h3>Detalles del caso</h3>
          <dl class="seg-datos">
            ${dato('alerta', 'Qué le pasó', esc(causa))}
            ${dato('pacientes', 'Cómo está', esc(r.descripcion))}
            ${r.que_paso ? dato('reportes', 'Qué pasó', esc(r.que_paso)) : ''}
            ${dato('pin', 'Lugar', esc(r.direccion_referencia || 'Ver en el mapa'))}
            ${dato('areas', 'Área de conservación', esc(r.area[0] ? `${r.area[0].nombre} (${r.area[0].siglas})` : '—'))}
            ${dato('centros', 'Centro de rescate', esc(r.centro[0]?.nombre || 'Sin asignar todavía'))}
          </dl>
        </section>
        <section class="panel">
          <h3>Dónde está</h3>
          <div class="seg-mapa" id="segMapa"></div>
          ${r.evidencias.length ? `<h3 style="margin-top:1rem">Fotos y videos</h3>
            <div class="seg-evidencias">${r.evidencias.map((ev) => `<a href="${esc(ev.url)}" target="_blank" rel="noopener">
              ${ev.tipo === 'foto' && /\.(jpe?g|png|webp)$|\/uploads\//i.test(ev.url) ? `<img src="${esc(ev.url)}" alt="Evidencia">` : `<span>${icono('evidencias', 22)}<small>${esc(ev.tipo)}</small></span>`}</a>`).join('')}</div>` : ''}
        </section>
      </div>

      <section class="panel">
        <h3>Historial del caso</h3>
        <ol class="seg-tiempo">${eventos.map((ev) => `
          <li><span class="seg-tiempo-icono">${icono(ev.icono, 18)}</span>
            <div><strong>${esc(ev.texto)}</strong>${ev.detalle ? `<p>${esc(ev.detalle)}</p>` : ''}<time>${fecha(ev.fecha, true)}</time></div></li>`).join('')}</ol>
      </section>`;
  },

  activarSeguimiento(caja, r) {
    const div = caja.querySelector('#segMapa');
    if (div && r.ubicacion?.coordinates) {
      const [lng, lat] = r.ubicacion.coordinates;
      const m = crearMapa(div, 13, [lat, lng]);
      App.mapas.push(m);
      if (m) {
        marcador(lat, lng, '#B5462F', esc(r.codigo)).addTo(m);
        const c = r.centro[0]?.ubicacion?.coordinates;
        if (c) {
          marcador(c[1], c[0], '#2F6B3F', esc(r.centro[0].nombre)).addTo(m);
          L.polyline([[lat, lng], [c[1], c[0]]], { color: '#2F6B3F', dashArray: '6 6', weight: 2 }).addTo(m);
          m.fitBounds([[lat, lng], [c[1], c[0]]], { padding: [25, 25], maxZoom: 13 });
        }
        setTimeout(() => m.invalidateSize(), 200);
      }
    }
    // Si no hay foto del reporte, se muestra la de la especie
    const esp = r.especie[0];
    if (!r.foto_url && esp) {
      ImagenEspecie.buscar(esp).then((url) => {
        const foto = caja.querySelector('[data-foto-reporte]');
        if (url && foto) foto.innerHTML = `<img src="${esc(url)}" alt="${esc(esp.nombre_comun)}"><small>Imagen de referencia: Wikipedia</small>`;
      });
    }
  },

  // ================= MAPA =================
  async mapa(vista) {
    vista.innerHTML = `
      <div class="encabezado">
        <div><h1>Mapa</h1><p>Reportes, centros de rescate, voluntarios y zonas donde se repiten los accidentes.</p></div>
        ${App.esAdmin ? '<button class="btn btn-secundario" id="btnRecalcular">Recalcular puntos críticos</button>' : ''}
      </div>
      <div class="leyenda">
        <span><i class="punto-leyenda" style="background:#B5462F"></i>Reporte abierto</span>
        <span><i class="punto-leyenda" style="background:#8C9A86"></i>Reporte cerrado</span>
        <span><i class="punto-leyenda" style="background:#2F6B3F"></i>Centro de rescate</span>
        <span><i class="punto-leyenda" style="background:#A47148"></i>Voluntario</span>
        <span><i class="punto-leyenda" style="background:#C08A2E"></i>Punto crítico</span>
      </div>
      <div class="mapa-grande" id="mapaGrande"></div>`;

    const mapa = crearMapa(document.getElementById('mapaGrande'));
    App.mapas.push(mapa);
    if (!mapa) return;

    // Cada tipo de punto en su propia capa, para poder ocultarlas
    const grupos = {
      reportes: L.layerGroup().addTo(mapa),
      centros: L.layerGroup().addTo(mapa),
      voluntarios: L.layerGroup().addTo(mapa),
      puntos: L.layerGroup().addTo(mapa),
      areas: L.layerGroup().addTo(mapa)
    };
    L.control.layers(null, {
      'Reportes': grupos.reportes,
      'Centros de rescate': grupos.centros,
      'Voluntarios': grupos.voluntarios,
      'Puntos críticos': grupos.puntos,
      'Áreas de conservación': grupos.areas
    }, { collapsed: false }).addTo(mapa);
    const dibujar = async () => {
      Object.values(grupos).forEach((g) => g.clearLayers());
      const d = await API.mapa();
      d.areas.forEach((a) => {
        L.geoJSON(a.limite, { style: { color: '#2F6B3F', weight: 1, fillOpacity: 0.04, dashArray: '4' } })
          .bindTooltip(`${a.siglas}`, { sticky: true }).addTo(grupos.areas);
      });
      d.puntos.forEach((p) => {
        const [lng, lat] = p.ubicacion.coordinates;
        L.circle([lat, lng], { radius: 900, color: '#C08A2E', fillOpacity: 0.25 })
          .bindPopup(`<strong>Punto crítico</strong><br>${esc(p.nombre)}<br>${esc(p.causa)}: ${p.cantidad_reportes} reportes`).addTo(grupos.puntos);
      });
      d.centros.forEach((c) => {
        const [lng, lat] = c.ubicacion.coordinates;
        marcador(lat, lng, '#2F6B3F', `<strong>${esc(c.nombre)}</strong><br>Ocupación: ${c.ocupacion || 0} / ${c.capacidad || 0}`).addTo(grupos.centros);
      });
      d.voluntarios.forEach((v) => {
        const [lng, lat] = v.ubicacion.coordinates;
        marcador(lat, lng, v.disponible ? '#A47148' : '#B8B0A4', `<strong>${esc(v.nombre || 'Voluntario')}</strong><br>${v.disponible ? 'Disponible' : 'No disponible'}`).addTo(grupos.voluntarios);
      });
      d.reportes.forEach((r) => {
        const [lng, lat] = r.ubicacion.coordinates;
        marcador(lat, lng, r.estado === 'cerrado' ? '#8C9A86' : '#B5462F',
          `<strong><a href="#seguimiento/${esc(r.codigo)}">${esc(r.codigo)}</a></strong><br>${esc(r.causa)} · ${esc(r.estado)}`).addTo(grupos.reportes);
      });
    };
    await dibujar();
    setTimeout(() => mapa.invalidateSize(), 200);

    document.getElementById('btnRecalcular')?.addEventListener('click', async () => {
      try {
        const r = await API.recalcularPuntos();
        aviso(`Se encontraron ${r.grupos} puntos críticos (${r.creados} nuevos)`);
        await dibujar();
      } catch (err) { aviso(err.message, 'error'); }
    });
  },

  // ================= VOLUNTARIOS CERCANOS =================
  async cercanos(vista) {
    vista.innerHTML = `
      <div class="encabezado"><div>
        <h1>Voluntarios cercanos</h1>
        <p>Haga clic en el mapa donde está el animal. Le mostramos los voluntarios disponibles más cercanos, del más cercano al más lejano.</p>
      </div></div>
      <form class="herramientas" id="formCerca">
        <div class="filtro"><label for="c_km">Distancia máxima</label>
          <select id="c_km" name="km"><option value="5">5 km</option><option value="10">10 km</option><option value="20" selected>20 km</option><option value="50">50 km</option></select></div>
        <div class="filtro"><label for="c_lim">Cantidad</label>
          <select id="c_lim" name="limite"><option>3</option><option selected>5</option><option>10</option></select></div>
      </form>
      <div class="leyenda">
        <span><i class="punto-leyenda" style="background:#A47148"></i>Voluntario disponible</span>
        <span><i class="punto-leyenda" style="background:#B8B0A4"></i>No disponible</span>
        <span><i class="punto-leyenda" style="background:#2F6B3F"></i>Más cercanos al punto</span>
      </div>
      <div class="reportar">
        <div class="mapa-reporte panel" id="mapaCerca" style="padding:0"></div>
        <section class="panel" id="listaCerca">
          <h2>Buscar voluntarios</h2>
          <p>Haga clic en el mapa para marcar el lugar del animal.</p>
          <p class="campo-ayuda" id="totalVol"></p>
        </section>
      </div>
      <section class="panel" style="margin-top:1.25rem">
        <div class="panel-cabeza"><h2>Voluntarios registrados</h2>
          ${App.esAdmin ? '<a href="#datos/voluntarios">Administrar voluntarios</a>' : ''}</div>
        <ul class="lista-voluntarios" id="listaVoluntarios"><li class="cargando">Cargando…</li></ul>
      </section>`;

    const mapa = crearMapa(document.getElementById('mapaCerca'), 8);
    App.mapas.push(mapa);
    if (!mapa) return;
    setTimeout(() => mapa.invalidateSize(), 200);

    // Todos los voluntarios como puntos de referencia
    const todos = L.layerGroup().addTo(mapa);
    const busqueda = L.layerGroup().addTo(mapa);
    try {
      const d = await API.mapa();
      d.voluntarios.forEach((v) => {
        const [lng, lat] = v.ubicacion.coordinates;
        marcador(lat, lng, v.disponible ? '#A47148' : '#B8B0A4',
          `<strong>${esc(v.nombre || 'Voluntario')}</strong><br>${v.disponible ? 'Disponible' : 'No disponible'}`).addTo(todos);
      });
      const disp = d.voluntarios.filter((v) => v.disponible).length;
      const ordenados = [...d.voluntarios].sort((a, b) => (b.disponible - a.disponible) || String(a.nombre).localeCompare(String(b.nombre)));
      document.getElementById('listaVoluntarios').innerHTML = ordenados.length
        ? ordenados.map((v) => `<li data-ir="${v.ubicacion.coordinates[1]},${v.ubicacion.coordinates[0]}" tabindex="0">
            <span class="avatar avatar-chico">${esc(App.iniciales(v.nombre))}</span>
            <span class="lista-texto"><strong>${esc(v.nombre || 'Voluntario')}</strong><br><small>${v.tiene_vehiculo ? 'Con vehículo' : 'Sin vehículo'}</small></span>
            ${v.disponible ? '<span class="etiqueta e-baja">disponible</span>' : '<span class="etiqueta e-no">no disponible</span>'}
          </li>`).join('')
        : '<li class="vacio">Todavía no hay voluntarios registrados.</li>';
      document.querySelectorAll('#listaVoluntarios [data-ir]').forEach((li) => {
        const ir = () => { const [la, ln] = li.dataset.ir.split(',').map(Number); mapa.setView([la, ln], 13); window.scrollTo({ top: 0, behavior: 'smooth' }); };
        li.addEventListener('click', ir);
        li.addEventListener('keydown', (e) => { if (e.key === 'Enter') ir(); });
      });
      document.getElementById('totalVol').textContent = `Hay ${d.voluntarios.length} voluntarios registrados, ${disp} disponibles ahora.`;
    } catch (err) { aviso(err.message, 'error'); }

    let ultimo = null;
    let pidiendo = 0;
    const buscar = async (lat, lng) => {
      ultimo = { lat, lng };
      const idPedido = ++pidiendo;
      const f = document.getElementById('formCerca');
      const kmMax = Number(f.km.value);
      const lista = await API.voluntariosCercanos(lat, lng, kmMax, f.limite.value);
      if (idPedido !== pidiendo) return; // hubo un clic más reciente

      busqueda.clearLayers();
      const circulo = L.circle([lat, lng], { radius: kmMax * 1000, color: '#2F6B3F', weight: 1.5, fillOpacity: 0.06 }).addTo(busqueda);
      L.marker([lat, lng]).bindPopup('Lugar del animal').addTo(busqueda);
      lista.forEach((v, i) => {
        const [vlng, vlat] = v.ubicacion.coordinates;
        L.polyline([[lat, lng], [vlat, vlng]], { color: '#2F6B3F', weight: 2, dashArray: '5 6', opacity: 0.8 }).addTo(busqueda);
        const icono = L.divIcon({ className: '', html: `<div class="marcador-num">${i + 1}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] });
        L.marker([vlat, vlng], { icon: icono, zIndexOffset: 1000 })
          .bindPopup(`<strong>${esc(v.usuario?.nombre || 'Voluntario')}</strong><br>a ${km(v.distancia_m)}`).addTo(busqueda);
      });
      mapa.fitBounds(circulo.getBounds(), { padding: [20, 20] });

      document.getElementById('listaCerca').innerHTML = `
        <h2>${lista.length} voluntario${lista.length === 1 ? '' : 's'} a menos de ${kmMax} km</h2>
        ${lista.length ? `<ol class="lista-simple lista-numerada">${lista.map((v, i) => `
          <li><span class="num-circulo">${i + 1}</span><span class="lista-texto"><strong>${esc(v.usuario?.nombre || 'Voluntario')}</strong><br>
          <small>${v.usuario?.telefono ? `${esc(v.usuario.telefono)} · ` : ''}${v.tiene_vehiculo ? esc(v.tipo_vehiculo) : 'sin vehículo'}${v.hora_inicio ? ` · ${esc(v.hora_inicio)}–${esc(v.hora_fin || '')}` : ''}</small></span>
          <span class="distancia">${km(v.distancia_m)}</span></li>`).join('')}</ol>`
          : '<p>No hay voluntarios disponibles en esa distancia. Pruebe con una distancia mayor.</p>'}
        <button class="btn btn-secundario btn-chico" id="btnLimpiar" type="button">Hacer otra búsqueda</button>`;
      document.getElementById('btnLimpiar').onclick = () => {
        busqueda.clearLayers();
        ultimo = null;
        mapa.setView(CR_CENTRO, 8);
        document.getElementById('listaCerca').innerHTML = '<h2>Buscar voluntarios</h2><p>Haga clic en el mapa para marcar el lugar del animal.</p>';
      };
    };

    mapa.on('click', (e) => buscar(e.latlng.lat, e.latlng.lng).catch((err) => aviso(err.message, 'error')));
    document.getElementById('formCerca').addEventListener('change', () => {
      if (ultimo) buscar(ultimo.lat, ultimo.lng).catch((err) => aviso(err.message, 'error'));
    });
  },

  // ================= NOTIFICACIONES (administrador) =================
  async notificacionesAdmin(vista) {
    const TIPOS = {
      'nuevo reporte': { icono: 'alerta', clase: 'rojo' },
      'cambio de estado': { icono: 'reloj', clase: 'verde' },
      traslado: { icono: 'traslados', clase: 'cafe' },
      general: { icono: 'notificaciones', clase: 'musgo' }
    };
    const st = { tipo: '', leida: '', q: '' };

    vista.innerHTML = `
      <div class="encabezado">
        <div><h1>Notificaciones</h1><p id="notiResumen">Avisos que la plataforma envía a cada usuario.</p></div>
        <button class="btn btn-primario" id="btnEnviarAviso">${icono('notificaciones', 18)} Enviar aviso</button>
      </div>
      <div class="panel noti-barra">
        <div class="seg-buscar noti-buscar">
          <span class="seg-lupa" aria-hidden="true">${icono('buscar', 18)}</span>
          <input type="search" id="notiBuscar" placeholder="Buscar por persona, mensaje o código…" aria-label="Buscar notificaciones">
        </div>
        <div class="chips" role="group" aria-label="Filtrar por estado">
          <button type="button" class="chip activo" data-leida="" aria-pressed="true">Todas</button>
          <button type="button" class="chip" data-leida="false" aria-pressed="false">Sin leer</button>
          <button type="button" class="chip" data-leida="true" aria-pressed="false">Leídas</button>
        </div>
        <div class="chips" role="group" aria-label="Filtrar por tipo">
          <button type="button" class="chip activo" data-tipo-noti="" aria-pressed="true">Todos los tipos</button>
          ${Object.keys(TIPOS).map((t) => `<button type="button" class="chip" data-tipo-noti="${t}" aria-pressed="false">${esc(t.charAt(0).toUpperCase() + t.slice(1))}</button>`).join('')}
        </div>
      </div>
      <div id="notiLista"><p class="cargando">Cargando…</p></div>`;

    let todas = [];
    const diaDe = (f) => {
      const d = new Date(f);
      const hoy = new Date();
      const ayer = new Date(); ayer.setDate(hoy.getDate() - 1);
      if (d.toDateString() === hoy.toDateString()) return 'Hoy';
      if (d.toDateString() === ayer.toDateString()) return 'Ayer';
      return d.toLocaleDateString('es-CR', { weekday: 'long', day: 'numeric', month: 'long' });
    };
    const hora = (f) => new Date(f).toLocaleTimeString('es-CR', { hour: '2-digit', minute: '2-digit' });

    const pintar = () => {
      const q = st.q.toLowerCase();
      const lista = todas.filter((n) => {
        if (st.tipo && n.tipo !== st.tipo) return false;
        if (st.leida && String(!!n.leida) !== st.leida) return false;
        if (!q) return true;
        const quien = nombreRef('usuarios', n.usuario_id).toLowerCase();
        const cod = nombreRef('reportes', n.reporte_id).toLowerCase();
        return n.mensaje.toLowerCase().includes(q) || quien.includes(q) || cod.includes(q);
      });
      const sinLeer = todas.filter((n) => !n.leida).length;
      document.getElementById('notiResumen').textContent = `${todas.length} avisos en total · ${sinLeer} sin leer`;

      const caja = document.getElementById('notiLista');
      if (!lista.length) {
        caja.innerHTML = `<div class="panel seg-vacio"><span class="seg-vacio-icono">${icono('notificaciones', 36)}</span>
          <h2>No hay avisos</h2><p>No hay notificaciones con estos filtros.</p></div>`;
        return;
      }
      // Agrupar por día
      const grupos = [];
      lista.forEach((n) => {
        const dia = diaDe(n.fecha);
        let g = grupos.find((x) => x.dia === dia);
        if (!g) { g = { dia, items: [] }; grupos.push(g); }
        g.items.push(n);
      });
      const leidas = todas.filter((n) => n.leida).length;
      caja.innerHTML = `
        ${leidas ? `<div class="noti-acciones-generales"><button type="button" class="enlace-verde" id="borrarLeidas">${icono('basura', 16)} ${leidas === 1 ? 'Eliminar el aviso leído' : `Eliminar los ${leidas} avisos leídos`}</button></div>` : ''}
        ${grupos.map((g) => `
        <section class="noti-grupo">
          <h2 class="noti-dia">${esc(g.dia.charAt(0).toUpperCase() + g.dia.slice(1))}</h2>
          <ul class="panel noti-items">${g.items.map((n) => {
            const t = TIPOS[n.tipo] || TIPOS.general;
            const usuario = Cache.datos.usuarios?.get(n.usuario_id);
            let codigo = n.reporte_id ? nombreRef('reportes', n.reporte_id) : '';
            if (!codigo || codigo === '—') codigo = (n.mensaje.match(/REP-\d+/) || [''])[0];
            return `<li class="noti ${n.leida ? '' : 'sin-leer'}" data-id="${n._id}">
              <span class="noti-icono ${t.clase}" aria-hidden="true">${icono(t.icono, 20)}</span>
              <div class="noti-cuerpo">
                <div class="noti-fila">
                  <span class="noti-para"><span class="avatar avatar-mini">${esc(App.iniciales(usuario?.nombre || '?'))}</span>
                    <strong>${esc(usuario?.nombre || 'Usuario eliminado')}</strong>
                    ${usuario ? `<small>${esc(usuario.rol)}</small>` : ''}</span>
                  <time>${hora(n.fecha)}</time>
                </div>
                <p>${esc(n.mensaje)}</p>
                <div class="noti-pie">
                  ${etiqueta(n.tipo || 'general')}
                  ${codigo && codigo !== '—' ? `<a href="#seguimiento/${esc(codigo)}" class="noti-codigo">${esc(codigo)}</a>` : ''}
                  ${n.leida ? '<span class="noti-estado">Leída</span>' : '<span class="noti-estado nueva">Sin leer</span>'}
                  <span class="noti-botones">
                    <button type="button" class="enlace-verde" data-alternar>${n.leida ? 'Marcar como no leída' : 'Marcar como leída'}</button>
                    <button type="button" class="aviso-borrar" data-borrar>${icono('basura', 16)}<span>Eliminar</span></button>
                  </span>
                </div>
              </div>
            </li>`;
          }).join('')}</ul>
        </section>`).join('')}`;

      document.getElementById('borrarLeidas')?.addEventListener('click', async () => {
        const ids = todas.filter((n) => n.leida).map((n) => n._id);
        if (!confirm(`¿Eliminar ${ids.length} avisos leídos? Esta acción no se puede deshacer.`)) return;
        for (const id of ids) { try { await API.eliminar('notificaciones', id); } catch { /* sigue */ } }
        aviso(`${ids.length} avisos eliminados`);
        cargar();
      });
    };

    const cargar = async () => {
      const [lista] = await Promise.all([
        API.listar('notificaciones', { limite: 1000, orden: '-fecha' }),
        Cache.cargar('usuarios', true),
        Cache.cargar('reportes', true)
      ]);
      todas = lista;
      pintar();
      App.actualizarCampana();
    };

    // Acciones de cada aviso
    document.getElementById('notiLista').addEventListener('click', async (e) => {
      const li = e.target.closest('[data-id]');
      if (!li) return;
      const n = todas.find((x) => x._id === li.dataset.id);
      try {
        if (e.target.closest('[data-alternar]')) {
          await API.actualizar('notificaciones', n._id, { leida: !n.leida });
          n.leida = !n.leida;
          pintar();
          App.actualizarCampana();
        } else if (e.target.closest('[data-borrar]')) {
          await API.eliminar('notificaciones', n._id);
          todas = todas.filter((x) => x._id !== n._id);
          aviso('Aviso eliminado');
          pintar();
          App.actualizarCampana();
        }
      } catch (err) { aviso(err.message, 'error'); }
    });

    let espera;
    document.getElementById('notiBuscar').addEventListener('input', (e) => {
      clearTimeout(espera);
      espera = setTimeout(() => { st.q = e.target.value.trim(); pintar(); }, 200);
    });
    const grupoChips = (attr, clave) => vista.querySelectorAll(`[${attr}]`).forEach((b) => {
      b.addEventListener('click', () => {
        st[clave] = b.getAttribute(attr);
        vista.querySelectorAll(`[${attr}]`).forEach((x) => { x.classList.toggle('activo', x === b); x.setAttribute('aria-pressed', String(x === b)); });
        pintar();
      });
    });
    grupoChips('data-leida', 'leida');
    grupoChips('data-tipo-noti', 'tipo');
    document.getElementById('btnEnviarAviso').onclick = () => Formularios.abrir('notificaciones', null, () => cargar(), { tipo: 'general' });

    await cargar();
  },

  // ================= GESTIÓN DE UNA COLECCIÓN =================
  async coleccion(vista, nombre) {
    if (nombre === 'notificaciones') return Vistas.notificacionesAdmin(vista);
    const def = App.meta[nombre];
    if (!def) { vista.innerHTML = '<p>Esa sección no existe.</p>'; return; }

    // Columnas de la tabla: los primeros campos visibles
    const columnas = Object.entries(def.campos)
      .filter(([n, c]) => !c.oculto && n !== 'causa_detalle' && !['textarea', 'historial', 'poligono', 'password'].includes(c.tipo) && (c.tipo !== 'foto' || nombre === 'evidencias'))
      .slice(0, 6);
    if (['reportes', 'tratamientos', 'notificaciones'].includes(nombre)) {
      const extra = { reportes: 'descripcion', tratamientos: 'diagnostico', notificaciones: 'mensaje' }[nombre];
      columnas.splice(1, 0, [extra, def.campos[extra]]);
      columnas.length = Math.min(columnas.length, 6);
    }
    const filtros = Object.entries(def.campos).filter(([, c]) => c.tipo === 'select').slice(0, 2);

    vista.innerHTML = `
      <div class="encabezado">
        <div><h1>${esc(def.titulo)}</h1><p id="conteo"></p></div>
        <button class="btn btn-primario" id="btnNuevo">Agregar</button>
      </div>
      <form class="herramientas" id="formBuscar">
        <input type="search" name="q" placeholder="Buscar…" aria-label="Buscar en ${esc(def.titulo)}">
        ${filtros.map(([n, c]) => `<select name="${n}" aria-label="Filtrar por ${esc(c.label)}">
          <option value="">${esc(c.label)}: todos</option>${c.opciones.map((o) => `<option value="${esc(o)}">${esc(c.etiquetas?.[o] || o)}</option>`).join('')}</select>`).join('')}
      </form>
      <div class="tabla-envoltura" id="tabla"><p class="cargando" style="padding:1rem">Cargando…</p></div>`;

    let primeraCarga = true;
    const cargar = async () => {
      const f = document.getElementById('formBuscar');
      const params = Object.fromEntries(new FormData(f));
      const [docs] = await Promise.all([
        API.listar(nombre, params),
        Cache.cargarReferencias(nombre, primeraCarga),
        nombre === 'usuarios' ? Cache.cargar('voluntarios', true) : null
      ]);
      primeraCarga = false;
      const sonVoluntarios = nombre === 'usuarios'
        ? new Set([...Cache.datos.voluntarios.values()].map((v) => v.usuario_id))
        : new Set();
      document.getElementById('conteo').textContent = `${docs.length} registro${docs.length === 1 ? '' : 's'}`;
      const tabla = document.getElementById('tabla');
      if (!docs.length) {
        tabla.innerHTML = `<div class="vacio"><p>No hay registros${params.q ? ' que coincidan con la búsqueda' : ''}.</p>
          <button class="btn btn-primario" type="button" id="btnVacio">Agregar el primero</button></div>`;
        document.getElementById('btnVacio').onclick = () => Formularios.abrir(nombre, null, cargar);
        return;
      }
      tabla.innerHTML = `<table>
        <thead><tr>${columnas.map(([, c]) => `<th>${esc(c.label.replace(/\s*\(.*\)$/, ''))}</th>`).join('')}<th><span class="saltar">Acciones</span></th></tr></thead>
        <tbody>${docs.map((d) => `<tr>
          ${columnas.map(([n, c]) => `<td>${nombre === 'usuarios' && n === 'rol' && d._id !== App.usuario._id
            ? `<select class="rol-rapido" data-rol="${d._id}" aria-label="Rol de ${esc(d.nombre)}">${c.opciones.filter((o) => o !== 'administrador').map((o) => `<option ${o === d.rol ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
            : mostrarValor(c, d[n])}</td>`).join('')}
          <td class="acciones">
            ${nombre === 'usuarios' && !sonVoluntarios.has(d._id) && d.rol !== 'administrador'
              ? `<button class="btn btn-cafe btn-chico" data-voluntario="${d._id}">Hacer voluntario</button>` : ''}
            <button class="btn btn-secundario btn-chico" data-editar="${d._id}">Editar</button>
            <button class="btn btn-peligro btn-chico" data-borrar="${d._id}">Eliminar</button>
          </td></tr>`).join('')}</tbody></table>`;

      // Cambiar el rol directo desde la tabla
      tabla.querySelectorAll('[data-rol]').forEach((sel) => {
        sel.onchange = async () => {
          try {
            await API.actualizar('usuarios', sel.dataset.rol, { rol: sel.value });
            Cache.borrar('usuarios');
            aviso(`Rol cambiado a ${sel.value}`);
            if (sel.value === 'voluntario' && !sonVoluntarios.has(sel.dataset.rol)) {
              aviso('Complete el perfil de voluntario (ubicación y horario).');
              Formularios.abrir('voluntarios', null, cargar, { usuario_id: sel.dataset.rol, disponible: true });
            }
          } catch (err) { aviso(err.message, 'error'); cargar(); }
        };
      });
      // Registrar a la persona como voluntaria
      tabla.querySelectorAll('[data-voluntario]').forEach((b) => {
        b.onclick = () => Formularios.abrir('voluntarios', null, () => { Cache.borrar('usuarios'); cargar(); },
          { usuario_id: b.dataset.voluntario, disponible: true });
      });
      tabla.querySelectorAll('[data-editar]').forEach((b) => {
        b.onclick = () => Formularios.abrir(nombre, docs.find((d) => d._id === b.dataset.editar), cargar);
      });
      tabla.querySelectorAll('[data-borrar]').forEach((b) => {
        b.onclick = async () => {
          const doc = docs.find((d) => d._id === b.dataset.borrar);
          if (!confirm(`¿Eliminar "${nombreDoc(nombre, doc)}"? Esta acción no se puede deshacer.`)) return;
          try {
            await API.eliminar(nombre, doc._id);
            Cache.borrar(nombre);
            aviso('Registro eliminado');
            cargar();
          } catch (err) { aviso(err.message, 'error'); }
        };
      });
    };

    document.getElementById('btnNuevo').onclick = () => Formularios.abrir(nombre, null, cargar);
    let espera;
    const f = document.getElementById('formBuscar');
    f.addEventListener('input', () => { clearTimeout(espera); espera = setTimeout(cargar, 300); });
    f.addEventListener('submit', (e) => { e.preventDefault(); cargar(); });
    await cargar();
  }
};
