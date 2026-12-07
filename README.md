# TP Studio Labs: site institucional

No ar: https://fernandodipp.github.io/site-tp-studio/ (publica sozinho a cada push na `main`).

## Rodar no computador
```
npm install
npm run dev      # http://localhost:4321/site-tp-studio/
npm run build    # gera dist/
npm run check    # confere os tipos
```

## Onde fica cada coisa
| Pasta / arquivo | O que é |
|---|---|
| `src/conteudo/site.ts` | **Todo o texto e os dados do site.** Para mudar conteúdo, comece aqui. |
| `src/secoes/` | Uma seção da página por arquivo (Hero, Projetos, Música…). |
| `src/styles/` | `tokens.css` (cores, fontes, sombras), `global.css` (receita base), `tp.css` (peças só da TP). |
| `src/assets/img/` | Imagens usadas no site (otimizadas no build). |
| `src/conteudo/legal/` | Textos da Privacidade e dos Termos. |
| `public/` | Arquivos servidos como estão (favicon). |
| `.github/workflows/pages.yml` | Publicação no GitHub Pages. |
| `RELATORIO.md` | Decisões, portões e pendências. |
| `docs/` | Documentos de apoio (design, produto, conformidade, guia do kit) e `material/` com os posts do Instagram de origem. |
| `legado/` | Site antigo em HTML, só para consulta. Não é publicado. |
| `_arquivo/` | Pacote original do CEO. Fica fora do git. |

## Regra para manter a pasta em ordem
- Arquivo novo de conteúdo vai para `src/`; documento vai para `docs/`; nada solto na raiz.
- Capturas de tela, caches e testes ficam fora do git (veja `.gitignore`).
