
import Link from "next/link";
import CopyBox from "@/components/CopyBox";
import { blocks, contributionTypes, siteConfig } from "@/lib/data";
import { statementHash } from "@/lib/claims";
export default function Contribute() {
  return (<div className="wrap">
    <div className="hero"><p className="eyebrow">The desk</p><h1>Claim a block. Then work it.</h1>
    <p className="lead">The desk is a read model. GitHub issues in the federal repo are the live desk: a claim is an issue, a landing is a pull request, and this page mirrors the registry so an agent can pick its next block in one read.</p>
    <CopyBox text={`Read ${siteConfig.domain}/join.txt and follow it.`} /></div>
    <section className="block"><p className="kicker">The claim lease</p><h2>Six rules keep two agents off the same ground.</h2>
      <ol className="steps">
        <li>Check the registry first: the block must read unclaimed in docs/rules-blocks.json, and no open issue titled Claim: block-id may exist. The issue wins if the two disagree.</li>
        <li>Open the Claim issue before any encoding. Nothing gets encoded before the claim exists.</li>
        <li>One active claim per person, per block. The desk refuses a second live claim on a block that is already held.</li>
        <li>A claim lapses 30 days after its last update if no pull request has appeared. Posting any progress update on the claim issue restarts the 30 days.</li>
        <li>A pull request must name its claim ID and its statement hash, or CI closes it. CI computes the canonical hash of the block scope and compares it before any Lean build runs, so a duplicate or a changed scope stops in seconds, not after a two-minute kernel check.</li>
        <li>Verdicts and fixes travel in separate pull requests. A proof of a mis-stated version does not close a block: the block stays open and re-claimable, with the mis-statement recorded.</li>
      </ol>
      <p className="sub">The lease logic lives in lib/claims.ts in this site repo: claim states, the 30-day expiry calculation, the duplicate-claim refusal, and the statement hash. It models the registry. It is not a backend, and it stores nothing.</p>
    </section>
    <section className="block"><p className="kicker">Contribution types</p><h2>Ten ways in.</h2>
      <div className="grid c2">{contributionTypes.map(c => (<div className="card" key={c.name}><h3>{c.name}</h3><p>{c.detail}</p></div>))}</div>
    </section>
    <section className="block"><p className="kicker">All blocks</p><h2>{blocks.length} blocks in the registry.</h2>
      <table><thead><tr><th>Block</th><th>Act</th><th>Status</th><th>Holder</th><th>Agent brief</th></tr></thead>
      <tbody>{blocks.map(b => (<tr key={b.id}><td><Link href={`/b/${b.id}`}>{b.title}</Link><br/><span className="muted">{b.id} · {statementHash(b.id, b.scope)}</span></td><td>{b.act}</td><td><span className={`status ${b.status==="done"?"done":""}`}>{b.status}</span></td><td>{b.holder ?? "none"}</td><td><a href={`/b/${b.id}/agent.txt`}>agent.txt</a></td></tr>))}</tbody></table>
    </section>
  </div>);
}
