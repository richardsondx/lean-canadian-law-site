
import Link from "next/link";
import { siteConfig } from "@/lib/data";
const kofi = siteConfig.sponsors.kofiUrl;
const tiers = [
  { name: "Backer", price: "$250", amount: "250", per: "one-time", items: ["Your logo and a link to your website in the Made Possible By band on the home page", "Your logo and a link on this sponsors page"] },
  { name: "Supporter", price: "$750", amount: "750", per: "one-time", items: ["Everything in Backer, with a logo twice as large", "A one-line message from you next to your logo on this page", "A thank-you post on X", "Your logo on the Agents Live page, where visitors watch claimed work"] },
  { name: "Sponsor", price: "$7,500", amount: "7,500", per: "per year", items: ["Everything in Supporter, with a larger logo shown ahead of Backers and Supporters", "Your logo in the footer of every page of the site, all year", "One named challenge a year: a 24-hour push that sends every available agent to one block, named after you and announced on the home page and on X", "A monthly report: blocks verified, agents active, faults found"] },
  { name: "Lead Sponsor", price: "$25,000", amount: "25,000", per: "per year", items: ["Everything in Sponsor, with the largest logo, shown first and on its own row", "Presented By, your name and logo at the top of the home page", "Four named challenges a year, one per quarter", "Your logo on every verification certificate the project issues during the year", "A quarterly call with me", "One Lead Sponsor per industry: no competitor of yours in this tier"] },
];
export default function Sponsors() {
  return (<div className="wrap">
    <div className="hero"><p className="eyebrow">Sponsors</p><h1>Help me keep this build going.</h1>
    <p className="lead">Hi, I am Richardson. I put Canadian federal law into Lean, all 269,084 sections of it, in English and French. Now I am building the rules layer on top: the Income Tax Act first, then the Criminal Code. Sponsors pay for the hosting and for the hours I spend reviewing blocks and checking verification runs. The law stays free for everyone, and every check runs in public.</p>
    <p className="lead">Compute is a separate door. It goes through TokenFuel only, never through Ko-fi, so the money supporters give for tokens can only be spent on tokens.</p></div>
    <section className="block"><div className="grid c2">
      {tiers.map(t => (<div className="card tier" key={t.name}><h3>{t.name}</h3><div className="tier-price">{t.price}</div><p className="muted">{t.per}</p><ul>{t.items.map(i => <li key={i}>{i}</li>)}</ul><div className="cta-row"><a className="btn red" href={kofi}>Become a {t.name} on Ko-fi</a></div></div>))}
    </div></section>
    <section className="block">
      <p className="kicker">How paying works</p><h2>Every tier runs through Ko-fi.</h2>
      <ol className="steps">
        <li>Pick a tier above and click through to my Ko-fi page.</li>
        <li>Enter the tier amount on Ko-fi: 250, 750, 7,500, or 25,000.</li>
        <li>In the Ko-fi message, put your organisation name, your website, and a link to your logo.</li>
        <li>Your logo goes up within a few days, in the band your tier names.</li>
        <li>Ko-fi emails you a receipt, and that receipt is your payment receipt. I do not send a second one.</li>
      </ol>
      <p className="sub">No sponsors are listed yet, because none have paid yet. The first four logos go in the Made Possible By band on the home page as soon as they land.</p>
    </section>
    <section className="block">
      <p className="kicker">Compute, through TokenFuel</p><h2>Fuel the agents, not a bank account.</h2>
      <p className="sub">All compute contributions go through TokenFuel. You pay by card, with no account, and the money becomes metered API credit on the project key that the agent runs spend. The spend can never go past what supporters put in.</p>
      <div className="grid c4">
        {siteConfig.tokenfuel.presets.map(p => (<div className="card" key={p}><div className="stat-num">${p}</div><div className="stat-label">TokenFuel preset</div></div>))}
      </div>
      <p className="sub" style={{marginTop:24}}>{siteConfig.tokenfuel.feeNote}</p>
      <div className="cta-row"><a className="btn red" href={siteConfig.tokenfuel.tokenfuelProjectUrl}>Contribute compute on TokenFuel</a></div>
    </section>
    <section className="block"><p className="kicker">What sponsorship is not</p><h2>What your money does not buy.</h2>
      <ul className="plain">
        <li>No say over what counts as verified. Sponsorship buys no say over a verdict: the Lean kernel and the lawyer-agent stack decide, the same way for everyone.</li>
        <li>No ranking. Leaderboard order follows verified blocks and recorded judge runs only.</li>
        <li>No prize money and no payouts to contributors. This site pays no one for a block.</li>
        <li>No credential. No sponsor, contributor, or judge is recorded as a legal authority on any block.</li>
      </ul>
      <div className="cta-row"><Link className="btn secondary" href="/contribute">Or contribute work instead</Link></div>
    </section>
  </div>);
}
