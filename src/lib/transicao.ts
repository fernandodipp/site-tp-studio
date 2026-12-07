// Transição entre páginas (ClientRouter do Astro): a página atual afunda e desfoca,
// a nova sobe com desaceleração expo. Keyframes em global.css (pagina-sai / pagina-entra).
// Uso: <main transition:animate={transicaoPagina}>. Com movimento reduzido, o global.css desliga a animação.
const sai = { name: "pagina-sai", duration: "0.5s", easing: "cubic-bezier(0.7, 0, 0.84, 0)", fillMode: "both" };
const entra = { name: "pagina-entra", duration: "0.9s", easing: "cubic-bezier(0.16, 1, 0.3, 1)", fillMode: "both" };
export const transicaoPagina = {
  forwards: { old: sai, new: entra },
  backwards: { old: sai, new: entra },
};
