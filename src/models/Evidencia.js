// Modelo de datos para Evidencia.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Evidencia', coleccion: 'evidencias', definicion: colecciones['evidencias'] };
