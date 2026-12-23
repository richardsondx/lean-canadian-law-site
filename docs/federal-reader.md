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
