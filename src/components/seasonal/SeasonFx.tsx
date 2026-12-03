/**
 * Efeitos dos temas: ficam entre o FUNDO das seções e o CONTEÚDO (textos, botões, cards, imagens),
 * sem bloquear cliques. As camadas estão em index.css ("Temas: camadas").
 * - Natal: poucos flocos + Papai Noel com o trenó passando de vez em quando
 * - Ano Novo: fogos piscando bem transparentes no fundo
 * - Páscoa: coelho pulando pela parte de baixo da tela
 * - Halloween: bruxa na vassoura com morcegos
 * Some com "reduzir movimento" do sistema e na impressão (CSS em index.css).
 */
import { useLocation } from "react-router";
import { useSeason } from "../../lib/seasonal/useSeason";
import { Bruxa, Coelho, Fogos, Morcego, Treno } from "./art";

const FLAKES = Array.from({ length: 24 }, (_, i) => ({
  left: (i * 4.3 + (i % 3) * 13) % 100,
  size: 3 + ((i * 5) % 5),
  dur: 11 + ((i * 7) % 9),
  delay: -((i * 3.1) % 16),
}));

const BURSTS = [
  { left: "12%", top: "18%", size: 120, color: "#f5c84c", delay: 1 },
  { left: "78%", top: "14%", size: 150, color: "#00d492", delay: 4.5 },
  { left: "62%", top: "52%", size: 100, color: "#ff5d8f", delay: 8 },
  { left: "26%", top: "60%", size: 130, color: "#5aa9ff", delay: 11.5 },
];

export default function SeasonFx() {
  const season = useSeason();
  const { pathname } = useLocation();
  if (!season?.effects || pathname.startsWith("/curriculo")) return null;

  // Páscoa: o coelho pula na beirada de baixo da tela, NA FRENTE do conteúdo (senão os cards
  // o escondem, principalmente no celular), mas atrás do WhatsApp (z-50) e dos cookies (z-60).
  if (season.slug === "pascoa")
    return (
      <div aria-hidden className="season-fx pointer-events-none fixed inset-x-0 bottom-0 z-[45] h-24 overflow-hidden print:hidden">
        <div className="season-cross absolute bottom-1 left-0 w-[46px] sm:w-[56px]" style={{ animationDuration: "36s", animationDelay: "4s" }}>
          <div className="season-hop">
            <Coelho className="h-auto w-full drop-shadow-[0_3px_3px_rgb(0_0_0/0.18)]" />
          </div>
        </div>
      </div>
    );

  return (
    <div aria-hidden className="season-fx pointer-events-none fixed inset-0 z-[1] overflow-hidden print:hidden">
      {season.slug === "natal" ? (
        <>
          {FLAKES.map((f, i) => (
            <i
              key={i}
              className={`season-flake absolute -top-3 block rounded-full ${i % 2 ? "bg-sky-400/70" : "bg-slate-400/70"} dark:bg-white/70`}
              style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s` }}
            />
          ))}
          <div className="season-cross absolute top-[16vh] left-0 w-[170px] sm:w-[230px]" style={{ animationDuration: "48s", animationDelay: "5s" }}>
            <div className="season-bob">
              <Treno className="h-auto w-full drop-shadow-[0_4px_6px_rgb(0_0_0/0.15)]" />
            </div>
          </div>
        </>
      ) : null}

      {season.slug === "halloween" ? (
        <div className="season-cross absolute top-[20vh] left-0 w-[190px] sm:w-[240px]" style={{ animationDuration: "44s", animationDelay: "4s" }}>
          <div className="season-bob relative">
            <Bruxa className="ml-auto h-auto w-[62%]" />
            {[
              ["left-[6%] top-[4%] w-[18%]", "0s"],
              ["left-[22%] top-[44%] w-[14%]", "0.25s"],
              ["left-0 top-[70%] w-[11%]", "0.5s"],
            ].map(([pos, d]) => (
              <span key={pos} className={`absolute ${pos}`}>
                <Morcego className="season-flap h-auto w-full" style={{ animationDelay: d }} />
              </span>
            ))}
          </div>
        </div>
      ) : null}


      {season.slug === "ano-novo"
        ? BURSTS.map((b, i) => (
            <span
              key={i}
              className="season-burst absolute block"
              style={{ left: b.left, top: b.top, width: b.size, height: b.size, color: b.color, animationDelay: `${b.delay}s` }}
            >
              <Fogos className="h-full w-full" />
            </span>
          ))
        : null}
    </div>
  );
}
