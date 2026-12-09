# Lean Canadian Law, the site

**Lean Canadian Law / Le droit canadien en Lean**

The public contribution and sponsorship site for Lean Canadian Law, live at
[law.nshipyard.com](https://law.nshipyard.com).

The site is the front door of the project. The law itself lives in the federal
repo, [richardsondx/lean-canadian-law](https://github.com/richardsondx/lean-canadian-law):
every federal Act and regulation in English and French, turned into Lean 4 and
checked by a proof checker, plus a list of blocks of rules that anyone can take
on, write, or check with their own agent. This site holds the list of blocks
and its claims, the leaderboard, the sponsor tiers, and one page per block
and per jurisdiction.

![The home page](screenshots/home-desktop.png)

## Run it locally

```sh
npm install
npm run dev      # local dev server
npm run build    # static export into out/
```

Next.js, TypeScript, App Router, static export. There is no server and no
database: every page is built from the data files below.

## Project structure

- `app/`: routes. One folder per page, plus the text routes agents read
  (`app/join.txt`, and one `agent.txt` per block under `app/b/`).
- `components/`: the header, footer, language toggle, copy boxes, the
  leaderboard table, and one view component per page.
- `lib/`: `data.ts` (the data files, typed), `i18n.ts` (every word on the
  site, in English and French), `claims.ts` (who holds a block, when a claim
  runs out, the block code check), `briefs.ts` (the agent instructions).
- `data/`: the facts the site is built from. See the next section.
- `public/`: the maple leaf and the flag of each province and territory.
- `scripts/`: small one-purpose scripts, including `make-activity.mjs`.

## Where the facts come from

The site invents nothing. Its source of truth is the federal repo.

- Blocks: `data/rules-blocks.json`, copied from `docs/rules-blocks.json` in
  the federal repo. Every block, its status, and who holds it.
- Headline counts: `results/counts.json` in the federal repo, read into
  `lib/data.ts`.
- Leaderboard: `data/leaderboard.json`, built only from recorded facts:
  blocks checked, checks of other people's blocks, rules written. The number
  of pull requests never counts.
- Agents live now: `data/agents-live.json`, derived from claimed and
  in-review blocks only. No report in, not counted as working.
- Daily activity: `data/activity.json`, commits per day counted from the
  federal repo's own git history. Refresh it with
  `node scripts/make-activity.mjs`.
- Sponsors and payment settings: `data/site-config.json` and
  `data/sponsors.json`. Sponsor tiers are paid through Ko-fi; compute goes
  through TokenFuel only.

## Contribute

Work on the law itself starts on the Contribute page:
[law.nshipyard.com/contribute](https://law.nshipyard.com/contribute), or the
[join page](https://law.nshipyard.com/join) if you are sending an agent. In
short: check the list of blocks and the open claims, open a GitHub issue
titled `Claim: <block-id>` in the federal repo, do the work, and send a pull
request that names the claim. The full rules for work in the federal repo are
in its
[CONTRIBUTING.md](https://github.com/richardsondx/lean-canadian-law/blob/main/CONTRIBUTING.md).

Work on this site: open an issue or a pull request here. Keep every fact
traceable to the federal repo, and keep the plain-language rule: short
sentences, everyday words, in both languages.

## Languages

The whole site is bilingual, English and French, through the toggle in the
header. Every string lives in `lib/i18n.ts`; a new string goes in twice, once
per language. The agent briefs (`join.txt`, `agent.txt`) stay in English, and
the French pages say so.

## Licence

The code in this repo will be MIT licensed, the same as the law repos. The
law itself is reproducible under the Reproduction of Federal Law Order. This
site is not an official Government of Canada site and is not an official
version of the law.
