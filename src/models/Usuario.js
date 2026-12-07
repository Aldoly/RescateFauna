// Modelo de datos para Usuario.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Usuario', coleccion: 'usuarios', definicion: colecciones['usuarios'] };
