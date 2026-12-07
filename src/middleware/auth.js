// Inicio de sesión: contraseñas y token firmado
const crypto = require('crypto');
const { ObjectId } = require('mongodb');
const { getDb } = require('../config/db');

const SECRETO = process.env.SESSION_SECRET || 'rescatefauna-clave-de-desarrollo';
const DURACION_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

function verificarContrasena(texto, guardada) {
  if (!guardada || !guardada.includes(':')) return false;
  const [sal, hash] = guardada.split(':');
  const calculado = crypto.scryptSync(String(texto), sal, 64);
  const original = Buffer.from(hash, 'hex');
  return original.length === calculado.length && crypto.timingSafeEqual(original, calculado);
}

// El token tiene el id, el rol y la fecha de vencimiento, firmado con HMAC
function crearToken(usuario) {
  const datos = Buffer.from(JSON.stringify({
    id: String(usuario._id),
    rol: usuario.rol,
    exp: Date.now() + DURACION_MS
  })).toString('base64url');
  const firma = crypto.createHmac('sha256', SECRETO).update(datos).digest('base64url');
  return `${datos}.${firma}`;
}

function leerToken(token) {
  if (!token || !token.includes('.')) return null;
  const [datos, firma] = token.split('.');
  const esperada = crypto.createHmac('sha256', SECRETO).update(datos).digest('base64url');
  if (firma.length !== esperada.length || !crypto.timingSafeEqual(Buffer.from(firma), Buffer.from(esperada))) return null;
  try {
    const info = JSON.parse(Buffer.from(datos, 'base64url').toString());
    if (info.exp < Date.now()) return null;
    return info;
  } catch {
    return null;
  }
}

// Middleware: busca al usuario del token y lo deja en req.usuario
async function cargarUsuario(req, res, next) {
  try {
    const encabezado = req.headers.authorization || '';
    const info = leerToken(encabezado.replace(/^Bearer\s+/i, ''));
    if (info && ObjectId.isValid(info.id)) {
      const usuario = await getDb().collection('usuarios').findOne(
        { _id: new ObjectId(info.id) },
        { projection: { contrasena: 0 } }
      );
      if (usuario) req.usuario = usuario;
    }
    next();
  } catch (err) { next(err); }
}

function esAdmin(req) {
  return req.usuario?.rol === 'administrador';
}

function requiereSesion(req, res, next) {
  if (!req.usuario) return res.status(401).json({ error: 'Debe iniciar sesión' });
  next();
}

function requiereAdmin(req, res, next) {
  if (!req.usuario) return res.status(401).json({ error: 'Debe iniciar sesión' });
  if (!esAdmin(req)) return res.status(403).json({ error: 'Solo el administrador puede hacer esto' });
  next();
}

module.exports = { verificarContrasena, crearToken, leerToken, cargarUsuario, esAdmin, requiereSesion, requiereAdmin };
