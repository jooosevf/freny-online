// The waiting list's form. The words live in the page (one page per language); this only sends.
const form = document.getElementById('form'), feito = document.getElementById('feito'), erro = document.getElementById('erro');
const email = form.elements.email, botao = form.querySelector('button'), sair = document.getElementById('sair');
const saiu = document.getElementById('saiu');
let saindo = false;

function falha(id) {
  erro.textContent = document.getElementById(id).textContent;
  erro.hidden = false;
  email.setAttribute('aria-invalid', String(id === 'e-email'));
  if (id === 'e-email') email.focus();
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  erro.hidden = true;
  email.removeAttribute('aria-invalid');
  if (!/^\S+@\S+\.\S{2,}$/.test(email.value.trim())) return falha('e-email');
  botao.disabled = true;
  try {
    const r = await fetch('/api/lista', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: email.value, nome: form.elements.nome.value, site: form.elements.site.value,
        idioma: document.documentElement.lang.slice(0, 2), sair: saindo,
        video: new URLSearchParams(location.search).get('v') || '',
      }),
    });
    if (!r.ok) return falha(r.status === 400 ? 'e-email' : r.status === 429 ? 'e-espera' : 'e-rede');
    form.hidden = document.getElementById('convite').hidden = true;
    const fim = saindo ? saiu : feito;
    fim.hidden = false;
    fim.focus();
  } catch {
    falha('e-rede');
  } finally {
    botao.disabled = false;
  }
});

// "take me off the list" turns the same form around
sair.addEventListener('click', () => {
  saindo = true;
  form.hidden = false; feito.hidden = true; saiu.hidden = true; erro.hidden = true;
  form.elements.nome.closest('label').hidden = true;
  document.getElementById('promessa').hidden = true;
  botao.textContent = sair.dataset.botao;
  document.getElementById('inicio').scrollIntoView();
  email.focus({ preventScroll: true });
});

// the other language keeps where the person came from
const outra = document.querySelector('.idioma'); outra.search = location.search;
