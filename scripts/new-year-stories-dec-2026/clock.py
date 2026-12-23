import sys;sys.path.insert(0,'/home/user/stories3d');from lib import *
S=setup(int(sys.argv[2]),int(sys.argv[3]),env=.75,dots=.8,rot=.5);G=gold(.15);G2=gold(.27)
F=(math.pi/2,0,0);face=mat('face',(.0035,.0042,.0040),0,.42,coat=.12,spec=.3)
# case: a stepped, polished ring round a black dial
lathe('ring',smooth([(2.02,.02),(2.03,.10),(2.08,.13),(2.12,.12),(2.14,.17),(2.2,.27),(2.30,.33),(2.40,.30),(2.46,.21),(2.47,.12),(2.52,.10),(2.56,.05),(2.56,-.2),(2.5,-.3)],8),G,220,F)
lathe('dial',[(0,0),(2.05,0)],face,160,F)
for i in range(60):
    a=math.pi/2-i*math.pi/30;big=i%5==0;r=1.90;o=box('m',(.035 if big else .013,.025,.10 if big else .07),(math.cos(a)*r,-.02,math.sin(a)*r),G,.004,2);o.rotation_euler=(0,-(a-math.pi/2),0)
for i in range(12):   # upright figures, easy to read
    a=math.pi/2-i*math.pi/6;r=1.47;text(str(i or 12),'CG6L',.62,(math.cos(a)*r,-.03,math.sin(a)*r),G,.022,.008)
cb(G2,.42,(0,-.012,-.72),.006,.003)
def hand(L,w,tail,y,ang,m,ext=.016):   # a slim leaf hand
    n=48;q=[(w*(.30+.70*math.sin(math.pi*min(1,max(0,(k/n)))**1.35)**1.5)*(1 if k<n*.8 else ((n-k)/(n*.2))**.8)+.004,-tail+(L+tail)*k/n) for k in range(n+1)];ring=q+[(-x,yy) for x,yy in reversed(q)]
    o=poly('hand',[ring],m,ext,.004,(0,y,0));o.rotation_euler=(Matrix.Rotation(math.radians(ang),3,'Y')@Matrix.Rotation(math.pi/2,3,'X')).to_euler();return o
t=float(sys.argv[4]) if len(sys.argv)>4 else -128   # seconds to midnight
hand(1.02,.105,.25,-.09,t/120*1.,G);hand(1.70,.050,.32,-.15,t/10,G);o=hand(1.80,.012,.55,-.20,(t%60)*6,G,.006)
lathe('cap',smooth([(0,.30),(.05,.30),(.085,.27),(.10,.22),(.10,.02)],6),G,60,F)
bokeh(170,(-9,9),(6,15),(-9,10),3,.05,(5,16))
area((-4,-5,5),(0,0,0),3,190);area((5,-3,-1),(0,0,0),1.2,60,(1,.8,.55),5);area((0,-7,-6),(0,0,-.5),4,40,(.8,.9,1))
camera((-1.35,-9.6,-1.55),(0,0,-.62),47,9.6,.075,math.radians(-2));shoot(sys.argv[1])
