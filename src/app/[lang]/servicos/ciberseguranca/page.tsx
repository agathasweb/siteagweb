import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale, buildPageMetadata } from "@/lib/i18n";
import { getDictionary } from "../../dictionaries";
import { getRecaptchaSiteKey } from "@/lib/recaptcha";
import JsonLd from "@/components/JsonLd";
import { pageSchemas } from "@/lib/structured-data";
import { CONTEUDO } from "./conteudo";
import FormularioCiberseguranca from "./FormularioCiberseguranca";

const PATH = "/servicos/ciberseguranca";

const BTN =
  "inline-flex items-center justify-center gap-2 bg-voyia-blue hover:bg-purple-600 text-white px-7 py-3.5 rounded-lg font-bold transition-colors text-base";

export async function generateMetadata({ params }: PageProps<"/[lang]/servicos/ciberseguranca">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { title, description } = (await getDictionary(lang)).services.ciberseguranca.metadata;
  return buildPageMetadata({ lang, path: PATH, title, description });
}

export default async function CibersegurancaPage({ params }: PageProps<"/[lang]/servicos/ciberseguranca">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const { title, description } = (await getDictionary(lang)).services.ciberseguranca.metadata;
  const c = CONTEUDO[lang];

  return (
    <main id="main-content" role="main">
      <JsonLd data={pageSchemas({ lang, path: PATH, title, description, kind: "Service", faq: c.faq.itens })} />

      <section className="relative overflow-hidden bg-black py-20 sm:py-28">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-black to-black" />
        <div className="relative mx-auto max-w-7xl px-6 lg:px-8">
          <h1 className="max-w-4xl text-4xl font-bold tracking-tight text-white text-balance sm:text-5xl lg:text-6xl">
            {c.hero.antes} <span className="text-voyia-blue">{c.hero.destaque}</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-300">
            {c.hero.texto}
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <a href="#interesse" className={BTN}>{c.hero.cta}</a>
            <a href="#limpeza" className="px-2 py-3 text-center font-semibold text-purple-300 underline underline-offset-4 hover:text-white">
              {c.hero.ctaLimpeza}
            </a>
          </div>
        </div>
      </section>

      <section className="bg-voyia-dark py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-[1fr_1.6fr] lg:px-8">
          <div>
            <h2 className="text-3xl font-bold text-white text-balance sm:text-4xl">{c.sinais.titulo}</h2>
            <p className="mt-4 text-lg text-gray-300">{c.sinais.texto}</p>
          </div>
          <ul className="divide-y divide-gray-700 border-y border-gray-700">
            {c.sinais.itens.map((s) => (
              <li key={s} className="py-4 text-lg text-gray-200">{s}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-black py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">{c.ofertas.titulo}</h2>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {c.ofertas.itens.map((o) => (
              <article key={o.id} id={o.id} className="flex scroll-mt-28 flex-col rounded-2xl border border-gray-700 bg-voyia-gray p-7">
                <p className="text-sm font-semibold text-purple-300">{o.quando}</p>
                <h3 className="mt-2 text-2xl font-bold text-white">{o.nome}</h3>
                <p className="mt-3 text-gray-300">{o.texto}</p>
                <ul className="mb-8 mt-5 list-disc space-y-2 pl-5 text-gray-300 marker:text-purple-400">
                  {o.itens.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
                <div className="mt-auto">
                  <a href="#interesse" data-servico={o.id} className={`${BTN} w-full text-center`}>{o.cta}</a>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-voyia-dark py-20">
        <div className="mx-auto max-w-5xl px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">{c.verificamos.titulo}</h2>
          <dl className="mt-8 divide-y divide-gray-700 border-y border-gray-700">
            {c.verificamos.itens.map(([area, oQue]) => (
              <div key={area} className="grid gap-1 py-5 sm:grid-cols-[14rem_1fr] sm:gap-6">
                <dt className="text-lg font-semibold text-white">{area}</dt>
                <dd className="text-gray-300">{oQue}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-black py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">{c.passos.titulo}</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {c.passos.itens.map(([titulo, texto], i) => (
              <li key={titulo} className="border-t-2 border-purple-500 pt-5">
                <h3 className="text-lg font-semibold text-white">{i + 1}. {titulo}</h3>
                <p className="mt-2 text-gray-300">{texto}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-voyia-dark py-20">
        <div className="mx-auto max-w-4xl px-6 lg:px-8">
          <h2 className="mb-8 text-3xl font-bold text-white sm:text-4xl">{c.faq.titulo}</h2>
          <div className="space-y-4">
            {c.faq.itens.map((f) => (
              <details key={f.q} className="group overflow-hidden rounded-xl border border-gray-700 bg-voyia-gray">
                <summary className="flex cursor-pointer list-none items-center justify-between px-6 py-5 font-semibold text-white hover:bg-black/20">
                  <span>{f.q}</span>
                  <span aria-hidden="true" className="ml-4 text-2xl leading-none text-purple-400 transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="px-6 pb-5 leading-relaxed text-gray-300">{f.a}</p>
              </details>
            ))}
          </div>
          <p className="mt-8 text-gray-300">
            {c.veja.consultoria[0]} <Link href="/servicos/consultoria" className="text-purple-300 underline underline-offset-4 hover:text-white">{c.veja.consultoria[1]}</Link>.{" "}
            {c.veja.hospedagem[0]} <Link href="/produtos/hospedagem-gerenciada" className="text-purple-300 underline underline-offset-4 hover:text-white">{c.veja.hospedagem[1]}</Link>.
          </p>
        </div>
      </section>

      <section id="interesse" className="scroll-mt-20 bg-black py-20">
        <div className="mx-auto max-w-3xl px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white text-balance sm:text-4xl">{c.interesse.titulo}</h2>
          <p className="mb-8 mt-4 text-lg text-gray-300">{c.interesse.texto}</p>
          <FormularioCiberseguranca
            locale={lang}
            recaptchaSiteKey={getRecaptchaSiteKey()}
            t={c.form}
            servicos={c.ofertas.itens.map(({ id, nome }) => ({ id, nome }))}
          />
        </div>
      </section>
    </main>
  );
}
