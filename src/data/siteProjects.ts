/**
 * Projetos do carrossel: começa com os embutidos (projects.json) e, se o
 * painel já tiver projetos cadastrados, troca pelos de lá (uma busca por visita).
 */
import { useEffect, useState } from "react";
import projectsData from "./projects.json";
import { projectLogos } from "./projectLogos";
import type { Project } from "../types/project";

export const STATIC_PROJECTS = projectsData as Project[];

/** Logo/imagem do projeto: chave de um logo embutido, data URL ou https. */
export function projectImage(image?: string): string | undefined {
  if (!image) return undefined;
  if (image.startsWith("data:image/") || image.startsWith("https://")) return image;
  return projectLogos[image as keyof typeof projectLogos];
}

let cache: Project[] | null = null;
let inflight: Promise<Project[] | null> | null = null;

function load(): Promise<Project[] | null> {
  if (cache) return Promise.resolve(cache);
  inflight ??= fetch("/api/orcamentos/public/projects")
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { projects?: Project[] } | null) => {
      cache = d?.projects?.length ? d.projects : null;
      return cache;
    })
    .catch(() => null);
  return inflight;
}

export function useSiteProjects(): Project[] {
  const [list, setList] = useState<Project[]>(cache ?? STATIC_PROJECTS);
  useEffect(() => {
    let alive = true;
    void load().then((p) => alive && p && setList(p));
    return () => {
      alive = false;
    };
  }, []);
  return list;
}
