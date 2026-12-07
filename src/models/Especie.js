// Modelo de datos para Especie.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Especie', coleccion: 'especies', definicion: colecciones['especies'] };
