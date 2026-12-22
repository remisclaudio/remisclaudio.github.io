// WhatsApp de Claudio, con código de país (54), 9 y característica, sin espacios.
const NUMERO = ['549', '223', '454', '5768'].join('');

const $ = (id) => document.getElementById(id);
const formulario = $('pedido');
const texto = (id) => $(id).value.trim().replace(/\s+/g, ' ');
let paso = 1;
let diaElegido = false;

function hoy() {
  const f = new Date();
  const dos = (n) => String(n).padStart(2, '0');
  return f.getFullYear() + '-' + dos(f.getMonth() + 1) + '-' + dos(f.getDate());
}

// El día arranca en la fecha actual hasta que el cliente elige otro.
function ponerHoy() {
  $('dia').min = hoy();
  if (!diaElegido) $('dia').value = hoy();
}

function detalle() {
  const dia = $('dia').value;
  return [
    'Desde: ' + texto('desde'),
    'Hasta: ' + texto('hasta'),
    'Día: ' + (dia ? dia.split('-').reverse().slice(0, 2).join('/') : 'a coordinar'),
    'Hora: ' + ($('hora').value || 'a coordinar'),
    $('vuelta').checked ? 'Ida y vuelta' : 'Solo ida'
  ].join('\n');
}

function actualizar() {
  const mensaje = 'Hola Claudio, soy ' + texto('nombre') + '. Quiero pedir un viaje.\n' + detalle() + '\n¿Cuánto sale?';
  $('resumen').textContent = detalle();
  $('enviar').href = 'https://wa.me/' + NUMERO + '?text=' + encodeURIComponent(mensaje);
}

function error(n) {
  const faltan = [];
  if (n === 1) {
    if (!texto('desde')) faltan.push(['desde', 'desde dónde salís']);
    if (!texto('hasta')) faltan.push(['hasta', 'hasta dónde vas']);
  }
  if (n === 2 && $('dia').value && $('dia').value < hoy()) return ['dia', 'Ese día ya pasó. Elegí otro.'];
  if (n === 3 && !texto('nombre')) faltan.push(['nombre', 'tu nombre']);
  return faltan.length ? [faltan[0][0], 'Te falta completar: ' + faltan.map((x) => x[1]).join(', ') + '.'] : null;
}

function revisar(n) {
  const e = error(n);
  $('aviso').textContent = e ? e[1] : '';
  if (e) $(e[0]).focus();
  return !e;
}

function mostrar(n, enfocar) {
  // Nunca se muestra una tarjeta si falta algo en las anteriores.
  for (let i = 1; i < n; i++) if (error(i)) { n = i; break; }
  paso = n;
  ponerHoy();
  actualizar();
  document.querySelectorAll('[data-paso]').forEach((s) => { s.hidden = Number(s.dataset.paso) !== paso; });
  $('numero').textContent = paso;
  $('avance').style.width = ['34%', '67%', '100%'][paso - 1];
  $('aviso').textContent = '';
  if (enfocar) {
    document.querySelector('[data-paso="' + paso + '"] h1').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

formulario.addEventListener('submit', (e) => {
  e.preventDefault();
  if (paso === 3) { $('enviar').click(); return; }
  if (!revisar(paso)) return;
  history.pushState({ paso: paso + 1 }, '');
  mostrar(paso + 1, true);
});

// El botón Atrás del celular vuelve a la tarjeta anterior.
window.addEventListener('popstate', (e) => mostrar((e.state && e.state.paso) || 1, true));
document.querySelectorAll('.volver').forEach((b) => b.addEventListener('click', () => history.back()));

$('dia').addEventListener('input', () => { diaElegido = true; });
formulario.addEventListener('input', () => { actualizar(); $('aviso').textContent = ''; });

$('enviar').addEventListener('click', (e) => {
  ponerHoy();
  actualizar();
  if (!revisar(3)) e.preventDefault();
});

document.addEventListener('visibilitychange', () => { if (!document.hidden) { ponerHoy(); actualizar(); } });

history.replaceState({ paso: 1 }, '');
mostrar(1, false);

// Instalación como app
const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let pedidoInstalar = null;

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  pedidoInstalar = e;
  $('instalar').hidden = false;
});
window.addEventListener('appinstalled', () => { $('instalar').hidden = true; });
if (iphone && !instalada) $('instalar').hidden = false;

$('instalar').addEventListener('click', async () => {
  if (!pedidoInstalar) { $('ayuda').hidden = !$('ayuda').hidden; return; }
  const p = pedidoInstalar;
  pedidoInstalar = null;
  $('instalar').hidden = true;
  await p.prompt();
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
