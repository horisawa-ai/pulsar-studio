# Estúdio Pulsar

Agenda editorial, banco de ideias, acervo de criação e guia de marketing da Pulsar Academy. A campanha inicial reúne 14 publicações e oito ideias. Os materiais se abrem pelo calendário, pela busca e pelo acervo.

## No celular

Escolha **Instalar app**. No Safari, use **Compartilhar → Adicionar à Tela de Início**. Após o primeiro carregamento completo, a central informa quando os arquivos estão disponíveis offline. Uma nova versão já carregada pode ser aberta pelo botão de atualização.

A agenda, os resultados e as ideias ficam no navegador usado naquele aparelho. Use o backup JSON da agenda para transferi-los. As fotos pessoais do Atlas ficam em IndexedDB no mesmo navegador. Os 12 estudos estéticos para baixar vêm da vitrine pública da Academy.

## Atualizar conteúdo

- `campanha.js` contém os posts, as ideias e os guias. Preserve os IDs ao revisar uma peça para manter as alterações locais do usuário.
- `assets/` reúne os originais para baixar, as miniaturas e as referências de origem.
- `index.html`, `studio.css` e os módulos de agenda, coleção, busca e visualização formam o aplicativo. Os caminhos são relativos para funcionar em um subdiretório.

Depois de editar os materiais, atualize o índice offline e inclua `sw.js` no mesmo commit:

```sh
python3 scripts/build-sw.py
```

Para trabalhar em uma cópia local, use:

```sh
python3 -m http.server 3000
```

## Publicar no GitHub Pages

O aplicativo está em <https://horisawa-ai.github.io/pulsar-studio/>. As alterações são mantidas na branch `main`. O GitHub Pages publica a raiz da branch `gh-pages`. Depois de revisar e fazer commit, envie as duas referências no mesmo comando:

```sh
git push --atomic origin HEAD:main HEAD:gh-pages
```
