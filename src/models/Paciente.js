// Modelo de datos para Paciente.
// Los campos se definen en colecciones.js porque la interfaz dinámica usa /api/meta.
const { colecciones } = require('../colecciones');
module.exports = { nombre: 'Paciente', coleccion: 'pacientes', definicion: colecciones['pacientes'] };
