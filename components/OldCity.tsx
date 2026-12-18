"use client";
import { useEffect } from "react";
import { cityPath, libraryPath, parentOf } from "@/lib/city";
import { cities } from "@/lib/building.mjs";
import board from "@/data/building.json";
export default function OldCity({ library = false }) {
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const id = q.get("law") || q.get("task");
    const task = board.tasks.find((t) => t.id === id);
    const city = q.get("city") || q.get("jur") || task?.city || "";
    const valid = Object.hasOwn(cities, city);
    const dest = library
      ? valid
        ? libraryPath(parentOf(city), city) + (task ? "&law=" + task.id : "")
        : "/library/provincial/"
      : task
        ? "/tasks/" + task.id + "/"
        : valid
          ? cityPath(city) +
            "?layer=" +
            encodeURIComponent(q.get("layer") || "rules") +
            "#layers"
          : "/provincial/#provinces";
    location.replace(dest);
  }, [library]);
  return (
    <a href={library ? "/library/provincial/" : "/provincial/"}>Provinces →</a>
  );
}
