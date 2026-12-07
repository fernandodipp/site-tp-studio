// robots.txt gerado no build. Permite rastrear: quem bloqueia a indexação durante o
// desenvolvimento é a meta robots noindex (o buscador precisa ler a página para vê-la).
import type { APIRoute } from "astro";
import { SITE } from "../conteudo/site";

export const GET: APIRoute = () => {
  const base = SITE.prestador.urlSite.replace(/\/$/, "");
  return new Response(`User-agent: *\nAllow: /\n\nSitemap: ${base}/sitemap.xml\n`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
