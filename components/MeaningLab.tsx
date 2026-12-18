"use client";
import { useEffect, useState } from "react";
import { useCivic } from "./Civic";
import { actLabel } from "@/lib/i18n";
import SemanticaCredit from "./SemanticaCredit";
import { guide, evaluate, approved } from "@/lib/meaning-guide.mjs";
import reviews from "@/data/meaning-reviews/approved.json";
import { repo } from "@/lib/meaning";

type Reference = { criteria:string[]; rule:string; provision:string; text:string; relation:string; via:string; source:string };
type Entry = {
  context: Reference[]; missing: string[];
  kind: string; actor: string; provision: string;
  id: string; rule: string; block: string; title: string; scope: string;
  phrases?: string[]; labels: string[]; bits: string; limits: string[]; source: string;
};
type Block = { id: string; act: string; title: string };
type Tables = { blocks: Block[]; verified: Record<string,number>; revision: string; rules: Entry[]; readings: Entry[] };
const feed = "https://raw.githubusercontent.com/richardsondx/lean-canadian-law-site/meaning-data/tables.json";

async function load(url: string): Promise<Tables> {
  const response = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw Error("Unavailable");
  const data = await response.json();
  if (!Array.isArray(data.blocks) || !data.blocks.every((b: Block) =>
        [b.id,b.act,b.title].every(v => typeof v === "string")) ||
      !data.verified || !Object.values(data.verified).every(Number.isSafeInteger) ||
      !/^[a-f0-9]{40}$/.test(data.revision) || !Array.isArray(data.rules) ||
      !data.rules.length || !Array.isArray(data.readings) ||
      ![...data.rules,...data.readings].every((r: Entry) =>
        [r.id,r.block,r.rule,r.title,r.scope,r.source,r.kind,r.actor,r.provision].every(v => typeof v === "string") &&
        (!r.phrases || (Array.isArray(r.phrases) && r.phrases.every(v => typeof v === "string"))) &&
        Array.isArray(r.context) && r.context.every(c => Array.isArray(c.criteria) && c.criteria.every(v=>typeof v==="string") && [c.rule,c.provision,c.text,c.relation,c.via,c.source].every(v=>typeof v==="string")) &&
        Array.isArray(r.missing) && r.missing.every(v=>typeof v==="string") &&
        Array.isArray(r.labels) && r.labels.length <= 10 &&
        Array.isArray(r.limits) && [...r.labels,...r.limits].every(v => typeof v === "string") &&
        typeof r.bits === "string") ||
      !data.rules.every((r: Entry) => r.labels.length > 0 && /^[01]+$/.test(r.bits) && r.bits.length === 2 ** r.labels.length) ||
      !data.readings.every((r: Entry) => !r.labels.length && r.bits === ""))
    throw Error("Invalid tables");
  return data;
}

export function useTables(enabled: boolean) {
  const { live, groups, lang } = useCivic();
  const [data, set] = useState<Tables>();
  const [status, mark] = useState("loading");
  useEffect(() => {
    if (!enabled) return;
    let active = true;
    async function refresh() {
      try {
        let mode = "live";
        const next = await load(feed).catch(() => {
          mode = "snapshot";
          return load("/meaning-tables.json");
        });
        if (process.env.NODE_ENV !== "development") {
          const records: Record<string, unknown> = reviews;
          for (const key of ["rules","readings"] as const) {
            const passed = await Promise.all(next[key].map(row => approved(row, records[row.id])));
            next[key] = next[key].filter((_, i) => passed[i]);
          }
        }
        if (active) { set(next); mark(mode); }
      } catch { if (active) mark("failed"); }
    }
    refresh();
    return () => { active = false; };
  }, [enabled]);
  const byBlock = new Map<string, Entry[]>();
  const guides = new Map<string, Entry[]>();
  const checks = live.meaningCoverage?.checks;
  for (const row of data ? [...data.rules, ...data.readings] : []) {
    if (checks && checks.get(row.id) !== row.block + "/" + row.rule) continue;
    if (!guides.has(row.block)) guides.set(row.block, []);
    guides.get(row.block)!.push(row);
    if (!row.bits || guide(row).mode === "limits") continue;
    if (!byBlock.has(row.block)) byBlock.set(row.block, []);
    byBlock.get(row.block)!.push(row);
  }
  // The pre-rendered site registry can predate the evaluator snapshot.
  const registry = data && data.blocks.length > live.blocks.length ? data.blocks : live.blocks;
  const library = registry === live.blocks ? groups : Array.from(new Set(registry.map(b => b.act)), act => ({
    title: actLabel(act, lang), code: act.match(/\(([^()]+)\)$/)?.[1] || act,
    items: registry.filter(b => b.act === act),
  }));
  return { groups: library, guides, byBlock, verified: data?.verified, revision: data?.revision, status };
}

// Highlight exact wording only. A phrase can correspond to a supplied fact
// even when the rule requires that fact to be false.
function statement(text: string, row: Entry, mask: number, focus: number) {
  const spans = row.labels.flatMap((label, i) => {
    const phrase = row.phrases?.[i] || label.replace(/[.]$/, "");
    if (phrase.length < 4) return [];
    const start = text.toLowerCase().indexOf(phrase.toLowerCase());
    const end = start + phrase.length;
    if (start < 0 || /[\p{L}\d]/u.test(text[start-1] || "") ||
        /[\p{L}\d]/u.test(text[end] || "")) return [];
    return [{ start, end, i }];
  }).sort((a,b) => a.start - b.start || b.end - a.end);
  let pos = 0;
  const result = [];
  for (const { start, end, i } of spans) {
    if (start < pos) continue;
    result.push(text.slice(pos, start));
    result.push(<mark key={i} className={focus === i || (mask & (1 << i)) ? "active" : ""}>
      {text.slice(start, end)}
    </mark>);
    pos = end;
  }
  result.push(text.slice(pos));
  return result;
}

export function MeaningLab({ rows, revision, initial, choose }: {
  rows: Entry[]; revision: string; initial: string; choose: (rule: string) => void;
}) {
  const { tr } = useCivic();
  const row = initial ? rows.find(r => r.rule === initial) : rows[0];
  return <section id="meaning-guide" className="lab meaningLab">
    <div className="guideTop">
      {process.env.NODE_ENV === "development" && <small>{tr("Contributor preview · unreviewed", "Aperçu · à vérifier")}</small>}
      <SemanticaCredit />
    </div>
    <label>{tr("Explore a question", "Explorer une question")} ({rows.length})
      <select value={row?.id ?? ""} onChange={e => choose(rows.find(r => r.id === e.target.value)!.rule)}>
        {!row && <option disabled value="">{tr("Choose another provision", "Choisir une autre disposition")}</option>}
        {rows.map(r => {
          const g = guide(r);
          const name = g.type === "Word in context" || g.heading.length > 55 ? g.heading : g.type+" · "+g.intro;
          return <option key={r.id} value={r.id}>{!r.bits && tr("Read · ","Lire · ")}{name.length > 85 ? name.slice(0,82)+"…" : name} · {r.rule}</option>;
        })}
      </select>
    </label>
    {row ? <Guide key={row.id + revision} row={row} revision={revision} /> :
      <p>{tr("There’s no guide for the selected provision. The list above covers other provisions in this block.",
        "Aucun guide pour la disposition choisie. La liste ci-dessus porte sur les autres dispositions du bloc.")}</p>}
  </section>;
}

function Guide({row, revision}: {row: Entry; revision: string}) {
  const { tr } = useCivic();
  const [{known, mask}, set] = useState({known: 0, mask: 0});
  const [previous, remember] = useState<{known:number; mask:number}>();
  const [focus, highlight] = useState(-1);
  const copy = guide(row);

  const [show, toggle] = useState(false);
  const guided = copy.mode === "explore";
  const available = !!row.bits && copy.mode !== "limits";
  const {outcome, example} = evaluate(row.bits, known, mask);
  const all = (1 << row.labels.length) - 1;
  const uncertain = outcome === "?";
  const choices = [tr("Yes","Oui"), tr("No","Non"), tr("Not sure","Je ne sais pas")];
  // Omit answers that can vary without changing this result.
  let decisive = known;
  if (!uncertain) row.labels.forEach((_, i) => {
    const without = decisive & ~(1 << i);
    if (evaluate(row.bits, without, mask).outcome === outcome) decisive = without;
  });
  const relevant = row.labels.map((_,i) => i).filter(i => {
    const bit = 1 << i;
    if (!uncertain) return !!(decisive & bit);
    if (known & bit) return false;
    for (let m = 0; m < row.bits.length; m++)
      if (!((m ^ mask) & known) && row.bits[m] !== row.bits[m ^ bit]) return true;
    return false;
  });
  return <>
    <div className="lessonType" lang="en">{copy.type} · {copy.citation}</div>
    <h3 lang="en">{copy.heading}</h3>
    <p className="guideIntro" lang="en">{copy.intro}</p>
    <div className="lessonBody" lang="en">
      {!!copy.notes.length && <div className="readerContext">
        {copy.notes.map(([label,body]:string[],i:number)=><p key={i}><b>{label}</b> {body}</p>)}
        {copy.sources.length>0 && <details><summary>Supporting sources</summary>
          <ul>{copy.sources.map(({label,url}:{label:string;url:string})=><li key={url}><a href={url}>{label} ↗</a></li>)}</ul>
        </details>}
      </div>}
      {copy.steps.map(([name,value]:string[],i:number) => <p key={i}><b>{name}</b> · {value}</p>)}
      {copy.terms.map((term:string) => <p key={term}>{term}</p>)}
      {copy.conditions && <section className="plainConditions">
        <strong>What the example checks</strong>
        {copy.conditions.map(({title,items}:{title:string;items:string[]})=>
          <div key={title}><b>{title}</b><ul>{items.map((item,i)=><li key={i}>{item}</li>)}</ul></div>)}
      </section>}
      {copy.challenge && <details className="lessonExercise" open={copy.mode!=="compare"}>
        <summary>{copy.mode==="compare" ? "See an example" : copy.challenge}</summary>
        {copy.mode==="compare" && <p>{show ? copy.no : copy.yes}</p>}
        {copy.mode==="term" || copy.mode==="options" ? <>
          <ul>{(copy.mode==="term" ? copy.options : copy.facts).map((f:string,i:number)=><li key={i}>{f}</li>)}</ul>
          <p>{copy.reveal}</p>
        </> : copy.mode==="trigger" ? <p>{copy.reveal}</p> : <>
          {copy.mode==="compare" && copy.contrast && <ul>
            {copy.facts.map((f:string,i:number) => <li key={i} className={show && copy.contrast.index===i ? "changedFinding" : ""}>
              {f} · <b>{(show ? copy.contrast.no : copy.contrast.yes) & (1<<i) ? "Yes" : "No"}</b>
            </li>)}
          </ul>}
          <button aria-pressed={show} onClick={()=>toggle(!show)}>{show ? "Restore the example" : "Change one fact"}</button>
          {show && <p role="status">{copy.reveal}
            {copy.mode==="compare" && copy.contrast && <>
              {" · "}<b>{copy.contrast.yes & (1<<copy.contrast.index) ? "Yes → No" : "No → Yes"}</b>

            </>}
          </p>}
        </>}
      </details>}
      {copy.caution && <p className="lessonLimit">{copy.caution}</p>}
      {!!copy.context.length && <section className="lawContext">
        <strong>How the rules fit together</strong>
        {copy.context.map((c:Reference & {label:string; wording:string}, i:number) =>
          <details key={c.rule} open={!copy.notes.length && !c.via && (c.relation.includes("exception") || (i===0 && copy.type!=="Court procedure" && c.relation!=="Definition" && c.relation!=="Related rule"))}>
            <summary>{c.label} · {c.provision}{c.via && <small> (from {c.via})</small>}</summary>
            <p>{c.wording}</p>
            {c.criteria.length>0 && <details><summary>Conditions in this provision</summary>
              <ul>{c.criteria.map((fact,i)=><li key={i}>{fact}</li>)}</ul>
            </details>}
            <a href={repo+"/blob/"+revision+"/"+c.source}>Source for {c.provision} ↗</a>
          </details>)}
        {available && <small>These explanations give context. The example only checks the facts listed in it.</small>}
      </section>}
      {!!copy.missing.length && <p className="lessonLimit">This guide doesn’t include the full details of {copy.missing.join(", ")}.</p>}
    </div>
    {available && <details className="lessonInputs" open={guided}>
    <summary>{guided ? tr("Try a situation","Essayer un scénario") : tr("Explore the underlying conditions","Explorer les conditions")}</summary>
    {copy.pattern && <p lang="en">{copy.pattern}</p>}
    {row.labels.map((label,i) => {
      const bit = 1 << i;
      const current = !(known & bit) ? 2 : mask & bit ? 0 : 1;
      return <fieldset className="guideFact" key={i}
        onMouseEnter={() => highlight(i)} onMouseLeave={() => highlight(-1)}
        onFocus={() => highlight(i)} onBlur={() => highlight(-1)}>
        <legend lang="en">{i+1}. {copy.questions[i]}</legend>
        {copy.hints[i] && <p lang="en">{copy.hints[i]}</p>}
        <div>{choices.map((name,j) => <button key={j} aria-pressed={current === j}
          onClick={() => {
            remember(undefined);
            set({known: j === 2 ? known & ~bit : known | bit, mask: j === 0 ? mask | bit : mask & ~bit});
          }}>{name}</button>)}</div>
      </fieldset>;
    })}
    <div className="guideOutcome" role="status">
      <strong>{tr("What this means", "Ce que cela signifie")}</strong>
      <div className="resultCitation" lang="en">{copy.citation}</div>
      {known !== 0 &&
        <p className="resultRule" lang="en">{statement(copy.ruleText, row, mask, focus)}</p>}
      {uncertain ? <p>{tr("There isn’t enough information yet.", "Il manque encore des renseignements.")}</p> :
        <p lang="en">{outcome === "1" ? copy.yes : copy.no}</p>}
      {known !== 0 && !uncertain && decisive!==all && <p lang="en">The answers below are enough for this example. The other answers can change without changing this result.</p>}
      {known !== 0 && uncertain && <p lang="en">These remaining questions could change the result.</p>}
      {known !== 0 && <ul>{relevant.map(i => <li key={i}>
        {!uncertain && copy.reasons.length > 0 ?
          <span lang="en">{copy.reasons[i][mask & (1 << i) ? 1 : 0]}</span> :
          <>{!uncertain && <b>{choices[mask & (1 << i) ? 0 : 1]} — </b>}
            <span lang="en">{uncertain ? copy.questions[i] : copy.facts[i]}</span></>}
      </li>)}</ul>}
    </div>
    <div className="compareFacts">
      {previous ? <button onClick={() => { set(previous); remember(undefined); }}>
        {tr("Restore my answers", "Rétablir mes réponses")}
      </button> : example >= 0 && <button onClick={() => {
        remember({known,mask}); set({known: all, mask: example});
      }}>{uncertain ? tr("Try an example", "Voir un exemple") : tr("See what changes the result", "Voir ce qui change le résultat")}</button>}
      {!!known && <button onClick={() => { remember(undefined); set({known:0,mask:0}); }}>{tr("Start over","Recommencer")}</button>}
    </div>
    </details>}
    <p>{tr("This covers one part of the law. Other rules and exceptions may change the outcome.",
      "Cet exemple porte sur une partie de la loi. D’autres règles et exceptions peuvent modifier le résultat.")}</p>
    <details className="guideSource">
      <summary>{tr("Full wording and inputs", "Texte complet et données")} · {row.rule}</summary>
      <div className="ruleReading" lang="en"><p>{statement(row.title, row, mask, focus)}</p></div>
      <ol lang="en">{row.labels.map((label,i) => <li key={i}>{label}</li>)}</ol>
    </details>
    <details><summary>{tr("What was verified?", "Qu’est-ce qui a été vérifié ?")}</summary>
      <p lang="en">{row.scope.split(" Test: ")[0]}</p>
      {row.limits.filter(v => !v.includes(row.title)).map((v,i) => <p lang="en" key={i}>{v}</p>)}
      {process.env.NODE_ENV === "development" && <div className="guideReview">
        <strong>{tr("Contributor check", "Vérification par un contributeur")}</strong>
        <p>{tr("Can a reader tell what happened, answer without legal training and explain the result in their own words? Reject unexplained labels and generic outcomes. Check every answer and exception against the source.",
          "Peut-on répondre sans formation juridique ? Comparez chaque réponse et exception à la source avant de donner votre accord.")}</p>
        <code>node scripts/review-meaning.mjs {row.id}</code>
      </div>}
      <a href={repo + "/blob/" + revision + "/" + row.source}>{tr("Lean source", "Source Lean")} ↗</a>
    </details>
  </>;
}
