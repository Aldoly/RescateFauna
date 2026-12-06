// Notificaciones (avisos): lista con "Marcar como leída" y "Eliminar",
// usada en el panel de la campanita y en el inicio.
const Avisos = {
  html(lista) {
    if (!lista.length) return '<p class="vacio avisos-vacio">No tiene avisos.</p>';
    return `<ul class="avisos-lista">${lista.map((n) => `
      <li class="${n.leida ? '' : 'sin-leer'}" data-aviso="${n._id}">
        <div class="aviso-texto">
          <p>${esc(n.mensaje)}</p>
          <time>${fecha(n.fecha, true)}</time>
        </div>
        <div class="aviso-acciones">
          ${n.reporte_id ? `<button type="button" class="enlace-verde" data-ver-reporte="${n.reporte_id}">Ver reporte</button>` : ''}
          ${n.leida ? '' : '<button type="button" class="enlace-verde" data-leer>Marcar como leída</button>'}
          <button type="button" class="aviso-borrar" data-borrar-aviso aria-label="Eliminar aviso">${icono('basura', 16)}<span>Eliminar</span></button>
        </div>
      </li>`).join('')}</ul>`;
  },

  // Conecta los botones. alCambiar se llama después de cada cambio.
  activar(contenedor, alCambiar = () => {}) {
    contenedor.addEventListener('click', async (e) => {
      const li = e.target.closest('[data-aviso]');
      if (!li) return;
      const id = li.dataset.aviso;
      try {
        if (e.target.closest('[data-leer]')) {
          await API.marcarLeida(id);
          li.classList.remove('sin-leer');
          e.target.closest('[data-leer]').remove();
          App.actualizarCampana();
          alCambiar();
        } else if (e.target.closest('[data-borrar-aviso]')) {
          await API.eliminarNotificacion(id);
          li.remove();
          if (!contenedor.querySelector('[data-aviso]')) {
            const ul = contenedor.querySelector('.avisos-lista');
            if (ul) ul.outerHTML = '<p class="vacio avisos-vacio">No tiene avisos.</p>';
          }
          aviso('Aviso eliminado');
          App.actualizarCampana();
          alCambiar();
        } else if (e.target.closest('[data-ver-reporte]')) {
          // Busca el código del reporte para abrir su seguimiento
          const texto = li.querySelector('p').textContent;
          const codigo = (texto.match(/REP-\d+/) || [])[0];
          if (li.classList.contains('sin-leer')) API.marcarLeida(id).then(() => App.actualizarCampana()).catch(() => {});
          Avisos.cerrarPanel();
          location.hash = codigo ? `#seguimiento/${codigo}` : '#seguimiento';
        }
      } catch (err) { aviso(err.message, 'error'); }
    });
  },

  // ---------- Panel desplegable de la campanita ----------
  async abrirPanel() {
    const panel = document.getElementById('panelAvisos');
    const boton = document.getElementById('campana');
    if (!panel.hidden) return this.cerrarPanel();
    panel.hidden = false;
    boton.setAttribute('aria-expanded', 'true');
    panel.innerHTML = '<p class="cargando" style="padding:1rem">Cargando…</p>';
    try {
      const lista = await API.misNotificaciones();
      const sinLeer = lista.filter((n) => !n.leida).length;
      panel.innerHTML = `
        <div class="panel-avisos-cabeza">
          <strong>Avisos</strong>
          ${sinLeer ? '<button type="button" class="enlace-verde" id="leerTodas">Marcar todas como leídas</button>' : ''}
        </div>
        <div class="panel-avisos-cuerpo">${this.html(lista)}</div>`;
      document.getElementById('leerTodas')?.addEventListener('click', async () => {
        await API.marcarLeidas();
        App.actualizarCampana();
        panel.hidden = true;
        this.abrirPanel();
      });
    } catch (err) {
      panel.innerHTML = `<p class="vacio">${esc(err.message)}</p>`;
    }
  },

  cerrarPanel() {
    const panel = document.getElementById('panelAvisos');
    if (!panel) return;
    panel.hidden = true;
    document.getElementById('campana')?.setAttribute('aria-expanded', 'false');
  },

  iniciarPanel() {
    const panel = document.getElementById('panelAvisos');
    const boton = document.getElementById('campana');
    boton.addEventListener('click', (e) => { e.stopPropagation(); this.abrirPanel(); });
    this.activar(panel);
    document.addEventListener('click', (e) => {
      if (!panel.hidden && !panel.contains(e.target) && !boton.contains(e.target)) this.cerrarPanel();
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.cerrarPanel(); });
  }
};
