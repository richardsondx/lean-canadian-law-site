"use client";
import { useEffect, useState } from "react";
import { useSiteData } from "@/lib/site-data";
import { Evidence, esa } from "@/lib/regional-tasks";
export function useEvidence(id = esa) {
  const { regionalGates } = useSiteData();
  const [publicFeed, setPublic] = useState(false);
  const [data, set] = useState<Evidence>(),
    [error, fail] = useState(""),
    [busy, lock] = useState(false);
  async function act(action = "read", name = "", answer = "", layer = "") {
    if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) return;
    lock(true);
    try {
      const res = await fetch("/api/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, action, name, answer, layer }),
      });
      const d = await res.json();
      if (!res.ok) throw Error(d.error);
      set(d);
      if (action !== "read") window.dispatchEvent(new Event("building-change"));
      fail("");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Offline");
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    if (!["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)) {
      setPublic(true);
      return;
    }
    const read = () => {
      void act();
    };
    read();
    window.addEventListener("focus", read);
    window.addEventListener("building-change", read);
    const refresh = window.setInterval(() => {
      if (document.visibilityState === "visible") read();
    }, 30000);
    return () => {
      window.clearInterval(refresh);
      window.removeEventListener("building-change", read);
      window.removeEventListener("focus", read);
    };
  }, [id]);
  if (publicFeed) {
    const gate = regionalGates?.[id];
    const snapshot: Evidence = { publicFeed: true, id, gates: regionalGates,
      level: gate?.next ?? null, work: null, merged: [] };
    return { act, data: snapshot, error: gate ? "" : "GitHub status unavailable", busy: false };
  }
  return { act, data: data?.id === id ? data : undefined, error, busy };
}
