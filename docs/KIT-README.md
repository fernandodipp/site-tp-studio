# Kit de seções para sites de prestadores de serviço

Modelo reutilizável em **Astro 7 + Tailwind 4** para sites de prestadores individuais com atendimento regional.
Todo o texto vem de **um arquivo** (`src/conteudo/site.ts`); a identidade visual vem de **outro** (`src/styles/tokens.css`).
Trocar de cliente não exige mexer nos componentes.

O exemplo que vem preenchido é **fictício** ("Clínica Exemplo — Fisioterapia", Porto Alegre), inclusive o logo (duas peças geométricas neutras).

Desde 2026-12-01 o kit segue a **receita base premium** (seção abaixo), aprovada pelo Fernando. A implementação de referência é o site da FidaSite; aqui ela está generalizada (sem marca nem textos da FidaSite).

## Comandos

```bash
npm install          # instala as dependências
npm run dev          # servidor local em http://localhost:4321
npm run check        # confere os tipos (astro check)
npm run build        # gera o site em dist/
npm run preview      # serve o dist/ para testar o build
```

## Como iniciar o site de um cliente

1. **Copie a pasta** `kit-secoes` inteira para `Sites/<nome-do-cliente>` (sem `node_modules`, `dist` e `.astro`) e rode `npm install`.
2. **Conteúdo:** edite `src/conteudo/site.ts`. Os tipos avisam se faltar campo. Lista vazia (`itens: []`) faz a seção sumir da página e do menu.
3. **Identidade:** troque os valores em `src/styles/tokens.css` pelos da `IDENTIDADE.md` do cliente. Mantenha os nomes das variáveis e confira o contraste (a tabela está no topo do arquivo). As manchas de luz e o brilho derivam das cores; a tinta das sombras (`--tinta-*`) pode ser puxada para a paleta do cliente, sempre quente e nunca preto puro.
4. **Logo:** cole os paths do SVG do logo do cliente em `marca.logo` no `site.ts` (veja "Como configurar o logo 3D").
5. **Imagens:** fotos reais do cliente em `src/assets/` (o `<Image>` do Astro gera WebP em vários tamanhos). Nada de foto de banco. Troque `public/favicon.svg`.
6. **Apague** `src/pages/vitrine.astro` e `src/assets/exemplo/` (são só para testar o kit).
7. **Escreva o BRIEFING.md e o RELATORIO.md** do cliente na raiz, conforme os modelos em `~/.claude/modelos/`.
8. **noindex:** o site nasce com `seo.noindex: true`. Só mude para `false` **depois dos portões do CLAUDE.md**:
   segurança sem falha alta, QA aprovado, acessibilidade sem falha alta e revisão jurídica feita no Projeto.
   A página de privacidade tem `noindex` próprio: remova-o em `src/pages/privacidade.astro` quando o texto final entrar.

## Estrutura

```
src/
  conteudo/site.ts        tipos + todo o conteúdo + marca (logo) + movimento + linksDoMenu()
  styles/tokens.css       cores, fontes, raios (@theme) + física visual: sombras, luz, grão, molas
  styles/global.css       materiais, ambiente, hero, menu, trilha, linha de luz, FAQ, portão de redução
  layouts/Base.astro      <head>: SEO, JSON-LD, ClientRouter, data-reducao; lente #lente-liquida; movimento.ts
  secoes/                 uma seção por arquivo
  componentes/            peças de apoio (Logo, botões, painel do WhatsApp...)
  scripts/movimento.ts    motor de movimento (Lenis + GSAP + molas), montado a cada página
  scripts/cena-3d.ts      logo 3D extrudado (Three.js, carrega só quando a hero tem 3D)
  lib/                    ícones, link do WhatsApp, transição de página
  pages/                  index, privacidade, 404, sitemap.xml, robots.txt, vitrine (apagar)
```

## Seções e props

Todas recebem dados de `site.ts` e **não têm texto próprio** (só rótulos de acessibilidade, como "Fechar").
As seções de lista **não renderizam** se `itens` vier vazio.

| Seção | Props | Observações |
| --- | --- | --- |
| `Hero` | `hero`, `numero`, `abertura`, `nome?`, `id?`, `tresD?` | Tela cheia. Variantes abaixo. Os textos não reagem ao mouse. |
| `Cabecalho` | `nome`, `links`, `numero`, `abertura`, `textoBotao` | Menu de vidro sticky. **Com hero: coloque logo depois dela** (pousa na base e gruda no topo ao rolar). **Sem hero: no começo da página** (sticky desde o topo). Estado "grudado" por sentinela + IntersectionObserver: vidro mais intenso, sombra e compressão com mola. `links` vem de `linksDoMenu(SITE)`. |
| `Servicos` | `secao: Secao<Servico>` | Cartões de cerâmica; inclinação 3D com mola, luz que segue o cursor, ícone que salta. |
| `Trilha` | `secao: Secao<ItemTrilha>` | Forma livre: zigue-zague com rotação leve, setas desenhadas à mão (traçadas pela posição real dos cartões) que se desenham com a rolagem; cartões caem com mola. Celular: coluna alternada. DOM em `<ol>`. Ideal 3 a 6 itens. |
| `ComoFunciona` | `secao: SecaoPassos` | `variante: "linha-luz"` (padrão): a linha de luz acende cada etapa com a rolagem (ideal 3 ou 4). `"lista"`: números simples. |
| `Diferenciais` | `secao: Secao<Diferencial>` | Itens sobre véu de luz, com ícone (padrão `check`). |
| `Depoimentos` | `secao: Secao<Depoimento>` | **Só depoimentos reais e autorizados.** Vazio no exemplo, por isso a seção some. Veja na vitrine. |
| `Faq` | `secao: Secao<PerguntaFaq>` | FAQ elegante: 2 colunas, título sticky, linhas sobre véu de luz, numeração, `+` que vira `−` com mola, altura animada. `<details>/<summary>`: funciona sem JS. Passe os itens no `faq` do `Base` para o JSON-LD FAQPage. |
| `CtaFinal` | `cta`, `numero`, `abertura` | Bloco de obsidiana (escuro polido) com título, botão e frase que tira o receio. |
| `Contato` | `contato`, `numero`, `abertura` | Horário, área atendida (cartão de cerâmica), botão e link de mapa opcional (sem iframe). |
| `Rodape` | `prestador`, `abertura`, `textos` | Ordem fixa: dados legais → contato → crédito do desenvolvedor → decoração. Fundo escurece em gradiente, sem linha. Nada do rodapé é animado. |

`Secao<T>` = `{ id, menu?, titulo, intro?, itens: T[] }`.

Componentes de apoio (`src/componentes/`):

| Componente | Para quê |
| --- | --- |
| `PainelWhatsApp` | Painel com até 4 perguntas de toque (chips), nome opcional, prévia ao vivo e "chamar direto". Perguntas vêm de `whatsapp.painel`. Não grava nada: só monta o link wa.me. |
| `BotaoWhatsApp` | Link wa.me com `data-zap-abrir`. Estilos: `principal`, `contorno`, `claro`, `escuro`. |
| `CtaFixo` | Botão fixo no celular. Some no topo, no contato e no rodapé (elementos com `data-esconde-cta`). |
| `Icone` | SVG inline. Nomes em `src/lib/icones.ts` (o editor sugere). |
| `TituloSecao` | Título + texto de abertura já marcados com `data-revela-item`. |
| `Logo` | SVG do logo a partir de `marca.logo` (`fundo="escuro"` usa `corEscuro`). |

## Variantes do hero (`hero.variante`)

| Variante | O que mostra | Quando usar |
| --- | --- | --- |
| `centralizada` | Padrão da receita. Tela cheia, coluna centralizada: logo grande (3D ou SVG), selo, h1 grande com tipografia cinética, texto de apoio e 2 botões (`cta` e `cta2`). | Quase sempre. |
| `simples` | Texto à esquerda e botões, sem logo. | Quando o logo é fraco ou não existe. |
| `foto` | Texto + `hero.imagem` com `<Image>` (WebP, 3 larguras, `fetchpriority="high"`). Sem imagem, bloco de gradiente. | Quando há foto real e boa do trabalho. |

A variante antiga `objeto3d` (nó 3D abstrato) **saiu**: 3D abstrato, sem relação com a marca, é vetado. No lugar dela, use o logo 3D da `centralizada`.
Veja todas em `/vitrine/` (`npm run dev`).

## Receita base premium (aprovada em 2026-12-01)

Ingredientes que todo site novo já recebe do kit:

1. **Tokens de física visual** (`tokens.css`): sombras em 3 camadas (contato, elevação, ambiente) tingidas de tons quentes; brilho especular; aros de vidro; reflexo diagonal; grão; manchas de luz derivadas da paleta; `@property` `--luz-x`, `--luz-y`, `--luz-forca`, `--tom-luz` (a luz anima sem salto); molas `linear()` (`--mola-suave`, `--mola-viva`) e `--ease-expo`; `--perspectiva` e `--z-camada`.
2. **Materiais** (`global.css`): `.ceramica` (cartões claros, esquentam com a luz), `.vidro`, `.vidro-liquido` (lente SVG `#lente-liquida` no `Base.astro`; só o Chromium distorce, os outros ficam com vidro fosco), `.obsidiana` (bloco escuro polido com reflexo que corre), `.elevavel` (sobe com mola; a sombra maior fica em `::after`), `.ambiente` com manchas (mapas em rodízio por `nth-of-type`, ou fixos com `.ambiente-1` a `.ambiente-5`).
3. **Partes sem divisória**: as seções fluem por gradientes e manchas de luz; nenhum cartão tem borda; o rodapé escurece em gradiente. A separação é por luz, sombra e espaço. (Campos de formulário mantêm a borda: é o que mostra onde digitar.)
4. **Hero em tela cheia, centralizada**, com o logo (3D opcional) acima do título, nunca atrás dele.
5. **Menu abaixo da hero, sticky**, com estado "grudado" (vidro mais intenso, sombra, compressão com mola). Sem hero, sticky desde o topo.
6. **Trilha em forma livre** com setas desenhadas à mão, e **linha de luz** em etapas no "Como funciona".
7. **FAQ elegante** (2 colunas, título sticky, véu de luz, numeração, `+`→`−` com mola, altura animada).
8. **Motor de movimento** (`movimento.ts`): Lenis com massa; revelações com rede de segurança no fim da página; SplitText nos `h2`; inclinação 3D em `[data-inclina]` **sem preserve-3d** (o número salta com `translate`/`scale`, o que evita o bug do número sumir); luz que segue o cursor nos materiais; ímã dos botões quase parado (máx. ~2,5 px); `data-lenis-prevent` no painel do WhatsApp (a roda do mouse rola o painel); ClientRouter com transição de página (`src/lib/transicao.ts`).

**Vetado** (não acrescente, nem a pedido de "mais impacto", sem nova aprovação do Fernando):

- Ímã forte nos botões (acima de ~2,5 px): o botão foge do cursor e atrapalha o clique.
- Cursor customizado.
- 3D atrás de texto (prejudica leitura e contraste) e 3D abstrato, sem relação com a marca.
- Divisórias: bordas, linhas ou faixas de cor dura entre partes ou em cartões.
- Textos da hero reagindo ao mouse (só o logo 3D reage).

### Como configurar o logo 3D

1. Abra o SVG do logo do cliente num editor de texto. Copie o `viewBox` e o atributo `d` de cada `<path>`.
2. Em `site.ts`, preencha `marca.logo`:
   ```ts
   marca: {
     logo: {
       viewBox: "0 0 64 64",
       pecas: [
         { d: "M12 8h22...z", cor: "--color-primary", acabamento: "fosco" },
         { d: "M51 9a9 9...z", cor: "--color-accent", corEscuro: "--color-luz", acabamento: "brilhante" },
       ],
       tresD: true,       // false = só o SVG plano (mais leve)
       profundidade: 14,  // opcional, em unidades do viewBox (padrão: 22% da largura)
       mostrarNome: true, // false se o logo já traz o nome
     },
   },
   ```
   `cor` aceita nome de token (recomendado: muda junto com o `tokens.css`) ou cor CSS. Cada peça vira uma extrusão com bisel. As peças chegam separadas e se encaixam na entrada, e se afastam no clique, então logos com 2 ou 3 peças ficam melhores.
3. Paths com contornos vazados (letras com miolo, como "o" e "a") funcionam. Traços sem preenchimento (`stroke`) não: converta em contorno no editor de vetores antes.
4. Confira em `/vitrine/`. Sem WebGL, sem JS ou se o 3D não ficar pronto em 6 s, fica o SVG plano. O Three.js (~154 KB gzip) só é baixado quando a hero tem `tresD: true`.

### Portão de acessibilidade: movimento reduzido

O kit **respeita `prefers-reduced-motion` por padrão**: `movimento.respeitarReducao: true` no `site.ts`, que vira `data-reducao="on"` no `<html>`. Para quem pede menos movimento no sistema: sem Lenis, sem coreografia da hero, sem revelações com deslocamento, sem inclinação, sem ímã, trilha com setas inteiras e cartões parados, linha de luz já acesa, logo 3D parado, manchas e reflexos parados, FAQ abrindo direto. Luz, cor e opacidade continuam.

Este é o **portão de acessibilidade** do CLAUDE.md (falha de gravidade alta se faltar). Para desligar (`respeitarReducao: false`), é preciso decisão do cliente registrada no `RELATORIO.md` e aceite do subagente de acessibilidade. Mesmo desligado, a transição entre páginas do ClientRouter continua respeitando a preferência (o Astro faz isso sozinho).

## Movimento (detalhes)

- O conteúdo é visível por padrão. Só a hero começa oculta (`html.js-mov`), e o `<head>` tira essa classe em 2,5 s se o `movimento.ts` não carregar.
- Revelação: cada `<section data-revela>` revela `[data-revela-item]` (o `h2` entra palavra por palavra, com SplitText). Cartões com `data-onda` entram em onda, com mola. Ao chegar no fim da página, tudo o que faltou entra (rede de segurança).
- Inclinação: qualquer elemento com `data-inclina` (de preferência dentro de `.profundo`); a camada interna `.camada-z` salta.
- Botões: afundam no toque e voltam com mola. Só `transform`, cor e luz entram na transição (nunca `all`). Hover só com mouse.
- Com o ClientRouter, scripts de componente montam em `astro:page-load` (veja o `PainelWhatsApp`). Siga o mesmo padrão em scripts novos.
- A hero esconde o título até a coreografia começar (~0,5 s): o LCP fica um pouco mais tarde. Se o Lighthouse ficar abaixo de 90 no celular, teste `tresD: false` ou `hero.variante: "simples"` antes de mexer no motor.

## O que é PENDENTE

Busque `PENDENTE` no código e no `dist/` (o rodapé gera comentários `<!-- PENDENTE -->` no HTML):

- `prestador.whatsapp`: número com DDI e DDD. Vazio, o link abre o WhatsApp e a pessoa escolhe o contato.
- `prestador.razaoSocial` e `prestador.cnpj`: dados da empresa, com **revisão jurídica no Projeto**.
- `prestador.endereco`: opcional; só se o cliente quiser mostrar.
- `prestador.urlSite`: domínio final (usado no canonical, sitemap e robots).
- `src/pages/privacidade.astro`: **texto da política depende de revisão jurídica no Projeto**. Não escreva texto jurídico aqui.
- `seo.noindex`: remover só depois dos portões de publicação.

## Testar

- Sem JS (DevTools → Configurações → Desativar JavaScript): os botões abrem `wa.me`, as perguntas abrem e fecham.
- Painel: em 360 px, abra, toque nas opções, confira a prévia, teste "chamar direto", Tab/Espaço/Esc.
- Lighthouse no modo celular, no `npm run preview` (meta: 90 ou mais).
- Movimento reduzido: DevTools → Rendering → Emular `prefers-reduced-motion: reduce`. Nada pode se deslocar sozinho; tudo continua legível.
- 360 px: sem rolagem lateral em nenhuma página (`document.documentElement.scrollWidth` igual a 360) e rodapé com os dados legais inteiros.
- Menu: role a página; ao passar da hero ele gruda (vidro mais forte e sombra). Na privacidade, já nasce no topo.
- Painel do WhatsApp com mouse: a roda rola o painel, não a página.
- Toque real (cartões, botões, painel): no celular, abrindo o `npm run dev -- --host` pelo IP da máquina.

Desenvolvido por [Fernando Dipp](https://fernandodipp.pages.dev/).
