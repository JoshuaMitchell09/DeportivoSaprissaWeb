# Agregar el mapa 3D al sitio oficial

Para quien administra www.saprissa.com. El sitio no cambia de diseño: se pega un código y los botones de boletería que ya existen abren la sección 3D con la entrada por el túnel.

Prueba en vivo, con un club inventado: https://joshuamitchell09.github.io/DeportivoSaprissaWeb/prueba-boleteria.html

## Pegarlo en Webflow
1. Entrar a **Site settings > Custom code > Footer code**.
2. Pegar esto y guardar:

```html
<script src="https://joshuamitchell09.github.io/DeportivoSaprissaWeb/cueva-embed.js?v=3"></script>
<script>
  Cueva.boleteria({ url: 'https://joshuamitchell09.github.io/DeportivoSaprissaWeb/index.html' });
</script>
```

3. Publicar el sitio y tocar cualquier botón de boletería.

Cuando haya una versión nueva, cambiar el número de `?v=2` para que nadie se quede con la anterior.

Funciona con todos los enlaces que lleven a `boleteriamorada.com`. Para quitarlo, basta con borrar el código.

El mapa solo acepta los dominios de la lista `PERMITIDOS` de `index.html`: ya están `www.saprissa.com`, `saprissa.com` y la boletería. En la dirección de pruebas de Webflow (`*.webflow.io`) no abre: a los 20 segundos la persona pasa a la boletería. Para probarlo ahí hay que agregar esa dirección exacta a la lista.

## Opciones
| Opción | Para qué sirve | Si no se pone |
|---|---|---|
| `url` | Dónde está el mapa | Junto a `cueva-embed.js` |
| `enlaces` | Qué botones lo abren (selector CSS) | `a[href*="boleteriamorada.com"]` |
| `saludo`, `titulo` | Textos del túnel | «Bienvenido a», «LA CUEVA» |
| `sonido` | Música de la entrada, con botón para silenciarla. `false` la quita | Encendida: música original del proyecto, sin derechos de terceros |
| `musica` | Archivo propio en vez de la música original. Solo con licencia para usarlo en la web | — |
| `musicaGolpe` | Segundo del archivo que debe caer justo al salir a la cancha | — |
| `precios`, `ocupados` | Datos reales (ver README) | Los del prototipo |
| `alElegir` | Función que recibe el lugar elegido | Solo se resalta el botón de compra |
| `espera` | Milisegundos antes de pasar a la boletería si el mapa no responde | 20000 |

Para que un enlace vaya siempre directo a la boletería, agregarle el atributo `data-cueva-directo`.

## Qué pasa en cada caso
- **Mapa lento:** a los 7 segundos aparece «Ir directo a la boletería».
- **Mapa caído:** a los 20 segundos pasa solo a la boletería.
- **Atrás, Escape o Cerrar:** vuelve a la página, en el mismo lugar.
- **Movimiento reducido activado en el dispositivo:** entra sin túnel ni vuelo.
- **Abrir en otra pestaña:** el enlace funciona como siempre.

## Antes de usarlo con el público
- **Disponibilidad:** hoy es simulada. Hace falta conectarla con la boletería (accesso ShoWare); si no, el mapa muestra lugares que quizá ya se vendieron.
- **Lugar elegido:** la boletería no lo recibe todavía. La persona lo vuelve a escoger allá.
- **Partido y precios:** el mapa dice Saprissa vs. Cartaginés, 3 de enero de 2027. Hay que cambiarlo para cada partido.
- **Numeración:** confirmar sectores, filas y asientos con el club.
- **Alojamiento:** GitHub Pages sirve para probar. Para el público conviene un hosting del club.
- **Aviso:** el mapa dice «Prototipo no oficial» hasta que el club lo haga suyo.
