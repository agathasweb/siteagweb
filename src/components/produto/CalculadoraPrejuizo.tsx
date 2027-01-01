'use client'

import { useId, useState, type ReactNode } from 'react'
import { CALCULADORAS, type ConfigCalculadora, type ProdutoCalculadora } from '@/lib/calculadora-prejuizo'

const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

/** Calculadora do custo do problema com os números do visitante. Roda só no navegador: nada é enviado nem guardado. */
export default function CalculadoraPrejuizo({ produto, claro = false, acao }: { produto: ProdutoCalculadora; claro?: boolean; acao?: ReactNode }) {
  const c: ConfigCalculadora = CALCULADORAS[produto]
  const base = useId()
  const [v, setV] = useState<Record<string, number>>(() => Object.fromEntries(c.campos.map((f) => [f.id, f.inicial])))
  const total = c.conta(v)
  const t = claro
    ? { fundo: 'bg-slate-50 text-slate-900', texto: 'text-slate-600', caixa: 'border-slate-200 bg-white', rotulo: 'text-slate-700', valor: 'text-slate-900', num: 'text-slate-900', fraco: 'text-slate-500', marca: 'accent-slate-900', ok: 'text-emerald-600' }
    : { fundo: 'border-t border-gray-800 bg-black text-white', texto: 'text-gray-300', caixa: 'border-gray-800 bg-voyia-gray/40', rotulo: 'text-gray-300', valor: 'text-white', num: 'text-white', fraco: 'text-gray-400', marca: 'accent-white', ok: 'text-green-400' }

  return (
    <section id="calculadora" aria-labelledby={`${base}-t`} className={`scroll-mt-24 py-20 ${t.fundo}`}>
      <div className="mx-auto max-w-6xl px-6">
        <div className="mx-auto max-w-3xl text-center">
          <h2 id={`${base}-t`} className="text-3xl font-bold tracking-tight sm:text-4xl">{c.titulo}</h2>
          <p className={`mt-4 text-lg ${t.texto}`}>{c.texto}</p>
        </div>
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          <div className={`space-y-7 rounded-2xl border p-6 sm:p-8 ${t.caixa}`}>
            {c.campos.map((f) => (
              <div key={f.id}>
                <div className="flex items-baseline justify-between gap-4">
                  <label htmlFor={`${base}-${f.id}`} className={`text-sm font-medium ${t.rotulo}`}>{f.rotulo}</label>
                  <output htmlFor={`${base}-${f.id}`} className={`shrink-0 text-lg font-bold tabular-nums ${t.valor}`}>
                    {f.moeda ? reais(v[f.id]) : v[f.id].toLocaleString('pt-BR') + (f.sufixo ?? '')}
                  </output>
                </div>
                <input
                  id={`${base}-${f.id}`} type="range" min={f.min} max={f.max} step={f.passo} value={v[f.id]}
                  onChange={(e) => setV((a) => ({ ...a, [f.id]: Number(e.target.value) }))}
                  className={`mt-3 h-8 w-full cursor-pointer ${t.marca}`}
                />
              </div>
            ))}
            <p className={`text-xs ${t.fraco}`}>Os valores iniciais são só um exemplo: troque pelos seus. Nada do que você coloca aqui é enviado ou guardado.</p>
          </div>
          <div className={`flex flex-col rounded-2xl border p-6 sm:p-8 ${t.caixa}`}>
            <div aria-live="polite">
              <p className={`break-words text-4xl font-bold tabular-nums sm:text-5xl ${t.num}`}>{reais(total)}</p>
              <p className={`mt-2 ${t.texto}`}>{c.rotuloResultado}</p>
              {c.anual && <p className={`mt-1 font-semibold ${t.valor}`}>{reais(total * 12)} em 12 meses</p>}
            </div>
            <p className={`mt-3 text-xs ${t.fraco}`}>{c.explica} É o tamanho do problema, não uma promessa de resultado.</p>
            <h3 className="mt-7 font-semibold">{c.comoAjudaTitulo}</h3>
            <ul className={`mt-3 space-y-2 text-sm ${t.texto}`}>
              {c.comoAjuda.map((x) => <li key={x} className="flex gap-2"><span aria-hidden="true" className={t.ok}>✓</span>{x}</li>)}
            </ul>
            {acao && <div className="mt-8 flex flex-col gap-3 sm:flex-row lg:mt-auto lg:pt-8">{acao}</div>}
          </div>
        </div>
      </div>
    </section>
  )
}
