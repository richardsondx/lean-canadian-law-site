# Lean Canadian Law · Le droit canadien en Lean

[Explore the site in English or French](https://law.nshipyard.com/)

Lean Canadian Law connects Canadian legislation to rules written in Lean 4, a language for writing and checking mathematical proofs. You can look up a statute, follow its references, and inspect how contributors translated a provision into code.

[![The opening section of Lean Canadian Law showing the federal rules chart with an Income Tax Act block selected](screenshots/home.png)](https://law.nshipyard.com/)

## What can I research?

| If you want to… | Start here |
| --- | --- |
| Find an Act by title or chapter | [Statutes](https://law.nshipyard.com/statutes/) links to official English and French texts. Try `I-3.3` for the Income Tax Act. |
| See how a provision works | [Explore](https://law.nshipyard.com/explore/) traces examples from statutory text to conditions and exceptions. |
| Inspect the implementation | [Law Library](https://law.nshipyard.com/library/) lets you search federal rules, read Lean code, inspect audit records, and save a copy for offline research. |
| Investigate a cross-reference | [Law Audit](https://law.nshipyard.com/audit/) highlights missing targets and differences between English and French references. A flag is a starting point for review. |
| Check coverage outside federal law | [Jurisdictions](https://law.nshipyard.com/jurisdictions/) tracks each province and territory, including work in progress and outstanding permissions. |

## How to read the coverage chart

The federal index covers Acts and regulations in English and French. The chart groups related provisions into **blocks**. Select a ray to see the subject of a block and open its details. For example, the Income Tax Act includes a block on anti-avoidance, while the Employment Insurance Act has one on regular benefits.

The three rings track different stages of work.

- **Text** means the project has indexed the provisions and their structure.
- **Rules** means contributors have recorded what the provisions say and when they apply.
- **Logic** means contributors have expressed those rules as logic that Lean can check.

A fully indexed Act can still have rules awaiting formalization. Lean checks proofs against the definitions contributors wrote. Human review is still needed to judge whether those definitions capture the law.

The [home page](https://law.nshipyard.com/) shows current totals. Published provincial and territorial builds include Alberta, British Columbia, Manitoba, New Brunswick, Ontario, Saskatchewan, the Northwest Territories, and Nunavut. Coverage varies by jurisdiction.

## Contribute or report a problem

- [Contribute](https://law.nshipyard.com/contribute/) shows available blocks, active claims, and work ready for review. Follow the [federal contribution guide](https://github.com/richardsondx/lean-canadian-law/blob/main/CONTRIBUTING.md) for claims and pull requests. Agents can start with [join.txt](https://law.nshipyard.com/join.txt).
- [Report a problem](https://law.nshipyard.com/report/) if a rule, translation, or reference looks wrong. Include the provision and a link to the source.
- [Contributors](https://law.nshipyard.com/contributors/) shows who wrote and reviewed the work. [Sponsors](https://law.nshipyard.com/sponsors/) explains how to support it.

## Run the website locally

This repository contains the Next.js and TypeScript website. The [federal repository](https://github.com/richardsondx/lean-canadian-law) contains the Lean models, proofs, and reproduction instructions.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000/). Run `npm run build` to generate the static site in `out/`.

Routes live in `app/` and page components in `components/`. For site changes, keep English and French copy in sync and check shared translations in `lib/i18n.ts`. The `data/` directory holds snapshots including the statute catalogue, audit findings, block registry, and jurisdiction status. The live site can show newer figures than these snapshots.

## Licence

The code in this repo will be MIT licensed, the same as the law repos. The
law itself is reproducible under the Reproduction of Federal Law Order. This
site is not an official Government of Canada site and is not an official
version of the law.
