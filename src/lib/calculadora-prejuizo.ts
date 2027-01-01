/**
 * Calculadora "quanto custa deixar como está" das páginas de produto (só pt-BR).
 * Ângulo decidido pelo Gutto em 01/01/2027: vender o prejuízo evitado, com os números do próprio cliente.
 * Regras: nada de média de mercado ou promessa de recuperação. Os valores iniciais são exemplo e a página diz isso.
 * Em `comoAjuda` entra só o que o produto já faz.
 */
export interface CampoCalculadora { id: string; rotulo: string; inicial: number; min: number; max: number; passo: number; moeda?: boolean; sufixo?: string }
export interface ConfigCalculadora {
  titulo: string
  texto: string
  campos: CampoCalculadora[]
  /** Valor em reais do resultado principal. */
  conta: (v: Record<string, number>) => number
  rotuloResultado: string
  /** A conta escrita, para o visitante conferir. */
  explica: string
  /** Mostra também o valor de 12 meses. */
  anual?: boolean
  comoAjudaTitulo: string
  comoAjuda: string[]
}

export const CALCULADORAS = {
  voyia: {
    titulo: 'Quanto custa um cliente sem resposta?',
    texto: 'Quem chama no WhatsApp quer comprar agora. Coloque os números da sua empresa e veja o valor que fica parado na caixa de entrada.',
    campos: [
      { id: 'contatos', rotulo: 'Contatos novos por mês', inicial: 200, min: 10, max: 3000, passo: 10 },
      { id: 'sem', rotulo: 'De cada 100, quantos ficam sem resposta ou sem retorno', inicial: 20, min: 0, max: 100, passo: 1 },
      { id: 'fecha', rotulo: 'De cada 100 bem atendidos, quantos compram', inicial: 10, min: 1, max: 100, passo: 1 },
      { id: 'ticket', rotulo: 'Valor médio da venda', inicial: 300, min: 10, max: 10000, passo: 10, moeda: true },
    ],
    conta: (v) => v.contatos * (v.sem / 100) * (v.fecha / 100) * v.ticket,
    rotuloResultado: 'em vendas que podem estar ficando para trás por mês',
    explica: 'Contatos sem resposta × taxa de compra × valor médio da venda.',
    anual: true,
    comoAjudaTitulo: 'O que o Voyia faz com isso',
    comoAjuda: ['A IA atende na hora, inclusive à noite e no fim de semana', 'Quem parou de responder recebe um retorno antes de a janela de 24 horas fechar', 'O relatório mostra o tempo de resposta e o desempenho de cada atendente'],
  },
  salomao: {
    titulo: 'Quanto a sua escola tem em atraso hoje?',
    texto: 'Mensalidade atrasada não aparece como prejuízo na planilha, mas falta no caixa. Faça a conta com os números da sua escola.',
    campos: [
      { id: 'alunos', rotulo: 'Alunos matriculados', inicial: 200, min: 20, max: 2000, passo: 10 },
      { id: 'mensalidade', rotulo: 'Mensalidade média', inicial: 600, min: 50, max: 5000, passo: 10, moeda: true },
      { id: 'atraso', rotulo: 'De cada 100 famílias, quantas estão em atraso', inicial: 10, min: 0, max: 100, passo: 1 },
    ],
    conta: (v) => v.alunos * (v.atraso / 100) * v.mensalidade,
    rotuloResultado: 'em atraso a cada mês',
    explica: 'Alunos × parcela de famílias em atraso × mensalidade média.',
    comoAjudaTitulo: 'O que o Salomão faz com isso',
    comoAjuda: ['Painel com quem está em atraso e há quanto tempo', 'Lembrete automático no celular da família, sem ligação constrangedora', 'O diretor acompanha o número, em vez de descobrir no fim do mês'],
  },
  fittracker: {
    titulo: 'Quanto custa cada aluno que sai?',
    texto: 'Quem cancela leva embora todas as mensalidades que ainda pagaria. Coloque os números da sua academia.',
    campos: [
      { id: 'saem', rotulo: 'Alunos que saem por mês', inicial: 15, min: 0, max: 200, passo: 1 },
      { id: 'mensalidade', rotulo: 'Mensalidade média', inicial: 130, min: 30, max: 1000, passo: 5, moeda: true },
      { id: 'meses', rotulo: 'Meses que cada um ainda poderia ficar', inicial: 6, min: 1, max: 24, passo: 1 },
    ],
    conta: (v) => v.saem * v.mensalidade * v.meses,
    rotuloResultado: 'em mensalidades futuras que saem pela porta a cada mês',
    explica: 'Alunos que saem × mensalidade × meses que ainda ficariam.',
    comoAjudaTitulo: 'O que o FitTracker Gym faz com isso',
    comoAjuda: ['Lista de quem vence nos próximos 30 dias, para falar antes de o contrato acabar', 'Lista de quem está em atraso, com a mensagem de WhatsApp pronta', 'Acompanhamento de quem fez aula experimental e virou aluno'],
  },
  yeshua: {
    titulo: 'Quanto custa montar relatório na mão?',
    texto: 'Abrir conta por conta, copiar número e conferir planilha também tem preço. Faça a conta da sua agência.',
    campos: [
      { id: 'clientes', rotulo: 'Clientes atendidos', inicial: 15, min: 1, max: 200, passo: 1 },
      { id: 'horas', rotulo: 'Horas por mês juntando dados de cada um', inicial: 2, min: 0.5, max: 20, passo: 0.5, sufixo: ' h' },
      { id: 'hora', rotulo: 'Custo da hora da equipe', inicial: 40, min: 10, max: 300, passo: 5, moeda: true },
    ],
    conta: (v) => v.clientes * v.horas * v.hora,
    rotuloResultado: 'por mês em trabalho manual',
    explica: 'Clientes × horas por cliente × custo da hora.',
    anual: true,
    comoAjudaTitulo: 'O que o YESHUA faz com isso',
    comoAjuda: ['Traz o gasto real da Meta e do Google por conta e por campanha', 'Cada lead chega com a origem: rede, campanha e anúncio', 'Alerta de conta, saldo e lead antes de o cliente perguntar'],
  },
  balsamo: {
    titulo: 'Quanto custa uma cadeira vazia?',
    texto: 'O paciente que falta sem avisar ocupa um horário que outro queria. Coloque os números da sua clínica.',
    campos: [
      { id: 'faltas', rotulo: 'Faltas por semana', inicial: 6, min: 0, max: 100, passo: 1 },
      { id: 'consulta', rotulo: 'Valor médio da consulta', inicial: 250, min: 50, max: 2000, passo: 10, moeda: true },
    ],
    conta: (v) => v.faltas * v.consulta * 4,
    rotuloResultado: 'em horários vazios a cada 4 semanas',
    explica: 'Faltas por semana × valor da consulta × 4 semanas.',
    comoAjudaTitulo: 'O que o Balsamo Clinic faz com isso',
    comoAjuda: ['O paciente confirma, remarca ou desmarca por link', 'A lista de espera ajuda a preencher o horário que abriu', 'O percentual de faltas fica sempre à vista'],
  },
  abdom: {
    titulo: 'Quanto custa procurar intimação na mão?',
    texto: 'Entrar em tribunal por tribunal todo dia consome a hora mais cara do escritório. Faça a conta.',
    campos: [
      { id: 'minutos', rotulo: 'Minutos por dia conferindo publicações e prazos', inicial: 40, min: 0, max: 300, passo: 5, sufixo: ' min' },
      { id: 'hora', rotulo: 'Valor da hora de quem confere', inicial: 100, min: 20, max: 1000, passo: 10, moeda: true },
    ],
    conta: (v) => (v.minutos / 60) * v.hora * 22,
    rotuloResultado: 'por mês em conferência manual',
    explica: 'Minutos por dia × valor da hora × 22 dias úteis.',
    anual: true,
    comoAjudaTitulo: 'O que o Abdom faz com isso',
    comoAjuda: ['Consulta o diário nacional do CNJ três vezes por dia e avisa se uma consulta falhar', 'Mostra o prazo contado dia por dia, para você conferir', 'Cada prazo tem um responsável. A conferência final é sempre do advogado'],
  },
} satisfies Record<string, ConfigCalculadora>

export type ProdutoCalculadora = keyof typeof CALCULADORAS
