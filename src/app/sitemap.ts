import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { getLocaleFromHost, getOriginForLocale } from "@/lib/i18n";
import {
  listPublishedPosts,
  listAllCategorySlugs,
} from "@/lib/db/posts";

const STATIC_PATHS: Array<{ path: string; priority: number; freq: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
  { path: "", priority: 1.0, freq: "weekly" },
  { path: "/quem-somos", priority: 0.8, freq: "monthly" },
  { path: "/contato", priority: 0.7, freq: "monthly" },
  { path: "/blog", priority: 0.9, freq: "daily" },
  { path: "/servicos", priority: 0.8, freq: "monthly" },
  { path: "/servicos/desenvolvimento", priority: 0.7, freq: "monthly" },
  { path: "/servicos/desenvolvimento-sites", priority: 0.7, freq: "monthly" },
  { path: "/servicos/moodle", priority: 0.7, freq: "monthly" },
  { path: "/servicos/consultoria", priority: 0.7, freq: "monthly" },
  { path: "/servicos/ciberseguranca", priority: 0.7, freq: "monthly" },
  { path: "/produtos", priority: 0.8, freq: "monthly" },
  { path: "/produtos/yeshua", priority: 0.9, freq: "monthly" },
  { path: "/produtos/hospedagem-moodle", priority: 0.7, freq: "monthly" },
  { path: "/produtos/hospedagem-gerenciada", priority: 0.7, freq: "monthly" },
  { path: "/produtos/aplicativo-moodle", priority: 0.8, freq: "monthly" },
  { path: "/produtos/voyia", priority: 0.7, freq: "monthly" },
  // Salomão só existe em pt-BR (venda só no Brasil): fica fora dos sitemaps dos outros idiomas (filtro abaixo)
  { path: "/produtos/salomao", priority: 0.8, freq: "monthly" },
  { path: "/produtos/fittracker-gym", priority: 0.8, freq: "monthly" },
  { path: "/produtos/abdom", priority: 0.8, freq: "monthly" },
  { path: "/produtos/balsamo-clinic", priority: 0.8, freq: "monthly" },
  { path: "/produtos/savemind-world", priority: 0.7, freq: "monthly" },
  { path: "/produtos/sk-render", priority: 0.7, freq: "monthly" },
  { path: "/privacidade", priority: 0.3, freq: "yearly" },
  { path: "/termos", priority: 0.3, freq: "yearly" },
  { path: "/politica-cookies", priority: 0.3, freq: "yearly" },
  // Orientação fiscal para clientes da UE: só es/en (no pt-BR dá 404) — filtro abaixo
  { path: "/eu-clients", priority: 0.4, freq: "yearly" },
];

/** Produtos vendidos só no Brasil: a página existe só em pt-BR. */
const SO_BRASIL = ["/produtos/salomao", "/produtos/fittracker-gym", "/produtos/abdom", "/produtos/balsamo-clinic"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const locale = getLocaleFromHost(host);
  const origin = getOriginForLocale(locale);
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.filter(({ path }) =>
    (locale === "pt-BR" || !SO_BRASIL.includes(path)) && (locale !== "pt-BR" || path !== "/eu-clients")).map(({ path, priority, freq }) => ({
    url: `${origin}${path || "/"}`,
    lastModified: now,
    changeFrequency: freq,
    priority,
  }));

  const posts = listPublishedPosts(locale);
  const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${origin}/blog/${post.slug}`,
    lastModified: post.published_at ? new Date(post.published_at) : new Date(post.updated_at),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const categorySlugs = listAllCategorySlugs();
  const categoryEntries: MetadataRoute.Sitemap = categorySlugs.map((slug) => ({
    url: `${origin}/blog/categoria/${slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.6,
  }));

  // Páginas de tag foram removidas do sitemap: são arquivos finos que o Google
  // raramente indexa ("Rastreada não indexada"). Continuam acessíveis e
  // crawláveis via links internos, só não as submetemos ativamente.
  return [
    ...staticEntries,
    ...postEntries,
    ...categoryEntries,
  ];
}
