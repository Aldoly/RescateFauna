// Detección y actualización de puntos críticos.
const { getDb } = require('../config/db');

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

module.exports = { recalcularPuntosCriticos };
