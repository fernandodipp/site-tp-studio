# RELATÓRIO: TP Studio Labs (receita base premium)

Data: 2026-12-06 · Branch: `receita-premium` → `main` · Endereço: https://fernandodipp.github.io/site-tp-studio/

## O que foi feito
- O site do CEO (HTML/CSS/JS puros) foi migrado para Astro 7 + Tailwind 4, com Lenis + GSAP, seguindo a receita base premium. Todo o conteúdo fica em `src/conteudo/site.ts`. O site antigo está guardado em `legado/`.
- Seções: Hero, menu sticky, O que fazemos, Engenharia, Projetos (ícones do site do CEO), Como trabalhamos (cartões sobrepostos, sem setas), Música (3 quadros em linha), Nossa história, Novidades (Instagram), FAQ, CTA final, rodapé com crédito do desenvolvedor.
- Tipografia pela skill tipografia-e-cor: Poppins 600/700 e Noto Sans 400/600, servidas pelo próprio site, com escala fluida em rem.
- Menu móvel com botão "Menu" e painel de vidro.
- Hero de palco: refletores (moving heads) presos numa treliça, em branco de 4000 K e 3000 K. Cada um inclina do palco para a plateia, dá um clarão que esconde o aparelho e segue subindo. O fundo da hero é escuro e desce em gradiente sobre a seção seguinte.
- Publicação: o workflow `.github/workflows/pages.yml` agora faz o build do Astro (Node 24, `npm ci`, `npm run build`, `dist`).

## Decisões do Fernando (fora da receita ou da identidade)
- O site é claro com as cores da marca, embora o original do CEO fosse escuro. A hero escura é exceção pedida pelo Fernando.
- Luzes animadas atrás do texto. A receita veta 3D atrás de texto, por isso os refletores foram feitos em 2D (CSS). O contraste foi medido em pixels: todos os textos ficam em 4,5:1 ou mais.
- O logo aparece só como imagem, sem 3D, porque falta o SVG. Pedir o SVG ao CEO.
- O FAQ foi escrito a partir do texto do site e ainda depende do OK do CEO.
- Paralaxe mantido. O interruptor de comparação `?paralaxe=0` continua no código até a escolha final.
- **Portão jurídico dispensado por decisão do Fernando** ("sobe pro ar, depois fazemos os ajustes finos"). A Privacidade, os Termos e o rodapé seguem com campos "[PREENCHER]", como no site anterior.
- `noindex` retirado na publicação, porque o site anterior já aparecia no Google.

## Portões
| Portão | Resultado |
|---|---|
| Segurança | Aprovado: sem segredos, `npm audit` com 0, sem XSS, sem recursos de terceiros. Baixa: actions fixadas por tag, não por SHA. |
| QA | Aprovado no QA leve: build e `astro check` sem erro, links com o prefixo `/site-tp-studio/`, meta tags e crédito presentes. |
| Acessibilidade | Aprovado: pausa das luzes e da música atende 2.2.2 e 2.3.1, um h1 por página, link de pular, diálogo nativo. Os achados baixos foram corrigidos. |
| Jurídico | **Não cumprido.** Dispensado pelo Fernando (ver acima). |

## Não testado
- Aparelho real com iPhone e Android, FPS no Android intermediário, Lighthouse, Firefox/Safari e leitor de tela real.
- Medição com ferramenta (PEAT/Harding) dos clarões quando dois coincidem.

## Pedidos ao Projeto
- Razão social, CNPJ, endereço com CEP, e-mail, foro (cidade/UF), encarregado de dados, e-mail de privacidade e prazo de retenção.
- Revisar a Privacidade, que ainda diz "o site não tem formulário" e cita uma política de segurança de conteúdo. O site novo tem o painel que monta a mensagem e abre o WhatsApp (Meta), e não tem CSP.
- Imagem de compartilhamento da marca em 1200×630.
