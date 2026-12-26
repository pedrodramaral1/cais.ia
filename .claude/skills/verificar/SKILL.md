---
name: verificar
description: Mede a tela deste projeto em 3 larguras (375, 390 e 1280 px) com Chrome sem janela e diz passou ou a lista de falhas. Usar antes de dizer que uma tela está pronta, depois de mudar HTML ou CSS, ou quando pedirem para verificar, testar ou conferir a tela.
---

Rodar na raiz do projeto: `node .claude/skills/verificar/checar.mjs <arquivo.html> [--fotos]`. Sem arquivo, usa `index.html`.

Mede: rolagem lateral e conteúdo saindo da tela, texto abaixo de 12 px, campo abaixo de 16 px (o iPhone dá zoom), alvo de toque abaixo de 44 px, contraste abaixo de 4,5 (3 em texto grande), erro no console e o autoteste do próprio app, se a página definir `window.__autoteste` (função que devolve uma lista de falhas em texto; lista vazia é passou).

Saída 0 é passou. Falhou: corrigir e rodar de novo; ao chegar no limite combinado, relatar o que ainda falha. Com `--fotos`, salva uma captura por largura em `.claude/skills/verificar/saida/`. Fechar a entrega dizendo em quais larguras passou.
