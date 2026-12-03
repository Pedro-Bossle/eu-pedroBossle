import type { SeasonSlug } from "../../lib/seasonal/schedule";
import { Abobora, Estrela, Etiqueta, Floco, Gorro, Ovo } from "./art";

/** Cores da barra de cada tema (usado no site e na prévia do painel). */
export const SEASON_LOOK: Record<SeasonSlug, { bar: string; cta: string; Icon: typeof Gorro }> = {
  natal: { bar: "bg-[#b3261e] text-white", cta: "bg-white text-[#b3261e]", Icon: Floco },
  "ano-novo": { bar: "bg-[#0c1210] text-[#f5c84c]", cta: "bg-[#f5c84c] text-[#0c1210]", Icon: Estrela },
  pascoa: { bar: "bg-[#fde7ef] text-[#7a2848] dark:bg-[#3a1b29] dark:text-[#ffc2d6]", cta: "bg-[#7a2848] text-white dark:bg-[#ffc2d6] dark:text-[#3a1b29]", Icon: Ovo },
  halloween: { bar: "bg-[#1b1022] text-[#ff9a3c]", cta: "bg-[#ff8a1f] text-[#1b1022]", Icon: Abobora },
  "black-friday": { bar: "bg-black text-[#00d492]", cta: "bg-[#00d492] text-black", Icon: Etiqueta },
};
