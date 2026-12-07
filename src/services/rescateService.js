// Funciones de la lógica del sistema que usan las consultas de MongoDB
const { getDb } = require('../config/db');

// 1. ¿En qué área de conservación cayó un punto? ($geoIntersects)
async function buscarArea(lng, lat) {
  const db = getDb();
  const punto = { type: 'Point', coordinates: [Number(lng), Number(lat)] };
  const area = await db.collection('areas_conservacion').findOne(
    { limite: { $geoIntersects: { $geometry: punto } } },
    { projection: { limite: 0 } }
  );
  return area;
}

// 2. Voluntarios disponibles más cercanos ($geoNear + $lookup)
async function voluntariosCercanos(lng, lat, km = 20, limite = 5) {
  const db = getDb();
  return db.collection('voluntarios').aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        distanceField: 'distancia_m',
        maxDistance: Number(km) * 1000,
        query: { disponible: true },
        spherical: true
      }
    },
    { $limit: Number(limite) },
    { $lookup: { from: 'usuarios', localField: 'usuario_id', foreignField: '_id', as: 'usuario' } },
    { $unwind: { path: '$usuario', preserveNullAndEmptyArrays: true } },
    { $project: { 'usuario.contrasena': 0 } }
  ]).toArray();
}

// 3. Centros de rescate más cercanos que tienen espacio
async function centrosCercanos(lng, lat, km = 100, limite = 3) {
  const db = getDb();
  return db.collection('centros_rescate').aggregate([
    {
      $geoNear: {
        near: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        distanceField: 'distancia_m',
        maxDistance: Number(km) * 1000,
        spherical: true
      }
    },
    { $addFields: { espacio: { $subtract: [{ $ifNull: ['$capacidad', 0] }, { $ifNull: ['$ocupacion', 0] }] } } },
    { $match: { espacio: { $gt: 0 } } },
    { $limit: Number(limite) }
  ]).toArray();
}

// Genera códigos como REP-0001 o EXP-2026-0001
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

// Agrupa reportes de la misma causa que caen cerca (cuadrícula de ~1 km)
// y marca el lugar como punto crítico si hay 2 o más.
async function recalcularPuntosCriticos(minimo = 2) {
  const db = getDb();
  const grupos = await db.collection('reportes').aggregate([
    { $match: { ubicacion: { $ne: null } } },
    {
      $group: {
        _id: {
          causa: '$causa',
          lng: { $round: [{ $arrayElemAt: ['$ubicacion.coordinates', 0] }, 2] },
          lat: { $round: [{ $arrayElemAt: ['$ubicacion.coordinates', 1] }, 2] }
        },
        cantidad: { $sum: 1 },
        ultima_fecha: { $max: '$fecha_reporte' },
        especies: { $push: '$especie_id' },
        referencia: { $first: '$direccion_referencia' }
      }
    },
    { $match: { cantidad: { $gte: Number(minimo) } } },
    { $sort: { cantidad: -1 } }
  ]).toArray();

  let creados = 0;
  for (const g of grupos) {
    // la especie que más se repite en ese lugar
    const conteo = {};
    g.especies.filter(Boolean).forEach((e) => { conteo[e] = (conteo[e] || 0) + 1; });
    const especieTop = Object.keys(conteo).sort((a, b) => conteo[b] - conteo[a])[0];
    const especie = g.especies.find((e) => e && String(e) === especieTop) || null;

    const ubicacion = { type: 'Point', coordinates: [g._id.lng, g._id.lat] };
    const res = await db.collection('puntos_criticos').updateOne(
      { causa: g._id.causa, ubicacion },
      {
        $set: {
          nombre: g.referencia || `Zona ${g._id.lat}, ${g._id.lng}`,
          causa: g._id.causa,
          especie_id: especie,
          cantidad_reportes: g.cantidad,
          ultima_fecha: g.ultima_fecha,
          ubicacion
        }
      },
      { upsert: true }
    );
    if (res.upsertedCount) creados += 1;
  }
  return { grupos: grupos.length, creados };
}

module.exports = {
  buscarArea,
  voluntariosCercanos,
  centrosCercanos,
  siguienteCodigo,
  notificar,
  recalcularPuntosCriticos
};
