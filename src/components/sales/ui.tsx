import SeasonDeco from "../seasonal/SeasonDeco";
import type { ReactNode } from "react";

/** Botões e cabeçalho de seção no mesmo visual do resto do site. */
export const btnDark =
  "season-over inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-neutral-900 bg-neutral-900 px-5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:opacity-90 dark:border-[#f9f9f9] dark:bg-[#f9f9f9] dark:text-neutral-900";
export const btnLine =
  "season-over inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full border border-black/15 px-5 text-sm font-medium transition hover:-translate-y-0.5 hover:border-neutral-900 dark:border-white/20 dark:hover:border-neutral-300";
export const btnWa =
  "season-over inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#25d366] px-5 text-sm font-semibold text-[#06301a] transition hover:-translate-y-0.5 hover:brightness-105";
export const card = "rounded-2xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-[#1a1a1a] dark:shadow-none dark:ring-white/10";

export function SectionHead({ eyebrow, title, text, center, deco }: { eyebrow: string; title: ReactNode; text?: ReactNode; center?: boolean; deco?: boolean }) {
  return (
    <div className={center ? "eyebrow-center mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="eyebrow text-sm font-medium tracking-widest uppercase opacity-60">{eyebrow}</p>
      <h2 className="season-over mt-3 text-3xl leading-[1.1] font-bold tracking-tight text-balance sm:text-4xl md:text-[2.75rem]">
        {deco ? (
          <span className="relative isolate inline-block">
            {title}
            <SeasonDeco slot="title" />
          </span>
        ) : (
          title
        )}
      </h2>
      {text ? <p className="mt-3 text-base leading-relaxed opacity-70">{text}</p> : null}
    </div>
  );
}

export function WaIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.4 5 5.1-1.3A9.9 9.9 0 1 0 12.04 2zm0 18.1a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3a8.2 8.2 0 1 1 6.9 3.8zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z" />
    </svg>
  );
}
