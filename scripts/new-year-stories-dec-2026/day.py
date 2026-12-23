# the timing of the film, 30 frames a second. Every cut and the stroke of midnight sit on the music.
import json,math,os
B=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/beats.json'));CUT=B['cuts'];MID=B['mid'];END=B['end']
# clock time at each shot, in hours
AT=[7,9,15,16,20,23.75]
W=17   # frames for the hands to whip round, landing on the cut
def ease(t):t=min(1,max(0,t));return t*t*t*(t*(6*t-15)+10)
def clock(f):
    h=AT[0]-.35+.35*ease((f+12)/30) if f<CUT[0]+40 else AT[0]
    for i in range(1,len(AT)):
        h+=(AT[i]-AT[i-1])*ease((f-(CUT[i]-W+5))/W)
    k=f-CUT[-1]   # the last quarter of an hour ticks away on the beat
    T=B['ticks'];h+=.25*sum(ease((f-t+3)/5) for t in T)/len(T)
    return h
def pose(f):
    h=clock(f);s=f/END
    if f<CUT[-1]:sec=f*3.0
    else:
        a=CUT[-1]*3.0;to=math.ceil(a/360+.5)*360;T=B['ticks'];n=sum(ease((f-t+3)/5) for t in T)/len(T);sec=a+(to-a)*n
    settle=ease((f-MID+20)/50)
    return dict(hour=h*30,min=h*360,sec=sec,yaw=(1-settle)*8.5*math.sin(f/62.+2.6),pitch=(1-settle)*3.2*math.sin(f/80.+.5),zoom=.965+.05*s)
