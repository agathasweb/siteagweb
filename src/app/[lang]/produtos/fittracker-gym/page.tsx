import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { buildPageMetadata } from '@/lib/i18n'
import { getRecaptchaSiteKey } from '@/lib/recaptcha'
import RecaptchaProvider from '@/components/RecaptchaProvider'
import CalculadoraPrejuizo from '@/components/produto/CalculadoraPrejuizo'
import JsonLd from '@/components/JsonLd'
import { pageSchemas } from '@/lib/structured-data'
import InteresseFitTracker from '@/components/fittracker/InteresseFitTracker'
import { WHATSAPP_NUMBER } from '@/lib/contact'

/**
 * FitTracker Gym — sistema de gestão (ERP) para academias. Venda só no Brasil: página só em pt-BR.
 * À venda desde 16/12/2026 (decisão do Gutto; antes era pré-lançamento). Sem checkout: a contratação é pelo formulário.
 * Planos decididos pelo Gutto em 14/12/2026: até 300 alunos R$ 249; 301 a 600 R$ 549 com app
 * white-label nas lojas (como o Salomão); acima de 600, orçamento pelo formulário.
 */

const TITULO = 'FitTracker Gym — sistema para academia, a partir de R$ 249/mês | Agathas Web'
const DESCRICAO =
  'Sistema de gestão para academias: alunos, planos, contratos, cobrança pelo WhatsApp, renovações e trancamento numa tela simples. R$ 249/mês até 300 alunos; R$ 549/mês até 600 alunos com app próprio da academia nas lojas.'

export async function generateMetadata({ params }: PageProps<'/[lang]/produtos/fittracker-gym'>): Promise<Metadata> {
  const { lang } = await params
  if (lang !== 'pt-BR') return {}
  const meta = buildPageMetadata({ lang, path: '/produtos/fittracker-gym', title: TITULO, description: DESCRICAO })
  return { ...meta, alternates: { canonical: meta.alternates?.canonical } }
}

const PRONTO = [
  ['Alunos', 'Cadastro rápido no balcão e perfil completo: contrato, parcelas, frequência de pagamento e histórico.'],
  ['Planos e modalidades', 'Mensal recorrente, por período (trimestral, semestral, anual) ou pacote de aulas.'],
  ['Venda e contrato', 'Contrato com parcelas gerado na hora, recebimento no balcão e estorno com registro.'],
  ['Trancar e cancelar', 'Trancamento com nova data de vencimento e cancelamento com multa de fidelidade calculada.'],
  ['Renovações e cobrança', 'Lista de quem vence nos próximos 30 dias e de quem está em atraso, com botão de WhatsApp e mensagem pronta.'],
  ['Mensalidade automática', 'As parcelas dos planos recorrentes são geradas sozinhas, todo mês.'],
  ['Aulas coletivas', 'Grade de aulas com reserva de vaga, fila de espera, presença e aviso por WhatsApp quando a aula é cancelada.'],
  ['Cartão recorrente', 'Link de pagamento e cobrança recorrente no cartão pela conta ASAAS da academia, com baixa automática.'],
  ['Experimental e diária', 'Registro de aula experimental e diária, com acompanhamento de quem virou aluno.'],
  ['Números do dia', 'A tela inicial mostra o que entrou, o que venceu e o que fazer agora.'],
  ['Equipe com papéis', 'Dono, gerente, recepção, professor e financeiro, cada um vê só o que precisa.'],
]

const EM_BREVE = [
  'Check-in de aplicativos de benefício corporativo',
  'Treinos montados pelo professor direto no app do aluno',
  'Avaliação física com histórico e reavaliação',
  'Nota fiscal a partir do recebimento',
  'Venda de planos on-line',
]

const PLANOS = [
  {
    nome: 'Essencial',
    faixa: 'Até 300 alunos',
    preco: 'R$ 249',
    detalhe: 'por mês',
    itens: ['Todo o sistema de gestão', 'Cobrança e renovações pelo WhatsApp', 'Usuários para a equipe com papéis', 'Suporte em português'],
    destaque: false,
  },
  {
    nome: 'Pro com app próprio',
    faixa: 'De 301 a 600 alunos',
    preco: 'R$ 549',
    detalhe: 'por mês',
    itens: ['Tudo do Essencial', 'App com o nome e a marca da academia na Google Play e na App Store (white-label)', 'Suporte em português'],
    destaque: true,
  },
  {
    nome: 'Rede',
    faixa: 'Acima de 600 alunos',
    preco: 'Sob orçamento',
    detalhe: 'envie o formulário',
    itens: ['Tudo do Pro', 'Várias unidades', 'Proposta conforme a operação'],
    destaque: false,
  },
]

const FAQ: { q: string; a: string }[] = [
  { q: 'O FitTracker Gym já está disponível?', a: 'Sim. A contratação é feita com a equipe da Agathas Web: envie o formulário desta página ou chame no WhatsApp, e combinamos a implantação na sua academia.' },
  { q: 'Quanto custa o FitTracker Gym?', a: 'R$ 249 por mês para academias com até 300 alunos e R$ 549 por mês de 301 a 600 alunos, já com o app da academia nas lojas. Acima de 600 alunos, o valor sai de um orçamento.' },
  { q: 'Como funciona o app com a marca da academia?', a: 'No plano Pro, a academia ganha um aplicativo próprio, com o nome e a logo dela, publicado na Google Play e na App Store, no mesmo modelo do app escolar Salomão, também da Agathas Web.' },
  { q: 'E se a academia passar de 300 alunos?', a: 'Ela passa para o plano Pro, de 301 a 600 alunos, que inclui o app próprio. Acima de 600, a proposta é feita sob medida.' },
  { q: 'Dá para atender o WhatsApp da academia com IA?', a: 'Sim, com o Voyia, a plataforma de WhatsApp com API Oficial da Agathas Web, contratada à parte. A IA responde dúvidas, mostra horários e agenda aula experimental.' },
  { q: 'Tenho mais de uma unidade. Funciona?', a: 'Sim. Cada academia tem os dados isolados. Para redes, envie o formulário com o número de unidades e de alunos para receber a proposta.' },
]

export default async function FitTrackerGymPage({ params }: PageProps<'/[lang]/produtos/fittracker-gym'>) {
  const { lang } = await params
  if (lang !== 'pt-BR') notFound()
  const recaptcha = getRecaptchaSiteKey()
  const botao = 'inline-block rounded-lg bg-voyia-blue px-6 py-3.5 text-center font-bold text-white hover:opacity-90'
  const whats = `https://api.whatsapp.com/send?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent('Quero conhecer o FitTracker Gym')}`

  return (
    <main id="main-content" role="main" className="bg-black text-white">
      <JsonLd data={pageSchemas({
        lang, path: '/produtos/fittracker-gym', title: 'FitTracker Gym — Sistema de gestão para academias', description: DESCRICAO,
        kind: 'SoftwareApplication', faq: FAQ,
        offers: [
          { name: 'Essencial (até 300 alunos)', price: 249 },
          { name: 'Pro com app próprio (301 a 600 alunos)', price: 549 },
        ],
      })} />
      <RecaptchaProvider siteKey={recaptcha} />

      <section className="py-24">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <Image src="/assets/fittracker_icone.webp" alt="Logo do FitTracker Gym" width={96} height={96} priority className="mx-auto mb-6 h-24 w-24" />
          <p className="text-sm font-semibold uppercase tracking-wide text-voyia-blue">Sistema para academia</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-6xl">FitTracker Gym</h1>
          <p className="mx-auto mt-6 max-w-3xl text-xl text-gray-300">
            Alunos, planos, contratos, cobrança pelo WhatsApp e renovações numa tela que responde a pergunta do dia: <strong className="text-white">o que eu faço agora?</strong>
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="#interesse" className={botao}>Quero na minha academia</a>
            <a href="#planos" className="rounded-lg border border-white/30 px-6 py-3.5 font-semibold hover:border-white">Ver planos e preços</a>
          </div>
          <p className="mt-4 text-sm text-gray-500">A partir de R$ 249/mês · da Agathas Web, no mercado de software desde 2008</p>
        </div>
      </section>

      <section className="border-t border-gray-800 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-3xl font-bold">O que o sistema faz</h2>
          <p className="mt-3 max-w-3xl text-gray-400">Feito a partir do uso real das academias: só o que a recepção, o financeiro e o dono usam todo dia.</p>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {PRONTO.map(([t, d]) => (
              <div key={t} className="rounded-xl border border-gray-800 bg-voyia-gray/40 p-6">
                <h3 className="font-semibold text-white">{t}</h3>
                <p className="mt-2 text-sm text-gray-400">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-gray-800 py-20">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold">App com a marca da sua academia</h2>
            <p className="mt-4 text-gray-300">
              No plano Pro, a academia ganha um aplicativo próprio, com o nome e a logo dela, publicado na Google Play e na App Store. É o mesmo modelo do <Link href="/produtos/salomao" className="underline">Salomão</Link>, o app escolar da Agathas Web.
            </p>
            <p className="mt-4 text-gray-300">
              Para o WhatsApp, o <Link href="/produtos/voyia" className="underline">Voyia</Link> coloca uma IA para responder o aluno na hora: tira dúvidas, mostra horários e agenda aula experimental, pela API Oficial da Meta.
            </p>
          </div>
          <div>
            <h2 className="text-3xl font-bold">Próximas novidades</h2>
            <ul className="mt-4 space-y-2 text-gray-300">
              {EM_BREVE.map((i) => <li key={i} className="flex gap-2"><span className="text-voyia-blue">→</span>{i}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <CalculadoraPrejuizo produto="fittracker" acao={<a href="#interesse" className={botao}>Quero na minha academia</a>} />

      <section id="planos" className="scroll-mt-24 border-t border-gray-800 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="text-center text-3xl font-bold">Planos</h2>
          <p className="mt-3 text-center text-gray-400">Preço fixo por faixa de alunos ativos, em reais.</p>
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {PLANOS.map((p) => (
              <div key={p.nome} className={`flex flex-col rounded-2xl border p-8 ${p.destaque ? 'border-voyia-blue bg-voyia-blue/10' : 'border-gray-800 bg-voyia-gray/40'}`}>
                <p className="text-sm font-semibold uppercase tracking-wide text-voyia-blue">{p.faixa}</p>
                <h3 className="mt-2 text-2xl font-bold">{p.nome}</h3>
                <p className="mt-4"><span className="text-4xl font-bold">{p.preco}</span> <span className="text-gray-400">{p.detalhe}</span></p>
                <ul className="mt-6 flex-1 space-y-2 text-sm text-gray-300">
                  {p.itens.map((i) => <li key={i} className="flex gap-2"><span className="text-voyia-blue">✓</span>{i}</li>)}
                </ul>
                <a href="#interesse" className={`${botao} mt-8`}>{p.preco === 'Sob orçamento' ? 'Pedir orçamento' : 'Contratar'}</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="interesse" className="scroll-mt-24 border-t border-gray-800 py-20">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl font-bold">Leve o FitTracker Gym para a sua academia</h2>
          <p className="mt-3 text-gray-400">Conte um pouco da sua academia e a nossa equipe fala com você para contratar e implantar. Acima de 600 alunos, é por aqui que sai o orçamento.</p>
          <div className="mt-8"><InteresseFitTracker recaptchaSiteKey={recaptcha} /></div>
          <p className="mt-6 text-center text-sm text-gray-500">Prefere conversar? <a href={whats} className="underline">Chame a Agathas Web no WhatsApp</a>.</p>
        </div>
      </section>

      <section className="border-t border-gray-800 py-20">
        <div className="mx-auto max-w-3xl px-6">
          <h2 className="text-3xl font-bold">Perguntas frequentes</h2>
          <div className="mt-8 space-y-4">
            {FAQ.map((f) => (
              <details key={f.q} className="rounded-xl border border-gray-800 bg-voyia-gray/40 p-5">
                <summary className="cursor-pointer font-semibold">{f.q}</summary>
                <p className="mt-3 text-gray-300">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}
