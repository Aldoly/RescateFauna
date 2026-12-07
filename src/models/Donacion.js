// Modelo de datos para Donacion.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Donacion', coleccion: 'donaciones', definicion: colecciones['donaciones'] };
