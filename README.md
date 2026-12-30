# The Rise of Freny (web)

Build WebGL do jogo, publicada na Vercel como site estático.

- `index.html` é a capa do The Rise of Freny em inglês, e `pt.html` (`/pt`) é a mesma capa em português: mude as duas juntas (estilo, fotos e fontes em `capa/`). O Unity não mexe nela.
- `arena.html` (endereço `/arena`) tem a Arena 2D, o ranking, o perfil, o devlog e as outras abas. Ela precisa ficar na raiz: o save do jogo no navegador depende da pasta do endereço.
- Em `/arena#jogar` a pessoa escolhe entre Arena 2D e 3D. O 2D só baixa depois da escolha (`/arena#jogar/2d`). O 3D abre em https://freny-arena-3d.vercel.app, onde está o progresso de quem já joga.
- Links antigos, como `/#perfil/nome` e `/#devlog`, são levados para `/arena`.
- `Build/` e `TemplateData/` saem da build WebGL do Unity.
- `vercel.json` manda os headers `Content-Encoding` para os arquivos `.br` (Brotli, desde o build depois da Alpha 0.0.2) e `.gz` (builds antigos) da pasta `Build/`.

Para atualizar: gerar uma nova build WebGL, substituir `Build/` e dar push no `master`. O HTML da build não substitui `index.html` nem `arena.html`.

## Lista de espera

`/join` (inglês) e `/lista` (português) pedem o e-mail de quem quer ser avisado da página na Steam e do lançamento.
`POST /api/lista` grava em `inscritos` no Firestore com a conta de serviço; as regras não deixam ninguém ler essa coleção.
O total, os mais novos e a planilha ficam na aba "Lista de espera" do `admin.html`. A planilha nunca entra neste repositório.
Para saber de qual vídeo a pessoa veio, use `/join?v=nome-do-video`.

## Devlog

A aba Devlog (`#devlog`) lê o `devlog.json`. A cada atualização, adicione uma entrada no topo de `versoes`
com `versao`, `data` (AAAA-MM-DD), `hora` (HH:MM, horário de Brasília), `titulo` e a lista `mudancas`
(cada uma `{ "icone": "espada", "texto": "..." }`, onde o ícone é um PNG da pasta `devlog/`) e, se quiser, `prints`
(`[{ "img": "devlog/prints/arquivo.jpg", "legenda": "..." }]`, JPG de até 1280 px).
O que já está pronto mas ainda não subiu fica numa entrada com `"proxima": true`; na hora do deploy ela vira a versão nova.

## Instalador do jogo

Os botões da capa baixam o `.exe` das Releases deste repositório no GitHub. Para uma versão nova:
`node tools/instalador.mjs <0.2.0> <arquivo.exe>` escreve versão, tamanho e sha256 do botão nas duas capas (inglês e português) e mostra o comando que envia os arquivos.
