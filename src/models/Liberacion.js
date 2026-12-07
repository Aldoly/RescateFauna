// Modelo de datos para Liberacion.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Liberacion', coleccion: 'liberaciones', definicion: colecciones['liberaciones'] };
