import {readerContext} from "./reader-context.mjs";
import {lesson} from "./lesson.mjs";
// Presentation only. Each question maps to the same-index Lean input.
// Reviewers can replace a full draft without modifying its truth table.
const edits = {
  "calaw-cc-278.3-3-gate": {
    heading: "Who needs a copy of the application and affidavit?",
    intro: "Imagine the accused is asking for a hearing about using someone’s records as evidence. Check which documents are involved and where they need to go.",
    pattern: "",
    questions: [
      "Does the example include both the application and the affidavit?",
      "Does the example include both giving copies to the prosecutor and filing them with the court clerk?"
    ],
    hints: [
      "An affidavit is a written statement someone swears or affirms is true.",
      "Giving the prosecutor a copy and filing with the court are separate steps."
    ],
    yes: "The example covers both documents and both steps. This check doesn’t decide whether the records can be used as evidence.",
    no: "The example is missing part of the document or delivery requirement.",
    reasons: [
      ["Check that both documents are included.", "The application and affidavit are both included."],
      ["Check both steps, giving copies to the prosecutor and filing them with the court clerk.", "The example covers both the prosecutor and the court clerk."]
    ]
  },
  "calaw-cc-7-1-gate": {
    ruleText: "An indictable offence during a flight can count as happening in Canada if it involves a Canadian-registered plane or a qualifying leased plane. It can also count if it happens on board any plane whose flight ends in Canada.",
    heading: "When can Canada treat an incident involving a plane as happening here?",
    intro: "An incident outside Canada can count as happening here because of the plane’s registration, lease or destination. This does not decide guilt.",
    pattern: "",
    questions: [
      "Would the act, or failure to act, be an indictable offence if it happened in Canada?",
      "Was the plane in flight at the time?",
      "Did the incident happen on or involve a plane registered in Canada or covered by the lease described below?",
      "Did the incident happen on board the plane?",
      "Did the flight end in Canada?"
    ],
    hints: [
      "Indictable is a legal category of offence. If you don’t know the classification, choose Not sure.",
      "The legal definition can include time on the ground. If the timing is unclear, see section 7(8).",
      "For the lease to count, the plane must be leased without a crew and the operator must qualify to register as an aircraft owner in Canada. An incident can involve a plane even if it happened off board.",
      "This question asks where it happened, regardless of the plane’s registration.",
      "Use the flight’s actual destination."
    ],
    yes: "For this example, section 7(1) treats the incident as happening in Canada.",
    no: "These facts do not bring the incident under section 7(1). Other rules could still apply.",
    reasons: [
      ["The conduct would not be an indictable offence in Canada.", "The conduct would be an indictable offence in Canada."],
      ["The plane was outside the legally defined flight period.", "The incident happened during the flight."],
      ["The incident did not involve a plane with the required registration or lease.", "The plane’s registration or lease is enough here. The incident can be off board and the flight can end outside Canada."],
      ["The incident was off board, so the destination alone cannot bring it under this rule.", "The incident happened on board."],
      ["The flight ended outside Canada.", "The flight ended in Canada, so the plane’s registration does not matter for this on-board incident."]
    ]
  },
  "calaw-cwb-122.7-2-single-arithmetic": {
    heading: "How does income affect this part of the Canada workers benefit?",
    intro: "The formula starts with working income above a threshold. It caps the amount, then reduces it as adjusted net income rises. This check covers the calculation for a person without an eligible spouse or dependant. It does not decide eligibility."
  },
  "calaw-oas-7-3-floor": {
    heading: "Can the full monthly pension drop from one quarter to the next?",
    intro: "This rule compares the full monthly pension with the previous three months. It keeps the full monthly amount from falling below that earlier level. It does not work out your personal payment."
  },
  "calaw-cc-278.29-1-gate": {
    heading: "Can the accused use someone’s private records as evidence?",
    intro: "Imagine the accused wants to show the court a record about the person who made the complaint. This check looks at when special rules restrict its use.",
    questions: [
      "Does the case involve at least one of the sexual offences covered by this rule?",
      "Does the accused have or control a record about the person who made the complaint and want to use it as evidence?"
    ],
    hints: [
      "This includes listed offences, other federal offences of a sexual nature or committed for a sexual purpose, and equivalent offences under earlier laws. One qualifying charge is enough.",
      "The record can include therapy records. Answer yes only if all parts of the question are true."
    ],
    yes: "The restriction applies in this example. The court can only admit the record under the process in section 278.29.",
    no: "These facts don’t establish this restriction. That alone doesn’t mean the court can admit the record."
  },
  "calaw-cwb-d-ani-gate": {
    heading: "What gets left out of adjusted net income?",
    intro: "Check which amounts to leave out of adjusted net income for the Canada workers benefit. This won’t calculate your benefit.",
    questions: [
      "Are you starting with the person’s hypothetical income for the year?",
      "Does it include an amount under paragraph 56(1)(q.1) or subsection 56(6)?",
      "Does it include a gain from disposing of property covered by section 79?",
      "Does it include a gain described in subsection 40(3.21)?",
      "Is a deduction allowed under paragraph 20(1)(ww), 60(y) or 60(z)?"
    ],
    yes: "This example leaves out the amounts and deductions listed in the definition.",
    no: "This example doesn’t match the starting income and exclusions in the definition."
  },
  "calaw-cc-214-aoe-gate": {
    heading: "What can it mean to abandon or expose a child?",
    intro: "Explore two situations the Criminal Code includes in this definition. Other situations may also count.",
    questions: [
      "Did the person have a legal duty to take charge of the child?",
      "Did they deliberately fail to take charge of the child?",
      "Was the way they treated the child likely to leave the child at risk without protection?"
    ],
    yes: "These facts match at least one of the situations in the definition.",
    no: "These facts don’t match either example. The definition can also cover other situations."
  }
};

function simplify(value) {
  return value.trim().replace(/\bs\. (?=\d)/g, "section ")
    .replace(/\bprior to\b/gi, "before").replace(/\bin the event that\b/gi, "if")
    .replace(/\bfor the purpose of\b/gi, "for")
    .replace(/\bpursuant to\b/gi, "under").replace(/\badduce\b/gi, "present as evidence")
    .replace(/\bthe complainant\b/gi, "the person who made the complaint")
    .replace(/\s+/g, " ").replace(/[.;:]$/, "");
}

function question(label) {
  const text = simplify(label);
  const clause = text.replace(/^(The|An|A|This|It|They)\b/, word => word.toLowerCase());
  const verb = clause.match(/^((?:the|an|a|this|it|they)\b[^,;]{0,50}?) (is|are|was|were|has|have|can|will|must) (.+)$/i);
  if (verb && !/\b(who|that|if|and|or|which)\b/i.test(verb[1]))
    return verb[2][0].toUpperCase() + verb[2].slice(1) + " " + verb[1] + " " + verb[3] + "?";
  return "Is this true? " + text[0].toUpperCase() + text.slice(1) + ".";
}

// Describe exact truth patterns without guessing what a positive result means in law.
function pattern(row) {
  const n = row.labels.length;
  if (n < 2) return "";
  if (row.bits === "0".repeat(2 ** n - 1) + "1")
    return (n === 2 ? "Both answers" : "All " + n + " answers") + " must be yes for this part of the rule to apply.";
  if (row.bits === "0" + "1".repeat(2 ** n - 1))
    return "One yes is enough for this part of the rule.";
  if (row.bits === "1" + "0".repeat(2 ** n - 1))
    return (n === 2 ? "Both answers" : "All " + n + " answers") + " must be no for this part of the rule to apply.";
  return "";
}

export function guide(row) {
  const questions = row.labels.map(question);
  const prefix = row.scope.split(" (" + row.rule + ")")[0];
  const act = row.rule.startsWith("CC-") ? "Criminal Code" : row.rule.startsWith("CLC-") ? "Canada Labour Code" :
    row.rule.startsWith("OASP-") ? "Old Age Security Act" : row.rule.startsWith("CWB-") ? "Income Tax Act" : "";
  const citation = !row.bits && act && row.provision ? act+" · section "+row.provision : prefix.length < 65
    ? prefix.replace(/^(.+?) (?:s\. )?(?=\d)/, "$1 · section ").replace(" Sch. ", " · Schedule ")
    : row.rule;
  const ruleText = row.title.split(/ External gaps?:| French version:| Bilingual (?:note|divergence)| Prose conditions marked/)[0];
  return readerContext(row,lesson(row, {
    citation, ruleText, questions, hints: [], reasons: [], pattern: pattern(row),
  }, edits[row.id]));
}

// A partial answer is decisive only when all compatible rows agree.
export function evaluate(bits, known, mask) {
  let outcome, example = -1, distance = Infinity;
  for (let i = 0; i < bits.length; i++) {
    if (((i ^ mask) & known) !== 0) continue;
    if (outcome === undefined) outcome = bits[i];
    else if (bits[i] !== outcome) outcome = "?";
    if (bits[i] === "1" && example < 0) example = i;
  }
  if (outcome === "?") return { outcome, example };
  example = -1;
  for (let i = 0; i < bits.length; i++) {
    if (bits[i] === outcome) continue;
    let count = 0;
    for (let diff = (i ^ mask) & known; diff; diff &= diff - 1) count++;
    if (count < distance) { distance = count; example = i; }
  }
  return { outcome, example };
}

export async function fingerprint(row) {
  const { id, block, rule, title, labels, phrases, bits, scope, limits } = row;
  const payload = JSON.stringify([4,id,block,rule,title,labels,phrases,bits,scope,limits,guide(row)]);
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(payload));
  return Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, "0")).join("");
}

export async function approved(row, record) {
  return !!record && typeof record.author === "string" && !!record.author.trim() &&
    typeof record.reviewer === "string" && !!record.reviewer.trim() &&
    record.author.trim().toLowerCase() !== record.reviewer.trim().toLowerCase() &&
    typeof record.review === "string" && /^https:\/\/github\.com\/richardsondx\/lean-canadian-law-site\/pull\/\d+#pullrequestreview-\d+$/.test(record.review) &&
    record.readability === true && record.accuracy === true &&
    record.digest === await fingerprint(row);
}
