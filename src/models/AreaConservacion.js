// Modelo de datos para AreaConservacion.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'AreaConservacion', coleccion: 'areas_conservacion', definicion: colecciones['areas_conservacion'] };
