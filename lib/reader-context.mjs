// Context only. No supplement sets or replaces an answer in the verified table.
const acts="https://laws-lois.justice.gc.ca/eng/acts/";
const tax=n=>acts+"I-3.3/section-"+n+".html";
const code=n=>acts+"C-46/section-"+n+".html";
const returns=[
  ["70(2)","Rights or things","A separate return for certain amounts a person was entitled to when they died."],
  ["104(23)","Estate income","A separate return for income from a graduated rate estate after a beneficiary dies."],
  ["128(2)(e)","Bankruptcy","The specific return a bankruptcy trustee files on the person’s behalf under this paragraph."],
  ["150(4)","Business income","A separate return for certain business income of a partner or proprietor."]
];
export function readerContext(row,g) {
  const notes=[],sources=[];
  const add=(label,body)=>notes.push([label,body]);
  const source=(label,url)=>sources.push({label,url});
  const text=row.title, facts=row.labels.join(" ");
  const linked=g.context.filter(c=>!c.via);
  const criteria=linked.flatMap(c=>c.criteria||[]);
  if (row.rule.startsWith("CWB-")) {
    const exclusions=returns.filter(([ref])=>text.includes(ref));
    if (/return of income.*other than a return/i.test(text) && exclusions.length) {
      g.heading="Which tax return counts here?";
      add("Check page one","Look for the filing provision on the return or ask the person who filed it. These special returns are excluded.");
      for (const [ref,label,description] of exclusions) {
        add(label+" · "+ref,description);
        source("Income Tax Act "+ref,tax(ref.split("(")[0]));
      }
      source("CRA guide to identifying optional returns","https://www.canada.ca/en/revenue-agency/services/tax/individuals/life-events/doing-taxes-someone-died/prepare-returns/file-final-return.html");
      g.missing=g.missing.filter(x=>!exclusions.some(([ref])=>ref===x));
      g.caution="This definition is for the benefit calculation. It doesn’t tell you which returns you must file.";
    }
    const exclusion=[text,...linked.map(c=>c.text)].find(s=>/ineligible individual.*149\(1\).*full-time student.*prison/i.test(s));
    const weeks=exclusion?.match(/more than (\d+) weeks/)?.[1], days=exclusion?.match(/at least (\d+) days/)?.[1];
    if (weeks && days && /ineligible individual/i.test(text)) {
      add("Foreign government work","Check whether the tax exemptions for certain foreign government employees or household members under paragraph 149(1)(a) or (b) applied at any time that year.");
      add("School","More than "+weeks+" weeks of full-time enrolment at a designated school can exclude someone unless they had an eligible dependant. If separate periods only cross the threshold when added together, the language versions differ. Leave that case open.");
      add("Custody","A period of at least "+days+" days in prison or a similar institution during the year can also exclude someone.");
      source("Foreign government exemptions · 149(1)",tax(149));
      source("Workers benefit definitions · 122.7",tax(122.7));
    }
  }
  if (row.rule.startsWith("CLC-") && /layoff.*prescribed exception/i.test(text)) {
    g.heading="Does a layoff count as losing your job?";
    g.intro="For these federal termination rules, a layoff usually counts as termination. Check your dates, recall notice, pay records and collective agreement. Any one of these exceptions can change the result.";
    add("Duration","Three months or less qualifies for an exception. When counting layoff time, leave out periods back at work shorter than two weeks.");
    add("Labour dispute","The layoff results from a strike or lockout.");
    add("Collective agreement","A minimum work guarantee requires the layoff and it lasts at most 12 months. Another exception covers more than three and up to 12 months with recall rights throughout under a collective agreement.");
    add("Recall after three months","At or before layoff the employer gave written notice of a fixed recall date or period within six months of layoff and actually recalled the employee as promised.");
    add("Payments on layoffs over three months","Check for continued agreed pay, employer contributions to a qualifying registered pension or group or employee insurance plan, or supplementary unemployment benefits. The benefits exception can also cover someone otherwise entitled but disqualified under the Employment Insurance Act.");
    g.caution="A separate decision ending your employment can still count. This guide doesn’t calculate notice or severance.";
    g.missing=g.missing.filter(x=>x!=="the exception in the regulations");
    source("Canada Labour Standards Regulations · section 30","https://laws-lois.justice.gc.ca/eng/regulations/C.R.C.%2C_c._986/section-30.html");
  }
  if (/^Murder is first degree murder when it is planned and deliberate/i.test(text)) {
    g.heading="When does planning make murder first degree?";
    add("Planned","Was there a thought-out plan for the killing?");
    add("Deliberate","Did the person reflect on that plan and weigh the decision? Intent to kill alone doesn’t answer both questions.");
    source("Supreme Court discussion of planning and deliberation","https://decisions.scc-csc.ca/scc-csc/scc-csc/en/1017/1/document.do");
    g.caution="This assumes murder has already been established. Other provisions can also make it first degree. A court decides what the evidence shows.";
  }
  if (/certiorari/i.test(text) && /appeal/i.test(text)) {
    add("Two ways to challenge a decision","An appeal asks an appeal court to review a decision. Certiorari is a narrower review, for example to check whether a lower court acted beyond its authority.");
    source("Supreme Court · R. v. Awashish","https://decisions.scc-csc.ca/scc-csc/scc-csc/en/17326/1/document.do");
    if (/whether or not it reached a conclusion/.test(text)) {
      g.heading="Does starting an appeal matter even if it never finishes?";
      g.intro="Yes. If someone already appealed the conviction or order, this provision bars using certiorari to set it aside, even if the appeal ended without a decision.";
      g.caution="If nobody appealed, this particular barrier is absent. That alone doesn’t make review available.";
    }
  }
  if (/natural death is not reasonably foreseeable/.test(text) && /withdraw their request at any time/.test(text)) {
    g.heading="Can the person change their mind?";
    g.intro="Yes. In the situation below, before providing medical assistance in dying, the doctor or nurse practitioner must make sure the person knows they can withdraw their request at any time, in any way.";
    add("Which situation","This safeguard concerns cases where the person’s overall medical circumstances don’t make their natural death reasonably predictable. Use the clinical assessment. A date alone cannot answer this.");
    source("Criminal Code · safeguards in section 241.2",code(241.2));
    g.caution="This explains one safeguard. It doesn’t determine eligibility.";
  }
  const cases=linked.filter(c=>c.relation==="When this exception applies" && c.criteria?.length);
  if (cases.length && /any of paragraphs/i.test(text)) {
    add("Which situations count?","Only one of the following alternatives needs to fit for this exception.");
    const shared=cases[0].criteria.filter(f=>cases.every(c=>c.criteria.includes(f)));
    for(const c of cases) {
      const unique=c.criteria.filter(f=>!shared.includes(f));
      const date=c.text.match(/commencement on ([A-Z][a-z]+ \d+, \d{4})/)?.[1];
      const body=(unique.length?unique.join(" "):c.wording).replace(/^In the shared case the /,"The ");
      add(c.provision,date ? body.replace("at the section’s commencement","on "+date) : body);
    }
    if (cases.some(c=>/injury.{0,40}distress/i.test(c.text))) {
      add("Where the wording is uncertain","Care after injury or distress is the clear example. If the animal needed help for another reason, the wording leaves room for disagreement. Choose “Not sure”.");
    }
    g.caution="This covers only the exception described above. Other restrictions may still apply.";
  }
  if (/appeal.*question of law/i.test(text) && /grants leave/i.test(text)) {
    const routes=criteria.filter(c=>/court of appeal/i.test(c));
    if(routes.length) {
      g.heading="Which appeals can raise a legal question with permission?";
      routes.forEach((r,i)=>add("Appeal route "+(i+1),r));
      add("Permission","For this route, one of those situations must apply, the issue must concern the law and the Supreme Court of Canada must agree to hear it.");
      g.yes="The appeal can raise this legal question by permission. Winning the appeal is a separate matter.";
      g.no="This permission route hasn’t been established. Other grounds of appeal may be available.";
    }
  }
  if (/subpoena.*served personally/i.test(text) && linked.some(c=>/person whose attendance is required is not within the province/i.test(c.text))) {
    g.heading="When must the witness receive the order in person?";
    add("Where is the witness?","Look at where the case started. This paragraph concerns a witness outside that province in proceedings before a provincial court judge under Part XIX, a summary conviction court under Part XXVII or a justice with jurisdiction.");
    add("Who issued it?","Check the issuing court on the subpoena. The paragraph covers a provincial court judge or a superior court of criminal jurisdiction in the province where the proceedings began.");
    g.caution="If you can’t identify the proceeding or issuing court, leave the answer open. This provision doesn’t settle the other delivery rules.";
  }
  if (/appeal period.*expired/i.test(criteria.join(" ")) && /appeal was dismissed/i.test(criteria.join(" ")) && /probation order/i.test(facts)) {
    add("What happened to the new conviction?","Clear examples include a missed appeal deadline with no appeal, a dismissed appeal, or written notice to the convicting court that the person won’t appeal or has abandoned the appeal.");
    add("When to leave it open","The language versions differ if only one of expiry and no appeal is true, or if the person announced an intention to abandon an appeal without yet doing so.");
    if (/revoke the probation order/.test(text)) {
      g.heading="Can the court cancel probation and impose a sentence?";
      g.intro="If sentencing was originally put on hold and the person was released on probation, a new conviction can lead the original court to cancel probation and impose a sentence available at the time. That can be in addition to punishment for the new offence.";
      add("Who decides","The prosecutor must apply to the original court. The court must hear both sides and still has a choice.");
    }
  }
  if (/attendance branch/i.test(text)) {
    const transfer=linked.find(c=>c.criteria?.some(f=>/recommends transfer/i.test(f)));
    if(transfer) {
      g.heading="Where must the person go after a transfer?";
      g.intro="If the Review Board chooses attendance, it must order the person to go to a specified place in Canada. Either province’s Board can set conditions.";
      for(const fact of transfer.criteria) add("Transfer requirement",fact);
      add("Check the order","Look for a direction to attend a place rather than a warrant for a transfer in custody. If custody alone is the reason for the move, the language versions differ.");
    }
  }
  if (/disposition-purpose Board assessment/i.test(text) && /No assessment report/i.test(facts)) {
    g.heading="What if there’s no mental health assessment report?";
    g.intro="The Review Board may need a mental health assessment to decide what should happen to the person. Having no report available is one reason the Board can consider ordering an assessment.";
    add("Why it matters","The Board also needs reasonable grounds to believe the evidence is necessary to make that decision. A missing report alone doesn’t require a new assessment.");
  }
  if (/public interest.*fair, reasonable and proportionate/i.test(text) && /approve the agreement/i.test(text)) {
    g.heading="When must the court approve the agreement?";
    add("Whose judgment matters?","Look at the court’s reasons. The court must be satisfied that the offence is covered, the agreement serves the public and the terms are fair and fit the seriousness of the offence.");
    add("Example","Even if both sides agree, the judge might find the terms too lenient for the harm involved. In that case this duty to approve hasn’t been established.");
    g.caution="If the court has yet to decide, leave its findings open. Your personal view of fairness cannot replace them.";
  }
  if (/suspended until/i.test(text) && /waives an appeal/i.test(text)) {
    g.heading="Does the order take effect right away?";
    add("Check the order","Look for compensation, return of property or loss of property under one of the sections listed above. The section number on the order matters.");
    add("Find the deadline","Unless the accused gives up the appeal, the order is put on hold until the court’s deadline to give notice of appeal or ask for permission to appeal. The court rules supply the actual date.");
    g.caution="If an appeal or request for permission has already been made, the timing can change. This example only covers the initial waiting period.";
  }
  const effective=facts.match(/(?:section|s\.) ([\d.]+) is in force from ([A-Z][a-z]+ \d+, \d{4})/);
  if(effective && row.rule.startsWith("CC-")) {
    add("Date to check","The source gives "+effective[2]+" as the start date for section "+effective[1]+". Check the version that applies to the case. A date alone may not resolve a transition between versions.");
    source("Criminal Code · section "+effective[1],code(effective[1]));
    if(/must endorse the included offence/i.test(text)) {
      g.heading="What must the court write on the charge document?";
      g.intro="After the guilty finding described below, the court must write down the underlying offence proved by the evidence on the formal charge document, called the information or indictment.";
      add("Example","If the underlying offence proved was mischief, that is the offence the court records. The court is recording a finding already made.");
    }
  }
  if (g.mode==="limits") {
    const limit=text.match(/imprisonment for a term not exceeding (\w+ years?).*summary conviction/i);
    if (limit && /within .*years/i.test(facts)) {
      g.heading="Is "+limit[1]+" a deadline?";
      g.intro="No. For the offence described below, "+limit[1]+" is the maximum prison term on the indictment route. It is neither a filing deadline nor an automatic sentence.";
      add("Other route","The charge can also proceed by summary conviction. This passage doesn’t set out that route’s penalty.");
      g.caution="The interactive question confuses a sentence with a time limit, so it is paused.";
    }
    if (/exclude time in custody.*exact ten-year boundary/i.test(text)) {
      g.heading="How far back does an earlier conviction count?";
      add("Count the time","Compare the conviction dates and subtract time in custody. For example, eleven years apart with two years in custody leaves nine years. The earlier offence must also fit the list above.");
      add("At exactly ten years","The English wording excludes the earlier offence at ten years. The French wording excludes it only after ten years. This guide leaves exactly ten years undecided.");
      g.caution="The time check alone cannot decide whether the earlier conviction counts.";
    }
  }
  if (/“indictment” includes/i.test(text)) {
    add("Example","A document headed “Information” can count here even though its title does not say “Indictment”. A single charge in that document can count too.");
    add("Other terms","A plea gives the accused’s answer to a charge. A replication is a formal reply. Both are included here.");
  }
  if (/indictable act or omission/i.test(text) && /aircraft/i.test(text)) {
    add("Start with the charge","Check the Canadian offence provision for the word “indictable”. If the offence or the procedure is unclear, leave that answer open.");
    add("Example","Assume the conduct is indictable in Canada and happened on board during flight. If the flight ended in Canada, the destination can be enough even on a foreign plane.");
  }
  if (notes.length) g.steps=g.steps.filter(([name])=>name!=="Check the context" && name!=="Before you start");
  return {...g,notes,sources,hints:evidenceHints(row,g)};
}

// A concrete way to read an input, without treating a document as conclusive.
const cues=[
  [/\b(?:court|judge|justice|board) (?:is |was )?(?:satisfied|finds|considers|believes|determines|decides|concludes)\b/i,"Look for this finding in the decision or reasons. Leave it open if the decision maker hasn’t made the finding."],
  [/\b(?:served|service of|delivered|given notice)\b/i,"Check who received the document, how it reached them and when. A date printed on it alone may not tell you that."],
  [/\b(?:written notice|notice in writing|in writing)\b/i,"Check the actual written notice or document. A conversation alone doesn’t establish what was put in writing."],
  [/\b(?:convicted|found guilty|conviction for)\b/i,"Look for the finding in the court record. A charge alone doesn’t show that there was a conviction."],
  [/\b(?:court order|order (?:is |was )?(?:made|issued)|under (?:an|the) order)\b/i,"Read the order itself. Check its date, who it names and the exact directions."],
  [/\b(?:applied for|application (?:is |was )?(?:made|filed)|filed with)\b/i,"Look for a copy of the application and a filing receipt. Applying and receiving approval are separate steps."],
  [/\b(?:appeal|appealed)\b/i,"Check whether an appeal was filed and what happened to it. An intention to appeal doesn’t show it was filed."],
  [/\b(?:charged with|indictable offence|indictment|summary conviction)\b/i,"Check the charge document and court record for the offence and procedure. Avoid guessing from how serious the incident sounds."],
  [/\b(?:in force|commencement)\b/i,"Compare the relevant date with the date this provision took effect. Check the version of the law for that time."],
  [/\b(?:licence|permit|authorization)\b/i,"Check the document for the issuing authority, dates and exactly what it allows."],
];
function evidenceHints(row,g) {
  if (!row.bits || g.mode==="limits") return g.hints;
  return g.facts.map((fact,i)=>{
    if (g.hints[i]) return g.hints[i];
    const threshold=fact.match(/\b(at least|more than|less than|no more than|not more than|not exceeding) (\$?[\d,]+(?:\.\d+)?)( days?| weeks?| years?| months?| hours?|%)?\b/i);
    if(threshold && !/[.,]\d/.test(fact.slice(threshold.index+threshold[0].length,threshold.index+threshold[0].length+2)) && !/\b(?:not less|no less|not at least|not (?:more|less) than .+ (?:or|and))\b/i.test(fact)) {
      const inclusive=/^(at least|no more than|not more than|not exceeding)$/i.test(threshold[1]);
      return "For “"+threshold[0]+"”, exactly "+threshold[2]+(threshold[3]||"")+(inclusive?" is included.":" is outside that range.");
    }
    return cues.find(([pattern])=>pattern.test(fact.replace(/court of appeal/gi,"court")))?.[1] || "";
  });
}
