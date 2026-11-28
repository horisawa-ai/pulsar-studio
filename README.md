# Pulsar · Central de criação

App de trabalho da Pulsar Academy. Os Stories, o anúncio de feed, as capas dos Reels, os prompts da intro, os PDFs e a biblioteca de marketing ficam em um só lugar.

## Usar

Abra o app no navegador do celular e toque em **Instalar app**. O Safari também oferece **Compartilhar → Adicionar à Tela de Início**. Os materiais disponíveis offline e o progresso da lista ficam no navegador usado naquele aparelho.

## Atualizar

O conteúdo da central está em `index.html`. Os originais para download e as respectivas miniaturas ficam em `assets/`. Ao mudar uma peça, revise o texto de seu botão, o link e o texto alternativo. Preserve os identificadores das tarefas que devem manter o progresso.

Depois de cada alteração, execute na raiz:

```sh
python3 scripts/build-sw.py
```

Inclua o `sw.js` atualizado no mesmo commit. Ele confere os arquivos da versão para permitir o uso offline. O conteúdo da raiz é estático e pode ser servido por HTTPS, inclusive em um subdiretório.

Para abrir o projeto em um computador de desenvolvimento:

```sh
python3 -m http.server 3000
```

O GitHub Pages usa a raiz da branch `main`. Ao pedir uma atualização pelo chat, informe que ela pertence ao repositório `horisawa-ai/pulsar-studio`.
