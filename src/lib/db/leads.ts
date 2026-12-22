import "server-only";
import { db } from "./index";
import { syncLeadToVoyia } from "@/lib/voyia/leads";
import { syncLeadToYeshua } from "@/lib/yeshua/leads";
import type { Visita } from "@/lib/visita";
import { categoriaDoPostPorUrl } from "@/lib/db/posts";
import { assuntoDaCategoria } from "@/lib/blog-assunto";
import { etiquetaDoProduto, formularioDoLead } from "@/lib/produto-do-lead";

export type LeadSource = "contact_form" | "whatsapp_cta" | "quote_request" | "other";
export type LeadStatus = "new" | "contacted" | "qualified" | "lost" | "spam";

export interface LeadRow {
  id: number;
  source: LeadSource;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  message: string | null;
  origin_page: string | null;
  status: LeadStatus;
  recaptcha_score: number | null;
  ip: string | null;
  user_agent: string | null;
  locale: string | null;
  notes: string | null;
  tags: string | null;
  subscription_id: number | null;
  fbp: string | null;
  fbc: string | null;
  fbclid: string | null;
  gclid: string | null;
  ttclid: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
  visita_origem: string | null;
  visita_referenciador: string | null;
  visita_pagina: string | null;
  visita_em: string | null;
  meta_event_id: string | null;
  meta_lead_sent_at: string | null;
  meta_contact_sent_at: string | null;
  created_at: string;
  contacted_at: string | null;
}

export interface CreateLeadInput {
  source: LeadSource;
  name: string;
  email: string;
  phone?: string | null;
  service?: string | null;
  message?: string | null;
  origin_page?: string | null;
  recaptcha_score?: number | null;
  ip?: string | null;
  user_agent?: string | null;
  locale?: string | null;
  tags?: string | null;
  subscription_id?: number | null;
  fbp?: string | null;
  fbc?: string | null;
  fbclid?: string | null;
  gclid?: string | null;
  ttclid?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;
  meta_event_id?: string | null;
  /** De onde a pessoa veio antes do site: `await visitaDoPedido()`. */
  visita?: Visita | null;
  /**
   * Só vão ao YESHUA (não há coluna aqui). `company` vira o `empresa` do lead; `yeshuaForm`
   * marca o formulário (dados_extras.formulario) e liga a resposta automática por WhatsApp
   * que o YESHUA tiver mapeada para ele ("site:<website_id>:<formulario>").
   */
  company?: string | null;
  yeshuaForm?: string | null;
  /** Vai em dados_extras do lead no YESHUA (ex.: qualificação do Salomão). */
  yeshuaExtras?: Record<string, unknown> | null;
}

const insertLeadStmt = db.prepare(`
  INSERT INTO leads (
    source, name, email, phone, service, message, origin_page,
    recaptcha_score, ip, user_agent, locale, tags, subscription_id,
    fbp, fbc, fbclid, gclid, ttclid,
    utm_source, utm_medium, utm_campaign, utm_term, utm_content,
    visita_origem, visita_referenciador, visita_pagina, visita_em,
    meta_event_id
  ) VALUES (
    @source, @name, @email, @phone, @service, @message, @origin_page,
    @recaptcha_score, @ip, @user_agent, @locale, @tags, @subscription_id,
    @fbp, @fbc, @fbclid, @gclid, @ttclid,
    @utm_source, @utm_medium, @utm_campaign, @utm_term, @utm_content,
    @visita_origem, @visita_referenciador, @visita_pagina, @visita_em,
    @meta_event_id
  )
`);

/** Rótulo amigável por origem do lead, usado como tag no CRM do VOYIA. */
const SOURCE_TAG: Record<LeadSource, string> = {
  contact_form: "contato",
  whatsapp_cta: "whatsapp",
  quote_request: "orcamento",
  other: "site",
};

/**
 * A PORTA de entrada, no vocabulário do YESHUA (`App\Support\OrigemLead`).
 *
 * Separado do `SOURCE_TAG` de propósito: as duas listas respondem perguntas diferentes. A tag
 * do VOYIA diz QUAL formulário foi ("orçamento" não é o mesmo pedido que "contato") e serve o
 * atendimento; a origem do YESHUA diz por ONDE o lead entrou — formulário ou WhatsApp — e é
 * ela que separa as colunas do relatório do cliente.
 *
 * Mandava-se `contato`, `orcamento` e `site` aqui, e a lista de leads do YESHUA mostrava
 * exatamente essas palavras: o mesmo ato aparecia com um nome no site da Agathas e outro nos
 * sites em WordPress, e nenhum relatório somava os dois. O YESHUA hoje traduz sinônimo na
 * entrada, mas quem tem a informação certa é quem está aqui — traduzir na origem evita
 * depender do dicionário do outro lado.
 */
const SOURCE_ORIGEM: Record<LeadSource, string> = {
  contact_form: "formulario",
  whatsapp_cta: "whatsapp",
  quote_request: "formulario",
  other: "outro",
};

/** Monta as tags do contato no VOYIA a partir do contexto do lead. */
function buildVoyiaTags(input: CreateLeadInput): string[] {
  return [
    "site",
    SOURCE_TAG[input.source] ?? "site",
    ...(input.utm_source ? [`utm:${input.utm_source}`] : []),
    etiquetaDoProduto(input.origin_page) ?? "",
    ...(input.tags ?? "").split(","),
  ];
}

const leadsDoIpStmt = db.prepare(
  "SELECT COUNT(*) AS n FROM leads WHERE ip = ? AND created_at >= datetime('now', '-1 hour')",
);

/** Acima disso, o mesmo IP em uma hora não gera mais mensagem de WhatsApp (o lead é gravado). */
const DISPAROS_POR_IP_HORA = 3;

/** Formulário do disparo automático, ou null se este lead não deve receber mensagem. */
function formularioDoDisparo(input: CreateLeadInput, categoriaBlog: string | null): string | null {
  if (input.yeshuaForm !== undefined) return input.yeshuaForm;
  if (input.ip && (leadsDoIpStmt.get(input.ip) as { n: number }).n > DISPAROS_POR_IP_HORA) return null;
  return formularioDoLead(input, categoriaBlog);
}

export function createLead(input: CreateLeadInput): number {
  const info = insertLeadStmt.run({
    source: input.source,
    name: input.name,
    email: input.email,
    phone: input.phone ?? null,
    service: input.service ?? null,
    message: input.message ?? null,
    origin_page: input.origin_page ?? null,
    recaptcha_score: input.recaptcha_score ?? null,
    ip: input.ip ?? null,
    user_agent: input.user_agent ?? null,
    locale: input.locale ?? null,
    tags: input.tags ?? null,
    subscription_id: input.subscription_id ?? null,
    fbp: input.fbp ?? null,
    fbc: input.fbc ?? null,
    fbclid: input.fbclid ?? null,
    gclid: input.gclid ?? null,
    ttclid: input.ttclid ?? null,
    utm_source: input.utm_source ?? null,
    utm_medium: input.utm_medium ?? null,
    utm_campaign: input.utm_campaign ?? null,
    utm_term: input.utm_term ?? null,
    utm_content: input.utm_content ?? null,
    visita_origem: input.visita?.origem ?? null,
    visita_referenciador: input.visita?.referenciador ?? null,
    visita_pagina: input.visita?.pagina ?? null,
    visita_em: input.visita?.em ?? null,
    meta_event_id: input.meta_event_id ?? null,
  });

  // Espelha o lead no CRM de contatos do VOYIA. Fire-and-forget: roda em
  // background no processo Node (PM2) e nunca bloqueia nem derruba a captura.
  void syncLeadToVoyia({
    name: input.name,
    phone: input.phone,
    email: input.email,
    tags: buildVoyiaTags(input),
  });

  // E manda para o YESHUA, que é quem AVISA (push no celular, e-mail e WhatsApp de
  // plantão). Gravar aqui e espelhar no CRM não acorda ninguém: sem este envio o lead
  // fica esperando alguém abrir o painel, que é onde a oportunidade se perde.
  // Lead que nasceu num post de conteúdo (IA, tecnologia, finanças...) chega marcado: o
  // YESHUA registra, mas não dispara o aviso de lead novo (ver @/lib/blog-assunto).
  const categoriaBlog = categoriaDoPostPorUrl(input.origin_page);
  const conteudo = categoriaBlog !== null && assuntoDaCategoria(categoriaBlog).tipo === "conteudo" ? categoriaBlog : null;

  void syncLeadToYeshua({
    conteudo,
    name: input.name,
    email: input.email,
    phone: input.phone,
    message: input.message,
    origin: SOURCE_ORIGEM[input.source] ?? "outro",
    originPage: input.origin_page,
    utm_source: input.utm_source,
    utm_medium: input.utm_medium,
    utm_campaign: input.utm_campaign,
    utm_term: input.utm_term,
    utm_content: input.utm_content,
    gclid: input.gclid,
    ttclid: input.ttclid,
    company: input.company,
    // undefined = descobre pelo contexto; null = quem chamou decidiu que não dispara (ex.: suspeito).
    form: formularioDoDisparo(input, categoriaBlog),
    extras: input.visita
      ? {
          ...(input.yeshuaExtras ?? {}),
          origem_visita: input.visita.origem,
          visita_referenciador: input.visita.referenciador,
          visita_pagina: input.visita.pagina,
          visita_em: input.visita.em,
        }
      : input.yeshuaExtras,
    fbclid: input.fbclid,
    fbp: input.fbp,
    fbc: input.fbc,
  });

  return Number(info.lastInsertRowid);
}

const markLeadMetaSentStmt = db.prepare(
  `UPDATE leads SET meta_lead_sent_at = datetime('now') WHERE id = ?`,
);
export function markLeadMetaSent(id: number): void {
  markLeadMetaSentStmt.run(id);
}

const getLeadByIdStmt = db.prepare(`SELECT * FROM leads WHERE id = ?`);
export function getLeadById(id: number): LeadRow | null {
  return (getLeadByIdStmt.get(id) as LeadRow | undefined) ?? null;
}

/** Marca o envio do Contact (qualificação) ao Meta — idempotência. */
const markLeadContactSentStmt = db.prepare(
  `UPDATE leads SET meta_contact_sent_at = datetime('now') WHERE id = ?`,
);
export function markLeadContactSent(id: number): void {
  markLeadContactSentStmt.run(id);
}

const listLeadsStmt = db.prepare(`
  SELECT * FROM leads
  ORDER BY created_at DESC
  LIMIT ?
`);

export function listLeads(limit = 500): LeadRow[] {
  return listLeadsStmt.all(limit) as LeadRow[];
}

const countByStatusStmt = db.prepare(`
  SELECT status, COUNT(*) AS c FROM leads GROUP BY status
`);

export function countLeadsByStatus(): Record<string, number> {
  const rows = countByStatusStmt.all() as { status: string; c: number }[];
  return Object.fromEntries(rows.map((r) => [r.status, r.c]));
}

const updateStatusStmt = db.prepare(`
  UPDATE leads
  SET status = @status,
      contacted_at = CASE WHEN @status = 'contacted' AND contacted_at IS NULL THEN datetime('now') ELSE contacted_at END,
      notes = COALESCE(@notes, notes)
  WHERE id = @id
`);

export function updateLeadStatus(
  id: number,
  status: LeadStatus,
  notes?: string | null,
): void {
  updateStatusStmt.run({ id, status, notes: notes ?? null });
}

const deleteLeadStmt = db.prepare(`DELETE FROM leads WHERE id = ?`);

export function deleteLead(id: number): void {
  deleteLeadStmt.run(id);
}

const deleteLeadsBySubscriptionStmt = db.prepare(
  `DELETE FROM leads WHERE subscription_id = ?`,
);

export function deleteLeadsBySubscriptionId(subscriptionId: number): void {
  deleteLeadsBySubscriptionStmt.run(subscriptionId);
}

const leadsBySubscriptionStmt = db.prepare(
  `SELECT * FROM leads WHERE subscription_id = ?`,
);
export function getLeadsBySubscriptionId(subscriptionId: number): LeadRow[] {
  return leadsBySubscriptionStmt.all(subscriptionId) as LeadRow[];
}

const setLeadTagsStmt = db.prepare(`UPDATE leads SET tags = @tags WHERE id = @id`);
/**
 * Adiciona uma tag às tags existentes de um lead (merge, sem duplicar).
 * Retorna a string final de tags.
 */
export function addLeadTag(id: number, current: string | null, tag: string): string {
  const set = new Set(
    (current ?? "").split(",").map((t) => t.trim()).filter(Boolean),
  );
  set.add(tag.trim());
  const tags = Array.from(set).join(",");
  setLeadTagsStmt.run({ id, tags });
  return tags;
}
