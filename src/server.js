// Punto de entrada: conecta con MongoDB y levanta la aplicación.
require('dotenv').config();
const { conectar } = require('./config/db');
const app = require('./app');
const PUERTO = process.env.PORT || 3000;

conectar()
  .then(() => app.listen(PUERTO, () => console.log(`RescateFauna corriendo en http://localhost:${PUERTO}`)))
  .catch((err) => {
    console.error('No se pudo conectar a MongoDB:', err.message);
    console.error('Revise MongoDB y el archivo .env.');
    process.exit(1);
  });
