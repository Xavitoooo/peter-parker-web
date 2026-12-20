/* ATELIER NOVE — lógica principal (script clásico: funciona también abriendo el archivo en local) */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const fmt = n => n.toFixed(2).replace('.', ',') + ' €';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const touch = matchMedia('(hover: none)').matches;

/* ---------- catálogo ---------- */
const P = [
  { n: 'Trench con cinturón', cat: 'Mujer', p: 159, img: 'p-trench', d: 'Corte cruzado con cinturón a juego, largo midi y solapa amplia. Se lleva abierto, cerrado o anudado a la espalda.', c: '70% lana · 30% poliamida reciclada' },
  { n: 'Camiseta algodón pesado', cat: 'Unisex', p: 25.95, img: 'p-tee', d: 'Punto de 240 g/m² con cuello reforzado. La básica que no se deforma después del primer lavado.', c: '100% algodón orgánico' },
  { n: 'Cazadora biker piel', cat: 'Unisex', p: 229, img: 'p-leather', d: 'Piel de cordero curtida al vegetal, cremalleras metálicas y forro de algodón. Mejora con los años.', c: '100% piel de cordero' },
  { n: 'Bomber satinada', cat: 'Hombre', p: 89.95, img: 'p-bomber', d: 'Ligera, con puños y bajo de canalé. Tono teja de temporada que funciona con denim y con sastrería.', c: '100% poliéster reciclado' },
  { n: 'Pantalón fluido cargo', cat: 'Mujer', p: 49.95, img: 'p-jogger', d: 'Tiro alto, bolsillos de plastrón y bajo elástico. Caída suave que no marca.', c: 'Lyocell y viscosa' },
  { n: 'Vestido largo de vuelo', cat: 'Mujer', p: 99.95, img: 'p-dress', d: 'Falda de capa entera con mucho movimiento y espalda cruzada. Del día a la noche sin cambiar nada.', c: '100% viscosa' },
  { n: 'Bolso satchel petróleo', cat: 'Accesorios', p: 139, img: 'p-bag', d: 'Piel granulada en verde petróleo, cierre de presión dorado y asa superior. Incluye correa larga extraíble.', c: 'Piel de vacuno · interior de ante' },
  { n: 'Derby de piel', cat: 'Calzado', p: 119, img: 'p-derby', d: 'Cosido a mano en Elche, con suela de goma natural. Horma cómoda desde el primer día.', c: 'Piel de vacuno' },
  { n: 'Traje sastre azul', cat: 'Hombre', p: 279, img: 'p-suit', d: 'Americana de dos botones y pantalón slim en lana fría. Se vende como conjunto.', c: '98% lana · 2% elastano' },
];
const SIZES = ['XS', 'S', 'M', 'L', 'XL'];
const src = k => `img/${k}.webp`;

/* productos en el carril horizontal */
$('#prods').innerHTML = P.map((p, i) => `
  <article class="prod" data-i="${i}">
    <span class="num">${String(i + 1).padStart(2, '0')}</span>
    <div class="ph" data-cursor="Ver" data-open="${i}"><img class="gl-img" data-gl src="${src(p.img)}" alt="${p.n}" loading="eager"></div>
    <div class="meta"><div><b>${p.n}</b><small>${p.cat} · ${fmt(p.p)}</small></div>
    <button class="qa" data-quick="${i}" aria-label="Añadir ${p.n} a la bolsa" data-mag>+</button></div>
  </article>`).join('');

/* lookbook */
const LOOKS = [
  { img: 'l-1', t: 'Cuadros', s: 'de ciudad', d: 'Abrigo de cuadros oversize sobre negro total. La prenda hace todo el trabajo; el resto, silencio.', bg: '#26302f', fg: '#ebe6de', shop: [0, 6] },
  { img: 'l-3', t: 'Punto', s: 'y altura', d: 'Jersey de punto grueso con short de lana y botas altas. Para los días en que el frío todavía es un invitado.', bg: '#d6cabb', fg: '#0e0d0c', shop: [1, 4] },
  { img: 'l-4', t: 'Volantes', s: 'al sol', d: 'Blusa romántica con volantes y labio rojo. Lo único que añadir es la luz de las cinco de la tarde.', bg: '#ead8d3', fg: '#0e0d0c', shop: [5, 7] },
];
const lkpin = $('#lkpin');
lkpin.innerHTML = LOOKS.map((l, i) => `
  <div class="lk" style="--bg:${l.bg};--fg:${l.fg};z-index:${i + 1}">
    <div class="pic"><img src="${src(l.img)}" alt="Look ${i + 1}: ${l.t} ${l.s}"></div>
    <div class="txt">
      <div><span class="cap">Lookbook AW26</span><h3 class="big" style="margin-top:18px">${l.t}<span class="serif">${l.s}</span></h3><p>${l.d}</p></div>
      <div class="shop"><span class="cap">Comprar el look</span>${l.shop.map(k => `<button data-open="${k}" data-cursor="Ver"><span>${P[k].n}</span><span>${fmt(P[k].p)}</span></button>`).join('')}</div>
    </div>
    <div class="no">Look 0${i + 1} / 03</div>
  </div>`).join('');
const lks = $$('.lk', lkpin);

/* manifiesto: palabras */
const mp = $('#mp');
(function wrapWords(node) {
  [...node.childNodes].forEach(ch => {
    if (ch.nodeType === 3) {
      const frag = document.createDocumentFragment();
      ch.textContent.split(/(\s+)/).forEach(w => {
        if (!w) return;
        if (/^\s+$/.test(w)) frag.append(w);
        else { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; frag.append(s); }
      });
      ch.replaceWith(frag);
    } else if (ch.classList && ch.classList.contains('pill')) ch.classList.add('w');
  });
})(mp);
const words = $$('.w', mp);

/* ---------- scroll suave (Lenis) ---------- */
let lenis = null;
if (window.Lenis && !reduce) {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 1, smoothWheel: true });
  lenis.stop();
}
const scrollToEl = el => lenis ? lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: 'smooth' });
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-scroll]');
  if (!a) return;
  e.preventDefault();
  const t = $(a.getAttribute('href'));
  if (t) scrollToEl(t);
});

/* ---------- cursor ---------- */
const dot = $('#dot'), lbl = $('#lbl'), prev = $('#prev');
let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
window.__mouse = { x: -1e4, y: -1e4 };  // sin ratón (móvil) no hay efecto hover
addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; window.__mouse.x = mx; window.__mouse.y = my; });
document.addEventListener('mouseover', e => {
  const t = e.target.closest('[data-cursor]');
  dot.classList.remove('hot', 'link'); lbl.classList.remove('on');
  if (t) { dot.classList.add('hot'); lbl.textContent = t.dataset.cursor; lbl.classList.add('on'); }
  else if (e.target.closest('a,button,input,li')) dot.classList.add('link');
});

/* imanes */
const mags = () => $$('[data-mag]');
addEventListener('mousemove', e => {
  mags().forEach(m => {
    const r = m.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(x, y);
    m.style.transform = d < 80 ? `translate(${x * .35}px,${y * .35}px)` : '';
  });
});

/* ---------- categorías: imagen que sigue al cursor ---------- */
$$('.cat').forEach(c => {
  const im = new Image(); im.src = c.dataset.img; im.alt = ''; prev.append(im);
  c.dataset.cursor = 'Ver';
  c.addEventListener('mouseenter', () => { $$('img', prev).forEach(x => x.classList.toggle('on', x === im)); prev.classList.add('on'); });
  c.addEventListener('mouseleave', () => prev.classList.remove('on'));
});

/* ---------- toast ---------- */
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), 2000); }

/* ---------- bolsa ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('nove-bag') || '[]'); } catch (_) {}
const drawer = $('#drawer'), shade = $('#shade');
function addToBag(i, s) {
  const f = cart.find(x => x.i === i && x.s === s);
  f ? f.q++ : cart.push({ i, s, q: 1 });
  renderCart(); toast(`Añadido · ${P[i].n} (${s})`);
  const bn = $('#bn'); bn.parentElement.animate([{ transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 400, easing: 'cubic-bezier(.2,.7,.2,1)' });
}
function renderCart() {
  try { localStorage.setItem('nove-bag', JSON.stringify(cart)); } catch (_) {}
  $('#bn').textContent = cart.reduce((a, x) => a + x.q, 0);
  $('#items').innerHTML = cart.length ? cart.map((x, k) => {
    const p = P[x.i];
    return `<div class="li"><img src="${src(p.img)}" alt=""><div><b>${p.n}</b>Talla ${x.s} · ${fmt(p.p)}<div class="q"><button data-d="-1" data-k="${k}" aria-label="Quitar uno">−</button>${x.q}<button data-d="1" data-k="${k}" aria-label="Añadir uno">+</button></div></div><button class="rm" data-rm="${k}">Quitar</button></div>`;
  }).join('') : '<div class="empty">Tu bolsa está vacía. Las nueve piezas te esperan.</div>';
  const tot = cart.reduce((a, x) => a + x.q * P[x.i].p, 0);
  $('#total').textContent = fmt(tot);
  const left = 100 - tot;
  $('#ship').innerHTML = (left > 0 ? `Te faltan ${fmt(left)} para el envío gratis` : 'Envío gratis desbloqueado') + `<i><b style="width:${clamp(tot, 0, 100)}%"></b></i>`;
}
function openBag(v = true) {
  drawer.classList.toggle('on', v); shade.classList.toggle('on', v);
  if (lenis) v ? lenis.stop() : (!qvOpen && lenis.start());
}
$('#openBag').addEventListener('click', e => { e.preventDefault(); openBag(); });
$('#closeBag').addEventListener('click', () => openBag(false));
shade.addEventListener('click', () => openBag(false));
document.addEventListener('click', e => {
  const q = e.target.closest('[data-quick]'); if (q) addToBag(+q.dataset.quick, 'M');
  const d = e.target.closest('[data-d]'); if (d) { const it = cart[+d.dataset.k]; it.q += +d.dataset.d; if (it.q < 1) cart.splice(+d.dataset.k, 1); renderCart(); }
  const r = e.target.closest('[data-rm]'); if (r) { cart.splice(+r.dataset.rm, 1); renderCart(); }
  const o = e.target.closest('[data-open]'); if (o) openQV(+o.dataset.open);
});
$('#pay').addEventListener('click', () => toast(cart.length ? 'Demo: aquí iría la pasarela de pago' : 'Tu bolsa está vacía'));
$('#nf').addEventListener('submit', e => { e.preventDefault(); e.target.reset(); toast('Gracias. Te escribiremos pronto.'); });
renderCart();

/* ---------- vista rápida ---------- */
const qv = $('#qv'); let qvOpen = false, qvI = 0, qvSize = 'M';
function fillQV(i) {
  qvI = (i + P.length) % P.length; const p = P[qvI];
  $('#qvImg').src = src(p.img); $('#qvImg').alt = p.n;
  $('#qvCat').textContent = `${p.cat} · ${String(qvI + 1).padStart(2, '0')} / 09`;
  $('#qvN').textContent = p.n; $('#qvP').textContent = fmt(p.p);
  $('#qvD').textContent = p.d; $('#qvC').textContent = p.c;
  $('#qvS').innerHTML = SIZES.map(s => `<button data-s="${s}" class="${s === qvSize ? 'on' : ''}">${s}</button>`).join('');
}
function openQV(i) { fillQV(i); qv.classList.add('on'); qvOpen = true; lenis && lenis.stop(); openBag(false); }
function closeQV() { qv.classList.remove('on'); qvOpen = false; lenis && lenis.start(); }
$('#qvS').addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (!b) return; qvSize = b.dataset.s; $$('button', $('#qvS')).forEach(x => x.classList.toggle('on', x === b)); });
$('#qvAdd').addEventListener('click', () => addToBag(qvI, qvSize));
$('#qvX').addEventListener('click', closeQV);
$('#qvPrev').addEventListener('click', () => fillQV(qvI - 1));
$('#qvNext').addEventListener('click', () => fillQV(qvI + 1));
addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeQV(); openBag(false); }
  if (qvOpen && e.key === 'ArrowRight') fillQV(qvI + 1);
  if (qvOpen && e.key === 'ArrowLeft') fillQV(qvI - 1);
});

/* ---------- revelados ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
  $$('[data-count]', e.target).forEach(countUp);
}), { threshold: .2 });
$$('.rv, #fword').forEach(el => io.observe(el));
function countUp(el) {
  const to = +el.dataset.count, t0 = performance.now();
  (function step(t) { const k = clamp((t - t0) / 1600, 0, 1); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); })(t0);
}

/* ---------- escenas ligadas al scroll ---------- */
const hero = $('#hero'), hword = $('#hword'), cols = $$('.tri .col');
const mani = $('#mani'), coll = $('#coll'), track = $('#track'), look = $('#look');
const pbar = $('#prog i'), cnt = $('#cnt');
const floats = $$('#atelier .fl');
const prods = $$('.prod');
function prog(el) { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight), 0, 1); }
function sizeColl() { coll.style.height = (track.scrollWidth - innerWidth + innerHeight) + 'px'; }
sizeColl(); addEventListener('resize', sizeColl); addEventListener('load', sizeColl);

let vel = 0;
function frame(t) {
  if (lenis) lenis.raf(t);
  const y = scrollY, H = innerHeight;
  vel = lerp(vel, lenis ? lenis.velocity : 0, .2);
  window.__vel = vel;

  /* cursor */
  cx = lerp(cx, mx, .2); cy = lerp(cy, my, .2);
  dot.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
  lbl.style.transform = `translate(${cx}px,${cy}px) translate(-50%,-50%)`;
  prev.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%) rotate(${clamp((mx - cx) * .15, -12, 12)}deg)`;

  /* hero */
  if (y < H * 1.3) {
    cols.forEach(c => { c.style.transform = `translateY(${y * +c.dataset.sp}px)`; });
    hword.style.transform = `translateY(calc(-50% + ${y * .45}px)) scale(${1 - y * .00035})`;
  }

  /* manifiesto */
  const pm = prog(mani), lit = pm * words.length * 1.2;
  for (let i = 0; i < words.length; i++) words[i].style.opacity = .12 + .88 * clamp(lit - i, 0, 1);

  /* colección horizontal */
  const pc = prog(coll), dist = track.scrollWidth - innerWidth;
  track.style.transform = `translate3d(${-pc * dist}px,0,0)`;
  pbar.style.transform = `scaleX(${pc})`;
  let best = 0, bd = 1e9;
  prods.forEach((p, i) => { const r = p.getBoundingClientRect(), d = Math.abs(r.left + r.width / 2 - innerWidth / 2); if (d < bd) { bd = d; best = i; } });
  cnt.textContent = `${String(best + 1).padStart(2, '0')} / 09`;

  /* lookbook */
  const pl = prog(look), q = clamp(pl * 2.4, 0, 2);
  lks.forEach((l, i) => {
    const r = i === 0 ? 1 : clamp(q - (i - 1), 0, 1);
    const e = 1 - Math.pow(1 - r, 3);
    l.style.clipPath = `inset(${(1 - e) * 100}% 0 0 0)`;
    const im = l.firstElementChild.firstElementChild;
    const next = i < lks.length - 1 ? clamp(q - i, 0, 1) : 0;
    im.style.transform = `scale(${1.25 - .25 * e + next * .08}) translateY(${(1 - e) * 8 - next * 4}vh)`;
  });

  /* atelier: parallax */
  floats.forEach(f => {
    const r = f.getBoundingClientRect();
    if (r.bottom < -400 || r.top > H + 400) return;
    const off = (r.top + r.height / 2 - H / 2);
    f.firstElementChild.style.transform = `translate3d(0,${-off * +f.firstElementChild.dataset.sp}px,0)`;
  });

  if (window.__gl) window.__gl(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------- preloader ligado a la carga real ---------- */
const pre = $('#pre'), pcEl = $('#pc'), stack = $$('#pre .stack img');
const imgs = $$('img').filter(i => i.closest('#pre') === null);
let loaded = 0, shown = 0, si = 0;
const total = imgs.length;
imgs.forEach(i => { if (i.complete) loaded++; else { i.addEventListener('load', () => loaded++); i.addEventListener('error', () => loaded++); } });
const t0 = performance.now(), MIN = reduce ? 0 : 2200;
const flip = setInterval(() => { stack.forEach((s, k) => s.classList.toggle('on', k === si % stack.length)); si++; }, 170);
(function tick() {
  const real = total ? loaded / total : 1;
  const timeP = clamp((performance.now() - t0) / MIN, 0, 1);
  const target = Math.min(real, timeP) * 100;
  shown = lerp(shown, target, .12);
  if (target >= 100 && shown > 99.4) shown = 100;
  pcEl.textContent = Math.floor(shown);
  if (shown >= 100 || performance.now() - t0 > 9000) return finish();
  requestAnimationFrame(tick);
})();
function finish() {
  clearInterval(flip); pcEl.textContent = 100;
  setTimeout(() => {
    pre.classList.add('done'); document.body.classList.remove('lock'); document.body.classList.add('ready');
    window.__heroReady = true; lenis && lenis.start(); sizeColl();
    setTimeout(() => pre.remove(), 1400);
  }, reduce ? 0 : 250);
}
})();
