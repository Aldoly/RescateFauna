// Convierte los datos que llegan del formulario al tipo correcto para MongoDB
const { ObjectId } = require('mongodb');
const crypto = require('crypto');

function aObjectId(valor) {
  if (!valor) return null;
  if (valor instanceof ObjectId) return valor;
  return ObjectId.isValid(valor) ? new ObjectId(String(valor)) : null;
}

function encriptarContrasena(texto) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(texto), sal, 64).toString('hex');
  return `${sal}:${hash}`;
}

// Un punto se guarda en formato GeoJSON: { type: 'Point', coordinates: [lng, lat] }
function aPunto(valor) {
  if (!valor) return null;
  if (valor.type === 'Point' && Array.isArray(valor.coordinates)) return valor;
  const lat = Number(valor.lat);
  const lng = Number(valor.lng);
  if (Number.isNaN(lat) || Number.isNaN(lng) || valor.lat === '' || valor.lng === '') return null;
  return { type: 'Point', coordinates: [lng, lat] };
}

// Recorre los campos de la colección y convierte cada valor
function convertirDocumento(definicion, datos, esNuevo) {
  const doc = {};
  const errores = [];

  for (const [nombre, campo] of Object.entries(definicion.campos)) {
    if (!(nombre in datos)) {
      if (esNuevo && campo.requerido && !campo.auto) errores.push(`Falta el campo "${campo.label}"`);
      continue;
    }
    let valor = datos[nombre];
    if (campo.auto && campo.tipo === 'historial') continue;

    switch (campo.tipo) {
      case 'numero':
        valor = valor === '' || valor === null ? null : Number(valor);
        if (valor !== null && Number.isNaN(valor)) errores.push(`"${campo.label}" debe ser un número`);
        break;
      case 'fecha':
        valor = valor ? new Date(valor) : null;
        if (valor && Number.isNaN(valor.getTime())) errores.push(`"${campo.label}" no es una fecha válida`);
        break;
      case 'booleano':
        valor = valor === true || valor === 'true' || valor === 'on';
        break;
      case 'lista':
        valor = Array.isArray(valor)
          ? valor
          : String(valor || '').split(',').map((v) => v.trim()).filter(Boolean);
        break;
      case 'ref':
        valor = aObjectId(valor);
        break;
      case 'punto':
        valor = aPunto(valor);
        break;
      case 'password':
        if (!valor) continue; // si viene vacía no se cambia
        valor = encriptarContrasena(valor);
        break;
      default:
        valor = typeof valor === 'string' ? valor.trim() : valor;
    }

    if (campo.requerido && (valor === null || valor === '')) {
      errores.push(`Falta el campo "${campo.label}"`);
    }
    doc[nombre] = valor;
  }

  return { doc, errores };
}

// Quita la contraseña antes de enviar un usuario al navegador
function limpiar(coleccion, doc) {
  if (coleccion === 'usuarios' && doc) {
    const { contrasena, ...resto } = doc;
    return resto;
  }
  return doc;
}

module.exports = { aObjectId, aPunto, convertirDocumento, limpiar, encriptarContrasena };
