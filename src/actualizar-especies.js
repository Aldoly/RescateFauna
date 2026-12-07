// Agrega o actualiza el catálogo de especies SIN borrar los demás datos.
// Uso: npm run especies
require('dotenv').config();
const { conectar, cerrar } = require('./config/db');
const { especies } = require('./datos/especies');

async function main() {
  const db = await conectar();
  let nuevas = 0;
  let actualizadas = 0;
  for (const e of especies) {
    const r = await db.collection('especies').updateOne(
      { $or: [{ nombre_cientifico: e.nombre_cientifico }, { nombre_comun: e.nombre_comun }] },
      { $set: e },
      { upsert: true }
    );
    if (r.upsertedCount) nuevas += 1; else if (r.modifiedCount) actualizadas += 1;
  }
  console.log(`Catálogo listo: ${nuevas} especies nuevas y ${actualizadas} actualizadas (${especies.length} en total).`);
  await cerrar();
}

main().catch(async (err) => {
  console.error('Error actualizando especies:', err);
  await cerrar();
  process.exit(1);
});
