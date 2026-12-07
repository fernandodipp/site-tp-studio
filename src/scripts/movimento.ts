// Motor de movimento do kit (receita base premium, aprovada em 2026-12-01).
// Base: Lenis (rolagem com massa) + GSAP (ScrollTrigger, SplitText).
// Física: molas reais (massa-mola-amortecedor) para tudo que o visitante toca: qualquer gesto pode ser
// interrompido no meio e a mola continua da posição e da velocidade atuais.
// Com o ClientRouter do Astro, este módulo roda uma vez; cada página é montada em astro:page-load
// e desmontada em astro:before-swap.
// Segurança: o conteúdo é visível por padrão. Só a hero começa oculta (html.js-mov), e o <head>
// retira essa classe em 2,5 s se este arquivo não confirmar que carregou.
//
// PORTÃO DE ACESSIBILIDADE: se o visitante pede menos movimento (prefers-reduced-motion) e o site
// mantém SITE.movimento.respeitarReducao = true (data-reducao="on" no <html>), "reduzir" fica verdadeiro:
// sem Lenis, sem revelações com deslocamento, sem inclinação, sem ímã, sem lente ondulando,
// sem coreografia da hero. Ficam só a luz que segue o cursor e as trocas de estado instantâneas.
//
// VETADO na receita (não acrescente): ímã forte (máx. ~2,5 px), cursor customizado, textos da hero
// reagindo ao mouse, 3D atrás de texto.
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

declare global {
  interface Window { __movimento?: boolean }
}
window.__movimento = true;

gsap.registerPlugin(ScrollTrigger, SplitText);

const raiz = document.documentElement;
const MENU = 76; // altura do menu grudado: deslocamento das âncoras
const ehMouse = () => matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduzir = () => raiz.dataset.reducao === "on" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =========================================================================
   1. Curvas de mola (oscilador amortecido real) registradas no GSAP.
   Mesmos amortecimentos dos tokens --mola-suave (.716) e --mola-viva (.627).
   ========================================================================= */
function curvaMola(zeta: number) {
  const w = 6.4 / zeta; // envelope e^-6.4 ≈ 0,0017 em t = 1: a mola assenta dentro da duração
  const wd = w * Math.sqrt(1 - zeta * zeta);
  const b = (zeta * w) / wd;
  return (t: number) => (t >= 1 ? 1 : 1 - Math.exp(-zeta * w * t) * (Math.cos(wd * t) + b * Math.sin(wd * t)));
}
gsap.registerEase("mola-suave", curvaMola(0.716));
gsap.registerEase("mola-viva", curvaMola(0.627));
gsap.registerEase("mola-solta", curvaMola(0.42));

/* =========================================================================
   2. Motor de molas interrompíveis (para gestos: inclinação, ímã, pressão, luz)
   ========================================================================= */
class Mola {
  x: number; v = 0; alvo: number; k: number; c: number;
  constructor(inicio = 0, rigidez = 170, zeta = 0.6) {
    this.x = inicio; this.alvo = inicio; this.k = rigidez; this.c = 2 * zeta * Math.sqrt(rigidez);
  }
  config(rigidez: number, zeta: number) { this.k = rigidez; this.c = 2 * zeta * Math.sqrt(rigidez); return this; }
  passo(dt: number) {
    const a = -this.k * (this.x - this.alvo) - this.c * this.v;
    this.v += a * dt;
    this.x += this.v * dt;
  }
  get quieta() { return Math.abs(this.v) < 0.002 && Math.abs(this.x - this.alvo) < 0.002; }
}
type Corpo = { molas: Mola[]; aplicar: () => void };
const ativos = new Set<Corpo>();
const acordar = (c: Corpo) => ativos.add(c);
gsap.ticker.add((_t, deltaMs) => {
  if (!ativos.size) return;
  const dt = Math.min(deltaMs / 1000, 1 / 30) / 2; // dois subpassos por quadro: estável a 60 e 120 Hz
  ativos.forEach((c) => {
    c.molas.forEach((m) => { m.passo(dt); m.passo(dt); });
    if (c.molas.every((m) => m.quieta)) {
      c.molas.forEach((m) => { m.x = m.alvo; m.v = 0; });
      ativos.delete(c);
    }
    c.aplicar();
  });
});

/* =========================================================================
   3. Lenis: rolagem com mais massa (lerp baixo = desacelera devagar).
   Criado só sem redução de movimento. Sem ele, a rolagem é a nativa.
   ========================================================================= */
let lenis: Lenis | null = null;
if (!reduzir()) {
  lenis = new Lenis({ lerp: 0.068, wheelMultiplier: 0.9, touchMultiplier: 1.1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis?.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const fimDaRolagem = () =>
  lenis ? lenis.limit - lenis.scroll : document.documentElement.scrollHeight - window.innerHeight - window.scrollY;

// Âncoras na mesma página ("#secao" e "/#secao") e o logo ("/" na própria página):
// rolagem suave pelo Lenis. O preventDefault na captura impede o ClientRouter de dar o salto seco.
document.addEventListener(
  "click",
  (e) => {
    if (!lenis) return; // sem Lenis (movimento reduzido), o navegador cuida da âncora
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = (e.target as Element).closest?.("a[href]") as HTMLAnchorElement | null;
    if (!a || a.target === "_blank" || a.hasAttribute("data-zap-abrir")) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname) return;
    if (url.hash) {
      const alvo = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!alvo) return;
      e.preventDefault();
      lenis.scrollTo(alvo, { offset: -MENU, duration: 1.6, easing: (t) => 1 - Math.pow(1 - t, 4) });
      history.replaceState(history.state, "", url.hash);
    } else if (a.hasAttribute("data-logo-topo")) {
      e.preventDefault();
      lenis.scrollTo(0, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
      history.replaceState(history.state, "", url.pathname);
    }
  },
  true
);

/* =========================================================================
   4. Montagem por página
   ========================================================================= */
let limpezas: Array<() => void> = [];
let contexto: gsap.Context | null = null;

function seguro(nome: string, fn: () => void) {
  try { fn(); } catch (erro) { console.warn(`[movimento] ${nome} desligado:`, erro); }
}

function montarPagina() {
  const ac = new AbortController();
  const sinal = ac.signal;
  limpezas.push(() => ac.abort());
  const r = reduzir();

  if (lenis) {
    lenis.resize();
    lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    lenis.start();
  }

  contexto = gsap.context(() => {
    seguro("menu", () => menu(r));
    seguro("heroi", () => heroi(r));
    seguro("trilha", () => trilha(r));
    seguro("linha de luz", () => linhaDeLuz(r));
    seguro("luz", () => luzQueSegue(sinal));
    seguro("faq", () => faq(sinal, r));
    seguro("cta fixo", () => ctaFixo());
    if (r) return; // daqui para baixo, só com movimento completo
    seguro("lente", () => lente(sinal));
    seguro("revelacoes", () => revelacoes());
    seguro("inclinação", () => inclinacao(sinal));
    seguro("ímã", () => magnetismo(sinal));
    seguro("pressão", () => pressao(sinal));
    seguro("painel", () => painelZap(sinal));
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true, signal: sinal });
}

function desmontarPagina() {
  limpezas.forEach((f) => { try { f(); } catch { /* segue */ } });
  limpezas = [];
  contexto?.revert();
  contexto = null;
  ativos.clear();
}

document.addEventListener("astro:page-load", montarPagina);
document.addEventListener("astro:before-swap", desmontarPagina);
document.addEventListener("astro:after-swap", () => {
  // O ClientRouter troca os atributos do <html>: devolvemos as classes que o movimento usa.
  if (!reduzir()) raiz.classList.add("js-mov");
  if (lenis) raiz.classList.add("lenis");
});

/* =========================================================================
   5. Efeitos
   ========================================================================= */

// ---------- Menu: pousado na base da hero (ou no topo), gruda ao rolar ----------
function menu(r: boolean) {
  const cab = document.querySelector<HTMLElement>("[data-menu]");
  const sentinela = document.querySelector<HTMLElement>("[data-sentinela-menu]");
  const nav = cab?.querySelector<HTMLElement>(".menu-nav");
  if (!cab || !sentinela || !nav) return;
  const io = new IntersectionObserver(([e]) => {
    const grudado = !e.isIntersecting && e.boundingClientRect.top < 0;
    if (String(grudado) === cab.dataset.grudado) return;
    cab.dataset.grudado = String(grudado);
    // Ao grudar, o menu "aterrissa": comprime e volta com mola
    if (grudado && !r) gsap.fromTo(nav, { scaleY: 0.9, scaleX: 1.02 }, { scaleY: 1, scaleX: 1, duration: 0.9, ease: "mola-solta" });
    lenteEstado.grudado = grudado;
    ajustarLente();
  });
  io.observe(sentinela);
  limpezas.push(() => { io.disconnect(); lenteEstado.grudado = false; });
}

// ---------- Vidro líquido: a lente ondula sempre; hover e menu grudado aumentam a distorção ----------
const lenteEstado = { grudado: false, hover: false, painel: false };
const lenteValor = { f: 0.008, g: 0.012, s: 38 };
let ajustarLente = () => {};
function lente(sinal: AbortSignal) {
  const turb = document.querySelector("#lente-liquida feTurbulence");
  const desl = document.querySelector("#lente-liquida feDisplacementMap");
  if (!turb || !desl) return;
  const aplicar = () => {
    turb.setAttribute("baseFrequency", `${lenteValor.f.toFixed(5)} ${lenteValor.g.toFixed(5)}`);
    desl.setAttribute("scale", lenteValor.s.toFixed(1));
  };
  gsap.fromTo(lenteValor, { f: 0.008, g: 0.012 }, { f: 0.0125, g: 0.0072, duration: 6.5, ease: "sine.inOut", yoyo: true, repeat: -1, onUpdate: aplicar });
  ajustarLente = () => {
    const s = lenteEstado.painel ? 70 : lenteEstado.hover ? 78 : lenteEstado.grudado ? 54 : 38;
    gsap.to(lenteValor, { s, duration: 1.1, ease: "mola-suave", overwrite: "auto", onUpdate: aplicar });
  };
  limpezas.push(() => (ajustarLente = () => {}));
  ajustarLente();
  document.querySelectorAll<HTMLElement>(".vidro-liquido").forEach((v) => {
    v.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") { lenteEstado.hover = true; ajustarLente(); } }, { signal: sinal });
    v.addEventListener("pointerleave", () => { lenteEstado.hover = false; ajustarLente(); }, { signal: sinal });
  });
}

// ---------- Hero: coreografia de entrada, tipografia cinética, parallax de rolagem e logo 3D ----------
// Os TEXTOS da hero não reagem ao mouse (regra da receita): só o logo 3D reage.
function heroi(r: boolean) {
  document.querySelectorAll<HTMLElement>("[data-heroi-secao]").forEach((sec, indice) => {
    const q = (s: string) => sec.querySelector<HTMLElement>(`[data-heroi="${s}"]`);
    const h1 = q("titulo");
    const logo = q("logo");
    const camadaTexto = sec.querySelector<HTMLElement>('[data-heroi-camada="texto"]');
    if (!h1) return;

    if (!r) {
      // Só a primeira hero da página tem a coreografia de abertura; as outras (vitrine) entram ao rolar.
      try {
        const split = SplitText.create(h1, { type: "words,chars", wordsClass: "palavra", charsClass: "letra", mask: "words" });
        const pecas = logo ? logo.querySelectorAll<SVGPathElement>(".logo-plano path") : [];
        const nome = logo?.querySelector<HTMLElement>(".logo-nome");
        // Elenco: logo abre, título = protagonista (viaja mais, dura mais), subtítulo e botões = apoio.
        const tl = gsap.timeline({ delay: 0.12, paused: indice > 0 });
        tl.set(sec.querySelectorAll("[data-heroi]"), { opacity: 1 });
        pecas.forEach((p, i) => {
          tl.fromTo(p, { opacity: 0, scale: 0.6, x: i ? 26 : 0, rotation: i ? 0 : -12, transformOrigin: "50% 50%" },
            { opacity: 1, scale: 1, x: 0, rotation: 0, duration: 1.2, ease: i ? "mola-solta" : "mola-viva" }, i * 0.2);
        });
        if (nome) tl.fromTo(nome, { opacity: 0, x: -18, filter: "blur(8px)" }, { opacity: 1, x: 0, filter: "blur(0px)", duration: 1.1, ease: "expo.out", clearProps: "filter" }, 0.18);
        const selo = q("selo");
        if (selo) tl.fromTo(selo, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.9, ease: "expo.out" }, 0.4);
        tl.fromTo(
          split.chars,
          { yPercent: 120, rotationX: -75, opacity: 0, transformOrigin: "50% 100%", transformPerspective: 700 },
          { yPercent: 0, rotationX: 0, opacity: 1, duration: 1.35, ease: "mola-suave", stagger: { each: 0.03, ease: "power1.in" } },
          0.45
        );
        const sub = q("sub");
        if (sub) tl.fromTo(sub, { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: 1.2, ease: "expo.out" }, 0.9);
        tl.fromTo(sec.querySelectorAll('[data-heroi="botao"]'), { opacity: 0, yPercent: 70 }, { opacity: 1, yPercent: 0, duration: 1.2, ease: "mola-viva", stagger: 0.09 }, 1.05);
        const nota = q("nota");
        if (nota) tl.fromTo(nota, { opacity: 0 }, { opacity: 1, duration: 1, ease: "expo.out" }, 1.3);
        const foto = q("foto");
        if (foto) tl.fromTo(foto, { opacity: 0, y: 40, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 1.4, ease: "mola-suave" }, 0.6);
        if (indice > 0) ScrollTrigger.create({ trigger: sec, start: "top 80%", once: true, onEnter: () => tl.play() });
      } catch (erro) {
        raiz.classList.remove("js-mov"); // se a coreografia falhar, tudo aparece
        throw erro;
      }

      // Parallax de rolagem em camadas: o logo (mais longe) desce, o título fica, o texto sobe
      const rol = { trigger: sec, start: "top top", end: "bottom top", scrub: 1 };
      if (!raiz.classList.contains("sem-paralaxe")) { // comparação: ?paralaxe=0 pula as camadas
        if (logo) gsap.to(logo, { yPercent: 40, ease: "none", scrollTrigger: { ...rol } });
        gsap.to(h1, { yPercent: 14, ease: "none", scrollTrigger: { ...rol } });
        if (camadaTexto) gsap.to(camadaTexto, { yPercent: -12, ease: "none", scrollTrigger: { ...rol } });
      }
    }

    // Logo 3D: arquivo separado, só se houver WebGL. O SVG plano fica de reserva
    // até o primeiro quadro 3D (classe .pronto) e volta se o 3D falhar.
    const host = sec.querySelector<HTMLElement>("[data-cena-3d]");
    const config = host?.getAttribute("data-cena-3d"); // (dataset não converte "-3d": use getAttribute)
    if (host && config && temWebGL()) {
      let destruir: (() => void) | null = null;
      let ativo = true;
      host.classList.add("com-3d");
      const desistir = () => host.classList.remove("com-3d", "pronto");
      const prazo = setTimeout(() => { if (!host.classList.contains("pronto")) desistir(); }, 6000);
      limpezas.push(() => { ativo = false; clearTimeout(prazo); destruir?.(); host.classList.remove("com-3d", "pronto"); });
      import("./cena-3d").then((m) => {
        if (!ativo) return;
        destruir = m.criarCena(host, sec, JSON.parse(config), r);
      }).catch((e) => { desistir(); console.warn("[movimento] logo 3D indisponível:", e); });
    }
  });
}
function temWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

// ---------- Revelações ao rolar: títulos cinéticos (SplitText nos h2), blocos e cartões em onda ----------
const pendentes = new Set<() => void>();
function revelacoes() {
  pendentes.clear();

  document.querySelectorAll<HTMLElement>("[data-revela]").forEach((sec) => {
    const itens = sec.querySelectorAll<HTMLElement>("[data-revela-item]");
    if (!itens.length) return;
    const tl = gsap.timeline({ paused: true });
    itens.forEach((it, i) => {
      const pos = i * 0.12;
      if (it.tagName === "H2") {
        const sp = SplitText.create(it, { type: "words", wordsClass: "palavra", mask: "words" });
        tl.fromTo(
          sp.words,
          { yPercent: 115, rotationX: -55, transformOrigin: "50% 100%", transformPerspective: 600 },
          { yPercent: 0, rotationX: 0, duration: 1.25, ease: "mola-suave", stagger: 0.055 },
          pos
        );
      } else {
        tl.fromTo(it, { opacity: 0, y: 36 }, { opacity: 1, y: 0, duration: 1.15, ease: "expo.out" }, pos);
      }
    });
    const tocar = () => { pendentes.delete(tocar); tl.play(); };
    pendentes.add(tocar);
    // clamp(): se a seção nunca alcançar a linha (fim da página em tela alta), o início é puxado
    // para dentro da rolagem possível. Isso evita título invisível na última seção.
    ScrollTrigger.create({ trigger: sec, start: "clamp(top 86%)", once: true, onEnter: tocar });
  });

  // Cartões e blocos: onda com mola, em lotes (o que entra junto na tela anima junto).
  // O rodapé NÃO entra aqui: dados legais ficam sempre visíveis.
  const grupos: Array<{ sel: string; de: gsap.TweenVars; para: gsap.TweenVars }> = [
    { sel: "[data-onda]", de: { opacity: 0, y: 80, scale: 0.92 }, para: { opacity: 1, y: 0, scale: 1, duration: 1.3, ease: "mola-viva" } },
    { sel: "[data-faq] details", de: { opacity: 0, y: 30 }, para: { opacity: 1, y: 0, duration: 1.2, ease: "mola-suave" } },
    {
      sel: ".obsidiana[data-inclina]",
      de: { opacity: 0, y: 90, scale: 0.9, clipPath: "inset(14% 10% 14% 10% round 24px)" },
      para: { opacity: 1, y: 0, scale: 1, clipPath: "inset(0% 0% 0% 0% round 24px)", duration: 1.6, ease: "expo.out", clearProps: "clipPath" },
    },
  ];
  grupos.forEach(({ sel, de, para }) => {
    const els = gsap.utils.toArray<HTMLElement>(sel);
    if (!els.length) return;
    gsap.set(els, de);
    const restantes = new Set(els);
    const entrar = (lote: Element[]) => {
      lote.forEach((el) => restantes.delete(el as HTMLElement));
      gsap.to(lote, { ...para, stagger: { each: 0.1, ease: "power1.in" }, overwrite: "auto" });
    };
    const fallback = () => { pendentes.delete(fallback); if (restantes.size) entrar([...restantes]); };
    pendentes.add(fallback);
    ScrollTrigger.batch(els, { start: "clamp(top 92%)", once: true, onEnter: entrar });
  });

  // Rede de segurança: ao chegar no fim da rolagem, tudo o que ainda não entrou entra.
  const fim = () => { if (fimDaRolagem() < 6) [...pendentes].forEach((f) => f()); };
  if (lenis) limpezas.push(lenis.on("scroll", fim));
  else {
    window.addEventListener("scroll", fim, { passive: true });
    limpezas.push(() => window.removeEventListener("scroll", fim));
  }
  requestAnimationFrame(fim);
}

// ---------- Trilha: setas desenhadas à mão ligam os cartões, desenhando com a rolagem ----------
// As setas são traçadas a partir da posição real dos cartões (offset*, sem as transformações),
// então acompanham qualquer largura de tela. Cada cartão cai e se encaixa quando a seta chega nele.
// Movimento reduzido: setas inteiras e cartões no lugar, parados.
function trilha(r: boolean) {
  document.querySelectorAll<HTMLElement>("[data-trilha]").forEach((wrap) => {
    const svg = wrap.querySelector<SVGSVGElement>("[data-setas]");
    const lista = wrap.querySelector<HTMLElement>(".trilha");
    if (!svg || !lista) return;
    const passos = gsap.utils.toArray<HTMLElement>("[data-passo]", lista);
    if (passos.length < 2) return;
    const NS = "http://www.w3.org/2000/svg";

    // Tremor de mão: deslocamento pequeno e fixo por seta (pseudoaleatório com semente)
    const tremor = (i: number, k: number) => Math.sin(i * 12.9898 + k * 78.233) * 9;

    type Seta = { linha: SVGPathElement; ponta: SVGPathElement; lenL: number; lenP: number; prog: { v: number } };
    const setas: Seta[] = [];
    for (let i = 0; i < passos.length - 1; i++) {
      const linha = document.createElementNS(NS, "path");
      const ponta = document.createElementNS(NS, "path");
      svg.append(linha, ponta);
      setas.push({ linha, ponta, lenL: 1, lenP: 1, prog: { v: r ? 1 : 0 } });
    }
    const asterisco = document.createElementNS(NS, "path");
    asterisco.setAttribute("class", "rabisco");
    svg.append(asterisco);
    const progAst = { v: r ? 1 : 0 };
    limpezas.push(() => svg.replaceChildren());

    const caixa = (el: HTMLElement) => ({ x: el.offsetLeft, y: el.offsetTop, w: el.offsetWidth, h: el.offsetHeight });

    const pintar = () => {
      setas.forEach((s) => {
        const v = s.prog.v;
        const vl = Math.min(v / 0.82, 1);
        const vp = Math.max((v - 0.82) / 0.18, 0);
        s.linha.style.strokeDashoffset = String(s.lenL * (1 - vl));
        s.ponta.style.strokeDashoffset = String(s.lenP * (1 - vp));
        s.linha.style.opacity = v > 0 ? "1" : "0";
        s.ponta.style.opacity = vp > 0 ? "1" : "0";
      });
      const la = Number(asterisco.dataset.len || 1);
      asterisco.style.strokeDashoffset = String(la * (1 - progAst.v));
      asterisco.style.opacity = progAst.v > 0 ? "1" : "0";
    };

    const tracar = () => {
      const ox = lista.offsetLeft, oy = lista.offsetTop;
      setas.forEach((s, i) => {
        const a = caixa(passos[i]), b = caixa(passos[i + 1]);
        const acx = a.x + a.w / 2, bcx = b.x + b.w / 2;
        const dir = bcx >= acx ? 1 : -1;
        const folgaX = dir > 0 ? b.x - (a.x + a.w) : a.x - (b.x + b.w);
        let p0: [number, number], p3: [number, number], c1: [number, number], c2: [number, number];
        if (folgaX > 60) {
          // lado a lado: arco que sai da lateral de um e pousa na lateral do outro
          p0 = [dir > 0 ? a.x + a.w + 12 : a.x - 12, a.y + a.h * 0.6];
          p3 = [dir > 0 ? b.x - 14 : b.x + b.w + 14, b.y + Math.min(b.h * 0.34, 74)];
          c1 = [p0[0] + dir * folgaX * 0.55, p0[1] - 36 + tremor(i, 1)];
          c2 = [p3[0] - dir * folgaX * 0.4, p3[1] - 28 + tremor(i, 2)];
        } else {
          // um embaixo do outro: S curto da base de um ao topo do outro
          p0 = [acx + dir * a.w * 0.06, a.y + a.h + 10];
          p3 = [bcx - dir * b.w * 0.04, b.y - 12];
          const dy = Math.max(p3[1] - p0[1], 30);
          const dx = p3[0] - p0[0];
          c1 = [p0[0] + dx * 0.1 - dir * 14 + tremor(i, 3) * 0.4, p0[1] + dy * 0.55];
          c2 = [p3[0] - dx * 0.1 + dir * 6 + tremor(i, 4) * 0.4, p3[1] - dy * 0.5];
        }
        const t = (q: [number, number]) => `${(q[0] + ox).toFixed(1)} ${(q[1] + oy).toFixed(1)}`;
        s.linha.setAttribute("d", `M${t(p0)} C${t(c1)} ${t(c2)} ${t(p3)}`);
        // Ponta delicada: dois traços curtos a ±28° da direção de chegada (tangente c2 → p3)
        const ang = Math.atan2(p3[1] - c2[1], p3[0] - c2[0]);
        const L = 11;
        const e1: [number, number] = [p3[0] - L * Math.cos(ang - 0.5), p3[1] - L * Math.sin(ang - 0.5)];
        const e2: [number, number] = [p3[0] - L * Math.cos(ang + 0.5), p3[1] - L * Math.sin(ang + 0.5)];
        s.ponta.setAttribute("d", `M${t(e1)} L${t(p3)} L${t(e2)}`);
        s.lenL = s.linha.getTotalLength();
        s.lenP = s.ponta.getTotalLength();
        s.linha.style.strokeDasharray = String(s.lenL);
        s.ponta.style.strokeDasharray = String(s.lenP);
      });
      // Asterisco à mão no canto do último cartão (o destino), recolhido para dentro em telas estreitas
      const u = caixa(passos[passos.length - 1]);
      const cx = Math.min(u.x + u.w + ox - 6, lista.offsetWidth + ox - 12), cy = u.y + oy - 8, raio = 9;
      asterisco.setAttribute("d", [0, 1, 2].map((k) => {
        const an = (k * Math.PI) / 3 + 0.2;
        return `M${(cx - raio * Math.cos(an)).toFixed(1)} ${(cy - raio * Math.sin(an)).toFixed(1)} L${(cx + raio * Math.cos(an)).toFixed(1)} ${(cy + raio * Math.sin(an)).toFixed(1)}`;
      }).join(" "));
      const la = asterisco.getTotalLength();
      asterisco.dataset.len = String(la);
      asterisco.style.strokeDasharray = String(la);
      pintar();
    };
    tracar();
    const ro = new ResizeObserver(() => tracar());
    ro.observe(lista);
    limpezas.push(() => ro.disconnect());
    if (r) return;

    // Cartões começam fora do lugar e caem com mola quando a seta chega
    const caiu = new Set<number>();
    // O giro leve de cada cartão vem de --giro; o GSAP assume a rotação e a mola assenta nele.
    const giros = passos.map((el) => parseFloat(getComputedStyle(el).getPropertyValue("--giro")) || 0);
    passos.forEach((el, i) => {
      el.style.rotate = "0deg";
      gsap.set(el, { opacity: 0, y: -70, rotation: giros[i] + (i % 2 ? 9 : -9), scale: 0.95 });
    });
    limpezas.push(() => passos.forEach((el) => (el.style.rotate = "")));
    const cair = (i: number) => {
      if (caiu.has(i)) return;
      caiu.add(i);
      gsap.to(passos[i], { opacity: 1, y: 0, rotation: giros[i], scale: 1, duration: 1.25, ease: "mola-viva", overwrite: "auto" });
    };

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: lista,
        start: "clamp(top 72%)",
        end: "clamp(bottom 62%)",
        scrub: 0.7,
        onEnter: () => cair(0),
      },
    });
    setas.forEach((s, i) => {
      tl.to(s.prog, { v: 1, duration: 1, ease: "power1.inOut", onUpdate: pintar }, i * 1.15);
      tl.call(() => cair(i + 1), undefined, i * 1.15 + 0.95);
    });
    tl.to(progAst, { v: 1, duration: 0.5, ease: "none", onUpdate: pintar }, setas.length * 1.15 - 0.05);

    const fallback = () => {
      pendentes.delete(fallback);
      passos.forEach((_, i) => cair(i));
      setas.forEach((s) => (s.prog.v = 1));
      progAst.v = 1;
      pintar();
    };
    pendentes.add(fallback);
  });
}

// ---------- Linha de luz do "Como funciona": se desenha com a rolagem e acende cada etapa ----------
// Movimento reduzido: o CSS já mostra a linha inteira e as etapas acesas (sem html.js-mov).
function linhaDeLuz(r: boolean) {
  if (r) return;
  document.querySelectorAll<HTMLElement>("[data-linha-luz]").forEach((wrap) => {
    const fio = wrap.querySelector<HTMLElement>(".linha-luz-fio");
    if (!fio) return;
    const etapas = gsap.utils.toArray<HTMLElement>("[data-etapa]", wrap);
    const mm = gsap.matchMedia();
    mm.add({ largo: "(min-width: 768px)", estreito: "(max-width: 767.98px)" }, (c) => {
      const largo = c.conditions?.largo;
      const limiares = () =>
        etapas.map((li, i) => (largo ? (i + 0.5) / etapas.length : (li.offsetTop + 22) / wrap.offsetHeight));
      let marcas = limiares();
      gsap.fromTo(
        fio,
        largo ? { scaleX: 0 } : { scaleY: 0 },
        {
          ...(largo ? { scaleX: 1 } : { scaleY: 1 }),
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top 78%",
            end: largo ? "bottom 62%" : "bottom 70%",
            scrub: 0.9,
            onRefresh: () => (marcas = limiares()),
            onUpdate: (st) => {
              etapas.forEach((li, i) => {
                const aceso = st.progress >= marcas[i] - 0.02;
                if (aceso !== li.classList.contains("aceso")) {
                  li.classList.toggle("aceso", aceso);
                  if (aceso) gsap.fromTo(li.querySelector(".no-luz"), { scale: 1.9 }, { scale: 1, duration: 0.9, ease: "mola-solta", clearProps: "transform" });
                }
              });
            },
          },
        }
      );
      return () => etapas.forEach((li) => li.classList.remove("aceso"));
    });
    limpezas.push(() => mm.revert());
  });
}

// ---------- Inclinação 3D com mola + camadas que saltam + luz especular que acompanha ----------
// SEM preserve-3d no cartão: o número/ícone (.camada-z) salta com translate/scale (propriedades CSS
// separadas do transform). Com translateZ + preserve-3d o Chrome reordenava as camadas e o número sumia.
function inclinacao(sinal: AbortSignal) {
  document.querySelectorAll<HTMLElement>("[data-inclina]").forEach((el) => {
    const grande = el.offsetWidth > 600;
    const max = grande ? 5 : 10;
    if (!el.parentElement?.closest(".profundo")) gsap.set(el, { transformPerspective: 1400 });
    const rx = new Mola(0, 150, 0.5), ry = new Mola(0, 150, 0.5), z = new Mola(0, 170, 0.55);
    const lx = new Mola(20, 120, 0.9), ly = new Mola(0, 120, 0.9);
    const camadas = el.querySelectorAll<HTMLElement>(".camada-z");
    const corpo: Corpo = {
      molas: [rx, ry, z, lx, ly],
      aplicar: () => {
        gsap.set(el, { rotationX: rx.x, rotationY: ry.x, z: z.x });
        const sobe = Math.max(z.x, 0) / 22;
        camadas.forEach((c) => {
          c.style.translate = `${(ry.x * 0.7 * sobe).toFixed(2)}px ${(-rx.x * 0.7 * sobe - 3 * sobe).toFixed(2)}px`;
          c.style.scale = (1 + 0.07 * sobe).toFixed(4);
        });
        el.style.setProperty("--luz-x", `${lx.x.toFixed(1)}%`);
        el.style.setProperty("--luz-y", `${ly.x.toFixed(1)}%`);
      },
    };
    const mirar = (e: PointerEvent, forca = 1) => {
      const r = el.getBoundingClientRect();
      const nx = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
      const ny = Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1);
      ry.alvo = (nx - 0.5) * 2 * max * forca;
      rx.alvo = -(ny - 0.5) * 2 * max * forca;
      lx.alvo = nx * 100;
      ly.alvo = ny * 100;
      acordar(corpo);
    };
    const soltar = () => {
      rx.alvo = ry.alvo = z.alvo = 0;
      lx.alvo = 20; ly.alvo = 0;
      acordar(corpo);
    };
    el.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      z.alvo = grande ? 10 : 22;
      mirar(e);
    }, { signal: sinal });
    el.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") mirar(e); }, { signal: sinal });
    el.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") soltar(); }, { signal: sinal });
    // Toque: o cartão afunda um pouco para o lado do dedo e volta com mola ao soltar
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse") return;
      z.alvo = -14;
      mirar(e, 0.55);
    }, { signal: sinal });
    ["pointerup", "pointercancel"].forEach((ev) =>
      el.addEventListener(ev, (e) => { if ((e as PointerEvent).pointerType !== "mouse") soltar(); }, { signal: sinal })
    );
  });
}

// ---------- Luz que segue o cursor nos materiais (fora dos cartões inclináveis, que já cuidam disso) ----------
// Fica ligada também com movimento reduzido: é luz, não deslocamento.
function luzQueSegue(sinal: AbortSignal) {
  const corpos = new WeakMap<HTMLElement, { lx: Mola; ly: Mola; corpo: Corpo }>();
  let atual: HTMLElement | null = null;
  const obter = (el: HTMLElement) => {
    let c = corpos.get(el);
    if (!c) {
      const lx = new Mola(20, 110, 0.95), ly = new Mola(0, 110, 0.95);
      const corpo: Corpo = {
        molas: [lx, ly],
        aplicar: () => {
          el.style.setProperty("--luz-x", `${lx.x.toFixed(1)}%`);
          el.style.setProperty("--luz-y", `${ly.x.toFixed(1)}%`);
        },
      };
      c = { lx, ly, corpo };
      corpos.set(el, c);
    }
    return c;
  };
  const sel = ".ceramica, .vidro, .obsidiana, .botao-principal";
  const mover = (e: PointerEvent) => {
    const el = (e.target as Element).closest?.(sel) as HTMLElement | null;
    const valido = el && (reduzir() || !el.hasAttribute("data-inclina")) ? el : null;
    if (atual && atual !== valido) {
      const c = obter(atual);
      c.lx.alvo = 20; c.ly.alvo = 0;
      acordar(c.corpo);
    }
    atual = valido;
    if (!valido) return;
    const r = valido.getBoundingClientRect();
    const c = obter(valido);
    c.lx.alvo = ((e.clientX - r.left) / r.width) * 100;
    c.ly.alvo = ((e.clientY - r.top) / r.height) * 100;
    acordar(c.corpo);
  };
  document.addEventListener("pointermove", mover, { passive: true, signal: sinal });
  document.addEventListener("pointerdown", mover, { passive: true, signal: sinal });
}

// ---------- Ímã: botões quase parados (máx. ~2,5 px), elevam 1,5 px sob o cursor e voltam suave ----------
// Não aumente: ímã forte é VETADO na receita (o botão "fugindo" do cursor atrapalha o clique).
function magnetismo(sinal: AbortSignal) {
  if (!ehMouse()) return;
  type Ima = { el: HTMLElement; x: Mola; y: Mola; corpo: Corpo };
  const FORCA = 0.08, ALCANCE = 24, LIMITE = 2.5;
  const imas: Ima[] = [];
  document.querySelectorAll<HTMLElement>(".botao").forEach((el) => {
    const x = new Mola(0, 90, 0.95), y = new Mola(0, 90, 0.95);
    imas.push({ el, x, y, corpo: { molas: [x, y], aplicar: () => gsap.set(el, { x: x.x, y: y.x }) } });
  });
  window.addEventListener("pointermove", (e) => {
    imas.forEach((m) => {
      const r = m.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > window.innerHeight + 100) return;
      const cx = r.left + r.width / 2 - m.x.x;
      const cy = r.top + r.height / 2 - m.y.x;
      const dx = e.clientX - cx, dy = e.clientY - cy;
      let ax = 0, ay = 0;
      if (Math.abs(dx) < r.width / 2 + ALCANCE && Math.abs(dy) < r.height / 2 + ALCANCE) {
        ax = gsap.utils.clamp(-LIMITE, LIMITE, dx * FORCA);
        ay = gsap.utils.clamp(-LIMITE, LIMITE, dy * FORCA);
        // Sobre o botão, ele também "levanta" (a sombra do ::after cresce pelo :hover do CSS)
        if (Math.abs(dx) < r.width / 2 && Math.abs(dy) < r.height / 2) ay -= 1.5;
      }
      if (ax !== m.x.alvo || ay !== m.y.alvo) {
        m.x.alvo = ax; m.y.alvo = ay;
        acordar(m.corpo);
      }
    });
  }, { passive: true, signal: sinal });
}

// ---------- Pressão: ao tocar, o objeto afunda; ao soltar, volta com mola ----------
function pressao(sinal: AbortSignal) {
  const corpos = new WeakMap<HTMLElement, { s: Mola; corpo: Corpo }>();
  const obter = (el: HTMLElement) => {
    let c = corpos.get(el);
    if (!c) {
      const s = new Mola(1, 420, 0.6);
      c = { s, corpo: { molas: [s], aplicar: () => gsap.set(el, { scale: s.x }) } };
      corpos.set(el, c);
    }
    return c;
  };
  const sel = ".botao, .chip, .fechar";
  let pressionado: HTMLElement | null = null;
  document.addEventListener("pointerdown", (e) => {
    const el = (e.target as Element).closest?.(sel) as HTMLElement | null;
    if (!el) return;
    pressionado = el;
    const c = obter(el);
    c.s.config(520, 0.75).alvo = 0.95;
    acordar(c.corpo);
  }, { signal: sinal });
  const soltar = () => {
    if (!pressionado) return;
    const c = obter(pressionado);
    c.s.config(240, 0.32).alvo = 1; // volta com um quique curto: a força do dedo saiu
    acordar(c.corpo);
    pressionado = null;
  };
  ["pointerup", "pointercancel", "dragstart"].forEach((ev) => document.addEventListener(ev, soltar, { signal: sinal }));
}

// ---------- FAQ: abre com altura animada (mola suave), a resposta sobe com fade; fecha rápido ----------
// Movimento reduzido: o <details> abre e fecha direto (comportamento nativo).
function faq(sinal: AbortSignal, r: boolean) {
  if (r) return;
  document.querySelectorAll<HTMLDetailsElement>("[data-faq] details").forEach((d) => {
    const sum = d.querySelector("summary");
    const caixa = d.querySelector<HTMLElement>(".faq-resposta");
    const texto = caixa?.querySelector("p");
    if (!sum || !caixa || !texto) return;
    sum.addEventListener("click", (e) => {
      e.preventDefault();
      if (!d.open || d.hasAttribute("data-fechando")) {
        d.removeAttribute("data-fechando");
        d.open = true;
        gsap.fromTo(caixa, { height: (gsap.getProperty(caixa, "height") as number) || 0, overflow: "hidden" },
          { height: "auto", duration: 0.9, ease: "mola-suave", overwrite: true, clearProps: "height,overflow", onComplete: () => ScrollTrigger.refresh() });
        gsap.fromTo(texto, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.8, delay: 0.08, ease: "expo.out", overwrite: true });
      } else {
        d.setAttribute("data-fechando", "");
        gsap.to(texto, { opacity: 0, y: -4, duration: 0.25, ease: "power2.out", overwrite: true });
        gsap.to(caixa, {
          height: 0, overflow: "hidden", duration: 0.42, ease: "power3.inOut", overwrite: true,
          onComplete: () => {
            d.open = false;
            d.removeAttribute("data-fechando");
            gsap.set([caixa, texto], { clearProps: "all" });
            ScrollTrigger.refresh();
          },
        });
      }
    }, { signal: sinal });
  });
}

// ---------- Painel do WhatsApp: entra com mola, peças em onda, chips e prévia reagem ----------
// A rolagem da página para enquanto o painel está aberto; o painel tem data-lenis-prevent,
// então a roda do mouse rola o conteúdo dele normalmente.
function painelZap(sinal: AbortSignal) {
  const dlg = document.getElementById("painel-zap") as HTMLDialogElement | null;
  if (!dlg) return;
  const previa = dlg.querySelector<HTMLElement>("[data-zap-previa]");
  const mo = new MutationObserver(() => {
    if (dlg.open) {
      lenis?.stop();
      lenteEstado.painel = true;
      ajustarLente();
      setTimeout(() => { lenteEstado.painel = false; ajustarLente(); }, 700);
      gsap.fromTo(dlg, { y: 110, scale: 0.94, opacity: 0, transformOrigin: "50% 100%" }, { y: 0, scale: 1, opacity: 1, duration: 1, ease: "mola-suave", overwrite: true });
      gsap.fromTo(dlg.querySelectorAll("fieldset, form > div > label, form > div > div, [data-zap-enviar]"),
        { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.9, ease: "mola-viva", stagger: 0.05, delay: 0.1, overwrite: true });
    } else {
      lenis?.start();
    }
  });
  mo.observe(dlg, { attributes: true, attributeFilter: ["open"] });
  limpezas.push(() => mo.disconnect());

  let ultimoToque = 0;
  dlg.addEventListener("pointerdown", () => (ultimoToque = performance.now()), { signal: sinal });
  dlg.addEventListener("change", (e) => {
    const chip = (e.target as Element).closest(".chip") as HTMLElement | null;
    // Pelo teclado não há pressão: o chip dá o mesmo quique sozinho
    if (chip && performance.now() - ultimoToque > 400) gsap.fromTo(chip, { scale: 0.9 }, { scale: 1, duration: 0.8, ease: "mola-solta" });
  }, { signal: sinal });
  dlg.addEventListener("input", () => {
    if (previa) gsap.fromTo(previa, { scale: 0.97 }, { scale: 1, duration: 0.7, ease: "mola-viva", transformOrigin: "0% 100%", overwrite: true });
  }, { signal: sinal });
}

// ---------- Botão fixo do celular: oculto enquanto algum [data-esconde-cta] está na tela ----------
// (topo, contato e rodapé, que já têm botão de WhatsApp). Vale também com movimento reduzido.
function ctaFixo() {
  const cta = document.querySelector<HTMLElement>("[data-cta-fixo]");
  const escondem = document.querySelectorAll<HTMLElement>("[data-esconde-cta]");
  if (!cta || !escondem.length) return;
  const visiveis = new Set<Element>();
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => (e.isIntersecting ? visiveis.add(e.target) : visiveis.delete(e.target)));
    cta.setAttribute("data-oculto", String(visiveis.size > 0));
  });
  escondem.forEach((el) => io.observe(el));
  limpezas.push(() => io.disconnect());
}
