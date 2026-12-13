// Idioma de la página: lo marca <html lang> (es en kawoq.lat, en en /en/).
// Un solo main.js para las dos versiones: t('texto en español', 'English text').
const EN = document.documentElement.lang === 'en';
const t = (es, en) => (EN ? en : es);
// Equivalente aproximado en dólares (solo en inglés), redondeado a US$5.
const TASA = 7.7;
const usd = (n) => 'US$' + (Math.round(n / TASA / 5) * 5).toLocaleString('en-US');
// Carpeta donde está main.js: así las rutas de img/ sirven desde / y desde /en/.
const BASE = new URL('.', document.currentScript ? document.currentScript.src : location.href);

// Menú en celular
const hdr = document.querySelector('.top');
const btn = document.querySelector('.menu-btn');
if (hdr && btn) {
  const set = (open) => {
    hdr.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open);
    btn.innerHTML = `<svg aria-hidden="true"><use href="#i-${open ? 'close' : 'menu'}"/></svg>`;
  };
  btn.addEventListener('click', () => set(!hdr.classList.contains('open')));
  hdr.querySelectorAll('.nav a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
}

// Aparición suave al hacer scroll
const items = document.querySelectorAll('.rv');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el) => io.observe(el));
} else {
  items.forEach((el) => el.classList.add('in'));
}

// Año del pie de página
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// Lluvia de la portada (Kawoq: tormenta y lluvia)
const lluvia = document.querySelector('.lluvia');
if (lluvia && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const ctx = lluvia.getContext('2d');
  let w = 0, h = 0, gotas = [], raf = 0, antes = 0;
  const nueva = (y) => {
    const z = 0.35 + Math.random() * 0.65;
    return { x: Math.random() * (w + 120), y: y ?? -40 - Math.random() * 200, z };
  };
  const medir = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    w = lluvia.clientWidth; h = lluvia.clientHeight;
    lluvia.width = w * dpr; lluvia.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    gotas = Array.from({ length: Math.min(110, Math.round(w / 11)) }, () => nueva(Math.random() * h));
  };
  const cuadro = (t) => {
    const dt = Math.min(0.05, (t - antes) / 1000 || 0); antes = t;
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = 'round';
    gotas.forEach((g, i) => {
      g.y += 520 * g.z * dt; g.x -= 70 * g.z * dt;
      if (g.y > h) gotas[i] = g = nueva();
      const l = 26 * g.z;
      ctx.strokeStyle = `rgba(140,225,214,${0.2 * g.z})`;
      ctx.lineWidth = 1.5 * g.z;
      ctx.beginPath(); ctx.moveTo(g.x, g.y); ctx.lineTo(g.x - l * 0.13, g.y + l); ctx.stroke();
    });
    raf = requestAnimationFrame(cuadro);
  };
  medir();
  // En celular la barra de direcciones cambia el alto al hacer scroll: solo se vuelve
  // a medir si cambia el ancho, para que la lluvia no se reinicie a cada rato.
  addEventListener('resize', () => { if (lluvia.clientWidth !== w) medir(); });
  new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting) { antes = performance.now(); raf = requestAnimationFrame(cuadro); }
  }).observe(lluvia);
}

// Calculadora de comisiones
const calc = document.getElementById('calc');
if (calc) {
  const q = (n) => 'Q' + Math.round(n).toLocaleString('en-US');
  const ver = (k, v) => { document.querySelector(`[data-o="${k}"]`).textContent = v; };
  const res = (k) => document.querySelector(`[data-r="${k}"]`);
  const calcular = () => {
    const tarifa = +calc.elements.tarifa.value, noches = +calc.elements.noches.value, com = +calc.elements.com.value;
    const anual = tarifa * noches * com / 100 * 12;
    ver('tarifa', q(tarifa)); ver('noches', noches); ver('com', com + '%');
    res('anual').textContent = q(anual);
    res('mitad').textContent = q(anual / 2) + t('', ` (≈ ${usd(anual / 2)})`);
    if (res('anual-usd')) res('anual-usd').textContent = `≈ ${usd(anual)}`;
    // Meses de ahorro (la mitad de las comisiones) que cubren el Plan Plus
    const meses = Math.ceil(6000 / (anual / 2 / 12));
    const plazo = meses <= 1 ? t('en menos de <b>un mes</b>', 'in <b>less than a month</b>')
      : meses > 24 ? t('en <b>más de dos años</b>', 'in <b>more than two years</b>')
      : t(`en unos <b>${meses} meses</b>`, `in about <b>${meses} months</b>`);
    res('recupera').innerHTML = t(`Con ese ahorro, el Plan Plus de Q6,000 se paga solo ${plazo}.`,
      `With those savings, the Q6,000 Plus Plan pays for itself ${plazo}.`);
    res('wa').href = 'https://wa.me/50230038471?text=' + encodeURIComponent(t(
      `Hola Kawoq, calculé que pago unos ${q(anual)} al año en comisiones. Quiero más reservas directas.`,
      `Hi Kawoq, I worked out that I pay about ${q(anual)} a year in commissions. I'd like more direct bookings.`));
  };
  calc.addEventListener('input', calcular);
  calc.addEventListener('submit', (e) => e.preventDefault());
  calcular();
}

// Demostración de RoomDesk
const demo = document.getElementById('demo');
if (demo) {
  const dias = t(['lunes 14', 'martes 15', 'miércoles 16', 'jueves 17', 'viernes 18', 'sábado 19', 'domingo 20'],
    ['Monday 14', 'Tuesday 15', 'Wednesday 16', 'Thursday 17', 'Friday 18', 'Saturday 19', 'Sunday 20']);
  const grid = demo.querySelector('.rd-grid'), red = demo.querySelector('[data-red]');
  const msg = demo.querySelector('[data-msg]'), boton = demo.querySelector('.rd-net');
  const cabeza = [...grid.children].slice(0, 8);
  // cuarto, primer día, día de salida, nombre, color
  const fijas = [[1, 0, 3, 'M. López', 'a'], [1, 4, 7, 'J. Martin', 'm'], [2, 1, 5, t('Grupo Ruiz', 'Ruiz group'), 'j'], [3, 0, 2, 'A. Chen', 'm'], [3, 3, 7, 'L. Pérez', 'a'], [4, 4, 6, 'S. Díaz', 'a'], [5, 0, 4, 'K. Müller', 'm']];
  const suyas = new Map();
  let sinRed = false;
  const pintar = (foco) => {
    grid.replaceChildren(...cabeza);
    const poner = (el, r, c) => { el.style.gridRow = r + 1; el.style.gridColumn = c; grid.append(el); return el; };
    for (let r = 1; r <= 5; r++) {
      const et = document.createElement('span'); et.className = 'h'; et.textContent = t('Hab. ', 'Room ') + r; poner(et, r, '1');
      for (let d = 0; d < 7; d++) {
        const f = fijas.find((x) => x[0] === r && d >= x[1] && d < x[2]);
        if (f) {
          if (d === f[1]) { const b = document.createElement('span'); b.className = 'bk ' + f[4]; b.textContent = f[3]; poner(b, r, `${d + 2}/${f[2] + 2}`); }
          continue;
        }
        const k = r + '-' + d, mia = suyas.get(k), b = document.createElement('button');
        b.type = 'button'; b.dataset.k = k;
        b.className = mia ? 'bk' + (mia === 'pend' ? ' pend' : '') : 'cel';
        b.textContent = mia ? t('Usted', 'You') : '+';
        b.setAttribute('aria-label', mia ? t(`Quitar su reserva: habitación ${r}, ${dias[d]}`, `Remove your booking: room ${r}, ${dias[d]}`)
          : t(`Reservar: habitación ${r}, ${dias[d]}`, `Book: room ${r}, ${dias[d]}`));
        poner(b, r, String(d + 2));
        if (k === foco) b.focus({ preventScroll: true });
      }
    }
  };
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k, [r, d] = k.split('-'), donde = t(`habitación ${r}, ${dias[d]}`, `room ${r}, ${dias[d]}`);
    if (suyas.delete(k)) msg.textContent = t(`Reserva quitada: ${donde}.`, `Booking removed: ${donde}.`);
    else {
      suyas.set(k, sinRed ? 'pend' : 'ok');
      msg.textContent = sinRed ? t(`Sin internet y no se perdió: ${donde} quedó guardada en el equipo.`, `No internet, nothing lost: ${donde} is saved on this device.`)
        : t(`Reservado: ${donde}.`, `Booked: ${donde}.`);
    }
    pintar(k);
  });
  boton.addEventListener('click', () => {
    sinRed = !sinRed;
    boton.textContent = sinRed ? t('Que vuelva el internet', 'Bring the internet back') : t('Simular que se va el internet', 'Simulate an internet outage');
    boton.setAttribute('aria-pressed', sinRed);
    red.textContent = sinRed ? t('Sin internet', 'Offline') : t('En línea', 'Online'); red.classList.toggle('off', sinRed);
    if (sinRed) msg.textContent = t('Se fue el internet. Siga reservando, RoomDesk no se detiene.', 'The internet is down. Keep booking: RoomDesk keeps working.');
    else {
      let n = 0; suyas.forEach((v, k) => { if (v === 'pend') { n++; suyas.set(k, 'ok'); } });
      msg.textContent = n
        ? t(`Volvió el internet: ${n === 1 ? '1 reserva sincronizada' : n + ' reservas sincronizadas'}.`, `Back online: ${n === 1 ? '1 booking synced' : n + ' bookings synced'}.`)
        : t('Volvió el internet. Todo al día.', 'Back online. Everything is up to date.');
      pintar();
    }
  });
  demo.classList.add('viva');
  demo.querySelector('.rd-pie').hidden = false;
  pintar();
}

// Cotizador
const cot = document.getElementById('cot');
if (cot) {
  const planes = { basico: [t('Plan Básico', 'Basic Plan'), 3900], plus: [t('Plan Plus', 'Plus Plan'), 6000], completo: [t('Hotel Completo', 'Complete Hotel'), 7900] };
  const roomdesk = { esencial: [t('RoomDesk Esencial', 'RoomDesk Essential'), 600], profesional: [t('RoomDesk Profesional', 'RoomDesk Professional'), 750], premium: ['RoomDesk Premium', 1200] };
  const q = (n) => 'Q' + n.toLocaleString('en-US');
  const ver = (k) => document.querySelector(`[data-c="${k}"]`);
  const texto = (k, t) => { ver(k).textContent = t; ver(k).hidden = !t; };
  const f = cot.elements;
  const cotizar = () => {
    const plan = planes[f.plan.value], completo = f.plan.value === 'completo';
    f.drone.disabled = completo; // ya va incluido en el paquete
    const drone = f.drone.checked && !completo, rd = roomdesk[f.roomdesk.value];
    const seg = f.seguridad.checked;
    const total = (plan ? plan[1] : 0) + (drone ? 2500 : 0) + (seg ? 1000 : 0);
    const cosas = [plan && plan[0], drone && t('fotos y tomas con drone', 'drone photos and video'), seg && t('revisión de seguridad', 'security review'), rd && rd[0]].filter(Boolean);
    const precio = total ? (drone ? t('desde ', 'from ') : '') + q(total) : '';
    const mes = rd ? t(`${q(rd[1])} al mes`, `${q(rd[1])} a month`) : '';
    ver('total').textContent = total ? q(total) : rd ? q(rd[1]) : 'Q0';
    if (ver('total-usd')) { const n = total || (rd ? rd[1] : 0); ver('total-usd').textContent = n ? `≈ ${usd(n)}${!total && rd ? ' a month' : ''}` : ''; }
    texto('detalle', !cosas.length ? t('Elija al menos un servicio.', 'Pick at least one service.')
      : (drone ? t('Desde. Incluye: ', 'Starting price. Includes: ') : '') + cosas.join(' + ') + (rd && !total ? t(', al mes', ', per month') : ''));
    texto('mes', rd && total ? t(`Más ${mes} de ${rd[0]}.`, `Plus ${mes} for ${rd[0]} (≈ ${usd(rd[1])}).`) : '');
    texto('tip', f.plan.value === 'plus' && drone ? t('Con Hotel Completo paga Q7,900 y ahorra Q600.', 'With Complete Hotel you pay Q7,900 and save Q600.') : '');
    const negocio = f.nombre.value.trim(), lugar = f.lugar.value.trim();
    ver('wa').href = 'https://wa.me/50230038471?text=' + encodeURIComponent([
      t('Hola Kawoq, quiero una cotización.', 'Hi Kawoq, I\'d like a quote.'),
      `${t('Negocio', 'Business')}: ${f.negocio.value}${negocio ? ' ' + negocio : ''}${lugar ? ', ' + lugar : ''}`,
      `${t('Me interesa', 'I\'m interested in')}: ${cosas.join(', ') || t('quiero que me orienten', 'I\'d like some advice')}`,
      (precio || mes) && `${t('Precio de referencia', 'Reference price')}: ${[precio, mes].filter(Boolean).join(' + ')}`,
    ].filter(Boolean).join('\n'));
  };
  cot.addEventListener('input', cotizar);
  cot.addEventListener('submit', (e) => e.preventDefault());
  cotizar();
}

// Galería de drone: al agregar archivos en img/drone/ y anotarlos aquí, la sección aparece sola.
// Ejemplo: { src: 'img/drone/semuc.jpg', alt: 'Pozas de Semuc Champey desde el aire' }
const tomas = [];
const videoPortada = ''; // Ejemplo: 'img/drone/portada.mp4'
const galeria = document.getElementById('galeria');
if (galeria && tomas.length) {
  const caja = galeria.querySelector('.tomas');
  tomas.forEach(({ src, alt }) => {
    const esVideo = src.endsWith('.mp4'), el = document.createElement(esVideo ? 'video' : 'img');
    if (esVideo) { el.controls = true; el.muted = true; el.playsInline = true; el.preload = 'metadata'; el.setAttribute('aria-label', alt); }
    else { el.alt = alt; el.loading = 'lazy'; }
    el.src = new URL(src, BASE).href; caja.append(el);
  });
  galeria.hidden = false;
}
const portada = document.querySelector('.hero');
if (portada && videoPortada && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const v = document.createElement('video');
  v.className = 'fondo'; v.muted = v.loop = v.autoplay = v.playsInline = true;
  v.setAttribute('aria-hidden', 'true'); v.src = new URL(videoPortada, BASE).href;
  portada.prepend(v); portada.classList.add('con-video');
}

// Copiar usuario y contraseña de la beta de RoomDesk
document.querySelectorAll('[data-copiar]').forEach((b) => {
  const span = b.querySelector('span');
  b.addEventListener('click', async () => {
    const valor = b.dataset.copiar;
    let ok = false;
    try { await navigator.clipboard.writeText(valor); ok = true; } catch (e) {
      // Respaldo para navegadores sin acceso al portapapeles
      const t = document.createElement('textarea');
      t.value = valor; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0';
      document.body.append(t); t.select();
      try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
      t.remove();
    }
    if (!ok) { // Si no se pudo copiar, deja el texto seleccionado para copiarlo a mano
      const r = document.createRange(); r.selectNodeContents(b.previousElementSibling);
      getSelection().removeAllRanges(); getSelection().addRange(r);
    }
    span.textContent = ok ? t('Copiado', 'Copied') : t('Selecciónelo', 'Select it');
    b.classList.toggle('hecho', ok);
    clearTimeout(b._t);
    b._t = setTimeout(() => { span.textContent = t('Copiar', 'Copy'); b.classList.remove('hecho'); }, 2000);
  });
});
