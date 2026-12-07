// Subir fotos: recibe la imagen en base64 y la guarda en la carpeta uploads/
const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { requiereSesion } = require('../middleware/auth');

const router = express.Router();
const CARPETA = path.join(__dirname, '..', '..', 'uploads');
const TIPOS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAXIMO_BYTES = 6 * 1024 * 1024; // 6 MB

fs.mkdirSync(CARPETA, { recursive: true });

router.post('/', requiereSesion, (req, res, next) => {
  try {
    const imagen = String(req.body?.imagen || '');
    const partes = imagen.match(/^data:(image\/[a-z]+);base64,(.+)$/);
    if (!partes || !TIPOS[partes[1]]) {
      return res.status(400).json({ error: 'Solo se pueden subir fotos JPG, PNG o WEBP.' });
    }
    const datos = Buffer.from(partes[2], 'base64');
    if (datos.length > MAXIMO_BYTES) {
      return res.status(400).json({ error: 'La foto pesa demasiado (máximo 6 MB).' });
    }
    const nombre = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${TIPOS[partes[1]]}`;
    fs.writeFileSync(path.join(CARPETA, nombre), datos);
    res.status(201).json({ url: `/uploads/${nombre}`, tamano_kb: Math.round(datos.length / 1024) });
  } catch (err) { next(err); }
});

module.exports = { router, CARPETA };
