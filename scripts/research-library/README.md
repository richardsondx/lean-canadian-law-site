# Federal Law Research Library

The site serves the self-contained snapshot in public/research-library. Building the Next.js site requires no Python or Lean. Search, evidence and hypothetical comparisons work offline. The hosted browser compares local calculations to precomputed Semantica results. It never invokes a remote verifier.

To regenerate the snapshot from this directory use Python 3.11 with Semantica 4e7f956 from richardsondx/semantica installed, elan, Chrome and Python Playwright. The bilingual Justice Canada lookup.xml comes from justicecanada/laws-lois-xml at 37bd482b1bbcff2da542853f6b14c7cf5b6f836f. The builder checks its digest and the law revision.

```sh
git clone https://github.com/richardsondx/lean-canadian-law.git law-current
git -C law-current checkout 96506d54a313eedbe2fa590ed806f6be47c9b4cf
python3 build_reader.py
python3 test_reader.py && python3 test_library.py && python3 test_playground.py && python3 test_coverage.py
cp Federal-Library.html ../../public/research-library/index.html
```

For optional local comparisons through the Python API run `python3 serve_reader.py --open` after rebuilding.
