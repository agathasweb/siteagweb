"use client";

import { useState, useTransition } from "react";
import { submitContactAction } from "@/app/[lang]/contato/actions";
import { executeRecaptcha } from "@/components/RecaptchaProvider";
import { trackClient } from "@/lib/meta/track-client";
import { newEventId } from "@/lib/meta/event-id";
import { snapshotAttribution } from "@/lib/meta/attribution";
import { dispararConversaoGoogle } from "@/lib/google/conversion";

/**
 * Formulário de contratação do FitTracker Gym (e de orçamento acima de 600 alunos).
 * Vira lead no mesmo fluxo do /contato (reCAPTCHA, banco, CAPI), com o serviço "FitTracker Gym".
 */
export const FAIXAS = ["Até 300 alunos", "De 301 a 600 alunos", "Acima de 600 alunos"] as const;

export default function InteresseFitTracker({ recaptchaSiteKey }: { recaptchaSiteKey: string | null }) {
  const [erro, setErro] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [enviando, startTransition] = useTransition();

  function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    const f = new FormData(e.currentTarget);
    const academia = String(f.get("academia") ?? "").trim();
    const cidade = String(f.get("cidade") ?? "").trim();
    const faixa = String(f.get("faixa") ?? "");
    const unidades = String(f.get("unidades") ?? "").trim();
    const obs = String(f.get("mensagem") ?? "").trim();
    if (!academia || !faixa) return setErro("Informe o nome da academia e a quantidade de alunos.");
    const mensagem = [
      `Academia: ${academia}`,
      cidade && `Cidade: ${cidade}`,
      `Alunos: ${faixa}`,
      unidades && `Unidades: ${unidades}`,
      obs && `Mensagem: ${obs}`,
    ].filter(Boolean).join("\n");

    startTransition(async () => {
      const token = recaptchaSiteKey ? await executeRecaptcha(recaptchaSiteKey, "contact_form") : null;
      const eventId = newEventId();
      const a = snapshotAttribution();
      const res = await submitContactAction({
        name: String(f.get("nome") ?? ""),
        email: String(f.get("email") ?? ""),
        phone: String(f.get("whatsapp") ?? ""),
        service: faixa === FAIXAS[2] ? "FitTracker Gym — orçamento (acima de 600 alunos)" : "FitTracker Gym — interesse",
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
      // Google Ads: sem este disparo a campanha não sabe quais cliques viraram interesse.
      dispararConversaoGoogle({
        eventId,
        email: String(f.get("email") ?? ""),
        telefone: String(f.get("whatsapp") ?? ""),
      });
      void trackClient({
        eventName: "Lead",
        eventId,
        userData: { email: String(f.get("email") ?? ""), phone: String(f.get("whatsapp") ?? ""), fullName: String(f.get("nome") ?? "") },
        customData: { content_name: "FitTracker Gym", content_category: "fittracker", lead_source: "contact_form" },
      });
      setOk(true);
    });
  }

  if (ok) {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-8 text-center">
        <p className="text-xl font-semibold text-white">Recebemos o seu pedido!</p>
        <p className="mt-2 text-gray-300">A equipe da Agathas Web vai falar com você pelo WhatsApp ou e-mail informado para combinar a contratação.</p>
      </div>
    );
  }

  const campo = "w-full rounded-lg border border-gray-700 bg-black/60 px-4 py-3 text-white placeholder-gray-500 focus:border-voyia-blue focus:outline-none";
  return (
    <form onSubmit={enviar} className="grid gap-4 sm:grid-cols-2">
      <input name="nome" required placeholder="Seu nome" className={campo} autoComplete="name" />
      <input name="email" type="email" required placeholder="E-mail" className={campo} autoComplete="email" />
      <input name="whatsapp" required placeholder="WhatsApp com DDD" className={campo} autoComplete="tel" inputMode="tel" />
      <input name="academia" required placeholder="Nome da academia" className={campo} />
      <input name="cidade" placeholder="Cidade / UF" className={campo} />
      <select name="faixa" required defaultValue="" className={campo}>
        <option value="" disabled>Quantos alunos ativos?</option>
        {FAIXAS.map((f) => <option key={f} value={f}>{f}</option>)}
      </select>
      <input name="unidades" placeholder="Quantas unidades? (opcional)" className={`${campo} sm:col-span-2`} />
      <textarea name="mensagem" rows={3} placeholder="Qual sistema usa hoje e o que mais precisa resolver? (opcional)" className={`${campo} sm:col-span-2`} />
      <label className="flex items-start gap-2 text-sm text-gray-400 sm:col-span-2">
        <input type="checkbox" name="privacy" required className="mt-1" />
        <span>Concordo com a <a href="/privacidade" className="underline">política de privacidade</a> e com o contato da Agathas Web.</span>
      </label>
      {erro && <p className="text-sm text-red-400 sm:col-span-2">{erro}</p>}
      <button type="submit" disabled={enviando} className="rounded-lg bg-voyia-blue px-6 py-3.5 font-bold text-white hover:opacity-90 disabled:opacity-60 sm:col-span-2">
        {enviando ? "Enviando…" : "Quero o FitTracker Gym na minha academia"}
      </button>
    </form>
  );
}
