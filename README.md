# RescateFauna

Plataforma web para reportar animales silvestres heridos en Costa Rica y coordinar su rescate entre ciudadanos, voluntarios, centros de rescate, veterinarios y el SINAC.

Proyecto del curso **DSC101**, Universidad Fidélitas.

## Tecnologías

- **Frontend:** HTML, CSS y JavaScript (carpeta `public/`), mapas con Leaflet + OpenStreetMap
- **Backend:** Node.js + Express (carpeta `src/`)
- **Base de datos:** MongoDB (`RescateFaunaDB`, 14 colecciones)

## Cómo correr el proyecto

Requisitos: [Node.js](https://nodejs.org) 18 o más reciente y MongoDB 6 o más reciente (local o Atlas).

```bash
# 1. Instalar dependencias
npm install

# 2. Crear el archivo de configuración
copy .env.example .env        # en Windows
# cp .env.example .env        # en Mac/Linux

# 3. Cargar datos de prueba (borra lo que haya en la base)
npm run seed

# (Opcional) Actualizar solo el catálogo de especies, sin borrar nada
npm run especies

# 4. Encender el servidor
npm run dev
```

Abrir **http://localhost:3000** en el navegador.

### El administrador

Solo existe **un administrador**. Sus datos se definen en el archivo `.env` y se crean al correr `npm run seed`:

| Dato | Valor por defecto |
|------|-------------------|
| Nombre | Administrador RescateFauna |
| Correo | `admin@rescatefauna.cr` |
| Contraseña | `demo1234` |

Para cambiarlos, edite `ADMIN_NOMBRE`, `ADMIN_CORREO` y `ADMIN_CONTRASENA` en `.env` y vuelva a correr `npm run seed`. El sistema no deja crear un segundo administrador.

### Otros usuarios de prueba (contraseña `demo1234`)

| Rol | Correo |
|-----|--------|
| Ciudadano (reporta y sigue sus casos) | `maria.fernandez@correo.cr` |
| Voluntario (acepta rescates y hace traslados) | `daniela.quesada@correo.cr` |

Al crear una cuenta, la persona elige si quiere **reportar** o ser **voluntario**.

## Estructura

```
RescateFauna/
├── public/              Página web
│   ├── index.html
│   ├── css/styles.css
│   ├── img/logo.svg
│   └── js/
│       ├── api.js           Llamadas a la API
│       ├── utilidades.js    Funciones de ayuda y mapas
│       ├── formularios.js   Formularios automáticos
│       ├── vistas.js        Pantallas
│       └── app.js           Navegación
├── src/                 Servidor y API
│   ├── server.js
│   ├── db.js                Conexión e índices
│   ├── colecciones.js       Definición de las 14 colecciones
│   ├── convertir.js         Conversión de datos
│   ├── servicios.js         Consultas geoespaciales y lógica
│   ├── seed.js              Datos de prueba
│   └── rutas/
│       ├── crud.js          CRUD de todas las colecciones
│       └── consultas.js     Consultas especiales
├── .env.example
└── package.json
```

## Colecciones

| # | Colección | Qué guarda |
|---|-----------|-----------|
| 1 | usuarios | Cuentas con su rol |
| 2 | voluntarios | Disponibilidad, vehículo y ubicación |
| 3 | centros_rescate | Centros autorizados, capacidad y ubicación |
| 4 | areas_conservacion | Áreas del SINAC con su límite |
| 5 | especies | Catálogo de 49 especies de Costa Rica con colores, tamaño y señas para identificarlas, y cómo manipularlas |
| 6 | reportes | Aviso del ciudadano |
| 7 | evidencias | Fotos y videos |
| 8 | traslados | Quién lleva al animal y a qué centro |
| 9 | pacientes | Expediente del animal |
| 10 | tratamientos | Atenciones veterinarias |
| 11 | liberaciones | Cuándo, dónde y con qué autorización |
| 12 | notificaciones | Avisos a usuarios |
| 13 | donaciones | Aportes a los centros |
| 14 | puntos_criticos | Lugares donde se repiten accidentes |

## API

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/registro` | Crear cuenta |
| POST | `/api/auth/login` | Iniciar sesión (devuelve el token) |
| GET | `/api/auth/yo` | Usuario de la sesión |
| GET | `/api/mi/resumen` | Reportes y avisos del usuario |
| GET | `/api/voluntario/panel` | Rescates cercanos y traslados del voluntario |
| POST | `/api/voluntario/aceptar/:reporteId` | El voluntario acepta un rescate |
| POST | `/api/voluntario/traslados/:id/estado` | Avanza el traslado (en camino, recogido, entregado) |
| POST | `/api/subir` | Sube una foto |
| GET | `/api/:coleccion?q=&campo=` | Listar y buscar |
| GET | `/api/:coleccion/:id` | Obtener uno |
| POST | `/api/:coleccion` | Insertar |
| PUT | `/api/:coleccion/:id` | Actualizar |
| DELETE | `/api/:coleccion/:id` | Eliminar |
| GET | `/api/consultas/area?lat=&lng=` | Área de conservación de un punto (`$geoIntersects`) |
| GET | `/api/consultas/voluntarios-cercanos?lat=&lng=&km=20&limite=5` | Voluntarios más cercanos (`$geoNear`) |
| GET | `/api/consultas/centros-cercanos?lat=&lng=` | Centros con espacio más cercanos |
| GET | `/api/consultas/estadisticas` | Agregaciones para el inicio |
| GET | `/api/consultas/seguimiento/:codigo` | Historial completo de un reporte (`$lookup`) |
| POST | `/api/consultas/puntos-criticos/recalcular` | Agrupa reportes cercanos |
| GET | `/api/consultas/indices` | Índices de cada colección |

## Probar la API con Postman

1. Encienda el servidor (`npm run dev`).
2. En Postman: **Import** → elija `postman/RescateFauna.postman_collection.json`.
3. Ejecute primero **1. Autenticación → Iniciar sesión (administrador)**: el token se guarda solo.
4. Pruebe las carpetas en orden: Inserción, Búsqueda, Consultas geoespaciales, Indexación, Actualizar y eliminar.

## Trabajo en equipo con Git

```bash
git pull                     # antes de empezar, bajar lo último
git add .
git commit -m "Describir el cambio"
git push
```

> Las fotos de fondo vienen de Unsplash (Aleksandar Popovski y Filiz Elaerts) y necesitan internet para verse.
>
> Los límites de las áreas de conservación en `seed.js` son rectángulos aproximados para pruebas, no los límites oficiales del SINAC. Los centros de rescate y las personas de los datos de prueba son inventados.
