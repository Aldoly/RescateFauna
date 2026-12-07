// Modelo de datos para Traslado.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Traslado', coleccion: 'traslados', definicion: colecciones['traslados'] };
