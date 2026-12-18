"use client";
import { useEffect, useState } from "react";
import { Evidence, esa } from "@/lib/regional-tasks";
export function useEvidence() {
  const [data, set] = useState<Evidence>(),
    [error, fail] = useState(""),
    [busy, lock] = useState(false);
  async function act(action = "read", name = "", answer = "", layer = "") {
    lock(true);
    try {
      const res = await fetch("/api/blocks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: esa, action, name, answer, layer }),
      });
      const d = await res.json();
      if (!res.ok) throw Error(d.error);
      set(d);
      fail("");
    } catch (e) {
      fail(e instanceof Error ? e.message : "Offline");
    } finally {
      lock(false);
    }
  }
  useEffect(() => {
    const read = () => {
      void act();
    };
    read();
    window.addEventListener("focus", read);
    return () => window.removeEventListener("focus", read);
  }, []);
  return { act, data, error, busy };
}
export function LocalBoard() {
  const { data, error } = useEvidence();
  const ranks = new Map<string, number>();
  data?.merged.forEach((m) =>
    ranks.set(m.name, (ranks.get(m.name) || 0) + m.points),
  );
  return (
    <section className="block" id="local">
      <p className="kicker">Ontario · Local review</p>
      <h2>Contributor leaderboard</h2>
      {!ranks.size && (
        <p>{error || "Points appear here after a reviewed local merge."}</p>
      )}
      {[...ranks]
        .sort((a, b) => b[1] - a[1])
        .map(([name, points], i) => (
          <div className="panel" key={name}>
            <h3>
              {i + 1}. @{name} · {points} pts
            </h3>
            {data?.merged
              .filter((m) => m.name === name)
              .map((m) => (
                <p key={m.sha}>
                  <a href={"/tasks/" + esa + "/?layer=" + m.layer}>
                    ESA 20(2) · {m.layer}
                  </a>{" "}
                  · +{m.points} · <code>{m.sha.slice(0, 10)}</code>
                </p>
              ))}
          </div>
        ))}
    </section>
  );
}
