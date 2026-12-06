// Servidor principal de RescateFauna
require('dotenv').config();
const path = require('path');
const express = require('express');
const { conectar } = require('./db');
const rutasAuth = require('./rutas/auth');
const subir = require('./rutas/subir');
const rutasVoluntario = require('./rutas/voluntario');
const rutasConsultas = require('./rutas/consultas');
const { cargarUsuario } = require('./auth');
const rutasCrud = require('./rutas/crud');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(express.json({ limit: '9mb' }));

// Página web (carpeta public). "no-cache" hace que el navegador siempre
// revise si hay una versión nueva de los archivos.
app.use(express.static(path.join(__dirname, '..', 'public'), {
  setHeaders: (res) => res.setHeader('Cache-Control', 'no-cache')
}));

// Fotos subidas por los usuarios
app.use('/uploads', express.static(subir.CARPETA, { maxAge: '7d' }));

// Lee el usuario de la sesión en cada petición a la API
app.use('/api', cargarUsuario);

// API: sesión, consultas especiales y después el CRUD general
app.use('/api/auth', rutasAuth);
app.use('/api/subir', subir.router);
app.use('/api/voluntario', rutasVoluntario);
app.use('/api', rutasConsultas);
app.use('/api', rutasCrud);

// Rutas de la API que no existen
app.use('/api', (req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === 11000) {
    return res.status(409).json({ error: 'Ya existe un registro con ese dato único (por ejemplo, el correo).' });
  }
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor' });
});

conectar()
  .then(() => {
    app.listen(PUERTO, () => {
      console.log(`RescateFauna corriendo en http://localhost:${PUERTO}`);
    });
  })
  .catch((err) => {
    console.error('No se pudo conectar a MongoDB:', err.message);
    console.error('Revise que MongoDB esté encendido y que el archivo .env tenga la dirección correcta.');
    process.exit(1);
  });
