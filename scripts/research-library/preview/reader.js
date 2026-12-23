const pretty=k=>String(k).replace(/([a-z])([A-Z])/g,'$1 $2').replace(/[_-]/g,' ').replace(/^./,s=>s.toUpperCase())
const dataset=k=>({
 'faults-internal':tr('Unresolved internal references','Renvois internes non résolus'),
 'faults-external':tr('Unresolved external references','Renvois externes non résolus'),
 'faults-defRefs':'Definition references to review','faults-defRefs-family':'Definition families to review',
 'f1-plaintext-refs':'References in plain text','f1-plaintext-faults':'Plain text flags',
 'f1-precision-sample':'Precision sample','f2-remains-sample':'Remaining cases sample',
 'f3-external-classified':'External references by category','f3-sample':'External reference sample',
 'f4-traced':'Traced references','f5-amendments':'Amendment clauses','f6-sample':'Rule sample',
 'divergences':tr('EN/FR structure to review','Structure EN/FR à vérifier'),
 'historical-differences':tr('Historical XML differences','Écarts historiques du XML'),'duplicates':'Duplicate designations',
 'block-refs':'Block references','cross-refs':'Cross-references','url-refs':'Web links',
 'quoted-refs':'Quoted references','table-refs':'Table references','tagging-gaps':'Tagging gaps'
})[k]||pretty(k)
function snippet(parent,label,text){
 const fig=el('figure','',parent),bar=el('div','',fig);bar.className='bar'
 el('span',label,bar)
 const copy=el('button',tr('Copy','Copier'),bar)
 const code=el('code','',el('pre','',fig))
 const re=/"(?:[^"\\]|\\.)*"|\b(?:def|none|some|true|false|where|null|Rule)\b|\b\d+\b/g
 let i=0
 for(const m of text.matchAll(re)){
  code.append(text.slice(i,m.index))
  i=m.index+m[0].length
  el('span',m[0],code).className=m[0][0]==='"'?(text[i]===':'?'kw':'str'):/^\d/.test(m[0])?'num':'kw'
 }
 code.append(text.slice(i))
 copy.onclick=async()=>{
  try{await navigator.clipboard.writeText(text);copy.textContent=tr('Copied','Copié')}
  catch{const sel=getSelection();sel.selectAllChildren(code);copy.textContent=tr('Selected · copy manually','Sélectionné · copiez le texte')}
 }
}
function fold(a,title,open=false){
 const d=el('details','',a);d.open=open;el('summary',title,d);return d
}
function note(a,title,text){
 const d=el('div','',a);d.className='note';el('b',title,d);d.append(text)
}
function fields(a,obj){
 const dl=el('dl','',a)
 for(const [k,v] of Object.entries(obj)){
  if(v==null||v===''||Array.isArray(v)&&!v.length)continue
  el('dt',k==='holder' ? tr('Contributor','Contributeur') : pretty(k),dl)
  const dd=el('dd','',dl)
  if(typeof v==='object')snippet(dd,'JSON',JSON.stringify(v,null,2))
  else dd.textContent=v
 }
}
function verification(a,b){
 const reviews=b.verifications||[]
 el('h3',tr('Group review history','Historique des examens')+' · '+reviews.length,a)
 el('div',tr('These entries describe the whole group. Check the scope before applying a finding to this provision.','Ces examens portent sur le groupe. Vérifiez leur portée avant de tirer une conclusion.'),a).className='hint'
 reviews.forEach(({layer,date,found,notChecked,...rest},i)=>{
  const d=fold(a,[date,pretty(layer||'Review')].filter(Boolean).join('  ·  '),i===0)
  if(found)note(d,tr('Findings','Constats'),found)
  if(notChecked)note(d,tr('Outside this review','Hors examen'),notChecked)
  fields(d,rest)
 })
 if(b.notes){
  const d=fold(a,tr('Model notes and gaps','Notes et lacunes du modèle'),true)
  const parts=b.notes.split(/ (?=Named gaps:|Linked to other blocks by name:|Design Plan |Not typed,|Out of scope:)/)
  parts.forEach((text,i)=>note(d,i?text.split(':')[0]:tr('Scope and context','Portée et contexte'),i?text.slice(text.indexOf(':')+1).trim():text))
 }
 if(reviews.length)snippet(fold(a,tr('Review data','Données des examens')),'JSON · verifications',JSON.stringify(reviews,null,2))
 link(tr('Group registry ↗','Registre ↗'),law+'docs/rules-blocks.json',a)
}
const openGroup=id=>go(1,blocks[id].act,id)
function detail(r,mode=0,selected=null){
 const a=$('article');a.replaceChildren()
 const actions=()=>{const d=el('div','',a);d.className='actions';return d}
 const btn=(p,s,fn)=>{const b=el('button',s,p);b.onclick=fn;return b}
 if(tab===5)mode=3
 if(tab===4)mode=4
 if(tab===0||tab>=4){
  const {id,act,statement,quote,block,file,lean,...rest}=r,b=blocks[block]
  const [path,line,src]=lean,end=line+src.split('\n').length-1
  const source=law+path+'#L'+line+'-L'+end
  el('small',act+'   /   '+id,a)
  el('h2','§ '+r.provision+' · '+pretty(r.kind)+(r.actor?' — '+r.actor:''),a)
  const tabs=actions()
  ;[tr('Read the rule','Lire la règle'),tr('Lean code','Code Lean'),tr('Rule data','Données'),tr('Verification','Vérification'),...(playable(r)?[tr('Test a change','Tester une modification')]:[])].forEach((name,i)=>{
   const t=btn(tabs,name,()=>{if(tab>=4&&i!==mode){openRecord(r,i);return}detail(r,i);$('article .active').focus({preventScroll:true})})
   t.className=i===mode?'active':'';t.setAttribute('aria-pressed',i===mode)
  })
  if(mode===0){
   meaning(a,r)
   for(const o of r.overrides||[]){
    note(a,o.words||pretty(o.kind),[o.note,!o.targetEncoded?tr('Target outside this encoding','Cible non encodée'):null].filter(Boolean).join('\n'))
    const targets=rules.filter(x=>x.act===act&&x.provision===o.target)
    if(targets.length)btn(a,tr('See related rules','Règles connexes')+' · § '+o.target+' →',()=>go(0,targets.some(x=>x.block===block)?block:'',o.target))
   }
   if(r.conditions.length){
    el('h3',tr('Conditions','Conditions'),a)
    const list=el('ul','',a);r.conditions.forEach(c=>el('li',c,list))
   }

   snippet(fold(a,tr('Inspect the Lean definition','Examiner la définition Lean'),true),path,src)
  }else if(mode===4){
   playground(a,r,selected)
  }else if(mode===1){
   el('div',tr('This definition records the model’s reading. A definition alone does not prove that reading is correct.','La définition consigne une interprétation sans en prouver la justesse.'),a).className='hint'
   snippet(a,'Lean 4 · '+path+' · '+line+'–'+end,src)
   link(tr('Open exact lines on GitHub ↗','Voir les lignes sur GitHub ↗'),source,a)
  }else if(mode===2){
   el('div',tr('Amounts are stored as [label, numerator, denominator]. An empty list means no entries were recorded.','Chaque quantité contient un libellé, un numérateur et un dénominateur. Une liste vide indique une absence de données.'),a).className='hint'
   const {pilot,...data}=rest
   snippet(a,'JSON · '+id,JSON.stringify({id,...data,statement,quote},null,2))
   link(file+' ↗',law+'results/'+file,a)
  }else{
   if(r.fromLean)note(a,tr('Fields supplied by Lean','Champs fournis par Lean'),tr('The source JSON omitted these fields. The reader fills them from the matching Lean definition: ','Champs absents du fichier JSON et repris de la définition Lean correspondante : ')+r.fromLean.join(', '))
   const checks=meaningChecks(r)
   if(!checks.length)note(a,tr('Meaning pending','Sens à vérifier'),tr('No verified Meaning check is recorded for this rule in this snapshot.','Cet instantané ne contient aucun contrôle du sens vérifié pour cette règle.'))
   for(const check of checks){
    note(a,tr('Meaning · verified scope','Sens · portée vérifiée'),check.scope)
    if(check.unresolved?.length)note(a,tr('Unresolved','Points en suspens'),check.unresolved.join(' · '))
   }
   link(tr('Meaning evidence ↗','Preuves du sens ↗'),law+'semantic/coverage.json',a)
   note(a,tr('11 fields matched in Lean','11 champs concordent dans Lean'),tr('Lean evaluated the extracted definition. Its ID, provision, section, kind, actor, statement, conditions, overrides, quote, amounts and definition links matched the reader data. Formulas, executable predicates and legal accuracy were outside this check.','Lean a évalué la définition extraite. Identifiant, disposition, article, type, acteur, énoncé, conditions, dérogations, citation, quantités et liens concordent. Les formules, prédicats exécutables et la justesse juridique restent hors contrôle.'))
   if(r.overrides.length||r.amounts?.length){
    const count=r.overrides.length+(r.amounts?.length||0)
    note(a,tr('Semantica · '+count+' indexed values checked','Semantica · '+count+' valeurs contrôlées'),tr('The model and the reader data agreed on the recorded override flags and exact quantities. Changing one value produced a counterexample. This test checks the data, not whether an exception applies to a case.','Le modèle et les données exportées concordent sur les indicateurs de dérogation et les quantités exactes. Une modification a produit un contre-exemple. Le test ne tranche pas de cas juridique.'))
   }
   link('Lean · '+meta.law.slice(0,8)+' ↗',source,a)
   evidence(a,r)
   verification(a,b)
  }
  const links=actions()
  btn(links,tr('Explore group','Explorer le groupe')+' → '+b.title,()=>openGroup(block))
  const chapter=act.match(/\(([^()]+)\)$/)?.[1]
  if(chapter)btn(links,tr('Find Act','Voir la loi')+' → '+chapter,()=>go(3,'Statutes',chapter))
 }else if(tab===1){
  const {title,act,id,scope,dependsOn,verifications,notes,...rest}=r
  el('small',act+' / '+id,a);el('h2',title,a);el('p',scope,a)
  const count=rules.filter(x=>x.block===id).length
  if(count)btn(actions(),fmt(count)+tr(' rules →',' règles →'),()=>go(0,id))
  else note(a,tr('Coverage','Couverture'),tr('No rules exported for this group.','Aucune règle exportée pour ce groupe.'))
  dependencyGraph(a,r)
  fields(fold(a,tr('Project status','État du projet'),true),rest);verification(a,r)
 }else if(tab===2){
  const row=Object.fromEntries(cols.map((c,i)=>[c,r[i]]))
  el('small',choice+' · '+fmt(rows.length)+' '+tr('rows','lignes'),a);el('h2',dataset(choice),a)
  if(choice==='historical-differences' && row.chapter==='H-5.8')note(a,'H-5.8',tr('Repealed on October 5, 2005. English lists individual repeal notices for sections 33.1–33.6.','Loi abrogée le 5 octobre 2005. Le texte anglais conserve les avis individuels aux articles 33.1 à 33.6.'))
  if(choice==='faults-internal')note(a,tr('What to check','À vérifier'),tr('Look for target ','Cherchez la cible ')+row.target+tr(' in ',' dans ')+row.chapter+tr(' and compare it with the citation at ',' et comparez le renvoi à ')+row.site+'.')
  else if(choice.includes('sample'))note(a,tr('Review sample','Échantillon'),tr('This row belongs to a selected sample. Open the CSV to compare the remaining cases in that sample.','Cette ligne appartient à un échantillon. Consultez le CSV pour comparer les autres cas.'))
  else if(choice.includes('faults'))note(a,tr('Review flag','À vérifier'),tr('Check the cited wording and the intended target in the source before classifying this flag as an error.','Vérifiez le texte cité et la cible dans la source avant de conclure à une erreur.'))
  else if(choice.includes('refs'))note(a,tr('Reference index','Répertoire des renvois'),tr('This row records a citation detected in the text. Inclusion alone does not indicate an error.','Cette ligne indique un renvoi détecté dans le texte. Sa présence ne signale pas nécessairement une erreur.'))
  fields(a,row)
  const chapter=row.chapter||row.source_chapter
  if(chapter)btn(actions(),tr('Look up','Rechercher')+' '+chapter+' →',()=>go(3,'',chapter))
  if(row.rule_id)btn(actions(),row.rule_id+' →',()=>go(0,'',row.rule_id))
  link('CSV ↗',law+'results/'+(choice==='historical-differences'?'divergences':choice)+'.csv',a)
 }else{
  el('small',r[1]+' / '+r[3],a);el('h2',r[fr?4:2],a);el('p',r[fr?2:4],a)
  fields(a,{[tr('Consolidation date','Date de consolidation')]:r[5],EN:r[6],FR:r[7]})
  const links=actions()
  if(r[0]==='Statutes'){
   for(const [lang,key] of [['eng/acts/',1],['fra/lois/',3]])link('Justice Canada · '+lang.slice(0,2).toUpperCase()+' ↗','https://laws-lois.justice.gc.ca/'+lang+encodeURIComponent(r[key])+'/',links)
   const act=Object.values(blocks).find(x=>x.act.endsWith('('+r[1]+')'))
   if(act)btn(links,tr('Related groups','Groupes connexes'),()=>go(1,act.act))
  }else{
   link('Justice Canada ↗',justice,links)
   link(tr('Find regulation ↗','Trouver le règlement ↗'),'https://github.com/justicecanada/laws-lois-xml/search?q='+encodeURIComponent(r[fr?4:2])+'&type=code',links)
  }
  btn(actions(),tr('Search internal flags','Rechercher les signalements internes')+' →',()=>go(2,'faults-internal',r[1]))
 }
}
