import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { buildPageMetadata } from '@/lib/i18n'
import PaginaInteresse, { type ProdutoInteresse } from '@/components/produto/PaginaInteresse'

/**
 * Abdom — gestão para escritórios de advocacia (repo ~/DDEV/abdom-juridico).
 * Sem preço público (decisão do Gutto, 22/12/2026): a página recolhe o interesse. Só pt-BR.
 * O texto segue o site do produto (abdom.com.br): mudou lá, atualize aqui e o roteiro da IA no Voyia.
 */

const PATH = '/produtos/abdom'
const TITULO = "Abdom — sistema para escritório de advocacia | Agathas Web"

const PRODUTO: ProdutoInteresse = {
  nome: "Abdom",
  categoria: "abdom",
  calculadora: "abdom",
  path: "/produtos/abdom",
  tituloSchema: "Abdom — Sistema de gestão para escritórios de advocacia",
  descricao: "Sistema para escritórios de advocacia: publicações da sua OAB em 89 tribunais, prazos contados dia por dia, processos, peças, agenda e financeiro com a marca do escritório.",
  site: "https://abdom.com.br",
  logo: {
    src: "/assets/abdom/logo-abdom.webp",
    w: 900,
    h: 205
  },
  sobretitulo: "Sistema para escritório de advocacia",
  titulo: "A intimação chega sozinha, com o prazo contado",
  lead: "O Abdom busca as publicações da sua OAB em 89 tribunais, conta o prazo mostrando cada dia pulado e reúne processos, peças, agenda e financeiro num sistema com a marca do seu escritório.",
  capa: {
    src: "/assets/abdom/radar.webp",
    w: 1600,
    h: 1000,
    alt: "Radar do Abdom com prazos, intimações a ler e compromissos do escritório"
  },
  recursosTitulo: "O que já funciona no Abdom",
  recursos: [
    [
      "Intimações pela OAB",
      "Consulta ao diário nacional do CNJ três vezes por dia. Se uma consulta falhar, o sistema avisa."
    ],
    [
      "Prazos",
      "Dias úteis ou corridos, com recesso e feriados. A conta fica aberta para você conferir."
    ],
    [
      "Processos",
      "Publicações, andamentos e anotações da equipe na mesma linha do tempo, com a fonte ao lado."
    ],
    [
      "Peças",
      "Modelos que já nascem preenchidos com os dados do cliente e do processo, em Word ou PDF."
    ],
    [
      "Agenda",
      "Audiências, reuniões, perícias e diligências na mesma semana dos prazos em aberto."
    ],
    [
      "Honorários e financeiro",
      "Contrato fixo, mensal ou de êxito, horas trabalhadas e custas viram lançamentos e faturas em PDF."
    ],
    [
      "Clientes e arquivos",
      "Cadastro com qualificação para as peças e documentos ligados ao cliente e ao processo."
    ],
    [
      "Equipe com perfis",
      "Dono, advogado, estagiário e secretaria. O estagiário só vê os processos liberados para ele."
    ],
    [
      "Marca do escritório",
      "Nome, cor e endereço próprios no sistema, nas peças e nas faturas."
    ]
  ],
  destaques: [
    {
      titulo: "A conta do prazo aberta, para você conferir",
      texto: "Da publicação ao vencimento, o sistema mostra cada dia que não contou e o motivo. A conferência final é sempre do advogado.",
      itens: [
        "Fim de semana, feriado, recesso e Carnaval explicados",
        "Aviso quando falta o calendário oficial do tribunal",
        "Responsável em cada prazo"
      ],
      tela: {
        src: "/assets/abdom/prazo.webp",
        w: 768,
        h: 1056,
        alt: "Cálculo de prazo no Abdom com os dias não contados e o motivo de cada um"
      }
    },
    {
      titulo: "O processo inteiro numa linha do tempo",
      texto: "Cadastre pelo número CNJ: o sistema reconhece o tribunal e já procura as publicações.",
      itens: [
        "Publicações de 89 dos 92 tribunais do país",
        "Andamentos direto do tribunal em TJGO e TJPE",
        "Prazos, peças e arquivos junto do caso"
      ],
      tela: {
        src: "/assets/abdom/processo.webp",
        w: 1600,
        h: 1000,
        alt: "Processo no Abdom com prazos, peças e linha do tempo"
      }
    }
  ],
  segurancaTitulo: "O sigilo do seu cliente levado a sério",
  seguranca: [
    [
      "Um banco por escritório",
      "Os dados ficam num banco só seu, com usuário e senha próprios."
    ],
    [
      "Segundo fator",
      "Código do celular além da senha, com códigos de reserva."
    ],
    [
      "Backup diário cifrado",
      "Cópia dos bancos e arquivos toda noite, guardada fora do servidor."
    ],
    [
      "Registro do que foi feito",
      "Exclusões, edições e acessos importantes ficam na auditoria."
    ]
  ],
  faq: [
    {
      q: "Quanto custa o Abdom?",
      a: "Depende do tamanho da equipe e do volume de processos. Preencha o formulário desta página e a equipe da Agathas Web fala com você."
    },
    {
      q: "Como as intimações chegam?",
      a: "Você cadastra a OAB e o Abdom consulta o Diário de Justiça Eletrônico Nacional, do CNJ, três vezes por dia. Hoje 89 dos 92 tribunais publicam lá."
    },
    {
      q: "E os andamentos que não são publicados?",
      a: "Vêm direto do tribunal em TJGO e TJPE. Nos outros, aparecem as publicações do diário e o que a equipe anotar."
    },
    {
      q: "Posso confiar na data do prazo?",
      a: "O sistema mostra a conta inteira: de onde partiu, quais dias pulou e por quê. É uma estimativa, e a conferência final é sempre do advogado."
    },
    {
      q: "O sistema fica com a marca do escritório?",
      a: "Sim. O escritório tem nome, cor e endereço próprios, e as peças e faturas saem com os dados dele."
    },
    {
      q: "Tem aplicativo?",
      a: "O Abdom já funciona no navegador do celular. O aplicativo para Android e iPhone está em preparação."
    }
  ],
  formTitulo: "Quero conhecer o Abdom",
  formTexto: "Conte um pouco do seu escritório. A nossa equipe fala com você pelo WhatsApp para mostrar o sistema e entender o que você precisa.",
  campos: [
    {
      nome: "escritorio",
      rotulo: "Escritório",
      placeholder: "Nome do escritório",
      obrigatorio: true
    },
    {
      nome: "cidade",
      rotulo: "Cidade",
      placeholder: "Cidade / UF"
    },
    {
      nome: "advogados",
      rotulo: "Advogados",
      placeholder: "Quantos advogados?",
      obrigatorio: true,
      opcoes: [
        "Só eu",
        "2 a 5",
        "6 a 15",
        "Mais de 15"
      ]
    }
  ],
  dica: "Qual sistema usa hoje e o que mais precisa resolver? (opcional)",
  botao: "Tenho interesse no Abdom"
}

export async function generateMetadata({ params }: PageProps<'/[lang]/produtos/abdom'>): Promise<Metadata> {
  const { lang } = await params
  if (lang !== 'pt-BR') return {}
  const meta = buildPageMetadata({ lang, path: PATH, title: TITULO, description: PRODUTO.descricao })
  return { ...meta, alternates: { canonical: meta.alternates?.canonical } }
}

export default async function AbdomPage({ params }: PageProps<'/[lang]/produtos/abdom'>) {
  const { lang } = await params
  if (lang !== 'pt-BR') notFound()
  return <PaginaInteresse p={PRODUTO} />
}
