// Presentation only. Keep every original input and use the supplied table for decisions.
const capitalize = value => value.charAt(0).toUpperCase()+value.slice(1);
const stop = value => /[.?!]$/.test(value) ? value : value+".";
const glossary = [
  [/\bquestion of law\b/i, "A question of law asks, for example, whether the court used the right legal test. A disagreement about what a witness saw is a different kind of question."],
  [/\bserved personally\b/i, "Personal service means delivering the document directly to the person it names."],
  [/\bjointly apply\b/i, "Applying jointly means making one request together. The judge still decides whether to grant it."],
  [/\badmissibility\b/i, "The judge decides whether the information can be used as evidence."],
  [/\bpleading\b/i, "A pleading is a formal statement of a party’s position in a court case."],
  [/\bcommencement\b/i, "Commencement is the date a provision takes legal effect."],
  [/\bforfeiture\b/i, "Forfeiture means losing property under a legal order."],
  [/\bin force\b/i, "A law can be passed before it takes effect. The date it takes effect matters here."],
];

export function explain(row,g) {
  if (g.mode==="limits") return g;
  const text=g.intro;
  const terms=glossary.filter(([pattern])=>pattern.test(text)).map(([,meaning])=>meaning);
  if (terms.length) g.terms=[...new Set([...terms,...g.terms])].slice(0,3);

  // Only split simple conditionals. Preserve negations, exceptions and alternatives.
  const condition=text.match(/^If ([^,.;]{10,145}), ((?:the |a |an |it |they |no )[^.;]+\.)$/i);
  if (condition && !/\b(?:unless|except|otherwise|subject to)\b/i.test(text)) {
    g.intro="If "+condition[1]+", the following rule applies.";
    g.steps.unshift(["What follows",capitalize(condition[2])]);
  }
  const procedure=text.match(/^(.+?) may be prosecuted as a summary conviction offence\.$/i);
  if (procedure && g.facts.some(f=>/prosecuted by summary conviction/i.test(f))) {
    const scope=/outside subsection/i.test(procedure[1]) &&
      g.facts.find(f=>/^The mischief concerns property that is /i.test(f));
    g.type="Court procedure";
    g.terms=["Summary conviction is one way a criminal charge can go through court.",...g.terms.filter(t=>!t.startsWith("Summary conviction"))];
    g.heading="Can this case use the summary conviction procedure?";
    g.intro=scope ? stop(scope)+" A prosecutor may use this procedure in that situation." :
      "A prosecutor may use this procedure for the following case.";
    if (!scope) g.steps.unshift(["Case covered",stop(procedure[1])]);
    g.caution="This describes one way a charge can proceed. It doesn’t set a sentence or decide guilt.";
    g.yes="The example matches the case described here and uses the summary conviction procedure.";
    g.no="The answers don’t show both the type of case described here and the use of this procedure.";
  }

  if (/certificate/i.test(text) && /without proof of (?:the )?signature/i.test(text)) {
    g.heading="What does the certificate show?";
    if (/official character/i.test(text)) {
      g.steps.unshift(["What you can skip","You don’t need separate proof of the signature or the signer’s official role for this purpose."]);
      g.intro=text.replace(/,? without proof of the signature or (?:official character of the person who purports to sign it|the apparent signer's official character)\.$/,".");
    }
    g.caution="The certificate concerns one piece of evidence. It doesn’t decide the entire case.";
  }

  const records=text.match(/^(.+?) may keep records containing information (.+)\.$/);
  if (records) {
    g.heading="When can these records be kept?";
    g.intro=records[1]+" may keep records containing information "+records[2]+".";
    const paths=records[2].match(/^it obtained for (.+?), for (.+?), or as a result of (.+)$/);
    if (paths) {
      g.intro=records[1]+" may keep records if it got the information in any of these ways.";
      g.steps=[["For",stop(capitalize(paths[1]))],["For",stop(capitalize(paths[2]))],["As a result of",stop(capitalize(paths[3]))]];
      g.reveal="For example, information gathered for the investigation qualifies even if no court case follows.";
      if (g.mode==="trigger") g.questions=["Did the agency get the information in at least one of the three ways above?"];
    }
    g.yes="The source of the information fits this permission to keep records.";
    g.no="This provision doesn’t give permission on the facts supplied. Other rules may apply.";
    g.caution="Permission to keep a record doesn’t decide who can see it.";
  }

  if (/may jointly apply/i.test(text) && /admissib/i.test(text)) {
    g.heading="Can the people involved ask for a decision together?";
    g.terms=g.terms.filter(t=>!t.startsWith("Applying jointly") && !t.startsWith("Admissibility"));
    if (/without holding/i.test(text)) g.steps.unshift(["What they want","They want the judge to decide whether evidence can be used and to skip the separate hearing mentioned in the rule."]);
    g.yes="The people listed here can make the request together. The judge still decides whether the evidence can be used.";
    g.no="These answers don’t establish a joint request by everyone listed here.";
    g.caution="Making the request doesn’t make the evidence admissible.";
  }

  if (/^A restorative justice process provides an opportunity/i.test(text) && /directly or indirectly/i.test(text) && /repairing the harm/i.test(text)) {
    g.heading="Do people have to meet face to face?";
    g.intro="No. In restorative justice, people can talk directly or through someone else about what happened, why it happened and who was affected. The aim is to find a way to repair the harm.";
    g.steps=[["Who can take part","Depending on the situation, this can include the person accused, an offender, a victim or community members."],
      ["Example","A victim asks a facilitator to tell the person responsible how the incident affected them and discuss how to repair the harm."]];
    g.yes="The example includes a participant, a way to communicate and a goal of repairing harm.";
    g.no="At least one part is missing. Look at who takes part, how they communicate and what they want to achieve.";
  }

  if (g.type==="Consistency check" && /homicide is classified/i.test(text)) {
    g.heading="Does the label match what was decided?";
    g.intro="Homicide means one person caused another’s death. The law then distinguishes whether they were legally blameworthy, called “culpable”.";
    g.steps.unshift(["Example","Suppose the decision maker found the person was not legally blameworthy. Calling the death a culpable homicide would contradict that finding."]);
  }
  if (/on a holiday\.$/.test(text) && /warrant, summons/i.test(text)) {
    g.heading="Does a holiday prevent this paperwork from going ahead?";
    g.steps.unshift(["Example","Suppose the Criminal Code authorizes a warrant and today is a legal holiday. The holiday alone doesn’t stop the warrant from being issued."]);
    g.caution="You still need to check that the document is authorized and the date counts as a legal holiday.";
  }
  const groups=factGroups(row.bits,g.facts.length);
  if (groups && ["compare","explore"].includes(g.mode)) {
    const group=(bits,title)=>bits ? [{title,items:g.facts.filter((_,i)=>bits&(1<<i))}] : [];
    g.conditions=[
      ...group(groups.required, (groups.required & (groups.required-1)) ? "All of these must be true" : "This must be true"),
      ...group(groups.excluded, (groups.excluded & (groups.excluded-1)) ? "None of these can be true" : "This must be false"),
      ...group(groups.any,"At least one of these must be true")
    ];
    g.pattern="";
  }
  return g;
}

// Look for one exact combination of required, excluded and alternative facts.
// Reject broader approximations, including correlated inputs and parity checks.
export function factGroups(bits,count) {
  if (count<2 || bits.length!==2**count || !bits.includes("1") || !bits.includes("0")) return null;
  const all=bits.length-1;
  let required=all, excluded=all;
  for (let i=0;i<bits.length;i++) if (bits[i]==="1") {
    required &= i;
    excluded &= ~i;
  }
  const any=all & ~(required|excluded);
  for (let i=0;i<bits.length;i++) {
    const match=(i&required)===required && !(i&excluded) && (!any || !!(i&any));
    if (match!==(bits[i]==="1")) return null;
  }
  return {required,excluded,any};
}
