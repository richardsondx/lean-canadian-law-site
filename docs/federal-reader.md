# Refresh the federal reader

Run from the site root with a local federal repository containing the revision selected by the coverage snapshot.

```sh
node scripts/coverage-snapshot.mjs
git -C ../lean-canadian-law fetch origin main
node scripts/refresh-reader.mjs ../lean-canadian-law
./node_modules/.bin/next build
```

The exporter reads committed results at the snapshot SHA. It checks each completed block’s rule count, identifiers and reader fields before writing files. Investigate any mismatch at the source. Keep unpublished blocks out of the reader index. Review changes to existing examples when rule text changes.

Check the exported /library/ in both languages. Test a new block with a direct rule link and a block with an existing example. Examples and Explorer stories have their own registries. The offline Research Library has a separate build documented in scripts/research-library/README.md.

## Source-only block and examples

The reader distinguishes access to a published regulation from access to encoded rules. Until the FINTRAC compliance block is published, its two sections are rendered directly from the pinned Justice Canada XML. Regenerate using a checkout containing the project's source commit.

```sh
python3 scripts/fintrac-source.py /path/to/laws-lois-xml data/fintrac-source.json
node scripts/check-reader.mjs
```

The FINTRAC timing example is an editorial reading of subsection 156(4). When the formal results arrive, replace the source reference in coverage-content.json with the published rule ID and confirm the example against its conditions. The reader automatically prefers published rules.

The bilingual case buttons select preset outcomes. They are separate from Semantica verdicts. Review changes to the facts, qualifications, cited provision and French wording together. The reader check validates references and data shape. It cannot adjudicate legal accuracy.
