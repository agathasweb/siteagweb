import "server-only";
import { cookies } from "next/headers";
import { lerVisita, VISITA_COOKIE, type Visita } from "./visita";

/** Origem da visita de quem está enviando o formulário. Nunca lança: o lead vale mais que ela. */
export async function visitaDoPedido(): Promise<Visita | null> {
  try {
    const bruto = (await cookies()).get(VISITA_COOKIE)?.value;
    // O Next já decodifica o valor; um "%" solto no texto faria a segunda decodificação falhar.
    return lerVisita(bruto && bruto.startsWith("{") ? encodeURIComponent(bruto) : bruto);
  } catch {
    return null;
  }
}
