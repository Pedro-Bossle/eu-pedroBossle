import type { SeasonSlug } from "../../lib/seasonal/schedule";
import { Abobora, Estrela, Etiqueta, Floco, Gorro, Ovo } from "./art";

type Pair = { bar: string; cta: string };

/**
 * Cores da barra de cada tema, com versão clara e escura.
 * - `site`: segue o modo atual (claro + variantes dark:) — usado no site e nas listas do painel
 * - `light` / `dark`: cada versão fixa — usadas na prévia lado a lado do editor
 * As classes são escritas por extenso (o Tailwind só gera as que encontra no código).
 */
export const SEASON_LOOK: Record<SeasonSlug, { site: Pair; light: Pair; dark: Pair; Icon: typeof Gorro }> = {
  natal: {
    Icon: Floco,
    light: { bar: "bg-[#b3261e] text-white", cta: "bg-white text-[#b3261e]" },
    dark: { bar: "bg-[#2a1214] text-[#ffd9d4]", cta: "bg-[#e5484d] text-white" },
    site: {
      bar: "bg-[#b3261e] text-white dark:bg-[#2a1214] dark:text-[#ffd9d4]",
      cta: "bg-white text-[#b3261e] dark:bg-[#e5484d] dark:text-white",
    },
  },
  "ano-novo": {
    Icon: Estrela,
    light: { bar: "bg-[#0c1210] text-[#f5c84c]", cta: "bg-[#f5c84c] text-[#0c1210]" },
    dark: { bar: "bg-[#17140a] text-[#f5d77a]", cta: "bg-[#f5c84c] text-[#17140a]" },
    site: {
      bar: "bg-[#0c1210] text-[#f5c84c] dark:bg-[#17140a] dark:text-[#f5d77a]",
      cta: "bg-[#f5c84c] text-[#0c1210] dark:text-[#17140a]",
    },
  },
  pascoa: {
    Icon: Ovo,
    light: { bar: "bg-[#fde7ef] text-[#7a2848]", cta: "bg-[#7a2848] text-white" },
    dark: { bar: "bg-[#2b1520] text-[#ffc2d6]", cta: "bg-[#ffc2d6] text-[#2b1520]" },
    site: {
      bar: "bg-[#fde7ef] text-[#7a2848] dark:bg-[#2b1520] dark:text-[#ffc2d6]",
      cta: "bg-[#7a2848] text-white dark:bg-[#ffc2d6] dark:text-[#2b1520]",
    },
  },
  halloween: {
    Icon: Abobora,
    light: { bar: "bg-[#1b1022] text-[#ff9a3c]", cta: "bg-[#ff8a1f] text-[#1b1022]" },
    dark: { bar: "bg-[#150c1b] text-[#ffae5c]", cta: "bg-[#ff8a1f] text-[#150c1b]" },
    site: {
      bar: "bg-[#1b1022] text-[#ff9a3c] dark:bg-[#150c1b] dark:text-[#ffae5c]",
      cta: "bg-[#ff8a1f] text-[#1b1022] dark:text-[#150c1b]",
    },
  },
  "black-friday": {
    Icon: Etiqueta,
    light: { bar: "bg-black text-[#00d492]", cta: "bg-[#00d492] text-black" },
    dark: { bar: "bg-[#07110d] text-[#00d492]", cta: "bg-[#00d492] text-[#07110d]" },
    site: {
      bar: "bg-black text-[#00d492] dark:bg-[#07110d]",
      cta: "bg-[#00d492] text-black dark:text-[#07110d]",
    },
  },
};
