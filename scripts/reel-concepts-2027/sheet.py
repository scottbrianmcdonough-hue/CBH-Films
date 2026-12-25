from PIL import Image,ImageDraw,ImageFont as F
c=[('house','1','Which room first?'),('cloche','2','Under the cloche'),('train','3','The window seat'),('record','4','Side A')]
W,H,g,b=670,1191,40,130;S=Image.new('RGB',(2*W+3*g,2*(H+b)+2*g),'#0b0b0b');d=ImageDraw.Draw(S);f=F.truetype('CG6.ttf',58);f2=F.truetype('CG6.ttf',58)
for i,(n,k,t) in enumerate(c):
    x=g+(i%2)*(W+g);y=g+(i//2)*(H+b);S.paste(Image.open(f'con/{n}.png').convert('RGB').resize((W,H),3),(x,y));d.text((x,y+H+22),k,font=f2,fill='#C7AB77');d.text((x+48,y+H+22),t,font=f,fill='#F2F0F0')
S.save('/home/user/cbh-games-sandbox/dist/Weekly reels 2027/New reel concepts.png')
