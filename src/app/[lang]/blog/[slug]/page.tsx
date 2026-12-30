import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "../../dictionaries";
import {
  isLocale,
  getOriginForLocale,
  buildHreflangAlternates,
  htmlLangAttr,
  openGraphLocale,
  locales,
  type Locale,
} from "@/lib/i18n";
import {
  getPostBySlug,
  getRelatedPosts,
  listPublishedLocalesForSlug,
  type PostDetail,
} from "@/lib/db/posts";
import { listPostTags, listPostFaqs } from "@/lib/db/taxonomy";
import { founderSchema, isoDate, organizationId } from "@/lib/structured-data";
import { buildToc } from "@/lib/toc";
import { apontarPostsSemTraducao } from "@/lib/blog-links";
import { assuntoDaCategoria, PRODUTO_BLOG, type AssuntoBlog } from "@/lib/blog-assunto";

// Renderizado sob demanda, lendo o banco a cada request. O build roda em
// ambiente de dev — SSG congelaria o conteúdo do banco de dev em produção.
export const dynamic = "force-dynamic";

function isoDurationFromSeconds(sec: number | null | undefined): string | undefined {
  if (!sec || sec <= 0) return undefined;
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const parts = ["PT"];
  if (h) parts.push(`${h}H`);
  if (m) parts.push(`${m}M`);
  if (s || (!h && !m)) parts.push(`${s}S`);
  return parts.join("");
}

function buildRobots(post: PostDetail): Metadata["robots"] {
  const noindex = post.noindex === 1;
  const nofollow = post.nofollow === 1;
  return {
    index: !noindex,
    follow: !nofollow,
    googleBot: {
      index: !noindex,
      follow: !nofollow,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  };
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/blog/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const post = getPostBySlug(slug, lang);
  if (!post) return {};
  const origin = getOriginForLocale(lang);
  const canonical = post.canonical_url ?? `${origin}/blog/${post.slug}`;
  const ogImageUrl = post.cover_image
    ? post.cover_image.startsWith("http")
      ? post.cover_image
      : `${origin}${post.cover_image}`
    : undefined;

  return {
    title: post.meta_title ?? post.title,
    description: post.meta_description ?? post.excerpt ?? undefined,
    robots: buildRobots(post),
    alternates: {
      canonical,
      languages: buildHreflangAlternates(`/blog/${post.slug}`, listPublishedLocalesForSlug(post.slug)),
    },
    openGraph: {
      type: "article",
      locale: openGraphLocale[lang],
      url: canonical,
      title: post.og_title ?? post.meta_title ?? post.title,
      description: post.og_description ?? post.meta_description ?? post.excerpt ?? undefined,
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              width: post.cover_image_width ?? 1200,
              height: post.cover_image_height ?? 630,
              alt: post.cover_image_alt ?? post.title,
            },
          ]
        : undefined,
      publishedTime: post.published_at ?? undefined,
      modifiedTime: post.updated_at,
      authors: post.author_name ? [post.author_name] : undefined,
      section: post.category_name ?? undefined,
    },
    twitter: {
      card: post.twitter_card_type,
      site: "@agathasweb",
      creator: "@agathasweb",
      title: post.og_title ?? post.meta_title ?? post.title,
      description: post.og_description ?? post.meta_description ?? post.excerpt ?? undefined,
      images: ogImageUrl ? [ogImageUrl] : undefined,
    },
  };
}

function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(htmlLangAttr[locale], {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(iso));
}

function buildArticleSchema(post: PostDetail, lang: Locale, origin: string) {
  const url = post.canonical_url ?? `${origin}/blog/${post.slug}`;
  const imageUrl = post.cover_image
    ? post.cover_image.startsWith("http")
      ? post.cover_image
      : `${origin}${post.cover_image}`
    : undefined;

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": post.article_type,
    headline: post.title,
    description: post.meta_description ?? post.excerpt ?? undefined,
    inLanguage: htmlLangAttr[lang],
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: isoDate(post.published_at ?? post.created_at),
    dateModified: isoDate(post.updated_at),
    publisher: {
      "@type": "Organization",
      "@id": organizationId(lang),
      name: "Agathas Web",
      url: origin,
      logo: {
        "@type": "ImageObject",
        url: `${origin}/assets/logo_white.png`,
        width: 250,
        height: 60,
      },
    },
    wordCount: post.word_count ?? undefined,
    timeRequired: post.reading_time_min ? `PT${post.reading_time_min}M` : undefined,
    keywords: [post.focus_keyword, post.secondary_keywords].filter(Boolean).join(", ") || undefined,
    articleSection: post.category_name ?? undefined,
  };

  if (post.author_name) {
    let sameAs: string[] | undefined;
    if (post.author_social_links) {
      try {
        const parsed = JSON.parse(post.author_social_links) as Record<string, string>;
        const values = Object.values(parsed).filter((v) => typeof v === "string" && v);
        if (values.length > 0) sameAs = values;
      } catch {
        /* ignore */
      }
    }
    // O fundador é o autor dos posts: usa o nó estável dele (mesmo @id da
    // página Quem somos). E-mail fica fora do JSON-LD (só atrai spam).
    const avatar = post.author_avatar
      ? post.author_avatar.startsWith("http") ? post.author_avatar : `${origin}${post.author_avatar}`
      : undefined;
    schema.author =
      post.author_name === "Cleverson Gouvêa"
        ? founderSchema(lang, { description: post.author_bio ?? undefined, image: avatar })
        : {
            "@type": "Person",
            name: post.author_name,
            description: post.author_bio ?? undefined,
            image: avatar,
            sameAs,
          };
  } else {
    schema.author = { "@type": "Organization", name: "Agathas Web", url: origin };
  }

  if (imageUrl) {
    schema.image = {
      "@type": "ImageObject",
      url: imageUrl,
      width: post.cover_image_width ?? undefined,
      height: post.cover_image_height ?? undefined,
    };
  }

  return schema;
}

function buildBreadcrumbSchema(post: PostDetail, lang: Locale, origin: string, dictBlog: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: htmlLangAttr[lang] === "pt-BR" ? "Início" : "Home", item: `${origin}/` },
      { "@type": "ListItem", position: 2, name: dictBlog, item: `${origin}/blog` },
      { "@type": "ListItem", position: 3, name: post.title, item: `${origin}/blog/${post.slug}` },
    ],
  };
}

function buildFaqSchema(faqs: { question: string; answer: string }[]) {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

function buildVideoSchema(post: PostDetail) {
  if (!post.video_url) return null;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: post.title,
    description: post.meta_description ?? post.excerpt ?? post.title,
    thumbnailUrl: post.video_thumbnail ?? post.cover_image ?? undefined,
    uploadDate: post.published_at ?? post.created_at,
    duration: isoDurationFromSeconds(post.video_duration_sec),
    embedUrl: post.video_url,
  };
}

export default async function BlogPostPage({
  params,
}: PageProps<"/[lang]/blog/[slug]">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  if (!locales.includes(lang as Locale)) notFound();

  const post = getPostBySlug(slug, lang);
  if (!post) notFound();

  const dict = await getDictionary(lang);
  const t = dict.pages.blog;
  const origin = getOriginForLocale(lang);
  const tags = listPostTags(post.id);
  const faqs = listPostFaqs(post.id, lang);
  const related = getRelatedPosts(post.id, post.category_id ?? null, lang, 3);
  const { htmlWithIds, toc } = buildToc(
    apontarPostsSemTraducao(post.content_html, lang, listPublishedLocalesForSlug),
  );
  const assunto = assuntoDaCategoria(post.category_slug);

  const schemas = [
    buildArticleSchema(post, lang, origin),
    buildBreadcrumbSchema(post, lang, origin, t.hero.titleHighlight),
    buildFaqSchema(faqs),
    buildVideoSchema(post),
  ].filter(Boolean);

  return (
    <main id="main-content" role="main">
      <article className="bg-voyia-dark">
        <header className="relative bg-black py-20 sm:py-28">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/20 via-black to-black" />
          <div className="relative mx-auto max-w-4xl px-6 lg:px-8 text-center">
            <nav aria-label="Breadcrumb" className="mb-6 text-xs text-gray-400">
              <ol className="inline-flex items-center gap-2">
                <li>
                  <Link href="/" className="hover:text-white">{lang === "pt-BR" ? "Início" : "Home"}</Link>
                </li>
                <li aria-hidden="true">›</li>
                <li>
                  <Link href="/blog" className="hover:text-white">{t.hero.titleHighlight}</Link>
                </li>
                {post.category_name && post.category_slug && (
                  <>
                    <li aria-hidden="true">›</li>
                    <li>
                      <Link href={`/blog/categoria/${post.category_slug}`} className="text-voyia-blue hover:text-purple-300 transition-colors">
                        {post.category_name}
                      </Link>
                    </li>
                  </>
                )}
              </ol>
            </nav>

            {post.published_at && (
              <time
                dateTime={post.published_at}
                className="text-xs uppercase tracking-wide text-voyia-blue font-semibold"
              >
                {t.publishedOn} {formatDate(post.published_at, lang)}
                {post.reading_time_min ? ` · ${post.reading_time_min} min` : ""}
              </time>
            )}

            <h1 className="mt-4 text-3xl sm:text-5xl font-bold tracking-tight text-white">
              {post.title}
            </h1>

            {post.excerpt && (
              <p className="mt-6 text-lg leading-8 text-gray-300 max-w-2xl mx-auto">
                {post.excerpt}
              </p>
            )}

            {post.author_name && (
              <p className="mt-6 text-sm text-gray-400">
                {t.byAuthor}{" "}
                <span className="text-white font-medium">{post.author_name}</span>
              </p>
            )}
          </div>
        </header>

        {post.cover_image && (
          <div className="relative mx-auto max-w-5xl px-6 lg:px-8 -mt-12">
            <div className="relative aspect-video rounded-2xl overflow-hidden border border-gray-700 bg-black">
              <Image
                src={post.cover_image}
                alt={post.cover_image_alt ?? post.title}
                fill
                unoptimized
                sizes="(min-width: 1024px) 1024px, 100vw"
                priority
                className="object-cover"
              />
            </div>
          </div>
        )}

        <div className="mx-auto max-w-3xl px-6 py-16 lg:px-8">
          {toc.length > 0 && (
            <aside className="mb-12 bg-voyia-gray/40 border border-gray-700 rounded-xl p-6">
              <h2 className="text-sm uppercase tracking-wide text-voyia-blue font-semibold mb-3">
                {lang === "pt-BR" ? "Sumário" : lang === "es" ? "Sumario" : "Table of contents"}
              </h2>
              <ol className="space-y-1.5 text-sm">
                {toc.map((item, idx) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      className="text-gray-300 hover:text-voyia-blue transition-colors"
                    >
                      <span className="text-gray-500 mr-2">{idx + 1}.</span>
                      {item.text}
                    </a>
                    {item.children && item.children.length > 0 && (
                      <ol className="ml-6 mt-1 space-y-1">
                        {item.children.map((child) => (
                          <li key={child.id}>
                            <a
                              href={`#${child.id}`}
                              className="text-gray-400 hover:text-voyia-blue text-xs transition-colors"
                            >
                              {child.text}
                            </a>
                          </li>
                        ))}
                      </ol>
                    )}
                  </li>
                ))}
              </ol>
            </aside>
          )}

          <PostContent html={htmlWithIds} />

          {faqs.length > 0 && (
            <section className="mt-16 pt-8 border-t border-gray-700">
              <h2 className="text-2xl font-bold text-white mb-6">
                {lang === "pt-BR" ? "Perguntas frequentes" : lang === "es" ? "Preguntas frecuentes" : "Frequently asked questions"}
              </h2>
              <div className="space-y-4">
                {faqs.map((faq) => (
                  <details
                    key={faq.id}
                    className="bg-voyia-gray rounded-lg border border-gray-700 p-4"
                  >
                    <summary className="font-semibold text-white cursor-pointer">
                      {faq.question}
                    </summary>
                    <p className="mt-3 text-gray-300 leading-relaxed">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Post de conteúdo: o marcador esconde o WhatsApp flutuante (CSS do FloatingWhatsAppButton). */}
          {assunto.tipo === "conteudo" && <span data-blog-conteudo hidden />}
          {lang === "pt-BR" && <BlocoAssunto assunto={assunto} />}

          {tags.length > 0 && (
            <div className="mt-12 flex flex-wrap gap-2">
              {tags.map((tag) => (
                <Link
                  key={tag.id}
                  href={`/blog/tag/${tag.slug}`}
                  className="px-3 py-1 bg-voyia-blue/10 border border-voyia-blue/30 text-voyia-blue text-xs rounded-full hover:bg-voyia-blue/20 transition-colors"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}

          {post.author_name && post.author_bio && (
            <aside className="mt-16 pt-8 border-t border-gray-700 flex gap-4 items-start">
              {post.author_avatar && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.author_avatar}
                  alt={post.author_name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-voyia-blue flex-shrink-0"
                />
              )}
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                  {lang === "pt-BR" ? "Sobre o autor" : lang === "es" ? "Sobre el autor" : "About the author"}
                </p>
                <p className="text-white font-semibold mb-1">{post.author_name}</p>
                <p className="text-sm text-gray-300 leading-relaxed">{post.author_bio}</p>
              </div>
            </aside>
          )}

          <div className="mt-16 pt-8 border-t border-gray-700">
            <Link
              href="/blog"
              className="inline-flex items-center text-voyia-blue hover:text-purple-300 font-semibold transition-colors"
            >
              <svg
                className="w-4 h-4 mr-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              {dict.common.viewAll}
            </Link>
          </div>
        </div>

        {related.length > 0 && (
          <section className="bg-black/40 border-t border-gray-700 py-16">
            <div className="mx-auto max-w-5xl px-6 lg:px-8">
              <h2 className="text-2xl font-bold text-white mb-8">
                {lang === "pt-BR" ? "Posts relacionados" : lang === "es" ? "Posts relacionados" : "Related posts"}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map((rel) => (
                  <Link
                    key={rel.id}
                    href={`/blog/${rel.slug}`}
                    className="bg-voyia-gray rounded-xl border border-gray-700 overflow-hidden hover:-translate-y-1 hover:border-voyia-blue/50 transition-all"
                  >
                    {rel.cover_image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={rel.cover_image}
                        alt={rel.title}
                        className="w-full aspect-video object-cover"
                      />
                    )}
                    <div className="p-4">
                      <h3 className="text-white font-semibold text-base line-clamp-2 mb-2">
                        {rel.title}
                      </h3>
                      {rel.excerpt && (
                        <p className="text-xs text-gray-400 line-clamp-2">
                          {rel.excerpt}
                        </p>
                      )}
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </article>

      {schemas.map((schema, idx) => (
        <script
          key={idx}
          type="application/ld+json"
          // JSON.stringify produz string segura; conteúdo vem do DB controlado pelo admin.
          // eslint-disable-next-line @typescript-eslint/naming-convention
          {...{ dangerouslySetInnerHTML: { __html: JSON.stringify(schema) } }}
        />
      ))}
    </main>
  );
}

function PostContent({ html }: { html: string }) {
  return (
    <div
      className="prose prose-invert prose-lg max-w-none prose-headings:text-white prose-a:text-voyia-blue hover:prose-a:text-purple-300 prose-strong:text-white"
      // eslint-disable-next-line @typescript-eslint/naming-convention
      {...{ dangerouslySetInnerHTML: { __html: html } }}
    />
  );
}

/**
 * Fim do post (16/11/2026, ver @/lib/blog-assunto): post de produto chama para o produto
 * certo; post de conteúdo mostra as soluções da Agathas em vez do WhatsApp, que só trazia
 * contato fora do que a empresa vende (ex.: suporte da Samsung).
 */
function BlocoAssunto({ assunto }: { assunto: AssuntoBlog }) {
  if (assunto.tipo === "produto") {
    const p = PRODUTO_BLOG[assunto.produto];
    return (
      <aside className="mt-12 rounded-2xl border border-voyia-blue/40 bg-voyia-blue/10 p-6">
        <p className="text-lg font-semibold text-white">{p.titulo}</p>
        <p className="mt-2 text-gray-300 leading-relaxed">{p.texto}</p>
        <Link href={p.href} className="mt-4 inline-block rounded-lg bg-voyia-blue px-5 py-2.5 font-semibold text-white hover:opacity-90">
          {p.botao}
        </Link>
      </aside>
    );
  }
  const solucoes = (["voyia", "salomao", "moodle"] as const).map((k) => PRODUTO_BLOG[k]);
  return (
    <aside className="mt-12 rounded-2xl border border-gray-700 bg-white/5 p-6">
      <p className="text-lg font-semibold text-white">Conheça as soluções da Agathas Web</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {solucoes.map((s) => (
          <Link key={s.href} href={s.href} className="rounded-xl border border-gray-700 p-4 hover:border-voyia-blue transition-colors">
            <p className="font-semibold text-white">{s.botao.replace(/^(Conhecer o |Ver soluções )/, "")}</p>
            <p className="mt-1 text-sm text-gray-400 leading-relaxed">{s.titulo}</p>
          </Link>
        ))}
      </div>
    </aside>
  );
}
