import Image from "next/image";
import { getRecaptchaSiteKey } from "@/lib/recaptcha";
import RecaptchaProvider from "@/components/RecaptchaProvider";
import CalculadoraPrejuizo from "@/components/produto/CalculadoraPrejuizo";
import type { ProdutoCalculadora } from "@/lib/calculadora-prejuizo";
import JsonLd from "@/components/JsonLd";
import { pageSchemas } from "@/lib/structured-data";
import { buildWhatsAppUrl } from "@/lib/contact";
import FormularioInteresse, { type CampoInteresse } from "@/components/produto/FormularioInteresse";

interface Tela { src: string; w: number; h: number; alt: string }

export interface ProdutoInteresse {
  nome: string;
  categoria: string;
  calculadora: ProdutoCalculadora;
  path: string;
  tituloSchema: string;
  descricao: string;
  site: string;
  logo: { src: string; w: number; h: number };
  sobretitulo: string;
  titulo: string;
  lead: string;
  capa: Tela;
  recursosTitulo: string;
  recursos: [string, string][];
  destaques: { titulo: string; texto: string; itens: string[]; tela: Tela }[];
  segurancaTitulo: string;
  seguranca: [string, string][];
  faq: { q: string; a: string }[];
  formTitulo: string;
  formTexto: string;
  campos: CampoInteresse[];
  dica: string;
  botao: string;
}

/** Página de produto sem preço público: apresenta, mostra telas reais e recolhe o interesse. Só pt-BR. */
export default function PaginaInteresse({ p }: { p: ProdutoInteresse }) {
  const recaptcha = getRecaptchaSiteKey();
  const secundario = "rounded-lg border border-white/30 px-6 py-3.5 text-center font-semibold hover:border-white";
  const dominio = p.site.replace("https://", "");

  return (
    <main id="main-content" role="main" className="bg-black text-white">
      <JsonLd data={pageSchemas({
        lang: "pt-BR", path: p.path, title: p.tituloSchema, description: p.descricao,
        kind: "SoftwareApplication", operatingSystem: "Web", faq: p.faq,
      })} />
      <RecaptchaProvider siteKey={recaptcha} />

      <section className="py-24">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <Image src={p.logo.src} alt={`Logo do ${p.nome}`} width={p.logo.w} height={p.logo.h} priority className="mx-auto mb-8 h-20 w-auto max-w-full object-contain" />
          <p className="text-sm font-semibold uppercase tracking-wide text-voyia-blue">{p.sobretitulo}</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">{p.titulo}</h1>
          <p className="mx-auto mt-6 max-w-3xl text-xl text-gray-300">{p.lead}</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="#interesse" className="rounded-lg bg-voyia-blue px-6 py-3.5 text-center font-bold text-white hover:opacity-90">Tenho interesse</a>
            <a href={p.site} target="_blank" rel="noopener" className={secundario}>Visitar {dominio}</a>
          </div>
        </div>
        <div className="mx-auto mt-16 max-w-5xl px-6">
          <Image src={p.capa.src} alt={p.capa.alt} width={p.capa.w} height={p.capa.h} priority sizes="(min-width: 1024px) 976px, 100vw" className="h-auto w-full rounded-2xl border border-gray-800" />
          <p className="mt-3 text-center text-sm text-gray-500">Tela real do sistema, com dados fictícios.</p>
        </div>
      </section>

      <section className="border-t border-gray-800 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-bold">{p.recursosTitulo}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {p.recursos.map(([t, d]) => (
              <div key={t} className="rounded-xl border border-gray-800 bg-voyia-gray/40 p-6">
                <h3 className="font-semibold text-white">{t}</h3>
                <p className="mt-2 text-sm text-gray-400">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CalculadoraPrejuizo
        produto={p.calculadora}
        acao={<a href="#interesse" className="rounded-lg bg-voyia-blue px-6 py-3.5 text-center font-bold text-white hover:opacity-90">Tenho interesse</a>}
      />

      {p.destaques.map((d, i) => (
        <section key={d.titulo} className="border-t border-gray-800 py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-2">
            <div className={i % 2 ? "lg:order-2" : ""}>
              <h2 className="text-3xl font-bold">{d.titulo}</h2>
              <p className="mt-4 text-gray-300">{d.texto}</p>
              <ul className="mt-6 space-y-2 text-gray-300">
                {d.itens.map((it) => <li key={it} className="flex gap-2"><span className="text-voyia-blue">✓</span>{it}</li>)}
              </ul>
            </div>
            <Image src={d.tela.src} alt={d.tela.alt} width={d.tela.w} height={d.tela.h} sizes="(min-width: 1024px) 560px, 100vw" className="mx-auto h-auto max-h-[560px] w-auto max-w-full rounded-2xl border border-gray-800" />
          </div>
        </section>
      ))}

      <section className="border-t border-gray-800 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-bold">{p.segurancaTitulo}</h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {p.seguranca.map(([t, d]) => (
              <div key={t} className="rounded-xl border border-gray-800 bg-voyia-gray/40 p-6">
                <h3 className="font-semibold text-white">{t}</h3>
                <p className="mt-2 text-sm text-gray-400">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="interesse" className="scroll-mt-24 border-t border-gray-800 py-20">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl font-bold">{p.formTitulo}</h2>
          <p className="mt-3 text-gray-400">{p.formTexto}</p>
          <div className="mt-8">
            <FormularioInteresse recaptchaSiteKey={recaptcha} produto={p.nome} categoria={p.categoria} campos={p.campos} dica={p.dica} botao={p.botao} />
          </div>
          <p className="mt-6 text-center text-sm text-gray-500">Prefere conversar? <a href={buildWhatsAppUrl(`Quero conhecer o ${p.nome}`)} className="underline">Chame a Agathas Web no WhatsApp</a>.</p>
        </div>
      </section>

      <section className="border-t border-gray-800 py-20">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl font-bold">Perguntas frequentes</h2>
          <div className="mt-8 space-y-4">
            {p.faq.map((f) => (
              <details key={f.q} className="rounded-xl border border-gray-800 bg-voyia-gray/40 p-5">
                <summary className="cursor-pointer font-semibold">{f.q}</summary>
                <p className="mt-3 text-gray-300">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
