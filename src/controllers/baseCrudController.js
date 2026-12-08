const express = require('express');
const { getDb } = require('../config/db');
const modelos = require('../models');
const { GRUPOS, GRUPOS_TIPO } = require('../colecciones');
const { aObjectId, convertirDocumento, limpiar } = require('../utils/convertir');
const servicios = require('../services/rescateService');
const { esAdmin, requiereSesion, requiereAdmin } = require('../middleware/auth');

function crearRouterColeccion(nombreColeccion) {
const router = express.Router();


// Colecciones que cualquier usuario con sesión puede leer (para los formularios y el mapa)
const LECTURA_GENERAL = ['especies', 'areas_conservacion', 'centros_rescate'];
// Colecciones donde un usuario normal solo ve sus propios documentos
const SOLO_PROPIOS = ['reportes', 'notificaciones'];

// La ruta queda vinculada a una colección específica.
router.use((req, res, next) => {
  req.coleccion = nombreColeccion;
  req.definicion = modelos[nombreColeccion].definicion;
  next();
});

// Todas las rutas del CRUD necesitan sesión
router.use(requiereSesion);

// Permisos de lectura según el rol
function permisoLectura(req, res, next) {
  const coleccion = req.coleccion;
  if (esAdmin(req) || LECTURA_GENERAL.includes(coleccion)) return next();
  if (SOLO_PROPIOS.includes(coleccion)) {
    req.filtroPropio = { usuario_id: req.usuario._id };
    return next();
  }
  return res.status(403).json({ error: 'No tiene permiso para ver esta información' });
}

// Un usuario normal solo puede crear reportes (a su nombre)
function permisoCrear(req, res, next) {
  if (esAdmin(req)) return next();
  if (req.coleccion === 'reportes') {
    req.body = { ...req.body, usuario_id: String(req.usuario._id) };
    delete req.body.estado;
    delete req.body.centro_id;
    return next();
  }
  // Ciudadanos y voluntarios pueden registrar sus propias donaciones
  if (req.coleccion === 'donaciones') {
    const monto = Number(req.body?.monto);
    if (!monto || monto <= 0 || monto > 10000000) return res.status(400).json({ error: 'Escriba un monto válido.' });
    if (!['SINPE Móvil', 'transferencia', 'efectivo'].includes(req.body?.metodo)) return res.status(400).json({ error: 'Escoja cómo va a hacer la donación.' });
    req.body = { ...req.body, usuario_id: String(req.usuario._id), monto };
    return next();
  }
  return res.status(403).json({ error: 'Solo el administrador puede agregar registros aquí' });
}

// LISTAR con búsqueda y filtros
// /api/reportes?q=perezoso&estado=pendiente&orden=-fecha_reporte&limite=50
router.get('/', permisoLectura, async (req, res, next) => {
  try {
    const coleccion = req.coleccion;
    const { q, orden, limite = 200, conLimite, ...filtros } = req.query;
    const definicion = req.definicion;
    const consulta = { ...(req.filtroPropio || {}) };

    // Filtros exactos por campos select, booleanos o referencias
    for (const [campo, valor] of Object.entries(filtros)) {
      const tipo = definicion.campos[campo]?.tipo;
      if (!tipo || valor === '' || (req.filtroPropio && campo in req.filtroPropio)) continue;
      if (tipo === 'booleano') consulta[campo] = valor === 'true';
      else if (tipo === 'ref') consulta[campo] = aObjectId(valor);
      else consulta[campo] = valor;
    }

    // Búsqueda de texto
    if (q) {
      if (coleccion === 'especies') {
        // usa el índice de texto
        consulta.$text = { $search: q };
      } else {
        const camposTexto = Object.entries(definicion.campos)
          .filter(([, c]) => ['texto', 'textarea', 'select'].includes(c.tipo) && !c.oculto)
          .map(([nombre]) => nombre);
        const regex = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
        consulta.$or = camposTexto.map((c) => ({ [c]: regex }));
      }
    }

    // Orden: "-campo" es descendente
    let sort = { _id: -1 };
    if (orden) sort = { [orden.replace('-', '')]: orden.startsWith('-') ? -1 : 1 };

    const proyeccion = coleccion === 'usuarios' ? { contrasena: 0 } : {};
    // El límite de las áreas es grande; solo se envía si se pide
    if (coleccion === 'areas_conservacion' && req.query.conLimite !== 'true') proyeccion.limite = 0;
    const docs = await getDb().collection(coleccion)
      .find(consulta, { projection: proyeccion })
      .sort(sort)
      .limit(Math.min(Number(limite) || 200, 1000))
      .toArray();
    res.json(docs);
  } catch (err) { next(err); }
});

// OBTENER uno
router.get('/:id', permisoLectura, async (req, res, next) => {
  try {
    const id = aObjectId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Id inválido' });
    const doc = await getDb().collection(req.coleccion).findOne({ _id: id, ...(req.filtroPropio || {}) });
    if (!doc) return res.status(404).json({ error: 'No encontrado' });
    res.json(limpiar(req.coleccion, doc));
  } catch (err) { next(err); }
});

// CREAR
router.post('/', permisoCrear, async (req, res, next) => {
  try {
    const coleccion = req.coleccion;
    const { doc, errores } = convertirDocumento(req.definicion, req.body || {}, true);
    if (errores.length) return res.status(400).json({ error: errores.join('. ') });

    await antesDeCrear(coleccion, doc, req.body || {});
    const resultado = await getDb().collection(coleccion).insertOne(doc);
    doc._id = resultado.insertedId;
    const extra = await despuesDeCrear(coleccion, doc, req.body || {});

    res.status(201).json({ ...limpiar(coleccion, doc), ...extra });
  } catch (err) { next(err); }
});

// ACTUALIZAR
router.put('/:id', requiereAdmin, async (req, res, next) => {
  try {
    const coleccion = req.coleccion;
    const id = aObjectId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Id inválido' });

    const { doc, errores } = convertirDocumento(req.definicion, req.body || {}, false);
    if (errores.length) return res.status(400).json({ error: errores.join('. ') });

    const anterior = await getDb().collection(coleccion).findOne({ _id: id });
    if (!anterior) return res.status(404).json({ error: 'No encontrado' });

    const actualizacion = { $set: doc };
    await antesDeActualizar(coleccion, anterior, doc, actualizacion);
    await getDb().collection(coleccion).updateOne({ _id: id }, actualizacion);
    const nuevo = await getDb().collection(coleccion).findOne({ _id: id });
    await despuesDeActualizar(coleccion, anterior, nuevo);

    res.json(limpiar(coleccion, nuevo));
  } catch (err) { next(err); }
});

// ELIMINAR
router.delete('/:id', requiereAdmin, async (req, res, next) => {
  try {
    const id = aObjectId(req.params.id);
    if (!id) return res.status(400).json({ error: 'Id inválido' });
    if (req.coleccion === 'usuarios' && String(id) === String(req.usuario._id)) {
      return res.status(400).json({ error: 'No puede eliminar su propia cuenta de administrador.' });
    }
    const r = await getDb().collection(req.coleccion).deleteOne({ _id: id });
    if (!r.deletedCount) return res.status(404).json({ error: 'No encontrado' });
    res.json({ eliminado: true });
  } catch (err) { next(err); }
});

// ---------------------------------------------------------------
// Reglas automáticas de cada colección
// ---------------------------------------------------------------

// Si el usuario escribió un animal que no está en el catálogo, se agrega a especies
async function buscarOCrearEspecie(nombre, categoria = null, grupo = null) {
  const limpio = String(nombre || '').trim().replace(/\s+/g, ' ');
  if (!limpio) return null;
  const especies = getDb().collection('especies');
  const regex = new RegExp(`^${limpio.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  const existe = await especies.findOne({ $or: [{ nombre_comun: regex }, { nombre_cientifico: regex }] });
  if (existe) return existe._id;
  const nombreBonito = limpio.charAt(0).toUpperCase() + limpio.slice(1);
  const r = await especies.insertOne({
    nombre_comun: nombreBonito,
    nombre_cientifico: '',
    grupo: grupo || null,
    categoria: categoria || null,
    colores: [],
    tamano: null,
    senas: [],
    estado_conservacion: null,
    peligrosa: false,
    indicaciones_manejo: '',
    agregada_desde_reporte: true
  });
  return r.insertedId;
}

// Solo puede existir un administrador
async function revisarUnSoloAdmin(doc, idActual = null) {
  if (doc.rol !== 'administrador') return;
  const otro = await getDb().collection('usuarios').findOne({ rol: 'administrador', ...(idActual ? { _id: { $ne: idActual } } : {}) });
  if (otro) {
    const err = new Error(`Solo puede haber un administrador (${otro.correo}).`);
    err.status = 400;
    throw err;
  }
}

async function antesDeCrear(coleccion, doc, cuerpo = {}) {
  const ahora = new Date();
  switch (coleccion) {
    case 'usuarios':
      await revisarUnSoloAdmin(doc);
      doc.fecha_registro = ahora;
      if (doc.correo) doc.correo = doc.correo.toLowerCase();
      break;
    case 'reportes': {
      // La guía manda el tipo exacto (perezoso, ave...). Aquí se guarda la clase: mamíferos, aves, reptiles o anfibios
      const categoria = GRUPOS.includes(doc.tipo_animal) ? null : doc.tipo_animal;
      if (categoria) {
        const clase = Object.entries(GRUPOS_TIPO).find(([, tipos]) => tipos.includes(categoria));
        doc.tipo_animal = clase ? clase[0].toLowerCase() : null;
      }
      if (!doc.especie_id && cuerpo.especie_nombre) doc.especie_id = await buscarOCrearEspecie(cuerpo.especie_nombre, categoria, doc.tipo_animal);
      if (doc.causa !== 'otro') doc.causa_detalle = '';
      doc.codigo = await servicios.siguienteCodigo('reportes', 'codigo', 'REP-');
      doc.fecha_reporte = ahora;
      doc.estado = doc.estado || 'pendiente';
      doc.prioridad = doc.prioridad || 'media';
      // Busca el área de conservación automáticamente
      const [lng, lat] = doc.ubicacion.coordinates;
      const area = await servicios.buscarArea(lng, lat);
      doc.area_id = area ? area._id : null;
      break;
    }
    case 'evidencias':
      doc.fecha_subida = ahora;
      break;
    case 'traslados':
      doc.estado = doc.estado || 'asignado';
      doc.fecha_asignacion = ahora;
      doc.historial = [{ estado: doc.estado, fecha: ahora }];
      break;
    case 'pacientes':
      if (!doc.codigo_expediente) {
        doc.codigo_expediente = await servicios.siguienteCodigo('pacientes', 'codigo_expediente', `EXP-${ahora.getFullYear()}-`);
      }
      doc.estado = doc.estado || 'en tratamiento';
      doc.fecha_ingreso = doc.fecha_ingreso || ahora;
      break;
    case 'tratamientos':
    case 'liberaciones':
      doc.fecha = doc.fecha || ahora;
      break;
    case 'notificaciones':
    case 'donaciones':
      doc.fecha = ahora;
      if (coleccion === 'notificaciones') doc.leida = doc.leida || false;
      break;
    default:
  }
}

async function despuesDeCrear(coleccion, doc, cuerpo = {}) {
  const db = getDb();
  const extra = {};

  if (coleccion === 'reportes') {
    const [lng, lat] = doc.ubicacion.coordinates;
    const voluntarios = await servicios.voluntariosCercanos(lng, lat, 20, 5);
    const centros = await servicios.centrosCercanos(lng, lat, 100, 3);
    for (const v of voluntarios) {
      await servicios.notificar(v.usuario_id, doc._id, 'nuevo reporte',
        `Nuevo reporte ${doc.codigo} (${doc.causa}) a ${(v.distancia_m / 1000).toFixed(1)} km de usted.`);
    }
    await servicios.notificar(doc.usuario_id, doc._id, 'nuevo reporte',
      `Recibimos su reporte ${doc.codigo}. Gracias por ayudar a la fauna silvestre.`);
    extra.voluntarios_cercanos = voluntarios;
    extra.centros_cercanos = centros;
    if (doc.area_id) extra.area = await db.collection('areas_conservacion').findOne({ _id: doc.area_id }, { projection: { limite: 0 } });
    // La foto del reporte también queda guardada como evidencia
    if (doc.foto_url) {
      await db.collection('evidencias').insertOne({
        reporte_id: doc._id, tipo: 'foto', url: doc.foto_url,
        tamano_kb: Number(cuerpo.foto_kb) || null, autor_id: doc.usuario_id || null, fecha_subida: new Date()
      });
    }
  }

  // Agradecimiento al donante
  if (coleccion === 'donaciones' && doc.usuario_id) {
    const centro = await db.collection('centros_rescate').findOne({ _id: doc.centro_id });
    const monto = `${doc.moneda === 'USD' ? '$' : '₡'}${Number(doc.monto).toLocaleString('es-CR')}`;
    await servicios.notificar(doc.usuario_id, null, 'general',
      `¡Gracias! Registramos su donación de ${monto} para ${centro ? centro.nombre : 'el centro de rescate'}.`);
  }

  // Al registrar a alguien como voluntario, su rol cambia a "voluntario"
  if (coleccion === 'voluntarios') {
    await db.collection('usuarios').updateOne(
      { _id: doc.usuario_id, rol: { $in: ['ciudadano', 'donante'] } },
      { $set: { rol: 'voluntario' } }
    );
  }

  if (coleccion === 'traslados') {
    await db.collection('reportes').updateOne({ _id: doc.reporte_id }, { $set: { estado: 'asignado', centro_id: doc.centro_id } });
    const vol = await db.collection('voluntarios').findOne({ _id: doc.voluntario_id });
    if (vol) await servicios.notificar(vol.usuario_id, doc.reporte_id, 'traslado', 'Se le asignó un traslado nuevo.');
  }

  if (coleccion === 'pacientes') {
    await db.collection('centros_rescate').updateOne({ _id: doc.centro_id }, { $inc: { ocupacion: 1 } });
    if (doc.reporte_id) await db.collection('reportes').updateOne({ _id: doc.reporte_id }, { $set: { estado: 'en centro' } });
  }

  if (coleccion === 'liberaciones') {
    const paciente = await db.collection('pacientes').findOneAndUpdate(
      { _id: doc.paciente_id },
      { $set: { estado: 'liberado', fecha_salida: doc.fecha } }
    );
    const p = paciente && paciente.value !== undefined ? paciente.value : paciente;
    if (p && p.centro_id) await db.collection('centros_rescate').updateOne({ _id: p.centro_id }, { $inc: { ocupacion: -1 } });
  }

  return extra;
}

async function antesDeActualizar(coleccion, anterior, doc, actualizacion) {
  if (coleccion === 'usuarios') {
    await revisarUnSoloAdmin(doc, anterior._id);
    // El administrador no puede quitarse su propio rol (se quedaría el sistema sin administrador)
    if (anterior.rol === 'administrador' && doc.rol && doc.rol !== 'administrador') {
      const err = new Error('El administrador no puede cambiar su propio rol.');
      err.status = 400;
      throw err;
    }
  }
  // Cada cambio de estado de un traslado queda en el historial
  if (coleccion === 'traslados' && doc.estado && doc.estado !== anterior.estado) {
    actualizacion.$push = { historial: { estado: doc.estado, fecha: new Date() } };
  }
  if (coleccion === 'reportes' && doc.estado === 'cerrado' && !anterior.fecha_cierre && !doc.fecha_cierre) {
    doc.fecha_cierre = new Date();
  }
  if (coleccion === 'reportes' && doc.ubicacion) {
    const [lng, lat] = doc.ubicacion.coordinates;
    const area = await servicios.buscarArea(lng, lat);
    doc.area_id = area ? area._id : null;
  }
}

async function despuesDeActualizar(coleccion, anterior, nuevo) {
  const db = getDb();
  if (coleccion === 'reportes' && anterior.estado !== nuevo.estado) {
    await servicios.notificar(nuevo.usuario_id, nuevo._id, 'cambio de estado',
      `Su reporte ${nuevo.codigo} cambió a "${nuevo.estado}".`);
  }
  if (coleccion === 'traslados' && anterior.estado !== nuevo.estado) {
    const estadosReporte = { 'en camino': 'en traslado', recogido: 'en traslado', entregado: 'en centro' };
    if (estadosReporte[nuevo.estado]) {
      await db.collection('reportes').updateOne({ _id: nuevo.reporte_id }, { $set: { estado: estadosReporte[nuevo.estado] } });
    }
  }
}

return router;
}

module.exports = crearRouterColeccion;
