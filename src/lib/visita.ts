/**
 * De onde a pessoa veio antes de abrir o site (Google, Instagram, link direto...).
 *
 * UTM e click id só existem quando o link foi marcado. Quem chega pela busca, por um post ou
 * por um link colado no WhatsApp não traz nada disso, e o lead aparecia sem origem (lead 19064,
 * 15/12/2026). Aqui o navegador guarda o referenciador no primeiro acesso, e o servidor lê o
 * cookie na hora de gravar o lead: nenhum formulário precisa mandar campo novo.
 *
 * Não mexe em utm_source de propósito: o YESHUA trata utm_source=google como Google Ads, e a
 * busca orgânica passaria a contar como anúncio.
 */
export interface Visita {
  /** Rótulo pronto para ler: "Google (busca, sem anúncio)", "Direto ou link sem identificação"... */
  origem: string;
  /** Endereço de onde veio, sem os parâmetros (podem ter dado pessoal). */
  referenciador: string | null;
  /** Primeira página aberta no site. */
  pagina: string | null;
  /** Quando foi esse primeiro acesso (ISO). */
  em: string | null;
}

export const VISITA_COOKIE = "agathas_visita";
export const VISITA_MAX_AGE = 90 * 24 * 60 * 60;
export const ORIGEM_DIRETA = "Direto ou link sem identificação";

/** Nossos domínios e as páginas de pagamento: voltar deles não é origem de visita. */
const IGNORADOS = /(^|\.)(agathas\.com\.br|agathas\.es|agathasweb\.com|asaas\.com|stripe\.com|localhost)$/;

const CONHECIDOS: [RegExp, string][] = [
  [/^(chatgpt\.com|chat\.openai\.com)$/, "ChatGPT"],
  [/(^|\.)perplexity\.ai$/, "Perplexity"],
  [/^gemini\.google\.com$/, "Gemini"],
  [/^copilot\.microsoft\.com$/, "Copilot"],
  [/^claude\.ai$/, "Claude"],
  [/(^|\.)deepseek\.com$/, "DeepSeek"],
  [/^meta\.ai$/, "Meta AI"],
  [/^grok\.com$/, "Grok"],
  [/^(mail\.google\.com|com\.google\.android\.gm)$/, "Gmail"],
  [/^com\.google\.android\.googlequicksearchbox$/, "Google (app, sem anúncio)"],
  [/^google\.[a-z.]{2,6}$/, "Google (busca, sem anúncio)"],
  [/(^|\.)bing\.com$/, "Bing"],
  [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
  [/(^|\.)search\.yahoo\.com$/, "Yahoo"],
  [/(^|\.)ecosia\.org$/, "Ecosia"],
  [/^search\.brave\.com$/, "Brave"],
  [/(^|\.)instagram\.com$|^com\.instagram\.android$/, "Instagram"],
  [/(^|\.)(facebook\.com|fb\.com|messenger\.com)$|^com\.facebook\./, "Facebook"],
  [/(^|\.)(whatsapp\.com|wa\.me)$|^com\.whatsapp(\.w4b)?$/, "WhatsApp"],
  [/(^|\.)(linkedin\.com|lnkd\.in)$|^com\.linkedin\.android$/, "LinkedIn"],
  [/(^|\.)(youtube\.com|youtu\.be)$|^com\.google\.android\.youtube$/, "YouTube"],
  [/(^|\.)tiktok\.com$/, "TikTok"],
  [/^(t\.co|x\.com|twitter\.com)$/, "X (Twitter)"],
];

/** Host do referenciador; `android-app://com.whatsapp/` vira `com.whatsapp`. */
function hostDe(referenciador: string): string {
  const m = /^(?:https?|android-app):\/\/([^/?#:]+)/i.exec(referenciador);
  return m ? m[1].toLowerCase().replace(/^www\./, "") : "";
}

/** Decide a origem. Devolve null quando é navegação interna, que não diz de onde a pessoa veio. */
export function classificarVisita(url: string, referenciador: string, userAgent: string, agora: Date): Visita | null {
  let pagina: URL;
  try {
    pagina = new URL(url);
  } catch {
    return null;
  }
  const q = pagina.searchParams;
  const host = hostDe(referenciador);
  const conhecido = host ? CONHECIDOS.find(([re]) => re.test(host))?.[1] : undefined;

  let origem: string;
  if (q.get("gclid") || q.get("gbraid") || q.get("wbraid")) origem = "Google Ads (anúncio)";
  else if (q.get("ttclid")) origem = "TikTok Ads (anúncio)";
  else if (q.get("utm_source")) {
    origem = ["utm_source", "utm_medium", "utm_campaign"].map((k) => q.get(k)).filter(Boolean).join(" / ").slice(0, 120);
  } else if (host && IGNORADOS.test(host)) return null;
  else if (conhecido) origem = conhecido;
  else if (host) origem = `Site: ${host.slice(0, 100)}`;
  // Os navegadores internos desses apps costumam não mandar referenciador.
  else if (/Instagram/i.test(userAgent)) origem = "Instagram";
  else if (/FBAN|FBAV/.test(userAgent)) origem = "Facebook";
  // fbclid também vem em post sem anúncio: prova a rede, não a mídia paga.
  else if (q.get("fbclid")) origem = "Facebook ou Instagram";
  else origem = ORIGEM_DIRETA;

  return {
    origem,
    referenciador: host ? referenciador.split(/[?#]/)[0].slice(0, 200) : null,
    pagina: pagina.pathname.slice(0, 200),
    em: agora.toISOString(),
  };
}

/** Lê o cookie. Vem do navegador, então só passa texto curto e sem caractere de controle. */
export function lerVisita(bruto: string | null | undefined): Visita | null {
  if (!bruto) return null;
  try {
    const v = JSON.parse(decodeURIComponent(bruto)) as Record<string, unknown>;
    const texto = (x: unknown) =>
      typeof x === "string" ? x.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, 200) || null : null;
    const origem = texto(v.origem);
    if (!origem) return null;
    return { origem, referenciador: texto(v.referenciador), pagina: texto(v.pagina), em: texto(v.em) };
  } catch {
    return null;
  }
}
