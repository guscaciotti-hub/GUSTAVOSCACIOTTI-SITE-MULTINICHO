# gustavoscaciotti.com.br

Site pessoal de Gustavo Scaciotti, Estrategista de Performance e fundador da Evoluze. Multinicho. É a página A do teste de Google Ads (pesquisa).

HTML, CSS e JavaScript puros, sem etapa de build. O que vai ao ar é a pasta `site/`.

| Caminho | O que é |
|---|---|
| `site/index.html` | Página principal |
| `site/assets/css/site.css` | Visual (cores e fontes no topo) |
| `site/assets/js/site.js` | Google Ads, origem do clique, formulário e efeitos |
| `site/blog/` | Blog, ainda sem artigos |
| `site/privacidade/` | Política de privacidade |
| `modelos/artigo.html` | Modelo de artigo (não é publicado) |

## Google Ads

Em `site/assets/js/site.js`, primeira linha de código:

```js
var GADS_CONVERSAO = 'AW-0000000000/rotulo';
```

A conversão dispara uma vez, só no lead qualificado (investe R$ 3 mil+ **ou** fatura R$ 100 mil+).

## Modo prévia

Fora de `gustavoscaciotti.com.br` a página não é indexada, nenhuma tag carrega e nenhum lead vai para o painel. No domínio final, tudo liga sozinho.

## Leads

Todo envio é gravado no painel (função `leads-intake`, a mesma do site odonto) com `origem: site-gustavo-multinicho` e `classificacao: qualificado | nao_qualificado`.

## Publicar um artigo

1. Copie `modelos/artigo.html` para `site/blog/endereco-do-artigo/index.html` e troque TITULO, RESUMO, ENDERECO e as datas (inclusive no JSON-LD).
2. Em `site/blog/index.html`, ative a grade de artigos seguindo o comentário.
3. Inclua o endereço em `site/sitemap.xml`.
