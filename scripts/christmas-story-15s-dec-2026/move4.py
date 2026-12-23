S0=200;A=100;T=89     # the opening runs to S0, then the letters
def _s(t): t=max(0,min(1,t)); return t*t*t*(t*(6*t-15)+10)
def letters(f):
    u=max(0,min(1,f/A)); q=.10*(1-(1-u)**2)+.90*_s(u); w=1-q; on=_s((f-T+4)/26)
    return dict(c=(-.10*w,-1.5*w,.25*w,.25*w,0,-4.4*w),b=(.12*w,1.3*w,-.2*w,-.2*w,0,3.7*w),top=_s((f-32)/62),
      cam=(1.9*w,-9.9+5.6*w,.4*w-.75),look=(.2*w,0,-.75*(1-w)+.6*w),roll=.16*w,focus=9.9-5.4*w,fstop=2.6,bf=.9+1.0*(1-w),lens=50,
      env=.9*w+.0012*f+.0034*max(0,f-T)*_s((f-T)/40),base=.55+.13*on,dots=.35+.75*on,bulb=1.0+.5*on,warm=800*on,key=.45+.13*on,o=0)
def state(f):
    if f>=S0: return letters(f-S0)
    e=letters(0);g=_s((f-158)/(S0-158));m=_s((f-82)/38);k=1-g;L=lambda a,b:a*k+b*g
    x=-13.75+.0055*f+3.75*m; cam=(x,-4.75+.25*m-.0022*f,.25+.12*m); look=(x+.35-.25*m,0,.30+.05*m)
    s=dict(e);s.update(cam=tuple(L(a,b) for a,b in zip(cam,e['cam'])),look=tuple(L(a,b) for a,b in zip(look,e['look'])),roll=L(-.02+.02*m,e['roll']),focus=L(3.95+.15*m,e['focus']),fstop=2.6,bf=L(.72,e['bf']),
      env=L(-.55+.0042*f,e['env']),base=L(.62,e['base']),dots=L(1.15,e['dots']),bulb=1.25*k+e['bulb']*g,o=k);return s
