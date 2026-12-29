import base64
s=open('setup.src.sh').read().replace('@@CAP@@\n',open('cap.py').read()).replace('@@SPEND@@\n',open('spend.py').read()).replace('@@TEST@@\n',open('test.py').read()).replace('@@CODE@@',base64.b64encode(open('server.js','rb').read()).decode())
open('setup.sh','w').write(s)
