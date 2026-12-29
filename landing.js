const $ = s => document.querySelector(s), quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.documentElement.classList.add('js');

/* Lo que hoy se hace a mano, y qué pasa cuando lo hace el sistema */
const TAREAS = [
  ['Pasar pedidos de WhatsApp a la planilla', 'El pedido entra solo, con cliente, producto y cantidad.'],
  ['Confirmar turnos uno por uno', 'El recordatorio sale solo y la respuesta actualiza la agenda.'],
  ['Comparar facturas con remitos', 'Se cruzan solos. Te avisa cuando algo no coincide.'],
  ['Contar cuánto stock queda', 'Se descuenta con cada venta y lo ves desde el celular.'],
  ['Reclamar pagos vencidos', 'El aviso sale el día que vence y queda registrado.'],
  ['Armar el reporte del lunes', 'El lunes ya está hecho, con los números del día.']
];
const CLIENTES = [['logo_estudio_CVRS.jpg', 'Casal, Vecchi, Rodríguez Spuch y Asoc.', 1], ['Logo-IAN-Capital-Humano.png', 'IAN Capital Humano', 1], ['logo.png', 'Spotter'], ['icono_spa_services.jfif', 'CPA Services SRL', 1], ['website-header-logo-01.png', 'Centro Pelegri', 1], ['logo-completo-envar-1-150x150.png', 'Envar S.A.', 1], ['logo-grupo-innovare.jpg', 'Grupo Innovare'], ['logo-ap-nutricion.png', 'AP Nutrición']];
const SERVICIOS = [
  ['Sistemas a medida', 'Un programa pensado para cómo trabaja tu negocio, en lugar de adaptarte vos a uno armado.', ['Gestión de pedidos, stock y clientes', 'Portales para clientes o proveedores', 'Paneles para ver cómo viene el negocio']],
  ['Automatizaciones', 'Conectamos lo que ya usás para que los datos pasen solos de un lado a otro.', ['Avisos y recordatorios por WhatsApp', 'Carga de datos sin copiar y pegar', 'Reportes que se arman solos']],
  ['Inteligencia artificial', 'La usamos donde hace falta leer, entender o responder, con reglas claras y control de una persona.', ['Asistentes que atienden consultas y dan turnos', 'Lectura de facturas, remitos y mails', 'Búsqueda de respuestas en tus documentos']]
];
const PASOS = [
  ['Auditoría', 'Entendemos cómo trabajás hoy y qué conviene resolver primero. Es gratis.'],
  ['Propuesta', 'Un plan claro: qué hacemos, cómo y qué podés esperar. Sin tecnicismos ni letra chica.'],
  ['Construcción', 'Construimos y probamos todo. Vos no necesitás saber nada técnico.'],
  ['Mantenimiento', 'Monitoreamos, ajustamos y mejoramos. El sistema trabaja y nosotros te respaldamos.']
];

/* Portada: las letras crecen cerca del mouse o del dedo */
const h1 = $('h1'), letras = [];
h1.querySelectorAll('span').forEach(s => { const t = s.textContent; s.textContent = ''; s.setAttribute('aria-hidden', true); for (const c of t) { const i = document.createElement('i'); i.textContent = c; s.append(i); letras.push(i); } });
if (!quieto) {
  const z = $('#inicio'), mover = e => { const R = innerWidth * .17; for (const i of letras) { const r = i.getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, (e.clientY - r.top - r.height / 2) * .8); i.style.setProperty('--c', Math.max(0, 1 - d / R).toFixed(2)); } }, soltar = () => letras.forEach(i => i.style.setProperty('--c', 0));
  z.addEventListener('pointermove', mover); z.addEventListener('pointerdown', mover); z.addEventListener('pointerleave', soltar); z.addEventListener('pointercancel', soltar);
}

/* Entrada: el logo pasa del medio de la pantalla a la barra a medida que se baja */
const cab = $('#cab'), entrada = $('#entrada'), medir = () => { const k = entrada.offsetHeight ? Math.min(1, Math.max(0, 1 - scrollY / entrada.offsetHeight)).toFixed(4) : 0; cab.style.setProperty('--k', k); h1.style.setProperty('--k', k); };
const ubicar = () => { const t = h1.getBoundingClientRect(), y = t.top - h1.closest('section').getBoundingClientRect().top, e = document.documentElement.style; e.setProperty('--tit', y + 'px'); e.setProperty('--ren', y + t.height / 2 + 'px'); medir(); };
addEventListener('scroll', medir, { passive: true }); addEventListener('resize', ubicar); document.fonts?.ready.then(ubicar); ubicar();

/* Tareas a mano */
const hechas = new Set(), caja = $('#tareas');
$('#rueda').innerHTML = [6, 5, 4, 3, 2, 1, 0].map(n => `<i>${n}</i>`).join('');
caja.innerHTML = TAREAS.map(([a, h], i) => `<button type="button" class="tarea" aria-pressed="false" data-i="${i}"><span class="a">${a}</span><span class="h" aria-hidden="true">${h}</span></button>`).join('');
const contar = n => {
  $('#rueda').style.setProperty('--i', n); const q = TAREAS.length - n;
  $('#cTit').textContent = q === 1 ? 'tarea a mano' : 'tareas a mano';
  $('#cSub').innerHTML = !n ? 'Tocá las que hacés en tu negocio' : `<a href="#contacto">${q ? 'Contanos cómo hacés ' + (n === 1 ? 'esta' : 'estas ' + n) : 'Contanos cuáles son las tuyas'}</a>`;
};
const marcar = (i, si) => { const b = caja.children[i]; b.setAttribute('aria-pressed', si); b.querySelector('.h').setAttribute('aria-hidden', !si); };
const elegir = i => {
  hechas.has(i) ? hechas.delete(i) : hechas.add(i); marcar(i, hechas.has(i)); contar(hechas.size);
  $('#voz').textContent = hechas.has(i) ? TAREAS[i][1] : ''; pasarAlFormulario();
};
/* Una sola muestra al entrar, para que se entienda que se toca. No cuenta como elegida */
let muestra = 0, vista = quieto;
new IntersectionObserver((l, o) => { if (!l[0].isIntersecting || vista) return; vista = true; o.disconnect(); muestra = setTimeout(() => { marcar(0, true); contar(1); $('#cSub').textContent = 'Así queda cuando la hace el sistema'; muestra = setTimeout(cortar, 2600); }, 500); }, { threshold: .5 }).observe(caja);
function cortar() { if (!muestra) return; clearTimeout(muestra); muestra = 0; marcar(0, false); contar(hechas.size); }
caja.addEventListener('click', e => { const b = e.target.closest('.tarea'); if (b) { vista = true; cortar(); elegir(+b.dataset.i); } });

/* Lo que se tocó arriba, y las horas, llegan al formulario y al mensaje de WhatsApp */
let horas = 0;
function pasarAlFormulario() {
  [...$('#opciones').children].forEach((b, i) => { if (i < TAREAS.length) b.setAttribute('aria-pressed', hechas.has(i)); });
  const l = [...hechas].map(i => '• ' + TAREAS[i][0]);
  const m = (l.length ? 'Hola, quiero dejar de hacer esto a mano:\n' + l.join('\n') : horas ? 'Hola, quiero hacer menos tareas a mano.' : '') + (horas ? `\nHoy se nos van unas ${horas} horas por semana.` : '');
  $('#wpp').href = 'https://wa.me/541156604854' + (m ? '?text=' + encodeURIComponent(m) : '');
}

/* Clientes: da vueltas solo, y se puede arrastrar o deslizar. Hay tres copias y siempre se mira la del medio */
const vuelta = $('#vuelta'), fila = $('#logos');
fila.innerHTML = [0, 1, 2].map(c => CLIENTES.map(([f, n, al]) => `<li${c === 1 ? '' : ' aria-hidden="true"'}><img src="assets/${f}" alt="${n}" class="${al ? 'al' : ''}" draggable="false"><span aria-hidden="true">${n}</span></li>`).join('')).join('');
{
  let x = 0, antes = 0, encima = false, agarre = null, espera = 0, aLaVista = false;
  const largo = () => fila.children[CLIENTES.length].offsetLeft - fila.children[0].offsetLeft;
  const ir = v => { const l = largo(); if (!l) return; x = l + ((v % l) + l) % l; vuelta.scrollLeft = x; };
  const pausar = () => { espera = performance.now() + 1800; };
  const paso = t => {
    if (!aLaVista) return; const dt = Math.min(50, t - antes); antes = t;
    if (agarre === null) { if (Math.abs(vuelta.scrollLeft - x) > 2) ir(vuelta.scrollLeft); if (!quieto && !encima && t > espera) ir(x + dt * .055); }
    requestAnimationFrame(paso);
  };
  new IntersectionObserver(l => { const si = l[0].isIntersecting; if (si && !aLaVista) { aLaVista = true; antes = performance.now(); if (!x) ir(0); requestAnimationFrame(paso); } aLaVista = si; }).observe(vuelta);
  vuelta.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') encima = true; });
  vuelta.addEventListener('pointerleave', () => encima = false);
  vuelta.addEventListener('focus', () => { if (vuelta.matches(':focus-visible')) encima = true; }); vuelta.addEventListener('blur', () => encima = false);
  for (const ev of ['touchstart', 'touchmove', 'wheel', 'keydown']) vuelta.addEventListener(ev, pausar, { passive: true });
  vuelta.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; agarre = e.clientX + x; vuelta.setPointerCapture(e.pointerId); vuelta.classList.add('agarrado'); });
  vuelta.addEventListener('pointermove', e => { if (agarre !== null) { const q = agarre - e.clientX; ir(q); agarre += x - q; } });
  for (const ev of ['pointerup', 'pointercancel']) vuelta.addEventListener(ev, () => { agarre = null; vuelta.classList.remove('agarrado'); });
  addEventListener('resize', () => ir(x));
}

/* Qué hacemos: la franja elegida se ensancha y su dibujo se pone a trabajar */
const DIBUJOS = [
  '<path d="M20 40h360v300H20z" opacity=".35"/><path d="M20 40h360v44H20z"/><g class="fila"><path d="M50 116h180v34H50z"/><path d="M50 172h260v34H50z"/><path d="M50 228h130v34H50z"/><path d="M50 284h220v34H50z"/></g>',
  '<path d="M20 50h120v110H20zM260 50h120v110H260zM140 240h120v110H140z" opacity=".4"/><path d="M140 98h120v14H140zM313 160h14v142h-67v-14h53zM73 160h14v128h53v14H73z" opacity=".4"/><path class="dato" d="M-22-22h44v44h-44z"/>',
  '<path d="M80 20h240v340H80z" opacity=".35"/><path d="M112 60h120v20H112zM112 110h176v14H112zM112 146h176v14H112zM112 182h130v14H112zM112 250h80v20h-80zM222 250h66v20h-66zM112 300h176v26H112z"/><path class="lee" d="M50 0h300v16H50z"/>'
];
const franjas = $('#servicios'), LINEAS = [['Sistemas', 'a medida'], ['Automatizaciones'], ['Inteligencia', 'artificial']];
franjas.innerHTML = SERVICIOS.map(([t, d, l], i) => `<div class="fr"><svg viewBox="0 0 400 400" aria-hidden="true">${DIBUJOS[i]}</svg><h3><button type="button" aria-controls="s${i}" aria-label="${t}">${LINEAS[i].map(x => `<span>${x}</span>`).join('')}</button></h3><div class="det" id="s${i}"><div><p>${d}</p><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul></div></div></div>`).join('');
const abrirFranja = f => { if (f) [...franjas.children].forEach(x => { x.classList.toggle('ab', x === f); x.querySelector('button').setAttribute('aria-expanded', x === f); }); };
abrirFranja(franjas.children[0]);
franjas.addEventListener('click', e => abrirFranja(e.target.closest('.fr')));
franjas.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) abrirFranja(e.target.closest('.fr')); });
if (matchMedia('(hover:hover) and (min-width:801px)').matches) franjas.addEventListener('pointerover', e => abrirFranja(e.target.closest('.fr')));

/* Las horas de una semana, vistas en un año: 52 semanas de lunes a viernes, días de 8 horas */
const rango = $('#horas'), dias = $('#dias'); dias.innerHTML = '<i></i>'.repeat(260);
const calcular = () => {
  const n = +rango.value, a = n * 52, d = Math.round(a / 8);
  rango.style.setProperty('--p', (n - 1) / 39); rango.setAttribute('aria-valuetext', `${n} horas por semana`);
  $('#hSem').textContent = n === 1 ? '1 hora' : n + ' horas'; $('#hAnio').textContent = a.toLocaleString('es-AR');
  $('#hDias').textContent = `Son ${d} días de trabajo de 8 horas, de los 260 que tiene el año de lunes a viernes.`;
  [...dias.children].forEach((x, i) => x.classList.toggle('si', i < d));
};
rango.addEventListener('input', () => { horas = +rango.value; calcular(); pasarAlFormulario(); }); calcular();

/* Cómo trabajamos: el bloque rojo viaja al paso elegido */
const pasos = $('#pasos'); pasos.innerHTML = PASOS.map(([t, d], i) => `<button type="button" class="paso" aria-pressed="${!i}"><b aria-hidden="true">${i + 1}</b><strong>${t}</strong><span>${d}</span></button>`).join('');
const paso = b => { if (!b) return; [...pasos.children].forEach((x, i) => { x.setAttribute('aria-pressed', x === b); if (x === b) pasos.style.setProperty('--p', i); }); };
for (const ev of ['click', 'pointerover', 'focusin']) pasos.addEventListener(ev, e => paso(e.target.closest('.paso')));

/* Botones: el relleno sale de donde entró el mouse */
document.addEventListener('pointerover', e => { const b = e.target.closest?.('.bot'); if (!b || b.contains(e.relatedTarget)) return; const r = b.getBoundingClientRect(); b.style.setProperty('--mx', e.clientX - r.left + 'px'); b.style.setProperty('--my', e.clientY - r.top + 'px'); });

const menu = $('#menu'), abrir = $('#abrir'), poner = si => { menu.classList.toggle('on', si); abrir.setAttribute('aria-expanded', si); abrir.textContent = si ? 'Cerrar' : 'Menú'; };
abrir.onclick = () => poner(!menu.classList.contains('on')); menu.onclick = e => e.target.closest('a') && poner(false);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('on')) { poner(false); abrir.focus(); } });

const ojo = new IntersectionObserver(l => l.forEach(x => { if (x.isIntersecting) { x.target.classList.add('ya'); ojo.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.ver').forEach(x => ojo.observe(x));

/* Formulario: una pregunta por paso. */
const form = $('#form'), hojas = [...form.querySelectorAll('fieldset')]; let hoja = 0;
$('#opciones').innerHTML = [...TAREAS.map(t => t[0]), 'Otra cosa'].map((t, i) => `<button type="button" aria-pressed="false" data-o="${i}">${t}</button>`).join('');
$('#opciones').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.o; if (i < TAREAS.length) { vista = true; cortar(); return elegir(i); } const si = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', si); $('#otra').hidden = !si; if (si) $('#tarea').focus(); });
const verHoja = (n, lado) => {
  hoja = n; hojas.forEach((x, i) => x.hidden = i !== n); $('#error').textContent = ''; $('#atras').hidden = !n; $('#seguir').textContent = n === 2 ? 'Quiero que me escriban' : 'Seguir';
  $('.av').setAttribute('aria-valuenow', n + 1); $('.av i').style.transform = `scaleX(${(n + 1) / 3})`;
  if (!lado) return; if (!quieto) hojas[n].animate([{ opacity: 0, transform: `translateX(${lado * 70}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  (n ? hojas[n].querySelector('input') : hojas[0].querySelector('legend')).focus({ preventScroll: true });
};
verHoja(0); $('#atras').onclick = () => verHoja(hoja - 1, -1);

/* Se envía al mismo servicio de siempre. Si falla, no se pierde lo escrito y queda WhatsApp como salida */
form.addEventListener('submit', async e => {
  e.preventDefault(); if (!hoja) return verHoja(1, 1);
  const c = hoja === 1 ? $('#nombre') : $('#email'), mal = !c.value.trim() || !c.checkValidity(); c.setAttribute('aria-invalid', mal);
  $('#error').textContent = !mal ? '' : hoja === 1 ? 'Falta tu nombre.' : 'Revisá el mail: tiene que ser como nombre@empresa.com.';
  if (mal) return c.focus(); if (hoja === 1) return verHoja(2, 1);
  const boton = $('#seguir'); if (boton.disabled) return; boton.disabled = $('#atras').disabled = true; boton.textContent = 'Enviando...';
  const datos = new FormData(), otra = !$('#otra').hidden && $('#tarea').value.trim();
  datos.append('nombre', $('#nombre').value.trim()); datos.append('email', $('#email').value.trim());
  if (hechas.size) datos.append('tareas a mano', [...hechas].map(i => TAREAS[i][0]).join(', '));
  if (otra) datos.append('otra tarea', otra);
  if (horas) datos.append('horas por semana', horas);
  let ok = false;
  try { ok = (await fetch(window.TRS_CONFIG.formspreeUrl, { method: 'POST', body: datos, headers: { Accept: 'application/json' } })).ok; } catch {}
  if (!ok) { boton.disabled = $('#atras').disabled = false; boton.textContent = 'Quiero que me escriban'; $('#error').textContent = 'No se pudo enviar. Probá de nuevo o escribinos por WhatsApp.'; return; }
  const l = document.createElement('div'); l.className = 'listo'; const t = document.createElement('h3'); t.textContent = `Listo, ${$('#nombre').value.trim()}`; l.append(t);
  l.insertAdjacentHTML('beforeend', '<p>Te respondemos en menos de 24 horas. Revisá también la carpeta de spam.</p>'); form.replaceChildren(l); l.tabIndex = -1; l.focus();
});
