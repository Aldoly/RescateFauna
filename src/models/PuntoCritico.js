// Modelo de datos para PuntoCritico.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'PuntoCritico', coleccion: 'puntos_criticos', definicion: colecciones['puntos_criticos'] };
