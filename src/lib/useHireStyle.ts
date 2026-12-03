import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  DEFAULT_HIRE_STYLE_ID,
  getHireStyle,
  preloadHireFont,
  type HireStyle,
} from "../data/hireStyles";

/** O site está no modo escuro? (classe .dark no <html>, trocada pelo botão do menu) */
export function useSiteDark(): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mo = new MutationObserver(cb);
      mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
      return () => mo.disconnect();
    },
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );
}

/** Tokens do estilo no modo atual: no escuro, os estilos claros usam a versão `dark`. */
export function hireTokens(style: HireStyle, dark = false) {
  return dark && style.dark ? { ...style.tokens, ...style.dark } : style.tokens;
}

export function hireCssVars(style: HireStyle, dark = false): CSSProperties {
  const t = hireTokens(style, dark);
  return {
    ["--hire-bg" as string]: t.bg,
    ["--hire-ink" as string]: t.ink,
    ["--hire-muted" as string]: t.muted,
    ["--hire-accent" as string]: t.accent,
    ["--hire-accent-ink" as string]: t.accentInk,
    ["--hire-surface" as string]: t.surface,
    ["--hire-border" as string]: t.border,
    ["--hire-field" as string]: t.field,
    ["--hire-field-ink" as string]: t.fieldInk,
    ["--hire-radius" as string]: t.radius,
    ["--hire-control-radius" as string]: t.controlRadius,
    ["--hire-border-width" as string]: t.borderWidth,
    ["--hire-font" as string]: t.font,
    ["--hire-shadow" as string]: t.shadow,
    ["--hire-pattern" as string]: t.pattern,
    ["--hire-pattern-size" as string]: t.patternSize,
    ["--hire-motif" as string]: t.motif,
    ["--hire-motif-size" as string]: t.motifSize,
    ["--hire-tracking" as string]: t.letterSpacing,
  } as CSSProperties;
}

/**
 * Estilo ativo do "Contrate-me" e do contato. Ao trocar, espera a fonte do
 * novo estilo carregar antes de aplicá-lo, para a tela não piscar.
 */
export function useHireStyle(initialId: string = DEFAULT_HIRE_STYLE_ID) {
  const [styleId, setStyleId] = useState(initialId);
  const latest = useRef(initialId);
  const style = useMemo(() => getHireStyle(styleId), [styleId]);

  useEffect(() => {
    // Só a fonte do estilo inicial; as outras carregam ao passar o mouse/escolher
    void preloadHireFont(getHireStyle(initialId));
  }, [initialId]);

  const select = useCallback((id: string) => {
    latest.current = id;
    void preloadHireFont(getHireStyle(id)).then(() => {
      if (latest.current === id) setStyleId(id);
    });
  }, []);

  return { styleId, style, select };
}
