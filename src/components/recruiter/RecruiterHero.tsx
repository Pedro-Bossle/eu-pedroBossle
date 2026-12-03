import resumeData from "../../data/resume.json";
import { useSiteProjects } from "../../data/siteProjects";
import type { Resume } from "../../types/resume";
import { useLanguage } from "../../i18n/LanguageContext";
import { tx } from "../../i18n/localize";
import { track } from "../../lib/track";
import { btnDark, btnLine } from "../sales/ui";
import AudienceToggle from "./AudienceToggle";
import SeasonDeco from "../seasonal/SeasonDeco";

const resume = resumeData as Resume;
const GITHUB = "https://github.com/Pedro-Bossle";

/** O que faço hoje (cartão "Agora"). */
const NOW = [
  { role: { pt: "Gestor de Credenciamento e Tecnologia", en: "Credentialing & Technology Manager" }, where: "Emerdog Planos Pet", color: "#38bdf8" },
  { role: { pt: "Desenvolvedor Web", en: "Web Developer" }, where: "Verso Núcleo Criativo e .dev Bossle", color: "#25d366" },
];

/** Topo no modo recrutador: quem sou, onde trabalho, números e links. */
export default function RecruiterHero() {
  const { locale } = useLanguage();
  const projects = useSiteProjects();
  const techs = new Set(projects.flatMap((p) => p.stack.map((s) => s.toLowerCase().replace(/\s+sql$/, ""))));
  const first = tx(resume.summary, locale).split(/(?<=\.)\s/)[0];

  return (
    <section id="inicio" className="relative flex min-h-[calc(100vh-50px)] items-center overflow-hidden px-6 py-14 md:px-10">
      <div aria-hidden className="nf-dots pointer-events-none absolute inset-0 -z-10 text-black/[0.12] dark:text-white/[0.08]" />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-12 md:grid-cols-[1.25fr_1fr]">
        <div>
          <AudienceToggle className="mb-8" />
          <p className="text-xs font-medium tracking-widest uppercase opacity-60 sm:text-sm">{locale === "pt" ? "Quem está por trás da .dev Bossle" : "The person behind .dev Bossle"}</p>
          <h1 className="season-over mt-3 text-5xl leading-[0.95] font-black tracking-tight sm:text-6xl md:text-7xl">
            Pedro
            <br />
            Bossle
            <span className="relative inline-block text-[#25d366]">
              .
              <SeasonDeco slot="name-dot" />
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed opacity-75 md:text-lg">{first}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/curriculo-virtual" className={btnDark} onClick={() => track("recruiter_cv")}>
              {locale === "pt" ? "Minha trajetória" : "My journey"}
            </a>
            <a href={resume.linkedin} target="_blank" rel="noopener noreferrer" className={btnLine} onClick={() => track("recruiter_linkedin")}>
              LinkedIn ↗
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className={btnLine} onClick={() => track("recruiter_github")}>
              GitHub ↗
            </a>
            <a href={`mailto:${resume.email}`} className={btnLine}>
              E-mail
            </a>
          </div>
        </div>

        {/* Cartão de perfil */}
        {/* Wrapper sem overflow: segura os enfeites do tema por fora do cartão (orelhas por trás) */}
        <div className="season-over group/profile relative isolate transition md:rotate-[1.5deg] md:hover:rotate-0">
        <aside className="relative z-10 rounded-[28px] bg-white p-7 shadow-[0_40px_90px_-50px_rgb(0_0_0/0.5)] ring-1 ring-black/5 dark:bg-[#161616] dark:ring-white/10">
          <div className="flex items-center gap-3">
            <span className="grid size-14 place-items-center rounded-2xl bg-neutral-900 text-xl font-black text-white dark:bg-white dark:text-neutral-900">PB</span>
            <div>
              <p className="font-semibold">{resume.name}</p>
              <p className="text-sm opacity-60">{resume.city}</p>
            </div>
            <span className="ml-auto flex items-center gap-1.5 rounded-full bg-[#25d366]/15 px-3 py-1 text-xs font-semibold text-[#128c4a] dark:text-[#4be08a]">
              <span className="size-1.5 animate-pulse rounded-full bg-[#25d366]" />
              {locale === "pt" ? "Aceitando projetos" : "Taking projects"}
            </span>
          </div>
          <div className="mt-6 rounded-2xl bg-neutral-50 p-4 dark:bg-white/5">
            <p className="text-xs tracking-widest uppercase opacity-50">{locale === "pt" ? "Agora" : "Now"}</p>
            <ul className="mt-2 grid gap-3">
              {NOW.map((r) => (
                <li key={r.role.pt} className="flex gap-3">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: r.color }} aria-hidden />
                  <span>
                    <span className="block leading-snug font-semibold">{tx(r.role, locale)}</span>
                    <span className="block text-sm opacity-70">{r.where}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            {[
              [String(projects.length), locale === "pt" ? "projetos" : "projects"],
              [String(techs.size), locale === "pt" ? "tecnologias" : "technologies"],
              [String(resume.courses.length + resume.education.length), locale === "pt" ? "formações" : "courses"],
            ].map(([n, l]) => (
              <div key={l} className="rounded-2xl border border-black/8 p-3 dark:border-white/10">
                <dd className="text-2xl font-black tabular-nums">{n}</dd>
                <dt className="text-xs opacity-60">{l}</dt>
              </div>
            ))}
          </dl>
          <p className="mt-6 flex flex-wrap gap-1.5">
            {["React", "TypeScript", "JavaScript", "SQL", "Supabase", "Node"].map((s) => (
              <span key={s} className="rounded-md border border-black/8 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium dark:border-white/10 dark:bg-white/5">
                {s}
              </span>
            ))}
          </p>
        </aside>
        <SeasonDeco slot="profile-card" />
        <SeasonDeco slot="profile-card-2" />
        </div>
      </div>
    </section>
  );
}
