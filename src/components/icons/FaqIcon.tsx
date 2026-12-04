import { useId } from "react";

/**
 * Arte do balão "Dúvidas" da hero: uma pergunta (balão branco com "?") e a
 * resposta chegando (balão verde do WhatsApp com reticências).
 */
/** mini: versão para o ícone redondo do balão (sem contorno fino e reticências paradas) */
type Props = { className?: string; mini?: boolean };

const FaqIcon = ({ className, mini }: Props) => {
  // ids únicos: a arte aparece duas vezes na página (ícone do balão e arte grande)
  const uid = useId().replace(/:/g, "");
  const q = `faq-q-${uid}`;
  const a = `faq-a-${uid}`;
  return (
  <svg viewBox="0 0 220 180" className={className} aria-hidden focusable={false}>
    <defs>
      <linearGradient id={q} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#eef2f0" />
      </linearGradient>
      <linearGradient id={a} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#34e07a" />
        <stop offset="1" stopColor="#1fb85a" />
      </linearGradient>
    </defs>
    {/* resposta (atrás, à direita) */}
    <g transform="translate(96 78)">
      <path d="M18 0h80a18 18 0 0 1 18 18v38a18 18 0 0 1-18 18H44l-20 16 4-16h-10A18 18 0 0 1 0 56V18A18 18 0 0 1 18 0z" fill={`url(#${a})`} />
      <path d="M18 0h80a18 18 0 0 1 18 18v6H0v-6A18 18 0 0 1 18 0z" fill="#fff" opacity=".12" />
      {[30, 58, 86].map((x, i) => (
        <circle key={x} className={mini ? undefined : "hero-dot"} cx={x} cy="37" r="7" fill="#fff" style={{ animationDelay: `${i * 0.16}s`, transformBox: "fill-box", transformOrigin: "center" }} />
      ))}
    </g>
    {/* pergunta (na frente) */}
    <g transform="translate(8 8)">
      <path d="M22 0h104a22 22 0 0 1 22 22v62a22 22 0 0 1-22 22H58l-28 24 6-24H22A22 22 0 0 1 0 84V22A22 22 0 0 1 22 0z" fill={`url(#${q})`} stroke={mini ? "#cfd8d3" : "#d9e2dd"} strokeWidth={mini ? 5 : 1.5} />
      <text x="74" y="78" textAnchor="middle" fontFamily="Montserrat, system-ui, sans-serif" fontWeight="900" fontSize="70" fill="#16a34a">
        ?
      </text>
    </g>
  </svg>
  );
};

export default FaqIcon;
