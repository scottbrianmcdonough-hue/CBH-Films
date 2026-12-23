A=100;T=89   # the frame the two letters meet
def _s(t): t=max(0,min(1,t)); return t*t*t*(t*(6*t-15)+10)
def state(f):
    u=max(0,min(1,f/A)); q=.10*(1-(1-u)**2)+.90*_s(u); w=1-q; on=_s((f-T+4)/26)
    return dict(c=(-.10*w,-1.5*w,.25*w,.25*w,0,-4.4*w),b=(.12*w,1.3*w,-.2*w,-.2*w,0,3.7*w),
      cam=(1.9*w,-9.9+5.6*w,.4*w-.75),look=(.2*w,0,-.75*(1-w)+.6*w),roll=.16*w,focus=9.9-5.4*w,fstop=.9+1.0*(1-w),lens=50,env=.9*w+.0012*f+.0034*max(0,f-T)**1.0*_s((f-T)/40),base=.55+.13*on,dots=.35+.75*on,bulb=.9+.55*on,warm=800*on,key=.45+.13*on)
