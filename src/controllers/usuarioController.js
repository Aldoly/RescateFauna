// Controlador del módulo usuarios. Comparte las operaciones CRUD comunes.
const crearRouterColeccion = require('./baseCrudController');
module.exports = crearRouterColeccion('usuarios');
