// Modelo de datos para CentroRescate.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'CentroRescate', coleccion: 'centros_rescate', definicion: colecciones['centros_rescate'] };
