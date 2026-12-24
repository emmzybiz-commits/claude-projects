import sys,glob
from PIL import Image
d,out,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);names=sys.argv[5].split(',') if len(sys.argv)>5 else None
fs=[f"{d}/stills/{float(n):05.2f}.jpg" for n in names] if names else sorted(glob.glob(d+'/stills/*.jpg'))
h=w*16//9;im=Image.new('RGB',(cols*w,-(-len(fs)//cols)*h))
for i,f in enumerate(fs): im.paste(Image.open(f).resize((w,h),Image.LANCZOS),(i%cols*w,i//cols*h))
im.save(out,quality=88)
