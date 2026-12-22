"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { submitContactAction } from "@/app/[lang]/contato/actions";
import { executeRecaptcha } from "@/components/RecaptchaProvider";
import { trackClient } from "@/lib/meta/track-client";
import { newEventId } from "@/lib/meta/event-id";
import { pixelsDaPagina, trackPixelCustomSingle } from "@/lib/meta/pixel";
import { snapshotAttribution } from "@/lib/meta/attribution";
import { dispararConversaoGoogle } from "@/lib/google/conversion";

export interface CampoInteresse {
  nome: string;
  /** Rótulo na mensagem do lead ("Escritório: ..."). */
  rotulo: string;
  placeholder: string;
  obrigatorio?: boolean;
  opcoes?: string[];
}

interface Props {
  recaptchaSiteKey: string | null;
  produto: string;
  categoria: string;
  campos: CampoInteresse[];
  dica: string;
  botao: string;
}

/**
 * Formulário de interesse de produto ainda sem preço público (Abdom, Balsamo Clinic).
 * Mesmo fluxo do /contato: banco, CAPI, YESHUA (primeiro contato por WhatsApp) e CRM do Voyia, com a
 * etiqueta do produto. Quem decide o produto é a página (ver @/lib/produto-do-lead).
 */
export default function FormularioInteresse({ recaptchaSiteKey, produto, categoria, campos, dica, botao }: Props) {
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [enviando, startTransition] = useTransition();
  const comecou = useRef(false);

  /** Passo do funil entre ver a página e enviar: tocou no primeiro campo. Uma vez por visita. */
  function aoComecar() {
    if (comecou.current) return;
    comecou.current = true;
    const id = newEventId();
    for (const pixel of pixelsDaPagina() ?? []) trackPixelCustomSingle(pixel, "ComecouFormulario", id, { content_name: produto, content_category: categoria });
  }

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    const f = new FormData(e.currentTarget);
    const v = (n: string) => String(f.get(n) ?? "").trim();
    const digitos = v("whatsapp").replace(/\D/g, "");
    if (digitos.length < 10 || digitos.length > 13) return setErro("Informe o WhatsApp com DDD.");
    if (campos.some((c) => c.obrigatorio && !v(c.nome))) return setErro("Preencha os campos obrigatórios.");
    const mensagem = [
      ...campos.map((c) => v(c.nome) && `${c.rotulo}: ${v(c.nome)}`),
      v("mensagem") && `Mensagem: ${v("mensagem")}`,
    ].filter(Boolean).join("\n");

    startTransition(async () => {
      const token = recaptchaSiteKey ? await executeRecaptcha(recaptchaSiteKey, "contact_form") : null;
      const eventId = newEventId();
      const a = snapshotAttribution();
      const res = await submitContactAction({
        name: v("nome"),
        email: v("email"),
        phone: v("whatsapp"),
        service: `${produto} — interesse`,
        message: mensagem,
        privacy: f.get("privacy") === "on",
        locale: "pt-BR",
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
      if (!res.ok) {
        setErro(Object.values(res.fieldErrors ?? {})[0] ?? res.error ?? "Não foi possível enviar.");
        return;
      }
      dispararConversaoGoogle({ eventId, email: v("email"), telefone: v("whatsapp") });
      void trackClient({
        eventName: "Lead",
        eventId,
        userData: { email: v("email"), phone: v("whatsapp"), fullName: v("nome") },
        customData: { content_name: produto, content_category: categoria, lead_source: "contact_form" },
      });
      setOk(true);
    });
  }

  if (ok) {
    return (
      <div role="status" className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center">
        <p className="text-xl font-semibold text-white">Recebemos o seu interesse!</p>
        <p className="mt-2 text-gray-300">A equipe da Agathas Web vai falar com você pelo WhatsApp informado.</p>
      </div>
    );
  }

  const campo = "w-full rounded-lg border border-gray-700 bg-black/60 px-4 py-3 text-white placeholder-gray-500 focus:border-voyia-blue focus:outline-none";
  return (
    <form onSubmit={enviar} onFocus={aoComecar} className="grid gap-4 sm:grid-cols-2">
      <input name="nome" required aria-label="Seu nome" placeholder="Seu nome" className={campo} autoComplete="name" />
      <input name="email" type="email" required aria-label="E-mail" placeholder="E-mail" className={campo} autoComplete="email" />
      <input name="whatsapp" type="tel" required aria-label="WhatsApp com DDD" placeholder="WhatsApp com DDD" className={campo} autoComplete="tel" />
      {campos.map((c) => c.opcoes ? (
        <select key={c.nome} name={c.nome} required={c.obrigatorio} defaultValue="" aria-label={c.placeholder} className={campo}>
          <option value="" disabled>{c.placeholder}</option>
          {c.opcoes.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input key={c.nome} name={c.nome} required={c.obrigatorio} aria-label={c.placeholder} placeholder={c.placeholder} className={campo} />
      ))}
      <textarea name="mensagem" rows={3} aria-label={dica} placeholder={dica} className={`${campo} sm:col-span-2`} />
      <label className="flex items-start gap-2 text-sm text-gray-400 sm:col-span-2">
        <input type="checkbox" name="privacy" required className="mt-1" />
        <span>Concordo com a <Link href="/privacidade" className="underline">política de privacidade</Link> e com o contato da Agathas Web pelo WhatsApp.</span>
      </label>
      {erro && <p role="alert" className="text-sm text-red-400 sm:col-span-2">{erro}</p>}
      <button type="submit" disabled={enviando} className="rounded-lg bg-voyia-blue px-6 py-3.5 font-bold text-white hover:opacity-90 disabled:opacity-60 sm:col-span-2">
        {enviando ? "Enviando…" : botao}
      </button>
    </form>
  );
}
