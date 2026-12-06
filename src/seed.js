// Carga datos de prueba en RescateFaunaDB.
// Uso: npm run seed   (OJO: borra los datos que haya en las 14 colecciones)
require('dotenv').config();
const { conectar, cerrar, crearIndices } = require('./db');
const { colecciones } = require('./colecciones');
const { encriptarContrasena } = require('./convertir');
const { recalcularPuntosCriticos } = require('./servicios');
const { especies: catalogoEspecies } = require('./datos/especies');

const punto = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] });
// Rectángulo [oeste, sur, este, norte] como polígono GeoJSON
const caja = (o, s, e, n) => ({ type: 'Polygon', coordinates: [[[o, s], [e, s], [e, n], [o, n], [o, s]]] });
const diasAtras = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);

async function main() {
  const db = await conectar();

  console.log('Borrando datos anteriores...');
  for (const c of Object.keys(colecciones)) await db.collection(c).deleteMany({});
  await crearIndices(db);

  // 4. Áreas de conservación (límites APROXIMADOS, solo para pruebas)
  const areas = [
    { nombre: 'Área de Conservación Guanacaste', siglas: 'ACG', limite: caja(-86.0, 10.6, -85.3, 11.25) },
    { nombre: 'Área de Conservación Tempisque', siglas: 'ACT', limite: caja(-86.0, 9.6, -85.0, 10.6) },
    { nombre: 'Área de Conservación Arenal Tempisque', siglas: 'ACAT', limite: caja(-85.3, 10.2, -84.6, 11.1) },
    { nombre: 'Área de Conservación Arenal Huetar Norte', siglas: 'ACAHN', limite: caja(-84.6, 10.3, -83.9, 11.2) },
    { nombre: 'Área de Conservación Central', siglas: 'ACC', limite: caja(-84.6, 9.75, -83.7, 10.3) },
    { nombre: 'Área de Conservación Tortuguero', siglas: 'ACTo', limite: caja(-83.9, 10.0, -83.3, 11.0) },
    { nombre: 'Área de Conservación La Amistad Caribe', siglas: 'ACLAC', limite: caja(-83.7, 9.3, -82.5, 10.0) },
    { nombre: 'Área de Conservación La Amistad Pacífico', siglas: 'ACLAP', limite: caja(-83.7, 8.9, -82.8, 9.3) },
    { nombre: 'Área de Conservación Pacífico Central', siglas: 'ACOPAC', limite: caja(-84.9, 9.2, -83.7, 9.75) },
    { nombre: 'Área de Conservación Osa', siglas: 'ACOSA', limite: caja(-83.9, 8.0, -82.8, 8.9) },
    { nombre: 'Área de Conservación Marina Isla del Coco', siglas: 'ACMIC', limite: caja(-87.2, 5.4, -86.9, 5.65) }
  ];
  const rArea = await db.collection('areas_conservacion').insertMany(areas);
  const idArea = (siglas) => rArea.insertedIds[areas.findIndex((a) => a.siglas === siglas)];

  // 5. Especies (catálogo en src/datos/especies.js)
  const especies = catalogoEspecies.map((e) => ({ ...e }));
  const rEsp = await db.collection('especies').insertMany(especies);
  const idEsp = (nombre) => rEsp.insertedIds[especies.findIndex((e) => e.nombre_comun === nombre)];

  // 3. Centros de rescate (nombres inventados para pruebas)
  const centros = [
    { nombre: 'Centro de Rescate Los Higuerones', permiso_sinac: 'SINAC-ACC-CR-001', direccion: 'Barva, Heredia', telefono: '2200-1001', grupos_que_recibe: ['mamíferos', 'aves', 'reptiles'], capacidad: 40, ocupacion: 0, area_id: idArea('ACC'), ubicacion: punto(-84.12, 10.03) },
    { nombre: 'Refugio Silvestre Río Celeste', permiso_sinac: 'SINAC-ACAT-CR-014', direccion: 'Bijagua, Upala', telefono: '2200-1002', grupos_que_recibe: ['mamíferos', 'aves'], capacidad: 25, ocupacion: 0, area_id: idArea('ACAT'), ubicacion: punto(-85.05, 10.73) },
    { nombre: 'Centro de Rescate Talamanca Verde', permiso_sinac: 'SINAC-ACLAC-CR-007', direccion: 'Puerto Viejo, Limón', telefono: '2200-1003', grupos_que_recibe: ['mamíferos', 'aves', 'reptiles', 'anfibios'], capacidad: 60, ocupacion: 0, area_id: idArea('ACLAC'), ubicacion: punto(-82.76, 9.65) },
    { nombre: 'Santuario Osa Viva', permiso_sinac: 'SINAC-ACOSA-CR-003', direccion: 'Puerto Jiménez, Golfito', telefono: '2200-1004', grupos_que_recibe: ['mamíferos', 'aves'], capacidad: 30, ocupacion: 0, area_id: idArea('ACOSA'), ubicacion: punto(-83.30, 8.53) },
    { nombre: 'Centro de Rescate Monteverde Nublado', permiso_sinac: 'SINAC-ACAT-CR-021', direccion: 'Monteverde, Puntarenas', telefono: '2200-1005', grupos_que_recibe: ['aves', 'anfibios', 'reptiles'], capacidad: 20, ocupacion: 0, area_id: idArea('ACAT'), ubicacion: punto(-84.82, 10.30) }
  ];
  const rCen = await db.collection('centros_rescate').insertMany(centros);
  const idCen = (i) => rCen.insertedIds[i];

  // 1. Usuarios (contraseña de prueba para todos: demo1234)
  const clave = encriptarContrasena('demo1234');
  const usuarios = [
    // El único administrador. Se puede cambiar en el archivo .env
    { nombre: process.env.ADMIN_NOMBRE || 'Administrador RescateFauna', correo: (process.env.ADMIN_CORREO || 'admin@rescatefauna.cr').toLowerCase(), telefono: '8800-0000', rol: 'administrador' },
    { nombre: 'María Fernández Solís', correo: 'maria.fernandez@correo.cr', telefono: '8800-0001', rol: 'ciudadano' },
    { nombre: 'José Pablo Mora Rojas', correo: 'josepablo.mora@correo.cr', telefono: '8800-0002', rol: 'ciudadano' },
    { nombre: 'Daniela Quesada Vargas', correo: 'daniela.quesada@correo.cr', telefono: '8800-0003', rol: 'voluntario' },
    { nombre: 'Andrés Jiménez Castro', correo: 'andres.jimenez@correo.cr', telefono: '8800-0004', rol: 'voluntario' },
    { nombre: 'Valeria Chaves Ulate', correo: 'valeria.chaves@correo.cr', telefono: '8800-0005', rol: 'voluntario' },
    { nombre: 'Luis Diego Alfaro Brenes', correo: 'luisdiego.alfaro@correo.cr', telefono: '8800-0006', rol: 'voluntario' },
    { nombre: 'Camila Brown Williams', correo: 'camila.brown@correo.cr', telefono: '8800-0007', rol: 'voluntario' },
    { nombre: 'Esteban Navarro Pérez', correo: 'esteban.navarro@correo.cr', telefono: '8800-0008', rol: 'voluntario' },
    { nombre: 'Dra. Sofía Méndez Arias', correo: 'sofia.mendez@correo.cr', telefono: '8800-0009', rol: 'veterinario', centro_id: idCen(0) },
    { nombre: 'Dr. Kevin Campbell Reid', correo: 'kevin.campbell@correo.cr', telefono: '8800-0010', rol: 'veterinario', centro_id: idCen(2) },
    { nombre: 'Funcionario SINAC ACC', correo: 'oficina.acc@correo.cr', telefono: '8800-0011', rol: 'sinac' },
    { nombre: 'Gabriela Rojas Montero', correo: 'gabriela.rojas@correo.cr', telefono: '8800-0012', rol: 'donante' }
  ].map((u) => ({
    ...u,
    contrasena: u.rol === 'administrador' && process.env.ADMIN_CONTRASENA ? encriptarContrasena(process.env.ADMIN_CONTRASENA) : clave,
    fecha_registro: diasAtras(60)
  }));
  const rUsu = await db.collection('usuarios').insertMany(usuarios);
  const idUsu = (i) => rUsu.insertedIds[i];

  // 2. Voluntarios
  const voluntarios = [
    { usuario_id: idUsu(3), disponible: true, dias: ['sábado', 'domingo'], hora_inicio: '07:00', hora_fin: '17:00', tiene_vehiculo: true, tipo_vehiculo: 'carro', capacitaciones: ['primeros auxilios', 'manejo de mamíferos'], ubicacion: punto(-84.08, 9.93) },
    { usuario_id: idUsu(4), disponible: true, dias: ['lunes', 'miércoles', 'viernes'], hora_inicio: '16:00', hora_fin: '21:00', tiene_vehiculo: true, tipo_vehiculo: 'pickup', capacitaciones: ['manejo de reptiles'], ubicacion: punto(-84.09, 9.98) },
    { usuario_id: idUsu(5), disponible: true, dias: ['martes', 'jueves'], hora_inicio: '08:00', hora_fin: '14:00', tiene_vehiculo: false, tipo_vehiculo: 'ninguno', capacitaciones: ['manejo de aves'], ubicacion: punto(-83.92, 9.86) },
    { usuario_id: idUsu(6), disponible: false, dias: ['domingo'], hora_inicio: '06:00', hora_fin: '12:00', tiene_vehiculo: true, tipo_vehiculo: 'moto', capacitaciones: [], ubicacion: punto(-84.21, 10.01) },
    { usuario_id: idUsu(7), disponible: true, dias: ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'], hora_inicio: '07:00', hora_fin: '19:00', tiene_vehiculo: true, tipo_vehiculo: 'carro', capacitaciones: ['primeros auxilios', 'manejo de perezosos'], ubicacion: punto(-82.75, 9.66) },
    { usuario_id: idUsu(8), disponible: true, dias: ['sábado'], hora_inicio: '08:00', hora_fin: '16:00', tiene_vehiculo: true, tipo_vehiculo: 'pickup', capacitaciones: ['manejo de mamíferos'], ubicacion: punto(-83.31, 8.54) }
  ];
  const rVol = await db.collection('voluntarios').insertMany(voluntarios);
  const idVol = (i) => rVol.insertedIds[i];

  // 6. Reportes (algunos en el mismo lugar para generar puntos críticos)
  const reportesBase = [
    { usuario_id: idUsu(1), especie_id: idEsp('Perezoso de dos dedos'), causa: 'atropello', descripcion: 'Perezoso golpeado en la orilla de la carretera, se mueve poco.', direccion_referencia: 'Ruta 32, sector Braulio Carrillo', prioridad: 'alta', estado: 'en centro', centro_id: idCen(0), ubicacion: punto(-83.971, 10.151), fecha_reporte: diasAtras(20) },
    { usuario_id: idUsu(2), especie_id: idEsp('Zarigüeya'), causa: 'atropello', descripcion: 'Zarigüeya atropellada con crías vivas en la bolsa.', direccion_referencia: 'Ruta 32, sector Braulio Carrillo', prioridad: 'alta', estado: 'cerrado', centro_id: idCen(0), ubicacion: punto(-83.968, 10.149), fecha_reporte: diasAtras(45), fecha_cierre: diasAtras(44) },
    { usuario_id: idUsu(1), especie_id: idEsp('Pizote'), causa: 'atropello', descripcion: 'Pizote herido de una pata, se metió al monte.', direccion_referencia: 'Ruta 32, sector Braulio Carrillo', prioridad: 'media', estado: 'pendiente', ubicacion: punto(-83.973, 10.153), fecha_reporte: diasAtras(2) },
    { usuario_id: idUsu(2), especie_id: idEsp('Perezoso de tres dedos'), causa: 'electrocución', descripcion: 'Perezoso cayó de un cable eléctrico, tiene quemaduras en las manos.', direccion_referencia: 'Playa Cocles, Puerto Viejo', prioridad: 'alta', estado: 'en centro', centro_id: idCen(2), ubicacion: punto(-82.731, 9.641), fecha_reporte: diasAtras(75) },
    { usuario_id: idUsu(1), especie_id: idEsp('Mono congo'), causa: 'electrocución', descripcion: 'Mono congo electrocutado en el tendido, está en el suelo.', direccion_referencia: 'Playa Cocles, Puerto Viejo', prioridad: 'alta', estado: 'en traslado', centro_id: idCen(2), ubicacion: punto(-82.728, 9.643), fecha_reporte: diasAtras(1) },
    { usuario_id: idUsu(2), especie_id: idEsp('Perezoso de dos dedos'), causa: 'electrocución', descripcion: 'Perezoso colgando de un cable, parece herido.', direccion_referencia: 'Playa Cocles, Puerto Viejo', prioridad: 'alta', estado: 'asignado', centro_id: idCen(2), ubicacion: punto(-82.733, 9.639), fecha_reporte: diasAtras(0.3) },
    { usuario_id: idUsu(1), especie_id: idEsp('Tucán pico iris'), causa: 'otro', descripcion: 'Tucán chocó contra una ventana y no puede volar.', direccion_referencia: 'Escazú, San Rafael', prioridad: 'media', estado: 'pendiente', ubicacion: punto(-84.14, 9.92), fecha_reporte: diasAtras(0.5) },
    { usuario_id: idUsu(2), especie_id: idEsp('Zarigüeya'), causa: 'ataque de perro', descripcion: 'Un perro atacó a una zarigüeya en el patio de una casa.', direccion_referencia: 'Santo Domingo, Heredia', prioridad: 'media', estado: 'pendiente', ubicacion: punto(-84.09, 9.985), fecha_reporte: diasAtras(0.2) },
    { usuario_id: idUsu(1), especie_id: idEsp('Lapa roja'), causa: 'tenencia ilegal', descripcion: 'Lapa en una jaula pequeña en una casa, con plumas cortadas.', direccion_referencia: 'Puerto Jiménez centro', prioridad: 'media', estado: 'en centro', centro_id: idCen(3), ubicacion: punto(-83.305, 8.535), fecha_reporte: diasAtras(150) },
    { usuario_id: idUsu(2), especie_id: idEsp('Boa'), causa: 'otro', descripcion: 'Boa dentro de una bodega, no está herida pero los vecinos tienen miedo.', direccion_referencia: 'Liberia, barrio Los Ángeles', prioridad: 'baja', estado: 'cerrado', ubicacion: punto(-85.44, 10.63), fecha_reporte: diasAtras(110), fecha_cierre: diasAtras(109) },
    { usuario_id: idUsu(1), especie_id: idEsp('Búho de anteojos'), causa: 'cría huérfana', descripcion: 'Pichón de búho en el suelo, no se ve a los padres.', direccion_referencia: 'Monteverde, Santa Elena', prioridad: 'media', estado: 'en centro', centro_id: idCen(4), ubicacion: punto(-84.825, 10.31), fecha_reporte: diasAtras(10) },
    { usuario_id: idUsu(2), especie_id: idEsp('Iguana verde'), causa: 'atropello', descripcion: 'Iguana golpeada por una moto, tiene la cola lastimada.', direccion_referencia: 'Cartago, Paraíso', prioridad: 'baja', estado: 'pendiente', ubicacion: punto(-83.86, 9.84), fecha_reporte: diasAtras(3) },
    { usuario_id: idUsu(2), especie_id: idEsp('Mono carablanca'), causa: 'electrocución', descripcion: 'Mono carablanca quemado por cables en la calle.', direccion_referencia: 'Playa Cocles, Puerto Viejo', prioridad: 'alta', estado: 'cerrado', centro_id: idCen(2), ubicacion: punto(-82.730, 9.642), fecha_reporte: diasAtras(130), fecha_cierre: diasAtras(120) },
    { usuario_id: idUsu(1), especie_id: idEsp('Rana calzonuda'), causa: 'otro', descripcion: 'Rana dentro de una piscina, no puede salir.', direccion_referencia: 'Sarapiquí, Puerto Viejo', prioridad: 'baja', estado: 'cerrado', ubicacion: punto(-84.01, 10.45), fecha_reporte: diasAtras(95), fecha_cierre: diasAtras(95) },
    { usuario_id: idUsu(2), especie_id: idEsp('Perezoso de tres dedos'), causa: 'ataque de perro', descripcion: 'Perezoso mordido por perros en un potrero.', direccion_referencia: 'Upala, Bijagua', prioridad: 'alta', estado: 'cerrado', centro_id: idCen(1), ubicacion: punto(-85.06, 10.72), fecha_reporte: diasAtras(60), fecha_cierre: diasAtras(50) },
    { usuario_id: idUsu(1), especie_id: idEsp('Zarigüeya'), causa: 'atropello', descripcion: 'Zarigüeya golpeada, se arrastra a la orilla.', direccion_referencia: 'Ruta 32, sector Braulio Carrillo', prioridad: 'media', estado: 'cerrado', centro_id: idCen(0), ubicacion: punto(-83.970, 10.152), fecha_reporte: diasAtras(140), fecha_cierre: diasAtras(139) }
  ];
  const reportes = reportesBase.map((r, i) => ({ codigo: `REP-${String(i + 1).padStart(4, '0')}`, ...r }));
  for (const r of reportes) {
    const area = await db.collection('areas_conservacion').findOne({ limite: { $geoIntersects: { $geometry: r.ubicacion } } });
    r.area_id = area ? area._id : null;
  }
  const rRep = await db.collection('reportes').insertMany(reportes);
  const idRep = (i) => rRep.insertedIds[i];

  // 7. Evidencias
  await db.collection('evidencias').insertMany([
    { reporte_id: idRep(0), tipo: 'foto', url: 'https://ejemplo.com/fotos/rep-0001.jpg', tamano_kb: 820, autor_id: idUsu(1), fecha_subida: diasAtras(20) },
    { reporte_id: idRep(3), tipo: 'foto', url: 'https://ejemplo.com/fotos/rep-0004.jpg', tamano_kb: 1024, autor_id: idUsu(2), fecha_subida: diasAtras(75) },
    { reporte_id: idRep(4), tipo: 'video', url: 'https://ejemplo.com/videos/rep-0005.mp4', tamano_kb: 15360, autor_id: idUsu(1), fecha_subida: diasAtras(1) },
    { reporte_id: idRep(8), tipo: 'foto', url: 'https://ejemplo.com/fotos/rep-0009.jpg', tamano_kb: 640, autor_id: idUsu(1), fecha_subida: diasAtras(150) }
  ]);

  // 8. Traslados
  await db.collection('traslados').insertMany([
    { reporte_id: idRep(0), voluntario_id: idVol(1), centro_id: idCen(0), estado: 'entregado', observaciones: 'Entregado sin complicaciones.', fecha_asignacion: diasAtras(20), historial: [{ estado: 'asignado', fecha: diasAtras(20) }, { estado: 'en camino', fecha: diasAtras(20) }, { estado: 'entregado', fecha: diasAtras(19.9) }] },
    { reporte_id: idRep(3), voluntario_id: idVol(4), centro_id: idCen(2), estado: 'entregado', observaciones: '', fecha_asignacion: diasAtras(75), historial: [{ estado: 'asignado', fecha: diasAtras(75) }, { estado: 'entregado', fecha: diasAtras(74.9) }] },
    { reporte_id: idRep(4), voluntario_id: idVol(4), centro_id: idCen(2), estado: 'en camino', observaciones: 'Lleva guantes y caja de transporte.', fecha_asignacion: diasAtras(1), historial: [{ estado: 'asignado', fecha: diasAtras(1) }, { estado: 'en camino', fecha: diasAtras(0.9) }] },
    { reporte_id: idRep(5), voluntario_id: idVol(4), centro_id: idCen(2), estado: 'asignado', observaciones: '', fecha_asignacion: diasAtras(0.2), historial: [{ estado: 'asignado', fecha: diasAtras(0.2) }] },
    { reporte_id: idRep(8), voluntario_id: idVol(5), centro_id: idCen(3), estado: 'entregado', observaciones: 'Coordinado con el SINAC.', fecha_asignacion: diasAtras(150), historial: [{ estado: 'asignado', fecha: diasAtras(150) }, { estado: 'entregado', fecha: diasAtras(149) }] }
  ]);

  // 9. Pacientes
  const pacientes = [
    { codigo_expediente: 'EXP-2026-0001', reporte_id: idRep(0), especie_id: idEsp('Perezoso de dos dedos'), centro_id: idCen(0), edad: 'adulto', sexo: 'hembra', estado: 'en tratamiento', fecha_ingreso: diasAtras(19) },
    { codigo_expediente: 'EXP-2026-0002', reporte_id: idRep(3), especie_id: idEsp('Perezoso de tres dedos'), centro_id: idCen(2), edad: 'adulto', sexo: 'macho', estado: 'liberado', fecha_ingreso: diasAtras(74), fecha_salida: diasAtras(3) },
    { codigo_expediente: 'EXP-2026-0003', reporte_id: idRep(8), especie_id: idEsp('Lapa roja'), centro_id: idCen(3), edad: 'adulto', sexo: 'desconocido', estado: 'residente permanente', fecha_ingreso: diasAtras(149) },
    { codigo_expediente: 'EXP-2026-0004', reporte_id: idRep(10), especie_id: idEsp('Búho de anteojos'), centro_id: idCen(4), edad: 'cría', sexo: 'desconocido', estado: 'en tratamiento', fecha_ingreso: diasAtras(10) }
  ];
  const rPac = await db.collection('pacientes').insertMany(pacientes);
  const idPac = (i) => rPac.insertedIds[i];
  // Ocupación de cada centro (animales que ya tenían + pacientes de la prueba que siguen adentro)
  const ocupacion = [13, 8, 30, 15, 7];
  for (let i = 0; i < ocupacion.length; i++) {
    await db.collection('centros_rescate').updateOne({ _id: idCen(i) }, { $set: { ocupacion: ocupacion[i] } });
  }

  // 10. Tratamientos
  await db.collection('tratamientos').insertMany([
    { paciente_id: idPac(0), veterinario_id: idUsu(9), tipo: 'ingreso', diagnostico: 'Contusión en el tórax y deshidratación leve.', medicamentos: ['analgésico', 'suero oral'], observaciones: 'Reposo en incubadora.', fecha: diasAtras(19) },
    { paciente_id: idPac(0), veterinario_id: idUsu(9), tipo: 'seguimiento', diagnostico: 'Mejoría, ya se alimenta sola.', medicamentos: ['analgésico'], observaciones: '', fecha: diasAtras(10) },
    { paciente_id: idPac(1), veterinario_id: idUsu(10), tipo: 'ingreso', diagnostico: 'Quemaduras de segundo grado en ambas manos.', medicamentos: ['crema para quemaduras', 'antibiótico'], observaciones: 'Curaciones diarias.', fecha: diasAtras(74) },
    { paciente_id: idPac(1), veterinario_id: idUsu(10), tipo: 'alta', diagnostico: 'Heridas cerradas, buena movilidad.', medicamentos: [], observaciones: 'Apto para liberación.', fecha: diasAtras(4) },
    { paciente_id: idPac(3), veterinario_id: idUsu(9), tipo: 'ingreso', diagnostico: 'Cría sana, bajo peso.', medicamentos: ['vitaminas'], observaciones: 'Alimentación cada 3 horas.', fecha: diasAtras(10) }
  ]);

  // 11. Liberaciones
  await db.collection('liberaciones').insertOne({
    paciente_id: idPac(1), fecha: diasAtras(3), lugar: 'Refugio Gandoca-Manzanillo', ubicacion: punto(-82.65, 9.62),
    condicion: 'Recuperado por completo, trepa sin problema.', autorizacion_sinac: 'SINAC-LIB-2026-0153', responsable_id: idUsu(10)
  });

  // 12. Notificaciones
  await db.collection('notificaciones').insertMany([
    { usuario_id: idUsu(7), reporte_id: idRep(5), tipo: 'nuevo reporte', mensaje: 'Nuevo reporte REP-0006 (electrocución) a 1.9 km de usted.', leida: false, fecha: diasAtras(0.3) },
    { usuario_id: idUsu(2), reporte_id: idRep(5), tipo: 'nuevo reporte', mensaje: 'Recibimos su reporte REP-0006. Gracias por ayudar a la fauna silvestre.', leida: true, fecha: diasAtras(0.3) },
    { usuario_id: idUsu(1), reporte_id: idRep(0), tipo: 'cambio de estado', mensaje: 'Su reporte REP-0001 cambió a "en centro".', leida: true, fecha: diasAtras(19) },
    { usuario_id: idUsu(3), reporte_id: idRep(6), tipo: 'nuevo reporte', mensaje: 'Nuevo reporte REP-0007 (otro) a 6.6 km de usted.', leida: false, fecha: diasAtras(0.5) }
  ]);

  // 13. Donaciones
  await db.collection('donaciones').insertMany([
    { centro_id: idCen(0), usuario_id: idUsu(12), monto: 25000, moneda: 'CRC', metodo: 'SINPE Móvil', comentario: 'Para alimento de los perezosos.', fecha: diasAtras(12) },
    { centro_id: idCen(2), usuario_id: idUsu(12), monto: 50, moneda: 'USD', metodo: 'tarjeta', comentario: '', fecha: diasAtras(8) },
    { centro_id: idCen(3), usuario_id: idUsu(1), monto: 10000, moneda: 'CRC', metodo: 'SINPE Móvil', comentario: '¡Gracias por su trabajo!', fecha: diasAtras(5) },
    { centro_id: idCen(2), usuario_id: idUsu(2), monto: 15000, moneda: 'CRC', metodo: 'transferencia', comentario: '', fecha: diasAtras(2) }
  ]);

  // 14. Puntos críticos: se calculan a partir de los reportes
  const r = await recalcularPuntosCriticos(2);
  console.log(`Puntos críticos detectados: ${r.grupos}`);

  console.log('¡Datos de prueba cargados en RescateFaunaDB!');
  console.log(`Administrador: ${usuarios[0].correo} / ${process.env.ADMIN_CONTRASENA ? '(la contraseña de ADMIN_CONTRASENA en .env)' : 'demo1234'}`);
  console.log('Ciudadano de prueba: maria.fernandez@correo.cr / demo1234 · Voluntaria de prueba: daniela.quesada@correo.cr / demo1234');
  await cerrar();
}

main().catch(async (err) => {
  console.error('Error cargando los datos:', err);
  await cerrar();
  process.exit(1);
});
