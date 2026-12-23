"""Small closed family of offline and live Semantica comparisons."""
from pathlib import Path

from semantica.api import SemanticProject
from semantica.sir import Domain, Expr, int_domain

project = SemanticProject.open(Path(__file__).resolve().parent)
def inputs(key):
    a,b = Expr.var('A'), Expr.var('B')
    if key.startswith('fintrac:'):
        day = int(key.split(':')[1])
        return Expr.compare('days', '<=', 30), Expr.const(True), int_domain('days', day, day)
    if key.startswith('logic:'):
        _,count,edit=key.split(':')
        domain=Domain({k:{'type':'bool','values':[False,True]} for k in 'AB'[:int(count)]})
        ref=a if count=='1' else Expr.and_(a,b)
        trial={'same':ref,'negate':Expr.not_(a),'either':Expr.or_(a,b),'first':a}[edit]
        return ref,trial,domain
    if ':flag:' in key:
        n,_,m=key.split(':')
        return Expr.const(n=='1'),Expr.const(m=='1'),int_domain('index',0,0)
    n,base,edit,m=key.split(':')
    n,m=int(n),int(m)
    return Expr.compare('x',base,n),Expr.compare('x',edit,m),int_domain('x',max(0,n-10),n+10)

def check(key):
    ref,trial,domain=inputs(key)
    r=project.verify_expressions(ref,trial,domain)
    return [r.state,r.counterexample,r.worlds_checked]
