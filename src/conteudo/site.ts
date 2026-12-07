// =====================================================================
// CONTEÚDO DO SITE. Para um cliente novo, troque SÓ este arquivo
// (mais tokens.css e as imagens). Os componentes não têm texto próprio.
//
// Regra das seções: lista vazia ([]) = a seção some da página e do menu.
// Campos marcados com PENDENTE dependem do cliente ou da revisão jurídica.
//
// Site da TP Studio Labs, a partir do kit-secoes (receita base premium).
// =====================================================================
import type { ImageMetadata } from "astro";
import type { IconeNome } from "../lib/icones";

// ---------- Tipos (o editor avisa se faltar um campo obrigatório) ----------

export interface Prestador {
  nome: string; // nome que aparece no menu e no rodapé
  profissao: string;
  cidade: string;
  regiao: string; // ex.: "Porto Alegre e região metropolitana"
  whatsapp: string; // só dígitos, com DDI e DDD: 5551999990000. Vazio = PENDENTE
  instagram?: string; // endereço completo do perfil (https://instagram.com/...)
  endereco?: string; // opcional: só se o cliente atende num endereço fixo e quer mostrar
  razaoSocial: string; // PENDENTE se vazio
  cnpj: string; // PENDENTE se vazio
  urlSite: string; // endereço final do site, sem barra no fim
}

export interface Seo {
  titulo: string; // até ~60 caracteres
  descricao: string; // até ~155 caracteres
  // true durante o desenvolvimento. Só mude para false depois dos portões de publicação (README).
  noindex: boolean;
  // Tipo do schema.org para os dados estruturados (LocalBusiness, MedicalBusiness, HomeAndConstructionBusiness...)
  tipoSchema: string;
}

// "centralizada" (padrão da receita premium): tela cheia, logo grande (3D opcional), título cinético, 2 botões.
// "simples": texto alinhado à esquerda, sem logo. "foto": texto + foto real do trabalho.
export type VarianteHero = "centralizada" | "simples" | "foto";

// ---------- Marca: o logo do cliente em paths SVG ----------
// Cada peça é um <path> do logo. O mesmo desenho vira o SVG plano (reserva) e o logo 3D extrudado.
export interface PecaLogo {
  d: string; // atributo "d" do <path>, copiado do SVG do logo do cliente
  cor: string; // nome de token ("--color-primary") ou cor CSS ("#1E293B")
  corEscuro?: string; // cor da peça sobre fundo escuro (rodapé); sem ela, usa "--color-text-inverse"
  acabamento?: "fosco" | "brilhante"; // material no 3D. Padrão: 1ª peça fosca, as outras brilhantes
}
export interface Marca {
  logo: {
    viewBox: string; // o viewBox do SVG original, ex.: "0 0 64 64"
    pecas: PecaLogo[];
    tresD: boolean; // true = logo 3D extrudado na hero centralizada (Three.js sob demanda); false = só o SVG
    profundidade?: number; // espessura da extrusão, em unidades do viewBox (padrão: 22% da largura)
    mostrarNome: boolean; // nome do prestador em texto abaixo do logo (desligue se o logo já tem o nome)
    // Logo em imagem (quando o cliente ainda não tem o SVG). Se existir, substitui os paths no SVG plano.
    imagem?: { src: ImageMetadata; alt: string };
  };
}

// ---------- Movimento ----------
export interface Movimento {
  // PORTÃO DE ACESSIBILIDADE. true (padrão) = quem pede "menos movimento" no sistema
  // (prefers-reduced-motion) recebe o site sem deslocamentos nem movimentos contínuos.
  // Só desligue (false) com decisão registrada do cliente no RELATORIO.md (veja o README).
  respeitarReducao: boolean;
}

export interface ImagemConteudo {
  src: ImageMetadata; // importe a imagem de src/assets (o Astro otimiza)
  alt: string; // descreva o que a foto mostra; vazio só se for decorativa
}

export interface Hero {
  variante: VarianteHero;
  selo?: string; // linha pequena acima do título (ex.: profissão e cidade)
  titulo: string;
  subtitulo: string;
  cta: string; // texto do botão principal
  notaCta?: string; // frase curta abaixo do botão
  cta2?: { texto: string; href: string }; // segundo botão (vidro claro), ex.: âncora para os serviços
  // Refletores de palco (moving heads) desfocados atrás do texto, varrendo de baixo para cima e de cima para baixo.
  // 2D em CSS (sem WebGL). Têm botão de pausa e ficam parados para quem pede menos movimento.
  luzesDePalco?: { rotuloPausar: string; rotuloContinuar: string };
  imagem?: ImagemConteudo; // usada na variante "foto"; sem ela aparece um bloco de gradiente
}

// Toda seção de lista segue este formato.
export interface Secao<T> {
  id: string; // âncora (#id) e destino do link do menu
  menu?: string; // rótulo no menu; sem ele, a seção não entra no menu
  titulo: string;
  intro?: string;
  itens: T[]; // vazio = a seção não aparece
}

export interface Servico {
  titulo: string;
  texto: string;
  icone?: IconeNome;
  etiquetas?: string[]; // palavras-chave curtas abaixo do texto
  link?: { texto: string; href: string }; // link opcional ao fim do texto
}

// ---------- Seções próprias da TP Studio Labs ----------
export interface Engenharia {
  id: string;
  menu?: string;
  selo?: string;
  titulo: string;
  intro: string;
  cuidados: { titulo: string; texto: string; icone: IconeNome }[];
  stack: { titulo: string; grupos: { rotulo: string; itens: string[] }[] };
  codigo: {
    barra: string; // rótulo na barra da janela
    comentario: string;
    chamada: string;
    campos: [string, string][]; // chave e valor
    status: [string, string];
    legenda: string;
  };
}
export interface App {
  texto: string;
  cores: [string, string]; // gradiente do ícone (de, até)
  glifo?: "escuro" | "claro"; // cor do traço do ícone; padrão "escuro" (como no site do CEO)
}
export interface Projetos {
  id: string;
  menu?: string;
  titulo: string;
  intro: string;
  rotuloSemNome: string; // lido por leitor de tela no lugar do nome ainda não divulgado
  grupos: { rotulo: string; situacao: "pronto" | "andamento"; selo: string; itens: App[] }[];
}
export interface Musica {
  id: string;
  menu?: string;
  selo: string;
  titulo: string;
  intro: string;
  celular: { hora: string; aoVivo: string; rotulo: string; titulo: string; momentos: { nome: string; tom: string; luz: string }[]; rotuloPad: string; rotuloTom: string; legenda: string };
  quadros: {
    altar: { titulo: string; texto: string; rotulos: [string, string, string, string]; legenda: string };
    estudio: { titulo: string; texto: string; etapas: string[] };
    palco: { titulo: string; texto: string; cifra: string[] };
  };
  rotuloPausar: string;
  rotuloContinuar: string;
}
export interface Historia { id: string; menu?: string; titulo: string; paragrafos: string[] }
export interface Novidades {
  id: string;
  titulo: string;
  texto: string;
  botao: { texto: string; href: string };
  posts: { href: string; imagem: ImageMetadata; alt: string }[];
}
export interface Passo { titulo: string; texto: string }
// "Como funciona": "linha-luz" (padrão, etapas acendem com a rolagem; ideal 3 ou 4) ou "lista" (simples)
export interface SecaoPassos extends Secao<Passo> { variante?: "linha-luz" | "lista" }
// Trilha em forma livre: cartões em zigue-zague ligados por setas desenhadas à mão (ideal 3 a 6)
export interface ItemTrilha { titulo: string; texto: string }
export interface Diferencial { titulo: string; texto?: string; icone?: IconeNome }
export interface Depoimento { texto: string; nome: string; contexto?: string }
export interface PerguntaFaq { pergunta: string; resposta: string }

export interface CtaFinal {
  titulo: string;
  botao: string; // verbo específico: "Pedir orçamento no WhatsApp", "Agendar avaliação no WhatsApp"
  notaReceio: string; // frase curta que tira o receio de chamar
}

export interface Contato {
  id: string;
  menu?: string;
  titulo: string;
  intro?: string;
  rotuloHorario: string;
  horario: string;
  rotuloArea: string;
  areaAtendida: string;
  botao: string;
  mapa?: { url: string; texto: string }; // link simples (sem iframe), abre o mapa em nova aba
}

export interface PerguntaPainel {
  id: string; // sem espaços nem acentos
  rotulo: string; // o que a pessoa lê no painel
  msg: string; // rótulo que vai na mensagem do WhatsApp
  opcoes: string[]; // chips; inclua "Ainda não sei" quando fizer sentido
}

export interface WhatsApp {
  abertura: string; // primeira frase da mensagem, em primeira pessoa, citando o site
  ctaFixo: string; // texto do botão fixo no celular
  painel: {
    titulo: string;
    subtitulo: string;
    perguntas: PerguntaPainel[]; // no máximo 4 (o componente corta o resto)
    pedirNome: boolean;
    rotuloNome: string;
    rotuloOpcional: string;
    rotuloPrevia: string;
    textoEnviar: string;
    textoDireto: string;
  };
}

export interface ConteudoSite {
  prestador: Prestador;
  seo: Seo;
  marca: Marca;
  movimento: Movimento;
  cabecalho: { botao: string };
  hero: Hero;
  servicos: Secao<Servico>;
  engenharia: Engenharia;
  projetos: Projetos;
  musica: Musica;
  historia: Historia;
  novidades: Novidades;
  trilha: Secao<ItemTrilha>;
  passos: SecaoPassos;
  diferenciais: Secao<Diferencial>;
  depoimentos: Secao<Depoimento>;
  faq: Secao<PerguntaFaq>;
  ctaFinal: CtaFinal;
  contato: Contato;
  whatsapp: WhatsApp;
  rodape: {
    textoPrivacidade: string;
    textoTermos: string;
    rotuloContato: string;
    rotuloCnpj: string;
    frase: string;
    links: { texto: string; href: string }[];
  };
}

// ---------- Conteúdo da TP Studio Labs (textos da versão enviada pelo CEO) ----------
import perfil from "../assets/img/perfil.jpg";
import post1 from "../assets/img/DeQyDjqIQsF.jpg";
import post2 from "../assets/img/DeQ1m3Do3yU.jpg";
import post3 from "../assets/img/DeQ0HKlI-WA.jpg";
import post4 from "../assets/img/DeQ0fdqI0_l.jpg";

// Prefixo do site publicado (GitHub Pages em /site-tp-studio/). Use url("caminho") em todo link interno.
const BASE = import.meta.env.BASE_URL.replace(/\/?$/, "/");
export const url = (caminho = "") => BASE + caminho.replace(/^\//, "");

export const SITE: ConteudoSite = {
  prestador: {
    nome: "TP Studio Labs",
    profissao: "Software sob medida e segurança digital",
    cidade: "", // PENDENTE: cidade-sede (o DDD do WhatsApp é 81, mas a sede não foi informada)
    regiao: "",
    whatsapp: "5581985638840",
    instagram: "https://www.instagram.com/tpstudiolabs/",
    endereco: "", // PENDENTE (opcional)
    razaoSocial: "", // PENDENTE: revisão jurídica no Projeto
    cnpj: "", // PENDENTE: revisão jurídica no Projeto
    urlSite: "https://fernandodipp.github.io/site-tp-studio",
  },

  seo: {
    titulo: "TP Studio Labs · Software sob medida e segurança digital",
    descricao:
      "Sistemas, apps e automação sob medida para órgãos públicos, empresas, igrejas e estúdios, com segurança digital desde o projeto.",
    noindex: false, // liberado na publicação de 2026-12-06 (decisão do Fernando)
    tipoSchema: "Organization",
  },

  // O logo só existe em imagem (150 px). Com o SVG do logo, dá para ligar o logo 3D (tresD: true).
  marca: {
    logo: {
      viewBox: "0 0 150 150",
      pecas: [],
      tresD: false,
      mostrarNome: true,
      imagem: { src: perfil, alt: "" },
    },
  },

  movimento: {
    respeitarReducao: true, // portão de acessibilidade: deixe true (veja o KIT-README antes de mudar)
  },

  cabecalho: { botao: "WhatsApp" },

  hero: {
    variante: "centralizada",
    selo: "Software sob medida · Segurança digital · Automação",
    titulo: "Tecnologia sob medida, com segurança desde o primeiro código.",
    subtitulo:
      "A TP Studio Labs desenvolve sistemas, apps e automação para órgãos públicos, empresas, igrejas e estúdios. Começamos na música e hoje levamos o mesmo cuidado técnico para operações em que errar não é opção.",
    cta: "Conversar no WhatsApp",
    cta2: { texto: "Ver o que fazemos", href: "#servicos" },
    // O CEO opera mesa de luz: refletores de palco na hero (decisão do Fernando, 2026-12-06)
    luzesDePalco: { rotuloPausar: "Pausar o movimento das luzes", rotuloContinuar: "Retomar o movimento das luzes" },
  },

  servicos: {
    id: "servicos",
    menu: "O que fazemos",
    titulo: "Uma empresa de tecnologia, várias frentes.",
    intro:
      "Da repartição pública ao palco, o mesmo padrão de engenharia: entender o processo real, construir com segurança e entregar algo que funciona no dia a dia.",
    itens: [
      {
        titulo: "Órgãos públicos e conselhos",
        texto: "Sistemas administrativos feitos em cima do processo real do órgão: protocolos, diárias, relatórios e prestação de contas, com menos retrabalho e mais controle.",
        icone: "predio",
        etiquetas: ["Protocolos", "Prestação de contas", "Relatórios"],
      },
      {
        titulo: "Segurança digital",
        texto: "Desenvolvimento seguro desde o projeto, revisão de código e ferramentas de análise para achar falhas antes que alguém as explore. Dados pessoais tratados conforme a LGPD.",
        icone: "escudo",
        etiquetas: ["Código seguro", "OWASP", "LGPD"],
      },
      {
        titulo: "Sistemas sob medida",
        texto: "Software que segue a sua rotina, e não o contrário: cadastros, painéis, integrações e regras do seu negócio, sem depender de planilha.",
        icone: "codigo",
        etiquetas: ["Painéis", "Integrações", "Regras do negócio"],
      },
      {
        titulo: "Apps desktop e web",
        texto: "Aplicativos para Windows e para o navegador (PWA), rápidos e pensados para o uso real, inclusive offline quando o projeto pede.",
        icone: "janela",
        etiquetas: ["Windows", "PWA", "Electron"],
      },
      {
        titulo: "Automação",
        texto: "Menos tarefa repetida: rotinas, relatórios e integrações entre sistemas rodando sozinhas, para a equipe cuidar do que importa.",
        icone: "engrenagem",
        etiquetas: ["Rotinas", "Integrações", "Relatórios"],
      },
      {
        titulo: "Música, igrejas e eventos",
        texto: "Nossa origem: apps de ensaio, culto, estúdio e transmissão, com controle de luz, áudio e vídeo.",
        icone: "musica",
        etiquetas: ["Louvor", "Estúdio", "Luz e vídeo"],
        link: { texto: "Conheça a família de apps", href: "#musica" },
      },
    ],
  },

  engenharia: {
    id: "engenharia",
    menu: "Engenharia",
    selo: "Por dentro do código",
    titulo: "Engenharia que dá para auditar.",
    intro:
      "Cada entrega segue o mesmo método, seja um app de louvor ou um sistema de um órgão público. Nada de caixa-preta: o que foi feito e como foi feito fica claro.",
    cuidados: [
      { titulo: "Segurança desde o projeto.", texto: "Riscos e ameaças são pensados antes do primeiro código, seguindo as boas práticas do OWASP.", icone: "escudo" },
      { titulo: "Entradas validadas, segredos protegidos.", texto: "Chaves e senhas nunca ficam dentro do código, e tudo que o usuário digita é tratado antes de ser usado.", icone: "cadeado" },
      { titulo: "Dados pessoais com cuidado.", texto: "Coletamos o mínimo necessário e seguimos a LGPD.", icone: "pessoa" },
      { titulo: "Teste antes de publicar.", texto: "Cada versão é verificada, numerada e tem caminho de volta se algo falhar.", icone: "teste" },
      { titulo: "Código legível e documentado.", texto: "Quem assumir o projeto depois entende o que existe, onde está e por quê.", icone: "documento" },
    ],
    stack: {
      titulo: "Com o que construímos",
      grupos: [
        { rotulo: "Linguagens", itens: ["Python", "TypeScript", "JavaScript", "HTML e CSS"] },
        { rotulo: "Aplicações", itens: ["Electron", "PySide6 (Qt)", "Node.js", "Vite", "PWA"] },
        { rotulo: "Áudio, vídeo e palco", itens: ["Web Audio API", "MIDI", "OSC", "Art-Net", "NDI"] },
      ],
    },
    codigo: {
      barra: "TP STUDIO / ENTREGA",
      comentario: "// checklist de cada entrega",
      chamada: "entrega.verificar({",
      campos: [
        ["entradas", "validadas"],
        ["segredos", "fora do código"],
        ["acessos", "mínimo necessário"],
        ["dados", "LGPD"],
        ["testes", "passando"],
        ["versao", "numerada e reversível"],
      ],
      status: ["verificações ok", "pronto para publicar"],
      legenda: "Ilustração",
    },
  },

  projetos: {
    id: "projetos",
    menu: "Projetos",
    titulo: "Projetos que já saíram do papel.",
    intro:
      "21 apps na família TP Studio Labs: 11 prontos e 10 a caminho. Cada um nasce de um problema real e segue o mesmo padrão de qualidade e segurança.",
    rotuloSemNome: "Nome ainda não divulgado",
    // Nomes em branco de propósito (ainda não podem ser divulgados). A ordem é fixa.
    grupos: [
      {
        rotulo: "Prontos",
        situacao: "pronto",
        selo: "Pronto",
        itens: [
          { texto: "O culto inteiro em sintonia.", cores: ["#F2F5FA", "#8791A6"] },
          { texto: "Luz de palco no ritmo do culto.", cores: ["#FF9933", "#E8540C"] },
          { texto: "Música e imagem trabalhando juntas.", cores: ["#C6F24E", "#6BB51C"] },
          { texto: "O fundo musical que acompanha a banda.", cores: ["#22E0D6", "#0B8F9E"] },
          { texto: "Conheça e cuide de cada voz do ministério.", cores: ["#F7CD5D", "#A87718"] },
          { texto: "Seu som de pedaleira, organizado e pronto para tocar.", cores: ["#4D9BFF", "#1746D1"], glifo: "claro" },
          { texto: "Áudio limpo para quem grava.", cores: ["#45E3A0", "#0F9C6B"] },
          { texto: "Criar música ficou mais simples.", cores: ["#B48CFF", "#6A2BE0"] },
          { texto: "Rotina de fiscalização mais simples e organizada.", cores: ["#6BD66B", "#1E8A2E"] },
          { texto: "Energia e competição no palco do evento.", cores: ["#D9955B", "#7A4420"] },
          { texto: "Computador em ordem, sem complicação.", cores: ["#5FD3F3", "#1C86B8"] },
        ],
      },
      {
        rotulo: "Em andamento",
        situacao: "andamento",
        selo: "Em andamento",
        itens: [
          { texto: "O toque final do seu áudio e vídeo.", cores: ["#FF5A3C", "#B8150A"], glifo: "claro" },
          { texto: "Teoria musical que faz sentido.", cores: ["#7B86FF", "#3336C9"], glifo: "claro" },
          { texto: "Um ecossistema de ferramentas trabalhando por você.", cores: ["#8B5CF6", "#93C5FD"] },
          { texto: "Vários locais, um só evento.", cores: ["#F2E94E", "#9C8F0A"] },
          { texto: "Aprender bateria com método.", cores: ["#2BA6A0", "#0A5C63"], glifo: "claro" },
          { texto: "Marketing organizado, do plano à postagem.", cores: ["#FFB08A", "#C4602A"] },
          { texto: "Segurança digital em fluxo.", cores: ["#8FA3B8", "#2F3E52"], glifo: "claro" },
          { texto: "Estudar música de ouvido, com apoio.", cores: ["#B7E4A0", "#5C9A3C"] },
          { texto: "Entender e ser entendido, na hora.", cores: ["#9AD7FF", "#3B82C4"] },
          { texto: "Vídeo com voz, sem dor de cabeça.", cores: ["#FFC857", "#B8741A"] },
        ],
      },
    ],
  },

  // Sequência do processo: cartões levemente sobrepostos, em ordem (secoes/Fluxo.astro, sem setas).
  trilha: {
    id: "processo",
    menu: "Como trabalhamos",
    titulo: "Do diagnóstico à entrega, sem surpresa.",
    itens: [
      { titulo: "Diagnóstico", texto: "Entendemos o processo, as pessoas envolvidas e os riscos antes de escrever a primeira linha." },
      { titulo: "Projeto e segurança", texto: "Telas, fluxos e proteção de dados definidos e aprovados com você." },
      { titulo: "Desenvolvimento", texto: "Entregas curtas e visíveis, com teste a cada passo." },
      { titulo: "Entrega e evolução", texto: "Publicação, acompanhamento e melhorias com base no uso real." },
    ],
  },

  musica: {
    id: "musica",
    menu: "Música",
    selo: "Nossa origem",
    titulo: "Música, igrejas e eventos: onde tudo começou.",
    intro:
      "Do ensaio ao palco, os apps da família TP Studio cuidam do tom, do pad, da luz, da gravação e da transmissão, para quem toca e canta focar na música.",
    celular: {
      hora: "19:02",
      aoVivo: "Ao vivo",
      rotulo: "Domingo · Culto da noite",
      titulo: "Ordem do culto",
      momentos: [
        { nome: "Abertura", tom: "G", luz: "Plena" },
        { nome: "Louvor", tom: "D", luz: "Quente" },
        { nome: "Adoração", tom: "E", luz: "Baixa" },
        { nome: "Ofertório", tom: "A", luz: "Média" },
        { nome: "Ministração", tom: "C", luz: "Baixa" },
      ],
      rotuloPad: "Pad",
      rotuloTom: "Tom de",
      legenda: "Tela ilustrativa",
    },
    quadros: {
      altar: { titulo: "No altar", texto: "Ensaio, tom, pad, luz e culto em sintonia.", rotulos: ["Momento", "Tom", "Pad", "Luz"], legenda: "Ilustração" },
      estudio: { titulo: "No estúdio", texto: "Gravar, mixar e publicar com qualidade.", etapas: ["Gravar", "Mixar", "Publicar"] },
      palco: { titulo: "No palco", texto: "Timbre, cifra e teoria na palma da mão.", cifra: ["G", "D/F#", "Em", "C"] },
    },
    rotuloPausar: "Pausar animação",
    rotuloContinuar: "Continuar animação",
  },

  historia: {
    id: "historia",
    menu: "Nossa história",
    titulo: "Começamos no altar. Hoje a tecnologia vai além.",
    paragrafos: [
      "A TP Studio Labs nasceu dentro de um estúdio de música e de um ministério de louvor. A gente conhece o domingo por dentro: o ensaio que atrasa, o retorno que some, o tom que muda quando o culto já começou.",
      "Esse olhar de quem trabalha ao vivo e sem segunda chance virou método. Hoje o mesmo cuidado com o código atende órgãos públicos, empresas e projetos de segurança digital, onde a tecnologia precisa simplesmente funcionar.",
    ],
  },

  novidades: {
    id: "novidades",
    titulo: "Vem aí a família TP Studio Labs.",
    texto:
      "Os apps estão chegando um por um. Siga @tpstudiolabs, ative as notificações e veja cada lançamento primeiro. Aproveite e marque aquele amigo do louvor que precisa conhecer.",
    botao: { texto: "@tpstudiolabs", href: "https://www.instagram.com/tpstudiolabs/" },
    posts: [
      { href: "https://www.instagram.com/p/DeQyDjqIQsF/", imagem: post1, alt: "Post de lançamento: Chegamos. TP Studio, tecnologia para quem vive a música." },
      { href: "https://www.instagram.com/p/DeQ1m3Do3yU/", imagem: post2, alt: "Manifesto: tecnologia para quem vive a música, no estúdio, no altar e no palco." },
      { href: "https://www.instagram.com/p/DeQ0HKlI-WA/", imagem: post3, alt: "Post: nascemos entre o estúdio e o altar." },
      { href: "https://www.instagram.com/p/DeQ0fdqI0_l/", imagem: post4, alt: "Post: vem aí o lançamento da família TP Studio Labs." },
    ],
  },

  // Não usados nesta versão (listas vazias: as seções somem).
  passos: { id: "como-funciona", titulo: "", itens: [] },
  diferenciais: { id: "diferenciais", titulo: "", itens: [] },
  depoimentos: { id: "depoimentos", titulo: "", itens: [] },

  // Respostas tiradas do próprio texto do site. PENDENTE: o CEO confirmar.
  faq: {
    id: "perguntas",
    titulo: "Perguntas frequentes",
    intro: "O que costumam perguntar antes da primeira conversa.",
    itens: [
      {
        pergunta: "Como começa um projeto com a TP Studio Labs?",
        resposta: "Com uma conversa pelo WhatsApp, sem compromisso. Depois vem o diagnóstico: entendemos o processo, as pessoas envolvidas e os riscos antes de escrever a primeira linha.",
      },
      {
        pergunta: "Vocês atendem órgãos públicos e conselhos?",
        resposta: "Sim. Fazemos sistemas administrativos em cima do processo real do órgão: protocolos, diárias, relatórios e prestação de contas.",
      },
      {
        pergunta: "Como fica a segurança e a LGPD?",
        resposta: "A segurança entra desde o projeto, seguindo as boas práticas do OWASP. Chaves e senhas nunca ficam no código, e os dados pessoais são tratados conforme a LGPD, coletando só o necessário.",
      },
      {
        pergunta: "Os apps da família TP Studio já estão disponíveis?",
        resposta: "São 21 apps: 11 prontos e 10 em andamento. Os lançamentos saem um por um no Instagram @tpstudiolabs.",
      },
    ],
  },

  ctaFinal: {
    titulo: "Qual problema você gostaria de ver resolvido?",
    botao: "Contar pelo WhatsApp",
    notaReceio:
      "Conte como é a sua operação, seja um órgão público, uma empresa, uma igreja ou um estúdio. É uma conversa, sem compromisso.",
  },

  // Sem horário nem área informados: a seção Contato não entra na página.
  contato: {
    id: "contato",
    titulo: "Contato",
    rotuloHorario: "Horário",
    horario: "",
    rotuloArea: "Área atendida",
    areaAtendida: "",
    botao: "Chamar no WhatsApp",
  },

  whatsapp: {
    abertura: "Olá, TP Studio Labs! Vim pelo site e quero conversar.",
    ctaFixo: "Conversar no WhatsApp",
    painel: {
      titulo: "Antes de abrir o WhatsApp",
      subtitulo: "Três perguntas opcionais, cerca de 20 segundos. A mensagem chega pronta à nossa equipe.",
      perguntas: [
        {
          id: "servico",
          rotulo: "Qual é a sua necessidade?",
          msg: "Interesse",
          opcoes: [
            "Sistema para órgão público",
            "Segurança digital e LGPD",
            "Sistema sob medida",
            "App desktop ou web",
            "Automação de rotinas",
            "Tecnologia para igreja, estúdio ou evento",
            "Um dos aplicativos da TP Studio Labs",
          ],
        },
        {
          id: "perfil",
          rotulo: "Para qual tipo de organização?",
          msg: "Para",
          opcoes: ["Órgão público ou conselho", "Empresa", "Igreja ou ministério", "Estúdio ou músico", "Uso pessoal"],
        },
        { id: "prazo", rotulo: "Qual é o prazo previsto?", msg: "Prazo", opcoes: ["Imediato", "Nos próximos meses", "Em fase de pesquisa"] },
      ],
      pedirNome: true,
      rotuloNome: "Seu nome",
      rotuloOpcional: "(opcional)",
      rotuloPrevia: "Mensagem que será enviada",
      textoEnviar: "Enviar pelo WhatsApp",
      textoDireto: "Prefiro chamar direto, sem preencher",
    },
  },

  rodape: {
    textoPrivacidade: "Privacidade",
    textoTermos: "Termos de uso",
    rotuloContato: "Contato",
    rotuloCnpj: "CNPJ",
    frase: "Software sob medida, seguro e feito para durar.",
    links: [
      { texto: "Instagram", href: "https://www.instagram.com/tpstudiolabs/" },
      { texto: "CEO: @thiagopfb", href: "https://www.instagram.com/thiagopfb/" },
    ],
  },
};

// ---------- Ajudantes (não precisa mexer) ----------

// Links do menu, na ordem da página. Só entram seções com rótulo de menu.
export function linksDoMenu(s: ConteudoSite) {
  const secoes: { id: string; menu?: string; vazia?: boolean }[] = [
    { ...s.servicos, vazia: s.servicos.itens.length === 0 },
    s.engenharia,
    s.projetos,
    { ...s.trilha, vazia: s.trilha.itens.length === 0 },
    s.musica,
    s.historia,
    { ...s.faq, vazia: s.faq.itens.length === 0 },
  ];
  return secoes
    .filter((x) => !x.vazia && x.menu)
    .map((x) => ({ href: url(`#${x.id}`), texto: x.menu as string }));
}
