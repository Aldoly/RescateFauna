// Datos de prueba para RescateFaunaDB
// Correr DESPUES de Crear_RescateFauna_Compass.js
// En Compass: conectarse a localhost:27017, abrir _MONGOSH y pegar todo este archivo.
// OJO: borra lo que haya en las colecciones y vuelve a cargar los datos de prueba.
// Contraseña de todos los usuarios: demo1234

use("RescateFaunaDB");

(() => {
const punto = (lng, lat) => ({ type: 'Point', coordinates: [lng, lat] });
const caja = (o, s, e, n) => ({ type: 'Polygon', coordinates: [[[o, s], [e, s], [e, n], [o, n], [o, s]]] });
const diasAtras = (d) => new Date(Date.now() - d * 24 * 60 * 60 * 1000);
const NO_TOCAR = 'No le dé comida ni agua.';
const CATALOGO = [{"nombre_comun":"Perezoso de dos dedos","nombre_cientifico":"Choloepus hoffmanni","categoria":"perezoso","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["café","beige"],"tamano":"mediano","senas":["dos garras en las manos","cara clara sin antifaz","nariz rosada"],"indicaciones_manejo":"No lo jale de las garras: puede lastimarlo y puede morder. Si está en el suelo, cúbralo con una toalla y espere al equipo de rescate. No le dé comida ni agua."},
{"nombre_comun":"Perezoso de tres dedos","nombre_cientifico":"Bradypus variegatus","categoria":"perezoso","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["gris","café"],"tamano":"mediano","senas":["tres garras en las manos","antifaz oscuro en los ojos","parece sonreír"],"indicaciones_manejo":"Se estresa mucho. Manténgalo en un lugar tranquilo y no lo jale de las garras. No le dé comida ni agua."},
{"nombre_comun":"Mono congo","nombre_cientifico":"Alouatta palliata","categoria":"mono","grupo":"mamíferos","estado_conservacion":"vulnerable","peligrosa":true,"colores":["negro","café"],"tamano":"grande","senas":["aúlla muy fuerte","pelo dorado en los costados","cola que agarra"],"indicaciones_manejo":"Puede morder. Es de los animales que más se electrocutan en los cables. No lo toque sin guantes gruesos y no se acerque si está consciente. No le dé comida ni agua."},
{"nombre_comun":"Mono carablanca","nombre_cientifico":"Cebus imitator","categoria":"mono","grupo":"mamíferos","estado_conservacion":"vulnerable","peligrosa":true,"colores":["negro","blanco"],"tamano":"mediano","senas":["cara y pecho blancos","cuerpo negro","muy inquieto"],"indicaciones_manejo":"Es ágil y puede morder fuerte. Mantenga distancia y avise al centro. No le dé comida ni agua."},
{"nombre_comun":"Mono ardilla","nombre_cientifico":"Saimiri oerstedii","categoria":"mono","grupo":"mamíferos","estado_conservacion":"vulnerable","peligrosa":false,"colores":["naranja","amarillo","gris"],"tamano":"pequeño","senas":["muy pequeño","cara blanca con boca negra","espalda naranja"],"indicaciones_manejo":"Es pequeño y frágil. Colóquelo en una caja con huecos, en un lugar tibio y oscuro. No le dé comida ni agua."},
{"nombre_comun":"Mono araña","nombre_cientifico":"Ateles geoffroyi","categoria":"mono","grupo":"mamíferos","estado_conservacion":"en peligro","peligrosa":true,"colores":["café","negro","naranja"],"tamano":"grande","senas":["brazos y piernas muy largos","cola muy larga","cara oscura"],"indicaciones_manejo":"Es fuerte y puede morder. No se acerque; vigílelo de lejos hasta que llegue la ayuda. No le dé comida ni agua."},
{"nombre_comun":"Tucán pico iris","nombre_cientifico":"Ramphastos sulfuratus","categoria":"ave","grupo":"aves","estado_conservacion":"casi amenazada","peligrosa":false,"colores":["negro","amarillo","verde"],"tamano":"mediano","senas":["pico grande de colores","pecho amarillo"],"indicaciones_manejo":"Colóquelo en una caja de cartón con huecos, en un lugar oscuro y tranquilo. No le dé comida ni agua."},
{"nombre_comun":"Tucán de Swainson","nombre_cientifico":"Ramphastos ambiguus","categoria":"ave","grupo":"aves","estado_conservacion":"casi amenazada","peligrosa":false,"colores":["negro","amarillo","café"],"tamano":"mediano","senas":["pico grande de dos colores","pecho amarillo"],"indicaciones_manejo":"Colóquelo en una caja de cartón con huecos, en un lugar oscuro y tranquilo. No le dé comida ni agua."},
{"nombre_comun":"Lapa roja","nombre_cientifico":"Ara macao","categoria":"ave","grupo":"aves","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["rojo","amarillo","azul"],"tamano":"grande","senas":["cola larga","pico ganchudo","plumas de muchos colores"],"indicaciones_manejo":"El pico puede causar heridas serias. Si tiene que moverla, use una toalla gruesa. No le dé comida ni agua."},
{"nombre_comun":"Lapa verde","nombre_cientifico":"Ara ambiguus","categoria":"ave","grupo":"aves","estado_conservacion":"en peligro crítico","peligrosa":true,"colores":["verde","rojo","azul"],"tamano":"grande","senas":["cola larga","pico ganchudo","frente roja"],"indicaciones_manejo":"Especie en peligro crítico: repórtela de inmediato. El pico puede causar heridas serias. No le dé comida ni agua."},
{"nombre_comun":"Loro frente blanca","nombre_cientifico":"Amazona albifrons","categoria":"ave","grupo":"aves","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["verde","blanco","rojo"],"tamano":"mediano","senas":["pico ganchudo","frente blanca","cola corta"],"indicaciones_manejo":"Puede picar. Use una toalla y colóquelo en una caja con huecos. No le dé comida ni agua."},
{"nombre_comun":"Búho de anteojos","nombre_cientifico":"Pulsatrix perspicillata","categoria":"ave","grupo":"aves","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["café","blanco","amarillo"],"tamano":"mediano","senas":["ojos grandes amarillos","marcas blancas como anteojos","activo de noche"],"indicaciones_manejo":"Cuidado con las garras. Cúbralo con una toalla y colóquelo en una caja oscura. No le dé comida ni agua."},
{"nombre_comun":"Lechuza común","nombre_cientifico":"Tyto alba","categoria":"ave","grupo":"aves","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["blanco","beige"],"tamano":"mediano","senas":["cara en forma de corazón","activo de noche"],"indicaciones_manejo":"Cuidado con las garras. Cúbrala con una toalla y colóquela en una caja oscura. No le dé comida ni agua."},
{"nombre_comun":"Colibrí","nombre_cientifico":"Amazilia tzacatl","categoria":"ave","grupo":"aves","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["verde","café"],"tamano":"pequeño","senas":["muy pequeño","pico largo y delgado","plumas brillantes"],"indicaciones_manejo":"Es muy frágil. Colóquelo en una caja pequeña con huecos, sin apretarlo, y llame al centro de inmediato."},
{"nombre_comun":"Garza blanca","nombre_cientifico":"Ardea alba","categoria":"ave","grupo":"aves","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["blanco","amarillo"],"tamano":"grande","senas":["patas largas","cuello largo","pico largo y puntiagudo"],"indicaciones_manejo":"El pico es puntiagudo y apunta a los ojos. No se acerque a la cara; si debe moverla, cubra la cabeza con una toalla."},
{"nombre_comun":"Zopilote negro","nombre_cientifico":"Coragyps atratus","categoria":"ave","grupo":"aves","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["negro","gris"],"tamano":"grande","senas":["cabeza sin plumas","pico ganchudo"],"indicaciones_manejo":"Use guantes. Puede vomitar como defensa. Cúbralo con una toalla grande y espere ayuda."},
{"nombre_comun":"Yigüirro","nombre_cientifico":"Turdus grayi","categoria":"ave","grupo":"aves","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["café","beige"],"tamano":"pequeño","senas":["pico amarillento","canta mucho"],"indicaciones_manejo":"Si es un pichón con plumas, puede que los padres estén cerca: obsérvelo de lejos un rato antes de recogerlo. No le dé comida ni agua."},
{"nombre_comun":"Boa","nombre_cientifico":"Boa imperator","categoria":"serpiente","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["café","gris","beige"],"tamano":"grande","senas":["manchas","cuerpo grueso"],"indicaciones_manejo":"No es venenosa, pero muerde y aprieta. Trate toda serpiente como venenosa: no la toque, aleje a niños y mascotas, y vigílela a más de 2 metros."},
{"nombre_comun":"Terciopelo","nombre_cientifico":"Bothrops asper","categoria":"serpiente","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["café","gris","beige","amarillo"],"tamano":"grande","senas":["manchas en forma de triángulo o X","cabeza en forma de flecha"],"indicaciones_manejo":"MUY VENENOSA. No se acerque ni intente atraparla. Aleje a todas las personas y mascotas y vigílela de lejos. Si alguien es mordido, llame al 911 de inmediato."},
{"nombre_comun":"Bocaracá","nombre_cientifico":"Bothriechis schlegelii","categoria":"serpiente","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["amarillo","verde","café"],"tamano":"pequeño","senas":["escamas como pestañas sobre los ojos","cabeza en forma de flecha","enrollada en ramas"],"indicaciones_manejo":"VENENOSA. No la toque ni mueva las ramas donde está. Aléjese y vigílela de lejos. Si alguien es mordido, llame al 911 de inmediato."},
{"nombre_comun":"Coral","nombre_cientifico":"Micrurus nigrocinctus","categoria":"serpiente","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["rojo","negro","amarillo"],"tamano":"pequeño","senas":["anillos de colores"],"indicaciones_manejo":"MUY VENENOSA. Aunque sea pequeña y de colores bonitos, no la toque. Vigílela de lejos. Si alguien es mordido, llame al 911 de inmediato."},
{"nombre_comun":"Mica","nombre_cientifico":"Spilotes pullatus","categoria":"serpiente","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["negro","amarillo"],"tamano":"grande","senas":["franjas o manchas","muy rápida"],"indicaciones_manejo":"No es venenosa, pero es rápida y muerde si se siente atrapada. Trate toda serpiente como venenosa: no la toque y vigílela de lejos."},
{"nombre_comun":"Lora","nombre_cientifico":"Leptophis ahaetulla","categoria":"serpiente","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["verde"],"tamano":"mediano","senas":["cuerpo muy delgado","cabeza alargada"],"indicaciones_manejo":"Se puede confundir con la bocaracá verde, que sí es venenosa. Trate toda serpiente como venenosa: no la toque y vigílela de lejos."},
{"nombre_comun":"Rana calzonuda","nombre_cientifico":"Agalychnis callidryas","categoria":"rana","grupo":"anfibios","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["verde","naranja","azul"],"tamano":"pequeño","senas":["ojos rojos","patas naranjas"],"indicaciones_manejo":"No la toque con las manos secas ni con repelente o crema. Manténgala húmeda y a la sombra."},
{"nombre_comun":"Rana roja venenosa","nombre_cientifico":"Oophaga pumilio","categoria":"rana","grupo":"anfibios","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["rojo","azul"],"tamano":"pequeño","senas":["muy pequeña","patas azules como \"blue jeans\""],"indicaciones_manejo":"Su piel tiene toxinas. No la toque con las manos; si lo hizo, lávese bien y no se toque los ojos ni la boca."},
{"nombre_comun":"Sapo común","nombre_cientifico":"Rhinella horribilis","categoria":"rana","grupo":"anfibios","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["café","beige","gris"],"tamano":"mediano","senas":["piel con verrugas","glándulas grandes detrás de los ojos"],"indicaciones_manejo":"Suelta una sustancia tóxica para perros y gatos. Aleje a las mascotas. Si lo toca, lávese las manos."},
{"nombre_comun":"Iguana verde","nombre_cientifico":"Iguana iguana","categoria":"reptil","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["verde","naranja","gris"],"tamano":"grande","senas":["cresta de picos en la espalda","cola larga con rayas"],"indicaciones_manejo":"Puede dar coletazos, arañar y morder. Sujétela con una toalla sin apretar la cola: se le puede desprender."},
{"nombre_comun":"Garrobo","nombre_cientifico":"Ctenosaura similis","categoria":"reptil","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["gris","negro","café"],"tamano":"grande","senas":["cola con anillos de espinas","bandas oscuras"],"indicaciones_manejo":"Muerde fuerte y da coletazos. Use una toalla gruesa y guantes."},
{"nombre_comun":"Basilisco","nombre_cientifico":"Basiliscus plumifrons","categoria":"reptil","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["verde","azul"],"tamano":"mediano","senas":["crestas en la cabeza y la espalda","corre sobre el agua"],"indicaciones_manejo":"Es muy rápido. Cúbralo con una toalla y colóquelo en una caja con huecos."},
{"nombre_comun":"Cocodrilo","nombre_cientifico":"Crocodylus acutus","categoria":"reptil","grupo":"reptiles","estado_conservacion":"vulnerable","peligrosa":true,"colores":["gris","verde","café"],"tamano":"grande","senas":["hocico largo","vive en ríos o manglares"],"indicaciones_manejo":"MUY PELIGROSO. Aléjese al menos 10 metros y no intente moverlo. Aleje a las personas y avise de inmediato."},
{"nombre_comun":"Caimán","nombre_cientifico":"Caiman crocodilus","categoria":"reptil","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["gris","verde","café"],"tamano":"grande","senas":["hocico ancho y corto","vive en ríos o lagunas"],"indicaciones_manejo":"PELIGROSO. No se acerque ni intente moverlo. Aleje a las personas y avise de inmediato."},
{"nombre_comun":"Tortuga lora","nombre_cientifico":"Lepidochelys olivacea","categoria":"tortuga","grupo":"reptiles","estado_conservacion":"vulnerable","peligrosa":false,"colores":["gris","verde"],"tamano":"grande","senas":["tortuga de mar","aletas en vez de patas"],"indicaciones_manejo":"No la devuelva al mar ni le ponga agua dulce. Manténgala a la sombra, no la voltee y espere al equipo."},
{"nombre_comun":"Tortuga de río","nombre_cientifico":"Kinosternon leucostomum","categoria":"tortuga","grupo":"reptiles","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["café","negro"],"tamano":"pequeño","senas":["caparazón liso y oscuro","vive en ríos o charcos"],"indicaciones_manejo":"Puede morder. Tómela de la parte de atrás del caparazón y colóquela en una caja con un poco de humedad."},
{"nombre_comun":"Ocelote","nombre_cientifico":"Leopardus pardalis","categoria":"felino","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["amarillo","negro","beige"],"tamano":"mediano","senas":["manchas y rayas","cola con anillos"],"indicaciones_manejo":"Es un felino salvaje. No se acerque ni lo acorrale. Aléjese despacio y vigílelo de lejos."},
{"nombre_comun":"Caucel","nombre_cientifico":"Leopardus wiedii","categoria":"felino","grupo":"mamíferos","estado_conservacion":"casi amenazada","peligrosa":true,"colores":["amarillo","negro","beige"],"tamano":"pequeño","senas":["manchas","ojos muy grandes","cola larga"],"indicaciones_manejo":"Es un felino salvaje aunque sea pequeño. No lo toque; vigílelo de lejos."},
{"nombre_comun":"Jaguar","nombre_cientifico":"Panthera onca","categoria":"felino","grupo":"mamíferos","estado_conservacion":"casi amenazada","peligrosa":true,"colores":["amarillo","negro"],"tamano":"grande","senas":["manchas en forma de rosa","cuerpo muy fuerte"],"indicaciones_manejo":"MUY PELIGROSO. No se acerque. Aléjese despacio sin darle la espalda, póngase a salvo y avise de inmediato."},
{"nombre_comun":"Puma","nombre_cientifico":"Puma concolor","categoria":"felino","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["café","beige"],"tamano":"grande","senas":["color parejo sin manchas","cola larga"],"indicaciones_manejo":"MUY PELIGROSO. No se acerque. Aléjese despacio sin darle la espalda, póngase a salvo y avise de inmediato."},
{"nombre_comun":"Yaguarundí","nombre_cientifico":"Herpailurus yagouaroundi","categoria":"felino","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["gris","café","negro"],"tamano":"mediano","senas":["color parejo sin manchas","cuerpo alargado","orejas pequeñas"],"indicaciones_manejo":"Es un felino salvaje. No se acerque ni lo acorrale; vigílelo de lejos."},
{"nombre_comun":"Zarigüeya","nombre_cientifico":"Didelphis marsupialis","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["gris","negro","blanco"],"tamano":"mediano","senas":["cola larga sin pelo","hocico puntiagudo","se hace la muerta"],"indicaciones_manejo":"Si es hembra, revise de lejos si tiene crías en la bolsa: pueden estar vivas. Use guantes. No le dé comida ni agua."},
{"nombre_comun":"Pizote","nombre_cientifico":"Nasua narica","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["café","gris"],"tamano":"mediano","senas":["nariz larga y móvil","cola con anillos levantada"],"indicaciones_manejo":"Tiene garras y colmillos fuertes. No intente atraparlo. No le dé comida ni agua."},
{"nombre_comun":"Mapache","nombre_cientifico":"Procyon lotor","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["gris","negro","blanco"],"tamano":"mediano","senas":["antifaz negro","cola con anillos"],"indicaciones_manejo":"Muerde y araña. No lo toque sin guantes gruesos. No le dé comida ni agua."},
{"nombre_comun":"Armadillo","nombre_cientifico":"Dasypus novemcinctus","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["gris","beige","café"],"tamano":"mediano","senas":["caparazón con bandas","orejas largas"],"indicaciones_manejo":"Use guantes: puede transmitir enfermedades. Colóquelo en una caja firme. No le dé comida ni agua."},
{"nombre_comun":"Puercoespín","nombre_cientifico":"Coendou mexicanus","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["negro","beige"],"tamano":"mediano","senas":["espinas en el cuerpo","cola que agarra"],"indicaciones_manejo":"No lo toque: las espinas se clavan con facilidad. Vigílelo de lejos y aleje a las mascotas."},
{"nombre_comun":"Oso hormiguero (tamandúa)","nombre_cientifico":"Tamandua mexicana","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["beige","negro"],"tamano":"mediano","senas":["hocico largo","mancha negra como chaleco","garras grandes"],"indicaciones_manejo":"Sus garras son muy fuertes. No se acerque al frente; espere al equipo de rescate."},
{"nombre_comun":"Murciélago","nombre_cientifico":"Artibeus jamaicensis","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["café","gris","negro"],"tamano":"pequeño","senas":["alas","vuela de noche"],"indicaciones_manejo":"NUNCA lo toque con las manos sin protección: puede transmitir rabia. Cúbralo con una caja y avise. Si alguien fue mordido o arañado, busque atención médica."},
{"nombre_comun":"Venado cola blanca","nombre_cientifico":"Odocoileus virginianus","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["café","blanco"],"tamano":"grande","senas":["cola blanca por debajo","patas largas"],"indicaciones_manejo":"Puede patear con mucha fuerza. No se acerque por detrás ni lo acorrale."},
{"nombre_comun":"Saíno","nombre_cientifico":"Pecari tajacu","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":true,"colores":["gris","negro"],"tamano":"mediano","senas":["parece un cerdo","collar claro en el cuello"],"indicaciones_manejo":"Tiene colmillos y anda en grupo. Aléjese y vigílelo de lejos."},
{"nombre_comun":"Ardilla","nombre_cientifico":"Sciurus variegatoides","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["gris","café","naranja"],"tamano":"pequeño","senas":["cola peluda","vive en árboles"],"indicaciones_manejo":"Muerde fuerte. Use guantes y colóquela en una caja con huecos. No le dé comida ni agua."},
{"nombre_comun":"Tepezcuintle","nombre_cientifico":"Cuniculus paca","categoria":"mamifero","grupo":"mamíferos","estado_conservacion":"preocupación menor","peligrosa":false,"colores":["café","blanco"],"tamano":"mediano","senas":["filas de puntos blancos","sin cola"],"indicaciones_manejo":"Puede morder. Cúbralo con una toalla y colóquelo en una caja firme. No le dé comida ni agua."}];

  print('Borrando datos anteriores...');
  for (const c of ["usuarios","voluntarios","centros_rescate","areas_conservacion","especies","reportes","evidencias","traslados","pacientes","tratamientos","liberaciones","notificaciones","donaciones","puntos_criticos"]) db.getCollection(c).deleteMany({});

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
  const rArea = db.getCollection('areas_conservacion').insertMany(areas);
  const idArea = (siglas) => rArea.insertedIds[areas.findIndex((a) => a.siglas === siglas)];

  // 5. Especies (catálogo en src/datos/especies.js)
  const especies = CATALOGO;
  const rEsp = db.getCollection('especies').insertMany(especies);
  const idEsp = (nombre) => rEsp.insertedIds[especies.findIndex((e) => e.nombre_comun === nombre)];

  // 3. Centros de rescate (nombres inventados para pruebas)
  const centros = [
    { nombre: 'Centro de Rescate Los Higuerones', permiso_sinac: 'SINAC-ACC-CR-001', direccion: 'Barva, Heredia', telefono: '2200-1001', grupos_que_recibe: ['mamíferos', 'aves', 'reptiles'], capacidad: 40, ocupacion: 0, area_id: idArea('ACC'), ubicacion: punto(-84.12, 10.03) },
    { nombre: 'Refugio Silvestre Río Celeste', permiso_sinac: 'SINAC-ACAT-CR-014', direccion: 'Bijagua, Upala', telefono: '2200-1002', grupos_que_recibe: ['mamíferos', 'aves'], capacidad: 25, ocupacion: 0, area_id: idArea('ACAT'), ubicacion: punto(-85.05, 10.73) },
    { nombre: 'Centro de Rescate Talamanca Verde', permiso_sinac: 'SINAC-ACLAC-CR-007', direccion: 'Puerto Viejo, Limón', telefono: '2200-1003', grupos_que_recibe: ['mamíferos', 'aves', 'reptiles', 'anfibios'], capacidad: 60, ocupacion: 0, area_id: idArea('ACLAC'), ubicacion: punto(-82.76, 9.65) },
    { nombre: 'Santuario Osa Viva', permiso_sinac: 'SINAC-ACOSA-CR-003', direccion: 'Puerto Jiménez, Golfito', telefono: '2200-1004', grupos_que_recibe: ['mamíferos', 'aves'], capacidad: 30, ocupacion: 0, area_id: idArea('ACOSA'), ubicacion: punto(-83.30, 8.53) },
    { nombre: 'Centro de Rescate Monteverde Nublado', permiso_sinac: 'SINAC-ACAT-CR-021', direccion: 'Monteverde, Puntarenas', telefono: '2200-1005', grupos_que_recibe: ['aves', 'anfibios', 'reptiles'], capacidad: 20, ocupacion: 0, area_id: idArea('ACAT'), ubicacion: punto(-84.82, 10.30) }
  ];
  const rCen = db.getCollection('centros_rescate').insertMany(centros);
  const idCen = (i) => rCen.insertedIds[i];

  // 1. Usuarios (contraseña de prueba para todos: demo1234)
  const clave = "1ed5046da5ab2bf0b99d5caea91269cf:9462226560fb02c34fe438d3764bbfd2b80e3066c205add23837453f7e3a760ee68a57d1025ec0d22bf69bcedcd29e6a8f6c6f97e6e2e3ba2d7ef9fc4dcb1294";
  const usuarios = [
    // El único administrador. Se puede cambiar en el archivo .env
    { nombre: 'Administrador RescateFauna', correo: 'admin@rescatefauna.cr', telefono: '8800-0000', rol: 'administrador' },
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
    contrasena: clave,
    fecha_registro: diasAtras(60)
  }));
  const rUsu = db.getCollection('usuarios').insertMany(usuarios);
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
  const rVol = db.getCollection('voluntarios').insertMany(voluntarios);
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
    const area = db.getCollection('areas_conservacion').findOne({ limite: { $geoIntersects: { $geometry: r.ubicacion } } });
    r.area_id = area ? area._id : null;
  }
  const rRep = db.getCollection('reportes').insertMany(reportes);
  const idRep = (i) => rRep.insertedIds[i];

  // 7. Evidencias
  db.getCollection('evidencias').insertMany([
    { reporte_id: idRep(0), tipo: 'foto', url: 'https://ejemplo.com/fotos/rep-0001.jpg', tamano_kb: 820, autor_id: idUsu(1), fecha_subida: diasAtras(20) },
    { reporte_id: idRep(3), tipo: 'foto', url: 'https://ejemplo.com/fotos/rep-0004.jpg', tamano_kb: 1024, autor_id: idUsu(2), fecha_subida: diasAtras(75) },
    { reporte_id: idRep(4), tipo: 'video', url: 'https://ejemplo.com/videos/rep-0005.mp4', tamano_kb: 15360, autor_id: idUsu(1), fecha_subida: diasAtras(1) },
    { reporte_id: idRep(8), tipo: 'foto', url: 'https://ejemplo.com/fotos/rep-0009.jpg', tamano_kb: 640, autor_id: idUsu(1), fecha_subida: diasAtras(150) }
  ]);

  // 8. Traslados
  db.getCollection('traslados').insertMany([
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
  const rPac = db.getCollection('pacientes').insertMany(pacientes);
  const idPac = (i) => rPac.insertedIds[i];
  // Ocupación de cada centro (animales que ya tenían + pacientes de la prueba que siguen adentro)
  const ocupacion = [13, 8, 30, 15, 7];
  for (let i = 0; i < ocupacion.length; i++) {
    db.getCollection('centros_rescate').updateOne({ _id: idCen(i) }, { $set: { ocupacion: ocupacion[i] } });
  }

  // 10. Tratamientos
  db.getCollection('tratamientos').insertMany([
    { paciente_id: idPac(0), veterinario_id: idUsu(9), tipo: 'ingreso', diagnostico: 'Contusión en el tórax y deshidratación leve.', medicamentos: ['analgésico', 'suero oral'], observaciones: 'Reposo en incubadora.', fecha: diasAtras(19) },
    { paciente_id: idPac(0), veterinario_id: idUsu(9), tipo: 'seguimiento', diagnostico: 'Mejoría, ya se alimenta sola.', medicamentos: ['analgésico'], observaciones: '', fecha: diasAtras(10) },
    { paciente_id: idPac(1), veterinario_id: idUsu(10), tipo: 'ingreso', diagnostico: 'Quemaduras de segundo grado en ambas manos.', medicamentos: ['crema para quemaduras', 'antibiótico'], observaciones: 'Curaciones diarias.', fecha: diasAtras(74) },
    { paciente_id: idPac(1), veterinario_id: idUsu(10), tipo: 'alta', diagnostico: 'Heridas cerradas, buena movilidad.', medicamentos: [], observaciones: 'Apto para liberación.', fecha: diasAtras(4) },
    { paciente_id: idPac(3), veterinario_id: idUsu(9), tipo: 'ingreso', diagnostico: 'Cría sana, bajo peso.', medicamentos: ['vitaminas'], observaciones: 'Alimentación cada 3 horas.', fecha: diasAtras(10) }
  ]);

  // 11. Liberaciones
  db.getCollection('liberaciones').insertOne({
    paciente_id: idPac(1), fecha: diasAtras(3), lugar: 'Refugio Gandoca-Manzanillo', ubicacion: punto(-82.65, 9.62),
    condicion: 'Recuperado por completo, trepa sin problema.', autorizacion_sinac: 'SINAC-LIB-2026-0153', responsable_id: idUsu(10)
  });

  // 12. Notificaciones
  db.getCollection('notificaciones').insertMany([
    { usuario_id: idUsu(7), reporte_id: idRep(5), tipo: 'nuevo reporte', mensaje: 'Nuevo reporte REP-0006 (electrocución) a 1.9 km de usted.', leida: false, fecha: diasAtras(0.3) },
    { usuario_id: idUsu(2), reporte_id: idRep(5), tipo: 'nuevo reporte', mensaje: 'Recibimos su reporte REP-0006. Gracias por ayudar a la fauna silvestre.', leida: true, fecha: diasAtras(0.3) },
    { usuario_id: idUsu(1), reporte_id: idRep(0), tipo: 'cambio de estado', mensaje: 'Su reporte REP-0001 cambió a "en centro".', leida: true, fecha: diasAtras(19) },
    { usuario_id: idUsu(3), reporte_id: idRep(6), tipo: 'nuevo reporte', mensaje: 'Nuevo reporte REP-0007 (otro) a 6.6 km de usted.', leida: false, fecha: diasAtras(0.5) }
  ]);

  // 13. Donaciones
  db.getCollection('donaciones').insertMany([
    { centro_id: idCen(0), usuario_id: idUsu(12), monto: 25000, moneda: 'CRC', metodo: 'SINPE Móvil', comentario: 'Para alimento de los perezosos.', fecha: diasAtras(12) },
    { centro_id: idCen(2), usuario_id: idUsu(12), monto: 50, moneda: 'USD', metodo: 'transferencia', comentario: '', fecha: diasAtras(8) },
    { centro_id: idCen(3), usuario_id: idUsu(1), monto: 10000, moneda: 'CRC', metodo: 'SINPE Móvil', comentario: '¡Gracias por su trabajo!', fecha: diasAtras(5) },
    { centro_id: idCen(2), usuario_id: idUsu(2), monto: 15000, moneda: 'CRC', metodo: 'transferencia', comentario: '', fecha: diasAtras(2) }
  ]);


  // 14. Puntos críticos: lugares (aprox. 1 km) con 2 o más reportes de la misma causa
  const grupos = db.reportes.aggregate([
    { $match: { ubicacion: { $ne: null } } },
    { $group: {
      _id: { causa: '$causa',
        lng: { $round: [{ $arrayElemAt: ['$ubicacion.coordinates', 0] }, 2] },
        lat: { $round: [{ $arrayElemAt: ['$ubicacion.coordinates', 1] }, 2] } },
      cantidad: { $sum: 1 }, ultima_fecha: { $max: '$fecha_reporte' },
      especie_id: { $first: '$especie_id' }, referencia: { $first: '$direccion_referencia' } } },
    { $match: { cantidad: { $gte: 2 } } }
  ]).toArray();
  grupos.forEach((g) => db.puntos_criticos.insertOne({
    nombre: g.referencia, causa: g._id.causa, especie_id: g.especie_id, cantidad_reportes: g.cantidad,
    ultima_fecha: g.ultima_fecha, ubicacion: punto(g._id.lng, g._id.lat)
  }));

  print('Datos de prueba cargados. Usuarios: admin@rescatefauna.cr, maria.fernandez@correo.cr y daniela.quesada@correo.cr (contraseña demo1234)');
})();
