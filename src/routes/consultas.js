// Consultas especiales: geoespaciales, búsqueda, estadísticas e índices
const express = require('express');
const { getDb } = require('../config/db');
const { colecciones } = require('../colecciones');
const servicios = require('../services/rescateService');
const { esAdmin, requiereSesion, requiereAdmin } = require('../middleware/auth');
const { aObjectId } = require('../utils/convertir');

const router = express.Router();

function leerPunto(req, res) {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    res.status(400).json({ error: 'Debe enviar lat y lng' });
    return null;
  }
  return { lat, lng };
}

// Definición de colecciones para que el frontend arme los formularios
router.get('/meta', (req, res) => res.json(colecciones));

// Todas las consultas necesitan sesión
router.use('/consultas', requiereSesion);
router.use('/mi', requiereSesion);

// Consulta geoespacial 1: área de conservación de un punto
router.get('/consultas/area', async (req, res, next) => {
  try {
    const p = leerPunto(req, res); if (!p) return;
    const area = await servicios.buscarArea(p.lng, p.lat);
    res.json(area || { mensaje: 'El punto no cae dentro de ningún área registrada' });
  } catch (err) { next(err); }
});

// Consulta geoespacial 2: los 5 voluntarios disponibles más cercanos en 20 km
router.get('/consultas/voluntarios-cercanos', async (req, res, next) => {
  try {
    const p = leerPunto(req, res); if (!p) return;
    const { km = 20, limite = 5 } = req.query;
    const lista = await servicios.voluntariosCercanos(p.lng, p.lat, km, limite);
    // Los datos de contacto solo los ve el administrador
    if (!esAdmin(req)) lista.forEach((v) => { if (v.usuario) v.usuario = { nombre: v.usuario.nombre }; });
    res.json(lista);
  } catch (err) { next(err); }
});

// Consulta geoespacial 3: centros con espacio más cercanos
router.get('/consultas/centros-cercanos', async (req, res, next) => {
  try {
    const p = leerPunto(req, res); if (!p) return;
    const { km = 100, limite = 3 } = req.query;
    res.json(await servicios.centrosCercanos(p.lng, p.lat, km, limite));
  } catch (err) { next(err); }
});

// Datos para el mapa (sin traer documentos completos)
router.get('/consultas/mapa', async (req, res, next) => {
  try {
    const db = getDb();
    const [reportes, centros, voluntarios, puntos, areas] = await Promise.all([
      db.collection('reportes').find({}, { projection: { codigo: 1, causa: 1, estado: 1, prioridad: 1, ubicacion: 1, especie_id: 1 } }).toArray(),
      db.collection('centros_rescate').find({}, { projection: { nombre: 1, ubicacion: 1, capacidad: 1, ocupacion: 1 } }).toArray(),
      db.collection('voluntarios').aggregate([
        { $lookup: { from: 'usuarios', localField: 'usuario_id', foreignField: '_id', as: 'u' } },
        { $project: { ubicacion: 1, disponible: 1, tiene_vehiculo: 1, nombre: { $first: '$u.nombre' } } }
      ]).toArray(),
      db.collection('puntos_criticos').find({}).toArray(),
      db.collection('areas_conservacion').find({}, { projection: { siglas: 1, nombre: 1, limite: 1 } }).toArray()
    ]);
    res.json({ reportes, centros, voluntarios, puntos, areas });
  } catch (err) { next(err); }
});

// Estadísticas para la página de inicio (agregaciones)
router.get('/consultas/estadisticas', requiereAdmin, async (req, res, next) => {
  try {
    const db = getDb();
    const conteos = {};
    await Promise.all(Object.keys(colecciones).map(async (c) => {
      conteos[c] = await db.collection(c).countDocuments();
    }));

    const porEstado = await db.collection('reportes').aggregate([
      { $group: { _id: '$estado', total: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]).toArray();

    const porCausa = await db.collection('reportes').aggregate([
      { $group: { _id: '$causa', total: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]).toArray();

    const porEspecie = await db.collection('reportes').aggregate([
      { $match: { especie_id: { $ne: null } } },
      { $group: { _id: '$especie_id', total: { $sum: 1 } } },
      { $sort: { total: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'especies', localField: '_id', foreignField: '_id', as: 'especie' } },
      { $unwind: '$especie' },
      { $project: { total: 1, nombre: '$especie.nombre_comun' } }
    ]).toArray();

    // Reportes por mes (últimos 6 meses)
    const inicio = new Date();
    inicio.setMonth(inicio.getMonth() - 5, 1);
    inicio.setHours(0, 0, 0, 0);
    const porMes = await db.collection('reportes').aggregate([
      { $match: { fecha_reporte: { $gte: inicio } } },
      {
        $group: {
          _id: { anio: { $year: '$fecha_reporte' }, mes: { $month: '$fecha_reporte' } },
          total: { $sum: 1 },
          cerrados: { $sum: { $cond: [{ $eq: ['$estado', 'cerrado'] }, 1, 0] } }
        }
      },
      { $sort: { '_id.anio': 1, '_id.mes': 1 } }
    ]).toArray();

    const porRol = await db.collection('usuarios').aggregate([
      { $group: { _id: '$rol', total: { $sum: 1 } } },
      { $sort: { total: -1 } }
    ]).toArray();

    const donaciones = await db.collection('donaciones').aggregate([
      { $group: { _id: '$moneda', total: { $sum: '$monto' }, cantidad: { $sum: 1 } } }
    ]).toArray();

    const ocupacion = await db.collection('centros_rescate').aggregate([
      { $project: { nombre: 1, capacidad: 1, ocupacion: 1 } },
      { $sort: { ocupacion: -1 } }
    ]).toArray();

    const ultimos = await db.collection('reportes').aggregate([
      { $sort: { fecha_reporte: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'especies', localField: 'especie_id', foreignField: '_id', as: 'especie' } },
      { $unwind: { path: '$especie', preserveNullAndEmptyArrays: true } },
      { $project: { codigo: 1, causa: 1, estado: 1, prioridad: 1, fecha_reporte: 1, direccion_referencia: 1, 'especie.nombre_comun': 1 } }
    ]).toArray();

    res.json({ conteos, porEstado, porCausa, porEspecie, porMes, porRol, donaciones, ocupacion, ultimos });
  } catch (err) { next(err); }
});

// Recalcula los puntos críticos agrupando reportes cercanos
router.post('/consultas/puntos-criticos/recalcular', requiereAdmin, async (req, res, next) => {
  try {
    res.json(await servicios.recalcularPuntosCriticos(req.body?.minimo || 2));
  } catch (err) { next(err); }
});

// Lista resumida de reportes para elegir en "Seguir un reporte"
router.get('/consultas/reportes-resumen', async (req, res, next) => {
  try {
    const { q, estado } = req.query;
    const filtro = {};
    if (estado) filtro.estado = estado;
    const pipeline = [
      { $match: filtro },
      { $sort: { fecha_reporte: -1 } },
      { $lookup: { from: 'especies', localField: 'especie_id', foreignField: '_id', as: 'especie' } },
      {
        $project: {
          codigo: 1, causa: 1, causa_detalle: 1, estado: 1, prioridad: 1, fecha_reporte: 1,
          direccion_referencia: 1, foto_url: 1, especie: { $first: '$especie.nombre_comun' },
          especie_cientifico: { $first: '$especie.nombre_cientifico' },
          mio: { $eq: ['$usuario_id', req.usuario._id] }
        }
      }
    ];
    if (q) {
      const regex = { $regex: String(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
      pipeline.push({ $match: { $or: [{ codigo: regex }, { especie: regex }, { causa: regex }, { direccion_referencia: regex }] } });
    }
    pipeline.push({ $limit: 300 });
    res.json(await getDb().collection('reportes').aggregate(pipeline).toArray());
  } catch (err) { next(err); }
});

// Historial completo de un reporte (reporte + traslados + paciente + tratamientos)
router.get('/consultas/seguimiento/:codigo', async (req, res, next) => {
  try {
    const db = getDb();
    const resultado = await db.collection('reportes').aggregate([
      { $match: { codigo: req.params.codigo.toUpperCase() } },
      { $lookup: { from: 'especies', localField: 'especie_id', foreignField: '_id', as: 'especie' } },
      { $lookup: { from: 'areas_conservacion', localField: 'area_id', foreignField: '_id', as: 'area', pipeline: [{ $project: { limite: 0 } }] } },
      { $lookup: { from: 'usuarios', localField: 'usuario_id', foreignField: '_id', as: 'reportante', pipeline: [{ $project: { nombre: 1 } }] } },
      { $lookup: { from: 'centros_rescate', localField: 'centro_id', foreignField: '_id', as: 'centro' } },
      {
        $lookup: {
          from: 'traslados', localField: '_id', foreignField: 'reporte_id', as: 'traslados',
          pipeline: [
            { $lookup: { from: 'voluntarios', localField: 'voluntario_id', foreignField: '_id', as: 'v' } },
            { $lookup: { from: 'usuarios', localField: 'v.usuario_id', foreignField: '_id', as: 'u' } },
            { $project: { estado: 1, historial: 1, fecha_asignacion: 1, voluntario: { $first: '$u.nombre' } } }
          ]
        }
      },
      { $lookup: { from: 'evidencias', localField: '_id', foreignField: 'reporte_id', as: 'evidencias' } },
      {
        $lookup: {
          from: 'pacientes', localField: '_id', foreignField: 'reporte_id', as: 'pacientes',
          pipeline: [
            { $lookup: { from: 'tratamientos', localField: '_id', foreignField: 'paciente_id', as: 'tratamientos' } },
            { $lookup: { from: 'liberaciones', localField: '_id', foreignField: 'paciente_id', as: 'liberaciones' } }
          ]
        }
      }
    ]).toArray();
    if (!resultado.length) return res.status(404).json({ error: 'No existe un reporte con ese código' });
    res.json(resultado[0]);
  } catch (err) { next(err); }
});

// Lista los índices de cada colección (para mostrar en la página "Base de datos")
router.get('/consultas/indices', requiereAdmin, async (req, res, next) => {
  try {
    const db = getDb();
    const resultado = {};
    for (const c of Object.keys(colecciones)) {
      try {
        resultado[c] = await db.collection(c).indexes();
      } catch {
        resultado[c] = [];
      }
    }
    res.json(resultado);
  } catch (err) { next(err); }
});

// Inicio del ciudadano: sus reportes y avisos
router.get('/mi/resumen', async (req, res, next) => {
  try {
    const db = getDb();
    const yo = req.usuario._id;
    const [reportes, notificaciones, porEstado] = await Promise.all([
      db.collection('reportes').aggregate([
        { $match: { usuario_id: yo } },
        { $sort: { fecha_reporte: -1 } },
        { $limit: 20 },
        { $lookup: { from: 'especies', localField: 'especie_id', foreignField: '_id', as: 'especie' } },
        { $project: { codigo: 1, causa: 1, estado: 1, prioridad: 1, fecha_reporte: 1, direccion_referencia: 1, especie: { $first: '$especie.nombre_comun' } } }
      ]).toArray(),
      db.collection('notificaciones').find({ usuario_id: yo }).sort({ fecha: -1 }).limit(10).toArray(),
      db.collection('reportes').aggregate([
        { $match: { usuario_id: yo } },
        { $group: { _id: '$estado', total: { $sum: 1 } } }
      ]).toArray()
    ]);
    const sinLeer = await db.collection('notificaciones').countDocuments({ usuario_id: yo, leida: false });
    const liberados = await db.collection('liberaciones').countDocuments();
    res.json({ reportes, notificaciones, porEstado, sinLeer, liberados });
  } catch (err) { next(err); }
});

router.post('/mi/notificaciones/:id/leida', async (req, res, next) => {
  try {
    const id = aObjectId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Id inválido' });
    await getDb().collection('notificaciones').updateOne({ _id: id, usuario_id: req.usuario._id }, { $set: { leida: true } });
    res.json({ leida: true });
  } catch (err) { next(err); }
});

router.delete('/mi/notificaciones/:id', async (req, res, next) => {
  try {
    const id = aObjectId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Id inválido' });
    const r = await getDb().collection('notificaciones').deleteOne({ _id: id, usuario_id: req.usuario._id });
    if (!r.deletedCount) return res.status(404).json({ error: 'Notificación no encontrada' });
    res.json({ eliminada: true });
  } catch (err) { next(err); }
});

router.get('/mi/notificaciones', async (req, res, next) => {
  try {
    const lista = await getDb().collection('notificaciones').find({ usuario_id: req.usuario._id }).sort({ fecha: -1 }).limit(30).toArray();
    res.json(lista);
  } catch (err) { next(err); }
});

// Donaciones de quien tiene la sesión y totales de la red por centro
router.get('/mi/donaciones', async (req, res, next) => {
  try {
    const db = getDb();
    const [mias, porCentro, personas] = await Promise.all([
      db.collection('donaciones').aggregate([
        { $match: { usuario_id: req.usuario._id } },
        { $sort: { fecha: -1 } },
        { $lookup: { from: 'centros_rescate', localField: 'centro_id', foreignField: '_id', as: 'centro' } },
        { $project: { monto: 1, moneda: 1, metodo: 1, fecha: 1, referencia: 1, anonima: 1, comentario: 1, centro: { $first: '$centro.nombre' } } }
      ]).toArray(),
      db.collection('donaciones').aggregate([
        { $group: { _id: { centro: '$centro_id', moneda: '$moneda' }, total: { $sum: '$monto' }, cantidad: { $sum: 1 } } }
      ]).toArray(),
      db.collection('donaciones').distinct('usuario_id')
    ]);
    res.json({ mias, porCentro, donantes: personas.length });
  } catch (err) { next(err); }
});

router.post('/mi/notificaciones/leidas', async (req, res, next) => {
  try {
    const r = await getDb().collection('notificaciones').updateMany(
      { usuario_id: req.usuario._id, leida: false },
      { $set: { leida: true } }
    );
    res.json({ actualizadas: r.modifiedCount });
  } catch (err) { next(err); }
});

module.exports = router;
