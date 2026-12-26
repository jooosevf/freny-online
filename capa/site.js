// The hour of the valley: five pictures from the same place, one laid over the other.
const HORAS = ['amanhecer', 'dia', 'entardecer', 'noite', 'madrugada'];
const vale = document.getElementById('vale'), relogio = document.getElementById('relogio'), nome = document.getElementById('hora-nome');
addEventListener('load', async () => {
  const alta = matchMedia('(max-aspect-ratio: 1/1)'), noite = vale.querySelector('img');
  const src = h => `capa/img/vale-${h}${alta.matches ? '-p' : ''}.webp`;
  const fotos = HORAS.map(h => { const i = new Image(); i.alt = ''; i.src = src(h); i.style.opacity = 0; return i; });
  await Promise.all(fotos.map(i => i.decode().catch(() => {})));
  vale.append(...fotos);
  alta.addEventListener('change', () => fotos.forEach((i, n) => { i.src = src(HORAS[n]); }));
  const mostra = () => {
    const v = +relogio.value, a = Math.floor(v);
    fotos.forEach((i, n) => { i.style.opacity = n === a ? 1 : n === a + 1 ? v - a : 0; });
    nome.textContent = HORAS[Math.round(v)]; relogio.setAttribute('aria-valuetext', nome.textContent);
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
  grande.src = `capa/img/${b.dataset.foto}.webp`; grande.alt = b.querySelector('img').alt; legenda.textContent = b.dataset.legenda || '';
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
