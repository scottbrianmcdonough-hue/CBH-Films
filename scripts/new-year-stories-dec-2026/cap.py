import sys;from PIL import Image,ImageDraw,ImageFont,ImageFilter
src,dst=sys.argv[1:3];F='CG5L.ttf';im=Image.open(src).convert('RGB').resize((1080,1920),Image.LANCZOS);L=[a.split('|') for a in sys.argv[3:]]
sh=Image.new('L',im.size,0);d1=ImageDraw.Draw(sh);d2=ImageDraw.Draw(im)
for t,sz,y in L: d1.text((540,int(y)),t,font=ImageFont.truetype(F,int(sz)),fill=170,anchor='ms')
im.paste((0,0,0),mask=sh.filter(ImageFilter.GaussianBlur(14)));d2=ImageDraw.Draw(im)
for t,sz,y in L: d2.text((540,int(y)),t,font=ImageFont.truetype(F,int(sz)),fill='#F5EFE3',anchor='ms')
im.save(dst,quality=93)
