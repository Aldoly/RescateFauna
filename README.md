# RescateFauna

Proyecto de DSC101 - Fidélitas

Página para reportar animales silvestres heridos y que los voluntarios y centros de rescate los puedan ayudar. Hecha con Node.js, Express y MongoDB.

## Cómo correrlo

- En Compass abrir _MONGOSH y pegar primero `scripts/Crear_RescateFauna_Compass.js` y después `scripts/Datos_Prueba_Compass.js`
- Luego en la terminal:

```
npm install
copy .env.example .env
npm run dev
```

- Abrir http://localhost:3000

## Usuarios

Contraseña: demo1234

- admin@rescatefauna.cr (administrador)
- maria.fernandez@correo.cr (ciudadano)
- daniela.quesada@correo.cr (voluntario)

## Postman

La colección está en la carpeta `postman`. Primero correr el login del administrador y después lo demás.
