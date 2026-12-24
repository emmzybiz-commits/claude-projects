import glob
from PIL import Image
f=sorted(glob.glob('stills/*.jpg'));n=6;s=Image.new('RGB',(n*330,-(-len(f)//n)*587))
for i,x in enumerate(f):s.paste(Image.open(x).resize((330,587)),((i%n)*330,i//n*587))
s.save('sheet.jpg')
