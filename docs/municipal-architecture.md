# Municipal challenge: architecture decisions

## Where the municipal work lives

Decision: the municipal work is a sub-project inside law.nshipyard.com. It is not a separate project. It does not live inside the provincial statute repos.

Reasons, in short bullets:

- Municipal by-laws sit under provincial law. A by-law cannot override a provincial statute, and a city building rule cannot go below the provincial building code floor. To prove a conflict, the municipal Lean modules must import the provincial repos.
- One contributor hub is better than two. The municipal work reuses the same claim system, the same judging rules, and the same leaderboard as the federal and provincial work.
- Building codes change often. They arrive as PDFs, HTML pages, and tables, and cities amend them often. That churn must not slow down or bloat the statute repos, which are built from clean consolidated text and change slowly.
- The site data file `data/municipal.json` is the board. It holds the cities, the code areas, and the tasks.

## Repo strategy

The repos, from the shared base outward:

- `lean-canada-building-core`: shared ground. Typed units (metres, square metres, fire resistance minutes, storeys), spatial types (setbacks, angular planes, travel distances), table machinery, and the National Building Code base: Division B Part 9 and Part 3, written once for the whole country.
- Provincial code repos: `lean-obc` (Ontario Building Code), `lean-bcbc` (British Columbia Building Code), the Alberta edition repo, and the Quebec Construction Code repo. Each one holds the provincial changes on top of the NBC base. One provincial repo covers every city in that province.
- Anchor city repos, for the cities with large codes of their own: `lean-toronto-law` (Toronto Municipal Code Chapter 363, Zoning By-law 569-2013, trees, ravines, heritage), `lean-vancouver-law` (the Vancouver Building By-law, which Vancouver writes itself under the Vancouver Charter, plus the Zoning and Development By-law), `lean-calgary-law`, and `lean-montreal-law` later.
- Provincial municipal aggregate repos, for every city past the anchors: `lean-ontario-municipal-law`, `lean-bc-municipal-law`, `lean-alberta-municipal-law`. Each city gets a namespace inside its provincial aggregate.
- `law-semantica-pipeline`: the reading pipeline. It holds the scrapers, the table extractors, the knowledge graph, and the block scheduler. It is Python and graph tooling, and it stays out of the Lean repos.

One rule about these repos: a repo is created when its first task is claimed, and not before. The names above are targets. Most of them do not exist yet.

## Order of work

The order is: building code first, zoning second, then trees, ravines, heritage, and green standards, then fees and licensing.

Why, in short bullets:

- The building code is shared. The Ontario Building Code covers Toronto, Ottawa, and every other Ontario city in one pass. A zoning by-law covers one city only.
- Zoning uses building code terms. It also defines some of them differently: grade, storey, and building height do not mean the same thing in a zoning by-law and in a building code. The building code types must exist first, so each definition can live in its own scope and the two can be compared.
- Building codes are structured text: numbered articles and lookup tables. Programs can read them with high confidence. Zoning is part text and part map data, and it carries thousands of site-specific exceptions, so it comes after the base text works.
- The costly conflicts sit where zoning limits meet life safety minimums: an egress window the building code requires, in a wall where the zoning by-law limits openings. Both layers must exist before that conflict can be proved.
- Fees and development charges are plain arithmetic with dates and exemptions. They are fast wins and can run beside the building code work.

## Layers

The work runs in five layers, in dependency order:

- Layer 1: the National Building Code base, Part 9 and Part 3.
- Layer 2: the provincial building codes and the building by-laws a city writes itself.
- Layer 3: zoning.
- Layer 4: the by-laws that can stop a permit: trees and ravines, heritage, and green and energy rules.
- Layer 5: fees, charges, and licensing.

The base comes first because every province builds its building code on it. Finishing the base unlocks the most work: one provincial code then covers every city in the province, and each city's own rules sit on top of that.

The unlock rule: a layer opens when the layer before it is done. Zoning is judged per city: a city's zoning layer opens when that city's Layer 2 building code work is done.

The lock applies to new claims. Work already recorded as done or claimed in a later layer stays on the board as it is. New claims on untouched tasks in a locked layer wait until the layer opens.

## How the semantic layer is trusted

Lean checks the Lean code. Lean cannot check that the Lean code matches the PDF. The reading step between the source document and the Lean code is where a silent error would do the damage, so it has its own gates:

- Deterministic extraction first. Section structure, cross-references, and engineering tables are read by programs. A model never transcribes a multi-column table freehand.
- A provenance anchor on every fact. Each fact carries the source document hash, the page, and the position it came from. A fact with no anchor is rejected.
- Two model families read independently. For prose rules, two different model families extract the conditions, the exceptions, and the units on their own. A disagreement on a number, a negation, an exception, or a term's scope creates an open dispute, and Lean work on that rule stops.
- A semantic judge from a different model family. The judge compares the reading against the source span before any Lean is written. The judge checks four things: no dropped exceptions, quantifiers and negations match the source, terms are bound to the right code, and units are present. The judge reads only and cannot edit the reading.
- Deterministic checks beside the judge. Programs fail any reading with a missing unit, a circular definition, or a reference to a section that does not exist.
- A round trip before merge. The reading is rendered back into plain English beside the source sentence, and test cases from real sites run against the compiled Lean.
- Provenance inside the Lean. Every Lean definition carries the id of the reading it came from and the hash of its source document, so any result can be traced back to the exact place in the source.

## How this scales past six cities

- The building code part scales for free. Outside Vancouver, cities enforce their provincial building code. Once the provincial repo exists, a new city in that province gets building code checking with no new code work.
- The by-law part scales through templates. Most smaller cities copy standard by-laws from provincial templates: property standards, signs, noise, site alteration. A small city then needs only a small file: the template plus its local differences, roughly a tenth of the text.
- Intake is demand driven. Cities that publish structured open data go first. A long-tail city joins when someone brings a clean source package for it.
- Amendments are watched. City open data feeds and council amendment feeds flag changed by-laws, and only the blocks an amendment touches are checked again.

## The four diagnostics

Every finished block is checked for four faults:

- Contradiction: two rules that apply to the same building cannot both hold.
- Does not make sense: a term is never defined, a unit is wrong, or a minimum sits above a maximum.
- Not functional: a definition circles back on itself, an exemption can never apply, or the rule can only be decided by an official's judgement.
- Incoherence: the same term is defined two ways in two layers, a reference points at a section that moved, or a table leaves a gap at its edges.
