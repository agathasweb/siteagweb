/**
 * Pixel próprio por produto (22/12/2026, pedido do Gutto): cada público fica no seu pixel, sem se
 * misturar com o do site. O endereço da página decide o produto, no navegador e no servidor.
 *
 * Com `pixelId` vazio, a página continua no pixel do site. O Salomão tem o mecanismo dele
 * (<SalomaoPixel/> e lib/meta/salomao.ts), anterior a este.
 * Token do CAPI: META_CAPI_ACCESS_TOKEN_<PRODUTO>. Sem ele, só o evento do navegador vai para o pixel próprio.
 */
export type ProdutoComPixel = "abdom" | "balsamo";

export const PIXEL_PRODUTO: Record<ProdutoComPixel, { slug: string; pixelId: string }> = {
  abdom: { slug: "abdom", pixelId: "1858844875318325" },
  balsamo: { slug: "balsamo-clinic", pixelId: "1705517161100799" },
};

/** Produto com pixel próprio desta página (aceita endereço completo ou só o caminho). */
export function produtoComPixel(url: string | null | undefined): ProdutoComPixel | null {
  const slug = (url ?? "").split(/[?#]/)[0].match(/\/produtos\/([a-z0-9-]+)\/?$/)?.[1];
  if (!slug) return null;
  const achado = Object.entries(PIXEL_PRODUTO).find(([, p]) => p.slug === slug && /^\d{10,20}$/.test(p.pixelId));
  return (achado?.[0] as ProdutoComPixel | undefined) ?? null;
}

/** Trecho em JS puro para o snippet do <MetaPixel/>: caminhos em que os pixels do site não iniciam. */
export function caminhosComPixelProprio(): string {
  const slugs = Object.values(PIXEL_PRODUTO).filter((p) => /^\d{10,20}$/.test(p.pixelId)).map((p) => p.slug);
  return ["salomao", ...slugs].join("|");
}
