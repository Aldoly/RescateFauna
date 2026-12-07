// Configuración de Express: middlewares, frontend y rutas.
const path = require('path');
const express = require('express');
const rutasAuth = require('./routes/auth');
const subir = require('./routes/subir');
const rutasVoluntario = require('./routes/voluntario');
const rutasConsultas = require('./routes/consultas');
const { cargarUsuario } = require('./middleware/auth');

const app = express();
app.use(express.json({ limit: '9mb' }));
app.use(express.static(path.join(__dirname, '..', 'public'), {
  setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache')
}));
app.use('/uploads', express.static(subir.CARPETA, { maxAge: '7d' }));
app.use('/api', cargarUsuario);
app.use('/api/auth', rutasAuth);
app.use('/api/subir', subir.router);
app.use('/api/voluntario', rutasVoluntario);
app.use('/api', rutasConsultas);
// Cada colección tiene su propio módulo de rutas.
app.use('/api/usuarios', require('./routes/usuarioRoutes'));
app.use('/api/voluntarios', require('./routes/voluntarioRoutes'));
app.use('/api/centros_rescate', require('./routes/centroRescateRoutes'));
app.use('/api/areas_conservacion', require('./routes/areaConservacionRoutes'));
app.use('/api/especies', require('./routes/especieRoutes'));
app.use('/api/reportes', require('./routes/reporteRoutes'));
app.use('/api/evidencias', require('./routes/evidenciaRoutes'));
app.use('/api/traslados', require('./routes/trasladoRoutes'));
app.use('/api/pacientes', require('./routes/pacienteRoutes'));
app.use('/api/tratamientos', require('./routes/tratamientoRoutes'));
app.use('/api/liberaciones', require('./routes/liberacionRoutes'));
app.use('/api/notificaciones', require('./routes/notificacionRoutes'));
app.use('/api/donaciones', require('./routes/donacionRoutes'));
app.use('/api/puntos_criticos', require('./routes/puntoCriticoRoutes'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) return res.status(409).json({ error: 'Ya existe un registro con ese dato único (por ejemplo, el correo).' });
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor' });
});
module.exports = app;
