// Panel del voluntario: ver rescates cercanos, aceptarlos y avanzar el traslado
const express = require('express');
const { getDb } = require('../config/db');
const { aObjectId } = require('../utils/convertir');
const { requiereSesion } = require('../middleware/auth');
const servicios = require('../services/rescateService');

const router = express.Router();
const RADIO_KM = 30;

// Orden de los estados de un traslado y cómo queda el reporte en cada uno
const SIGUIENTE = { asignado: 'en camino', 'en camino': 'recogido', recogido: 'entregado' };
const ESTADO_REPORTE = { 'en camino': 'en traslado', recogido: 'en traslado', entregado: 'en centro', cancelado: 'pendiente' };

router.use(requiereSesion);

// Busca el perfil de voluntario de quien tiene la sesión
router.use(async (req, res, next) => {
  try {
    req.voluntario = await getDb().collection('voluntarios').findOne({ usuario_id: req.usuario._id });
    if (!req.voluntario) return res.status(403).json({ error: 'Esta sección es solo para voluntarios.' });
    next();
  } catch (err) { next(err); }
});

// Todo lo que ve el voluntario en su inicio
router.get('/panel', async (req, res, next) => {
  try {
    const db = getDb();
    const v = req.voluntario;
    const [lng, lat] = v.ubicacion.coordinates;

    // Reportes pendientes cerca de su zona ($geoNear sobre reportes)
    const cercanos = await db.collection('reportes').aggregate([
      {
        $geoNear: {
          near: { type: 'Point', coordinates: [lng, lat] },
          distanceField: 'distancia_m',
          maxDistance: RADIO_KM * 1000,
          query: { estado: 'pendiente' },
          spherical: true
        }
      },
      { $limit: 10 },
      { $lookup: { from: 'especies', localField: 'especie_id', foreignField: '_id', as: 'especie' } },
      {
        $project: {
          codigo: 1, causa: 1, causa_detalle: 1, descripcion: 1, prioridad: 1, fecha_reporte: 1,
          direccion_referencia: 1, foto_url: 1, ubicacion: 1, distancia_m: 1,
          especie: { $first: '$especie.nombre_comun' },
          especie_cientifico: { $first: '$especie.nombre_cientifico' }
        }
      }
    ]).toArray();

    // Sus traslados con el reporte y el centro
    const traslados = await db.collection('traslados').aggregate([
      { $match: { voluntario_id: v._id } },
      { $sort: { fecha_asignacion: -1 } },
      { $limit: 20 },
      { $lookup: { from: 'reportes', localField: 'reporte_id', foreignField: '_id', as: 'reporte' } },
      { $lookup: { from: 'centros_rescate', localField: 'centro_id', foreignField: '_id', as: 'centro' } },
      { $unwind: { path: '$reporte', preserveNullAndEmptyArrays: true } },
      { $unwind: { path: '$centro', preserveNullAndEmptyArrays: true } },
      { $lookup: { from: 'especies', localField: 'reporte.especie_id', foreignField: '_id', as: 'especie' } },
      { $lookup: { from: 'usuarios', localField: 'reporte.usuario_id', foreignField: '_id', as: 'reportante' } },
      {
        $project: {
          estado: 1, historial: 1, fecha_asignacion: 1,
          'reporte._id': 1, 'reporte.codigo': 1, 'reporte.causa': 1, 'reporte.descripcion': 1,
          'reporte.direccion_referencia': 1, 'reporte.ubicacion': 1, 'reporte.prioridad': 1, 'reporte.foto_url': 1,
          'centro.nombre': 1, 'centro.telefono': 1, 'centro.direccion': 1, 'centro.ubicacion': 1,
          especie: { $first: '$especie.nombre_comun' },
          reportante_nombre: { $first: '$reportante.nombre' },
          reportante_telefono: { $first: '$reportante.telefono' }
        }
      }
    ]).toArray();

    const notificaciones = await db.collection('notificaciones').find({ usuario_id: req.usuario._id }).sort({ fecha: -1 }).limit(8).toArray();
    const sinLeer = await db.collection('notificaciones').countDocuments({ usuario_id: req.usuario._id, leida: false });

    res.json({ voluntario: v, radio_km: RADIO_KM, cercanos, traslados, notificaciones, sinLeer });
  } catch (err) { next(err); }
});

// Cambiar si está disponible o no
router.put('/disponible', async (req, res, next) => {
  try {
    const disponible = req.body?.disponible === true;
    await getDb().collection('voluntarios').updateOne({ _id: req.voluntario._id }, { $set: { disponible } });
    res.json({ disponible });
  } catch (err) { next(err); }
});

// Aceptar un rescate
router.post('/aceptar/:reporteId', async (req, res, next) => {
  try {
    const db = getDb();
    const id = aObjectId(req.params.reporteId);
    if (!id) return res.status(400).json({ error: 'Reporte inválido' });

    // Solo se puede aceptar si sigue pendiente (así dos voluntarios no aceptan el mismo)
    const resultado = await db.collection('reportes').findOneAndUpdate(
      { _id: id, estado: 'pendiente' },
      { $set: { estado: 'asignado' } },
      { returnDocument: 'after' }
    );
    const reporte = resultado && resultado.value !== undefined ? resultado.value : resultado;
    if (!reporte) return res.status(409).json({ error: 'Otro voluntario ya aceptó este rescate.' });

    // Centro más cercano al animal que tenga espacio
    const [lng, lat] = reporte.ubicacion.coordinates;
    const centros = await servicios.centrosCercanos(lng, lat, 150, 1);
    const centro = centros[0] || null;
    if (centro) await db.collection('reportes').updateOne({ _id: id }, { $set: { centro_id: centro._id } });

    const ahora = new Date();
    const traslado = {
      reporte_id: id,
      voluntario_id: req.voluntario._id,
      centro_id: centro ? centro._id : null,
      estado: 'asignado',
      observaciones: 'Aceptado por el voluntario desde su panel.',
      fecha_asignacion: ahora,
      historial: [{ estado: 'asignado', fecha: ahora }]
    };
    await db.collection('traslados').insertOne(traslado);

    await servicios.notificar(reporte.usuario_id, id, 'traslado',
      `¡Buenas noticias! ${req.usuario.nombre} aceptó rescatar al animal de su reporte ${reporte.codigo}.`);
    await servicios.notificar(req.usuario._id, id, 'traslado',
      `Aceptó el rescate ${reporte.codigo}.${centro ? ` Llévelo a ${centro.nombre}.` : ''}`);

    res.status(201).json({ traslado, centro });
  } catch (err) { next(err); }
});

// Avanzar el estado de un traslado propio
router.post('/traslados/:id/estado', async (req, res, next) => {
  try {
    const db = getDb();
    const id = aObjectId(req.params.id);
    const traslado = id && await db.collection('traslados').findOne({ _id: id, voluntario_id: req.voluntario._id });
    if (!traslado) return res.status(404).json({ error: 'Traslado no encontrado' });

    const nuevo = req.body?.estado;
    const permitido = nuevo === SIGUIENTE[traslado.estado] || (nuevo === 'cancelado' && traslado.estado !== 'entregado');
    if (!permitido) return res.status(400).json({ error: 'Ese cambio de estado no es válido.' });

    await db.collection('traslados').updateOne(
      { _id: id },
      { $set: { estado: nuevo }, $push: { historial: { estado: nuevo, fecha: new Date() } } }
    );

    const reporte = await db.collection('reportes').findOneAndUpdate(
      { _id: traslado.reporte_id },
      { $set: { estado: ESTADO_REPORTE[nuevo] } },
      { returnDocument: 'after' }
    );
    const r = reporte && reporte.value !== undefined ? reporte.value : reporte;
    const mensajes = {
      'en camino': 'El voluntario va en camino a recoger al animal.',
      recogido: 'El voluntario ya recogió al animal y lo lleva al centro de rescate.',
      entregado: 'El animal ya llegó al centro de rescate. ¡Gracias por reportar!',
      cancelado: 'El voluntario no pudo hacer el traslado. Buscaremos a otra persona.'
    };
    if (r) await servicios.notificar(r.usuario_id, r._id, 'cambio de estado', `Reporte ${r.codigo}: ${mensajes[nuevo]}`);

    res.json({ estado: nuevo });
  } catch (err) { next(err); }
});

module.exports = router;
