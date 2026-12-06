// Arranque de la aplicación, sesión y navegación entre pantallas
const App = {
  meta: {},
  mapas: [],
  mapasModal: [],
  usuario: null,
  iniciado: false,

  // Grupos del menú lateral (solo administrador)
  grupos: {
    menuCasos: ['reportes', 'traslados', 'pacientes', 'tratamientos', 'liberaciones', 'evidencias'],
    menuPersonas: ['usuarios', 'voluntarios', 'centros_rescate', 'especies', 'areas_conservacion'],
    menuSistema: ['notificaciones', 'donaciones', 'puntos_criticos']
  },

  // Páginas que solo puede abrir el administrador
  paginasAdmin: ['datos'],

  get esAdmin() { return this.usuario?.rol === 'administrador'; },
  get esVoluntario() { return this.usuario?.rol === 'voluntario'; },

  async iniciar() {
    pintarIconos();
    Acceso.iniciar();
    Avisos.iniciarPanel();
    this.eventosGenerales();

    try {
      this.meta = await API.meta();
    } catch (err) {
      document.body.innerHTML = `<div class="panel" style="margin:2rem"><h1>No se pudo conectar</h1><p>${esc(err.message)}</p></div>`;
      return;
    }

    if (!API.token) return this.mostrarAcceso();
    try {
      const usuario = await API.yo();
      this.entrar(API.token, usuario);
    } catch {
      this.mostrarAcceso();
    }
  },

  eventosGenerales() {
    const lateral = document.getElementById('lateral');
    const btnMenu = document.getElementById('btnMenu');
    btnMenu.addEventListener('click', () => {
      const abierto = lateral.classList.toggle('abierto');
      btnMenu.setAttribute('aria-expanded', abierto);
    });

    document.getElementById('btnSalir').addEventListener('click', () => this.salir());

    document.getElementById('buscadorCodigo').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('buscarCodigo');
      const codigo = input.value.trim().toUpperCase();
      if (codigo) location.hash = `#seguimiento/${codigo}`;
      input.value = '';
    });

    window.addEventListener('hashchange', () => { if (this.usuario) this.navegar(); });
  },

  mostrarAcceso() {
    this.usuario = null;
    Cache.datos = {};
    const modal = document.getElementById('modal');
    if (modal.open) modal.close();
    document.getElementById('app').hidden = true;
    document.getElementById('barraMovil').hidden = true;
    document.getElementById('pantallaAcceso').hidden = false;
    document.title = 'Iniciar sesión · RescateFauna';
  },

  entrar(token, usuario) {
    API.token = token;
    this.usuario = usuario;
    document.getElementById('pantallaAcceso').hidden = true;
    document.getElementById('app').hidden = false;
    document.getElementById('barraMovil').hidden = false;
    this.armarMenu();
    this.navegar();
  },

  salir() {
    API.token = '';
    location.hash = '';
    this.mostrarAcceso();
  },

  iniciales(nombre) {
    return String(nombre || '?').replace(/^(Dr|Dra)\.\s*/i, '').split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase();
  },

  armarMenu() {
    const u = this.usuario;
    const ini = this.iniciales(u.nombre);
    document.getElementById('perfilAvatar').textContent = ini;
    document.getElementById('avatarArriba').textContent = ini;
    document.getElementById('perfilNombre').textContent = u.nombre;
    document.getElementById('perfilRol').textContent = u.rol.charAt(0).toUpperCase() + u.rol.slice(1);
    document.getElementById('saludo').textContent = `¡Hola, ${u.nombre.replace(/^(Dr|Dra)\.\s*/i, '').split(' ')[0]}!`;

    document.getElementById('menuDonar').hidden = this.esAdmin;
    const menuAdmin = document.getElementById('menuAdmin');
    menuAdmin.hidden = !this.esAdmin;
    if (this.esAdmin) {
      for (const [idMenu, lista] of Object.entries(this.grupos)) {
        document.getElementById(idMenu).innerHTML = lista.map((c) => `
          <li><a href="#datos/${c}" data-ruta="datos/${c}"><span class="menu-icono" aria-hidden="true">${icono(this.meta[c].icono)}</span>${esc(this.meta[c].titulo)}</a></li>`).join('');
      }
    }
    this.actualizarCampana();
  },

  async actualizarCampana() {
    const num = document.getElementById('campanaNum');
    try {
      const r = await API.miResumen();
      num.hidden = !r.sinLeer;
      num.textContent = r.sinLeer > 9 ? '9+' : r.sinLeer;
      document.getElementById('campana').setAttribute('aria-label', r.sinLeer ? `Avisos: ${r.sinLeer} sin leer` : 'Avisos');
    } catch { num.hidden = true; }
  },

  async navegar() {
    const ruta = location.hash.replace('#', '') || 'inicio';
    const [pagina, parametro] = ruta.split('/');
    const vista = document.getElementById('vista');

    Avisos.cerrarPanel();
    // Cierra la ventana de formulario si quedó abierta
    const modal = document.getElementById('modal');
    if (modal.open) modal.close();

    // Limpia mapas de la pantalla anterior
    this.mapas.forEach((m) => m && m.remove());
    this.mapas = [];

    // Marca la opción activa del menú
    document.querySelectorAll('.menu a').forEach((a) => {
      const activo = a.dataset.ruta === ruta || a.dataset.ruta === pagina;
      a.classList.toggle('activo', activo);
      if (activo) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.getElementById('lateral').classList.remove('abierto');
    document.getElementById('btnMenu').setAttribute('aria-expanded', 'false');

    if (this.paginasAdmin.includes(pagina) && !this.esAdmin) {
      vista.innerHTML = '<div class="panel vacio"><p>Esta sección es solo para el administrador.</p><a class="btn btn-primario" href="#inicio">Ir al inicio</a></div>';
      return;
    }

    vista.innerHTML = '<p class="cargando">Cargando…</p>';
    try {
      switch (pagina) {
        case 'inicio':
          if (this.esAdmin) await Vistas.dashboard(vista);
          else if (this.esVoluntario) await Vistas.inicioVoluntario(vista);
          else await Vistas.inicioCiudadano(vista);
          break;
        case 'reportar': await Vistas.reportar(vista); break;
        case 'seguimiento': await Vistas.seguimiento(vista, parametro); break;
        case 'mapa': await Vistas.mapa(vista); break;
        case 'donar': await Donar.vista(vista); break;
        case 'cercanos': await Vistas.cercanos(vista); break;
        case 'datos': await Vistas.coleccion(vista, parametro); break;
        default: vista.innerHTML = '<div class="panel vacio"><p>Esta página no existe.</p><a class="btn btn-primario" href="#inicio">Ir al inicio</a></div>';
      }
      const titulo = vista.querySelector('h1');
      document.title = `${titulo ? titulo.textContent : 'Inicio'} · RescateFauna`;
    } catch (err) {
      if (!this.usuario) return; // la sesión se cerró
      vista.innerHTML = `<div class="panel"><h1>No se pudo cargar esta página</h1><p>${esc(err.message)}</p><button class="btn btn-primario" onclick="App.navegar()">Intentar de nuevo</button></div>`;
    }
    window.scrollTo(0, 0);
  }
};

App.iniciar();
