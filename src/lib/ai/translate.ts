import "server-only";
import type { Locale } from "@/lib/i18n";
import { geminiGenerateJson } from "./gemini";
export { checkGemini, type GeminiStatus } from "./gemini";

const LOCALE_NAMES: Record<Locale, string> = {
  "pt-BR": "Portuguese (Brazil)",
  es: "Spanish (Spain)",
  "en-US": "English (United States)",
  "en-GB": "English (United Kingdom)",
};

// Convenções de escrita por locale: idioma, grafia, data e público. Só FORMA, nunca conteúdo.
// Até 30/12/2026 este bloco mandava trocar moeda, órgãos e exemplos pelos do país, e a IA passou a
// inventar fatos, leis, preços e links (amostra de 10 posts). Não voltar a pedir "exemplos locais".
const MARKET_CONTEXT: Record<Locale, string> = {
  "pt-BR": "Audience: Brazil. Brazilian Portuguese spelling and idioms. Dates DD/MM/AAAA.",
  es: "Audience: Spain. Castilian Spanish spelling and idioms. Dates DD/MM/AAAA. Decimal comma.",
  "en-US": "Audience: United States. American English spelling (color, organize, license). Dates written as Month D, YYYY.",
  "en-GB": "Audience: United Kingdom. British English spelling (colour, organise, licence). Dates written as D Month YYYY.",
};

export interface TranslatableFields {
  title: string;
  excerpt?: string | null;
  content_html: string;
  meta_title?: string | null;
  meta_description?: string | null;
  og_title?: string | null;
  og_description?: string | null;
}

export interface TranslationResult extends TranslatableFields {
  excerpt: string | null;
  meta_title: string | null;
  meta_description: string | null;
  og_title: string | null;
  og_description: string | null;
}

/** Variante irmã (mesma língua, outro mercado) que a tradução NÃO pode duplicar. */
export interface SiblingVariant {
  locale: Locale;
  title: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
}

export interface TranslateOptions {
  /**
   * Quando definido, força o resultado a divergir dessa variante irmã em
   * título/meta (ex.: ao gerar en-GB, passar o en-US existente). Evita que o
   * Google trate as duas como duplicata.
   */
  avoidSibling?: SiblingVariant | null;
}

const SYSTEM_PROMPT = `You are a professional translator for a Brazilian tech company (Agathas Web) that publishes its blog in 4 markets: Brazil, Spain, USA, and UK.

Translate the post faithfully into natural, idiomatic language for the target market. The reader must get exactly the same information as the reader of the source: nothing added, nothing removed, nothing changed.

FIDELITY (most important, overrides every other rule):
- Every fact, number, price, date, name, cause, example and claim in the output must come from the source. If it is not in the source, do not write it, even if you believe it is true.
- Do not add technical detail, explanations, statistics, consequences, adjectives of scale or marketing claims. Do not make a claim stronger or more certain than the source: keep "may", "about", "according to" and similar hedges.
- Do not be more specific than the source either: "updates" does not become "security updates", "the industry" does not become a named company.
- Products and services: describe only the features, prices, deadlines and guarantees the source states.
- Quotations: translate the words inside quotation marks literally. Never paraphrase or embellish what a person or company said, and keep job titles accurate.
- Laws, regulators, institutions and companies: keep the ones named in the source. Never replace a Brazilian law or body with a foreign one (LGPD stays LGPD, not GDPR). On first mention you may add a brief gloss, such as "LGPD, Brazil's data protection law". When the source speaks about Brazil without saying so, make that explicit ("in Brazil").
- Money: keep the original currency and amount (R$ 5,000 stays in Brazilian reais). Never convert, and never swap the currency symbol.
- Times: keep the time and the time zone stated in the source.
- Translate every paragraph, list item and table cell, one by one and in the same order. The length should be close to the source; a clearly longer text means you added something.

HTML:
- Keep all tags and the structure exactly as they are, including <p>, headings, lists, tables, <strong>, <em>, <a>, <code>, <pre>, <blockquote> and <img>.
- Copy every href, src, class and id character by character. Never translate, localise, shorten or replace a URL, not even its slug: "/blog/o-que-e-trafego-pago" stays exactly like that. Only the visible link text and the image alt text are translated.
- Do not translate code, commands, file names or configuration keys.

STYLE:
- Use the spelling, idioms, date format and number format of the target locale. Avoid word-for-word phrasing that sounds foreign.
- Keep the tone of the source: plain, direct, and in the first person when the source is in the first person.
- Keep brand names exactly as written: "Agathas Web", "Voyia", "SGA", "Moodle".
- Keep technical terms that are not translated: "API", "SDK", "CTO", "ERP", "SaaS".
- "title", "meta_title", "meta_description", "og_title" and "og_description" do not need to be literal: phrase them the way people in the target market search, using only facts from the source. Keep meta_title under 60 characters and meta_description under 160.

You will receive a JSON object with translatable fields. Return a JSON object with the exact same keys. Output ONLY the JSON object, no markdown fences, no commentary, no <think> tags.`;

function buildUserPrompt(
  sourceLocale: Locale,
  targetLocale: Locale,
  fields: TranslatableFields,
  sibling?: SiblingVariant | null,
): string {
  const payload = {
    title: fields.title,
    excerpt: fields.excerpt ?? null,
    content_html: fields.content_html,
    meta_title: fields.meta_title ?? null,
    meta_description: fields.meta_description ?? null,
    og_title: fields.og_title ?? null,
    og_description: fields.og_description ?? null,
  };

  const siblingBlock =
    sibling && sibling.title
      ? `

DIFFERENTIATE FROM SIBLING VARIANT — CRITICAL:
A same-language variant of this post already exists for the ${LOCALE_NAMES[sibling.locale]} market:
  title: ${JSON.stringify(sibling.title)}
  meta_title: ${JSON.stringify(sibling.metaTitle ?? null)}
  meta_description: ${JSON.stringify(sibling.metaDescription ?? null)}
Your "title", "meta_title", "meta_description", "og_title" and "og_description" MUST be clearly different from the sibling above — different wording and angle, NOT a spelling-only variation. Search engines must see the two market variants as distinct pages. Use only facts from the source to differentiate them. In the body, choose ${LOCALE_NAMES[targetLocale]} vocabulary and phrasing, but never add, drop or change information to make it look different.`
      : "";

  return `Translate the following blog post fields from ${LOCALE_NAMES[sourceLocale]} into ${LOCALE_NAMES[targetLocale]}.

Target locale conventions:
${MARKET_CONTEXT[targetLocale]}

Source JSON:
${JSON.stringify(payload, null, 2)}${siblingBlock}

Return ONLY the translated JSON with the same shape. Do not wrap in markdown fences. Do not add commentary.`;
}

export async function translatePost(
  sourceLocale: Locale,
  targetLocale: Locale,
  fields: TranslatableFields,
  opts?: TranslateOptions,
): Promise<TranslationResult> {
  if (sourceLocale === targetLocale) {
    return {
      title: fields.title,
      excerpt: fields.excerpt ?? null,
      content_html: fields.content_html,
      meta_title: fields.meta_title ?? null,
      meta_description: fields.meta_description ?? null,
      og_title: fields.og_title ?? null,
      og_description: fields.og_description ?? null,
    };
  }

  const parsed = await geminiGenerateJson({
    system: SYSTEM_PROMPT,
    user: buildUserPrompt(sourceLocale, targetLocale, fields, opts?.avoidSibling),
    temperature: 0.4,
    maxOutputTokens: 32768,
    label: "tradução",
  });
  if (!parsed || typeof parsed !== "object") {
    throw new Error("Resposta de tradução não é um objeto JSON válido.");
  }

  const obj = parsed as Record<string, unknown>;
  const get = (key: string): string | null => {
    const value = obj[key];
    if (value === null || value === undefined) return null;
    if (typeof value !== "string") return null;
    return value;
  };
  const required = (key: string): string => {
    const value = get(key);
    if (!value) throw new Error(`Campo "${key}" ausente ou vazio na tradução.`);
    return value;
  };

  return {
    title: required("title"),
    content_html: required("content_html"),
    excerpt: get("excerpt"),
    meta_title: get("meta_title"),
    meta_description: get("meta_description"),
    og_title: get("og_title"),
    og_description: get("og_description"),
  };
}

function normalizeTitle(s: string | null | undefined): string {
  return (s ?? "").trim().toLowerCase().replace(/\s+/g, " ");
}

/**
 * Como `translatePost`, mas garante que o título não colida com a variante irmã
 * informada em `opts.avoidSibling`. Se a IA ainda devolver um título idêntico
 * (normalizado), refaz UMA vez. Use ao gerar a 2ª variante inglesa (en-GB após
 * en-US) para blindar contra duplicata no Google.
 */
export async function translatePostDistinct(
  sourceLocale: Locale,
  targetLocale: Locale,
  fields: TranslatableFields,
  opts?: TranslateOptions,
): Promise<TranslationResult> {
  const first = await translatePost(sourceLocale, targetLocale, fields, opts);
  const sibling = opts?.avoidSibling;
  if (!sibling || !sibling.title) return first;
  if (normalizeTitle(first.title) !== normalizeTitle(sibling.title)) return first;
  // Colisão: tenta de novo (a temperatura + o bloco de divergência costumam
  // resolver na 2ª). Se colidir de novo, devolve o segundo mesmo assim.
  return translatePost(sourceLocale, targetLocale, fields, opts);
}
