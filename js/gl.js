/* ATELIER NOVE — capa WebGL.
   Cada <img data-gl> se dibuja en un canvas fijo, sincronizado con su posición en la página,
   con un shader propio: revelado ondulado, ondas al pasar el ratón, separación RGB y
   curvatura según la velocidad del scroll. Si WebGL no está disponible, se ven las imágenes normales. */
const canvas = document.getElementById('gl');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: false });

if (gl && location.protocol !== 'file:') init();

function init() {
  const VS = `
  attribute vec2 aPos;
  uniform vec2 uView;
  uniform vec4 uRect;      // centro x, centro y, ancho, alto (px, origen arriba-izquierda)
  uniform float uVel;
  uniform float uHover;
  uniform vec2 uMouse;
  varying vec2 vUv;
  void main(){
    vUv = aPos + .5;
    float px = uRect.x + aPos.x * uRect.z;
    float py = uRect.y - aPos.y * uRect.w;
    // curvatura por velocidad: el centro se retrasa respecto a los bordes
    py += sin(vUv.x * 3.14159) * uVel;
    // abombado suave hacia el ratón
    float d = distance(vUv, uMouse);
    float bulge = uHover * smoothstep(.55, 0., d);
    px += (vUv.x - uMouse.x) * bulge * 10.;
    py -= (vUv.y - uMouse.y) * bulge * 10.;
    gl_Position = vec4(px / uView.x * 2. - 1., 1. - py / uView.y * 2., 0., 1.);
  }`;
  const FS = `
  precision highp float;
  uniform sampler2D uTex;
  uniform vec2 uImg;
  uniform vec4 uRect;
  uniform float uVel, uHover, uReveal, uTime;
  uniform vec2 uMouse;
  varying vec2 vUv;
  vec2 cover(vec2 uv, vec2 p, vec2 i){
    float rp = p.x / p.y, ri = i.x / i.y;
    vec2 s = rp < ri ? vec2(rp / ri, 1.) : vec2(1., ri / rp);
    return (uv - .5) * s + .5;
  }
  void main(){
    vec2 uv = vUv;
    // revelado desde abajo con borde ondulado
    float wave = sin(uv.x * 7. + uTime * 1.6) * .035 * (1. - uReveal);
    float edge = uReveal * 1.25 - .12 + wave;
    float a = smoothstep(edge, edge - .03, 1. - uv.y);
    // zoom de entrada + zoom al pasar el ratón
    float z = 1. - .22 * (1. - uReveal) - .07 * uHover;
    uv = (uv - .5) * z + .5;
    // ondas de agua alrededor del ratón
    vec2 dv = vUv - uMouse;
    float dist = length(dv * vec2(uRect.z / uRect.w, 1.));
    float rip = sin(dist * 26. - uTime * 3.2) * .007 * uHover * smoothstep(.65, 0., dist);
    uv += normalize(dv + 1e-5) * rip;
    vec2 t = cover(uv, uRect.zw, uImg);
    // separación RGB según velocidad y ratón
    float sh = clamp(uVel, -42., 42.) * .00028 + .006 * uHover * smoothstep(.5, 0., dist);
    float r = texture2D(uTex, t + vec2(0., sh)).r;
    float g = texture2D(uTex, t).g;
    float b = texture2D(uTex, t - vec2(0., sh)).b;
    vec3 col = vec3(r, g, b);
    // leve desaturación hasta que la imagen está revelada del todo
    float l = dot(col, vec3(.299, .587, .114));
    col = mix(vec3(l), col, .55 + .45 * uReveal);
    gl_FragColor = vec4(col, a);
  }`;

  const sh = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  let prog;
  try {
    prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
  } catch (e) { console.warn('WebGL desactivado:', e); return; }
  gl.useProgram(prog);

  /* malla 32x32 para que la curvatura sea suave */
  const N = 32, pos = [], idx = [];
  for (let y = 0; y <= N; y++) for (let x = 0; x <= N; x++) pos.push(x / N - .5, y / N - .5);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const a = y * (N + 1) + x, b = a + 1, c = a + N + 1, d = c + 1;
    idx.push(a, b, c, b, d, c);
  }
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uView', 'uRect', 'uVel', 'uHover', 'uMouse', 'uImg', 'uReveal', 'uTime', 'uTex'].forEach(n => U[n] = gl.getUniformLocation(prog, n));
  gl.uniform1i(U.uTex, 0);
  gl.enable(gl.SCISSOR_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  /* elementos */
  const items = [];
  function add(img) {
    const it = { img, tex: null, w: 1, h: 1, hover: 0, mouse: [.5, .5], reveal: reduce ? 1 : 0, start: 0, hero: img.hasAttribute('data-hero'), clip: img.closest('[data-clip]') };
    items.push(it);
    const ready = () => {
      try {
        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        it.tex = tex; it.w = img.naturalWidth; it.h = img.naturalHeight;
        img.style.opacity = '0';
      } catch (e) { console.warn('Textura no disponible', e); }
    };
    if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready, { once: true });
  }
  document.querySelectorAll('img[data-gl]').forEach(add);

  /* tamaño */
  let W = innerWidth, H = innerHeight;
  const dpr = Math.min(devicePixelRatio || 1, 1.75);
  function resize() { W = innerWidth; H = innerHeight; canvas.width = W * dpr; canvas.height = H * dpr; gl.viewport(0, 0, canvas.width, canvas.height); }
  resize(); addEventListener('resize', resize);

  let vel = 0;
  const ease = k => 1 - Math.pow(1 - k, 4);

  window.__gl = (t) => {
    const time = t / 1000;
    vel += ((window.__vel || 0) - vel) * .15;
    const bend = reduce ? 0 : Math.max(-42, Math.min(42, vel * 1.5));
    const m = window.__mouse || { x: -1e4, y: -1e4 };
    gl.scissor(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uView, W, H);
    gl.uniform1f(U.uTime, time);

    for (const it of items) {
      if (!it.tex) continue;
      const r = it.img.getBoundingClientRect();
      if (r.bottom < -100 || r.top > H + 100 || r.right < -100 || r.left > W + 100 || r.width < 2) continue;

      /* revelado al entrar en pantalla */
      if (!it.start && (!it.hero || window.__heroReady) && r.top < H * .92) it.start = t + (it.hero ? 350 + Math.abs(r.left / W - .5) * 500 : 0);
      if (it.start && !reduce) it.reveal = ease(Math.max(0, Math.min(1, (t - it.start) / 1700)));

      /* ratón */
      const inside = m.x >= r.left && m.x <= r.right && m.y >= r.top && m.y <= r.bottom;
      it.hover += ((inside ? 1 : 0) - it.hover) * .08;
      if (inside) { it.mouse[0] += ((m.x - r.left) / r.width - it.mouse[0]) * .2; it.mouse[1] += (1 - (m.y - r.top) / r.height - it.mouse[1]) * .2; }

      /* recorte: el contenedor con data-clip o la propia imagen */
      const c = it.clip ? it.clip.getBoundingClientRect() : r;
      const x0 = Math.max(0, c.left), y0 = Math.max(0, c.top), x1 = Math.min(W, c.right), y1 = Math.min(H, c.bottom);
      if (x1 <= x0 || y1 <= y0) continue;
      gl.scissor(Math.floor(x0 * dpr), Math.floor((H - y1) * dpr), Math.ceil((x1 - x0) * dpr), Math.ceil((y1 - y0) * dpr));
      gl.bindTexture(gl.TEXTURE_2D, it.tex);
      gl.uniform4f(U.uRect, r.left + r.width / 2, r.top + r.height / 2, r.width, r.height);
      gl.uniform2f(U.uImg, it.w, it.h);
      gl.uniform1f(U.uVel, bend * Math.min(1, r.height / H + .3));
      gl.uniform1f(U.uHover, reduce ? 0 : it.hover);
      gl.uniform2f(U.uMouse, it.mouse[0], it.mouse[1]);
      gl.uniform1f(U.uReveal, it.reveal);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    }
  };
  document.documentElement.classList.add('gl-on');
}
