// Modelo de datos para Voluntario.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Voluntario', coleccion: 'voluntarios', definicion: colecciones['voluntarios'] };
