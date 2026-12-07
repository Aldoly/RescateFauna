// Generación de códigos consecutivos.
const { getDb } = require('../config/db');

async function siguienteCodigo(coleccion, campo, prefijo) {
  const db = getDb();
  const ultimo = await db.collection(coleccion)
    .find({ [campo]: { $regex: `^${prefijo}` } })
    .sort({ [campo]: -1 })
    .limit(1)
    .toArray();
  let numero = 1;
  if (ultimo.length) {
    const partes = String(ultimo[0][campo]).split('-');
    numero = (parseInt(partes[partes.length - 1], 10) || 0) + 1;
  }
  return `${prefijo}${String(numero).padStart(4, '0')}`;
}

module.exports = { siguienteCodigo };
