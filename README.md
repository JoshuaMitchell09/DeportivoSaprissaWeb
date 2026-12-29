# La Cueva en 3D: cómo integrarlo

- `index.html`: el mapa 3D. Funciona solo o incrustado.
- `escudos/`: escudos de los equipos. Tiene que ir junto a `index.html`.
- `tibas.js`: datos del barrio. También va junto a `index.html`.
- `texturas/`: fotos de materiales. También va junto a `index.html`.
- `cueva-embed.js`: lo que la boletería agrega a su página.
- `ejemplo.html`: página anfitriona de prueba, con un carrito de mentira.
- `prueba-boleteria.html`: prueba de la entrada por el túnel desde un botón de boletería.
- `INTEGRACION.md`: instrucciones para el sitio oficial.

## Probarlo
En esta carpeta: `python3 -m http.server 8000`, y abrir http://localhost:8000/ejemplo.html

## Integrarlo
1. Subir `index.html`, `tibas.js`, `cueva-embed.js` y las carpetas `escudos/` y `texturas/` a un hosting propio (Cloudflare Pages, por ejemplo).
2. Revisar la lista `PERMITIDOS` en `index.html`: solo esos dominios pueden usarlo incrustado.
3. En la página de boletería, poner un `<div>` y el script (el uso está comentado en `cueva-embed.js`).

## Qué intercambian
- Boletería -> mapa: `ocupados` como [bloque, fila, asiento] y `precios` por localidad.
- Las claves de bloque llegan en `alCargar`. Ejemplos: `sombra-oeste-7`, `sombra-este-nivel-2-4`, `club-morado-3` (Barra).
- Mapa -> boletería: bloque, sector (letra visible), fila, asientos, precio y total (en Sol, que es sin numerar: `libre:true`, `cantidad`, `fila:null` y `asientos:[]`) al tocar "Agregar al carrito".
- El cobro, la reserva y la validación final siguen siendo de la boletería. No confiar en el precio que devuelve el mapa.

## Lo que falta del club
- Numeración oficial de bloques, filas y asientos, para enlazarla con la de este modelo.
- Acceso a la disponibilidad en vivo de su plataforma (accesso ShoWare).
- Planos o medidas reales, y ubicación de los espacios de la Ley 7600.

## Nota
El mapa carga Three.js y la tipografía desde cdn.jsdelivr.net y Google Fonts. Si el sitio tiene política CSP, hay que permitirlos dentro del iframe.

## Escudos
Imágenes de [FootyLogos.com](https://www.footylogos.com/). Los escudos pertenecen a sus respectivos clubes.

## Mapa de Tibás
Calles, río y edificios: © colaboradores de [OpenStreetMap](https://www.openstreetmap.org/copyright), licencia ODbL. El crédito tiene que seguir visible en el mapa.

## Texturas
De [Poly Haven](https://polyhaven.com), licencia CC0: corrugated_iron_02, concrete_wall_008, asphalt_02, leafy_grass y aerial_grass_rock, reducidas y retocadas.
