// Modelo de datos para Notificacion.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Notificacion', coleccion: 'notificaciones', definicion: colecciones['notificaciones'] };
