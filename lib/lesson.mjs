import {explain} from "./public-explanation.mjs";
// Presentation strategy only. The Lean table remains the sole decision function.
const kinds = {
  definition: ["Definition", "What counts under this definition?", "The example fits the definition’s checked conditions.", "The example falls outside the conditions checked here."],
  duty: ["Required step", "What has to happen?", "The facts match the trigger for this duty.", "This trigger for the duty is missing."],
  permission: ["Permission", "What is allowed?", "The facts match this permission. It is an option, not an obligation.", "This provision doesn’t establish permission on those facts."],
  power: ["Decision", "Who gets to decide?", "The decision is available under the conditions checked here. The decision maker still has a choice.", "These answers don’t establish this power."],
  prohibition: ["Restriction", "What is restricted?", "The facts match the restriction before exceptions are considered.", "This test doesn’t establish the restriction. That doesn’t prove the conduct is allowed."],
  exemption: ["Exception", "When does the usual rule change?", "The facts match this exception.", "This exception hasn’t been established. Other exceptions may exist."],
  applicationGate: ["Scope", "When does this provision matter?", "These facts fall within the scope checked here.", "These facts don’t establish that this provision applies."],
  penalty: ["Possible penalty", "What penalty is possible?", "The facts match this penalty provision. No sentence has been determined.", "The conditions for this penalty haven’t been established."],
  saving: ["Protection", "What stays in effect?", "The facts match the protection described here.", "These answers don’t establish this protection."]
};
const upper = s => s.charAt(0).toUpperCase()+s.slice(1);
function clean(text) {
  return text.split(/\s+(?:Bilingual (?:note|divergence|reservation)|External gaps?|Case-law gap|Gap:|Prose conditions|\(prose conditions|The French text|French describes|French version:|Part [IVX]+ (?:itself|comprises)|The English text excludes|Reserve cases|\(variable \w+:)/i)[0]
    .replace(/\bs\. (?=\d)/g,"section ").replace(/\bss\. (?=\d)/g,"sections ")
    .replace(/\bprior to\b/gi,"before").replace(/\bthe complainant\b/g,"the person who made the complaint")
    .replace(/\bin the event that\b/gi,"if").replace(/\bshall not\b/g,"must not")
    .replace(/\bpursuant to\b/g,"under").replace(/\bterm not exceeding\b/g,"term of up to")
    .replace(/\s+/g," ").trim();
}
const end = s => /[.!?]$/.test(s) ? s : s+".";
const glossary = [
  [/\bindictment\b.*\binformation\b/i,"Here, an information is a formal accusation. A count is one charge in a court document."],
  [/\bwaived an appeal/i,"Waiving an appeal means giving up the right to appeal."],
  [/\bnotice of appeal/i,"A notice of appeal tells the court someone wants a decision reviewed."],
  [/\bsummary conviction/i,"Summary conviction names a way of handling a criminal charge. It is not a summary of the facts."],
  [/\bpeace officer\b/i,"A police officer is one example of a peace officer."],
  [/application.{0,35}waived/i,"If the application requirement is waived, the person doesn’t need to submit an application."],
  [/\bgrants? leave\b/i,"Granting leave means giving permission to proceed."],
  [/\bsubpoena\b/i,"A subpoena is a formal order to attend as a witness."],
  [/\bcertiorari\b/i,"Certiorari is a way to ask a higher court to review a lower decision."],
  [/\baffidavit\b/i,"An affidavit is a written statement sworn or affirmed to be true."],
  [/\bindictable\b/i,"Indictable is a category of criminal offence. Check the charge rather than guessing from the incident."],

  [/\bdeemed\b/i,"“Deemed” means the law treats something as true for a particular purpose."],
  [/\b(?:Review Board|accused)\b.*\bdisposition\b/i,"Here, a disposition is the decision about what happens to the person."],
  [/\badmissib/i,"Admissibility is about whether a court may consider something as evidence."],
  [/\bcetacean\b/i,"Cetaceans include whales, dolphins and porpoises."],
  [/\bprosecutor\b/i,"The prosecutor presents the case against the accused."],
  [/\bculpable\b/i,"Culpable means legally blameworthy."],
  [/\btestamentary instrument\b/i,"A testamentary instrument is a document such as a will."]
];

// Find a one-fact contrast from the complete table, not from words such as “and”.
export function contrast(bits) {
  for (let yes=0; yes<bits.length; yes++) {
    if (bits[yes] !== "1") continue;
    for (let bit=1; bit<bits.length; bit*=2) {
      const no = yes ^ bit;
      if (bits[no] === "0") return {yes,no,index:Math.log2(bit)};
    }
  }
  return null;
}

// Replace known shorthand only in a matching context. Unfamiliar labels stay
// visible for review instead of silently assigning them a new legal meaning.
const vocabulary = [
  [/holiday/i, {"Holiday":"The date is a holiday","Code authorised":"The Criminal Code authorizes the action","Listed instrument":"The document is one of those listed above"}],
  [/restorative justice/i, {"Eligible participant":"Someone from the groups named above takes part","Direct":"People can speak directly to each other","Indirect":"People can communicate through someone else","Seeks repair":"The aim is to repair the harm"}],
  [/eligible spouse/i, {"Ineligible":"The person falls under the law’s separate definition of ineligible","Resident throughout":"The person lived in Canada throughout the tax year","Cohabiting at year end":"The person was a cohabiting spouse or common-law partner at year end"}],
  [/jointly apply/i, {"Prosecutor and accused":"The prosecutor and the accused are both involved","Complainant or witness":"The person whose record is involved joins the request","Joint application":"They apply together"}],
  [/culpable homicide|homicide is classified/i, {"Proposed culpable":"The proposed classification is culpable","Caused death":"The person caused a death","Culpability found":"The decision maker found the person legally blameworthy"}],
  [/summary conviction/i, {"Summary":"The case follows the summary conviction procedure"}],
];

export function lesson(row, base, edited) {
  const context = (row.context || []).map(item => {
    const wording = item.relation.startsWith("Wording for") ? item.text : clean(item.text) || item.text;
    const subject = wording.replace(/^(?:In|For) [^,]{1,60}, /i,"")
      .replace(/^words referring to /i,"").replace(/^an? /i,"");
    const term = subject.match(/^[“"']?([^,;]{2,74}?)[”"']? (?:means|includes?|is (?:an?|the)|refers to|has the meaning)\b/i)?.[1]
      ?.replace(/ (?:of an individual|for a taxation year|at any time|of a taxpayer)\b.*$/i,"");
    const label = item.relation==="Definition" ? (term ? upper(term) :
      subject.split(/\s+/).slice(0,6).join(" ")+(subject.split(/\s+/).length>6?"…":"")) : item.relation;
    return {...item, label, wording};
  });
  const missing = row.missing || [];
  const text = end(clean(row.title) || row.title);
  const sourceActor = (row.actor || "").split(";")[0];
  const actor = sourceActor.length < 90 && !/^the (Act|Code)$/i.test(sourceActor) ? sourceActor : "";
  const [type,heading,yes,no] = kinds[row.kind] || kinds.applicationGate;
  const term = text.match(/^(?:In [^,]+, )?[“"']([^”"']+)[”"'](?:,.*?)? (?:means|includes) /i)?.[1];
  const refs = [...new Set(text.match(/(?:section|subsection|paragraph) \d[\d.]*(?:\([\w.]+\))*/gi) || [])];
  const isLimit = /^In any other case/i.test(text) || row.labels.some(l=>/^Determine whether/i.test(l)) ||
    /unresolved in this encoding/i.test(row.title) ||
    (row.kind==="penalty" && row.labels.some(l=>/within .*years/i.test(l)));
  const facts = row.labels.map(s=>{
    const phrase = vocabulary.find(([context,words])=>context.test(row.title) && Object.hasOwn(words,s));
    return phrase ? phrase[1][s] : clean(s).replace(/[.]$/,"");
  });
  const ambiguous = row.labels.some(f=>f.split(" ").length <= 3 || f.split(" ").length > 26 || /\b(?:satisfied|applies|paragraph|subsection)\b/i.test(f));
  const steps = [];
  let mode = !row.bits ? "read" : row.bits==="01" ? "trigger" : ambiguous ? "compare" : "explore";
  const g = {...base, context, missing, type, heading, yes, no, intro:text, pattern:"", steps, options:[],
    contrast:contrast(row.bits), terms:glossary.filter(([r])=>r.test(text)).slice(0,2).map(([,t])=>t),
    facts, mode, caution:"", reveal:"", challenge:""};
  if (row.kind==="definition" && !term) {
    const subject = text.match(/^([^,;]{2,54}?) (?:is|means|includes|refers to|counts as) /i)?.[1];
    if (subject) g.heading="What does “"+subject+"” mean here?";
    else if (/is suspended until/i.test(text)) {g.type="Timing"; g.heading="When does the order take effect?";}
    else if (/^An? eligible /i.test(text)) {g.type="Eligibility";g.heading="Who qualifies under this definition?";}
    else g.heading="What does this provision explain?";
  }
  if (row.kind==="duty" || row.kind==="power" || row.kind==="permission") {
    if (actor) steps.push(["Who",upper(actor)]);
    if (row.kind==="duty" && actor && /^(Give|Notify|Send|Provide|File|Record|Deliver) /.test(text))
      g.intro = upper(actor)+" must "+text[0].toLowerCase()+text.slice(1);
    if (row.kind==="duty" && actor && /^Must /.test(text)) g.intro=upper(actor)+" must "+text.slice(5);
    if (row.kind==="duty") {
      g.heading = actor && actor.length<42 ? "What must "+actor+" do?" : "What step is required?";
      g.caution = "A duty tells us what someone must do. It doesn’t tell us whether they did it.";
    } else {
      g.caution = "Look for the choice here. Permission alone doesn’t require anyone to use it.";
    }
  }
  if (row.kind==="penalty") {
    g.caution = "A possible penalty is not a prediction of what a judge will decide.";
    const max = text.match(/(?:up to|maximum of|not more than) ([\w-]+ (?:years?|months?|days?))/i);
    if (max) steps.push(["Maximum mentioned", max[1]+" — a limit, not a deadline."]);
  }
  if (row.kind==="prohibition") g.caution="This restriction alone cannot decide guilt or establish that another action is allowed.";
  if (row.kind==="exemption") g.caution="If this exception fails, check the underlying rule before drawing a conclusion.";
  if (row.kind==="applicationGate") g.caution="Check the starting conditions before deciding what follows.";
  if (row.kind==="saving") g.caution="Identify what the provision leaves unchanged.";
  if (term) {
    g.heading="What does “"+term+"” mean here?";
    g.type="Word in context";
    g.caution="A definition explains the word in this Act. It doesn’t decide anyone’s eligibility.";
    const part=text.match(/authorized to be paid under (Part [IVX]+)/i)?.[1];
    if (part && row.bits==="0001" && /authorised under part/i.test(facts[1])) {
      g.mode="term";
      g.intro="Here, “"+term+"” names a specific payment under "+part+" of the Old Age Security Act. "+part+" is the part of the Act that sets out the rules for that payment.";
      g.challenge="How to recognize this payment";
      g.options=["A letter naming the payment under "+part+" of the Old Age Security Act","A letter about a payment from a private employer under its own plan"];
      g.reveal="The first letter identifies the legal source. The same word in the second letter doesn’t make it a payment under this Act.";
      g.yes="The payment matches this definition under "+part+".";
      g.no="A name alone doesn’t establish that this is the payment under "+part+".";
    } else if (row.bits && /^01+$/.test(row.bits) && facts.length>1) {
      g.mode="options";
      g.challenge="Which descriptions count?";
      g.options=["All of them","One is enough"];
      g.reveal="One is enough. Each of these descriptions works on its own.";
      g.yes="The example counts as “"+term+"” under this definition.";
      g.no="None of the listed ways to count as “"+term+"” is present.";
      g.facts=facts.map(f=>({Applied:"The person applied for the benefit","Deemed applied":"The law treats the person as having applied","Application waived":"The application requirement was waived"})[f] || f);
    }
  }
  if (/\d+%/.test(text) && !edited) {
    g.type="Amount"; g.heading="How is the amount described?";
    g.caution="This guide does not calculate a payment.";
    if (row.bits) g.mode="trigger";
    const percent=text.match(/(\d+(?:\.\d+)?)% of (?:that|the) fine/i);
    if (percent) {
      g.heading="How does the fine affect the surcharge?";
      steps.push(["Arithmetic example", "For a $100 fine, "+percent[1]+"% is $"+percent[1]+". This illustration only shows the arithmetic."]);
      g.caution="The verified check concerns whether a fine was imposed. It does not calculate the amount owed.";
    }
  }
  if (!context.length && !missing.length && refs.length && !term && !edited && (ambiguous || !row.bits))
    steps.push(["Check the context",refs.slice(0,3).join(", ")+" — read the referenced wording before deciding whether it covers the example."]);
  if (isLimit) {
    g.mode="limits"; g.type="Missing context"; g.heading="What do we still need to know?";
    g.caution=/^In any other case/i.test(text) ? "“Any other case” refers to a list that’s missing here. Read the earlier part of this section before applying the penalty." :
      "The current inputs cannot safely answer the full question. This guide does not decide the outcome.";
    if (/^In any other case/i.test(text) && actor) steps.unshift(["Who this concerns",upper(actor)]);
    if (/unresolved in this encoding/i.test(row.title)) g.caution="The wording leaves a boundary unresolved in this model. A yes or no would hide that uncertainty.";
  }
  if (row.kind==="permission" && actor && actor.length<45) g.heading="What may "+actor+" do?";
  if (row.kind==="definition" && /^An? eligible /i.test(text)) {
    g.type="Eligibility"; g.heading="Who qualifies under this definition?";
    g.caution="This checks the definition only. It does not decide whether someone receives a payment.";
  }
  if (row.kind==="penalty" && /^In any other case/.test(text)) g.intro="The penalty depends on an earlier part of this section. This excerpt starts in the middle of the list.";
  if (g.mode==="limits") {
    g.steps=[]; g.terms=[]; g.type="Missing context";
    if (actor) g.steps.push(["Who this concerns", upper(actor)]);
    if (/within .*years/i.test(row.labels.join(" "))) g.caution="A sentence limit and a deadline are different. The wording of the input is ambiguous, so this check is paused.";
  }
  if (g.mode==="limits" && /^In any other case/i.test(text) && context.some(c=>c.relation==="Other case in the same section") && context.some(c=>c.relation==="How this fits into the wider rule")) {
    g.intro=text;
    g.heading="Which case does this penalty cover?";
    g.type="Possible penalty";
    g.caution="This describes a possible penalty. It cannot tell you what sentence someone will receive.";
  }
  if (g.mode==="compare" && g.contrast) {
    const change=g.contrast.index;
    g.challenge="Which fact changes this result?";
    g.reveal=facts[change];
  }
  if (edited) return {...g,...edited,steps:[],terms:[],challenge:"",reveal:"",options:[],caution:"",mode:row.bits?"explore":"read",pattern:edited.pattern??base.pattern};
  if (g.mode==="compare") {
    const ones = row.bits.indexOf("1");
    if (ones === row.bits.lastIndexOf("1") && ones === row.bits.length-1) {
      g.challenge="What happens if one required fact is missing?";
      g.yes="All the listed conditions are present in this example.";
      g.no="The conditions must all hold together. Changing just this fact breaks the match.";
    }
    if (/consistency of/i.test(row.scope)) {
      g.type="Consistency check";
      g.heading="Do the proposed label and the finding agree?";
      g.caution="This compares two descriptions. It cannot decide whether someone is legally responsible.";
      g.yes="The proposed label agrees with the finding in this example.";
      g.no="The example no longer passes the consistency check.";
    }
    g.questions=facts.map(f=>"Does this describe the example? "+end(f));
    g.challenge ||= "What changes if one fact is different?";
  }
  if (g.mode==="options" || g.mode==="term") {
    g.questions=g.facts.map(f=>"Does this description match the example? "+end(f));
  }
  if (g.mode==="explore" || g.mode==="trigger") {
    g.questions=g.questions.map((q,i)=>q.startsWith("Is this true?") ? "Does this describe the situation? "+end(upper(facts[i])) : q);
  }
  if (g.mode==="trigger" && row.kind==="duty") g.yes="The starting condition is present. The duty described above is the next step, even if it has not been carried out.";
  if (g.mode==="trigger" && row.kind==="permission") g.yes="These facts match the permission described above. They do not require anyone to exercise it.";
  if (g.mode==="trigger" && row.kind==="exemption") g.yes="This is the condition for the exception. The usual restriction can change in this situation.";
  if (g.type==="Amount") {
    g.yes="The starting condition for the amount is present. This does not calculate what is owed.";
    g.no="The starting condition for this calculation is missing. Don’t assume the amount is zero.";
  }
  if (g.type==="Timing") {
    g.yes="These answers match the conditions for the delay.";
    g.no="These facts don’t establish this delay. They don’t set a new deadline.";
  }
  if (g.mode==="options" && term && !/benefit|applicant|pension/i.test(term))
    g.caution="This explains the meaning of the word in this law. Its everyday meaning can be different.";
  if (g.mode==="trigger" && row.bits==="01") {
    g.challenge="When this matters";
    g.reveal=end(g.facts[0]);
  }
  if (g.mode==="trigger" && g.facts[0]?.includes("; ") && !/; or /i.test(g.facts[0])) {
    g.reveal=g.facts[0].split("; ").map((part,i)=>(i+1)+". "+end(upper(part))).join("\n");
  }
  if (g.type==="Eligibility" && /ineligible/i.test(text))
    g.steps.push(["Before you start","You need to know whether the law already treats the person as ineligible. This check can’t decide that for you."]);
  if (g.mode==="trigger" && /for one of the three purposes/i.test(g.reveal))
    g.challenge="What do we need to know about why the information was collected?";
  for (const [match,meaning] of glossary) {
    if (context.some(c=>!c.via && match.test(c.wording)) && !g.terms.includes(meaning) && g.terms.length<2) g.terms.push(meaning);
  }
  return explain(row,g);
}
