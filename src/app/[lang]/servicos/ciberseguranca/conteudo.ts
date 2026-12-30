import type { Locale } from "@/lib/i18n";

/** Textos da página de cibersegurança. Sem preço: regra do Gutto (30/12/2026), o valor só sai na conversa. */
export type OfertaId = "diagnostico" | "protecao" | "limpeza";

export interface TextosFormulario {
  nome: string;
  documento: string;
  documentoObrigatorio: boolean;
  email: string;
  whatsapp: string;
  servico: string;
  privacidade: [antes: string, link: string, depois: string];
  botao: string;
  enviando: string;
  okTitulo: string;
  okTexto: string;
  erros: { nome: string; documento: string; email: string; whatsapp: string; servico: string; envio: string };
}

interface Conteudo {
  hero: { antes: string; destaque: string; texto: string; cta: string; ctaLimpeza: string };
  sinais: { titulo: string; texto: string; itens: string[] };
  ofertas: { titulo: string; itens: { id: OfertaId; nome: string; quando: string; texto: string; itens: string[]; cta: string }[] };
  verificamos: { titulo: string; itens: [area: string, o_que: string][] };
  passos: { titulo: string; itens: [titulo: string, texto: string][] };
  faq: { titulo: string; itens: { q: string; a: string }[] };
  veja: { consultoria: [string, string]; hospedagem: [string, string] };
  interesse: { titulo: string; texto: string };
  form: TextosFormulario;
}

const ptBR: Conteudo = {
  hero: {
    antes: "Cibersegurança para empresas",
    destaque: "que não têm equipe de segurança",
    texto: "Descobrimos os pontos fracos do seu site, servidor, e-mail e backup, e dizemos o que corrigir primeiro. Sem termos difíceis e sem pânico.",
    cta: "Tenho interesse",
    ctaLimpeza: "Meu site já foi invadido",
  },
  sinais: {
    titulo: "Alguma destas situações acontece aí?",
    texto: "Uma só já é motivo para olhar com calma.",
    itens: [
      "Ninguém sabe dizer quando o site ou o sistema foi atualizado pela última vez.",
      "Existe backup, mas ninguém nunca testou se ele volta.",
      "Quem saiu da empresa ainda pode ter senha de e-mail, site ou servidor.",
      "A mesma senha é usada por várias pessoas ou em vários lugares.",
      "O site abre páginas estranhas, ficou lento de repente ou sumiu do Google.",
    ],
  },
  ofertas: {
    titulo: "Três formas de começar",
    itens: [
      {
        id: "diagnostico",
        nome: "Diagnóstico de segurança",
        quando: "Para saber onde você está",
        texto: "Olhamos o que a sua empresa tem na internet e entregamos um relatório em português claro.",
        itens: ["Site, servidor, e-mail, acessos e backup", "Cada risco com a gravidade e como resolver", "Lista do que corrigir primeiro", "Reunião para explicar o resultado"],
        cta: "Quero o diagnóstico",
      },
      {
        id: "protecao",
        nome: "Proteção mensal",
        quando: "Para manter tudo em dia",
        texto: "Cuidamos da rotina que evita a maior parte dos problemas, e você acompanha por um resumo mensal.",
        itens: ["Atualizações com cópia de segurança antes", "Monitoramento do site e avisos de falha", "Backup criptografado, fora do servidor", "Teste de restauração do backup"],
        cta: "Quero a proteção mensal",
      },
      {
        id: "limpeza",
        nome: "Limpeza de site invadido",
        quando: "Para quem já tem um problema",
        texto: "Tiramos o código malicioso, procuramos por onde entraram e fechamos a porta.",
        itens: ["Cópia do estado atual antes de mexer", "Remoção do código malicioso", "Correção da falha e troca de senhas", "Relatório do que encontramos"],
        cta: "Meu site foi invadido",
      },
    ],
  },
  verificamos: {
    titulo: "O que verificamos no diagnóstico",
    itens: [
      ["Site e sistema", "Versões, complementos, falhas conhecidas e páginas expostas"],
      ["Servidor", "Atualizações, portas abertas, firewall e certificado"],
      ["E-mail", "SPF, DKIM e DMARC, que dificultam golpes em nome da sua empresa"],
      ["Acessos", "Quem entra em quê, senhas repetidas e autenticação em dois fatores"],
      ["Backup", "Se existe, onde fica, se é criptografado e se restaura"],
    ],
  },
  passos: {
    titulo: "Como funciona",
    itens: [
      ["Conversa", "Entendemos o que a empresa usa e o que não pode parar."],
      ["Autorização por escrito", "Você define o que podemos analisar. Sem isso, não testamos nada."],
      ["Análise", "Fazemos a verificação combinada. Risco grave é avisado na hora, sem esperar o relatório."],
      ["Relatório e correção", "Você recebe as prioridades e escolhe: corrigimos nós, a sua equipe ou outro fornecedor."],
    ],
  },
  faq: {
    titulo: "Perguntas frequentes",
    itens: [
      { q: "Como recebo uma proposta?", a: "Preencha o formulário desta página. Falamos com você pelo WhatsApp, entendemos quantos sites, sistemas, servidores e contas de e-mail entram na análise e enviamos o escopo e a proposta antes de você decidir." },
      { q: "Vocês garantem que a minha empresa nunca será invadida?", a: "Não, e desconfie de quem garante. O nosso trabalho é reduzir o risco, perceber o problema cedo e ter um backup que funcione para voltar ao ar." },
      { q: "Já sou cliente da hospedagem gerenciada. Preciso da proteção mensal?", a: "Boa parte dessa rotina já faz parte da hospedagem gerenciada, e você não paga duas vezes por ela. O diagnóstico pode ser útil para o que fica fora do nosso servidor, como acessos, e-mail e outros sistemas." },
      { q: "O diagnóstico é um teste de invasão (pentest)?", a: "Não. O diagnóstico verifica configurações, versões, acessos e falhas conhecidas. O teste de invasão simula um ataque e exige um especialista dedicado. Se o seu caso pedir isso, avisamos e ajudamos a definir o que contratar." },
      { q: "A análise pode tirar o meu site do ar?", a: "A verificação é planejada para não atrapalhar o uso. Qualquer passo com risco de parada só acontece com a sua autorização e em horário combinado." },
      { q: "Isso resolve a LGPD?", a: "Ajuda na parte técnica: acessos, backup, criptografia e registro do que foi feito. A LGPD também envolve contratos, políticas e decisões jurídicas, que precisam do seu advogado." },
    ],
  },
  veja: {
    consultoria: ["Precisa de uma visão mais ampla, com processos, equipe e custos? Veja a", "consultoria em tecnologia"],
    hospedagem: ["Quer que a gente cuide do servidor também? Conheça a", "hospedagem gerenciada"],
  },
  interesse: { titulo: "Conte para nós que você tem interesse", texto: "Preencha os dados e a nossa equipe fala com você pelo WhatsApp para entender o que a sua empresa precisa." },
  form: {
    nome: "Nome completo",
    documento: "CNPJ ou CPF",
    documentoObrigatorio: true,
    email: "E-mail",
    whatsapp: "WhatsApp com DDD",
    servico: "Serviço de interesse",
    privacidade: ["Concordo com a", "política de privacidade", "e com o contato da Agathas Web pelo WhatsApp e por e-mail."],
    botao: "Enviar interesse",
    enviando: "Enviando…",
    okTitulo: "Recebemos o seu interesse!",
    okTexto: "A equipe da Agathas Web vai falar com você pelo WhatsApp informado.",
    erros: {
      nome: "Informe o nome completo.",
      documento: "Confira o CNPJ ou CPF: o número não é válido.",
      email: "Confira o e-mail.",
      whatsapp: "Confira o WhatsApp, com DDD.",
      servico: "Escolha o serviço.",
      envio: "Não foi possível enviar. Recarregue a página e tente de novo.",
    },
  },
};

const es: Conteudo = {
  hero: {
    antes: "Ciberseguridad para empresas",
    destaque: "que no tienen equipo de seguridad",
    texto: "Encontramos los puntos débiles de tu web, servidor, correo y copias de seguridad, y te decimos qué corregir primero. Sin tecnicismos y sin alarmismo.",
    cta: "Me interesa",
    ctaLimpeza: "Ya han hackeado mi web",
  },
  sinais: {
    titulo: "¿Te suena alguna de estas situaciones?",
    texto: "Con una sola ya conviene revisarlo con calma.",
    itens: [
      "Nadie sabe cuándo se actualizó por última vez la web o el sistema.",
      "Hay copias de seguridad, pero nadie ha comprobado si se pueden restaurar.",
      "Quien dejó la empresa puede conservar contraseñas del correo, la web o el servidor.",
      "Varias personas usan la misma contraseña, o se repite en varios sitios.",
      "La web abre páginas extrañas, va lenta de repente o ha desaparecido de Google.",
    ],
  },
  ofertas: {
    titulo: "Tres formas de empezar",
    itens: [
      {
        id: "diagnostico",
        nome: "Diagnóstico de seguridad",
        quando: "Para saber dónde estás",
        texto: "Revisamos lo que tu empresa tiene en internet y entregamos un informe claro.",
        itens: ["Web, servidor, correo, accesos y copias de seguridad", "Cada riesgo con su gravedad y su solución", "Lista de lo que hay que corregir primero", "Reunión para explicar el resultado"],
        cta: "Quiero el diagnóstico",
      },
      {
        id: "protecao",
        nome: "Protección mensual",
        quando: "Para mantener todo al día",
        texto: "Nos ocupamos de la rutina que evita la mayor parte de los problemas, y tú la sigues con un resumen mensual.",
        itens: ["Actualizaciones con copia de seguridad previa", "Supervisión de la web y avisos de fallos", "Copia cifrada, fuera del servidor", "Prueba de restauración de la copia"],
        cta: "Quiero la protección mensual",
      },
      {
        id: "limpeza",
        nome: "Limpieza de web hackeada",
        quando: "Para quien ya tiene un problema",
        texto: "Eliminamos el código malicioso, buscamos por dónde entraron y cerramos la puerta.",
        itens: ["Copia del estado actual antes de tocar nada", "Eliminación del código malicioso", "Corrección del fallo y cambio de contraseñas", "Informe de lo que encontramos"],
        cta: "Han hackeado mi web",
      },
    ],
  },
  verificamos: {
    titulo: "Qué revisamos en el diagnóstico",
    itens: [
      ["Web y sistema", "Versiones, complementos, fallos conocidos y páginas expuestas"],
      ["Servidor", "Actualizaciones, puertos abiertos, cortafuegos y certificado"],
      ["Correo", "SPF, DKIM y DMARC, que dificultan las estafas en nombre de tu empresa"],
      ["Accesos", "Quién entra en qué, contraseñas repetidas y autenticación en dos pasos"],
      ["Copias de seguridad", "Si existen, dónde están, si están cifradas y si se restauran"],
    ],
  },
  passos: {
    titulo: "Cómo funciona",
    itens: [
      ["Conversación", "Entendemos qué usa la empresa y qué no puede parar."],
      ["Autorización por escrito", "Tú defines qué podemos analizar. Sin eso, no probamos nada."],
      ["Análisis", "Hacemos la revisión acordada. Un riesgo grave se avisa al momento, sin esperar al informe."],
      ["Informe y corrección", "Recibes las prioridades y eliges: lo corregimos nosotros, tu equipo u otro proveedor."],
    ],
  },
  faq: {
    titulo: "Preguntas frecuentes",
    itens: [
      { q: "¿Cómo recibo una propuesta?", a: "Rellena el formulario de esta página. Te contactamos, vemos cuántas webs, sistemas, servidores y cuentas de correo entran en el análisis y te enviamos el alcance y la propuesta antes de que decidas." },
      { q: "¿Garantizáis que nunca atacarán mi empresa?", a: "No, y desconfía de quien lo garantice. Nuestro trabajo es reducir el riesgo, detectar pronto el problema y tener una copia que funcione para volver a estar en línea." },
      { q: "Ya soy cliente del alojamiento gestionado. ¿Necesito la protección mensual?", a: "Buena parte de esa rutina ya está incluida en el alojamiento gestionado, y no la pagas dos veces. El diagnóstico puede servirte para lo que queda fuera de nuestro servidor, como accesos, correo y otros sistemas." },
      { q: "¿El diagnóstico es un test de intrusión (pentest)?", a: "No. El diagnóstico revisa configuraciones, versiones, accesos y fallos conocidos. El test de intrusión simula un ataque y exige un especialista dedicado. Si tu caso lo requiere, te avisamos y te ayudamos a definir qué contratar." },
      { q: "¿El análisis puede dejar mi web fuera de línea?", a: "La revisión se planifica para no molestar. Cualquier paso con riesgo de parada se hace solo con tu autorización y en un horario acordado." },
      { q: "¿Esto resuelve el RGPD?", a: "Ayuda en la parte técnica: accesos, copias, cifrado y registro de lo realizado. El RGPD también implica contratos, políticas y decisiones jurídicas, que necesitan a tu abogado." },
    ],
  },
  veja: {
    consultoria: ["¿Necesitas una visión más amplia, con procesos, equipo y costes? Mira la", "consultoría tecnológica"],
    hospedagem: ["¿Quieres que también cuidemos del servidor? Conoce el", "alojamiento gestionado"],
  },
  interesse: { titulo: "Cuéntanos que te interesa", texto: "Rellena los datos y nuestro equipo te contactará para entender qué necesita tu empresa." },
  form: {
    nome: "Nombre completo",
    documento: "NIF de la empresa o personal (opcional)",
    documentoObrigatorio: false,
    email: "Correo electrónico",
    whatsapp: "WhatsApp con prefijo (+34…)",
    servico: "Servicio de interés",
    privacidade: ["Acepto la", "política de privacidad", "y que Agathas Web me contacte por WhatsApp y correo."],
    botao: "Enviar",
    enviando: "Enviando…",
    okTitulo: "¡Hemos recibido tu interés!",
    okTexto: "El equipo de Agathas Web te contactará con los datos que has indicado.",
    erros: {
      nome: "Indica tu nombre completo.",
      documento: "Revisa el NIF.",
      email: "Revisa el correo electrónico.",
      whatsapp: "Revisa el WhatsApp, con el prefijo del país (por ejemplo, +34).",
      servico: "Elige el servicio.",
      envio: "No se ha podido enviar. Recarga la página e inténtalo de nuevo.",
    },
  },
};

const enUS: Conteudo = {
  hero: {
    antes: "Cybersecurity for companies",
    destaque: "without a security team",
    texto: "We find the weak spots in your website, server, email and backups, and tell you what to fix first. No jargon, no scare tactics.",
    cta: "I'm interested",
    ctaLimpeza: "My website has been hacked",
  },
  sinais: {
    titulo: "Does any of this sound familiar?",
    texto: "Even one is reason enough to take a closer look.",
    itens: [
      "Nobody knows when the website or system was last updated.",
      "There is a backup, but nobody has ever tested whether it restores.",
      "People who left the company may still have email, website or server passwords.",
      "The same password is shared by several people or used in several places.",
      "The website opens strange pages, suddenly got slow or disappeared from Google.",
    ],
  },
  ofertas: {
    titulo: "Three ways to start",
    itens: [
      {
        id: "diagnostico",
        nome: "Security assessment",
        quando: "To know where you stand",
        texto: "We review what your company has online and deliver a report in plain English.",
        itens: ["Website, server, email, access and backups", "Each risk with its severity and how to fix it", "A list of what to fix first", "A meeting to walk you through the results"],
        cta: "I want the assessment",
      },
      {
        id: "protecao",
        nome: "Monthly protection",
        quando: "To keep everything up to date",
        texto: "We handle the routine that prevents most problems, and you follow along with a monthly summary.",
        itens: ["Updates, always with a backup first", "Website monitoring and failure alerts", "Encrypted backups, stored off the server", "Backup restore testing"],
        cta: "I want monthly protection",
      },
      {
        id: "limpeza",
        nome: "Hacked website cleanup",
        quando: "If you already have a problem",
        texto: "We remove the malicious code, look for how they got in and close the door.",
        itens: ["A copy of the current state before we touch anything", "Malicious code removal", "Fixing the flaw and changing passwords", "A report of what we found"],
        cta: "My website was hacked",
      },
    ],
  },
  verificamos: {
    titulo: "What we check in the assessment",
    itens: [
      ["Website and system", "Versions, plugins, known flaws and exposed pages"],
      ["Server", "Updates, open ports, firewall and certificate"],
      ["Email", "SPF, DKIM and DMARC, which make it harder to run scams in your company's name"],
      ["Access", "Who can get into what, reused passwords and two-factor authentication"],
      ["Backups", "Whether they exist, where they are, whether they are encrypted and whether they restore"],
    ],
  },
  passos: {
    titulo: "How it works",
    itens: [
      ["Conversation", "We learn what your company uses and what cannot stop."],
      ["Written authorization", "You decide what we may analyze. Without it, we test nothing."],
      ["Analysis", "We run the agreed checks. Serious risks are reported right away, without waiting for the report."],
      ["Report and fixes", "You get the priorities and choose who fixes them: us, your team or another provider."],
    ],
  },
  faq: {
    titulo: "Frequently asked questions",
    itens: [
      { q: "How do I get a proposal?", a: "Fill in the form on this page. We will contact you, work out how many websites, systems, servers and email accounts are included, and send the scope and proposal before you decide." },
      { q: "Do you guarantee my company will never be hacked?", a: "No, and be wary of anyone who does. Our job is to reduce the risk, spot problems early and have a working backup to get you back online." },
      { q: "I'm already a managed hosting client. Do I need monthly protection?", a: "Much of that routine is already part of managed hosting, and you don't pay for it twice. The assessment can still help with what sits outside our server, such as access, email and other systems." },
      { q: "Is the assessment a penetration test?", a: "No. The assessment checks settings, versions, access and known flaws. A penetration test simulates an attack and requires a dedicated specialist. If your case calls for one, we will tell you and help define what to hire." },
      { q: "Can the analysis take my website down?", a: "The checks are planned so they don't get in the way. Any step with a risk of downtime only happens with your authorization and at an agreed time." },
      { q: "Does this make us compliant with privacy laws?", a: "It helps with the technical side: access, backups, encryption and records of what was done. Compliance also involves contracts, policies and legal decisions, which need your attorney." },
    ],
  },
  veja: {
    consultoria: ["Need a broader view, with processes, team and costs? See our", "technology consulting"],
    hospedagem: ["Want us to look after the server too? See our", "managed hosting"],
  },
  interesse: { titulo: "Tell us you're interested", texto: "Fill in your details and our team will contact you to understand what your company needs." },
  form: {
    nome: "Full name",
    documento: "Company tax ID / EIN (optional)",
    documentoObrigatorio: false,
    email: "Email",
    whatsapp: "WhatsApp with country code (+1…)",
    servico: "Service you're interested in",
    privacidade: ["I agree to the", "privacy policy", "and to being contacted by Agathas Web via WhatsApp and email."],
    botao: "Send",
    enviando: "Sending…",
    okTitulo: "We got your message!",
    okTexto: "The Agathas Web team will contact you using the details you provided.",
    erros: {
      nome: "Enter your full name.",
      documento: "Check the tax ID.",
      email: "Check the email address.",
      whatsapp: "Check the WhatsApp number, including the country code (for example, +1).",
      servico: "Choose a service.",
      envio: "We couldn't send it. Reload the page and try again.",
    },
  },
};

const enGB: Conteudo = {
  ...enUS,
  passos: {
    ...enUS.passos,
    itens: [
      enUS.passos.itens[0],
      ["Written authorisation", "You decide what we may analyse. Without it, we test nothing."],
      enUS.passos.itens[2],
      enUS.passos.itens[3],
    ],
  },
  faq: {
    ...enUS.faq,
    itens: [
      ...enUS.faq.itens.slice(0, 4),
      { q: "Can the analysis take my website down?", a: "The checks are planned so they don't get in the way. Any step with a risk of downtime only happens with your authorisation and at an agreed time." },
      { q: "Does this make us UK GDPR compliant?", a: "It helps with the technical side: access, backups, encryption and records of what was done. UK GDPR also involves contracts, policies and legal decisions, which need your solicitor." },
    ],
  },
  veja: { ...enUS.veja, consultoria: ["Need a broader view, with processes, team and costs? See our", "technology consultancy"] },
  form: {
    ...enUS.form,
    documento: "Company number (optional)",
    whatsapp: "WhatsApp with country code (+44…)",
    erros: { ...enUS.form.erros, documento: "Check the company number.", whatsapp: "Check the WhatsApp number, including the country code (for example, +44)." },
  },
};

export const CONTEUDO: Record<Locale, Conteudo> = { "pt-BR": ptBR, es, "en-US": enUS, "en-GB": enGB };
