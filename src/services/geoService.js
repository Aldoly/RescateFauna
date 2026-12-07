// Consultas geoespaciales de rescate.
const { getDb } = require('../config/db');

async function buscarArea(lng, lat) {
  const db = getDb();
  const punto = { type: 'Point', coordinates: [Number(lng), Number(lat)] };
  const area = await db.collection('areas_conservacion').findOne(
    { limite: { $geoIntersects: { $geometry: punto } } },
    { projection: { limite: 0 } }
  );
  return area;
}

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

module.exports = { buscarArea, voluntariosCercanos, centrosCercanos };
