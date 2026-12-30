"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { submitContactAction } from "@/app/[lang]/contato/actions";
import { executeRecaptcha } from "@/components/RecaptchaProvider";
import { trackClient } from "@/lib/meta/track-client";
import { newEventId } from "@/lib/meta/event-id";
import { snapshotAttribution } from "@/lib/meta/attribution";
import { dispararConversaoGoogle } from "@/lib/google/conversion";
import { maskDocumentoBr, validarDocumentoBr, validateEmail, validatePhone } from "@/lib/phone";
import type { Locale } from "@/lib/i18n";
import type { OfertaId, TextosFormulario } from "./conteudo";

interface Props {
  locale: Locale;
  recaptchaSiteKey: string | null;
  t: TextosFormulario;
  servicos: { id: OfertaId; nome: string }[];
}

/** No banco e no YESHUA o serviço entra sempre em português, qualquer que seja o idioma do visitante. */
const SERVICO_PT: Record<OfertaId, string> = {
  diagnostico: "Diagnóstico de segurança",
  protecao: "Proteção mensal",
  limpeza: "Limpeza de site invadido",
};

/** Interesse em cibersegurança. Mesmo fluxo do /contato: banco, CAPI, YESHUA e CRM do Voyia. */
export default function FormularioCiberseguranca({ locale, recaptchaSiteKey, t, servicos }: Props) {
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [servico, setServico] = useState<OfertaId | "">("");
  const [documento, setDocumento] = useState("");
  const [enviando, startTransition] = useTransition();
  const brasil = locale === "pt-BR";

  // Os botões de cada serviço são links para #interesse: o clique já deixa o serviço escolhido.
  useEffect(() => {
    function aoClicar(e: MouseEvent) {
      const id = (e.target as Element | null)?.closest?.("[data-servico]")?.getAttribute("data-servico");
      if (id && id in SERVICO_PT) setServico(id as OfertaId);
    }
    document.addEventListener("click", aoClicar);
    return () => document.removeEventListener("click", aoClicar);
  }, []);

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    const f = new FormData(e.currentTarget);
    const v = (n: string) => String(f.get(n) ?? "").trim();
    const nome = v("nome").replace(/\s+/g, " ");
    const email = validateEmail(v("email"));
    // Fora do Brasil o número precisa vir com o código do país; sem ele, viraria um número brasileiro.
    const fone = validatePhone(v("whatsapp"));
    const doc = documento.trim();

    if (nome.split(" ").length < 2) return setErro(t.erros.nome);
    if (brasil ? !validarDocumentoBr(doc) : doc.length > 40) return setErro(t.erros.documento);
    if (!email.ok) return setErro(t.erros.email);
    if (!fone.ok || (!brasil && !v("whatsapp").startsWith("+"))) return setErro(t.erros.whatsapp);
    if (!servico) return setErro(t.erros.servico);

    const mensagem = [`Serviço: ${SERVICO_PT[servico]}`, doc && `${brasil ? "CNPJ/CPF" : "Documento"}: ${doc}`].filter(Boolean).join("\n");

    startTransition(async () => {
      try {
        const token = recaptchaSiteKey ? await executeRecaptcha(recaptchaSiteKey, "contact_form") : null;
        const eventId = newEventId();
        const a = snapshotAttribution();
        const res = await submitContactAction({
          name: nome,
          email: email.normalized!,
          phone: fone.normalized!,
          service: `Cibersegurança — ${SERVICO_PT[servico]}`,
          message: mensagem,
          privacy: f.get("privacy") === "on",
          locale,
          recaptchaToken: token,
          originPage: window.location.pathname,
          metaEventId: eventId,
          externalId: a.externalId,
          fbp: a.fbp,
          fbc: a.fbc,
          fbclid: a.fbclid,
          gclid: a.gclid,
          utm_source: a.utm_source,
          utm_medium: a.utm_medium,
          utm_campaign: a.utm_campaign,
          utm_term: a.utm_term,
          utm_content: a.utm_content,
          eventSourceUrl: a.eventSourceUrl,
        });
        // A action responde em português: nos outros idiomas mostramos o texto da página.
        if (!res.ok) return setErro((brasil && (Object.values(res.fieldErrors ?? {})[0] ?? res.error)) || t.erros.envio);
        setOk(true);
        dispararConversaoGoogle({ eventId, email: email.normalized!, telefone: fone.normalized! });
        void trackClient({
          eventName: "Lead",
          eventId,
          userData: { email: email.normalized!, phone: fone.normalized!, fullName: nome },
          customData: { content_name: "Cibersegurança", content_category: "ciberseguranca", lead_source: "contact_form" },
        });
      } catch {
        setErro(t.erros.envio);
      }
    });
  }

  if (ok) {
    return (
      <div role="status" className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center">
        <p className="text-xl font-semibold text-white">{t.okTitulo}</p>
        <p className="mt-2 text-gray-300">{t.okTexto}</p>
      </div>
    );
  }

  const rotulo = "grid gap-1.5 text-sm font-medium text-gray-200";
  const campo = "w-full rounded-lg border border-gray-600 bg-black/60 px-4 py-3 text-base font-normal text-white focus:border-voyia-blue focus:outline-none focus:ring-2 focus:ring-voyia-blue/50";
  return (
    <form onSubmit={enviar} className="grid gap-5 rounded-2xl border border-gray-700 bg-voyia-gray p-6 text-left sm:grid-cols-2 sm:p-8">
      <label className={rotulo}>
        {t.nome}
        <input name="nome" required maxLength={120} autoComplete="name" className={campo} />
      </label>
      <label className={rotulo}>
        {t.documento}
        <input
          name="documento"
          required={t.documentoObrigatorio}
          maxLength={40}
          autoComplete="off"
          value={documento}
          onChange={(e) => setDocumento(brasil ? maskDocumentoBr(e.target.value) : e.target.value)}
          className={campo}
        />
      </label>
      <label className={rotulo}>
        {t.email}
        <input name="email" type="email" required maxLength={190} autoComplete="email" className={campo} />
      </label>
      <label className={rotulo}>
        {t.whatsapp}
        <input name="whatsapp" type="tel" required maxLength={25} autoComplete="tel" className={campo} />
      </label>
      <label className={`${rotulo} sm:col-span-2`}>
        {t.servico}
        <select name="servico" required value={servico} onChange={(e) => setServico(e.target.value as OfertaId)} className={campo}>
          <option value="" disabled>—</option>
          {servicos.map((s) => <option key={s.id} value={s.id}>{s.nome}</option>)}
        </select>
      </label>
      <label className="flex items-start gap-2 text-sm text-gray-300 sm:col-span-2">
        <input type="checkbox" name="privacy" required className="mt-1" />
        <span>{t.privacidade[0]} <Link href="/privacidade" className="underline">{t.privacidade[1]}</Link> {t.privacidade[2]}</span>
      </label>
      {erro && <p role="alert" className="text-sm text-red-400 sm:col-span-2">{erro}</p>}
      <button type="submit" disabled={enviando} className="rounded-lg bg-voyia-blue px-6 py-3.5 font-bold text-white transition-colors hover:bg-purple-600 disabled:opacity-60 sm:col-span-2">
        {enviando ? t.enviando : t.botao}
      </button>
    </form>
  );
}
