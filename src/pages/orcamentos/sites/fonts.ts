/** Fontes do Google oferecidas no editor e nos kits. */
export const FONTS: { family: string; kind: "serif" | "sans" | "display" }[] = [
  { family: "Inter", kind: "sans" },
  { family: "DM Sans", kind: "sans" },
  { family: "Manrope", kind: "sans" },
  { family: "Outfit", kind: "sans" },
  { family: "Figtree", kind: "sans" },
  { family: "Plus Jakarta Sans", kind: "sans" },
  { family: "Poppins", kind: "sans" },
  { family: "Montserrat", kind: "sans" },
  { family: "Nunito", kind: "sans" },
  { family: "Rubik", kind: "sans" },
  { family: "Work Sans", kind: "sans" },
  { family: "Space Grotesk", kind: "sans" },
  { family: "Hanken Grotesk", kind: "sans" },
  { family: "IBM Plex Sans", kind: "sans" },
  { family: "Archivo", kind: "sans" },
  { family: "Raleway", kind: "sans" },
  { family: "Lato", kind: "sans" },
  { family: "Open Sans", kind: "sans" },
  { family: "Roboto", kind: "sans" },
  { family: "Bricolage Grotesque", kind: "display" },
  { family: "Syne", kind: "display" },
  { family: "Anton", kind: "display" },
  { family: "Bebas Neue", kind: "display" },
  { family: "Oswald", kind: "display" },
  { family: "Big Shoulders Display", kind: "display" },
  { family: "Unbounded", kind: "display" },
  { family: "Righteous", kind: "display" },
  { family: "Pacifico", kind: "display" },
  { family: "Fraunces", kind: "serif" },
  { family: "Playfair Display", kind: "serif" },
  { family: "Cormorant Garamond", kind: "serif" },
  { family: "Newsreader", kind: "serif" },
  { family: "Instrument Serif", kind: "serif" },
  { family: "Bodoni Moda", kind: "serif" },
  { family: "Lora", kind: "serif" },
  { family: "Merriweather", kind: "serif" },
  { family: "DM Serif Display", kind: "serif" },
  { family: "Libre Baskerville", kind: "serif" },
];

export const FONT_FALLBACK = { serif: "Georgia,serif", sans: "system-ui,sans-serif", display: "system-ui,sans-serif" } as const;

export const fontKind = (family: string) => FONTS.find((f) => f.family === family)?.kind ?? "sans";

/** Opções para o menu de fontes; inclui a atual mesmo se não estiver na lista. */
export function fontOptions(current: string[], extraHint?: Record<string, string>) {
  const known = new Set(FONTS.map((f) => f.family));
  const extra = current.filter((c) => c && !known.has(c)).map((c) => ({ value: c, label: c, hint: extraHint?.[c] ?? "atual" }));
  return [
    ...extra,
    ...FONTS.map((f) => ({ value: f.family, label: f.family, hint: extraHint?.[f.family] ?? (f.kind === "serif" ? "serifa" : f.kind === "display" ? "títulos" : "sem serifa") })),
  ];
}

/** Carrega fontes do Google na página do painel (prévia dos menus e kits). */
export function loadFonts(families: string[]) {
  const list = [...new Set(families.filter(Boolean))];
  if (!list.length) return;
  const id = `de-fonts-${list.join("-").replace(/\W+/g, "-").slice(0, 80)}`;
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = `https://fonts.googleapis.com/css2?${list.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@400;700`).join("&")}&display=swap`;
  document.head.appendChild(link);
}
