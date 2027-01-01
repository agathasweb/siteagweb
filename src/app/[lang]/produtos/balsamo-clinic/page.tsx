import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { buildPageMetadata } from '@/lib/i18n'
import PaginaInteresse, { type ProdutoInteresse } from '@/components/produto/PaginaInteresse'

/**
 * Balsamo Clinic — agenda, recepção e prontuário para clínicas (repo ~/DDEV/balsamo-clinic).
 * Sem preço público (decisão do Gutto, 22/12/2026): a página recolhe o interesse. Só pt-BR.
 * O texto segue o site do produto (balsamoclinic.com.br): mudou lá, atualize aqui e o roteiro da IA no Voyia.
 */

const PATH = '/produtos/balsamo-clinic'
const TITULO = "Balsamo Clinic — sistema para clínicas médicas e odontológicas | Agathas Web"

const PRODUTO: ProdutoInteresse = {
  nome: "Balsamo Clinic",
  categoria: "balsamo",
  calculadora: "balsamo",
  path: "/produtos/balsamo-clinic",
  tituloSchema: "Balsamo Clinic — Sistema para clínicas médicas e odontológicas",
  descricao: "Sistema para clínicas médicas e odontológicas: agendamento online, confirmação, senhas e chamada na TV, prontuário e financeiro, com a marca da sua clínica.",
  site: "https://balsamoclinic.com.br",
  logo: {
    src: "/assets/balsamo/logo-balsamo.webp",
    w: 900,
    h: 180
  },
  sobretitulo: "Sistema para clínicas",
  titulo: "Da marcação à consulta, sem fila no telefone",
  lead: "O Balsamo Clinic cuida da agenda, da recepção, do prontuário e do caixa de clínicas médicas e odontológicas, com a marca da sua clínica.",
  capa: {
    src: "/assets/balsamo/agenda.webp",
    w: 1600,
    h: 1000,
    alt: "Agenda do Balsamo Clinic com três profissionais no mesmo dia"
  },
  recursosTitulo: "O que já funciona no Balsamo Clinic",
  recursos: [
    [
      "Agendamento online",
      "O paciente marca pelo site da clínica, a qualquer hora, só nos horários que estão livres."
    ],
    [
      "Confirmação por link",
      "O paciente confirma, remarca ou desmarca sozinho, dentro do prazo que você definir."
    ],
    [
      "Agenda sem conflito",
      "Recepção e site marcam ao mesmo tempo, e dois pacientes nunca ficam com o mesmo horário."
    ],
    [
      "Senhas e totem",
      "Chegada no totem ou no balcão, com prioridade para idosos, gestantes e pessoas com deficiência."
    ],
    [
      "Chamada na TV",
      "A televisão do saguão chama pela senha no guichê e pelo nome no consultório."
    ],
    [
      "Prontuário",
      "Alergias e medicamentos no topo, histórico, exames e termos junto da ficha."
    ],
    [
      "Financeiro",
      "A recepção recebe e o caixa da clínica fica no mesmo sistema."
    ],
    [
      "Agenda do celular",
      "Veja as consultas no Google, no iPhone ou no Outlook. Compromisso pessoal bloqueia o horário na clínica."
    ],
    [
      "Marca da clínica",
      "Nome, cor e endereço próprios, inclusive no agendamento e na TV."
    ]
  ],
  destaques: [
    {
      titulo: "A recepção sabe quem é o próximo",
      texto: "Quem chegou, quem está em atendimento e quem ainda falta, numa tela só.",
      itens: [
        "Encaixe, bloqueio de férias e lista de espera",
        "O profissional vê na hora quem já chegou",
        "Percentual de faltas sempre à vista"
      ],
      tela: {
        src: "/assets/balsamo/hoje.webp",
        w: 1600,
        h: 1000,
        alt: "Tela do dia no Balsamo Clinic com pacientes na recepção, em atendimento e a chegar"
      }
    },
    {
      titulo: "A sala de espera organizada",
      texto: "A chamada aparece na televisão que você já tem.",
      itens: [
        "Nome abreviado na tela, para proteger quem espera",
        "Chamada por guichê e por consultório",
        "Últimas chamadas à vista"
      ],
      tela: {
        src: "/assets/balsamo/tv.webp",
        w: 1600,
        h: 900,
        alt: "Chamada de paciente na TV da sala de espera"
      }
    }
  ],
  segurancaTitulo: "Dado de saúde não é dado comum",
  seguranca: [
    [
      "Prontuário com dono",
      "Só o profissional de saúde escreve. O dono da clínica decide se o resto da equipe pode ler, e cada abertura fica registrada."
    ],
    [
      "Registro que não se apaga",
      "Depois de finalizado, o registro não muda. Correções entram como adendo, com autor e hora."
    ],
    [
      "Um banco por clínica",
      "Os pacientes ficam num banco de dados só seu, com usuário e senha próprios."
    ],
    [
      "Backup cifrado todo dia",
      "Cópia dos bancos e dos arquivos, guardada também fora do servidor."
    ]
  ],
  faq: [
    {
      q: "Quanto custa o Balsamo Clinic?",
      a: "Depende do número de profissionais. Preencha o formulário desta página e a equipe da Agathas Web fala com você."
    },
    {
      q: "Serve para médico e para dentista?",
      a: "Sim. A agenda, a recepção, o financeiro e o prontuário básico atendem os dois. A clínica odontológica tem também o odontograma: marcação por dente e por face, adulto e infantil, com o que o paciente já tinha separado do tratamento a fazer e do que já foi feito. O tratamento vira orçamento, que o paciente aprova pelo celular. Modelos por especialidade médica são a próxima fase."
    },
    {
      q: "O atendimento pelo WhatsApp já funciona?",
      a: "O sistema está preparado para a atendente virtual do Voyia, que consulta horários, marca e remarca pelo WhatsApp oficial. Ela é ligada na implantação de cada clínica."
    },
    {
      q: "Posso parar de usar papel?",
      a: "Ainda não por completo. As normas dos conselhos pedem assinatura digital ICP-Brasil para dispensar o papel, e esse recurso está em desenvolvimento."
    },
    {
      q: "O sistema fica com a marca da clínica?",
      a: "Sim. A clínica tem nome, cor e endereço próprios, inclusive no agendamento e na TV."
    },
    {
      q: "Tem aplicativo?",
      a: "Hoje funciona no navegador do computador, do tablet e do celular. Os aplicativos para a equipe e para o paciente estão em preparação."
    }
  ],
  formTitulo: "Quero conhecer o Balsamo Clinic",
  formTexto: "Conte um pouco da sua clínica. A nossa equipe fala com você pelo WhatsApp para mostrar o sistema. Não envie dados de pacientes.",
  campos: [
    {
      nome: "clinica",
      rotulo: "Clínica",
      placeholder: "Nome da clínica",
      obrigatorio: true
    },
    {
      nome: "cidade",
      rotulo: "Cidade",
      placeholder: "Cidade / UF"
    },
    {
      nome: "tipo",
      rotulo: "Tipo",
      placeholder: "Qual é o tipo de clínica?",
      obrigatorio: true,
      opcoes: [
        "Médica",
        "Odontológica",
        "Médica e odontológica",
        "Outra área da saúde"
      ]
    },
    {
      nome: "profissionais",
      rotulo: "Profissionais",
      placeholder: "Quantos profissionais atendem?",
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
  botao: "Tenho interesse no Balsamo Clinic"
}

export async function generateMetadata({ params }: PageProps<'/[lang]/produtos/balsamo-clinic'>): Promise<Metadata> {
  const { lang } = await params
  if (lang !== 'pt-BR') return {}
  const meta = buildPageMetadata({ lang, path: PATH, title: TITULO, description: PRODUTO.descricao })
  return { ...meta, alternates: { canonical: meta.alternates?.canonical } }
}

export default async function BalsamoClinicPage({ params }: PageProps<'/[lang]/produtos/balsamo-clinic'>) {
  const { lang } = await params
  if (lang !== 'pt-BR') notFound()
  return <PaginaInteresse p={PRODUTO} />
}
