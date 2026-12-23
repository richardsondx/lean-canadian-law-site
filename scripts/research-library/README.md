# Federal Law Research Library

The site serves the self-contained snapshot in public/research-library. Building the Next.js site requires no Python or Lean. Search, evidence and hypothetical comparisons work offline. The hosted browser compares local calculations to precomputed Semantica results. It never invokes a remote verifier.

To regenerate the snapshot from this directory use Python 3.14 with Semantica 51f29af from richardsondx/semantica installed, elan, Chrome and Python Playwright. The bilingual Justice Canada lookup.xml comes from justicecanada/laws-lois-xml at 37bd482b1bbcff2da542853f6b14c7cf5b6f836f. The builder checks its digest and the law revision.

```sh
git clone https://github.com/richardsondx/lean-canadian-law.git law-current
git -C law-current checkout a47c73501f0293b352aa824c19b38483d8d68d1a
python3 build_reader.py
python3 test_reader.py && python3 test_library.py && python3 test_playground.py && python3 test_coverage.py
cp Federal-Library.html ../../public/research-library/index.html
```

The December 23 snapshot contains 10,595 projected rules across 217 of 218 groups. FINTRAC compliance program is registered without rules. Of the projected records, 4,216 include indexed amounts or override flags checked by Semantica. A total of 8,541 support a hypothetical edit. The Verification view separately links scoped Meaning evidence for 10,518 distinct rule IDs. In 174 records, the reader fills missing actor or override properties from a unique matching Lean definition and lists them in `fromLean`. These counts measure field correspondence and bounded examples, not full legal verification.

For optional local comparisons through the Python API run `python3 serve_reader.py --open` after rebuilding.
