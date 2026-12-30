import { assuntoDaCategoria, type ProdutoBlog } from "@/lib/blog-assunto";

/**
 * De qual produto é este lead? Vira `dados_extras.formulario` no YESHUA ("produto_voyia"...), que
 * escolhe o modelo de WhatsApp do primeiro contato e, por ele, o roteiro da IA no Voyia.
 *
 * Só leads em português do Brasil: os modelos e a operação do 62 99508-2785 são em pt-BR. Post de
 * conteúdo do blog e checkout devolvem null (sem disparo).
 */
export type ProdutoLead =
  | "voyia" | "salomao" | "sk_render" | "moodle" | "sites_sistemas" | "hospedagem"
  | "yeshua" | "savemind" | "fittracker" | "abdom" | "balsamo" | "trafego" | "geral";

/** Trecho do endereço → produto. A ordem importa: o mais específico primeiro. */
const POR_PAGINA: [string, ProdutoLead][] = [
  ["/produtos/voyia", "voyia"],
  ["/produtos/salomao", "salomao"],
  ["/produtos/sk-render", "sk_render"],
  ["/produtos/hospedagem-moodle", "moodle"],
  ["/produtos/aplicativo-moodle", "moodle"],
  ["/servicos/moodle", "moodle"],
  ["/produtos/hospedagem-gerenciada", "hospedagem"],
  ["/produtos/yeshua", "yeshua"],
  ["/produtos/savemind-world", "savemind"],
  ["/produtos/fittracker-gym", "fittracker"],
  ["/produtos/abdom", "abdom"],
  ["/produtos/balsamo-clinic", "balsamo"],
  ["/servicos/desenvolvimento", "sites_sistemas"],
];

/** Etiqueta do contato no Voyia, para produtos que a equipe filtra por etiqueta. */
const ETIQUETA: Partial<Record<ProdutoLead, string>> = { abdom: "abdom", balsamo: "balsamo clinic" };

export function etiquetaDoProduto(originPage: string | null | undefined): string | null {
  const pagina = (originPage ?? "").toLowerCase();
  // Cibersegurança só tem a etiqueta: no WhatsApp o primeiro contato é o modelo geral (não há modelo próprio).
  if (pagina.includes("/servicos/ciberseguranca")) return "ciberseguranca";
  const produto = POR_PAGINA.find(([trecho]) => pagina.includes(trecho))?.[1];
  return (produto && ETIQUETA[produto]) ?? null;
}

/** Opção escolhida no formulário de contato (ver SERVICE_VALUE em ContactForm). */
const POR_SERVICO: Record<string, ProdutoLead> = {
  desenvolvimento: "sites_sistemas",
  moodle: "moodle",
  "hospedagem-moodle": "moodle",
  "hospedagem-gerenciada": "hospedagem",
  voyia: "voyia",
  yeshua: "yeshua",
};

const POR_BLOG: Record<ProdutoBlog, ProdutoLead> = {
  voyia: "voyia",
  salomao: "salomao",
  moodle: "moodle",
  trafego: "trafego",
};

export function formularioDoLead(
  lead: { source: string; origin_page?: string | null; service?: string | null; locale?: string | null },
  categoriaBlog: string | null,
): string | null {
  if (lead.source !== "whatsapp_cta" && lead.source !== "contact_form") return null;
  if (lead.locale && lead.locale !== "pt-BR") return null;

  if (categoriaBlog !== null) {
    const assunto = assuntoDaCategoria(categoriaBlog);
    return assunto.tipo === "produto" ? `produto_${POR_BLOG[assunto.produto]}` : null;
  }

  const servico = POR_SERVICO[lead.service ?? ""];
  if (lead.source === "contact_form" && servico) return `produto_${servico}`;

  const pagina = (lead.origin_page ?? "").toLowerCase();
  const produto = POR_PAGINA.find(([trecho]) => pagina.includes(trecho))?.[1];
  return `produto_${produto ?? "geral"}`;
}
