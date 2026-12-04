import { useId } from "react";

/**
 * Arte do balão "Contato": avião de papel com dobras em três tons, vinco,
 * rastro em laço e sombra. `mini`: versão do ícone redondo do balão.
 */
const PlaneIcon = ({ className, mini }: { className?: string; mini?: boolean }) => {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 180 130" className={className} aria-hidden focusable={false}>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#dbeafe" />
        </linearGradient>
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="1" stopColor="#38bdf8" />
        </linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0ea5e9" />
          <stop offset="1" stopColor="#0369a1" />
        </linearGradient>
        <filter id={`${id}b`} x="-30%" y="-80%" width="160%" height="260%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
      </defs>

      {!mini ? (
        <>
          {/* sombra no chão */}
          <ellipse cx="104" cy="122" rx="34" ry="5" fill="#0c4a6e" opacity=".18" filter={`url(#${id}b)`} />
          {/* rastro em laço */}
          <path
            d="M42 64 C 24 72, 10 92, 20 106 C 30 120, 52 112, 48 98 C 45 88, 30 88, 26 96"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="1 8"
          />
        </>
      ) : null}

      {/* asa de baixo (a outra metade, mais escura) */}
      <path d="M170 16 L92 74 L100 108 Z" fill={`url(#${id}d)`} />
      {/* quilha / dobra do meio */}
      <path d="M170 16 L92 74 L78 92 Z" fill={`url(#${id}k)`} />
      {/* asa de cima (papel claro) */}
      <path d="M170 16 L40 60 L92 74 Z" fill={`url(#${id}w)`} stroke="#bae6fd" strokeWidth="1" strokeLinejoin="round" />
      {/* vinco */}
      <path d="M168 17 L92 74" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".9" />
      <path d="M92 74 L78 92" stroke="#0369a1" strokeOpacity=".35" strokeWidth="1.2" strokeLinecap="round" />
      {/* brilho na ponta da asa */}
      <path d="M150 24 L118 38" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" opacity=".8" />

      {!mini ? (
        <g fill="#bae6fd">
          <path d="M150 70l1.8 4.2 4.2 1.8-4.2 1.8-1.8 4.2-1.8-4.2-4.2-1.8 4.2-1.8z" />
          <circle cx="22" cy="46" r="2" />
        </g>
      ) : null}
    </svg>
  );
};

export default PlaneIcon;
