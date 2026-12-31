// The hour of the valley: five pictures from the same place, one laid over the other.
const EN = document.documentElement.lang === 'en'; // index.html is in English, pt.html in Portuguese
const HORAS = ['amanhecer', 'dia', 'entardecer', 'noite', 'madrugada'], NOMES = EN ? ['dawn', 'day', 'dusk', 'night', 'small hours'] : HORAS;
const vale = document.getElementById('vale'), relogio = document.getElementById('relogio'), nome = document.getElementById('hora-nome');
addEventListener('load', async () => {
  const alta = matchMedia('(max-aspect-ratio: 1/1)'), noite = vale.querySelector('img');
  const foto = (i, h) => { const f = s => `capa/img/vale-${h}${s}.webp?v=3`; i.sizes = '100vw'; i.srcset = alta.matches ? f('-p') : `${f('')} 1920w, ${f('-g')} 2560w`; i.src = f(alta.matches ? '-p' : ''); }; // the large one only where the screen has the pixels
  const fotos = HORAS.map(h => { const i = new Image(); i.alt = ''; foto(i, h); i.style.opacity = 0; return i; });
  await Promise.all(fotos.map(i => i.decode().catch(() => {})));
  vale.append(...fotos);
  alta.addEventListener('change', () => fotos.forEach((i, n) => foto(i, HORAS[n])));
  const mostra = () => {
    const v = +relogio.value, a = Math.floor(v);
    fotos.forEach((i, n) => { i.style.opacity = n === a ? 1 : n === a + 1 ? v - a : 0; });
    nome.textContent = NOMES[Math.round(v)]; relogio.setAttribute('aria-valuetext', nome.textContent);
  };
  relogio.addEventListener('input', mostra); mostra(); noite.style.opacity = 1;
  relogio.addEventListener('keydown', e => { // the arrows go hour by hour
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
    e.preventDefault(); relogio.value = Math.max(0, Math.min(4, Math.round(+relogio.value) + d)); mostra();
  });
  document.getElementById('hora').hidden = false;
});

// Photos, large.
const visor = document.getElementById('visor'), grande = document.getElementById('visor-img'), legenda = document.getElementById('visor-legenda');
const grade = [...document.querySelectorAll('#grade .foto')]; let atual = 0;
function abre(b) {
  atual = grade.indexOf(b); const so = atual < 0;
  grande.src = `capa/img/${b.dataset.foto}.webp?v=3`; grande.alt = b.querySelector('img').alt; legenda.textContent = b.dataset.legenda || '';
  for (const id of ['antes', 'depois']) document.getElementById(id).hidden = so;
  if (!visor.open) visor.showModal();
}
const passa = d => { if (atual >= 0) abre(grade[(atual + d + grade.length) % grade.length]); };
document.querySelectorAll('.foto').forEach(b => b.addEventListener('click', () => abre(b)));
document.getElementById('antes').addEventListener('click', () => passa(-1));
document.getElementById('depois').addEventListener('click', () => passa(1));
document.getElementById('fechar').addEventListener('click', () => visor.close());
visor.addEventListener('click', e => { if (e.target === visor || e.target.tagName === 'FIGURE') visor.close(); });
visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') passa(-1); if (e.key === 'ArrowRight') passa(1); });

// Download: on Windows the buttons are lit and say so.
if (/Win/.test(navigator.platform)) {
  document.querySelector('#windows .pedra').classList.add('acesa');
  document.getElementById('baixe').textContent = EN ? 'Download for Windows' : 'Baixar para Windows';
}

// One trailer at a time.
const videos = [...document.querySelectorAll('.videos video')];
videos.forEach(v => v.addEventListener('play', () => videos.forEach(o => { if (o !== v) o.pause(); })));
