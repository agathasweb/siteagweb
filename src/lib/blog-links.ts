import { getOriginForLocale, type Locale } from "@/lib/i18n";

const LINK_DE_POST = /<a\b([^>]*?)\bhref="\/blog\/([a-z0-9-]+)\/?([#?][^"]*)?"([^>]*)>/gi;

/**
 * Links internos para posts que não existem em `locale` dariam 404: passam a
 * apontar para a versão em português. Assim que o post ganha a tradução, o link
 * volta sozinho para o idioma da página, porque o conteúdo salvo não muda.
 */
export function apontarPostsSemTraducao(
  html: string,
  locale: Locale,
  idiomasDoPost: (slug: string) => readonly Locale[],
): string {
  if (locale === "pt-BR") return html;
  return html.replace(LINK_DE_POST, (tag, antes, slug, sufixo = "", depois) => {
    const idiomas = idiomasDoPost(slug);
    if (idiomas.includes(locale) || !idiomas.includes("pt-BR")) return tag;
    const url = `${getOriginForLocale("pt-BR")}/blog/${slug}${sufixo}`;
    return `<a${antes}href="${url}" hreflang="pt-BR"${depois}>`;
  });
}
