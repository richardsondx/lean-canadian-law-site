// Freeze this set before changing the generator. No quality flags enter selection.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {guide} from '../lib/meaning-guide.mjs';
const dir='audits/student-test/';
const load=file=>JSON.parse(readFileSync(file,'utf8'));
const data=load('public/meaning-tables.json');
const used=new Set(load(dir+'public.json').map(x=>x.rule));
const seen=new Set();
const hash=id=>createHash("sha256").update('citizen-review-1/'+id).digest("hex");
const rows=[...data.rules,...data.readings].filter(x=>!used.has(x.rule)).sort((a,b)=>hash(a.id).localeCompare(hash(b.id)));
const output=[];
for (const [prefix,n] of Object.entries({CC:30,OASP:3,CWB:3,APB:3,CLC:1})) {
  const pool=rows.filter(x=>x.rule.startsWith(prefix+'-'));
  let left=n;
  for (const x of pool) {
    if (!left) break;
    if (seen.has(x.block)) continue;
    seen.add(x.block);
    output.push(x);
    left--;
  }
  for (const x of pool) if (left && !output.includes(x)) {output.push(x);left--;}
  if(left) throw Error(prefix);
}
const path=dir+'holdout-before.json';
if(existsSync(path)) throw Error("Baseline already saved");
writeFileSync(path,JSON.stringify(output.map(x=>({id:x.id,rule:x.rule,url:'http://localhost:3137/library/?block='+encodeURIComponent(x.block)+'&rule='+encodeURIComponent(x.rule)+'#meaning-guide',guide:guide(x)})),null,2));
