import type { ReactNode } from "react";
import SeasonDeco, { type DecoSlot } from "../seasonal/SeasonDeco";

export type HeroIcon = "github" | "contact" | "blocks" | "check" | "faq";

interface HeroBalloonProps {
  href: string;
  title: string;
  description: string;
  icon: ReactNode;

  onHover: () => void;
  onLeave: () => void;
  onActivate?: () => void;
  /** Enfeite do tema sazonal (fica fora do card, que corta o que passa da borda) */
  decoSlot?: DecoSlot;
}

const HeroBalloon = ({
  href,
  title,
  description,
  icon,
  onHover,
  onLeave,
  onActivate,
  decoSlot,
}: HeroBalloonProps) => {
  return (
    <div className="group/balloon relative isolate transition-[translate] duration-300 ease-out hover:-translate-x-1">
    <a
      href={href}
      // Só com mouse de verdade: no toque (celular) o "hover" ficava preso com a arte na tela
      onPointerEnter={(e) => e.pointerType === "mouse" && onHover()}
      onPointerLeave={(e) => e.pointerType === "mouse" && onLeave()}
      onClick={(event) => {
        if (!onActivate) return;
        event.preventDefault();
        onActivate();
      }}
      className="
        group
        relative
        z-10
        flex
        items-center
        justify-between
        overflow-hidden
        rounded-2xl
        border
        border-black/10
        bg-white
        h-full
        gap-2
        px-3.5
        py-3
        sm:px-5
        sm:py-4

        transition-[translate,box-shadow]
        duration-300
        ease-out

        hover:shadow-lg

        dark:border-white/10
        dark:bg-[#181818]
      "
    >
      {/* ================================================
          TEXTO
          ================================================ */}

      <div className="relative z-10">
        <h2
          className="
            text-[15px]
            leading-tight
            font-semibold
            sm:text-base
            transition-[translate]
            duration-300
            group-hover:-translate-x-1
          "
        >
          {title}
        </h2>

        <p
          className="
            mt-1
            hidden
            text-xs
            sm:block
            opacity-70
            transition-opacity
            duration-300
            group-hover:opacity-80
          "
        >
          {description}
        </p>
      </div>

      {/* ================================================
          ÍCONE
          ================================================ */}

      <div
        className="
          relative
          z-10
          flex
          h-9
          w-9
          shrink-0
          sm:h-10
          sm:w-10
          items-center
          justify-center
          rounded-full
          border
          border-black/10

          transition-[scale,rotate]
          duration-300

          group-hover:scale-110
          group-hover:rotate-3

          dark:border-white/10
        "
      >
        {icon}
      </div>

      {/* ================================================
          BRILHO / DECORAÇÃO
          ================================================ */}

      <div
        className="
          pointer-events-none
          absolute
          -right-10
          -top-10
          h-24
          w-24
          rounded-full
          bg-black/5
          opacity-0
          blur-2xl

          transition-opacity
          duration-500
          md:group-hover:opacity-100
        "
      />
    </a>
    {decoSlot ? <SeasonDeco slot={decoSlot} /> : null}
    </div>
  );
};

export default HeroBalloon;
