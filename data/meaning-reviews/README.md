# Review a public explanation

Run `node scripts/review-meaning.mjs --queue` to list pending guides. Run
`node scripts/review-meaning.mjs ID` for the review packet. Append a path to the
published tables.json as a second argument when reviewing a newer feed.
Open the development preview at `/library/?block=BLOCK&rule=RULE`.
Drafts are in English. A check of a Lean interpretation does not certify the wording.

1. Compare the packet with the provision, the interpretation and its exceptions.
   Check the direction of each question, including negatives, who did what,
   time limits, amounts and whether a yes answer establishes only one condition.
   Check the full table of example answers. For a reading guide check that no
   calculation or outcome is implied beyond the scope of the proof.
2. Read the guide as a member of the public. Flag jargon, missing context,
   unclear pronouns and questions that combine different facts. Try Yes, No
   and Not sure. Keep the exact meaning and order of the Lean inputs. If the
   wording needs changes, edit the draft in lib/meaning-guide.mjs and regenerate
   the packet. Never change the truth table to match a draft.
3. A contributor other than the PR author must approve the final wording in
   a GitHub **Approve** review. Only after checking readability and accuracy,
   paste the exact approvalLine for each accepted guide on its own line in the
   review body. Do not approve the entire queue by default.
4. Record each approved semantic ID as a key in approved.json. Its object has
   author and reviewer (GitHub logins), review (the GitHub PR review permalink),
   digest (from the packet), readability and accuracy (both true).
   The production build verifies the review, identity, decision and signed-off
   line with GitHub. A dismissed review must be removed. The browser also
   checks the exact draft and input digest, including proof scope and results.
   Changes need fresh review. Unapproved guides stay out of the public interface.

The source tables remain public research data. They contain no approval decisions.

## Helpfulness test

Use `node scripts/audit-meaning.mjs` to find likely problems. Flags are triage
signals, not a decision. Ask a reader unfamiliar with the rule to try the guide
without opening the source. Before signing off, check whether they can

- Say what real-world question the guide answers and who it affects.
- Tell what evidence would answer each prompt. Define unfamiliar terms where
  they occur and identify when an answer requires outside information.
- Explain what the result means in this situation, why the decisive facts
  matter, what would change the result and what the example cannot decide.
- Explain a reading-only guide in their own words without relying on internal
  names, citations or an unexplained formula.

Reject a guide that answers only with a generic match message or refers to
answers only by number. A successful calculation is not evidence of readability.

For each linked explanation, check the Act, scope, citation, wording and direction
of the exception against its source. Expand secondary references. Reject any
guide where a missing reference could change the takeaway without a clear warning.
The review digest includes the linked wording, source locations and gap notices.
The calculation still uses only the original rule's inputs.
