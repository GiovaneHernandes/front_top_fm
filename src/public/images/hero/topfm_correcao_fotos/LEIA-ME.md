# Correção das fotos da hero

1. Extraia o ZIP e copie a pasta `src/components/Hero/` inteira para o mesmo caminho no seu frontend. Substitua `Hero.jsx` e `Hero.css`. Mantenha `fotos/` ao lado desses dois arquivos.
2. Se a Home já exibe “A Top que toca você”, ela já usa a hero. Caso ainda apareça o banner antigo, confira se a Home importa `Hero` de `../../components/Hero/Hero` e renderiza `<Hero />` no lugar da seção antiga.
3. No ambiente local, execute `npm run dev` na pasta do frontend. Para publicar, execute `npm run build` e envie a nova pasta `dist/` inteira pelo processo habitual.

O componente importa as fotos locais pelo nome. O Vite as inclui no build e aplica a base configurada para o site. Uma foto ausente gera um erro de importação indicando o arquivo. O ponteiro sobre a foto permite a rotação. O foco de teclado, a pausa manual e a preferência por movimento reduzido continuam disponíveis.

Se a área ainda estiver preta, abra as Ferramentas do Desenvolvedor do navegador, entre na aba Rede, filtre por imagens e recarregue a página. O endereço solicitado e o status da primeira foto permitem distinguir um arquivo ausente de um problema de exibição.
