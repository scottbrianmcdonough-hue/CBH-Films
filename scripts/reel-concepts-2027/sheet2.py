import cv2;from ukc import comp;from PIL import Image,ImageDraw,ImageFont as F
rgb=lambda a:Image.fromarray(a[...,::-1]);p=Image.open('con/p_pea.png').convert('RGB');d=ImageDraw.Draw(p)
d.text((540,215),'How was your weekend?',font=F.truetype('CG5.ttf',66),fill='#000',anchor='mm');d.text((540,325),'There was a peacock',font=F.truetype('CG6.ttf',92),fill='#000',anchor='mm')
I=[(rgb(comp('d_door','p_door')),'The door in the field'),(rgb(comp('d_cup','p_cup')),'Put the kettle on'),(Image.open('con/d_radio.png').convert('RGB'),'The wireless'),(p,'How was your weekend?')]
W,H,g,b=670,1191,40,130;S=Image.new('RGB',(2*W+3*g,2*(H+b)+2*g),'#0b0b0b');d=ImageDraw.Draw(S);f=F.truetype('CG6.ttf',58)
for i,(m,t) in enumerate(I):
    x=g+(i%2)*(W+g);y=g+(i//2)*(H+b);S.paste(m.resize((W,H),3),(x,y));d.text((x,y+H+22),str(i+1),font=f,fill='#C7AB77');d.text((x+48,y+H+22),t,font=f,fill='#F2F0F0')
S.save('/home/user/cbh-games-sandbox/dist/Weekly reels 2027/British reel concepts.png')
