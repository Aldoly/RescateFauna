use("RescateFaunaDB");

// 1. CREAR LAS 14 COLECCIONES
const colecciones = [
    "usuarios",
    "voluntarios",
    "centros_rescate",
    "areas_conservacion",
    "especies",
    "reportes",
    "evidencias",
    "traslados",
    "pacientes",
    "tratamientos",
    "liberaciones",
    "notificaciones",
    "donaciones",
    "puntos_criticos"
];

const existentes = db.getCollectionNames();

colecciones.forEach(nombre => {
    if (!existentes.includes(nombre)) {
        db.createCollection(nombre);
        print("Coleccion creada: " + nombre);
    } else {
        print("La coleccion ya existe: " + nombre);
    }
});

// 2. CREAR LOS INDICES
// Usuarios
db.usuarios.createIndex(
    { correo: 1 },
    { unique: true, name: "correo_unico" }
);
db.usuarios.createIndex(
    { rol: 1 },
    { name: "por_rol" }
);

// Voluntarios
db.voluntarios.createIndex(
    { ubicacion: "2dsphere" },
    { name: "ubicacion_2dsphere" }
);
db.voluntarios.createIndex(
    { disponible: 1 },
    { name: "por_disponibilidad" }
);

// Centros de rescate
db.centros_rescate.createIndex(
    { ubicacion: "2dsphere" },
    { name: "ubicacion_2dsphere" }
);

// Areas de conservacion
db.areas_conservacion.createIndex(
    { limite: "2dsphere" },
    { name: "limite_2dsphere" }
);
db.areas_conservacion.createIndex(
    { siglas: 1 },
    { unique: true, name: "siglas_unicas" }
);

// Especies
db.especies.createIndex(
    { nombre_comun: "text", nombre_cientifico: "text" },
    { name: "busqueda_texto", default_language: "spanish" }
);

// Reportes
db.reportes.createIndex(
    { ubicacion: "2dsphere" },
    { name: "ubicacion_2dsphere" }
);
db.reportes.createIndex(
    { estado: 1, fecha_reporte: -1 },
    { name: "estado_fecha" }
);
db.reportes.createIndex(
    { causa: 1 },
    { name: "por_causa" }
);

// Evidencias
db.evidencias.createIndex(
    { reporte_id: 1 },
    { name: "por_reporte" }
);

// Traslados
db.traslados.createIndex(
    { reporte_id: 1 },
    { name: "por_reporte" }
);
db.traslados.createIndex(
    { voluntario_id: 1, estado: 1 },
    { name: "voluntario_estado" }
);

// Pacientes
db.pacientes.createIndex(
    { codigo_expediente: 1 },
    { unique: true, sparse: true, name: "expediente_unico" }
);
db.pacientes.createIndex(
    { centro_id: 1, estado: 1 },
    { name: "centro_estado" }
);

// Tratamientos
db.tratamientos.createIndex(
    { paciente_id: 1, fecha: -1 },
    { name: "paciente_fecha" }
);

// Liberaciones
db.liberaciones.createIndex(
    { ubicacion: "2dsphere" },
    { name: "ubicacion_2dsphere" }
);

// Notificaciones
db.notificaciones.createIndex(
    { usuario_id: 1, leida: 1 },
    { name: "usuario_leida" }
);

// Donaciones
db.donaciones.createIndex(
    { centro_id: 1, fecha: -1 },
    { name: "centro_fecha" }
);

// Puntos criticos
db.puntos_criticos.createIndex(
    { ubicacion: "2dsphere" },
    { name: "ubicacion_2dsphere" }
);