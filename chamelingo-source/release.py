# python release.py <n>: stamps the version so an update never mixes old and new files
import re,sys
n=sys.argv[1]; S='/root/app/site/'
h=open(S+'index.html').read(); h=re.sub(r'((?:app|more|skins|data)\.(?:css|js))(?:\?v=\d+)?"',r'\1?v='+n+'"',h); open(S+'index.html','w').write(h)
s=open(S+'sw.js').read(); s=re.sub(r'"chamelingo-\d+"','"chamelingo-'+n+'"',s,1); open(S+'sw.js','w').write(s)
