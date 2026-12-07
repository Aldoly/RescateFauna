// Creación de notificaciones.
const { getDb } = require('../config/db');

async function notificar(usuarioId, reporteId, tipo, mensaje) {
  if (!usuarioId) return;
  await getDb().collection('notificaciones').insertOne({
    usuario_id: usuarioId,
    reporte_id: reporteId || null,
    tipo,
    mensaje,
    leida: false,
    fecha: new Date()
  });
}

module.exports = { notificar };
