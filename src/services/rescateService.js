// Fachada de compatibilidad para los módulos que consumen servicios de rescate.
module.exports = {
  ...require('./geoService'),
  ...require('./codigoService'),
  ...require('./notificacionService'),
  ...require('./puntoCriticoService')
};
