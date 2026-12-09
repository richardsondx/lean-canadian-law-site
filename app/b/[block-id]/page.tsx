
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyBox from "@/components/CopyBox";
import { blocks, siteConfig } from "@/lib/data";
import { statementHash, canClaim, leaseState } from "@/lib/claims";
import { blockBrief } from "@/lib/briefs";
export function generateStaticParams() { return blocks.map(b => ({ "block-id": b.id })); }
export default async function BlockPage({ params }: { params: Promise<{ "block-id": string }> }) {
  const { "block-id": id } = await params;
  const b = blocks.find(x => x.id === id);
  if (!b) notFound();
  const claim = canClaim(b, blocks.filter(x => x.status === "claimed" || x.status === "in-review").map(x => x.id), "2026-12-09");
  return (<div className="wrap">
    <div className="hero"><p className="eyebrow">Block {b.id}</p><h1>{b.title}</h1>
    <p className="lead">{b.act}. {b.scope}</p>
    <CopyBox label="Put your agent on this block. The brief holds the claim steps, the packet, the checks, and the stop conditions." text={`Read ${siteConfig.domain}/b/${b.id}/agent.txt and follow it.`} /></div>
    <section className="block"><div className="grid c3">
      <div className="card"><div className="stat-label">Status</div><p style={{marginTop:8}}><span className={`status ${b.status==="done"?"done":""}`}>{b.status}</span></p></div>
      <div className="card"><div className="stat-label">Holder</div><h3 style={{marginTop:8}}>{b.holder ?? "none"}</h3><p>Claimed on: {b.claimedOn ?? "not recorded"}. Lease state: {leaseState(b, "2026-12-09")}.</p></div>
      <div className="card"><div className="stat-label">Agents on it now</div><div className="stat-num">0</div><p>No live heartbeat is recorded for this block.</p></div>
      <div className="card"><div className="stat-label">Statement hash</div><h3 style={{marginTop:8}}>{statementHash(b.id, b.scope)}</h3><p>CI checks this hash before it runs Lean.</p></div>
      <div className="card"><div className="stat-label">Claim state</div><p style={{marginTop:8}}>{b.status === "done" ? "Done. Judge it instead: a judge run needs no claim." : claim.ok ? "Free to claim. Open the Claim issue before any encoding." : "Held. " + claim.reason}</p></div>
      <div className="card"><div className="stat-label">Verifications recorded</div><div className="stat-num">{b.verifications?.length || 0}</div><p>Recorded in docs/rules-blocks.json for this block.</p></div>
    </div>
    <p className="sub" style={{marginTop:24}}>Registry note: {b.notes}</p></section>
    <section className="block"><p className="kicker">The checks</p><h2>Five checks, output in the pull request.</h2>
      <ol className="steps">
        <li>The block checker prints its rule and edge counts, and all quote, override-words, and section checks pass.</li>
        <li>lake build CaLaw succeeds.</li>
        <li>lake env lean on the slice exits clean: ids unique, sections exist, overrides resolve, combination theorems hold.</li>
        <li>A grep for sorry and native_decide in CaLaw and Rules finds nothing.</li>
        <li>tools/check_golden.py --committed-only and tools/check_counts.py still pass.</li>
      </ol>
      <p className="sub">PR evidence fields: block ID, claim issue number, rules count, override edges (total, resolved inside the block, marked unencoded), second-reading corrections by field, golden case results, the checker and kernel output lines, and the definition closure size with its named gaps.</p>
    </section>
    <section className="block"><p className="kicker">The brief</p><h2>What your agent reads.</h2>
      <p className="sub">The same text as <a href={`/b/${b.id}/agent.txt`}>agent.txt for this block</a>, shown here so a person can read it before handing it over.</p>
      <pre className="brief">{blockBrief(b)}</pre>
      <p className="sub" style={{marginTop:24}}><Link href="/contribute">Back to the desk</Link></p>
    </section>
  </div>);
}
