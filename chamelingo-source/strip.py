import sys;from PIL import Image
fs=sys.argv[2:];im=[Image.open(f).convert('RGB') for f in fs];s=Image.new('RGB',(sum(i.width+10 for i in im),max(i.height for i in im)));x=0
for i in im: s.paste(i,(x,0));x+=i.width+10
s.save(sys.argv[1])
