// Conexión a MongoDB y creación de índices
const { MongoClient } = require('mongodb');

let client;
let db;

async function conectar() {
  if (db) return db;
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017';
  const nombre = process.env.DB_NAME || 'RescateFaunaDB';
  client = new MongoClient(uri);
  await client.connect();
  db = client.db(nombre);
  console.log(`Conectado a MongoDB: base de datos ${nombre}`);
  await crearIndices(db);
  return db;
}

function getDb() {
  if (!db) throw new Error('La base de datos no está conectada');
  return db;
}

async function cerrar() {
  if (client) await client.close();
  client = null;
  db = null;
}

// Índices de la base de datos.
// MongoDB crea solo el índice de _id; estos son los que definimos nosotros.
// Los 2dsphere son necesarios para las búsquedas por distancia.
async function crearIndices(db) {
  const indices = [
    ['usuarios', { correo: 1 }, { unique: true, name: 'correo_unico' }],
    ['usuarios', { rol: 1 }, { name: 'por_rol' }],
    ['voluntarios', { ubicacion: '2dsphere' }, { name: 'ubicacion_2dsphere' }],
    ['voluntarios', { disponible: 1 }, { name: 'por_disponibilidad' }],
    ['centros_rescate', { ubicacion: '2dsphere' }, { name: 'ubicacion_2dsphere' }],
    ['areas_conservacion', { limite: '2dsphere' }, { name: 'limite_2dsphere' }],
    ['areas_conservacion', { siglas: 1 }, { unique: true, name: 'siglas_unicas' }],
    ['especies', { nombre_comun: 'text', nombre_cientifico: 'text' }, { name: 'busqueda_texto', default_language: 'spanish' }],
    ['reportes', { ubicacion: '2dsphere' }, { name: 'ubicacion_2dsphere' }],
    ['reportes', { estado: 1, fecha_reporte: -1 }, { name: 'estado_fecha' }],
    ['reportes', { causa: 1 }, { name: 'por_causa' }],
    ['evidencias', { reporte_id: 1 }, { name: 'por_reporte' }],
    ['traslados', { reporte_id: 1 }, { name: 'por_reporte' }],
    ['traslados', { voluntario_id: 1, estado: 1 }, { name: 'voluntario_estado' }],
    ['pacientes', { codigo_expediente: 1 }, { unique: true, sparse: true, name: 'expediente_unico' }],
    ['pacientes', { centro_id: 1, estado: 1 }, { name: 'centro_estado' }],
    ['tratamientos', { paciente_id: 1, fecha: -1 }, { name: 'paciente_fecha' }],
    ['liberaciones', { ubicacion: '2dsphere' }, { name: 'ubicacion_2dsphere' }],
    ['notificaciones', { usuario_id: 1, leida: 1 }, { name: 'usuario_leida' }],
    ['donaciones', { centro_id: 1, fecha: -1 }, { name: 'centro_fecha' }],
    ['puntos_criticos', { ubicacion: '2dsphere' }, { name: 'ubicacion_2dsphere' }]
  ];

  for (const [coleccion, llaves, opciones] of indices) {
    try {
      await db.collection(coleccion).createIndex(llaves, opciones);
    } catch (err) {
      console.warn(`No se pudo crear el índice ${opciones.name} en ${coleccion}: ${err.message}`);
    }
  }
}

module.exports = { conectar, getDb, cerrar, crearIndices };
