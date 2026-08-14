# Top FM — ajustes de front-end e integração com a API

Base: `rotas_publicas_api_topfm.docx`. Build de produção validado (`npx vite build`).

## Sobre as rotas

As rotas em `src/services/api.js` **já batiam** com a documentação — nenhuma
precisou ser trocada:

| Chave | Rota | Confere |
|---|---|---|
| `agora` | `GET /programacao/agora` | sim |
| `semana` | `GET /programacao/semana` | sim |
| `noticias` | `GET /noticias/publicas` | sim |
| `categorias` | `GET /categorias` | sim |
| `equipe` | `GET /equipe/publicos` | sim |
| `programas` | `GET /programas/publicos` | sim |

O que estava quebrado não era o endereço das rotas, e sim o que o front fazia
com a resposta. Os itens abaixo são as correções.

---

## Correções

### 1. Fallback silencioso para dados fictícios (crítico)

`useApiResource` capturava qualquer erro e devolvia `MOCK[key]` com
`error: null`. Na prática: API fora do ar, CORS bloqueando, 500 no servidor —
a tela mostrava "Sertanejo na Veia / DJ Ricardo Alves" e parecia funcionar.
Toda falha de integração ficava invisível.

- Removido o fallback e apagado `src/utils/mockData.js`.
- O hook agora expõe `error` de verdade, com mensagem legível
  (`descreverErro` em `services/api.js` traduz 404, 5xx, timeout e `ERR_NETWORK`).
- Todas as páginas passaram a renderizar `<ErrorMessage>` com botão
  **Tentar de novo** (`refetch`) quando a requisição falha.

### 2. Dia da semana sumindo da grade

`Programacao` e `Home` comparavam `item.dia === selectedDay` com `===` estrito.
Se `/programacao/semana` devolvesse `"1"`, `"SEGUNDA"` ou `"Segunda-feira"` em
vez do número `1`, o item era descartado e a grade aparecia vazia.

Nova função `normalizeDia()` em `utils/format.js` aceita número, string
numérica, nome em português (com ou sem acento, com ou sem "-feira"), abreviação
e enum em inglês. **Convenção adotada: 0 = Domingo** (igual ao array
`DIAS_SEMANA`). Se o seu backend usar o padrão ISO (1 = Segunda … 7 = Domingo),
me avise que eu ajusto o mapeamento.

### 3. Data publicada um dia antes

`formatDate("2026-07-20")` devolvia **19 de julho**: o JS lê data sem hora como
meia-noite UTC, e a conversão para `America/Sao_Paulo` (UTC-3) voltava um dia.
Agora datas puras são formatadas sem conversão de fuso; datas com hora
continuam convertidas para São Paulo.

### 4. "Carregando…" piscando a cada 45 segundos

`useAgora` marcava `loading: true` em toda revalidação, então o bloco "Programa
no ar" trocava pelo texto de carregamento a cada ciclo. Agora `loading` só é
verdadeiro na primeira carga; nas seguintes o programa anterior permanece na
tela até chegar o novo.

Também: **404/204 em `/programacao/agora` deixou de ser erro** — passa a
significar "nenhum programa neste horário" e cai na programação musical.

### 5. Player de áudio

- `audio.play().catch(() => setPlaying(true))` marcava como tocando mesmo
  quando o play falhava. A interface mentia. Corrigido, com mensagem de erro.
- O `<audio>` saiu do componente e foi para `PlayerProvider`
  (`src/context/PlayerContext.jsx`), fora das rotas — não é mais desmontado ao
  navegar.
- Em rádio ao vivo, o `src` agora é atribuído no play e liberado no pause;
  manter o stream carregado em pausa fazia o áudio voltar atrasado.
- Enquanto `RADIO_STREAM_URL` estiver como `COLOCAR_URL_DO_STREAM_AQUI`, os
  botões ficam desabilitados com aviso, em vez de tentar tocar um 404.
- Estados de `buffering` e erro refletidos na barra.

### 6. Botões "Ouvir ao vivo" que não faziam nada

O botão do cabeçalho tinha `onClick={close}` e o do hero não tinha handler
nenhum. Ambos agora controlam o player pelo contexto e alternam entre
"Ouvir ao vivo" e "Pausar".

### 7. Categoria das notícias

O front só lia `noticia.categoria.nome`. Se a API devolver apenas
`categoriaId`, todas as notícias viravam "Geral" e os filtros nunca casavam.
`nomeCategoria()` agora resolve objeto aninhado, string solta ou id (cruzando
com `GET /categorias`).

Os botões de filtro também vinham com `key={undefined}` quando uma categoria
não tinha nome — chaves duplicadas em React. Agora são deduplicados e vazios
são descartados.

### 8. Imagens do Cloudinary

Todos os lugares de imagem eram `<div>` cinza fixo — as URLs que a API retorna
nunca eram usadas. Novo componente `Img` renderiza a imagem quando existe e cai
no bloco cinza quando não existe ou o carregamento falha. Aplicado em notícias,
programas, equipe, grade, programa no ar e miniatura do player.

`pickImagem()` procura os nomes de campo mais prováveis (`imagem`, `imagemUrl`,
`foto`, `capa`, `image`…). Se o seu backend usar outro nome, é só acrescentar na
lista.

### 9. Outros

- **Rota 404**: caminho desconhecido renderizava `<main>` vazio. Agora existe
  `pages/NotFound`.
- **Scroll**: navegar entre páginas mantinha a rolagem anterior. `ScrollToTop`
  no `App.jsx`.
- **Menu mobile** não fechava ao trocar de rota.
- **Horários**: `formatHora()` aceita `"14:00"`, `"14:00:00"` e ISO completo,
  sempre exibindo `HH:MM`.
- **Envelope de resposta**: o hook aceita array puro ou `{data}`, `{items}`,
  `{results}`, `{rows}`, `{content}`.
- **"No ar"** na grade passa a comparar por `programaId` quando disponível,
  usando o título só como desempate.
- **`timeout: 12000`** no axios — sem ele, uma API travada deixava a tela em
  "Carregando…" para sempre.
- **`.env`** criado (só existia `.env.example`).

---

## O que falta você fazer

1. **`src/config/radio.js`** — trocar `RADIO_STREAM_URL` pela URL real do
   stream. Enquanto isso, o player fica desabilitado de propósito.
2. **CORS no backend** — o front chama `http://localhost:3000` de
   `http://localhost:5173`, então o Express precisa liberar a origem:
   ```js
   import cors from "cors";
   app.use(cors({ origin: ["http://localhost:5173", "https://www.topfmbauru.com.br"] }));
   ```
   Alternativa sem mexer no backend: proxy no `vite.config.js` com
   `server.proxy` e `VITE_API_URL=/api`.
3. **Confirmar a convenção do `diaSemana`** (0 = Domingo vs 1 = Segunda) e os
   nomes reais dos campos de imagem.
4. **`/teste-banco`** — a própria documentação pede para proteger ou remover
   antes de publicar.
