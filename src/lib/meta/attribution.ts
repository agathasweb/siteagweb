/**
 * Attribution helpers — leitura/gravação dos cookies `_fbp` (browser ID) e
 * `_fbc` (click ID) que a Meta usa pra atribuir conversões.
 *
 * - `_fbp` é setado pelo Pixel base code — mas o Pixel carrega em `lazyOnload`,
 *   depois do `window.load`. Quem preenche o formulário antes disso convertia
 *   SEM `_fbp`, e a Meta reclama justamente da "Identificação do navegador".
 *   `ensureFbp()` cria o cookie no mesmo formato quando ele ainda não existe;
 *   o Pixel, ao carregar, reaproveita o cookie em vez de gerar outro.
 * - `_fbc` é setado pelo Pixel SE houver `?fbclid=` na URL. Nós também
 *   replicamos manualmente em <AttributionCapture/> pra garantir que persista
 *   mesmo se o Pixel demorar a carregar (race condition real em mobile lento).
 *
 * Formato `_fbc`: `fb.{subdomainIndex}.{timestampMs}.{fbclid}`
 *   subdomainIndex: 1 = .com (1 ponto), 2 = subdomain.com (2 pontos)
 */

import { classificarVisita, lerVisita, ORIGEM_DIRETA, VISITA_COOKIE, VISITA_MAX_AGE } from "@/lib/visita";

const FBP_NAME = "_fbp";
const FBC_NAME = "_fbc";
const COOKIE_MAX_AGE_DAYS = 90; // padrão Meta

/** Lê um cookie do document — só funciona no browser. */
export function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const target = `${name}=`;
  for (const part of document.cookie.split(";")) {
    const trimmed = part.trim();
    if (trimmed.startsWith(target)) return trimmed.slice(target.length) || null;
  }
  return null;
}

export function readFbp(): string | null {
  return readCookie(FBP_NAME);
}

/**
 * Garante que exista um `_fbp`, criando-o se o Pixel ainda não tiver carregado.
 *
 * Formato oficial: `fb.{subdomainIndex}.{timestampMs}.{randomUint32}` — o mesmo
 * que o base code gera. Criar aqui é seguro porque o Pixel lê o cookie antes de
 * criar o seu: existindo um válido, ele o mantém, e navegador e servidor falam
 * do mesmo browser ID.
 */
export function ensureFbp(): string | null {
  if (typeof document === "undefined") return null;
  const existing = readFbp();
  if (existing) return existing;

  const value = `fb.${subdomainIndex(window.location.hostname)}.${Date.now()}.${
    Math.floor(Math.random() * 4_294_967_295)
  }`;
  document.cookie = `${FBP_NAME}=${value}; max-age=${COOKIE_MAX_AGE_DAYS * 24 * 60 * 60}; path=/; SameSite=Lax; Secure`;
  return value;
}

/**
 * Identificador estável do visitante, para o `external_id` do CAPI.
 *
 * Depois de e-mail e telefone, é o parâmetro que mais levanta o Event Match
 * Quality — e é o único que existe mesmo quando a pessoa não deixou contato
 * nenhum ainda. Não é PII: é um valor aleatório nosso, que só faz sentido
 * dentro deste site, e vai hasheado para a Meta como todo o resto.
 */
const UID_NAME = "agathas_uid";

export function ensureExternalId(): string | null {
  if (typeof document === "undefined") return null;
  const existing = readCookie(UID_NAME);
  if (existing) return existing;

  const value =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "")
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  document.cookie = `${UID_NAME}=${value}; max-age=${COOKIE_MAX_AGE_DAYS * 24 * 60 * 60}; path=/; SameSite=Lax; Secure`;
  return value;
}

export function readFbc(): string | null {
  return readCookie(FBC_NAME);
}

/**
 * Calcula o subdomainIndex correto pro domínio atual.
 * Meta exige: 1 = TLD direto (ex.: example.com), 2 = subdomain (ex.: www.example.com).
 *
 * Como a Agathas roda em `agathas.com.br` (TLD composto), tratamos `*.com.br`,
 * `*.co.uk`, etc. como TLD efetivo de 2 partes.
 */
function subdomainIndex(hostname: string): number {
  const parts = hostname.split(".");
  // 2-part TLD (com.br, co.uk, com.es) → considera 3 segmentos como "raiz"
  const lastTwo = parts.slice(-2).join(".");
  const tldEffectiveParts =
    /^(com|co|gov|net|org|edu)\.(br|uk|es|au|nz|jp|mx|ar|in)$/.test(lastTwo) ? 3 : 2;
  return Math.max(1, parts.length - tldEffectiveParts + 1);
}

/**
 * Seta o cookie `_fbc` com o fbclid recebido na URL. Idempotente: se já existe
 * um `_fbc` com o mesmo fbclid, mantém o timestamp original (preserva o
 * "primeiro toque").
 *
 * Também grava `_fbclid_raw` em paralelo — backup do clique cru, útil pra
 * debug + reconstrução do `_fbc` caso o cookie original seja apagado.
 */
export function persistFbcFromFbclid(fbclid: string): void {
  if (typeof document === "undefined" || !fbclid) return;
  const maxAge = COOKIE_MAX_AGE_DAYS * 24 * 60 * 60;

  // Cookie cru — backup pra debug/recovery. Sem TTL longo perde valor pra
  // reconstrução, então usa o mesmo 90d do `_fbc`.
  document.cookie = `_fbclid_raw=${encodeURIComponent(fbclid)}; max-age=${maxAge}; path=/; SameSite=Lax; Secure`;

  const existing = readFbc();
  if (existing && existing.endsWith(`.${fbclid}`)) return;
  const idx = subdomainIndex(window.location.hostname);
  const value = `fb.${idx}.${Date.now()}.${fbclid}`;
  document.cookie = `${FBC_NAME}=${value}; max-age=${maxAge}; path=/; SameSite=Lax; Secure`;
}

/** Helper: pega fbclid da URL atual (ou null). */
export function getFbclidFromLocation(): string | null {
  if (typeof window === "undefined") return null;
  const sp = new URLSearchParams(window.location.search);
  return sp.get("fbclid");
}

// ---------- UTMs ----------

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
] as const;
type UtmKey = (typeof UTM_KEYS)[number];
export type UtmSnapshot = Record<UtmKey, string | null>;

const UTM_COOKIE = "agathas_utm";
const UTM_COOKIE_MAX_AGE = COOKIE_MAX_AGE_DAYS * 24 * 60 * 60;

/**
 * Persiste UTMs em cookie (90d) com first-touch attribution: se já existe um
 * `agathas_utm`, mantém o original — só sobrescreve se houver UTM novo na URL
 * E o cookie atual estiver vazio. Esse modelo dá crédito ao primeiro toque,
 * que é o padrão de mercado pra atribuição de jornadas longas (B2B/SaaS).
 */
export function persistUtmsFromLocation(): UtmSnapshot {
  const empty: UtmSnapshot = {
    utm_source: null,
    utm_medium: null,
    utm_campaign: null,
    utm_term: null,
    utm_content: null,
  };
  if (typeof window === "undefined") return empty;

  const sp = new URLSearchParams(window.location.search);
  const fromUrl: UtmSnapshot = { ...empty };
  let hasAny = false;
  for (const k of UTM_KEYS) {
    const v = sp.get(k);
    if (v) {
      fromUrl[k] = v.slice(0, 255); // truncate paranoia
      hasAny = true;
    }
  }
  if (!hasAny) {
    const fromAi = aiAssistantSource();
    if (!fromAi) return readUtmsFromCookie() ?? empty;
    fromUrl.utm_source = fromAi;
    fromUrl.utm_medium = "ai-assistant";
  }

  const existing = readUtmsFromCookie();
  if (existing && Object.values(existing).some(Boolean)) {
    // First-touch já registrado — mantém.
    return existing;
  }

  // Grava como cookie próprio JSON serializado.
  try {
    document.cookie = `${UTM_COOKIE}=${encodeURIComponent(JSON.stringify(fromUrl))}; max-age=${UTM_COOKIE_MAX_AGE}; path=/; SameSite=Lax; Secure`;
  } catch {
    // ignora — cookie é melhoria, não bloqueia
  }
  return fromUrl;
}

/**
 * Assistentes de IA que mandam visita sem UTM. O ChatGPT acrescenta
 * `utm_source=chatgpt.com` sozinho; Perplexity, Gemini, Copilot e Claude só
 * deixam o referrer — sem isto, o lead deles caía como "direto" e o canal que
 * mais converte ficava invisível (out/2026: ChatGPT 3 leads em 8 visitas).
 */
const AI_REFERRERS: Record<string, string> = {
  "chatgpt.com": "chatgpt.com",
  "chat.openai.com": "chatgpt.com",
  "perplexity.ai": "perplexity.ai",
  "gemini.google.com": "gemini.google.com",
  "copilot.microsoft.com": "copilot.microsoft.com",
  "claude.ai": "claude.ai",
  "chat.deepseek.com": "deepseek.com",
  "meta.ai": "meta.ai",
  "grok.com": "grok.com",
};

function aiAssistantSource(): string | null {
  if (typeof document === "undefined" || !document.referrer) return null;
  try {
    const host = new URL(document.referrer).hostname.replace(/^www\./, "");
    return AI_REFERRERS[host] ?? null;
  } catch {
    return null;
  }
}

// ---------- gclid ----------

const GCLID_COOKIE = "agathas_gclid";

/**
 * Guarda o gclid do clique no anúncio. Sem isso o lead só levava o gclid se o
 * contato acontecesse na própria página de entrada: quem navegava antes de
 * chamar no WhatsApp virava lead sem gclid, e a conversão offline do Google
 * Ads (YESHUA → upload) não tinha como casar o clique.
 */
export function persistGclidFromLocation(): void {
  if (typeof window === "undefined") return;
  const gclid = new URLSearchParams(window.location.search).get("gclid");
  if (!gclid) return;
  document.cookie = `${GCLID_COOKIE}=${encodeURIComponent(gclid.slice(0, 255))}; max-age=${UTM_COOKIE_MAX_AGE}; path=/; SameSite=Lax; Secure`;
}

function readGclid(): string | null {
  const raw = readCookie(GCLID_COOKIE);
  if (!raw) return null;
  try {
    return decodeURIComponent(raw);
  } catch {
    return null;
  }
}

export function readUtmsFromCookie(): UtmSnapshot | null {
  const raw = readCookie(UTM_COOKIE);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<UtmSnapshot>;
    return {
      utm_source: parsed.utm_source ?? null,
      utm_medium: parsed.utm_medium ?? null,
      utm_campaign: parsed.utm_campaign ?? null,
      utm_term: parsed.utm_term ?? null,
      utm_content: parsed.utm_content ?? null,
    };
  } catch {
    return null;
  }
}

/**
 * Guarda de onde a pessoa veio (ver @/lib/visita). Vale o primeiro acesso, como nas UTMs; só
 * "direto" cede lugar a uma origem de verdade que apareça depois.
 */
export function persistVisita(): void {
  if (typeof window === "undefined") return;
  const atual = lerVisita(readCookie(VISITA_COOKIE));
  if (atual && atual.origem !== ORIGEM_DIRETA) return;
  const nova = classificarVisita(window.location.href, document.referrer, navigator.userAgent, new Date());
  if (!nova || (atual && nova.origem === ORIGEM_DIRETA)) return;
  document.cookie = `${VISITA_COOKIE}=${encodeURIComponent(JSON.stringify(nova))}; max-age=${VISITA_MAX_AGE}; path=/; SameSite=Lax; Secure`;
}

/** Snapshot de attribution pra enviar junto com payloads do server. */
export interface AttributionSnapshot {
  fbp: string | null;
  fbc: string | null;
  /** Identificador estável do visitante — vira `external_id` no CAPI. */
  externalId: string | null;
  fbclid: string | null;
  gclid: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  eventSourceUrl: string | null;
}

export function snapshotAttribution(): AttributionSnapshot {
  const empty: AttributionSnapshot = {
    fbp: null, fbc: null, externalId: null, fbclid: null, gclid: null,
    utm_source: null, utm_medium: null, utm_campaign: null,
    utm_term: null, utm_content: null, eventSourceUrl: null,
  };
  if (typeof window === "undefined") return empty;
  const sp = new URLSearchParams(window.location.search);
  // A URL antes do cookie: o <AttributionCapture/> que grava o cookie carrega depois da pintura,
  // e quem preenchia o formulário rápido convertia sem UTM nenhuma (lead 16584, 15/11/2026,
  // URL com utm_source=ig e lead sem origem). persistUtmsFromLocation lê a URL, respeita o
  // primeiro toque já gravado e grava o cookie se ainda não existir.
  const utms = persistUtmsFromLocation();
  persistVisita();
  const fbclid = sp.get("fbclid");
  if (fbclid && !readFbc()) persistFbcFromFbclid(fbclid);
  return {
    // `ensure*` em vez de `read*`: no momento do submit é a última chance de
    // ter um browser ID. Ler devolveria null se o Pixel ainda não carregou.
    fbp: ensureFbp(),
    fbc: readFbc(),
    externalId: ensureExternalId(),
    fbclid,
    gclid: sp.get("gclid") ?? readGclid(),
    ...utms,
    eventSourceUrl: window.location.href,
  };
}
