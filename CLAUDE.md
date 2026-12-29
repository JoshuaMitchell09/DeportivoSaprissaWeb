# La Cueva en 3D

Prototipo no oficial de selección de asientos en 3D para el Estadio Ricardo Saprissa. Se incrusta en la página de boletería del club: ellos conservan su página, carrito y cobro.
Responder en español de Costa Rica (voseo). Los textos de la interfaz también van en voseo.

## Archivos
- `index.html`: toda la aplicación (HTML, CSS y un módulo JS). Sin paso de build.
- `tibas.js`: datos de OpenStreetMap (calles, edificios, ríos, zonas verdes y parqueos) en metros, con la cancha en 0,0 y girados para alinearla. Licencia ODbL: no quitar el crédito visible.
- `texturas/`: fotos de zacate, asfalto, concreto, lámina y terreno, reducidas a 512 px (Poly Haven, CC0). Los archivos `-relieve` solo se bajan en pantallas anchas.
- `cueva-embed.js`: cargador para la página anfitriona (iframe + postMessage).
- `ejemplo.html`: página anfitriona de prueba, con el mapa incrustado.
- `prueba-boleteria.html`: club inventado con botones de boletería que abren el mapa por el túnel. No copiar ahí el diseño ni la marca del sitio oficial.
- `entrada.html`: enlace que entra directo por el túnel, sin página previa. Si el navegador bloquea el sonido, muestra un solo botón. `entrada-privada.html` es la misma con la canción privada (no se sube).
- `INTEGRACION.md`: instrucciones para quien administra saprissa.com (Webflow).
- `escudos/`: escudos de los dos equipos, en PNG de 320 px (fuente: FootyLogos.com).
- `README.md`: guía de integración.

## Correrlo
`python3 -m http.server 8000`. Abrir `/index.html` (solo) o `/ejemplo.html` (incrustado). No sirve con `file://` para probar la integración.
Three.js 0.160.0 y addons llegan por import map desde cdn.jsdelivr.net.

## Cómo está armado index.html
- `CAT`: localidades y precios. `blocks`: sectores con sus butacas. `stands`: graderías. Unidades en metros; x = este, z = sur, centro de la cancha en 0,0.
- Sectores: `LETRAS` da la letra oficial de cada uno (`b.l`, lo que ve la gente); `b.n` es el número interno de la clave (`sombra-oeste-7`). Sombra Este son dos zonas: `Sombra Este nivel 1` y `nivel 2`. El Club Morado tiene Platea 1, Platea 2 (324 butacas, dato publicado) y Barra (`b.barra`, banquillos).
- `ojo()` es la altura de los ojos: más alta en la Barra. Si se agrega algo cerca de una tribuna, revisar que no tape la cancha.
- Vista de la butaca: `lente()` usa 69 grados en el lado largo de la pantalla (cámara principal de un celular) y `mira()` apunta al centro exacto de la cancha, con la inclinación calculada según la altura. No abrir más el lente: encoge la cancha desde las filas altas.
- Sol Norte y Sol Sur (`b.libre`): gradería de cemento sin asientos numerados; se paga y se escoge campo al llegar. `seats` ahí son solo puntos para ver la cancha: nunca salen vendidos y la selección va con `libre:true`, `fila:null` y `cantidad`. La gente se sienta sobre la grada (`s.e`, `ojo()`).
- Malla de metal frente a los dos Soles (`MALLA`, `FZ`): dato del dueño del proyecto, tapa la vista a por lo menos las primeras cuatro gradas. La altura (3,3 m) sale de ese dato; confirmarla con el club.
- Recorrido automático: `toma()` recorre los puntos de `TOMA` en bucle; arranca solo 5 s después de la portada y `toMando()` le pasa la cámara a la persona cuando toca; tras 8 s sin tocar, `aSolo()` lo retoma. Si se cambian puntos, revisar que la toma no atraviese techos ni tribunas. Con movimiento reducido no corre.
- Recorrido libre: `explora()` da la cámara, `ANG` los ángulos fijos, `alturaEn()` evita meterse en las tribunas, `corre()` desplaza y `mover()` suaviza. `anda()` cambia de fila o de lugar desde la butaca.
- Etapas (`mode`): load, hero, map, sector, block, lounge (solo palcos), seat, luz, y explorar (recorrido libre). `etapa()` cambia de una a otra, `pose()` da la cámara de cada una y `fly()` anima.
- `pick()` elige asientos juntos; `run()` busca lugares seguidos; `best()` el mejor lugar.
- `carta()` dibuja la vista previa de una butaca; `entrada()` el boleto; `aLuz()` el rayo final.
- Ciudad: `ocup` marca dónde no se construye, `casas` se acomodan a lo largo de cada calle, `piso()` da la altura (cañón del Virilla) y `suelo()` pinta el terreno. En pantallas angostas (`chico`) se dibuja menos.
- `grano()` agrega variación por píxel a un material; con hojas recorta el borde de las copas.
- `conFoto()` aplica una textura de `texturas/` a un material según la posición en el mundo. Solo modula el color que ya tiene; si las fotos no cargan (`listaF`), queda el acabado dibujado por código. `plano:true` para superficies horizontales: es más liviano.
- `cam.near` crece con la altura (en `apply()`): con un valor fijo salen líneas oscuras sobre la cancha desde lejos.
- `sunAt()` calcula la posición del sol en Tibás el 3 de enero; `sunInfo()` revisa si algo tapa el sol o la lluvia.
- `light()` maneja cielo, sol y focos según `mins` (minutos desde medianoche).
- `lam()` da material con reflejo en pantallas anchas (`fino`) y uno liviano en celular; `reflejo()` saca los reflejos del cielo. `ao` (sombreado de esquinas) solo va en `fino` y se apaga solo si los vuelos van lentos.
- Tono: `fin.uniforms.noche`, el umbral del bloom, los palcos, los techos y el resplandor de los focos (`focM`) cambian con la hora dentro de `light()`. De día va neutro; de noche, azul en sombras y cálido en luces.
- `OCASO` es la hora de la toma aérea y del mapa. `sombras()` ajusta la zona que cubre la sombra según la etapa.
- Ojo con los NaN: con suavizado de bordes, un `pow()` de negativo o una normal nula deja cuadros negros en pantalla.
- Se dibuja solo cuando `dirty` es true. Si los vuelos van lentos, se apaga el bloom y baja la resolución.

## Integración
- `Cueva.montar()` incrusta el mapa. `Cueva.boleteria()` lo abre a pantalla completa desde los enlaces de boletería: túnel (sombreador WebGL en un hilo aparte), destello y vuelo de salida. El sitio del club no se modifica.
- `partitura()` toca la música original de la entrada (se genera en el momento; pasa por un limitador). `op.musica` permite un archivo propio.
- La carga del mapa traba el hilo principal unos 4 s: la música del túnel se programa por adelantado y el volumen se fija al arrancar, no con temporizadores.
- `musica/viva-saprissa.mp3`: canción de `entrada.html` y `prueba-boleteria.html`, recortada desde el segundo 10,55 del original; el golpe (`musicaGolpe`) cae en 4,49. El dueño del proyecto indicó el 28 de diciembre de 2026 que tiene permiso para publicarla. No agregar otras canciones sin permiso.
- `musica-privada/`, `prueba-privada.html` y `entrada-privada.html` tienen música con derechos de autor para probar solo en esta computadora. Están en `.gitignore`: no subirlas nunca.
- Con `?entrada=tunel` el mapa se prepara oculto, avisa `cueva:preparado` y espera `cueva:entrar`; `entrarTunel()` hace el vuelo con `salidaP` y `salidaQ`. Si algo falla, la persona siempre tiene que poder llegar a la boletería.
- Entra: `cueva:precios` y `cueva:disponibilidad` ([bloque, fila, asiento]). Sale: `cueva:listo` y `cueva:seleccion`.
- `PERMITIDOS` limita qué dominios pueden incrustarlo. No relajar la revisión de `origin` y `source`.
- El precio que devuelve el mapa es informativo: la boletería debe validarlo.

## Qué es real y qué no
- Reales: precios anunciados para la final del 3 de enero de 2027 y distribución general del mapa oficial.
- Letras y zonas preferenciales: del mapa de localidades de eTicket de 2022; confirmar que sigan iguales. La Barra del Club Morado tiene 72 lugares en el modelo; EcuRed da 165.
- Simulado: disponibilidad. Calles, río y plantas de edificios mapeados: de OpenStreetMap. `vecinos` y `lotes` (bodegas, clínica, lote y parqueos junto al estadio) se ubicaron con fotos aéreas. Las casas entre calles, sus alturas y colores son inventados. Graderías, techos y fachada se modelaron viendo fotos públicas. Aproximado: medidas, numeración de filas y asientos, y sombra. Inventado: interior de los palcos.

## Reglas
- Escudos: se usan los de Saprissa y Cartaginés (`escudos/`). El dueño del proyecto indicó el 28 de diciembre de 2026 que tiene permiso de UNAFUT. No agregar otros logos sin permiso.
- Mantener el aviso de prototipo no oficial mientras el club no lo haga suyo.
- Tomas de dron de TikTok (@david1920_, @javileivas, @dariasfpv, @culturasaprissa y un canal de YouTube): solo sirvieron de referencia. No incluir esos videos ni cuadros de ellos sin permiso de sus autores.
- La cancha va vacía: no poner jugadores, árbitro ni bola.
- El estadio tiene que verse como el real: no agregar elementos, rótulos ni textos que no salgan en fotos. La publicidad de patrocinadores se deja en liso.
- El boleto debe decir MUESTRA y no llevar código de barras ni QR.
- No pedir datos de pago: la compra se hace en la boletería oficial.

## Pendiente
- Probar en celulares reales, sobre todo de gama baja (solo se probó simulado).
- Del club: numeración oficial, disponibilidad en vivo (accesso ShoWare), planos y espacios de la Ley 7600.
- Ideas: toma aérea real con dron en la entrada, y fotos reales de los palcos.
