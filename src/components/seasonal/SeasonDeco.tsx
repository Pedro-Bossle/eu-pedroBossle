/**
 * Enfeite do tema num ponto fixo do site (balões do topo, logo, cookies, WhatsApp).
 * O tamanho é proporcional ao elemento: pequeno no logo e no 🍪, médio nos balões.
 * O pai precisa ser `relative` e NÃO pode ter overflow-hidden.
 */
import type { ComponentType, SVGProps } from "react";
import { useSeason } from "../../lib/seasonal/useSeason";
import type { SeasonSlug } from "../../lib/seasonal/schedule";
import { Abobora, Azevinho, Confete, Estrela, Etiqueta, Gorro, Morcego, MorcegoPendurado, Orelhas, Ovo, Pinheiro, Teia } from "./art";

export type DecoSlot = "balloon-0" | "balloon-1" | "balloon-2" | "balloon-3" | "logo" | "cookie" | "cookie-card" | "fab" | "models-cta" | "title" | "name-dot" | "profile-card" | "profile-card-2";

type Art = ComponentType<SVGProps<SVGSVGElement>>;
/** [desenho, classes de posição/tamanho, atrás do elemento?] */
type Place = [Art, string, boolean?];

/*
 * Medidas pensadas para cada elemento:
 * - bolinha do logo: 10–16px → enfeite ~1.3× a bolinha (em %)
 * - 🍪 (14px) → 15px
 * - balões (~76px de altura) → 26–32px
 * - botão do WhatsApp (52–56px) → 22–26px
 */
const MAP: Record<SeasonSlug, Partial<Record<DecoSlot, Place>>> = {
  natal: {
    // Portfólio
    title: [Gorro, "-top-[14px] -right-[20px] w-[24px] rotate-[18deg] sm:w-[28px]"],
    "name-dot": [Gorro, "bottom-[0.32em] -left-[0.12em] w-[0.42em] -rotate-[14deg]"],
    "profile-card": [Gorro, "-top-[22px] -right-[12px] w-[44px] rotate-[16deg]"],
    "profile-card-2": [Azevinho, "-bottom-[14px] -left-[12px] w-[40px] -rotate-[10deg]"],
    "balloon-0": [Gorro, "-top-[17px] -right-[6px] w-8 rotate-[14deg]"],
    "balloon-2": [Azevinho, "-bottom-[11px] -left-[9px] w-[30px] -rotate-[10deg]"],
    logo: [Gorro, "bottom-[62%] -left-[22%] w-[150%] -rotate-[12deg]"],
    cookie: [Gorro, "-top-[9px] -left-[2px] w-[16px] -rotate-[14deg]"],
    fab: [Gorro, "-top-[13px] -right-[3px] w-[26px] rotate-[16deg]"],
    // Em pé na borda de cima do card "Sem ideia de site?" (abaixo dos modelos)
    "models-cta": [Pinheiro, "bottom-[calc(100%-3px)] right-6 w-[38px] sm:right-10 sm:w-[52px]"],
  },
  "ano-novo": {
    title: [Estrela, "-top-[12px] -right-[22px] w-[22px] sm:w-[24px]"],
    "name-dot": [Estrela, "bottom-[0.3em] left-[0.05em] w-[0.34em]"],
    "profile-card": [Estrela, "-top-[16px] -right-[14px] w-[34px] rotate-[8deg]"],
    "profile-card-2": [Confete, "-bottom-[14px] -left-[12px] w-[38px]"],
    "balloon-0": [Estrela, "-top-[13px] -right-[11px] w-[26px] rotate-[8deg]"],
    "balloon-2": [Confete, "-bottom-[12px] -left-[10px] w-[28px]"],
    logo: [Estrela, "bottom-[55%] left-[55%] w-[110%]"],
    "cookie-card": [Estrela, "-top-[11px] -right-[9px] w-[22px] rotate-[8deg]"],
    fab: [Estrela, "-top-[10px] -right-[8px] w-[22px]"],
  },
  pascoa: {
    title: [Orelhas, "-top-[24px] right-[10%] w-[22px]", true],
    "name-dot": [Orelhas, "bottom-[0.28em] left-[0.02em] w-[0.26em]", true],
    "profile-card": [Orelhas, "-top-[38px] right-16 w-[34px] rotate-[4deg]", true],
    "profile-card-2": [Ovo, "-bottom-[12px] -left-[8px] w-[26px] -rotate-[12deg]"],
    "balloon-0": [Orelhas, "-top-[27px] right-16 w-[25px] rotate-[4deg]", true],
    "balloon-2": [Ovo, "-bottom-[9px] -right-[5px] w-[19px] rotate-[12deg]"],
    logo: [Orelhas, "bottom-[78%] left-[2%] w-[96%]"],
    cookie: [Orelhas, "bottom-[78%] left-[3px] w-[12px]"],
    fab: [Orelhas, "bottom-[86%] right-[15px] w-[22px]"],
  },
  halloween: {
    title: [MorcegoPendurado, "-top-[26px] -right-[26px] w-[26px] [&>svg]:origin-top [&>svg]:animate-[season-swing_3.2s_ease-in-out_infinite]"],
    "name-dot": [Morcego, "bottom-[0.34em] -left-[0.2em] w-[0.6em]"],
    "profile-card": [Teia, "top-[8px] right-[8px] w-12 text-neutral-500 dark:text-neutral-300"],
    "profile-card-2": [Abobora, "-bottom-[14px] -left-[10px] w-[38px] -rotate-[6deg]"],
    "balloon-0": [MorcegoPendurado, "-top-[26px] right-16 w-[30px] [&>svg]:origin-top [&>svg]:animate-[season-swing_3.2s_ease-in-out_infinite]"],
    "balloon-1": [Teia, "top-[3px] right-[3px] w-9 text-neutral-500 dark:text-neutral-300"],
    "balloon-2": [Abobora, "-bottom-[10px] -left-[8px] w-[26px] -rotate-[6deg]"],
    logo: [Morcego, "bottom-[70%] left-[40%] w-[150%]"],
    "cookie-card": [Abobora, "-top-[12px] -right-[8px] w-[22px] rotate-[8deg]"],
    fab: [Morcego, "-top-[8px] -right-[10px] w-[28px] rotate-[10deg]"],
  },
  "black-friday": {
    title: [Etiqueta, "-top-[12px] -right-[34px] w-[30px] rotate-[14deg]"],
    "profile-card": [Etiqueta, "-top-[14px] -right-[16px] w-[46px] rotate-[14deg]"],
    "balloon-0": [Etiqueta, "-top-[11px] -right-[10px] w-[34px] rotate-[14deg]"],
    "cookie-card": [Etiqueta, "-top-[10px] -right-[10px] w-[28px] rotate-[12deg]"],
    fab: [Etiqueta, "-top-[9px] -right-[12px] w-[28px] rotate-[14deg]"],
  },
};

export default function SeasonDeco({ slot }: { slot: DecoSlot }) {
  const season = useSeason();
  const place = season ? MAP[season.slug][slot] : undefined;
  if (!place) return null;
  const [Art, cls, behind] = place;
  return (
    <span
      aria-hidden
      className={`season-pop pointer-events-none absolute block select-none [&>svg]:block [&>svg]:h-auto [&>svg]:w-full ${behind ? "-z-10" : "z-20"} drop-shadow-[0_2px_2px_rgb(0_0_0/0.18)] ${cls}`}
    >
      <Art />
    </span>
  );
}
