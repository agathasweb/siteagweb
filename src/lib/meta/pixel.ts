/**
 * Wrapper client do Meta Pixel — dispara eventos com `event_id` explícito pra
 * deduplicar com o CAPI server.
 *
 * O base code do fbq é injetado pelo <MetaPixel/> no layout. Aqui só
 * encapsulamos as chamadas pra ter tipagem + checagem de existência.
 */

import type { MetaStandardEvent, MetaCustomData } from "./capi";
import { getClientPixels } from "./config";
import { PIXEL_PRODUTO, produtoComPixel } from "./pixel-produto";
import { ehPaginaSalomao } from "./salomao";

declare global {
  interface Window {
    fbq?: ((
      cmd: "init" | "track" | "trackCustom" | "trackSingle" | "trackSingleCustom" | "consent",
      ...args: unknown[]
    ) => void) & {
      callMethod?: unknown;
      queue?: unknown[];
      loaded?: boolean;
      version?: string;
    };
    __pixelsIniciados?: string[];
  }
}

export function isPixelReady(): boolean {
  return typeof window !== "undefined" && typeof window.fbq === "function";
}

/** Pixels que recebem os eventos desta página; null = todos os já iniciados (páginas do Salomão). */
export function pixelsDaPagina(): string[] | null {
  const { hostname, pathname } = window.location;
  if (ehPaginaSalomao(hostname, pathname)) return null;
  const produto = produtoComPixel(pathname);
  return produto ? [PIXEL_PRODUTO[produto].pixelId] : getClientPixels().map((p) => p.id);
}

/** Inicia o pixel uma vez só. Devolve true se foi agora (quem chama decide mandar o PageView). */
export function iniciarPixel(pixelId: string): boolean {
  if (!isPixelReady()) return false;
  const prontos = (window.__pixelsIniciados ??= []);
  if (prontos.includes(pixelId)) return false;
  prontos.push(pixelId);
  window.fbq!("init", pixelId);
  return true;
}

/**
 * Dispara um evento padrão Meta no client com event_id explícito.
 *
 * Vai só para o(s) pixel(s) da página atual: depois de navegar entre produtos sem recarregar, há
 * mais de um pixel iniciado e o `track` comum mandaria o evento para todos.
 *
 * O mesmo `eventId` PRECISA ser enviado pelo servidor via CAPI pra Meta
 * deduplicar — caso contrário 1 conversão vira 2.
 */
export function trackPixelEvent(
  eventName: MetaStandardEvent,
  eventId: string,
  customData?: MetaCustomData,
): void {
  if (!isPixelReady()) return;
  const pixels = pixelsDaPagina();
  if (!pixels) {
    window.fbq!("track", eventName, customData ?? {}, { eventID: eventId });
    return;
  }
  for (const id of pixels) {
    iniciarPixel(id);
    window.fbq!("trackSingle", id, eventName, customData ?? {}, { eventID: eventId });
  }
}

/** Evento customizado (não-padrão). Útil pra micro-conversões. */
export function trackPixelCustom(
  eventName: string,
  eventId: string,
  customData?: Record<string, unknown>,
): void {
  if (!isPixelReady()) return;
  window.fbq!("trackCustom", eventName, customData ?? {}, { eventID: eventId });
}

/**
 * Evento para UM pixel só (ex.: pixel exclusivo do Salomão). Sem `pixelId`, cai no `track` normal
 * (todos os pixels da página). O CAPI do servidor espelha com o mesmo event_id.
 */
export function trackPixelEventSingle(
  pixelId: string | null | undefined,
  eventName: MetaStandardEvent,
  eventId: string,
  customData?: MetaCustomData,
): void {
  if (!isPixelReady()) return;
  if (!pixelId) {
    window.fbq!("track", eventName, customData ?? {}, { eventID: eventId });
    return;
  }
  window.fbq!("trackSingle", pixelId, eventName, customData ?? {}, { eventID: eventId });
}

/** Evento customizado para UM pixel só (ex.: "EnviouDemonstracao" no pixel do Salomão). O servidor espelha via CAPI com o mesmo event_id. */
export function trackPixelCustomSingle(
  pixelId: string | null | undefined,
  eventName: string,
  eventId: string,
  customData?: Record<string, unknown>,
): void {
  if (!isPixelReady()) return;
  if (!pixelId) {
    window.fbq!("trackCustom", eventName, customData ?? {}, { eventID: eventId });
    return;
  }
  window.fbq!("trackSingleCustom", pixelId, eventName, customData ?? {}, { eventID: eventId });
}
