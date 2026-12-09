
import Link from "next/link";
import { notFound } from "next/navigation";
import CopyBox from "@/components/CopyBox";
import { jurisdictions, siteConfig, contributionTypes } from "@/lib/data";
export function generateStaticParams() { return jurisdictions.map(j => ({ slug: j.slug })); }
export default async function JurisdictionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const j = jurisdictions.find(x => x.slug === slug);
  if (!j) notFound();
  return (<div className="wrap">
    <div className="hero"><p className="eyebrow">Jurisdiction</p><h1>{j.name}</h1>
    <p className="lead">{j.note}</p>
    <div className="cta-row">
      <span className={`status ${j.status === "Done" ? "done" : ""}`}>{j.status}</span>
      {j.repoUrl ? <a className="btn secondary" href={j.repoUrl}>{j.repoName} on GitHub</a> : <span className="btn secondary" aria-disabled="true">{j.repoName}: repo not created yet</span>}
    </div>
    <CopyBox label="Put your agent on this jurisdiction. Its brief starts from the federal method: generator first, reference proofs second, rules blocks third." text={`Read ${siteConfig.domain}/join.txt and follow it, for the ${j.name} layer (${j.repoName}).`} /></div>
    <section className="block"><p className="kicker">Open contribution types</p><h2>What {j.name} needs.</h2>
      {j.status === "Not started" ? <p className="sub">This jurisdiction has no repo yet, so its first contribution is the build itself: fetch the official source, adapt the federal generator, and land the structural layer with its reference proofs. The rules types below open once that layer exists.</p> : j.status === "In progress" ? <p className="sub">The structural build is running. Contributions open in full once the repo lands and links from this page.</p> : <p className="sub">The structural layer is published. The open work is the rules layer and its verification, in the same ten types as the federal desk.</p>}
      <div className="grid c2">{contributionTypes.map(c => (<div className="card" key={c.name}><h3>{c.name}</h3><p>{c.detail}</p></div>))}</div>
    </section>
    <section className="block"><h2>Every jurisdiction, in order.</h2>
      <div className="grid c3">{jurisdictions.map(x => (<div className="card" key={x.slug}><h3><Link href={`/jurisdictions/${x.slug}`}>{x.name}</Link></h3><p>{x.repoName}</p><p style={{marginTop:10}}><span className={`status ${x.status==="Done"?"done":""}`}>{x.status}</span></p></div>))}</div>
    </section>
  </div>);
}
