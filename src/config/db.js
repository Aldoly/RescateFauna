// Conexión a MongoDB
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

  return db;
}

function getDb() {
  if (!db) {
    throw new Error('La base de datos no está conectada');
  }

  return db;
}

async function cerrar() {
  if (client) await client.close();

  client = null;
  db = null;
}

module.exports = { conectar, getDb, cerrar };