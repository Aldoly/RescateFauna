// Definición de las 14 colecciones de RescateFaunaDB.
// Cada colección tiene sus campos con el tipo de dato, así el backend
// sabe cómo convertir los datos y el frontend sabe qué formulario mostrar.
//
// Tipos de campo:
//   texto, textarea, numero, fecha, booleano, select, lista,
//   ref (referencia a otra colección), punto (ubicación GeoJSON), poligono

const CAUSAS = ['atropello', 'electrocución', 'ataque de perro', 'cacería', 'tenencia ilegal', 'enfermedad', 'cría huérfana', 'otro'];
const GRUPOS = ['mamíferos', 'aves', 'reptiles', 'anfibios'];
const CATEGORIAS = ['perezoso', 'mono', 'ave', 'serpiente', 'rana', 'reptil', 'tortuga', 'felino', 'mamifero'];
// Cómo se muestran los tipos de animal, ordenados por clase
const ETIQUETAS_TIPO = {
  perezoso: 'Perezoso', mono: 'Mono', felino: 'Felino (gato salvaje)', mamifero: 'Otro mamífero',
  ave: 'Ave', serpiente: 'Serpiente', reptil: 'Lagartija, iguana o cocodrilo', tortuga: 'Tortuga', rana: 'Rana o sapo'
};
// El reporte solo pide la clase del animal
const ETIQUETAS_GRUPO = { 'mamíferos': 'Mamíferos', aves: 'Aves', reptiles: 'Reptiles', anfibios: 'Anfibios' };
const GRUPOS_TIPO = {
  Mamíferos: ['perezoso', 'mono', 'felino', 'mamifero'],
  Aves: ['ave'],
  Reptiles: ['serpiente', 'reptil', 'tortuga'],
  Anfibios: ['rana']
};

const colecciones = {
  usuarios: {
    titulo: 'Usuarios',
    icono: 'usuarios',
    etiqueta: 'nombre',
    campos: {
      nombre: { tipo: 'texto', label: 'Nombre completo', requerido: true },
      correo: { tipo: 'texto', label: 'Correo electrónico', requerido: true },
      telefono: { tipo: 'texto', label: 'Teléfono' },
      contrasena: { tipo: 'password', label: 'Contraseña', oculto: true },
      rol: { tipo: 'select', label: 'Rol', opciones: ['ciudadano', 'voluntario', 'veterinario', 'centro de rescate', 'donante', 'sinac', 'administrador'], requerido: true },
      centro_id: { tipo: 'ref', ref: 'centros_rescate', label: 'Centro (si trabaja en uno)' },
      fecha_registro: { tipo: 'fecha', label: 'Fecha de registro', auto: true }
    }
  },

  voluntarios: {
    titulo: 'Voluntarios',
    icono: 'voluntarios',
    etiqueta: 'usuario_id',
    campos: {
      usuario_id: { tipo: 'ref', ref: 'usuarios', label: 'Usuario', requerido: true },
      disponible: { tipo: 'booleano', label: 'Disponible' },
      dias: { tipo: 'lista', label: 'Días disponibles (separados por coma)' },
      hora_inicio: { tipo: 'texto', label: 'Hora inicio', placeholder: '08:00' },
      hora_fin: { tipo: 'texto', label: 'Hora fin', placeholder: '17:00' },
      tiene_vehiculo: { tipo: 'booleano', label: 'Tiene vehículo' },
      tipo_vehiculo: { tipo: 'select', label: 'Tipo de vehículo', opciones: ['ninguno', 'carro', 'moto', 'pickup'] },
      capacitaciones: { tipo: 'lista', label: 'Capacitaciones (separadas por coma)' },
      ubicacion: { tipo: 'punto', label: 'Ubicación', requerido: true }
    }
  },

  centros_rescate: {
    titulo: 'Centros de rescate',
    icono: 'centros',
    etiqueta: 'nombre',
    campos: {
      nombre: { tipo: 'texto', label: 'Nombre', requerido: true },
      permiso_sinac: { tipo: 'texto', label: 'Permiso SINAC' },
      direccion: { tipo: 'texto', label: 'Dirección' },
      telefono: { tipo: 'texto', label: 'Teléfono' },
      grupos_que_recibe: { tipo: 'lista', label: 'Grupos que recibe (separados por coma)', sugerencias: GRUPOS },
      capacidad: { tipo: 'numero', label: 'Capacidad máxima' },
      ocupacion: { tipo: 'numero', label: 'Animales actualmente' },
      area_id: { tipo: 'ref', ref: 'areas_conservacion', label: 'Área de conservación' },
      ubicacion: { tipo: 'punto', label: 'Ubicación', requerido: true }
    }
  },

  areas_conservacion: {
    titulo: 'Áreas de conservación',
    icono: 'areas',
    etiqueta: 'siglas',
    campos: {
      nombre: { tipo: 'texto', label: 'Nombre', requerido: true },
      siglas: { tipo: 'texto', label: 'Siglas', requerido: true },
      telefono: { tipo: 'texto', label: 'Teléfono de la oficina' },
      limite: { tipo: 'poligono', label: 'Límite en el mapa', oculto: true }
    }
  },

  especies: {
    titulo: 'Especies',
    icono: 'especies',
    etiqueta: 'nombre_comun',
    campos: {
      nombre_comun: { tipo: 'texto', label: 'Nombre común', requerido: true },
      nombre_cientifico: { tipo: 'texto', label: 'Nombre científico' },
      grupo: { tipo: 'select', label: 'Grupo', opciones: GRUPOS },
      categoria: { tipo: 'select', label: 'Tipo de animal (para la guía)', opciones: CATEGORIAS, etiquetas: ETIQUETAS_TIPO, grupos: GRUPOS_TIPO },
      colores: { tipo: 'lista', label: 'Colores (separados por coma)' },
      tamano: { tipo: 'select', label: 'Tamaño', opciones: ['pequeño', 'mediano', 'grande'] },
      senas: { tipo: 'lista', label: 'Señas para reconocerlo (separadas por coma)' },
      estado_conservacion: { tipo: 'select', label: 'Estado de conservación', opciones: ['preocupación menor', 'casi amenazada', 'vulnerable', 'en peligro', 'en peligro crítico'] },
      peligrosa: { tipo: 'booleano', label: 'Puede ser peligrosa' },
      indicaciones_manejo: { tipo: 'textarea', label: 'Cómo manipularla (indicaciones de seguridad)' }
    }
  },

  reportes: {
    titulo: 'Reportes',
    icono: 'reportes',
    etiqueta: 'codigo',
    campos: {
      codigo: { tipo: 'texto', label: 'Código', auto: true },
      usuario_id: { tipo: 'ref', ref: 'usuarios', label: 'Reportado por' },
      especie_id: { tipo: 'ref', ref: 'especies', label: 'Especie' },
      tipo_animal: { tipo: 'select', label: 'Tipo de animal', opciones: GRUPOS, etiquetas: ETIQUETAS_GRUPO },
      causa: { tipo: 'select', label: 'Causa', opciones: CAUSAS, requerido: true },
      causa_detalle: { tipo: 'texto', label: 'Otra causa (explique)' },
      descripcion: { tipo: 'textarea', label: '¿Cómo está el animal?', requerido: true },
      que_paso: { tipo: 'textarea', label: '¿Qué pasó?' },
      direccion_referencia: { tipo: 'texto', label: 'Señas del lugar' },
      foto_url: { tipo: 'foto', label: 'Foto del animal' },
      prioridad: { tipo: 'select', label: 'Prioridad', opciones: ['alta', 'media', 'baja'] },
      estado: { tipo: 'select', label: 'Estado', opciones: ['pendiente', 'asignado', 'en traslado', 'en centro', 'cerrado'] },
      centro_id: { tipo: 'ref', ref: 'centros_rescate', label: 'Centro asignado' },
      area_id: { tipo: 'ref', ref: 'areas_conservacion', label: 'Área de conservación', auto: true },
      ubicacion: { tipo: 'punto', label: 'Ubicación', requerido: true },
      fecha_reporte: { tipo: 'fecha', label: 'Fecha del reporte', auto: true },
      fecha_cierre: { tipo: 'fecha', label: 'Fecha de cierre' }
    }
  },

  evidencias: {
    titulo: 'Evidencias',
    icono: 'evidencias',
    etiqueta: 'url',
    campos: {
      reporte_id: { tipo: 'ref', ref: 'reportes', label: 'Reporte' },
      paciente_id: { tipo: 'ref', ref: 'pacientes', label: 'Paciente' },
      tipo: { tipo: 'select', label: 'Tipo', opciones: ['foto', 'video'] },
      url: { tipo: 'foto', label: 'Foto o link del archivo', requerido: true },
      tamano_kb: { tipo: 'numero', label: 'Tamaño (KB)' },
      autor_id: { tipo: 'ref', ref: 'usuarios', label: 'Autor' },
      fecha_subida: { tipo: 'fecha', label: 'Fecha de subida', auto: true }
    }
  },

  traslados: {
    titulo: 'Traslados',
    icono: 'traslados',
    etiqueta: 'estado',
    campos: {
      reporte_id: { tipo: 'ref', ref: 'reportes', label: 'Reporte', requerido: true },
      voluntario_id: { tipo: 'ref', ref: 'voluntarios', label: 'Voluntario', requerido: true },
      centro_id: { tipo: 'ref', ref: 'centros_rescate', label: 'Centro de destino', requerido: true },
      estado: { tipo: 'select', label: 'Estado', opciones: ['asignado', 'en camino', 'recogido', 'entregado', 'cancelado'] },
      observaciones: { tipo: 'textarea', label: 'Observaciones' },
      fecha_asignacion: { tipo: 'fecha', label: 'Fecha de asignación', auto: true },
      historial: { tipo: 'historial', label: 'Historial de estados', auto: true }
    }
  },

  pacientes: {
    titulo: 'Pacientes',
    icono: 'pacientes',
    etiqueta: 'codigo_expediente',
    campos: {
      codigo_expediente: { tipo: 'texto', label: 'Código de expediente', auto: true },
      reporte_id: { tipo: 'ref', ref: 'reportes', label: 'Reporte de origen' },
      especie_id: { tipo: 'ref', ref: 'especies', label: 'Especie', requerido: true },
      centro_id: { tipo: 'ref', ref: 'centros_rescate', label: 'Centro', requerido: true },
      edad: { tipo: 'select', label: 'Edad', opciones: ['cría', 'juvenil', 'adulto'] },
      sexo: { tipo: 'select', label: 'Sexo', opciones: ['macho', 'hembra', 'desconocido'] },
      estado: { tipo: 'select', label: 'Estado', opciones: ['en tratamiento', 'recuperado', 'liberado', 'fallecido', 'residente permanente'] },
      fecha_ingreso: { tipo: 'fecha', label: 'Fecha de ingreso' },
      fecha_salida: { tipo: 'fecha', label: 'Fecha de salida' }
    }
  },

  tratamientos: {
    titulo: 'Tratamientos',
    icono: 'tratamientos',
    etiqueta: 'diagnostico',
    campos: {
      paciente_id: { tipo: 'ref', ref: 'pacientes', label: 'Paciente', requerido: true },
      veterinario_id: { tipo: 'ref', ref: 'usuarios', label: 'Veterinario' },
      tipo: { tipo: 'select', label: 'Tipo de atención', opciones: ['ingreso', 'seguimiento', 'cirugía', 'alta'] },
      diagnostico: { tipo: 'textarea', label: 'Diagnóstico', requerido: true },
      medicamentos: { tipo: 'lista', label: 'Medicamentos (separados por coma)' },
      observaciones: { tipo: 'textarea', label: 'Observaciones' },
      fecha: { tipo: 'fecha', label: 'Fecha' }
    }
  },

  liberaciones: {
    titulo: 'Liberaciones',
    icono: 'liberaciones',
    etiqueta: 'lugar',
    campos: {
      paciente_id: { tipo: 'ref', ref: 'pacientes', label: 'Paciente', requerido: true },
      fecha: { tipo: 'fecha', label: 'Fecha de liberación' },
      lugar: { tipo: 'texto', label: 'Lugar', requerido: true, ayuda: 'Se llena solo al escoger la ubicación en el mapa; puede cambiarlo.' },
      ubicacion: { tipo: 'punto', label: 'Ubicación' },
      condicion: { tipo: 'textarea', label: 'Condición del animal' },
      autorizacion_sinac: { tipo: 'texto', label: 'N.º de autorización SINAC', sugerir: true,
        ayuda: 'Es el número del permiso que da el SINAC para liberar al animal. Si no lo tiene a mano, use "Sugerir número" para generar uno con el formato del sistema.' },
      responsable_id: { tipo: 'ref', ref: 'usuarios', label: 'Responsable' }
    }
  },

  notificaciones: {
    titulo: 'Notificaciones',
    icono: 'notificaciones',
    etiqueta: 'mensaje',
    campos: {
      usuario_id: { tipo: 'ref', ref: 'usuarios', label: 'Para', requerido: true },
      reporte_id: { tipo: 'ref', ref: 'reportes', label: 'Reporte' },
      tipo: { tipo: 'select', label: 'Tipo', opciones: ['nuevo reporte', 'cambio de estado', 'traslado', 'general'] },
      mensaje: { tipo: 'textarea', label: 'Mensaje', requerido: true },
      leida: { tipo: 'booleano', label: 'Leída' },
      fecha: { tipo: 'fecha', label: 'Fecha', auto: true }
    }
  },

  donaciones: {
    titulo: 'Donaciones',
    icono: 'donaciones',
    etiqueta: 'monto',
    campos: {
      centro_id: { tipo: 'ref', ref: 'centros_rescate', label: 'Centro que recibe', requerido: true },
      usuario_id: { tipo: 'ref', ref: 'usuarios', label: 'Donante' },
      monto: { tipo: 'numero', label: 'Monto', requerido: true },
      moneda: { tipo: 'select', label: 'Moneda', opciones: ['CRC', 'USD'] },
      metodo: { tipo: 'select', label: 'Método', opciones: ['SINPE Móvil', 'transferencia', 'tarjeta', 'efectivo'] },
      referencia: { tipo: 'texto', label: 'N.º de comprobante' },
      anonima: { tipo: 'booleano', label: 'Donación anónima' },
      comentario: { tipo: 'textarea', label: 'Comentario' },
      fecha: { tipo: 'fecha', label: 'Fecha', auto: true }
    }
  },

  puntos_criticos: {
    titulo: 'Puntos críticos',
    icono: 'alerta',
    etiqueta: 'nombre',
    campos: {
      nombre: { tipo: 'texto', label: 'Nombre del lugar', requerido: true },
      causa: { tipo: 'select', label: 'Causa principal', opciones: CAUSAS },
      especie_id: { tipo: 'ref', ref: 'especies', label: 'Especie más afectada' },
      cantidad_reportes: { tipo: 'numero', label: 'Cantidad de reportes' },
      ultima_fecha: { tipo: 'fecha', label: 'Último reporte' },
      ubicacion: { tipo: 'punto', label: 'Ubicación', requerido: true }
    }
  }
};

module.exports = { colecciones, CAUSAS, GRUPOS, CATEGORIAS, GRUPOS_TIPO };