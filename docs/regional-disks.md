# Regional disk audit

18 December 2026 • Local review

## What Federal actually measures

[The federal wheel](../components/Civic.tsx) iterates through the block registry grouped by Act. One ray spans four independent evidence cells. [Layer history](../lib/completion.ts) uses indexed chapter availability for Text, completed blocks for Rules, recorded lifts for Logic and a coverage record for Meaning. Partial federal Meaning has a lighter colour. A selected block opens its task. The centre counts written rules. Legend values count blocks with evidence. A block may contain many rules. The counts do not measure a percentage of Canadian law.

The old Ontario denominator was four language-by-format collections and two code proposals. Indexed English and French versions each lit a Text cell regardless of the provision. The provincial aggregate repeated this for 26 collections and added two code proposals. Municipal included the same two proposals and two national tasks. A second mode could swap in fictional practice results. Even with identical colours the quantities were incomparable.

## Replacement

[Block selection](../lib/regional-tasks.ts) now drives the wheel, matrix, ledger and detail links. Each ID has one owner. A language is a source attribute. Claim state and scheduling dependencies are separate from layer evidence.

## Provincial inventory and scope selection

Federal’s [registry](../../lean-canadian-law/docs/rules-blocks.json) identifies a Part or a coherent regime. A contribution covers the whole scope and the definitions it needs. The [sizing rule](../../lean-canadian-law/docs/block-sizing.md) calls for a recorded decision when a scope exceeds 12 sections, 60 estimated rules or 40 required definitions. The reviewer can approve the whole scope or register a split. Never divide an instrument into equal batches based solely on its length.

[The index builder](../scripts/provincial_index.py) reads each checkout’s generated Lean records at the pinned revision. It retains context and schedules and pairs languages by instrument identifier. The site lists every indexed instrument under Text. These are structural records and source links, not a republication of statutory prose. The disk shows only scoped work. The seven pilot scopes and 52 proposed whole instruments have Text evidence. Only the ESA pilot has a local claim adapter. The 52 proposals are an editorial shortlist focused on housing, construction and related laws. Their rule estimates and definition closure remain unknown. Unknown values cannot clear the sizing gate.

| Province | Indexed section entries | Instrument records after language pairing | Disk blocks |
| --- | ---: | ---: | ---: |
| Ontario | 137,426 | 3,087 | 8 |
| British Columbia | 56,078 | 3,463 | 12 |
| Alberta | 48,716 | 1,355 | 9 |
| Saskatchewan | 47,015 | 1,123 | 5 |
| Manitoba | 90,713 | 1,612 | 11 |
| New Brunswick | 69,732 | 1,299 | 7 |
| Nova Scotia | 40,370 | 1,532 | 7 |
| Total | 490,050 | 13,471 | 59 |

Ontario’s 72,988 English and 64,438 French entries include language variants. There are 2,441 paired instruments. Manitoba’s index also includes 372 group identifiers and 281 rule identifiers outside the printed section totals. Confirm their classification before splitting. Nova Scotia can have multiple instruments with the same chapter designation. The importer preserves each record.

Each local provincial checkout has `docs/scope-review.json` and `tools/size_block.py`. Run the latter without arguments to list estimates still needed. Supply an ID, `--rules` and `--definitions` to check estimates. Use `python3 scripts/test_indices.py` in the site checkout to compare scopes with the extracted identifiers and test all three thresholds.

Each municipality belongs to a province. Only its own by-laws appear on the city disk. Toronto and Ottawa link the two Ontario code tasks as dependencies. National and provincial dependencies are separate from city credit. Ontario’s code instrument in the provincial index is distinct from a full technical review of incorporated material. No draft status counts as evidence.

Only the Ontario ESA pilot has a local review adapter. One accepted Rules commit adds one rule to the centre and one Rules block to the legend. A second read or a second presentation of that ID adds nothing. Logic and Meaning count separate accepted commits. The Meaning test compares two manually prepared predicates. It lacks independent legal validation and cannot replace the public semantic review. Partial multi-rule coverage is still a future integration task. No regional score enters the federal feed.

## Next registry expansion

Split broad code topics by provision and exception with stable IDs before opening claims. Preserve scope, edition, effective date, amendments and official-language anchors on each record. Replace a parent with child records atomically so the denominator cannot include both. Require a separate local adoption decision for each city. Keep release order independent of Text, Rules, Logic and Meaning. Recheck changed hashes and descendants before republishing evidence.

## Local preview credits

The Text layer credits source indexing at the repository level. The linked evidence and role are in [text-credits.json](../data/text-credits.json). A claimant is credited for the claim only. Indexing does not verify an interpretation or earn points. [Regional weights](../data/regional-scoring.json) mirror the federal scoring v2 file for the Ontario pilot. A reviewed local merge earns 100 plus one per rule for Rules, 75 for Logic or 50 for bilingual Meaning. Pending city proposals accrue no points.

The following SVG files identify municipalities in the local preview. Review each file's reuse terms before publication, especially the two hosted on English Wikipedia.

- [Toronto](https://commons.wikimedia.org/wiki/File:Flag_of_Toronto,_Canada.svg)
- [Ottawa](https://commons.wikimedia.org/wiki/File:Flag_of_Ottawa,_Ontario.svg)
- [Montréal](https://commons.wikimedia.org/wiki/File:Flag_of_Montreal.svg)
- [Vancouver](https://commons.wikimedia.org/wiki/File:Flag_of_Vancouver.svg)
- [Calgary](https://en.wikipedia.org/wiki/File:Flag_of_Calgary_(1983).svg)
- [Edmonton](https://en.wikipedia.org/wiki/File:Flag_of_Edmonton.svg)
