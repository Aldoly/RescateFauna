// Pantalla de iniciar sesión y crear cuenta
const OJO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const OJO_TACHADO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.9 17.9A10.4 10.4 0 0 1 12 19c-7 0-11-7-11-7a18.5 18.5 0 0 1 5.1-5.9M9.9 5.2A9.1 9.1 0 0 1 12 5c7 0 11 7 11 7a18.5 18.5 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2"/><path d="M1 1l22 22"/></svg>';

const Acceso = {
  zonaActiva: false,

  iniciar() {
    const login = document.getElementById('formLogin');
    const registro = document.getElementById('formRegistro');

    // Cambiar entre "Iniciar sesión" y "Crear cuenta"
    document.querySelectorAll('[data-ir]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        const irRegistro = a.dataset.ir === 'registro';
        login.hidden = irRegistro;
        registro.hidden = !irRegistro;
        (irRegistro ? registro : login).querySelector('input').focus();
      });
    });

    // Botón con ojito para ver u ocultar la contraseña
    document.querySelectorAll('[data-ver]').forEach((b) => {
      b.innerHTML = OJO;
      b.addEventListener('click', () => {
        const input = document.getElementById(b.dataset.ver);
        const ver = input.type === 'password';
        input.type = ver ? 'text' : 'password';
        b.innerHTML = ver ? OJO_TACHADO : OJO;
        b.setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña');
        b.setAttribute('aria-pressed', String(ver));
      });
    });

    // Elegir rol: si es voluntario se piden más datos
    const datosVol = document.getElementById('datosVoluntario');
    registro.querySelectorAll('[name="rol"]').forEach((radio) => {
      radio.addEventListener('change', () => {
        const esVol = registro.rol.value === 'voluntario';
        datosVol.hidden = !esVol;
        registro.querySelectorAll('.solo-voluntario').forEach((x) => { x.hidden = !esVol; });
        if (esVol && !this.zonaActiva) {
          this.zonaActiva = true;
          const caja = document.getElementById('zonaVoluntario');
          caja.innerHTML = Lugar.html('zona', null, true);
          Lugar.activar(caja.querySelector('[data-lugar]'));
        }
      });
    });
    const vehiculo = document.getElementById('r_vehiculo');
    vehiculo.addEventListener('change', () => { document.getElementById('r_tipo_campo').hidden = !vehiculo.checked; });

    login.addEventListener('submit', async (e) => {
      e.preventDefault();
      const error = login.querySelector('.error-form');
      const boton = login.querySelector('button[type="submit"]');
      error.textContent = '';
      const correo = login.correo.value.trim();
      const contrasena = login.contrasena.value;
      if (!correo || !contrasena) { error.textContent = 'Escriba su correo y contraseña.'; return; }
      boton.disabled = true;
      boton.textContent = 'Entrando…';
      try {
        const r = await API.login(correo, contrasena);
        login.reset();
        App.entrar(r.token, r.usuario);
      } catch (err) {
        error.textContent = err.message;
      } finally {
        boton.disabled = false;
        boton.textContent = 'Iniciar sesión';
      }
    });

    registro.addEventListener('submit', async (e) => {
      e.preventDefault();
      const error = registro.querySelector('.error-form');
      const boton = registro.querySelector('button[type="submit"]');
      error.textContent = '';
      const f = registro;
      if (f.nombre.value.trim().length < 3) { error.textContent = 'Escriba su nombre completo.'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.correo.value.trim())) { error.textContent = 'El correo no es válido.'; return; }
      if (f.contrasena.value.length < 6) { error.textContent = 'La contraseña debe tener al menos 6 caracteres.'; return; }
      if (f.contrasena.value !== f.contrasena2.value) { error.textContent = 'Las contraseñas no coinciden.'; return; }
      const esVol = f.rol.value === 'voluntario';
      if (esVol && !f.telefono.value.trim()) { error.textContent = 'Los voluntarios deben dar un teléfono para coordinar.'; return; }
      if (esVol && !f.zona_lat?.value) { error.textContent = 'Indique la zona donde puede ayudar (busque el lugar o use su ubicación).'; return; }
      boton.disabled = true;
      boton.textContent = 'Creando cuenta…';
      try {
        const r = await API.registro({
          nombre: f.nombre.value.trim(),
          correo: f.correo.value.trim(),
          telefono: f.telefono.value.trim(),
          contrasena: f.contrasena.value,
          rol: f.rol.value,
          ...(esVol ? {
            ubicacion: { lat: Number(f.zona_lat.value), lng: Number(f.zona_lng.value) },
            dias: [...f.querySelectorAll('[name="dias"]:checked')].map((x) => x.value),
            hora_inicio: f.hora_inicio.value,
            hora_fin: f.hora_fin.value,
            tiene_vehiculo: f.tiene_vehiculo.checked,
            tipo_vehiculo: f.tipo_vehiculo.value
          } : {})
        });
        f.reset();
        aviso(esVol ? '¡Gracias por ser voluntario! Le avisaremos de rescates cerca de su zona.' : '¡Cuenta creada! Ya puede reportar animales.');
        App.entrar(r.token, r.usuario);
      } catch (err) {
        error.textContent = err.message;
      } finally {
        boton.disabled = false;
        boton.textContent = 'Crear cuenta';
      }
    });
  }
};
