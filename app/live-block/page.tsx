"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import TextTaskView from "@/components/views/TextTaskView";
import BlockView from "@/components/views/BlockView";
import TaskView from "@/components/views/TaskView";
import MeaningTaskView from "@/components/views/MeaningTaskView";
import type { Block } from "@/lib/claims";
import { useSiteData } from "@/lib/site-data";

const registry = "https://raw.githubusercontent.com/richardsondx/lean-canadian-law/main/docs/rules-blocks.json";
type Route = { block: Block; task?: "text" | "lift" | "judge" | "meaning" };

export default function LiveBlock() {
  const { lang } = useLanguage();
  const live = useSiteData();
  const [route, setRoute] = useState<Route | "loading" | "missing" | "error">("loading");
  useEffect(() => {
    const match = location.pathname.match(/^\/b\/([a-z0-9_-]+)(?:\/(text|lift|judge|meaning))?\/?$/i);
    if (!match) {
      setRoute("missing");
      return;
    }
    const [, id, task] = match;
    const controller = new AbortController();
    // The activity feed omits scope and notes. Use the full registry
    // for the statement hash and the instructions copied by contributors.
    fetch(registry, { signal: controller.signal, cache: "no-store" })
      .then(response => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then(({ blocks }: { blocks: Block[] }) => {
        const block = blocks.find(b => b.id === id);
        if (!block) return setRoute("missing");
        document.title = block.title + " · Lean Canadian Law";
        setRoute({ block, task: task === "text" || task === "lift" || task === "judge" || task === "meaning" ? task : undefined });
      })
      .catch(() => { if (!controller.signal.aborted) setRoute("error"); });
    return () => controller.abort();
  }, []);

  if (typeof route === "string") {
    const messages = {
      loading: ["Loading block…", "Chargement du bloc…"],
      missing: ["Block not found.", "Bloc introuvable."],
      error: ["Could not load the registry. Please reload the page.", "Impossible de charger le registre. Rechargez la page."],
    };
    return <section role="status">{messages[route][lang === "fr" ? 1 : 0]} <a href="/">{lang === "fr" ? "Accueil" : "Home"}</a></section>;
  }
  const { block, task } = route;
  const current = live.blocks.find(b => b.id === block.id);
  const resolved = current ? { ...current, scope: block.scope, notes: block.notes } : block;
  if (task === "text") return <TextTaskView id={block.id} registryBlock={resolved} />;
  if (task === "meaning") return <MeaningTaskView id={block.id} registryBlock={resolved} />;
  return task
    ? <TaskView id={block.id} task={task} registryBlock={resolved} />
    : <BlockView id={block.id} registryBlock={resolved} />;
}
