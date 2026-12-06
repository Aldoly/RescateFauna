// Funciones para hablar con la API del servidor
const API = {
  // Token de la sesión guardado en el navegador
  get token() {
    try { return localStorage.getItem('rf_token') || ''; } catch { return ''; }
  },
  set token(valor) {
    try {
      if (valor) localStorage.setItem('rf_token', valor); else localStorage.removeItem('rf_token');
    } catch { /* el navegador no permite guardar */ }
  },

  async pedir(metodo, ruta, datos) {
    const opciones = { method: metodo, headers: {} };
    if (this.token) opciones.headers.Authorization = `Bearer ${this.token}`;
    if (datos !== undefined) {
      opciones.headers['Content-Type'] = 'application/json';
      opciones.body = JSON.stringify(datos);
    }
    let respuesta;
    try {
      respuesta = await fetch(`/api${ruta}`, opciones);
    } catch {
      throw new Error('No hay conexión con el servidor. Revise que esté corriendo con "npm run dev".');
    }
    const cuerpo = await respuesta.json().catch(() => ({}));
    // Sesión vencida: vuelve a la pantalla de inicio de sesión
    if (respuesta.status === 401 && !ruta.startsWith('/auth/')) {
      this.token = '';
      if (window.App) App.mostrarAcceso();
    }
    if (!respuesta.ok) throw new Error(cuerpo.error || `Error ${respuesta.status}`);
    return cuerpo;
  },

  listar(coleccion, parametros = {}) {
    const limpios = Object.fromEntries(Object.entries(parametros).filter(([, v]) => v !== '' && v != null));
    const qs = new URLSearchParams(limpios).toString();
    return this.pedir('GET', `/${coleccion}${qs ? `?${qs}` : ''}`);
  },
  obtener(coleccion, id) { return this.pedir('GET', `/${coleccion}/${id}`); },
  crear(coleccion, datos) { return this.pedir('POST', `/${coleccion}`, datos); },
  actualizar(coleccion, id, datos) { return this.pedir('PUT', `/${coleccion}/${id}`, datos); },
  eliminar(coleccion, id) { return this.pedir('DELETE', `/${coleccion}/${id}`); },

  login(correo, contrasena) { return this.pedir('POST', '/auth/login', { correo, contrasena }); },
  registro(datos) { return this.pedir('POST', '/auth/registro', datos); },
  yo() { return this.pedir('GET', '/auth/yo'); },
  miResumen() { return this.pedir('GET', '/mi/resumen'); },
  marcarLeidas() { return this.pedir('POST', '/mi/notificaciones/leidas', {}); },
  misDonaciones() { return this.pedir('GET', '/mi/donaciones'); },
  misNotificaciones() { return this.pedir('GET', '/mi/notificaciones'); },
  marcarLeida(id) { return this.pedir('POST', `/mi/notificaciones/${id}/leida`, {}); },
  eliminarNotificacion(id) { return this.pedir('DELETE', `/mi/notificaciones/${id}`); },
  reportesResumen(params = {}) {
    const qs = new URLSearchParams(Object.fromEntries(Object.entries(params).filter(([, v]) => v))).toString();
    return this.pedir('GET', `/consultas/reportes-resumen${qs ? `?${qs}` : ''}`);
  },

  panelVoluntario() { return this.pedir('GET', '/voluntario/panel'); },
  cambiarDisponible(disponible) { return this.pedir('PUT', '/voluntario/disponible', { disponible }); },
  aceptarRescate(reporteId) { return this.pedir('POST', `/voluntario/aceptar/${reporteId}`, {}); },
  avanzarTraslado(id, estado) { return this.pedir('POST', `/voluntario/traslados/${id}/estado`, { estado }); },

  meta() { return this.pedir('GET', '/meta'); },
  estadisticas() { return this.pedir('GET', '/consultas/estadisticas'); },
  mapa() { return this.pedir('GET', '/consultas/mapa'); },
  indices() { return this.pedir('GET', '/consultas/indices'); },
  area(lat, lng) { return this.pedir('GET', `/consultas/area?lat=${lat}&lng=${lng}`); },
  voluntariosCercanos(lat, lng, km = 20, limite = 5) {
    return this.pedir('GET', `/consultas/voluntarios-cercanos?lat=${lat}&lng=${lng}&km=${km}&limite=${limite}`);
  },
  centrosCercanos(lat, lng) { return this.pedir('GET', `/consultas/centros-cercanos?lat=${lat}&lng=${lng}`); },
  seguimiento(codigo) { return this.pedir('GET', `/consultas/seguimiento/${encodeURIComponent(codigo)}`); },
  recalcularPuntos() { return this.pedir('POST', '/consultas/puntos-criticos/recalcular', {}); }
};
