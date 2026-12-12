# The site eval

One command checks that the site behaves the way its own record says it should:

```
node scripts/site-check.mjs --url <address>
```

Run it from this repo, so the check reads the same data files the site was built from.

## The two addresses

- The temporary test copy, before a change ships. The copy carries test data in states the live site has not shown yet, so the check proves those states render too.
- The live site, https://law.nshipyard.com, after a change ships.

## What it checks

- routes: every page and brief on the site answers.
- render: the main pages open in a browser at desktop and phone widths, with no sideways scroll and no page errors.
- mixed content: when the address is https, no page asks for an insecure (http) resource while it loads. A failure names the page and the exact resource address.
- agent lines: every line a visitor can copy into their agent names a brief that opens and matches its page.
- links: every link on the main pages opens.
- progress count: the home page's finished-blocks count matches the registry.
- leaderboard: the board lists contributors in the order the record gives.
- judgement queue: the desk and the findings page both list the work waiting for a judge.
- priority order: the home page puts first things first, in the order the record gives.
- agents live: the home page's count of agents working now matches the record, and it names the work.
- challenge card: the home page shows the named challenge, or the example when no sponsor has named one.
- backers: the backers page lists every contribution in the record, and the total adds up.
- findings board: the board's count at each status matches the record.
- corrections: the corrections list shows one row per fixed finding, credited to the person the record names.
- showcase: the showcase lists the projects in the record, with the featured one at the top.
- meta: the home page and the desk carry a title, a description, their own address, and the share tags. While the share tags are still being added by a separate change, this line says skip and does not fail the run.

## What pass means

Every line says pass, and the command exits with code 0. A fail line names the page and the thing that broke, in plain words, and the command exits with code 1. The last line gives the total and the time the check took.

## How long it takes

Under 5 minutes. The routes, links, and briefs are fetched in parallel, and only the main pages open in a browser.

The render lines use the Python Playwright browser tool, the same tool this project uses for screenshots. If that tool is missing on a machine, the render lines fail and say so.
