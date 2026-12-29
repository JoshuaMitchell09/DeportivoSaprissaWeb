/* La Cueva en 3D: cargador para la página de boletería.
   Uso:
     <div id="mapa3d"></div>
     <script src="https://TU-DOMINIO/cueva-embed.js"></script>
     <script>
       const mapa = Cueva.montar('#mapa3d', {
         url: 'https://TU-DOMINIO/index.html',
         precios: { solsur: 10000 },
         ocupados: [['sol-sur-5', 'P', 9]],          // bloque, fila, asiento
         alElegir: s => agregarAlCarrito(s)          // {bloque, fila, asientos, precio, total...}
       });
       mapa.disponibilidad(nuevaLista);              // cuando cambie
     </script>
   La página anfitriona debe estar en la lista PERMITIDOS de index.html. */
(function () {
  window.Cueva = {
    montar(donde, op) {
      const caja = typeof donde === 'string' ? document.querySelector(donde) : donde;
      const url = new URL(op.url, location.href), marco = document.createElement('iframe');
      marco.src = url.href;
      marco.title = 'Mapa 3D para elegir asientos';
      marco.referrerPolicy = 'strict-origin-when-cross-origin';
      marco.style.cssText = 'display:block;width:100%;border:0;height:' + (op.alto || 'min(860px,92vh)');
      const enviar = (tipo, d) => marco.contentWindow && marco.contentWindow.postMessage({ tipo: 'cueva:' + tipo, ...d }, url.origin);
      let listo = false, ocupados = op.ocupados;
      addEventListener('message', e => {
        if (e.source !== marco.contentWindow || e.origin !== url.origin || !e.data) return;
        if (e.data.tipo === 'cueva:listo') {
          listo = true;
          if (op.precios) enviar('precios', { precios: op.precios });
          if (ocupados) enviar('disponibilidad', { ocupados });
          if (op.alCargar) op.alCargar(e.data.bloques);
        }
        if (e.data.tipo === 'cueva:seleccion' && op.alElegir) op.alElegir(e.data);
      });
      caja.replaceChildren(marco);
      return { disponibilidad(l) { ocupados = l; if (listo) enviar('disponibilidad', { ocupados: l }); } };
    }
  };
})();
