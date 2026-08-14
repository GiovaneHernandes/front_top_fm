# Top FM Bauru — Front-end React + Vite

Front-end público da Rádio Top FM Bauru, convertido do protótipo `TopFM.dc.html` para um projeto real React + Vite.

## Rodando localmente

```bash
npm install
cp .env.example .env   # ajuste VITE_API_URL para a API real
npm run dev
```

## Estrutura

```
src/
├── assets/            (vazio — adicione imagens reais aqui se preferir servir via import em vez de /public)
├── components/
│   ├── Header/  Footer/  RadioPlayer/  ProgramNow/
│   ├── NewsCard/  ProgramCard/  TeamCard/  WeeklySchedule/
│   ├── Loading/  ErrorMessage/
├── pages/
│   ├── Home/  Noticias/  NoticiaDetalhes/  Programas/
│   ├── Programacao/  Equipe/  QuemSomos/  Contato/
├── config/radio.js    (RADIO_STREAM_URL, contatos, redes sociais)
├── services/api.js    (axios + ROUTES — rotas públicas exatas do backend)
├── hooks/useApiResource.js  (fetch com loading/erro + fallback de mock)
├── utils/format.js    (formatação de data pt-BR, dia da semana em America/Sao_Paulo)
├── utils/mockData.js  (dados fictícios usados SÓ quando a API não responde)
├── App.jsx
└── main.jsx
public/
├── logo.png    (logo real extraído do Mídia Kit)
└── banner.jpg  (foto de banner extraída do Mídia Kit)
```

## API

Todas as chamadas usam exclusivamente as rotas documentadas em `rotas_publicas_api_topfm.docx`:
`GET /programacao/agora`, `GET /programacao/semana`, `GET /noticias/publicas`, `GET /categorias`,
`GET /equipe/publicos`, `GET /programas/publicos`. Nenhuma rota foi inventada. Não existe rota de
envio de contato — o formulário da página Contato apenas monta um link `wa.me` ou `mailto:`.

Campos de resposta (`titulo`, `apresentador`, `diaSemana`, `horarioInicio`...) são assumidos a partir
do protótipo — confira contra a API real e ajuste as funções `pick(...)` em cada página se os nomes
divergirem.

## Comportamento importante

- O player de áudio (`RadioPlayer`) nunca reinicia quando o programa "no ar" atualiza (polling a
  cada 45s) — só volume/play-pause tocam o elemento `<audio>`.
- Toda página com dados de API trata loading, erro (cai em dados fictícios de `mockData.js` só
  para não travar a tela — troque por lista vazia quando o backend estiver certo) e lista vazia.
- Datas em português do Brasil, fuso `America/Sao_Paulo`.

## Imagens pendentes

`public/logo.png` e `public/banner.jpg` já vêm preenchidos com material real extraído do Mídia Kit.
As fotos institucionais de "Quem Somos" (`.tfm-quemsomos-img`, `.tfm-quemsomos-institucional-img`) e
os thumbnails de notícia/programa/equipe são placeholders cinza — troque pelos assets reais ou pelo
campo `imagem` retornado pela API.
# front_top_fm
# front_top_fm
