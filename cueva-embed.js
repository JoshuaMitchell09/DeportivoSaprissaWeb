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
  const BASE = (document.currentScript && document.currentScript.src) || location.href;
  /* Para abrirlo desde los botones de boletería, a pantalla completa y con la entrada por el túnel:
       Cueva.boleteria({ url: 'https://TU-DOMINIO/index.html' });   // más opciones en INTEGRACION.md */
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
    ,
    /* Abre el mapa a pantalla completa cuando tocan un enlace de boletería, con la entrada por el túnel.
       La página anfitriona no cambia: si algo falla, el enlace funciona como siempre. */
    boleteria(op = {}) {
      const enlaces = op.enlaces || 'a[href*="boleteriamorada.com"]', url = new URL(op.url || 'index.html', op.url ? location.href : BASE);
      url.searchParams.set('entrada', 'tunel');
      const pre = document.createElement('link'); pre.rel = 'preconnect'; pre.href = url.origin; document.head.append(pre);
      let abierto = false;
      document.addEventListener('click', e => {
        const a = e.target.closest && e.target.closest(enlaces);
        if (!a || a.closest('[data-cueva-directo]') || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (abierto || !window.CSS || !CSS.supports('clip-path', 'circle(1px)')) return;
        e.preventDefault(); e.stopPropagation(); abierto = true;
        abrir({ destino: a.href, foco: a, x: e.clientX || innerWidth / 2, y: e.clientY || innerHeight / 2, url, op, alCerrar: () => { abierto = false } });
      }, true);
    }
  };

  const CSS_ = `
  .cv{position:fixed;inset:0;z-index:2147483000;background:#0b0206;color:#fff;font-family:Lexend,system-ui,-apple-system,"Segoe UI",sans-serif;overflow:hidden;clip-path:circle(0 at var(--x) var(--y));animation:cvAbre .75s cubic-bezier(.7,0,.2,1) forwards}
  .cv *{box-sizing:border-box}
  @keyframes cvAbre{to{clip-path:circle(150vmax at var(--x) var(--y))}}
  .cv.fuera{opacity:0;transition:opacity .4s}
  .cv canvas,.cv iframe,.cv-flash,.cv-velo{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}
  .cv iframe{top:52px;height:calc(100% - 52px)}
  .cv-velo{background:#6b1233;animation:cvVelo .9s .3s ease-out forwards;pointer-events:none}@keyframes cvVelo{to{opacity:0}}
  .cv-flash{background:radial-gradient(circle at 50% 46%,#fff 0,#fffdf6 40%,#fff3dc 100%);opacity:0;pointer-events:none}
  .cv.sale .cv-flash{animation:cvFlash 2s .78s cubic-bezier(.2,.6,.3,1) both}@keyframes cvFlash{0%{opacity:0}16%{opacity:1}30%{opacity:1}100%{opacity:0}}
  .cv-t{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;text-align:center;pointer-events:none;padding:0 16px;transition:transform .85s cubic-bezier(.7,0,1,.5),opacity .5s .35s,filter .85s}
  .cv-t small{font-size:clamp(13px,1.5vw,20px);font-weight:500;letter-spacing:.42em;text-indent:.42em;text-transform:uppercase;text-shadow:0 0 14px #000,0 0 5px #000,0 0 2px #000;margin-bottom:.5em;opacity:0;animation:cvT1 .8s .75s ease-out forwards}
  .cv-t b{font-size:clamp(54px,15vw,220px);line-height:.95;font-weight:800;letter-spacing:-.02em;white-space:nowrap;text-shadow:0 6px 50px rgba(0,0,0,.65);opacity:0;animation:cvT2 1.5s 1.05s cubic-bezier(.16,.9,.25,1) forwards}
  @keyframes cvT1{from{opacity:0;transform:translateY(14px)}to{opacity:.9;transform:none}}
  @keyframes cvT2{from{opacity:0;transform:scale(1.5);filter:blur(18px);letter-spacing:.22em}to{opacity:1;transform:none;filter:none;letter-spacing:-.02em}}
  .cv.sale .cv-t{transform:scale(3.4);opacity:0;filter:blur(9px)}
  .cv-barra{position:absolute;inset:0 0 auto;height:52px;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:0 12px;background:#1a040c;z-index:3;transform:translateY(-100%);transition:transform .6s cubic-bezier(.2,.8,.2,1)}
  .cv.dentro .cv-barra,.cv.lento .cv-barra{transform:none}
  .cv-barra button,.cv-barra a{font:600 15px/1 inherit;font-family:inherit;color:#fff;background:none;border:0;min-height:44px;padding:0 14px;border-radius:22px;display:inline-flex;align-items:center;gap:8px;cursor:pointer;text-decoration:none;white-space:nowrap}
    .cv-barra [hidden]{display:none}.cv-son{margin-left:auto}@media(max-width:520px){.cv-son span{display:none}.cv-barra button,.cv-barra a{padding:0 11px;font-size:14px}}
  .cv-barra a{background:rgba(255,255,255,.12);min-height:38px;overflow:hidden;text-overflow:ellipsis}.cv-barra a.ya{background:#ffc21a;color:#23141b}
  .cv-barra :focus-visible{outline:3px solid #ffc21a;outline-offset:2px}
  @media(prefers-reduced-motion:reduce){.cv,.cv *{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important}}`;

  /* Túnel: un solo sombreador, sin librerías. Corre en un hilo aparte para no trabarse mientras carga el mapa. */
  const FRAG = `precision highp float;uniform vec2 R;uniform float T,Z,V,F;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  float fb(vec2 p){return n(p)*.5+n(p*2.1)*.25+n(p*4.3)*.125+n(p*8.7)*.0625;}
  const float W=2.3,A=2.9;
  vec3 pared(vec3 o,vec3 d,out float t,out vec3 p,out float piso){
    float tx=(d.x>0.?W-o.x:-W-o.x)/d.x,ty=(d.y>0.?A-o.y:-o.y)/d.y;t=min(tx,ty);p=o+d*t;piso=0.;
    float z=p.z,cel=fract(z/4.4),luz=exp(-pow(abs(cel-.5)*4.6,2.)),fin=1./(1.+max(F-z,0.)*max(F-z,0.)*.03);vec3 c;
    if(tx<ty){vec2 u=vec2(z,p.y);float jy=smoothstep(.0,.012,abs(fract(u.y/.42)-.5)-.47),jx=smoothstep(0.,.006,abs(fract(u.x/.95+step(.5,fract(u.y/.84))*.5)-.5)-.488);
      float g=.55+.6*fb(u*vec2(1.6,3.));c=mix(vec3(.60,.57,.55),vec3(.34,.022,.085),step(p.y,1.28))*g;c=mix(c,vec3(.85,.82,.78)*g,step(1.28,p.y)*step(p.y,1.36));c*=1.-.45*max(jx,jy);
      c*=.022+luz*1.05*smoothstep(-.6,2.9,p.y);}
    else if(d.y>0.){float g=.4+.5*fb(p.xz*2.);c=vec3(.2,.19,.2)*g*(.05+luz*.5);float l=smoothstep(.34,.30,abs(p.x))*smoothstep(.20,.17,abs(cel-.5));float par=step(.06,h(vec2(floor(z/4.4),floor(T*14.))));c=mix(c,vec3(9.,8.2,7.1)*mix(par,1.,step(.12,h(vec2(floor(z/4.4),3.)))),l);
      c*=1.-.5*smoothstep(.02,0.,abs(abs(p.x)-1.5)-.06);}
    else{piso=1.;float g=.5+.6*fb(p.xz*1.7);c=vec3(.07,.065,.07)*g*(.08+luz*1.2);}
    if(z>F){t=(F-o.z)/d.z;p=o+d*t;piso=0.;
      /* afuera: zacate, tribuna llena y focos, con su propia distancia */
      vec3 q=o+d*((F+58.-o.z)/d.z);if(q.y<0.){vec3 s=o+d*(-o.y/d.y);float b=step(.5,fract((s.z-F)/11.));c=vec3(.16,.52,.07)*(1.35+b*.45)*(.8+.4*n(s.xz*3.));}
      else if(q.y<13.){float a=smoothstep(.72,.9,fract(q.x/8.7));vec2 gq=q.xy*vec2(2.3,2.5);gq.x+=.5*step(.5,fract(gq.y*.5));gq+=(vec2(n(q.xy*3.1),n(q.xy*2.7+4.))-.5)*.7;vec2 g=floor(gq);float per=smoothstep(.66,.22,length(fract(gq)-.5));vec3 k=mix(vec3(.30,.10,.20),vec3(.95,.92,.95),step(.62,h(g)));k=mix(k,vec3(.42,.26,.62),step(.8,h(g+7.)));c=mix(k*(.35+.7*h(g+3.))*(.25+.85*per),vec3(.8,.5,.08),a*.6)*.8;c*=1.-.8*step(5.6,q.y)*step(q.y,7.);if(q.y<1.1)c=mix(vec3(.4,.02,.09),vec3(.9),step(.7,fract(q.x/9.)));}
      else{c=vec3(.02,.045,.12);float l=smoothstep(.42,.1,abs(fract(q.x/2.6)-.5))*smoothstep(1.1,.2,abs(q.y-17.5));c+=vec3(14.,13.4,12.)*l+vec3(.9,.95,1.)*exp(-abs(q.y-17.5)*.33);if(q.y<16.3)c*=.25;}
      return c*1.15;}
    c+=vec3(.62,.86,.66)*fin*(piso>.5?.3:.34)*(.2+.8*fb(p.zy*1.3));
    float nie=1.-exp(-t*.016);return mix(c,vec3(.03,.012,.02)+vec3(.5,.62,.6)*fin*.16,nie);}
  void main(){vec2 u=(gl_FragCoord.xy-.5*R)/min(R.y,R.x*1.15);vec3 s=vec3(0.);float ja=h(gl_FragCoord.xy+T);
    for(int k=0;k<4;k++){float b=(float(k)+ja)/4.;vec3 o=vec3(sin(Z*1.9)*.045,1.62+abs(sin(Z*1.9))*.05,Z-b*V*.055);vec3 d=normalize(vec3(u.x+sin(Z*.95)*.006,u.y-.015,.78));
      float t,pi;vec3 p,c=pared(o,d,t,p,pi);if(pi>.5){float t2,p2;vec3 q,m=vec3((n(p.xz*vec2(9.,5.))-.5)*.07,1.,(n(p.xz*vec2(7.,4.)+9.)-.5)*.05);vec3 r=reflect(d,normalize(m));r.y=abs(r.y)+.001;vec3 e=pared(p+vec3(0.,.01,0.),r,t2,q,p2);float fr=.10+.8*pow(1.-max(-d.y,0.),4.),ch=smoothstep(.34,.62,fb(p.xz*.7+3.));c=mix(c,e,fr*(.35+.65*ch));}
      float a=max(dot(d,normalize(vec3(-o.x,1.45-o.y,max(F-o.z,.5)))),0.),ce=clamp(18./max(F-Z,1.),0.,2.6);c+=vec3(.85,1.,.95)*(pow(a,900.)*.35+pow(a,60.)*.07*ce+pow(a,9.)*.022*ce)*(.7+.5*fb(u*3.+vec2(T*.25,-T*.12)));s+=c;}
    s/=4.;s*=1.25;s=s*(2.51*s+.03)/(s*(2.43*s+.59)+.14);s=pow(clamp(s,0.,1.),vec3(.4545));s*=mix(vec3(1.05,.97,1.),vec3(1.),dot(s,vec3(.33)));s*=1.-dot(u,u)*.32;s+=(ja-.5)*.028;gl_FragColor=vec4(s,1.);}`;
  function motor(FRAG) {
    let gl, U, ini, salida = 0, vivo = true, ult = 0, z = 0;
    const pide = self.requestAnimationFrame ? f => self.requestAnimationFrame(f) : f => setTimeout(() => f(performance.now()), 16);
    return {
      arranca(c, avisa) {
        gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return avisa('sin');
        const s = (t, x) => { const q = gl.createShader(t); gl.shaderSource(q, x); gl.compileShader(q); return q }, p = gl.createProgram();
        gl.attachShader(p, s(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}')); gl.attachShader(p, s(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return avisa('sin'); gl.useProgram(p);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'a'), 2, gl.FLOAT, false, 0, 0);
        U = n => gl.getUniformLocation(p, n); const u = { R: U('R'), T: U('T'), Z: U('Z'), V: U('V'), F: U('F') }; let fin = 0, z0 = 0;
        const cuadro = t => {
          if (!vivo) return; if (!ini) ini = ult = t; const dt = Math.min(.05, (t - ult) / 1000), T = (t - ini) / 1000; ult = t;
          let v = 5 + 7 * Math.min(1, T / 2.2); if (salida && !fin) { fin = z + 26; z0 = t } let F = z + 46 - 10 * Math.min(1, T / 5);
          if (fin) { const k = Math.min(1, (t - z0) / 1050); v = 12 + 46 * k * k; F = Math.max(z + .2, fin) } z += v * dt;
          gl.viewport(0, 0, c.width, c.height); gl.uniform2f(u.R, c.width, c.height); gl.uniform1f(u.T, T); gl.uniform1f(u.Z, z); gl.uniform1f(u.V, v); gl.uniform1f(u.F, F); gl.drawArrays(gl.TRIANGLES, 0, 3); pide(cuadro)
        }; pide(cuadro)
      }, sal() { salida = 1 }, para() { vivo = false; const x = gl && gl.getExtension('WEBGL_lose_context'); x && x.loseContext() }
    }
  }
  function tunel(caja) {
    const c = document.createElement('canvas'), k = Math.min(1, 1100 / Math.max(innerWidth, innerHeight)) * Math.min(devicePixelRatio || 1, 1.25);
    c.width = Math.round(innerWidth * k); c.height = Math.round(innerHeight * k); c.setAttribute('aria-hidden', 'true'); caja.prepend(c);
    try {
      const o = c.transferControlToOffscreen(), w = new Worker(URL.createObjectURL(new Blob(['const m=(' + motor + ')(' + JSON.stringify(FRAG) + ');onmessage=e=>{const d=e.data;if(d.c)m.arranca(d.c,()=>{});else m[d.f]()}'], { type: 'text/javascript' })));
      w.postMessage({ c: o }, [o]); return { sal: () => w.postMessage({ f: 'sal' }), para() { w.postMessage({ f: 'para' }); setTimeout(() => w.terminate(), 300); c.remove() } }
    } catch (e) { let d = c; try { c.getContext('webgl') } catch (_) { d = document.createElement('canvas'); d.width = c.width; d.height = c.height; c.replaceWith(d) } const m = motor(FRAG); m.arranca(d, () => { }); return { sal: m.sal, para() { m.para(); d.remove() } } }
  }
  /* Música original, tocada en el momento (sin archivos ni derechos de terceros): tensión en el túnel, golpe al salir y tema con tambores, metales y cuerdas.
     Recibe un AudioContext, o uno sin conexión para probarla. */
  function partitura(a, sale) {
    const VOL = .3, lim = a.createWaveShaper(), cu = new Float32Array(2049); for (let i = 0; i < 2049; i++) cu[i] = Math.tanh((i / 1024 - 1) * 1.6) * .92; lim.curve = cu; lim.oversample = '2x'; /* nunca pasa del máximo */
    const L = a.sampleRate, m = a.createGain(), com = a.createDynamicsCompressor(), sec = a.createGain(), rev = a.createConvolver(), hum = a.createGain(), N = f => 440 * Math.pow(2, (f - 69) / 12);
    com.threshold.value = -16; com.ratio.value = 5; com.attack.value = .004; com.release.value = .22; m.gain.value = VOL; hum.gain.value = .42; sec.connect(com); sec.connect(rev); rev.connect(hum).connect(com); com.connect(m).connect(lim).connect(a.destination);
    const ir = a.createBuffer(2, L * 3.2, L), ru = a.createBuffer(1, L * 2, L); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let q = 0; for (let i = 0; i < d.length; i++) { q = .55 * q + .45 * (Math.random() * 2 - 1); d[i] = q * Math.pow(1 - i / d.length, 2.6) } } { const d = ru.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 } rev.buffer = ir;
    const env = (t, p, at, du, re) => { const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(p, t + at); g.gain.setValueAtTime(p, t + Math.max(at, du)); g.gain.exponentialRampToValueAtTime(.0004, t + Math.max(at, du) + re); g.connect(bus); return g };
    const vivos = new Set(), tun = a.createGain(); tun.connect(sec); let bus = tun; /* tun: lo del túnel, programado con anticipación; se calla en el golpe */
    const nota = (tipo, f, t, du, salida, des = 0) => { const o = a.createOscillator(); o.type = tipo; o.frequency.value = f; o.detune.value = des; o.connect(salida); o.start(t); o.stop(t + du); vivos.add(o); o.onended = () => vivos.delete(o); return o };
    const filtro = (tipo, f, q, sal) => { const x = a.createBiquadFilter(); x.type = tipo; x.frequency.value = f; x.Q.value = q; x.connect(sal); return x };
    const tambor = (t, v, f = 62) => { const o = nota('sine', f * 2.1, t, 1.3, env(t, v, .003, .05, 1)); o.frequency.setValueAtTime(f * 2.3, t); o.frequency.exponentialRampToValueAtTime(f * .72, t + .16); ruido(t, v * .55, .001, .09, 'lowpass', 900) };
    const ruido = (t, v, at, re, tipo, f, f2) => { const n = a.createBufferSource(); n.buffer = ru; n.loop = true; const x = filtro(tipo, f, .7, env(t, v, at, at, re)); if (f2) x.frequency.exponentialRampToValueAtTime(f2, t + at + re); n.connect(x); n.start(t); n.stop(t + at + re + .1); vivos.add(n); n.onended = () => vivos.delete(n) };
    /* metales: sierras desafinadas con el filtro que abre, como un acorde de trombones */
    const metal = (ns, t, du, v, br = 1500) => { const g = env(t, v / Math.sqrt(ns.length), .07, du, .5), x = filtro('lowpass', 180, 1.1, g); x.frequency.setValueAtTime(200, t); x.frequency.linearRampToValueAtTime(br, t + .16); x.frequency.linearRampToValueAtTime(br * .45, t + du + .4); for (const n of ns) for (const d of [-9, 0, 8]) nota('sawtooth', N(n), t, du + .6, x, d) };
    const cuerda = (n, t, du, v, f = 1900) => { const x = filtro('lowpass', f, .8, env(t, v, .012, du * .45, du * .6)); nota('sawtooth', N(n), t, du * 1.3, x, -6); nota('sawtooth', N(n), t, du * 1.3, x, 7) };
    const lecho = (ns, t, du, v) => { const x = filtro('lowpass', 900, .5, env(t, v, 1.1, du - .4, 1.8)); for (const n of ns) for (const d of [-11, 10]) nota('sawtooth', N(n), t, du + 1.6, x, d) };
    const t0 = a.currentTime + .03, P = .1875 /* 80 golpes por minuto, en cuartos */; let tension, paso = 0, prox = t0, golpe = 0, tim = 0;
    const OST = [38, 45, 50, 45, 53, 45, 50, 45], ACO = [[38, 45, 50, 53, 57], [34, 46, 50, 53, 58], [41, 45, 48, 53, 57], [36, 43, 48, 52, 55], [38, 45, 50, 53, 57], [31, 43, 46, 50, 55], [34, 46, 50, 53, 58], [33, 45, 49, 52, 57]];
    const MEL = [[62, 0, 6], [65, 6, 2], [69, 8, 8], [70, 16, 6], [69, 22, 2], [65, 24, 8], [72, 32, 6], [69, 38, 2], [65, 40, 8], [67, 48, 6], [64, 54, 2], [60, 56, 8], [69, 64, 6], [74, 70, 10], [74, 80, 6], [70, 86, 2], [67, 88, 8], [70, 96, 6], [72, 102, 2], [74, 104, 8], [73, 112, 8], [76, 120, 8]];
    nota('sawtooth', N(26), t0, 60, filtro('lowpass', 170, .6, (() => { const g = a.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.26, t0 + 1.4); g.connect(sec); tension = g; return g })()), -5); nota('sawtooth', N(38), t0, 60, filtro('lowpass', 240, .6, tension), 6);
    ruido(t0, .22, .5, .5, 'lowpass', 300, 90); tambor(t0 + .02, .95, 50);
    const agenda = () => {
      const hasta = a.currentTime + (sale ? 1e9 : golpe ? 1 : 12);
      while (prox < hasta) {
        if (!golpe) { const k = Math.min(1, paso / 20); if (paso > 3) cuerda(OST[paso % 8], prox, P, .05 + .11 * k, 500 + 1500 * k); if (paso % 4 === 0) { tambor(prox, .55 + .35 * k); if (paso % 8 === 4) tambor(prox + P * .75, .35, 74) } paso++; prox += P; if (sale && prox > t0 + sale - .02) return sal(t0 + sale) }
        else {
          const b = paso % 128, c = b >> 4, v = paso < 128 ? 1 : .0; if (paso >= 128) { if (paso % 32 === 0) lecho(ACO[[0, 1, 2, 3][(paso >> 5) % 4]].slice(1), prox, P * 32, .10); paso++; prox += P; if (sale && paso > 190) return; continue }
          if (b % 16 === 0) { metal(ACO[c].slice(0, 2).concat(ACO[c][2] - 12 > 24 ? [ACO[c][2]] : []), prox, P * 13, .5, 1100); lecho(ACO[c].slice(1), prox, P * 16, .11) }
          for (const q of MEL) if (q[1] === b) metal([q[0], q[0] - 12], prox, P * q[2] * .9, .36, 2300);
          cuerda(ACO[c][[1, 2, 3, 2, 4, 2, 3, 2][b % 8]], prox, P, b % 4 ? .085 : .13, 2300);
          const r = b % 16; if (r === 0) { tambor(prox, 1, 54); ruido(prox, .16, .002, 1.6, 'highpass', 4200) } if (r === 6 || r === 8 || r === 14) tambor(prox, r === 8 ? .85 : .5, r === 8 ? 58 : 76); if (c % 4 === 3 && r > 9) tambor(prox, .35 + (r - 9) * .08, 70 + r);
          paso++; prox += P
        }
      }
    };
    const sal = g => { golpe = g; bus = sec; tun.gain.setValueAtTime(1, Math.max(a.currentTime, g - .03)); tun.gain.linearRampToValueAtTime(0, g + .02); tension.gain.cancelScheduledValues(g - .9); tension.gain.setValueAtTime(.26, Math.max(a.currentTime, g - .9)); tension.gain.linearRampToValueAtTime(.42, g - .05); tension.gain.linearRampToValueAtTime(0, g + .3);
      ruido(Math.max(a.currentTime, g - 1), .3, .97, .12, 'bandpass', 500, 6500);
      metal([26, 38, 45, 50], g, 1.9, .95, 2600); tambor(g, 1.25, 46); tambor(g + .02, 1, 60); const s = nota('sine', 58, g, 2.8, env(g, .9, .01, .3, 2.2)); s.frequency.exponentialRampToValueAtTime(29, g + 1.8); ruido(g, .34, .004, 3, 'highpass', 2600);
      ruido(g, .2, .7, 4.5, 'bandpass', 850); /* tribuna */
      paso = 0; prox = g + P * 4; if (sale) agenda() };
    agenda(); if (!sale) tim = setInterval(agenda, 90);
    return { sal() { if (!golpe) { sal(a.currentTime + 1.02) } }, vol(v, s = .3) { m.gain.cancelScheduledValues(a.currentTime); m.gain.setTargetAtTime(v * VOL, a.currentTime, s) }, para() { clearInterval(tim); for (const o of vivos) try { o.stop(a.currentTime + .8) } catch (e) { } } }
  }
  /* op.musica: archivo propio (con licencia) en vez de la partitura; op.musicaGolpe: segundo del archivo que cae justo al salir a la cancha */
  function sonido(op) {
    try {
      const guardado = (() => { try { return localStorage.getItem('cueva-sonido') } catch (e) { return null } })(); let mudo = guardado === 'no', nivel = 1, va = 0, au, pt, a;
      if (op.musica) { const G = op.musicaGolpe || 0, ini = Math.max(0, G - 4.45); au = new Audio(op.musica); au.preload = 'auto'; if (ini) au.currentTime = ini; au.volume = va = mudo ? 0 : .85; /* de una vez: el mapa traba el hilo unos segundos y no habría cómo subirlo */ au.play().catch(() => { }) }
      else { a = new (window.AudioContext || window.webkitAudioContext)(); a.resume(); pt = partitura(a) }
      let r = setInterval(() => { if (!au) return; const o = mudo ? 0 : nivel * .85; va += (o - va) * .16; au.volume = Math.max(0, Math.min(1, va)) }, 40); const pon = s => { if (pt) pt.vol(mudo ? 0 : nivel, s) }; pon(.01);
      return {
        get mudo() { return mudo }, alterna() { mudo = !mudo; try { localStorage.setItem('cueva-sonido', mudo ? 'no' : 'si') } catch (e) { } pon(.12) },
        sal() { if (pt) pt.sal(); if (au && op.musicaGolpe) { const d = op.musicaGolpe - 1.02; const k = au.seekable; if (Math.abs(au.currentTime - d) > .12 && k.length && k.end(k.length - 1) > d) au.currentTime = d } setTimeout(() => { nivel = .5; pon(2) }, 24000) },
        para() { nivel = 0; pon(.18); setTimeout(() => { clearInterval(r); if (au) { au.pause(); au.src = '' } if (pt) { pt.para(); a.close() } }, 900) }
      }
    } catch (e) { return null }
  }
  function abrir({ destino, foco, x, y, url, op, alCerrar }) {
    if (!document.getElementById('cv-css')) { const s = document.createElement('style'); s.id = 'cv-css'; s.textContent = CSS_; document.head.append(s) }
    const v = document.createElement('div'), calma = matchMedia('(prefers-reduced-motion:reduce)').matches; v.className = 'cv'; v.style.setProperty('--x', x + 'px'); v.style.setProperty('--y', y + 'px');
    v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', 'Elegí tu lugar en el estadio');
    v.innerHTML = '<div class="cv-t"><small></small><b></b></div><div class="cv-velo"></div><div class="cv-flash"></div><div class="cv-barra"><button type="button"><span aria-hidden="true">✕</span> Cerrar</button><button type="button" class="cv-son" hidden></button><a rel="noopener">Ir directo a la boletería</a></div>';
    v.querySelector('small').textContent = op.saludo || 'Bienvenido a'; v.querySelector('b').textContent = op.titulo || 'LA CUEVA';
    const link = v.querySelector('a'), cerrarB = v.querySelector('button'); link.href = destino; link.dataset.cuevaDirecto = '';
    const marco = document.createElement('iframe'); marco.title = 'Mapa 3D para elegir asientos'; marco.referrerPolicy = 'strict-origin-when-cross-origin'; marco.allow = 'autoplay'; marco.src = url.href; marco.style.visibility = 'hidden'; v.prepend(marco);
    const bs = v.querySelector('.cv-son');
    const antes = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; document.body.append(v);
    const tu = calma ? null : tunel(v), son = op.sonido !== false && !calma ? sonido(op) : null, t0 = performance.now(), MIN = calma ? 0 : 3300; if (son) { const pinta = () => { bs.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z" fill="#fff"/><path d="' + (son.mudo ? 'M17 9l5 6M22 9l-5 6' : 'M17 9c1.6 1.6 1.6 4.4 0 6M20 6c3.4 3.4 3.4 8.6 0 12') + '"/></svg><span>Música</span>'; bs.setAttribute('aria-pressed', !son.mudo); bs.setAttribute('aria-label', son.mudo ? 'Activar la música' : 'Silenciar la música') }; pinta(); bs.hidden = false; bs.onclick = () => { son.alterna(); pinta() } }
    let preparado = false, saliendo = false, cerrado = false;
    const enviar = (tipo, d) => marco.contentWindow && marco.contentWindow.postMessage({ tipo: 'cueva:' + tipo, ...d }, url.origin);
    const salir = () => {
      if (saliendo || cerrado) return; saliendo = true; const falta = Math.max(0, MIN - (performance.now() - t0));
      setTimeout(() => { if (cerrado) return; v.classList.add('sale'); tu && tu.sal(); son && son.sal();
        setTimeout(() => { if (cerrado) return; marco.style.visibility = ''; tu && tu.para(); v.classList.add('dentro'); enviar('entrar'); marco.focus() }, calma ? 0 : 1130) }, falta)
    };
    const oir = e => {
      if (e.source !== marco.contentWindow || e.origin !== url.origin || !e.data) return; const d = e.data;
      if (d.tipo === 'cueva:listo') { if (op.precios) enviar('precios', { precios: op.precios }); if (op.ocupados) enviar('disponibilidad', { ocupados: op.ocupados }); if (op.alCargar) op.alCargar(d.bloques) }
      if (d.tipo === 'cueva:preparado') { preparado = true; salir() }
      if (d.tipo === 'cueva:seleccion') { link.classList.add('ya'); link.textContent = 'Comprar en la boletería'; link.focus(); if (op.alElegir) op.alElegir(d) }
    };
    addEventListener('message', oir);
    /* si el mapa no responde, no se deja a la persona esperando: se ofrece la boletería y luego se abre */
    const l1 = setTimeout(() => { if (!preparado) v.classList.add('lento') }, 7000), l2 = setTimeout(() => { if (!preparado && !cerrado) location.href = destino }, op.espera || 20000);
    const cerrar = () => {
      if (cerrado) return; cerrado = true; clearTimeout(l1); clearTimeout(l2); removeEventListener('message', oir); removeEventListener('popstate', atras); removeEventListener('keydown', tecla, true); tu && tu.para(); son && son.para();
      v.classList.add('fuera'); document.documentElement.style.overflow = antes; setTimeout(() => v.remove(), 420); if (foco && foco.focus) foco.focus({ preventScroll: true }); alCerrar()
    };
    const atras = () => cerrar(), tecla = e => { if (e.key === 'Escape') history.back(); if (e.key === 'Tab' && !v.contains(document.activeElement)) { e.preventDefault(); cerrarB.focus() } };
    history.pushState({ cueva: 1 }, ''); addEventListener('popstate', atras); addEventListener('keydown', tecla, true); cerrarB.onclick = () => history.back()
  }
})();
