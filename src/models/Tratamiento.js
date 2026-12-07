// Modelo de datos para Tratamiento.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Tratamiento', coleccion: 'tratamientos', definicion: colecciones['tratamientos'] };
