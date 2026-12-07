// Logo 3D do cliente (Three.js), no topo da hero centralizada. Carregado sob demanda pelo movimento.ts,
// só se houver WebGL. O desenho vem dos paths SVG de SITE.marca.logo (site.ts): cada peça vira uma
// extrusão com bisel. Assim o 3D é SEMPRE a marca do cliente, nunca um objeto abstrato.
// Luz principal em cima à esquerda (igual às sombras do CSS); sombra de contato suave embaixo; fundo transparente.
// Entrada: as peças chegam separadas e se encaixam com mola e um "clique". Depois flutuam juntas.
// Reage ao mouse (inclina até ~20°, a luz especular acompanha), à rolagem (desencaixe sutil e giro)
// e ao clique/toque (separam e voltam). Para de desenhar quando sai da tela.
// Movimento reduzido (portão ligado): sem entrada, sem flutuação e sem giro; só a luz segue o cursor.
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export interface ConfigLogo3D {
  viewBox: string; // "minX minY largura altura", igual ao do SVG do logo
  pecas: { d: string; cor: string; acabamento?: "fosco" | "brilhante" }[];
  profundidade?: number; // em unidades do viewBox; padrão: 22% da largura
}

// Cor de token ("--color-primary") vira o valor calculado; cor CSS passa direto.
function resolverCor(c: string) {
  if (!c.startsWith("--")) return c;
  return getComputedStyle(document.documentElement).getPropertyValue(c).trim() || "#888888";
}

function geometriaDaPeca(d: string, vb: number[], profundidade: number) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}"><path d="${d}"/></svg>`;
  const dados = new SVGLoader().parse(svg);
  const formas = dados.paths.flatMap((p) => SVGLoader.createShapes(p));
  const bisel = Math.max(vb[2], vb[3]) * 0.03;
  const geo = new THREE.ExtrudeGeometry(formas, {
    depth: profundidade,
    bevelEnabled: true,
    bevelThickness: bisel * 1.4,
    bevelSize: bisel,
    bevelSegments: 8,
    curveSegments: 28,
  });
  geo.computeBoundingBox();
  const centro = new THREE.Vector3();
  geo.boundingBox!.getCenter(centro);
  geo.translate(-centro.x, -centro.y, -centro.z);
  geo.computeVertexNormals();
  return { geo, centro };
}

function texturaSombra() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const tinta = getComputedStyle(document.documentElement).getPropertyValue("--tinta-contato").trim() || "35 31 32";
  const [r, gg, b] = tinta.split(/\s+/).map(Number);
  const rad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  rad.addColorStop(0, `rgba(${r},${gg},${b},0.55)`);
  rad.addColorStop(0.45, `rgba(${r},${gg},${b},0.22)`);
  rad.addColorStop(1, `rgba(${r},${gg},${b},0)`);
  g.fillStyle = rad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function criarCena(host: HTMLElement, gatilho: HTMLElement, config: ConfigLogo3D, reduzir = false): () => void {
  const toque = matchMedia("(pointer: coarse)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !toque, alpha: true, powerPreference: "high-performance" });
  let dpr = Math.min(window.devicePixelRatio || 1, toque ? 1.5 : 2);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const cena = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const ambiente = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environment = ambiente;
  cena.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  camera.position.set(0, 0.6, 11);
  camera.lookAt(0, -0.15, 0);

  // Hierarquia: rolagem > ponteiro > flutuação > logo
  const rolagem = new THREE.Group();
  const ponteiro = new THREE.Group();
  const flutua = new THREE.Group();
  const logo = new THREE.Group();
  rolagem.add(ponteiro);
  ponteiro.add(flutua);
  flutua.add(logo);
  cena.add(rolagem);

  // Escala: o lado maior do logo ocupa ~4,3 unidades (cabe no palco com folga para o giro)
  const vb = config.viewBox.split(/[\s,]+/).map(Number);
  const [minX, minY, largura, altura] = vb;
  logo.scale.setScalar(4.3 / Math.max(largura, altura));
  logo.rotation.x = Math.PI; // o SVG tem y para baixo; a rotação (não espelho) mantém as faces corretas
  const profundidade = config.profundidade ?? largura * 0.22;
  const meioX = minX + largura / 2;
  const meioY = minY + altura / 2;

  // Peças: posição de encaixe = centro de cada peça em relação ao meio do logo
  type Peca = { malha: THREE.Mesh; casa: THREE.Vector3; fora: THREE.Vector3; giro: number };
  const pecas: Peca[] = config.pecas.map((p, i) => {
    const { geo, centro } = geometriaDaPeca(p.d, vb, profundidade);
    const fosco = (p.acabamento ?? (i === 0 ? "fosco" : "brilhante")) === "fosco";
    const material = new THREE.MeshPhysicalMaterial(
      fosco
        ? { color: resolverCor(p.cor), roughness: 0.36, metalness: 0, clearcoat: 0.55, clearcoatRoughness: 0.28, specularIntensity: 0.6 }
        : { color: resolverCor(p.cor), roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06, sheen: 0.45, sheenColor: new THREE.Color(resolverCor("--color-luz")), sheenRoughness: 0.4 }
    );
    const malha = new THREE.Mesh(geo, material);
    const casa = new THREE.Vector3(centro.x - meioX, centro.y - meioY, 0);
    malha.position.copy(casa);
    logo.add(malha);
    // Direção de "fuga" de cada peça: para longe do centro do logo (a 1ª peça, se estiver no meio, vai à esquerda)
    const dir = casa.clone().setZ(0);
    if (dir.length() < largura * 0.05) dir.set(-1, 0, 0);
    dir.normalize();
    return { malha, casa, fora: dir.multiplyScalar(largura * 0.4), giro: (i % 2 ? 1 : -1) * (0.3 + i * 0.1) };
  });

  // Sombra de contato: mancha suave no "chão", acompanha a altura da flutuação
  const sombraTex = texturaSombra();
  const sombra = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 1.5),
    new THREE.MeshBasicMaterial({ map: sombraTex, transparent: true, depthWrite: false, opacity: 0.8 })
  );
  sombra.position.set(0.25, -2.75, -0.4);
  sombra.rotation.x = -Math.PI / 2.6;
  cena.add(sombra);

  // Luz: chave quente de cima à esquerda, preenchimento, recorte na cor da luz por trás
  const chave = new THREE.DirectionalLight("#FFF1E0", 3.2);
  chave.position.set(-4, 5, 6);
  const preenche = new THREE.HemisphereLight("#FFF4E8", resolverCor("--color-primary"), 0.7);
  const recorte = new THREE.DirectionalLight(resolverCor("--color-luz"), 2.2);
  recorte.position.set(4, -1, -4);
  cena.add(chave, preenche, recorte);

  // ---------- Tamanho ----------
  const ajustar = () => {
    const w = host.clientWidth || 1;
    const h = host.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(ajustar);
  ro.observe(host);
  ajustar();

  // ---------- Estado do encaixe (somado no laço) ----------
  // entrada: separação inicial que a mola fecha (0 = encaixado); clique: separa e volta
  const entrada = { s: reduzir ? 0 : 1 };
  const clique = { s: 0 };
  const tremida = { r: 0 };
  const rol = { p: 0 };

  const tlEntrada = gsap.timeline({ delay: 0.35 });
  if (!reduzir) {
    tlEntrada
      .fromTo(rolagem.scale, { x: 0.7, y: 0.7, z: 0.7 }, { x: 1, y: 1, z: 1, duration: 1.4, ease: "expo.out" }, 0)
      .to(entrada, { s: 0.18, duration: 0.85, ease: "expo.out" }, 0.05)
      // o "clique": as peças entram no lugar com pequena sobra
      .to(entrada, { s: 0, duration: 0.9, ease: "elastic.out(1.1, 0.42)" }, 0.88)
      .fromTo(tremida, { r: 0.045 }, { r: 0, duration: 0.7, ease: "elastic.out(1.4, 0.18)" }, 0.9);
  }

  // ---------- Entrada do visitante ----------
  const alvo = { x: 0, y: 0 };
  const atual = { x: 0, y: 0 };
  const aoMover = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    // Normalizado pelo centro do logo, com alcance amplo: inclina mesmo com o cursor longe
    alvo.x = gsap.utils.clamp(-1, 1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.45));
    alvo.y = gsap.utils.clamp(-1, 1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.45));
  };
  window.addEventListener("pointermove", aoMover, { passive: true });

  const aoTocar = () => {
    if (reduzir) {
      gsap.fromTo(chave, { intensity: 4.2 }, { intensity: 3.2, duration: 0.6, ease: "power2.out" });
      return;
    }
    gsap.timeline({ overwrite: true })
      .to(clique, { s: 0.3, duration: 0.32, ease: "power3.out" })
      .to(clique, { s: 0, duration: 1.1, ease: "elastic.out(1.1, 0.4)" })
      .fromTo(tremida, { r: 0.04 }, { r: 0, duration: 0.6, ease: "elastic.out(1.4, 0.2)" }, "-=0.95");
  };
  host.addEventListener("pointerdown", aoTocar);

  // Rolagem: desencaixe sutil e giro do conjunto enquanto a hero sai da tela
  const st = reduzir
    ? null
    : ScrollTrigger.create({ trigger: gatilho, start: "top top", end: "bottom top", onUpdate: (s) => (rol.p = s.progress) });
  let rolSuave = 0;

  // ---------- Pausa fora da tela ----------
  let visivel = true;
  const io = new IntersectionObserver(([e]) => (visivel = e.isIntersecting), { rootMargin: "80px" });
  io.observe(host);

  // ---------- Laço (no relógio do GSAP: um laço só na página) ----------
  let t = 0;
  let primeiro = true;
  let somaMs = 0;
  let quadros = 0;
  const desenhar = (_tempo: number, deltaMs: number) => {
    if (!visivel) return;
    const dt = Math.min(deltaMs / 1000, 1 / 20);
    t += dt;
    const k = 1 - Math.exp(-4.5 * dt); // inércia pesada e elegante
    atual.x += (alvo.x - atual.x) * k;
    atual.y += (alvo.y - atual.y) * k;
    rolSuave += (rol.p - rolSuave) * (1 - Math.exp(-6 * dt));

    if (!reduzir) {
      // Inclinação até ~20° seguindo o mouse
      ponteiro.rotation.y = atual.x * 0.35;
      ponteiro.rotation.x = atual.y * 0.3;
      // Flutuação lenta
      flutua.position.y = Math.sin(t * 0.9) * 0.09;
      flutua.rotation.z = Math.sin(t * 0.6) * 0.025 + tremida.r;
      // Rolagem: o conjunto gira
      rolagem.rotation.y = rolSuave * 0.9;
      rolagem.rotation.x = rolSuave * 0.25;
    }
    // A luz especular acompanha o cursor (a fonte continua acima e à esquerda)
    chave.position.set(-4 + atual.x * 3, 5 - atual.y * 2, 6);
    sombra.scale.setScalar(1 - flutua.position.y * 0.6);
    (sombra.material as THREE.MeshBasicMaterial).opacity = 0.8 - flutua.position.y * 1.2 - rolSuave * 0.4;

    // Peças: separação = entrada + clique + rolagem (cada uma foge na sua direção)
    const sep = entrada.s + clique.s + rolSuave * 0.25;
    pecas.forEach((p, i) => {
      p.malha.position.set(p.casa.x + p.fora.x * sep, p.casa.y + p.fora.y * sep, p.casa.z + (i ? rolSuave * 4 : 0));
      p.malha.rotation.z = p.giro * sep;
      p.malha.rotation.y = p.giro * sep * 0.6;
    });

    renderer.render(cena, camera);

    if (primeiro) {
      primeiro = false;
      host.classList.add("pronto");
    }
    // DPR adaptativo: se o quadro médio passar de 22 ms, reduz a resolução
    somaMs += deltaMs;
    if (++quadros === 60) {
      if (somaMs / 60 > 22 && dpr > 1) {
        dpr = Math.max(1, dpr - 0.25);
        renderer.setPixelRatio(dpr);
        ajustar();
      }
      somaMs = 0;
      quadros = 0;
    }
  };
  gsap.ticker.add(desenhar);

  return () => {
    gsap.ticker.remove(desenhar);
    tlEntrada.kill();
    window.removeEventListener("pointermove", aoMover);
    host.removeEventListener("pointerdown", aoTocar);
    st?.kill();
    io.disconnect();
    ro.disconnect();
    cena.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.isMesh) {
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }
    });
    sombraTex.dispose();
    ambiente.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  };
}
