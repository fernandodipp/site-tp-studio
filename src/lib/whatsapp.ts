// Monta o link wa.me. Funciona sem JavaScript: é um link comum.
// Número vazio abre o WhatsApp e a pessoa escolhe o contato (útil enquanto o número está PENDENTE).
export const linkWhatsApp = (numero: string, texto: string) =>
  `https://wa.me/${numero.replace(/\D/g, "")}?text=${encodeURIComponent(texto)}`;
