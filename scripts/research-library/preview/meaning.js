// Compact Lean records can put several assignments on the same line.
function fieldLine(line,key){
 const code=line.replace(/"(?:[^"\\]|\\.)*"/g,'""')
 return new RegExp('(?:^|[,\\{])\\s*'+key+'\\s*:=').test(code)
}
const testable=r=>!!(r.amounts?.length||r.overrides.length)
const playable=r=>testable(r)||!!r.conditions.length
const meaningChecks=r=>semantic[r.block]?.[r.id]??[]
const evidenceFilter=(r,k)=>k==='verified'?meaningChecks(r).length>0:k==='pending'?!meaningChecks(r).length:k==='tested'?testable(r):k==='projection'?!testable(r):k==='gap'?r.overrides.some(o=>!o.targetEncoded):!!r[k]?.length
function action(parent,label,fn,cls=''){
 const b=el('button',label,parent);b.className=cls;b.onclick=fn;return b
}
function box(parent,cls,text=''){const d=el('div',text,parent);d.className=cls;return d}
const fraction=(n,d)=>d===1?String(n):n+' / '+d
const notice=r=>r.id==='BIA-102-1'&&r.block==='bia-claims-priorities'
async function openRecord(r,mode=0){
 await go(0,r.block,r.id)
 if(tab!==0||choice!==r.block)return
 const i=view.indexOf(r)
 if(i<0)return
 page=Math.floor(i/size);render()
 $('#list').children[i%size].click();detail(r,mode)
}
function dimensions(r){
 const items=[]
 function field(key,color,label,value,terms,index=-1){
  if(value!==undefined&&value!=='')items.push({key,color,label,value,terms,index})
 }
 field('actor','actor',tr('Actor','Acteur'),r.actor,[r.actor])
 const verbs={duty:['must','shall','it is the duty of','is required to'],permission:['may'],power:['may'],definition:['means','includes','is defined as','is deemed to be'],prohibition:['must not','shall not','no person shall','no one may','may not','is prohibited'],applicationGate:['applies to','applies','does not apply'],exemption:['is exempt','are exempt','does not apply'],penalty:['is liable','is guilty of']}
 field('kind','kind',tr('Rule type','Type de règle'),r.kind,verbs[r.kind]||[])
 ;(r.amounts||[]).forEach(([label,n,d],i)=>field('amounts','amount',fraction(n,d)+' · '+label,[label,n,d],notice(r)?[i?'within 21 days':'within five days']:[],i))
 r.overrides.forEach((o,i)=>field('overrides','override',tr('Override','Dérogation')+' · '+o.target,o,[o.words,notice(r)?'Subject to 102(1.1)':null],i))
 r.conditions.forEach((c,i)=>field('conditions','condition',tr('Condition ','Condition ')+(i+1),c,[c],i))
 return items
}
function meaning(a,r){
 const items=dimensions(r),primary=items.find(x=>x.key==='amounts')||items[0]
 const legend=box(a,'legend'),p=el('p','',a),info=box(a,'inspect')
 const statement={key:'statement',color:'condition',label:tr('Model reading','Lecture du modèle'),value:r.statement,index:-1}
 const source={key:'quote',color:'condition',label:tr('Source excerpt','Extrait de la source'),value:r.quote,index:-1}
 const excerpt=r.quote?fold(a,tr('Source excerpt','Extrait de la source')):null
 const quote=excerpt?el('blockquote','',excerpt):null
 const buttons=[]
 function mark(parent,text){
  const spans=[]
  for(const item of items)for(const term of item.terms){
   if(!term||term.length<3)continue
   const escaped=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')
   const re=new RegExp('(?<![\\p{L}\\d])'+escaped+'(?![\\p{L}\\d])','giu')
   for(const m of text.matchAll(re))spans.push({item,pos:m.index,end:m.index+m[0].length})
  }
  let start=0
  for(const {item,pos,end} of spans.sort((x,y)=>x.pos-y.pos||y.end-x.end)){
   if(pos<start)continue
   parent.append(text.slice(start,pos))
   const b=action(parent,text.slice(pos,end),()=>select(item),'phrase '+item.color)
   b.title=item.label;buttons.push([item,b]);start=end
  }
  parent.append(text.slice(start))
 }
 function select(item){
  for(const [x,b] of buttons)b.setAttribute('aria-pressed',x===item)
  info.replaceChildren()
  p.classList.toggle('readingSelected',item===statement)
  if(excerpt)excerpt.open=item===source||excerpt.open
  const row=box(info,'inspectHead')
  el('b',item.label,row).className=item.color
  const pos=item.index<0?'':'['+item.index+']'
  el('small','Lean · '+item.key+pos,row)
  const lines=r.lean[2].split('\n'),from=lines.findIndex(l=>fieldLine(l,item.key))
  if(from>=0){
   let end=from+1
   while(end<lines.length&&!/^    \w+ :=/.test(lines[end]))end++
   const code=el('pre','',info)
   const part=lines.slice(from,end).join('\n').trim()
   const needle=item.key==='amounts'?'("'+item.value[0]+'", ⟨'+item.value[1]+', '+item.value[2]+'⟩)':item.key==='overrides'?'target := "'+item.value.target+'"':item.key==='conditions'?JSON.stringify(item.value):null
   const i=needle?part.indexOf(needle):-1
   if(i<0)code.textContent=part
   else {code.append(part.slice(0,i));el('mark',needle,code);code.append(part.slice(i+needle.length))}
   link(tr('Source line ','Ligne source ')+(r.lean[1]+from)+' ↗',law+r.lean[0]+'#L'+(r.lean[1]+from),row)
  }else el('pre',JSON.stringify(item.value,null,2),info)
  const foot=box(info,'inspectFoot')
  el('span',tr('Field matched the Lean export','Champ conforme à l’export Lean'),foot)
  action(foot,tr('See evidence','Voir les contrôles'),()=>detail(r,3),'quiet')
  if(playable(r))action(foot,notice(r)&&item===primary?tr('Try 5 → 7 days','Tester 5 → 7 jours'):tr('Test a change →','Simuler →'),()=>detail(r,4,item),'primary')
 }
 const bar=box(legend,'keys')
 for(const item of items){
  const title=item.key==='amounts'?fraction(item.value[1],item.value[2])+' '+item.value[0]:item.key==='kind'?pretty(item.value):item.label
  const b=action(bar,title,()=>select(item),'key '+item.color)
  buttons.push([item,b])
 }
 if(items.length>8){
  const more=fold(legend,tr('More fields','Autres champs')+' · '+(items.length-8))
  const extra=box(more,'keys')
  for(const b of Array.from(bar.children).slice(8))extra.append(b)
 }
 const trace=box(legend,'trace')
 for(const item of r.quote?[statement,source]:[statement]){
  const b=action(trace,item.label+' ↔ Lean',()=>select(item),'quiet')
  buttons.push([item,b])
 }
 mark(p,r.statement)
 if(quote)mark(quote,r.quote)
 select(p.querySelector('.phrase')||primary.key==='amounts'?primary:statement)
 el('small',tr('Highlights link wording to recorded fields. They do not establish legal meaning.','Le surlignage relie le texte aux champs sans établir le sens juridique.'),a)
}
function evidence(a,r){
 const d=fold(a,tr('Scope of the comparison','Portée du contrôle'),true)
 const row=box(d,'keys')
 for(const k of ['id','provision','section','kind','actor','statement','conditions','overrides','quote','amounts','defLinks']){
  el('span','✓ '+pretty(k),row).className='matched'
 }
 if(!testable(r))el('small',tr('No quantities or override flags to test in this record.','Aucune quantité ni dérogation à tester.'),d)
 if(r.overrides.some(o=>!o.targetEncoded))note(d,tr('Unencoded targets','Cibles non encodées'),r.overrides.filter(o=>!o.targetEncoded).map(o=>o.target).join(' · '))
 if(testable(r))action(d,tr('Try a counterexample →','Tester un contre-exemple →'),()=>tab===5?openRecord(r,4):detail(r,4),'primary')
}
function dependencyGraph(a,r){
 const before=r.dependsOn,after=Object.values(blocks).filter(x=>x.dependsOn.includes(r.id)).map(x=>x.id)
 el('h3',tr('Group dependencies','Dépendances des groupes'),a)
 const graph=box(a,'graph');graph.classList.toggle('left',!!before.length);graph.classList.toggle('right',!!after.length)
 function column(title,ids){
  const col=box(graph,'nodes')
  el('small',title+' · '+ids.length,col)
  if(!ids.length)el('span',tr('None recorded','Aucun lien déclaré'),col)
  for(const id of ids)if(blocks[id])action(col,blocks[id].title,()=>openGroup(id));else el('span',id,col)
 }
 column(tr('Depends on','Dépend de'),before)
 box(graph,'node',r.title)
 column(tr('Used by','Utilisé par'),after)
 const links=rules.filter(x=>x.block===r.id&&x.overrides.length)
 if(links.length){
  const d=fold(a,tr('Rule overrides','Dérogations')+' · '+links.length)
  for(const x of links){
   const line=box(d,'edge')
   action(line,x.id,()=>openRecord(x))
   for(const o of x.overrides)el('span',' → § '+o.target+(o.targetEncoded?'':' · '+tr('unencoded','non encodée')),line)
  }
 }
}
function playground(a,r,selected){
 const items=dimensions(r).filter(x=>['amounts','overrides','conditions'].includes(x.key))
 const lab=box(a,'lab'),head=box(lab,'labhead')
 el('b',tr('Semantica · Hypothetical edit','Semantica · Modification hypothétique'),head)
 const field=el('select','',head);field.ariaLabel=tr('Field to change','Champ à modifier')
 items.forEach((x,i)=>el('option',x.label,field).value=i)
 const picked=selected?items.findIndex(x=>x.key===selected.key&&x.index===selected.index):-1
 field.selectedIndex=picked>=0?picked:Math.max(0,items.findIndex(x=>x.key===choice))
 const panel=box(lab,'panel')
 function setup(){
  panel.replaceChildren()
  const item=items[field.selectedIndex],flag=item.key==='overrides'
  if(item.key==='conditions')return logicLab(panel,r,item)
  const [label,n,d]=flag?[item.value.words,Number(item.value.targetEncoded),1]:item.value
  const lo=flag?0:Math.max(0,n-10),hi=flag?1:n+10
  const days=notice(r)&&!flag
  const show=x=>flag?String(!!x):fraction(x,d)+(days?tr(' days',' jours'):'')
  const xname=days?tr('Day ','Jour '):'x = '
  const context=days?tr('Assume whole days after appointment and an inclusive deadline. This example leaves out extensions and other legal conditions.','Jours entiers après la nomination, échéance incluse. Les prolongations et autres conditions sont exclues.'):flag?tr('This tests whether the model records the target as encoded. It cannot decide whether the exception applies.','Ce contrôle porte sur l’encodage de la cible, sans trancher l’application de la dérogation.'):tr('Use the recorded quantity as a hypothetical cutoff. Choose the direction yourself. The model does not infer a legal threshold from the number.','Utilisez la quantité comme seuil hypothétique et choisissez le sens. Le nombre seul ne détermine aucun seuil juridique.')
  el('div',context,panel).className='hint'
  const controls=box(panel,'controls')
  function options(title,values){
   const l=el('label',title,controls),s=el('select','',l)
   for(const [v,t] of values)el('option',t,s).value=v
   return s
  }
  const base=flag?null:options(tr('Reference','Référence'),[['<=','≤ '+show(n)],['>=','≥ '+show(n)]])
  const bound=flag?null:options(tr('Proposed boundary','Limite proposée'),[['inclusive',tr('Inclusive','Incluse')],['strict',tr('Strict','Exclue')]])
  const candidate=options(tr('Proposed value','Valeur proposée'),Array.from({length:hi-lo+1},(_,j)=>[lo+j,show(lo+j)]))
  candidate.value=flag?1-n:n+2
  const result=box(panel,'outcome');result.setAttribute('aria-live','polite')
  function run(){
   const m=Number(candidate.value),op=flag?'flag':base.value,edit=flag?'flag':bound.value==='strict'?op[0]:op
   const key=flag?[n,'flag',m].join(':'):[n,op,edit,m].join(':')
   const record=scenarios.results[key]
   const test=(x,o,k)=>flag?!!k:o==='<'?x<k:o==='>'?x>k:o==='<='?x<=k:x>=k
   const cases=Array.from({length:flag?1:hi-lo+1},(_,i)=>{
    const x=lo+i;return {x,left:test(x,op,n),right:test(x,edit,m)}
   })
   const diff=cases.filter(z=>z.left!==z.right)
   result.replaceChildren()
   const expected=diff.length?'REFUTED':'VERIFIED'
   const witness=record?.[1]?.[flag?'index':'x']
   if(!record||record[0]!==expected||record[2]!==cases.length||(diff.length?!diff.some(z=>z.x===witness):record[1]!==null)){
    note(result,tr('Result withheld','Résultat suspendu'),tr('The saved and local checks could not be reconciled.','Les contrôles ne concordent pas.'));return
   }
   const symbol=o=>o==='<='?'≤':o==='>='?'≥':o
   const value=(o,k)=>flag?'targetEncoded = '+show(k):'x '+symbol(o)+' '+show(k)
   const compare=box(result,'comparison')
   for(const [title,v] of [[tr('Original','Original'),value(op,n)],[tr('Proposed','Proposition'),value(edit,m)]]){
    const col=box(compare,'cell');el('small',title,col);el('strong',v,col)
   }
   const verdict=box(result,'verdict '+(diff.length?'changed':'same'))
   el('b',expected,verdict)
   el('span',diff.length?tr('Different outcomes','Résultats différents'):tr('Equivalent in this range','Équivalence dans cet intervalle'),verdict)
   const describe=z=>flag?'targetEncoded':xname+fraction(z.x,d)
   const answer=v=>flag?String(v):v?tr('meets cutoff','seuil respecté'):tr('outside cutoff','hors limite')
   if(diff.length){
    const first=diff[0]
    el('h3',describe(first)+'  ·  '+answer(first.left)+' → '+answer(first.right),result)
   }
   el('div',tr('Cases with different results','Cas différents')+' · '+diff.length+' / '+cases.length,result)
   if(!flag){
    const strip=box(result,'strip'),detail=box(result,'case')
    function inspect(z,b){
     strip.querySelectorAll('button').forEach(t=>t.setAttribute('aria-pressed',t===b))
     detail.textContent=describe(z)+'  ·  '+tr('Original','Original')+' — '+answer(z.left)+'   /   '+tr('Proposed','Proposition')+' — '+answer(z.right)
    }
    for(const z of cases){
     const b=action(strip,fraction(z.x,d),()=>inspect(z,b),z.left!==z.right?'different':'')
     b.ariaLabel=describe(z)+' · '+answer(z.left)+' → '+answer(z.right)
     if(z===(diff[0]||cases.find(z=>z.x===n)))inspect(z,b)
    }
    strip.after(detail)
   }
   el('small',tr('Live browser calculation agrees with the saved Semantica result.','Le calcul local concorde avec le résultat Semantica enregistré.'),result)
   liveCheck(result,key,record)
   const evidence=fold(result,tr('Inspect Semantica evidence','Voir les données Semantica'))
   if(!flag)el('div',tr('Each integer x represents units of 1/','Unité de chaque entier x : 1/')+d+'.',evidence)
   snippet(evidence,'SemanticProject.verify_expressions',JSON.stringify({reference:flag?!!n:['x',op,n],candidate:flag?!!m:['x',edit,m],integerDomain:flag?{index:[0,0]}:{x:[lo,hi]},state:record[0],counterexample:record[1],worldsChecked:record[2]},null,2))
  }
  controls.onchange=run
  action(controls,tr('Restore original','Rétablir'),()=>{candidate.value=n;if(bound)bound.value='inclusive';run()},'quiet')
  run()
 }
 field.onchange=setup;setup()
 el('h3',tr('Original reading','Lecture originale'),a);el('p',r.statement,a)
}
async function liveCheck(parent,key,expected){
 const endpoint=location.origin==='https://law.nshipyard.com'
  ? 'https://lean-law-semantica.vercel.app/api/compare'
  : location.protocol==='http:'&&location.hostname==='127.0.0.1'?'/compare':null
 if(!endpoint)return
 const status=el('small',tr('Running Semantica…','Calcul Semantica…'),parent)
 status.className='live'
 try{
  const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(key),signal:AbortSignal.timeout(5000)})
  if(!response.ok)throw Error()
  const actual=await response.json()
  if(JSON.stringify(actual)!==JSON.stringify(expected)){
   if(status.isConnected){parent.replaceChildren();note(parent,tr('Verdict withheld','Résultat suspendu'),tr('Live Semantica differs from the saved result.','Le résultat direct diffère du résultat enregistré.'))}
   return
  }
  status.textContent=tr('✓ Fresh Semantica verification','✓ Nouvelle vérification Semantica')
 }catch{status.textContent=tr('Live engine unavailable · showing saved results','Moteur indisponible · résultats enregistrés')}
}
function logicLab(panel,r,item){
 const i=item.index,paired=r.conditions.length>1
 const other=(i+1)%r.conditions.length
 el('div',tr('Treat the selected conditions as independent true or false inputs. This tests a hypothetical connection between them. All other conditions are excluded.','Chaque condition sélectionnée est une variable indépendante. Ce test porte uniquement sur leur relation hypothétique.'),panel).className='hint'
 const fields=box(panel,'logicFields')
 note(fields,'A',r.conditions[i])
 if(paired){
  const l=el('label',tr('B · Compare with','B · Comparer avec'),fields)
  const pick=el('select','',l)
  r.conditions.forEach((c,j)=>{if(j!==i)el('option',c,pick).value=j})
  pick.value=other
  const text=el('div',r.conditions[other],fields)
  pick.onchange=()=>{text.textContent=r.conditions[pick.value];run()}
 }
 const original=paired?tr('A and B','A et B'):'A'
 const label=el('label',tr('Proposed logic','Logique proposée'),fields)
 const edit=el('select','',label)
 const options=paired?[['either',tr('A or B','A ou B')],['first',tr('A only','A seulement')]]:[['negate',tr('Not A','Non A')]]
 for(const [v,t] of [...options,['same',original]])el('option',t,edit).value=v
 const result=box(panel,'outcome');result.setAttribute('aria-live','polite')
 function run(){
  result.replaceChildren()
  const key='logic:'+(paired?2:1)+':'+edit.value,record=scenarios.results[key]
  const cases=[]
  for(const A of [false,true])for(const B of paired?[false,true]:[true]){
   const left=A&&B,right=edit.value==='same'?left:edit.value==='either'?A||B:edit.value==='first'?A:!A
   cases.push({A,B,left,right})
  }
  const diff=cases.filter(c=>c.left!==c.right)
  if(!record||record[0] !== (diff.length?'REFUTED':'VERIFIED')||record[2]!==cases.length||
    (diff.length?!diff.some(c=>c.A===record[1]?.A&&(!paired||c.B===record[1]?.B)):record[1]!==null)){
   note(result,tr('Verdict withheld','Résultat suspendu'),tr('Checks disagree.','Contrôles discordants.'));return
  }
  const verdict=box(result,'verdict '+(diff.length?'changed':'same'))
  el('b',record[0],verdict)
  el('span',tr('Different results','Résultats différents')+' · '+diff.length+' / '+cases.length,verdict)
  const table=el('table','',result),head=el('tr','',table)
  for(const name of ['A',...(paired?['B']:[]),tr('Original','Original')+' · '+original,tr('Proposed','Proposition')+' · '+edit.selectedOptions[0].textContent])el('th',name,head)
  for(const c of cases){
   const row=el('tr','',table)
   if(c.left!==c.right)row.className='different'
   for(const v of [c.A,...(paired?[c.B]:[]),c.left,c.right])el('td',v?tr('True','Vrai'):tr('False','Faux'),row)
  }
  el('small',tr('Live truth table matches the saved Semantica comparison.','La table de vérité concorde avec le résultat Semantica enregistré.'),result)
  liveCheck(result,key,record)
  snippet(fold(result,tr('Inspect evidence','Voir les données')),'SemanticProject.verify_expressions',JSON.stringify({reference:original,candidate:edit.selectedOptions[0].textContent,state:record[0],counterexample:record[1],worldsChecked:record[2]},null,2))
 }
 edit.onchange=run;run()
}
