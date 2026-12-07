// Sitemap gerado no build a partir do endereço em site.ts (prestador.urlSite).
// Só entram páginas indexáveis. Se criar uma página nova, acrescente o caminho aqui.
import type { APIRoute } from "astro";
import { SITE } from "../conteudo/site";

const paginas = ["/", "/privacidade/", "/termos/"];

export const GET: APIRoute = () => {
  const base = SITE.prestador.urlSite.replace(/\/$/, "");
  const urls = paginas.map((p) => `  <url><loc>${base}${p}</loc></url>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};
