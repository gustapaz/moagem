# Moagem

Café real, uma receita ajustável e um guia que acompanha seu ritmo.

**[Abrir demonstração](https://gustapaz.github.io/moagem/)** · Riot.js 10 + TypeScript + Vite

![Moagem](docs/preparo.jpg)

## O que funciona

- Coado no papel e prensa francesa, com proporções calculadas de 5 a 60 g.
- Guia de três etapas, timer pausável, retomada após recarregar e indicação de avanços manuais.
- Até 12 receitas favoritas, histórico dos últimos 30 preparos, avaliação pessoal e notas.
- Exportação do caderno em TXT, diálogos acessíveis e layout adaptado a telas pequenas.

Tudo roda no navegador. Não há conta, backend, API, banco ou serviço pago. O histórico começa vazio e registra somente ações feitas na ferramenta. Dados são locais e não sincronizam entre dispositivos; o TXT é um registro legível, não um backup importável.

## Executar

Node.js 24.

```sh
npm ci
npm run dev
npm test
npm run check
npm run build
npm run preview
```

O caminho de publicação é `/moagem/`. O compilador oficial do Riot transforma os componentes no build; não há compilador de templates em produção. GitHub Actions testa e publica `dist` no GitHub Pages.

## Fotografia e licenças

Fotografias reais licenciadas pelo Pexels, sem imagens geradas por IA. As fontes, licença, transformações e hashes dos originais estão em [docs/assets.json](docs/assets.json). A interface também oferece os links de crédito. As receitas são pontos de partida autorais, ajustáveis ao equipamento e ao gosto; não há vínculo com fabricantes.

Código MIT, © Gustavo Paz. Licenças das fontes e do Riot em `docs/`. A licença do código não substitui as condições das fotografias.

Veja [direção visual](docs/design.md) e [validação](docs/validacao.md).
