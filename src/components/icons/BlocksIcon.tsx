import { useId } from "react";

/**
 * Arte do balão "Projetos": blocos sendo montados. Três cubos na base e um bloco
 * verde (da marca) descendo para encaixar no centro.
 * `mini`: versão do ícone redondo do balão (sem sombra, rastro e brilhos).
 */
type Props = { className?: string; mini?: boolean };

type Face = [string, string];
type Palette = { top: Face; left: Face; right: Face };

const INDIGO: Palette = { top: ["#e0e7ff", "#a5b4fc"], left: ["#818cf8", "#6366f1"], right: ["#4f46e5", "#3730a3"] };
const VIOLET: Palette = { top: ["#ede9fe", "#c4b5fd"], left: ["#a78bfa", "#8b5cf6"], right: ["#7c3aed", "#5b21b6"] };
const GREEN: Palette = { top: ["#d1fae5", "#6ee7b7"], left: ["#34d399", "#10b981"], right: ["#059669", "#047857"] };

/** Cubo isométrico com topo em (x, y) e aresta s. */
function Cube({ x, y, s, p, id }: { x: number; y: number; s: number; p: Palette; id: string }) {
  const h = s / 2;
  const top = `M${x} ${y} L${x + s} ${y + h} L${x} ${y + s} L${x - s} ${y + h} Z`;
  const left = `M${x - s} ${y + h} L${x} ${y + s} L${x} ${y + 2 * s} L${x - s} ${y + 1.5 * s} Z`;
  const right = `M${x} ${y + s} L${x + s} ${y + h} L${x + s} ${y + 1.5 * s} L${x} ${y + 2 * s} Z`;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={p.top[0]} />
          <stop offset="1" stopColor={p.top[1]} />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.left[0]} />
          <stop offset="1" stopColor={p.left[1]} />
        </linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.right[0]} />
          <stop offset="1" stopColor={p.right[1]} />
        </linearGradient>
      </defs>
      <path d={left} fill={`url(#${id}l)`} />
      <path d={right} fill={`url(#${id}r)`} />
      <path d={top} fill={`url(#${id}t)`} />
      {/* brilho nas arestas de cima */}
      <path d={`M${x - s} ${y + h} L${x} ${y} L${x + s} ${y + h}`} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.4" strokeLinejoin="round" />
      <path d={`M${x} ${y + s} L${x} ${y + 2 * s}`} stroke="#fff" strokeOpacity=".25" strokeWidth="1.2" />
    </g>
  );
}

const BlocksIcon = ({ className, mini }: Props) => {
  const uid = useId().replace(/:/g, "");
  const s = 30;
  return (
    <svg viewBox={mini ? "22 30 132 106" : "8 -24 162 184"} className={className} aria-hidden focusable={false}>
      {!mini ? (
        <>
          <defs>
            <filter id={`${uid}blur`} x="-30%" y="-80%" width="160%" height="260%">
              <feGaussianBlur stdDeviation="5" />
            </filter>
          </defs>
          <ellipse cx="88" cy="146" rx="62" ry="9" fill="#1e1b4b" opacity=".18" filter={`url(#${uid}blur)`} />
        </>
      ) : null}

      {/* base: dois cubos atrás e um na frente (desenhados de trás para a frente) */}
      <Cube x={58} y={56} s={s} p={VIOLET} id={`${uid}a`} />
      <Cube x={118} y={56} s={s} p={VIOLET} id={`${uid}c`} />
      <Cube x={88} y={71} s={s} p={INDIGO} id={`${uid}b`} />

      {/* bloco verde (da marca) descendo para encaixar em cima do cubo da frente */}
      <Cube x={88} y={mini ? 41 : 6} s={s} p={GREEN} id={`${uid}d`} />
      {!mini ? (
        <g stroke="#10b981" strokeWidth="2.2" strokeLinecap="round" opacity=".5">
          <path d="M70 -12v9" />
          <path d="M88 -18v9" />
          <path d="M106 -12v9" />
        </g>
      ) : null}

      {/* brilhos */}
      {!mini ? (
        <g fill="#a5b4fc">
          <path d="M24 34l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" />
          <path d="M156 20l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z" opacity=".8" />
        </g>
      ) : null}
    </svg>
  );
};

export default BlocksIcon;
