import { NextResponse } from "next/server";
import { headers } from "next/headers";
import crypto from "node:crypto";
import {
  createCustomer,
  createSubscription,
  listSubscriptionPayments,
} from "@/lib/asaas/client";
import { getPlan } from "@/lib/asaas/plans";
import {
  recordSubscription,
  markMetaEventSent,
  metaEventAlreadySent,
} from "@/lib/db/subscriptions";
import { createLead } from "@/lib/db/leads";
import { visitaDoPedido } from "@/lib/visita-servidor";
import { validarCupom, aplicarDesconto } from "@/lib/db/cupons";
import { salvarDadosSalomao } from "@/lib/db/salomao";
import { verificarEndereco } from "@/lib/salomao/api";
import { sendCapiEvent } from "@/lib/meta/capi";
import { sendTikTokEvent } from "@/lib/tiktok/events-api";
import { extractGeoFromHeaders } from "@/lib/meta/user-data";
import { verifyRecaptcha } from "@/lib/recaptcha";
import { db } from "@/lib/db";

interface CheckoutBody {
  planKey: string;
  name: string;
  email: string;
  cpfCnpj: string;
  phone?: string;
  // Meta attribution vindo do client — persistido na subscription pra usar
  // depois no webhook (PAYMENT_CONFIRMED pode chegar dias depois).
  metaEventId?: string;
  fbp?: string | null;
  fbc?: string | null;
  fbclid?: string | null;
  gclid?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_term?: string | null;
  utm_content?: string | null;
  eventSourceUrl?: string | null;
  // TikTok (só nas páginas do Salomão): click id do anúncio e id do navegador
  ttclid?: string | null;
  ttp?: string | null;
  // Salomão: dados da escola (criada pela API do Salomão quando o 1º pagamento for confirmado)
  escolaNome?: string;
  escolaSlug?: string;
  adminNome?: string;
  adminEmail?: string;
  cupom?: string;
  recaptchaToken?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * POST /api/asaas/checkout
 *
 * Cria cliente + assinatura ASAAS, registra a assinatura no banco e devolve
 * a URL do checkout hospedado da ASAAS.
 *
 * Após o pagamento, a ASAAS redireciona o cliente para /pagamento/sucesso
 * (callback) e dispara o webhook /api/asaas/webhook para confirmação.
 */
export async function POST(req: Request) {
  const res = await processar(req);
  // Recusa e erro do checkout ficavam invisíveis: em 28/10/2026 dois InitiateCheckout do Salomão
  // não viraram assinatura e não havia como saber por quê. Só status e mensagem (sem dados pessoais).
  if (res.status >= 400) {
    const corpo = (await res.clone().json().catch(() => ({}))) as { error?: string };
    console.warn(`[checkout] recusado status=${res.status} erro=${corpo.error ?? "-"}`);
  }
  return res;
}

async function processar(req: Request): Promise<NextResponse> {
  let body: CheckoutBody;
  try {
    body = (await req.json()) as CheckoutBody;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  // reCAPTCHA v3 + limite por IP ANTES de tocar no ASAAS. Em 31/10/2026 um robô (IP de nuvem em
  // Singapura, "Audit Test", CPF de teste) chamou esta rota direto e criou cliente e assinatura reais
  // no ASAAS — a rota aceitava qualquer POST. Só o cf-connecting-ip é confiável atrás da Cloudflare.
  const hh = await headers();
  const ipCliente = hh.get("cf-connecting-ip") || (process.env.NODE_ENV !== "production" ? hh.get("x-real-ip") : null) || undefined;
  const rc = await verifyRecaptcha(String(body.recaptchaToken ?? ""), "checkout", ipCliente);
  if (!rc.ok) {
    console.warn(`[checkout] reCAPTCHA recusado: score=${rc.score ?? "-"} host=${rc.hostname ?? "-"} erros=${(rc.errors ?? []).join(",")}`);
    return NextResponse.json({ ok: false, error: "Não conseguimos confirmar que você não é um robô. Recarregue a página e tente de novo." }, { status: 403 });
  }
  if (ipCliente) {
    const n = (db.prepare("SELECT COUNT(*) AS n FROM leads WHERE subscription_id IS NOT NULL AND ip = ? AND created_at >= datetime('now', '-1 hour')").get(ipCliente) as { n: number }).n;
    if (n >= 3) return NextResponse.json({ ok: false, error: "Muitas tentativas seguidas. Tente de novo mais tarde." }, { status: 429 });
  }

  const plan = getPlan(body.planKey);
  if (!plan) {
    return NextResponse.json({ ok: false, error: "Plano não encontrado" }, { status: 404 });
  }
  if (!body.name || !body.email || !body.cpfCnpj) {
    return NextResponse.json({ ok: false, error: "Campos obrigatórios faltando" }, { status: 422 });
  }

  // Salomão: endereço da escola livre, administrador e cupom (só no mensal)
  let valor = plan.value;
  let cupomCodigo: string | null = null;
  let cupomMeses: number | null = null;
  if (plan.category === "salomao") {
    const slug = (body.escolaSlug ?? "").trim().toLowerCase();
    if (!body.escolaNome?.trim() || !slug || !body.adminNome?.trim() || !EMAIL_RE.test(body.adminEmail ?? "")) {
      return NextResponse.json({ ok: false, error: "Preencha os dados da escola e do administrador." }, { status: 422 });
    }
    try {
      const d = await verificarEndereco(slug);
      if (!d.disponivel) return NextResponse.json({ ok: false, error: d.motivo ?? "Endereço indisponível." }, { status: 422 });
    } catch (err) {
      console.error("[checkout] Salomão indisponível para checar o endereço:", err);
      return NextResponse.json({ ok: false, error: "Não foi possível confirmar o endereço agora. Tente em instantes." }, { status: 503 });
    }
    if (body.cupom?.trim()) {
      if (plan.salomao?.periodicidade !== "mensal") {
        return NextResponse.json({ ok: false, error: "O cupom vale só no plano mensal (o anual já tem 2 meses grátis)." }, { status: 422 });
      }
      const v = validarCupom(body.cupom, "salomao");
      if (!v.ok) return NextResponse.json({ ok: false, error: v.motivo }, { status: 422 });
      valor = aplicarDesconto(plan.value, v.cupom.percentual);
      cupomCodigo = v.cupom.codigo;
      cupomMeses = v.cupom.meses;
    }
  }

  const h = await headers();
  const remoteIp =
    h.get("cf-connecting-ip") ||
    h.get("x-real-ip") ||
    h.get("x-forwarded-for")?.split(",")[0].trim() ||
    undefined;

  // Callback (redirect pós-pagamento) só é enviado se ASAAS_CALLBACK_URL
  // estiver definido. A ASAAS exige que esse domínio esteja cadastrado em
  // "Minha Conta → Informações → site" — em sandbox/localhost fica desligado.
  const callbackBase = process.env.ASAAS_CALLBACK_URL?.trim();

  // Voyia: token seguro para o cliente criar a conta após o pagamento.
  const accountToken =
    plan.category === "voyia" ? crypto.randomBytes(24).toString("hex") : null;

  try {
    const customer = await createCustomer({
      name: body.name,
      email: body.email,
      cpfCnpj: body.cpfCnpj.replace(/\D/g, ""),
      mobilePhone: body.phone?.replace(/\D/g, ""),
      externalReference: `plan:${plan.name}`,
    });

    const nextDueDate = new Date();
    nextDueDate.setDate(nextDueDate.getDate() + 1);
    const dueDateStr = nextDueDate.toISOString().slice(0, 10);

    const subscription = await createSubscription({
      customer: customer.id,
      billingType: plan.billingType,
      value: valor,
      nextDueDate: dueDateStr,
      cycle: plan.cycle,
      description: plan.description,
      externalReference: body.planKey,
      remoteIp,
      callback: callbackBase
        ? {
            successUrl: `${callbackBase}/pagamento/sucesso?categoria=${plan.category}`,
            autoRedirect: true,
          }
        : undefined,
    });

    // Registra a assinatura no banco (status PENDING até o webhook confirmar).
    // CPF/CNPJ e attribution Meta são persistidos pra reuso no webhook —
    // quando PAYMENT_CONFIRMED chegar (pode ser dias depois), ainda teremos
    // o fbp/fbc do clique do anúncio e o event_id pra dedup com o Pixel.
    const cpfCnpjDigits = body.cpfCnpj.replace(/\D/g, "");
    const geoEarly = extractGeoFromHeaders(h);
    const subscriptionRowId = recordSubscription({
      asaas_subscription_id: subscription.id,
      asaas_customer_id: customer.id,
      plan_key: body.planKey,
      category: plan.category,
      customer_name: body.name,
      customer_email: body.email.toLowerCase(),
      customer_phone: body.phone ?? null,
      customer_cpf_cnpj: cpfCnpjDigits,
      customer_city: geoEarly.city,
      customer_state: geoEarly.state,
      customer_zip: geoEarly.zip,
      customer_country: (geoEarly.country ?? "br").toLowerCase(),
      value: valor,
      cycle: plan.cycle,
      billing_type: plan.billingType,
      account_token: accountToken,
      fbp: body.fbp ?? null,
      fbc: body.fbc ?? null,
      fbclid: body.fbclid ?? null,
      gclid: body.gclid ?? null,
      utm_source: body.utm_source ?? null,
      utm_medium: body.utm_medium ?? null,
      utm_campaign: body.utm_campaign ?? null,
      utm_term: body.utm_term ?? null,
      utm_content: body.utm_content ?? null,
      meta_event_id: body.metaEventId ?? null,
      ttclid: body.ttclid?.slice(0, 500) ?? null,
      ttp: body.ttp?.slice(0, 200) ?? null,
    });

    if (plan.category === "salomao") {
      salvarDadosSalomao(subscription.id, {
        escolaNome: body.escolaNome!.trim(),
        slug: body.escolaSlug!.trim().toLowerCase(),
        adminNome: body.adminNome!.trim(),
        adminEmail: body.adminEmail!.trim().toLowerCase(),
        cupomCodigo,
        cupomMeses,
        valorCheio: plan.value,
      });
    }

    // Todo cliente de assinatura também consta em /admin/leads com a tag
    // "cliente agweb". Falha aqui não pode derrubar o checkout.
    const visita = await visitaDoPedido();
    try {
      createLead({
        visita,
        source: "quote_request",
        name: body.name,
        email: body.email.toLowerCase(),
        phone: body.phone ?? null,
        service: plan.name,
        message: `Cliente de assinatura — ${plan.name} (${plan.category}).`,
        origin_page: h.get("referer") ?? null,
        ip: remoteIp ?? null,
        user_agent: h.get("user-agent") ?? null,
        tags: "cliente agweb",
        subscription_id: subscriptionRowId,
      });
    } catch (leadErr) {
      console.error("[checkout] falha ao criar lead da assinatura:", leadErr);
    }

    const payments = await listSubscriptionPayments(subscription.id);
    const first = payments.data[0];
    if (!first?.invoiceUrl) {
      return NextResponse.json(
        { ok: false, error: "Pagamento não disponibilizado pela ASAAS ainda" },
        { status: 502 },
      );
    }

    // CAPI InitiateCheckout — mirror server do Pixel client. Mesmo event_id
    // garante dedup no Meta. Idempotente pra não duplicar se o user submeter 2x.
    if (body.metaEventId && !metaEventAlreadySent(subscription.id, "InitiateCheckout")) {
      void sendCapiEvent({
        eventName: "InitiateCheckout",
        eventId: body.metaEventId,
        produto: plan.category,
        eventSourceUrl: body.eventSourceUrl ?? h.get("referer") ?? null,
        actionSource: "website",
        subscriptionId: subscriptionRowId,
        userData: {
          email: body.email,
          phone: body.phone ?? null,
          fullName: body.name,
          externalId: cpfCnpjDigits || String(subscriptionRowId),
          city: geoEarly.city,
          state: geoEarly.state,
          zip: geoEarly.zip,
          country: (geoEarly.country ?? "br").toLowerCase(),
          fbp: body.fbp ?? null,
          fbc: body.fbc ?? null,
          clientIp: remoteIp ?? null,
          clientUserAgent: h.get("user-agent"),
        },
        customData: {
          content_name: plan.name,
          content_category: plan.category,
          content_ids: [body.planKey],
          content_type: "product",
          currency: "BRL",
          value: valor,
          num_items: 1,
        },
      }).then((res) => {
        if (res.ok) markMetaEventSent(subscription.id, "InitiateCheckout");
      });
    }

    // TikTok InitiateCheckout (Salomão) — espelho do pixel do navegador, mesmo event_id.
    if (plan.category === "salomao" && body.metaEventId) {
      void sendTikTokEvent({
        evento: "InitiateCheckout",
        eventId: body.metaEventId,
        url: body.eventSourceUrl ?? h.get("referer") ?? null,
        email: body.email,
        telefone: body.phone ?? null,
        externalId: cpfCnpjDigits || String(subscriptionRowId),
        ttclid: body.ttclid ?? null,
        ttp: body.ttp ?? null,
        ip: remoteIp ?? null,
        userAgent: h.get("user-agent"),
        propriedades: {
          contents: [{ content_id: body.planKey, content_type: "product", content_name: plan.name, quantity: 1 }],
          currency: "BRL", value: valor,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      checkoutUrl: first.invoiceUrl,
      subscriptionId: subscription.id,
      customerId: customer.id,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro inesperado";
    return NextResponse.json({ ok: false, error: message }, { status: 502 });
  }
}
