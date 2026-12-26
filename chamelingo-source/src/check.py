import re,sys
us=[];cur=None
for l in open('master.txt'):
    l=l.strip()
    if not l: continue
    if l[0]=='#': a=l[1:].split('|');cur=dict(id=a[0],n=a[1],path=a[2],pic=a[3],items=[]);us.append(cur)
    else: a=l.split('|');cur['items'].append(a)
for g in 'es fr de it pt zh ja ko ar hi'.split():
    b=[x.split('\n') for x in open(g+'.txt').read().strip().split('\n\n')]
    assert len(b)==len(us),(g,len(b),len(us))
    for u,x in zip(us,b):
        assert len(x)==len(u['items']),(g,u['id'],len(x))
        assert all(y.count('|')==1 for y in x),(g,x)
print(len(us),sum(len(u['items']) for u in us))
