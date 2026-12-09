
import { leaderboard } from "@/lib/data";
export default function LeaderboardPage() {
  return (<div className="wrap"><div className="hero"><p className="eyebrow">Leaderboard</p><h1>Verified work, in order.</h1>
  <p className="lead">{leaderboard.rankingRule} A contributor with fifty closed pull requests and no verified block ranks below a contributor with one verified block.</p></div>
  <section className="block"><table><thead><tr><th>Rank</th><th>Contributor</th><th>Verified blocks</th><th>Judge runs</th><th>Rules encoded</th><th>Record</th></tr></thead>
  <tbody>{leaderboard.entries.map(e => (<tr key={e.name}><td>#{e.rank}</td><td>{e.name}</td><td>{e.verifiedBlocks}</td><td>{e.judgeRuns}</td><td>{e.rulesEncoded}</td><td>{e.detail}</td></tr>))}</tbody></table>
  <p className="sub" style={{marginTop:24}}>Seeded only from registry facts in docs/rules-blocks.json and the published pilot and stage 1 reports. New entries appear when a block lands or a judge run is recorded in the registry.</p></section></div>);
}
