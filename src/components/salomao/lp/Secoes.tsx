import type { ReactNode } from 'react'
import { Celular, Tela } from './Molduras'
import s from './lp.module.css'
import appAluno from './img/app-aluno.webp'
import appLanches from './img/app-lanches.webp'
import appTarefas from './img/app-tarefas.webp'
import appBoletim from './img/app-boletim.webp'
import tvPortaria from './img/tv-portaria.webp'
import escolaCantina from './img/escola-cantina.webp'
import escolaFinanceiro from './img/escola-financeiro.webp'
import escolaAlunos from './img/escola-alunos.webp'

/**
 * Seções das páginas de venda do Salomão (produto + landings). Prints reais da escola de demonstração
 * (nomes fictícios). Imagens com import estático: tamanho fixo (sem pulo de layout), blur enquanto carrega,
 * WebP/AVIF no tamanho do aparelho; só a primeira dobra carrega com prioridade.
 */

const AZUL = '#1f2a44'

function Check() {
  return (
    <svg className="mt-0.5 h-5 w-5 shrink-0 text-[#d4a72c]" viewBox="0 0 20 20" fill="currentColor" aria-hidden>
      <path fillRule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z" clipRule="evenodd" />
    </svg>
  )
}

/** Primeira tela: o visitante do celular decide em segundos, então vídeo do produto e uma ação só. */
export function Hero({ selo, titulo, subtitulo, acao, rodape }: { selo: ReactNode; titulo: ReactNode; subtitulo: ReactNode; acao: ReactNode; rodape?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-[#1f2a44] bg-[radial-gradient(circle_at_85%_10%,rgba(212,167,44,0.18),transparent_45%)] text-white">
      <div className="relative mx-auto grid max-w-6xl items-center gap-6 px-5 pb-10 pt-6 [&>*]:min-w-0 sm:px-6 sm:pt-14 lg:grid-cols-[1.15fr_1fr] lg:gap-12 lg:px-8 lg:pb-16">
        <div>
          <div className={s.entra}>{selo}</div>
          <h1 className={`mt-3 text-[1.75rem] font-bold leading-[1.15] tracking-tight sm:text-5xl ${s.entra2}`}>{titulo}</h1>
          <p className={`mt-3 max-w-xl text-base leading-7 text-slate-200 sm:mt-5 sm:text-lg sm:leading-8 ${s.entra3}`}>{subtitulo}</p>
          <div className={`mt-4 sm:mt-7 ${s.entra3}`}>{acao}</div>
          {rodape && <div className={`mt-4 hidden sm:mt-6 sm:block ${s.entra3}`}>{rodape}</div>}
        </div>
        <div>
          {/* Escola de demonstração, com nomes fictícios. Mudo para poder tocar sozinho no celular. */}
          <video src="/salomao/V1-saida.mp4" poster="/salomao/V1-saida.webp" autoPlay muted loop playsInline preload="metadata" width={720} height={900}
            aria-label="Demonstração: o responsável pede a saída pelo celular, o nome é chamado na TV e a portaria libera com um toque"
            className="mx-auto aspect-[4/5] w-full max-w-[420px] rounded-2xl border border-white/10 bg-[#0f1626] object-cover shadow-2xl" />
          {rodape && <div className="mt-5 sm:hidden">{rodape}</div>}
        </div>
      </div>
    </section>
  )
}

/**
 * "Não deixe para 2027" (02/11/2026): o app próprio nas lojas depende da conta de desenvolvedor da escola
 * na Apple e no Google + revisão — cerca de 45 a 90 dias. A janela é calculada a partir de HOJE, para a
 * urgência ser concreta ("pronto entre 17/12 e 31/01"). A partir de 2027 a seção some sozinha.
 */
export function Prazo2027({ acao }: { acao?: ReactNode }) {
  const hoje = new Date()
  if (hoje.getFullYear() >= 2027) return null
  const fmt = (dias: number) =>
    new Date(hoje.getTime() + dias * 86_400_000).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' })
  const passos = [
    ['Hoje', 'O Salomão no ar em 48 horas', 'Portaria, app dos pais pelo navegador e cantina já funcionando com a marca da escola, enquanto o app das lojas anda.'],
    ['45 a 90 dias', 'Aprovação na App Store e na Google Play', 'Conta de desenvolvedor da escola na Apple e no Google, publicação e revisão das lojas. A gente conduz o processo com vocês.'],
    ['Volta às aulas', '2027 com app próprio', 'Na matrícula, as famílias já baixam o app da escola na loja oficial do celular.'],
  ]
  return (
    <section id="prazo-2027" className="scroll-mt-20 bg-[#fff8e6] [content-visibility:auto] [contain-intrinsic-size:auto_760px]">
      <div className="mx-auto max-w-6xl px-5 py-14 sm:px-6 lg:px-8 lg:py-20">
        <p className="inline-flex items-center gap-2 rounded-full bg-[#1f2a44] px-4 py-1.5 text-sm font-bold text-white">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#d4a72c]" aria-hidden /> Não deixe para 2027!
        </p>
        <h2 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight text-[#1f2a44] sm:text-4xl">
          A aprovação do app na App Store e na Google Play leva <span className="text-[#b8891a]">de 45 a 90 dias</span>
        </h2>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-700">
          Começando hoje, o app da sua escola fica pronto nas lojas <strong className="text-[#1f2a44]">entre {fmt(45)} e {fmt(90)}</strong>, a tempo da volta às aulas. Quem deixa para janeiro começa o ano letivo sem ele.
        </p>
        <ol className="mt-10 grid gap-5 sm:grid-cols-3">
          {passos.map(([quando, t, d], i) => (
            <li key={t} className="relative rounded-2xl border border-[#d4a72c]/40 bg-white p-6 shadow-sm">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d4a72c] font-bold text-[#1f2a44]">{i + 1}</span>
              <p className="mt-4 text-xs font-bold uppercase tracking-wide text-[#b8891a]">{quando}</p>
              <h3 className="mt-1 font-semibold text-[#1f2a44]">{t}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-xl font-bold text-[#1f2a44]">Garanta agora a oportunidade de iniciar 2027 com app próprio.</p>
        {acao && <div className="mt-5 flex flex-wrap items-center gap-3">{acao}</div>}
      </div>
    </section>
  )
}

export function Selos({ itens }: { itens: string[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-300">
      {itens.map((t) => (
        <li key={t} className="flex items-center gap-1.5"><Check /> {t}</li>
      ))}
    </ul>
  )
}

export function Portaria() {
  const passos = [
    ['Chegou, tocou', 'O responsável abre o app da escola e toca em "Buscar na saída". Sem ligar, sem gritar no portão.'],
    ['A TV chama', 'O nome e a turma aparecem na TV e são falados em voz alta, com voz natural. Irmãos saem juntos.'],
    ['Liberado com registro', 'Um toque na TV libera. A escola sabe quem buscou, quando e quanto tempo esperou.'],
  ]
  return (
    <section className="bg-white [content-visibility:auto] [contain-intrinsic-size:auto_1100px]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:px-8 lg:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#b8891a]">Portaria digital</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-[#1f2a44] sm:text-4xl">O fim da fila e da gritaria na saída</h2>
        <div className="mt-10 grid items-center gap-10 [&>*]:min-w-0 lg:grid-cols-[1.3fr_1fr]">
          <div className={s.revela}>
            <Tela src={tvPortaria} alt="Painel da portaria na TV com o aluno em chamada e a fila" endereco="escola.salomao.agathas.com.br/portaria" />
          </div>
          <ol className="space-y-6">
            {passos.map(([t, d], i) => (
              <li key={t} className={`flex gap-4 ${s.revela}`}>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-[#d4a72c]" style={{ background: AZUL }}>{i + 1}</span>
                <div>
                  <h3 className="font-semibold text-[#1f2a44]">{t}</h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">{d}</p>
                </div>
              </li>
            ))}
            <li className="flex items-center gap-2 pl-14 text-sm text-slate-500"><span className={`h-2 w-2 rounded-full bg-green-500 ${s.pulso}`} /> 6 vozes para escolher (3 femininas e 3 masculinas)</li>
          </ol>
        </div>
      </div>
    </section>
  )
}

export function ControleAcesso({ acao }: { acao?: ReactNode }) {
  const itens = [
    ['Catracas eletrônicas', 'Compatível com catracas eletrônicas na entrada e na saída dos alunos.'],
    ['Reconhecimento facial', 'Compatível com identificação por reconhecimento facial.'],
    ['Reconhecimento por biometria', 'Compatível com identificação por biometria.'],
    ['Carteirinha com QR Code', 'Módulo para carteirinhas com QR Code.'],
    ['Carteirinha por aproximação', 'Módulo para carteirinhas por aproximação.'],
  ]
  return (
    <section className="bg-[#f7f6f2] [content-visibility:auto] [contain-intrinsic-size:auto_700px]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#b8891a]">Controle de acesso</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-[#1f2a44] sm:text-4xl">Catraca, facial, biometria e carteirinha</h2>
        <p className="mt-3 max-w-2xl text-slate-600">Além da portaria pelo celular e pela TV, o Salomão acompanha a forma de controlar a entrada e a saída que a sua escola escolher.</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {itens.map(([t, d]) => (
            <li key={t} className="flex gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <Check />
              <div>
                <h3 className="font-semibold text-[#1f2a44]">{t}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">{d}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-6 max-w-3xl text-sm leading-6 text-slate-600">
          Cada escola tem um tipo de equipamento e de carteirinha. Por isso esses módulos são <strong className="text-[#1f2a44]">configurados sob demanda</strong>:
          a escola pede e combina com o nosso suporte, que cuida da instalação e da configuração junto com vocês. Equipamentos e valores sob consulta.
        </p>
        {acao && <div className="mt-5 flex flex-wrap items-center gap-3">{acao}</div>}
      </div>
    </section>
  )
}

/**
 * Diferencial (10/11/2026): módulos novos sob demanda. Sugestão boa para todas as escolas = desenvolvimento gratuito
 * (1 semana a 15 dias, conforme a complexidade); necessidade só de uma escola = orçamento com valor e prazo.
 */
export function ModulosSobDemanda({ acao }: { acao?: ReactNode }) {
  const caminhos = [
    ['Ideia boa para todas as escolas', 'Grátis', 'Tem uma sugestão que ajuda todas as escolas? A gente desenvolve sem custo e ela entra no Salomão para todas as escolas, em cerca de 1 semana a 15 dias, conforme a complexidade.'],
    ['Necessidade só da sua escola', 'Sob orçamento', 'Se o módulo é específico da sua escola, explicamos como ele vai funcionar e passamos o valor e o prazo de desenvolvimento antes de começar.'],
  ] as const
  const passos = ['Você sugere pelo WhatsApp', 'A gente avalia com você', 'Desenvolvemos e testamos', 'Entra no ar no seu Salomão']
  return (
    <section className="bg-white [content-visibility:auto] [contain-intrinsic-size:auto_700px]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#b8891a]">Nosso diferencial</p>
        <h2 className="mt-2 max-w-3xl text-3xl font-bold tracking-tight text-[#1f2a44] sm:text-4xl">Precisa de algo que ainda não existe? A gente desenvolve</h2>
        <p className="mt-3 max-w-2xl text-slate-600">O Salomão não é um sistema parado: ele cresce com as escolas que usam. Módulos novos nascem das sugestões de diretores, secretarias e professores.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {caminhos.map(([t, selo, d]) => (
            <div key={t} className="rounded-2xl border border-slate-200 bg-[#f7f6f2] p-6">
              <span className="inline-block rounded-full bg-[#1f2a44] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#d4a72c]">{selo}</span>
              <h3 className="mt-3 text-xl font-semibold text-[#1f2a44]">{t}</h3>
              <p className="mt-2 leading-7 text-slate-600">{d}</p>
            </div>
          ))}
        </div>
        <ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {passos.map((p, i) => (
            <li key={p} className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d4a72c] text-sm font-bold text-[#1f2a44]">{i + 1}</span>
              <span className="text-sm font-medium text-[#1f2a44]">{p}</span>
            </li>
          ))}
        </ol>
        {acao && <div className="mt-8 flex flex-wrap items-center gap-3">{acao}</div>}
      </div>
    </section>
  )
}

export function AppPais() {
  const telas = [
    [appAluno, 'Tudo do filho na tela inicial', 'Tarefas, cantina, saída, boletim e frequência num toque.'],
    [appTarefas, 'Tarefas de casa', 'O professor publica com vídeo e anexos; a família acompanha.'],
    [appLanches, 'Cantina com crédito', 'PIX que entra sozinho, encomenda do lanche e extrato.'],
    [appBoletim, 'Boletim sempre em dia', 'Notas por bimestre e média, sem papel.'],
  ] as const
  return (
    <section className="bg-[#f7f6f2] [content-visibility:auto] [contain-intrinsic-size:auto_1100px]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:px-8 lg:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#b8891a]">App dos pais</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-[#1f2a44] sm:text-4xl">A escola no celular da família, com a marca da escola</h2>
        <p className="mt-3 max-w-2xl text-slate-600">Nome, logo e cores da sua escola. Instala direto do navegador, avisa por notificação e entra com digital ou rosto. E, se a escola quiser, o app também vai para a Google Play e a App Store.</p>
      </div>
      <div className={`${s.trilho} -mt-4 flex gap-6 overflow-x-auto px-5 pb-16 sm:px-6 lg:mx-auto lg:max-w-6xl lg:justify-between lg:overflow-visible lg:px-8 lg:pb-24`}>
        {telas.map(([img, t, d]) => (
          <figure key={t} className={`w-[230px] shrink-0 sm:w-[250px] ${s.revela}`}>
            <Celular src={img} alt={`App dos pais: ${t}`} />
            <figcaption className="mt-4 text-center">
              <span className="block font-semibold text-[#1f2a44]">{t}</span>
              <span className="mt-1 block text-sm text-slate-600">{d}</span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  )
}

export function Secretaria() {
  const blocos = [
    [escolaCantina, 'Cantina no balcão', 'Busca o aluno, toca nos itens e o valor sai do crédito. Saldo nunca fica negativo.', 'escola.salomao.agathas.com.br/cantina'],
    [escolaFinanceiro, 'Financeiro claro', 'Mensalidades, despesas, atrasados e a sobra prevista do mês numa tela só.', 'escola.salomao.agathas.com.br/admin/financeiro'],
    [escolaAlunos, 'Alunos e famílias', 'Importa a planilha de qualquer sistema em minutos. Documentos da matrícula guardados com segurança.', 'escola.salomao.agathas.com.br/admin/alunos'],
  ] as const
  return (
    <section className="bg-white [content-visibility:auto] [contain-intrinsic-size:auto_1100px]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:px-8 lg:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#b8891a]">Para a secretaria e a direção</p>
        <h2 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight text-[#1f2a44] sm:text-4xl">Menos papel, menos telefone, mais controle</h2>
        <div className="mt-12 space-y-14 lg:space-y-20">
          {blocos.map(([img, t, d, end], i) => (
            <div key={t} className={`grid items-center gap-8 [&>*]:min-w-0 lg:grid-cols-[1.4fr_1fr] ${i % 2 ? 'lg:[&>*:first-child]:order-2 lg:grid-cols-[1fr_1.4fr]' : ''}`}>
              <div className={s.revela}><Tela src={img} alt={t} endereco={end} /></div>
              <div className={s.revela}>
                <h3 className="text-2xl font-bold text-[#1f2a44]">{t}</h3>
                <p className="mt-3 text-slate-600">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Numeros() {
  const itens = [
    ['48 h', 'para a escola estar funcionando, com a lista de alunos importada'],
    ['R$ 0,99', 'por aluno por mês no plano de 250 alunos'],
    ['30 dias', 'de garantia: não serviu, devolvemos o valor pago'],
    ['6', 'módulos inclusos: portaria, cantina, tarefas, notas, financeiro e avisos'],
  ]
  return (
    <section className="bg-[#1f2a44] text-white [content-visibility:auto] [contain-intrinsic-size:auto_500px]">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        {itens.map(([n, t]) => (
          <div key={n} className={s.revela}>
            <p className="text-4xl font-bold tabular-nums text-[#d4a72c]">{n}</p>
            <p className="mt-2 text-sm leading-6 text-slate-300">{t}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export const FAQ_PADRAO = [
  ['Preciso instalar alguma coisa?', 'Não. Funciona no navegador do computador e do celular. Na portaria basta uma TV com navegador (ou um computador ligado nela).'],
  ['Funciona com catraca, reconhecimento facial, biometria ou carteirinha?', 'Sim. O Salomão é compatível com catracas eletrônicas, reconhecimento facial e biometria, e tem módulos para carteirinhas com QR Code e por aproximação. Como cada escola tem um tipo de equipamento e de carteirinha, esses módulos são configurados sob demanda: a escola pede e combina com o nosso suporte a instalação e a configuração. Equipamentos e valores sob consulta.'],
  ['Vocês desenvolvem módulos novos?', 'Sim, e esse é o nosso diferencial. Se a sugestão for boa para todas as escolas, o desenvolvimento é gratuito e leva cerca de 1 semana a 15 dias, conforme a complexidade. Se for um módulo específico da sua escola, explicamos como vai funcionar e passamos valor e prazo antes de começar.'],
  ['A escola pode ter o próprio app na Google Play e na App Store?', 'Pode. Com o adicional App nas Lojas, o app é publicado na Google Play e na App Store com o nome, o ícone, a logo e as cores da escola, na conta da própria escola: as famílias baixam pela loja oficial e veem a marca da escola, não a nossa. Custa R$ 2.749 de implantação, e a mensalidade do plano até 250 alunos passa de R$ 249 para R$ 349. Sem o adicional, todo plano já inclui o app instalável pelo navegador com a marca da escola.'],
  ['Quanto tempo leva para o app aparecer nas lojas?', 'O sistema fica no ar em 48 horas e já funciona pelo navegador com a marca da escola. O app próprio na App Store e na Google Play leva cerca de 45 a 90 dias: a escola precisa da conta de desenvolvedor na Apple e no Google, e as lojas revisam o app antes de publicar. Por isso, quem quer começar 2027 com o app nas lojas precisa começar agora.'],
  ['Como os pais recebem o acesso?', 'A escola importa a lista de alunos e cada responsável cria o próprio acesso com o CPF cadastrado. Depois é só instalar o app pelo navegador.'],
  ['E se a escola já usa outro sistema?', 'A migração é por nossa conta e sem custo: a escola manda o que usa hoje (exportação do sistema atual, planilhas ou PDFs), nós passamos alunos, turmas e responsáveis para o Salomão e acompanhamos a equipe na virada. Dá para começar pela portaria e pela cantina e ir ligando o resto.'],
  ['Os dados ficam seguros?', 'Cada escola só enxerga os próprios dados, o acesso é por login individual e os documentos ficam fora da área pública. Tratamos dados de alunos conforme a LGPD.'],
  ['Posso cancelar?', 'Pode, quando quiser, sem multa. No mensal a cobrança para no ciclo seguinte.'],
  ['E se não servir para a minha escola?', 'Você tem 30 dias de garantia: se o Salomão não servir para a escola, devolvemos o valor pago, sem burocracia. Basta pedir pelo WhatsApp ou e-mail.'],
  ['Como é o pagamento?', 'Cartão de crédito, boleto ou PIX: você escolhe na tela de pagamento segura da ASAAS. Mensal ou anual (o anual sai por 10 mensalidades).'],
  ['Quem está por trás do Salomão?', 'A Agathas Web, empresa de tecnologia de Senador Canedo (GO) que desenvolve sites, sistemas e plataformas de ensino desde 2008. O suporte é feito pela nossa equipe, por WhatsApp, e a implantação inclui a importação da lista de alunos.'],
  ['Posso falar com alguém antes de assinar?', 'Claro. Chame no WhatsApp (62) 99508-2785: a gente tira as dúvidas, mostra o sistema funcionando e ajuda a decidir o plano.'],
] as const

/**
 * Vídeos: o 1º é uma gravação REAL na portaria do Colégio Provérbios (30/10/2026, filhos do dono da
 * Agathas, publicada com autorização dele); os outros dois são telas da escola de demonstração.
 */
export function VideoDemo({ acao }: { acao?: ReactNode }) {
  const videos = [
    ['/salomao/portaria-real-proverbios.mp4', '/salomao/portaria-real-proverbios.webp', 'Na portaria do Colégio Provérbios: a TV chama os irmãos em voz alta e a portaria libera com um toque', 'aspect-[9/16]', 576, 1024],
    ['/salomao/V1-saida.mp4', '/salomao/V1-saida.webp', 'Como funciona a saída, passo a passo', 'aspect-[4/5]', 720, 900],
    ['/salomao/V3-painel-diretor.mp4', '/salomao/V3-painel-diretor.webp', 'O painel do diretor: financeiro, alunos e relatórios', 'aspect-[4/5]', 720, 900],
  ] as const
  return (
    <section className="bg-white [content-visibility:auto] [contain-intrinsic-size:auto_900px]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-[#1f2a44] sm:text-4xl">Veja funcionando numa escola de verdade</h2>
        <p className="mt-3 max-w-2xl text-slate-600">Gravado no Colégio Provérbios, que já usa a portaria digital da Agathas Web. Ao lado, as telas do Salomão na escola de demonstração.</p>
        <div className="mt-8 grid items-start gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {videos.map(([src, poster, legenda, aspecto, w, h], i) => (
            <figure key={src} className={i === 0 ? 'sm:row-span-2 lg:row-span-1' : ''}>
              <video src={src} poster={poster} controls playsInline preload="none" width={w} height={h}
                className={`${aspecto} w-full rounded-2xl border border-slate-200 bg-[#0f1626] object-cover shadow-lg`} />
              <figcaption className="mt-2 text-sm text-slate-600">
                {i === 0 && <span className="mr-1.5 inline-block rounded-full bg-[#d4a72c] px-2 py-0.5 text-xs font-bold text-[#1f2a44]">Gravação real</span>}
                {legenda}
              </figcaption>
            </figure>
          ))}
        </div>
        {acao && <div className="mt-8 flex flex-wrap items-center gap-3">{acao}</div>}
      </div>
    </section>
  )
}

/**
 * Quem está por trás + garantia. Os clientes listados são clientes REAIS da Agathas Web (sites e
 * sistemas), apresentados como tal; o Provérbios usa a portaria do app próprio dele (origem do Salomão). Depoimento só entra aqui escrito
 * e autorizado pelo cliente.
 */
/**
 * Depoimentos REAIS, publicados com autorização de quem falou (30/10/2026): Amanda (frase de um áudio,
 * autorizada pelo WhatsApp); Raphael, Giovana e Pr. David (textos enviados por eles; só acentos corrigidos).
 * Nunca inventar depoimento aqui.
 */
const DEPOIMENTOS = [
  ['É muito bom, otimiza o nosso tempo.', 'Amanda Karolynne', 'proprietária do Colégio Provérbios, que usa a portaria digital'],
  ['Ter um app próprio da instituição com controle de boletins e cantina foi um diferencial enorme na nossa escola.', 'Raphael Lima', 'proprietário do IEJUR, que tem app próprio feito pela Agathas Web'],
  ['O aplicativo controla a entrada dos alunos via QR Code, a frequência e faz a comunicação com os pais de forma perfeita! E o melhor, tem a nossa logomarca. É perfeito... Amei!', 'Giovana Durante', 'fundadora do Projeto VIP'],
  ['Precisávamos de uma comunicação mais efetiva e prática com os pais, e o app Salomão resolveu!', 'Pr. David', 'fundador do Lar Benedi'],
] as const

const CLIENTES = [
  ['Colégio Provérbios', 'https://colegioproverbios.com.br', 'Escola · usa a portaria digital'],
  ['Lar Benedi', 'https://larbenedi.com', 'Educação de crianças · Uganda'],
  ['Projeto VIP', 'https://vip.associacaobethel.com.br', 'Associação Bethel'],
  ['IEJUR', 'https://iejur.com', 'Instituto de Estudos Jurídicos · app próprio'],
] as const

export function Confianca({ acao }: { acao?: ReactNode }) {
  const pilares = [
    ['Desde 2008', 'A Agathas Web desenvolve sites, sistemas e plataformas de ensino há 18 anos, em Senador Canedo (GO).'],
    ['Gente de verdade no suporte', 'Migração do sistema atual feita por nós, sem custo, e atendimento humano pelo WhatsApp.'],
    ['Garantia de 30 dias', 'Se o Salomão não servir para a sua escola, devolvemos o valor pago. Sem fidelidade e sem multa.'],
    ['Dados protegidos', 'Cada escola só vê os próprios dados, com login individual, tratamento conforme a LGPD e pagamento pela ASAAS.'],
  ]
  return (
    <section className="bg-[#f7f6f2] [content-visibility:auto] [contain-intrinsic-size:auto_700px]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#b8891a]">Quem está por trás</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#1f2a44] sm:text-4xl">Feito pela Agathas Web, com quem você fala direto</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pilares.map(([t, d]) => (
            <div key={t} className="rounded-2xl border border-slate-200 bg-white p-6">
              <h3 className="font-semibold text-[#1f2a44]">{t}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{d}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {DEPOIMENTOS.map(([frase, nome, quem]) => (
            <figure key={nome} className="flex flex-col justify-between rounded-2xl bg-[#1f2a44] p-6 text-white sm:p-8">
              <blockquote className="text-xl font-semibold leading-snug sm:text-2xl">
                <span className="text-[#d4a72c]" aria-hidden>“</span>{frase}<span className="text-[#d4a72c]" aria-hidden>”</span>
              </blockquote>
              <figcaption className="mt-4 text-sm text-slate-300"><strong className="text-white">{nome}</strong>, {quem}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm font-semibold text-[#1f2a44]">Instituições de ensino e projetos sociais que já confiam na Agathas Web</p>
          <p className="mt-1 text-xs text-slate-500">Clientes da agência em sites e sistemas.</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CLIENTES.map(([nome, url, tipo]) => (
              <li key={nome}>
                <a href={url} target="_blank" rel="noopener" className="block rounded-xl border border-slate-200 px-4 py-3 hover:border-[#d4a72c]">
                  <span className="block font-semibold text-[#1f2a44]">{nome}</span>
                  <span className="block text-xs text-slate-500">{tipo} · {url.replace('https://', '')}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        {acao && <div className="mt-8 flex flex-wrap items-center gap-3">{acao}</div>}
      </div>
    </section>
  )
}

/**
 * Migração gratuita do sistema atual. Objeção nº 1 de escola que já usa outro sistema ("vou ter que
 * cadastrar tudo de novo?"): aparece em todas as páginas de venda, logo depois dos vídeos.
 */
export function Migracao({ acao }: { acao?: ReactNode }) {
  const passos = [
    ['Você manda o que usa hoje', 'Exportação do sistema atual, planilhas ou PDFs. Serve o que a escola tiver.'],
    ['Nós fazemos a migração', 'Passamos alunos, turmas e responsáveis para o Salomão e conferimos com a secretaria.'],
    ['A escola começa pronta', 'A equipe entra com tudo no lugar, e a gente acompanha a virada pelo WhatsApp.'],
  ]
  return (
    <section className="bg-[#1f2a44] text-white [content-visibility:auto] [contain-intrinsic-size:auto_520px]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[#d4a72c]">Sem custo de migração</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Já usa outro sistema? A migração é por nossa conta</h2>
        <p className="mt-3 max-w-2xl text-slate-300">Ninguém da escola precisa recadastrar aluno por aluno. Ajudamos na troca do sistema atual para o Salomão <strong className="text-white">sem cobrar nada a mais</strong>, em qualquer plano.</p>
        <ol className="mt-8 grid gap-5 sm:grid-cols-3">
          {passos.map(([t, d], i) => (
            <li key={t} className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d4a72c] font-bold text-[#1f2a44]">{i + 1}</span>
              <h3 className="mt-4 font-semibold">{t}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-300">{d}</p>
            </li>
          ))}
        </ol>
        {acao && <div className="mt-8 flex flex-wrap items-center gap-3">{acao}</div>}
      </div>
    </section>
  )
}

export function Perguntas({ itens = FAQ_PADRAO }: { itens?: readonly (readonly [string, string])[] }) {
  return (
    <section className="bg-[#f7f6f2] [content-visibility:auto] [contain-intrinsic-size:auto_700px]">
      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tight text-[#1f2a44]">Perguntas frequentes</h2>
        <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5">
          {itens.map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-[#1f2a44]">
                {q}
                <span className="text-xl text-[#b8891a] transition group-open:rotate-45" aria-hidden>+</span>
              </summary>
              <p className="mt-2 text-sm leading-6 text-slate-600">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Compra({ titulo, texto, children }: { titulo: string; texto: ReactNode; children: ReactNode }) {
  return (
    <section id="assinar" className="scroll-mt-20 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-6 [&>*]:min-w-0 lg:grid-cols-[1fr_1.2fr] lg:px-8 lg:py-24">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-[#1f2a44] sm:text-4xl">{titulo}</h2>
          <div className="mt-4 text-slate-600">{texto}</div>
          <div className="mt-8 hidden lg:block">
            <Celular src={appAluno} alt="Tela inicial do app dos pais" className="!mx-0 rotate-[-4deg]" />
          </div>
        </div>
        {children}
      </div>
    </section>
  )
}

export function TabelaPrecos({ cupom = false }: { cupom?: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr><th className="px-4 py-3">Alunos</th><th className="px-4 py-3">Mensal</th><th className="px-4 py-3">Anual</th></tr>
        </thead>
        <tbody className="divide-y divide-slate-100 tabular-nums">
          <tr><td className="px-4 py-3 font-medium">Até 250</td><td className="px-4 py-3">{cupom ? <><s className="text-slate-400">R$ 249</s> <strong>R$ 174,30</strong></> : 'R$ 249'}</td><td className="px-4 py-3">R$ 2.490</td></tr>
          <tr><td className="px-4 py-3 font-medium">Até 500</td><td className="px-4 py-3">{cupom ? <><s className="text-slate-400">R$ 499</s> <strong>R$ 349,30</strong></> : 'R$ 499'}</td><td className="px-4 py-3">R$ 4.990</td></tr>
          <tr><td className="px-4 py-3 font-medium">Mais de 500</td><td className="px-4 py-3" colSpan={2}>Orçamento</td></tr>
        </tbody>
      </table>
    </div>
  )
}

/** Ícone genérico do app da escola (monograma + capelo), desenhado em SVG: zero bytes de imagem. */
function IconeEscola({ className = '' }: { className?: string }) {
  return (
    <span className={`flex items-center justify-center rounded-[22%] bg-gradient-to-br from-[#d4a72c] to-[#b8891a] text-[#1f2a44] shadow-md ${className}`} aria-hidden>
      <svg viewBox="0 0 24 24" className="h-[58%] w-[58%]" fill="currentColor">
        <path d="M12 3 1.5 8.5 12 14l8.5-4.45V16h2V8.5L12 3Z" />
        <path d="M5.5 12.2v3.6c0 1.6 2.9 3.2 6.5 3.2s6.5-1.6 6.5-3.2v-3.6L12 15.6l-6.5-3.4Z" opacity=".75" />
      </svg>
    </span>
  )
}

/** Selo de loja estilizado (texto + glifo genérico; não usa os logotipos oficiais). */
function SeloLoja({ loja }: { loja: 'google' | 'apple' }) {
  const google = loja === 'google'
  return (
    <span className="inline-flex items-center gap-2.5 rounded-xl border border-white/25 bg-black px-4 py-2 text-white">
      <svg viewBox="0 0 24 24" className="h-6 w-6 shrink-0" aria-hidden>
        {google
          ? <path d="M6 3.2v17.6L20.5 12 6 3.2Z" fill="#d4a72c" />
          : <path d="M11 3h2v9.6l3.3-3.3 1.4 1.4L12 16.4l-5.7-5.7 1.4-1.4 3.3 3.3V3ZM4 18h16v2.5H4V18Z" fill="#d4a72c" />}
      </svg>
      <span className="text-left leading-tight">
        <span className="block text-[10px] uppercase tracking-wide text-slate-300">{google ? 'Disponível no' : 'Baixar na'}</span>
        <span className="block text-base font-semibold">{google ? 'Google Play' : 'App Store'}</span>
      </span>
    </span>
  )
}

/**
 * Adicional "App nas Lojas": o app com a marca da escola publicado na Google Play e na App Store.
 * Mockup 100% HTML/CSS (tela inicial do celular + ficha da loja): nenhuma imagem nova a baixar.
 */
export function AppNasLojas() {
  const itens = [
    'Nome e ícone da escola na Google Play e na App Store',
    'Logo e cores da instituição em todas as telas',
    'As famílias veem a marca da escola, não a do fornecedor',
    'Notificações push direto no celular dos pais',
    '"Baixe o app da escola na loja": mais credibilidade na matrícula e um diferencial diante das outras escolas',
  ]
  const outros = ['#94a3b8', '#7dd3fc', '#86efac', '#fca5a5', '#c4b5fd', '#fdba74', '#a5b4fc', '#5eead4', '#f9a8d4', '#cbd5e1', '#fde68a']
  return (
    <section id="app-nas-lojas" className="scroll-mt-20 bg-white [content-visibility:auto] [contain-intrinsic-size:auto_1500px]">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="overflow-hidden rounded-3xl bg-[#1f2a44] bg-[radial-gradient(circle_at_15%_0%,rgba(212,167,44,0.22),transparent_50%)] text-white">
          <div className="grid items-center gap-12 px-6 py-12 [&>*]:min-w-0 sm:px-10 lg:grid-cols-[1.15fr_1fr] lg:gap-8 lg:px-14 lg:py-16">
            <div>
              <p className="inline-block rounded-full bg-[#d4a72c] px-3 py-1 text-xs font-bold uppercase tracking-[0.12em] text-[#1f2a44]">App próprio nas lojas</p>
              <h2 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                O aplicativo da <span className="text-[#d4a72c]">sua escola</span> na Google Play e na App Store
              </h2>
              <p className="mt-4 max-w-xl text-lg leading-8 text-slate-200">
                Com o nome, o ícone, a logo e as cores da sua instituição. A família procura a escola na loja oficial do celular, instala e encontra a marca da escola em cada tela.
              </p>
              <ul className="mt-6 space-y-3">
                {itens.map((t) => (
                  <li key={t} className="flex gap-2.5 text-slate-100"><Check /> <span>{t}</span></li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3" aria-label="Disponível na Google Play e na App Store">
                <SeloLoja loja="google" />
                <SeloLoja loja="apple" />
              </div>
              <div className="mt-8 rounded-2xl border border-[#d4a72c]/40 bg-white/5 p-5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#d4a72c]">Adicional opcional · App nas Lojas</p>
                <p className="mt-1 text-2xl font-bold tabular-nums">R$ 2.749 <span className="text-base font-normal text-slate-300">de implantação</span> + R$ 349<span className="text-base font-normal text-slate-300">/mês</span></p>
                <p className="mt-1 text-xs text-slate-400">No plano até 250 alunos, a mensalidade passa de R$ 249 para R$ 349 com o app nas lojas. A taxa do app não entra na isenção de lançamento.</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">Todo plano já inclui o app da escola instalável pelo navegador, com a marca da escola. O app nas lojas é contratado à parte, para quem quer a escola na Google Play e na App Store.</p>
              </div>
            </div>

            {/* tela inicial do celular da família com o ícone da escola + ficha da loja (só HTML/CSS) */}
            <div className="relative mx-auto w-full max-w-[300px] sm:pb-10">
              <div className="relative mx-auto w-[230px] rounded-[2.4rem] border-[7px] border-[#0f1626] bg-[#0f1626] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)]" role="img" aria-label="Tela inicial de um celular com o ícone do app Sua Escola e uma notificação da escola">
                <div className="absolute left-1/2 top-1.5 z-10 h-4 w-16 -translate-x-1/2 rounded-full bg-[#0f1626]" aria-hidden />
                <div className="aspect-[9/19] overflow-hidden rounded-[1.9rem] bg-[linear-gradient(160deg,#334155,#1e293b_55%,#3b2f12)] px-3 pt-7" aria-hidden>
                  <p className="text-center text-[10px] font-semibold text-white/80">9:41</p>
                  <div className="mt-2 flex items-start gap-2 rounded-2xl bg-white/90 p-2 text-[#1f2a44] shadow">
                    <IconeEscola className="h-7 w-7 shrink-0" />
                    <div className="min-w-0 leading-tight">
                      <p className="text-[9px] font-bold uppercase tracking-wide">Sua Escola · agora</p>
                      <p className="text-[10px]">Nova tarefa de Matemática publicada</p>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-4 gap-x-2 gap-y-3">
                    <div className="col-span-1 flex flex-col items-center gap-1">
                      <IconeEscola className="h-11 w-11 ring-2 ring-white/80 ring-offset-2 ring-offset-[#1e293b]" />
                      <span className="whitespace-nowrap text-[8px] font-semibold text-white">Sua Escola</span>
                    </div>
                    {outros.map((c) => (
                      <div key={c} className="flex flex-col items-center gap-1">
                        <span className="h-11 w-11 rounded-[22%] opacity-60" style={{ background: c }} />
                        <span className="h-1.5 w-8 rounded-full bg-white/25" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="mx-auto mt-5 flex w-full max-w-[280px] items-center gap-3 rounded-2xl bg-white p-3 text-[#1f2a44] shadow-xl sm:absolute sm:-bottom-2 sm:-left-10 sm:mt-0 sm:w-[260px]" aria-hidden>
                <IconeEscola className="h-12 w-12 shrink-0" />
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate font-bold">Sua Escola</p>
                  <p className="truncate text-xs text-slate-500">Educação</p>
                </div>
                <span className="shrink-0 rounded-full bg-[#1f2a44] px-3 py-1.5 text-xs font-bold text-white">Instalar</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
