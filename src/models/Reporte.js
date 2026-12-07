// Modelo de datos para Reporte.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Reporte', coleccion: 'reportes', definicion: colecciones['reportes'] };
