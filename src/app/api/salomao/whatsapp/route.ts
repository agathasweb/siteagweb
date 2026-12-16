import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { decidirRecaptcha, verifyRecaptcha } from "@/lib/recaptcha";
import { registrarRecusaRecaptcha } from "@/lib/db/recaptcha-recusas";
import { validateEmail, validateName, validatePhone } from "@/lib/phone";
import { createLead, markLeadMetaSent } from "@/lib/db/leads";
import { visitaDoPedido } from "@/lib/visita-servidor";
import { sendCapiEvent } from "@/lib/meta/capi";
import { sendTikTokEvent } from "@/lib/tiktok/events-api";
import { extractGeoFromHeaders } from "@/lib/meta/user-data";
import { db } from "@/lib/db";
import { lerQualificacao } from "@/lib/salomao/qualificacao";

const SERVICO = "Salomão — WhatsApp";

/**
 * POST /api/salomao/whatsapp — "Falar com um especialista" das páginas do Salomão.
 *
 * Antes o botão abria o WhatsApp direto e a escola chegava sem registro: quem não mandava a mensagem
 * sumia, e o anúncio não tinha conversão para aprender. Agora é o mesmo desenho do modal do resto do
 * site: reCAPTCHA v3 → lead no site (que espelha no YESHUA e no Voyia) → Lead no CAPI do pixel do
 * Salomão (mesmo event_id do Pixel do navegador) e SubmitForm na Events API do TikTok → o navegador
 * abre a conversa.
 */
export async function POST(req: Request) {
  let b: Record<string, string>;
  try {
    b = (await req.json()) as Record<string, string>;
  } catch {
    return NextResponse.json({ ok: false, error: "JSON inválido" }, { status: 400 });
  }
  const h = await headers();
  // Só o cf-connecting-ip é confiável atrás da Cloudflare (X-Forwarded-For vem do cliente). Fora da produção, o IP local.
  const ip = h.get("cf-connecting-ip") || (process.env.NODE_ENV !== "production" ? h.get("x-real-ip") : null) || undefined;

  const rc = await verifyRecaptcha(String(b.recaptchaToken ?? ""), "salomao_whatsapp", ip);
  const decisao = decidirRecaptcha(rc);
  if (!rc.ok) {
    console.warn(`[salomao-whatsapp] reCAPTCHA ${decisao}: score=${rc.score ?? "-"} host=${rc.hostname ?? "-"} erros=${(rc.errors ?? []).join(",")}`);
  }
  if (decisao === "recusado") {
    registrarRecusaRecaptcha({ rota: "salomao_whatsapp", rc, nome: b.nome, telefone: b.telefone, escola: b.escola, pagina: h.get("referer"), ip, userAgent: h.get("user-agent") });
    return NextResponse.json({ ok: false, error: "Não conseguimos confirmar que você não é um robô. Recarregue a página e tente de novo." }, { status: 403 });
  }
  // Nota baixa não barra (o navegador do Instagram costuma levar nota baixa): o lead entra marcado e a equipe decide.
  const suspeito = decisao === "suspeito";

  const nome = validateName(String(b.nome ?? ""));
  // E-mail é opcional: 3 escolas abriram o formulário em 30–31/10 e nenhuma enviou. Quem preenche, é validado.
  const emailBruto = String(b.email ?? "").trim();
  const email = emailBruto ? validateEmail(emailBruto) : ({ ok: true, normalized: "" } as ReturnType<typeof validateEmail>);
  const fone = validatePhone(String(b.telefone ?? ""));
  const fieldErrors: Record<string, string> = {};
  if (!nome.ok) fieldErrors.nome = nome.error ?? "Informe seu nome.";
  if (!email.ok) fieldErrors.email = email.error ?? "E-mail inválido.";
  if (!fone.ok) fieldErrors.telefone = fone.error ?? "Telefone inválido.";
  const q = lerQualificacao(b);
  if (!q) fieldErrors.qualificacao = "Diga o tipo da escola, o número de alunos e o seu cargo.";
  if (Object.keys(fieldErrors).length || !q) return NextResponse.json({ ok: false, error: "Verifique os campos.", fieldErrors }, { status: 422 });

  const opcional = (v: unknown, max = 500) => (typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null);
  const escola = opcional(b.escola, 160);
  const origem = opcional(b.origem, 60) ?? "página";
  const metaEventId = opcional(b.metaEventId, 100);
  // Só quem está na régua (escola particular + decisor) conta como conversão nas redes.
  const conta = q.qualificado && !suspeito;
  const pagina = h.get("referer");
  const userAgent = h.get("user-agent");

  // 5 por IP por hora: o formulário não vira canhão de leads falsos no YESHUA.
  const porIp = ip
    ? (db.prepare("SELECT COUNT(*) AS n FROM leads WHERE service = ? AND ip = ? AND created_at >= datetime('now', '-1 hour')").get(SERVICO, ip) as { n: number }).n
    : 0;
  if (porIp >= 5) return NextResponse.json({ ok: false, error: "Muitos pedidos seguidos. Tente de novo mais tarde." }, { status: 429 });

  // Reserva: sem UTM no corpo (cookie ainda não gravado), a origem sai do endereço da página.
  const daUrl = (() => {
    try {
      return new URL(String(opcional(b.eventSourceUrl, 1000) ?? pagina ?? "")).searchParams;
    } catch {
      return new URLSearchParams();
    }
  })();
  const deUrl = (k: string) => opcional(b[k]) ?? opcional(daUrl.get(k));

  const visita = await visitaDoPedido();
  const leadId = createLead({
    visita,
    source: "whatsapp_cta",
    name: nome.normalized!,
    email: email.normalized ?? "",
    phone: fone.normalized!,
    service: SERVICO,
    message: `${suspeito ? `⚠️ Suspeito: reCAPTCHA nota ${rc.score ?? "indisponível"}. Pode ser gente: confira antes de descartar.\n` : ""}Quer falar com um especialista do Salomão (botão: ${origem}).${escola ? `\nEscola: ${escola}` : ""}\n${q.texto}`,
    origin_page: pagina,
    recaptcha_score: rc.score ?? null,
    ip: ip ?? null,
    user_agent: userAgent,
    tags: `salomao whatsapp${suspeito ? " suspeito" : ""},${q.qualificado ? "salomao qualificado" : "salomao fora da regua"}`,
    company: escola,
    // Suspeito ou fora da régua não recebe o primeiro contato automático.
    yeshuaForm: conta ? "produto_salomao" : null,
    yeshuaExtras: { salomao_tipo: q.tipo, salomao_alunos: q.alunos, salomao_papel: q.papel, qualificado: q.qualificado, ...(q.qualificado ? {} : { desqualificado: true }) },
    fbp: opcional(b.fbp),
    fbc: opcional(b.fbc),
    fbclid: deUrl("fbclid"),
    gclid: deUrl("gclid"),
    ttclid: deUrl("ttclid"),
    utm_source: deUrl("utm_source"),
    utm_medium: deUrl("utm_medium"),
    utm_campaign: deUrl("utm_campaign"),
    utm_term: deUrl("utm_term"),
    utm_content: deUrl("utm_content"),
    meta_event_id: metaEventId,
  });

  // Fire-and-forget: o lead já está salvo e o WhatsApp não pode esperar a Meta nem o TikTok.
  if (metaEventId && conta) {
    const geo = extractGeoFromHeaders(h);
    void sendCapiEvent({
      eventName: "Lead",
      eventId: metaEventId,
      produto: "salomao",
      eventSourceUrl: opcional(b.eventSourceUrl, 1000) ?? pagina,
      actionSource: "website",
      leadId,
      userData: {
        email: email.normalized || null,
        phone: fone.normalized!,
        fullName: nome.normalized!,
        externalId: opcional(b.externalId, 100),
        city: geo.city,
        state: geo.state,
        zip: geo.zip,
        country: (geo.country ?? "br").toLowerCase(),
        fbp: opcional(b.fbp),
        fbc: opcional(b.fbc),
        clientIp: ip ?? null,
        clientUserAgent: userAgent,
      },
      customData: { content_name: SERVICO, content_category: "salomao", lead_source: `salomao_whatsapp_${origem}` },
    }).then((res) => {
      if (res.ok) markLeadMetaSent(leadId);
    });

    void sendTikTokEvent({
      evento: "SubmitForm",
      eventId: metaEventId,
      url: opcional(b.eventSourceUrl, 1000) ?? pagina,
      email: email.normalized || null,
      telefone: fone.normalized!,
      externalId: opcional(b.externalId, 100),
      ttclid: opcional(b.ttclid),
      ttp: opcional(b.ttp),
      ip: ip ?? null,
      userAgent,
      propriedades: { contents: [{ content_id: "salomao-whatsapp", content_name: SERVICO }] },
    });
  }

  // "EnviouDemonstracao" (20/11/2026): todo envio não suspeito, dentro ou fora da régua — sinal com volume para a Meta.
  // Mesmo event_id do navegador (`<id>-env`) para deduplicar; não marca o lead como enviado (isso é só do Lead).
  if (metaEventId && !suspeito) {
    const geo = extractGeoFromHeaders(h);
    void sendCapiEvent({
      eventName: "EnviouDemonstracao",
      eventId: `${metaEventId}-env`,
      produto: "salomao",
      eventSourceUrl: opcional(b.eventSourceUrl, 1000) ?? pagina,
      actionSource: "website",
      leadId,
      userData: {
        email: email.normalized || null,
        phone: fone.normalized!,
        fullName: nome.normalized!,
        externalId: opcional(b.externalId, 100),
        city: geo.city,
        state: geo.state,
        zip: geo.zip,
        country: (geo.country ?? "br").toLowerCase(),
        fbp: opcional(b.fbp),
        fbc: opcional(b.fbc),
        clientIp: ip ?? null,
        clientUserAgent: userAgent,
      },
      customData: { content_name: SERVICO, content_category: "salomao", lead_source: `salomao_whatsapp_${origem}`, qualificado: conta ? "sim" : "nao" },
    });
  }

  return NextResponse.json({ ok: true, qualificado: conta });
}
