// Controlador del módulo pacientes. Comparte las operaciones CRUD comunes.
const crearRouterColeccion = require('./baseCrudController');
module.exports = crearRouterColeccion('pacientes');
