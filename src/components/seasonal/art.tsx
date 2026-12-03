/**
 * Desenhos dos temas sazonais (SVG à mão, sem imagens externas).
 * Cada um preenche a caixa que recebe — o tamanho é decidido em SeasonDeco/SeasonFx.
 */
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({ "aria-hidden": true as const, focusable: false as const, ...p });

/** Floco de neve (cor herdada de `color`): ícone da barra de Natal. */
export const Floco = (p: P) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" {...base(p)}>
    <path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7" />
    <path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3.6 10.4L6.8 9.6 6 6.4M20.4 13.6l-3.2.8.8 3.2M3.6 13.6l3.2.8-.8 3.2M20.4 10.4l-3.2-.8.8-3.2" />
  </svg>
);

/** Pinheirinho com estrela e luzinhas (as luzes piscam pela classe .season-twinkle). A base é reta, para ficar em pé numa borda. */
export const Pinheiro = (p: P) => (
  <svg viewBox="0 0 40 52" {...base(p)}>
    <rect x="17" y="43" width="6" height="8" rx="1" fill="#7c4a1e" />
    <path d="M20 6L31 22h-5l8 11h-6l9 11H3l9-11H6l8-11H9z" fill="#1f7a3a" />
    <path d="M20 6L31 22h-5l8 11h-6l9 11H20z" fill="#17652f" />
    <path d="M12 21q8 4 16 0M9 32q11 5 22 0" stroke="#f5c84c" strokeWidth="1.2" fill="none" opacity=".8" />
    {[
      [15, 19, "#ef4444"],
      [24, 22, "#5aa9ff"],
      [12, 31, "#f5c84c"],
      [21, 35, "#ef4444"],
      [29, 32, "#00d492"],
      [9, 42, "#5aa9ff"],
      [18, 43, "#f5c84c"],
      [30, 42, "#ef4444"],
    ].map(([x, y, c], i) => (
      <circle key={i} className="season-twinkle" cx={x} cy={y} r="1.9" fill={String(c)} style={{ animationDelay: `${(i % 4) * 0.45}s` }} />
    ))}
    <path d="M20 0l1.6 3.4 3.7.4-2.8 2.5.8 3.7L20 8.1 16.7 10l.8-3.7-2.8-2.5 3.7-.4z" fill="#f5c84c" />
  </svg>
);

/** Gorro: a aba fica embaixo e reta, para "sentar" na borda do elemento. */
export const Gorro = (p: P) => (
  <svg viewBox="0 0 48 40" {...base(p)}>
    <path d="M6 30C10 15 22 4 39 6c-4 7-6 15-5 24z" fill="#d62828" />
    <path d="M24 30c1-10 6-18 14-23l2 1c-5 7-7 14-6 22z" fill="#a61b1b" />
    <rect x="2" y="27" width="36" height="10" rx="5" fill="#fff" stroke="#e5e7eb" strokeWidth="1" />
    <circle cx="40" cy="7" r="5" fill="#fff" stroke="#e5e7eb" strokeWidth="1" />
  </svg>
);

export const Azevinho = (p: P) => (
  <svg viewBox="0 0 48 40" {...base(p)}>
    <path d="M22 22C15 9 4 13 2 6c7 1 8-4 13-2-1 5 6 6 7 18z" fill="#1f7a3a" />
    <path d="M25 22c4-13 16-13 19-19-7 3-8-3-14 0 2 5-5 7-5 19z" fill="#2c9a4b" />
    <circle cx="20" cy="26" r="4.5" fill="#d62828" />
    <circle cx="28" cy="26" r="4.5" fill="#e63946" />
    <circle cx="24" cy="32.5" r="4.5" fill="#b3261e" />
  </svg>
);

export const Orelhas = (p: P) => (
  <svg viewBox="0 0 40 44" {...base(p)}>
    <ellipse cx="13" cy="22" rx="6.5" ry="20" transform="rotate(-10 13 22)" fill="#fff" stroke="#e7dbe3" />
    <ellipse cx="13" cy="24" rx="3" ry="13" transform="rotate(-10 13 24)" fill="#f7b6cc" />
    <ellipse cx="27" cy="22" rx="6.5" ry="20" transform="rotate(12 27 22)" fill="#fff" stroke="#e7dbe3" />
    <ellipse cx="27" cy="24" rx="3" ry="13" transform="rotate(12 27 24)" fill="#f7b6cc" />
  </svg>
);

export const Ovo = (p: P) => (
  <svg viewBox="0 0 30 36" {...base(p)}>
    <ellipse cx="15" cy="20" rx="12" ry="15" fill="#ffd166" />
    <path d="M4 17l4-3 3.5 3 3.5-3 3.5 3 3.5-3 4 3" stroke="#ef476f" strokeWidth="2.4" fill="none" strokeLinejoin="round" />
    <path d="M4 25h22" stroke="#06a77d" strokeWidth="2.4" />
    <circle cx="10" cy="10" r="1.6" fill="#118ab2" />
    <circle cx="20" cy="9" r="1.6" fill="#118ab2" />
  </svg>
);

const batPath =
  "M32 6c-3 0-4 3-4 5-4-6-12-9-22-7 4 3 5 7 4 11 4-2 8-1 10 2 2-3 5-3 8 0 1-2 2-3 4-3s3 1 4 3c3-3 6-3 8 0 2-3 6-4 10-2-1-4 0-8 4-11-10-2-18 1-22 7 0-2-1-5-4-5z";

export const Morcego = (p: P) => (
  <svg viewBox="0 0 64 24" {...base(p)}>
    <path d={batPath} fill="#1d1626" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
    <circle cx="30.5" cy="11" r="1.1" fill="#ff8a1f" />
    <circle cx="33.5" cy="11" r="1.1" fill="#ff8a1f" />
  </svg>
);

/** Morcego pendurado por um fio (o fio começa no topo da caixa). */
export const MorcegoPendurado = (p: P) => (
  <svg viewBox="0 0 64 44" {...base(p)}>
    <path d="M32 0v22" stroke="#9ca3af" strokeWidth="1.2" />
    <g transform="translate(0 20)">
      <path d={batPath} fill="#1d1626" stroke="#fff" strokeOpacity=".35" strokeWidth="1" />
      <circle cx="30.5" cy="11" r="1.1" fill="#ff8a1f" />
      <circle cx="33.5" cy="11" r="1.1" fill="#ff8a1f" />
    </g>
  </svg>
);

export const Abobora = (p: P) => (
  <svg viewBox="0 0 40 36" {...base(p)}>
    <path d="M20 8c0-4 2-7 5-7" stroke="#3f7d3a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <ellipse cx="12" cy="22" rx="10" ry="12" fill="#e8681a" />
    <ellipse cx="28" cy="22" rx="10" ry="12" fill="#e8681a" />
    <ellipse cx="20" cy="22" rx="10" ry="13" fill="#f47a1f" />
    <path d="M12 19l3.5 3.5H9zM28 19l2 3.5h-5.5zM12 27q8 5 16 0l-2.5 1.6-2.7-1.6-2.8 1.6-2.7-1.6-2.8 1.6z" fill="#3a1a05" />
  </svg>
);

/** Teia de canto: o canto superior direito da caixa é o canto do card. */
export const Teia = (p: P) => (
  <svg viewBox="0 0 40 40" {...base(p)}>
    <g stroke="currentColor" strokeWidth=".9" fill="none" opacity=".55">
      <path d="M40 0L4 36M40 0L0 14M40 0L22 40M40 0L10 2M40 0L38 30" />
      <path d="M30 0q1 6-4 7 4 3 1 8M18 0q2 11-9 15 8 4 4 14M8 0q3 14-8 24M40 12q-6 1-8 5" />
    </g>
    <path d="M30 0v14" stroke="currentColor" strokeWidth=".8" opacity=".55" />
    <circle cx="30" cy="16" r="2.6" fill="#1d1626" />
  </svg>
);

export const Estrela = (p: P) => (
  <svg viewBox="0 0 40 40" {...base(p)}>
    <path d="M18 2l3.4 12.6L34 19l-12.6 4.4L18 36l-3.4-12.6L2 19l12.6-4.4z" fill="#f5c84c" />
    <path d="M33 27l1.6 4.4L39 33l-4.4 1.6L33 39l-1.6-4.4L27 33l4.4-1.6z" fill="#ffe08a" />
    <circle cx="34" cy="6" r="1.8" fill="#00d492" />
  </svg>
);

export const Confete = (p: P) => (
  <svg viewBox="0 0 40 36" {...base(p)}>
    <rect x="5" y="5" width="4" height="9" rx="1" transform="rotate(25 7 9)" fill="#00d492" />
    <rect x="18" y="1" width="4" height="9" rx="1" transform="rotate(-30 20 5)" fill="#f5c84c" />
    <rect x="30" y="11" width="4" height="9" rx="1" transform="rotate(60 32 15)" fill="#ff5d8f" />
    <circle cx="13" cy="21" r="2.4" fill="#5aa9ff" />
    <circle cx="26" cy="27" r="2.4" fill="#f5c84c" />
    <rect x="6" y="27" width="4" height="8" rx="1" transform="rotate(-50 8 31)" fill="#f5c84c" />
  </svg>
);

/** Etiqueta de Black Friday (preta com o verde da marca). */
export const Etiqueta = (p: P) => (
  <svg viewBox="0 0 44 30" {...base(p)}>
    <path d="M2 15L14 3h25a3 3 0 0 1 3 3v18a3 3 0 0 1-3 3H14z" fill="#000" stroke="#00d492" strokeOpacity=".5" />
    <circle cx="12" cy="15" r="2.4" fill="#00d492" />
    <text x="29" y="20.5" textAnchor="middle" fontFamily="Montserrat, system-ui, sans-serif" fontWeight="900" fontSize="14" fill="#00d492">
      %
    </text>
  </svg>
);

// ---------- Personagens dos efeitos de fundo ----------

/** Papai Noel no trenó com duas renas, voltado para a direita. */
export const Treno = (p: P) => (
  <svg viewBox="0 0 250 80" {...base(p)}>
    {/* rédeas */}
    <path d="M118 44 C150 40 160 34 186 32M118 46 C160 46 190 40 214 30" stroke="#7c4a1e" strokeWidth="1.4" fill="none" />
    {/* renas */}
    {[0, 1].map((i) => (
      <g key={i} transform={`translate(${168 + i * 44} ${i ? -6 : 0})`}>
        <path d="M0 34c2-6 10-9 20-8l6-6 4 2-3 6c2 2 2 5 0 7l-4 1-2 9h-3l1-8-12 1-4 8h-3l2-9c-3-1-4-2-2-3z" fill="#8b5a2b" />
        <path d="M26 20l-3-8M26 20l3-9M23 13l-4-3M29 12l4-3" stroke="#6b4423" strokeWidth="1.6" strokeLinecap="round" />
        {i === 1 ? <circle cx="31" cy="27" r="2.4" fill="#ef4444" /> : <circle cx="31" cy="27" r="1.4" fill="#2b1a0e" />}
      </g>
    ))}
    {/* trenó */}
    <path d="M30 52h80c8 0 12-6 12-14V30c-10 0-14 6-16 12H48c-6 0-10-4-12-10H26c0 12 0 20 4 20z" fill="#c1121f" />
    <path d="M24 60h92c8 0 10-4 12-8" stroke="#d4a72c" strokeWidth="3" fill="none" strokeLinecap="round" />
    <path d="M44 52v8M96 52v8" stroke="#d4a72c" strokeWidth="2.4" />
    {/* saco de presentes */}
    <path d="M34 34c-4-14 10-22 20-14 4 4 2 12 0 14z" fill="#6b4423" />
    {/* Papai Noel */}
    <path d="M62 42c0-14 6-20 16-20s14 8 14 20z" fill="#d62828" />
    <circle cx="80" cy="16" r="7" fill="#f1c6a8" />
    <path d="M73 18c0 9 4 13 7 13s8-4 8-12c-3 2-12 2-15-1z" fill="#fff" />
    <path d="M72 13c2-10 14-12 18-4l6 2-2 3c-6-3-14-3-22-1z" fill="#d62828" />
    <circle cx="97" cy="12" r="2.6" fill="#fff" />
    <path d="M72 12h18" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/** Bruxa na vassoura, voltada para a direita. */
export const Bruxa = (p: P) => (
  <svg viewBox="0 0 130 70" {...base(p)}>
    {/* vassoura */}
    <path d="M10 50L120 40" stroke="#7c4a1e" strokeWidth="3" strokeLinecap="round" />
    <path d="M2 40l18 6-16 6 18-2-14 10 18-8" stroke="#c99a3b" strokeWidth="2.4" fill="none" strokeLinejoin="round" />
    {/* capa */}
    <path d="M48 46c-4-12 2-26 16-28 10-1 14 8 12 26-10-4-18-2-28 2z" fill="#2b1d3a" />
    <path d="M48 46c-10 2-18-2-22-8 8 2 14 0 20-4z" fill="#3b2754" />
    {/* rosto, cabelo, chapéu */}
    <circle cx="70" cy="16" r="6" fill="#7dbb6a" />
    <path d="M64 14c-4 4-6 10-4 16 2-4 4-6 6-8z" fill="#ff8a1f" />
    <path d="M62 11L64 1l4 3 8 7z" fill="#1d1626" stroke="#fff" strokeOpacity=".25" />
    <path d="M56 12.5l26-3" stroke="#1d1626" strokeWidth="3" strokeLinecap="round" />
    <path d="M62.5 10.5l12-1.4" stroke="#7b3fbf" strokeWidth="1.6" />
    {/* braços na vassoura e pé */}
    <path d="M72 30l14 10" stroke="#2b1d3a" strokeWidth="4" strokeLinecap="round" />
    <path d="M56 46l4 10 6 0" stroke="#1d1626" strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>
);

/** Coelho de perfil, voltado para a direita. */
export const Coelho = (p: P) => (
  <svg viewBox="0 0 60 50" {...base(p)}>
    <ellipse cx="24" cy="34" rx="16" ry="12" fill="#f4efe9" stroke="#d9cfc6" />
    <circle cx="9" cy="31" r="4.5" fill="#fff" stroke="#e5ddd5" />
    <circle cx="40" cy="24" r="9" fill="#f4efe9" stroke="#d9cfc6" />
    <ellipse cx="37" cy="9" rx="3.6" ry="11" transform="rotate(-14 37 9)" fill="#f4efe9" stroke="#d9cfc6" />
    <ellipse cx="37" cy="10" rx="1.6" ry="7" transform="rotate(-14 37 10)" fill="#f7b6cc" />
    <ellipse cx="44" cy="10" rx="3.6" ry="11" transform="rotate(10 44 10)" fill="#f4efe9" stroke="#d9cfc6" />
    <circle cx="44" cy="22" r="1.5" fill="#2b2b2b" />
    <circle cx="48.6" cy="26" r="1.4" fill="#f28ab0" />
    <ellipse cx="30" cy="45" rx="7" ry="3" fill="#ebe3db" stroke="#d9cfc6" />
  </svg>
);

/** Explosão de fogos (cor herdada de `color`). */
export const Fogos = (p: P) => (
  <svg viewBox="0 0 100 100" {...base(p)}>
    <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        return <path key={i} d={`M${50 + c * 14} ${50 + s * 14}L${50 + c * 40} ${50 + s * 40}`} />;
      })}
    </g>
    <g fill="currentColor">
      {Array.from({ length: 12 }, (_, i) => {
        const a = ((i + 0.5) * Math.PI) / 6;
        return <circle key={i} cx={50 + Math.cos(a) * 30} cy={50 + Math.sin(a) * 30} r="1.8" />;
      })}
    </g>
  </svg>
);
