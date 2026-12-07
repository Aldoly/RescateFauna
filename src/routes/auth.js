// Rutas para crear cuenta, iniciar sesión y ver el usuario actual
const express = require('express');
const { getDb } = require('../config/db');
const { encriptarContrasena, aPunto } = require('../utils/convertir');
const { verificarContrasena, crearToken, requiereSesion } = require('../middleware/auth');

const router = express.Router();

const correoValido = (c) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);

// Crear cuenta. Se puede elegir "ciudadano" (para reportar) o "voluntario".
// Nadie puede registrarse como administrador: solo existe uno.
router.post('/registro', async (req, res, next) => {
  try {
    const nombre = String(req.body?.nombre || '').trim();
    const correo = String(req.body?.correo || '').trim().toLowerCase();
    const telefono = String(req.body?.telefono || '').trim();
    const contrasena = String(req.body?.contrasena || '');
    const rol = req.body?.rol === 'voluntario' ? 'voluntario' : 'ciudadano';
    const ubicacion = rol === 'voluntario' ? aPunto(req.body?.ubicacion) : null;

    if (nombre.length < 3) return res.status(400).json({ error: 'Escriba su nombre completo.' });
    if (!correoValido(correo)) return res.status(400).json({ error: 'El correo no es válido.' });
    if (contrasena.length < 6) return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres.' });
    if (rol === 'voluntario' && !ubicacion) return res.status(400).json({ error: 'Indique la zona donde puede ayudar.' });
    if (rol === 'voluntario' && !telefono) return res.status(400).json({ error: 'Los voluntarios deben dar un teléfono para coordinar.' });

    const existe = await getDb().collection('usuarios').findOne({ correo });
    if (existe) return res.status(409).json({ error: 'Ya existe una cuenta con ese correo. Inicie sesión.' });

    const usuario = {
      nombre,
      correo,
      telefono,
      contrasena: encriptarContrasena(contrasena),
      rol,
      fecha_registro: new Date()
    };
    const r = await getDb().collection('usuarios').insertOne(usuario);
    usuario._id = r.insertedId;

    // Perfil de voluntario
    if (rol === 'voluntario') {
      const b = req.body || {};
      const tieneVehiculo = b.tiene_vehiculo === true || b.tiene_vehiculo === 'true';
      await getDb().collection('voluntarios').insertOne({
        usuario_id: usuario._id,
        disponible: true,
        dias: Array.isArray(b.dias) ? b.dias.map(String) : [],
        hora_inicio: String(b.hora_inicio || ''),
        hora_fin: String(b.hora_fin || ''),
        tiene_vehiculo: tieneVehiculo,
        tipo_vehiculo: tieneVehiculo ? String(b.tipo_vehiculo || 'carro') : 'ninguno',
        capacitaciones: [],
        ubicacion
      });
    }
    delete usuario.contrasena;
    res.status(201).json({ token: crearToken(usuario), usuario });
  } catch (err) { next(err); }
});

router.post('/login', async (req, res, next) => {
  try {
    const correo = String(req.body?.correo || '').trim().toLowerCase();
    const contrasena = String(req.body?.contrasena || '');
    const rol = req.body?.rol === 'voluntario' ? 'voluntario' : 'ciudadano';
    const ubicacion = rol === 'voluntario' ? aPunto(req.body?.ubicacion) : null;
    if (!correo || !contrasena) return res.status(400).json({ error: 'Escriba su correo y contraseña.' });

    const usuario = await getDb().collection('usuarios').findOne({ correo });
    if (!usuario || !verificarContrasena(contrasena, usuario.contrasena)) {
      return res.status(401).json({ error: 'El correo o la contraseña no son correctos.' });
    }
    delete usuario.contrasena;
    res.json({ token: crearToken(usuario), usuario });
  } catch (err) { next(err); }
});

router.get('/yo', requiereSesion, (req, res) => res.json(req.usuario));

module.exports = router;
