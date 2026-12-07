# RescateFauna

Proyecto del curso DSC101 - Universidad Fidélitas.

Es una página web para reportar animales silvestres heridos en Costa Rica y coordinar el rescate entre ciudadanos, voluntarios y centros de rescate. Está hecha con Node.js, Express y MongoDB.

## Para correrlo

Hay que tener instalado Node.js, MongoDB y MongoDB Compass.

1. Crear la base de datos: en Compass conectarse a `localhost:27017`, abrir la consola de abajo (_MONGOSH) y pegar lo que está en `scripts/Crear_RescateFauna_Compass.js`. Eso crea la base RescateFaunaDB con las 14 colecciones y los índices.

2. En la terminal, dentro de la carpeta del proyecto:

```
npm install
copy .env.example .env
npm run especies
npm run dev
```

3. Abrir http://localhost:3000

`npm run especies` es para cargar las especies de animales.

## Usuarios para probar

La contraseña de todos es demo1234

- Administrador: admin@rescatefauna.cr
- Ciudadano: maria.fernandez@correo.cr
- Voluntario: daniela.quesada@correo.cr

Solo puede haber un administrador. Cuando alguien se registra en la página escoge si es ciudadano o voluntario.

## Carpetas

- `public` - la página (html, css y js)
- `scripts` - script para crear la base en Compass
- `postman` - colección para probar la API
- `src/config` - conexión a Mongo
- `src/models` - las colecciones
- `src/controllers` - lógica de cada colección
- `src/routes` - rutas de la API
- `src/services` - consultas por ubicación, notificaciones, etc.
- `src/middleware` - inicio de sesión y permisos

## Colecciones

usuarios, voluntarios, centros_rescate, areas_conservacion, especies, reportes, evidencias, traslados, pacientes, tratamientos, liberaciones, notificaciones, donaciones y puntos_criticos.

## Postman

En Postman: Import y escoger el archivo de la carpeta `postman`. Primero correr "Iniciar sesión (administrador)" para que se guarde el token y después las demás en orden.

## Git

Antes de trabajar hacer `git pull`. Para subir cambios:

```
git add .
git commit -m "lo que se cambió"
git push
```
