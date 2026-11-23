# Slow dombyra-style plucked melody (Karplus-Strong) + warm cinematic drone, 30 s
import numpy as np, wave
SR=44100; D=30.0; N=int(SR*D); out=np.zeros((N,2))
rng=np.random.default_rng(1)
def pluck(f,dur,amp):
    n=int(SR*dur); p=int(SR/f); buf=rng.uniform(-1,1,p); y=np.zeros(n)
    for i in range(n):
        y[i]=buf[i%p]; buf[i%p]=0.996*0.5*(buf[i%p]+buf[(i+1)%p])
    return y*amp*np.exp(-np.arange(n)/SR*1.2)
A=110.0; scale=[0,3,5,7,10,12,15]  # minor pentatonic-ish
def f(st): return A*2**(st/12)
mel=[(0,12),(1.0,10),(1.5,7),(2,10),(3,12),(4,15),(4.5,12),(5,10),(6,7),(7,5),(7.5,7),(8,3),(9,0)]
for bar in range(4):
    t0=bar*7.2
    for t,st in mel:
        tt=t0+t*0.72
        for k,(shift,a,pan) in enumerate([(0,.35,.4),(-12,.25,.6)]):  # two strings, as dombyra
            if k==1 and st not in (0,7,12): continue
            y=pluck(f(st+shift),2.2,a); i=int(tt*SR); j=min(N,i+len(y))
            if i<N: out[i:j,0]+=y[:j-i]*(1-pan); out[i:j,1]+=y[:j-i]*pan
t=np.arange(N)/SR
pad=sum(np.sin(2*np.pi*fr*t+ph)*a for fr,a,ph in [(55,.10,0),(82.4,.06,1),(110,.05,2),(164.8,.03,.5)])
pad*=(0.7+0.3*np.sin(2*np.pi*t/9))*np.clip(t/3,0,1)*np.clip((D-t)/2.5,0,1)
out+=pad[:,None]
# simple reverb
for dl,g in [(0.083,.3),(0.131,.25),(0.197,.2),(0.29,.15)]:
    d=int(dl*SR); out[d:,0]+=out[:-d,1]*g; out[d:,1]+=out[:-d,0]*g
out*=np.clip((D-t)/2,0,1)[:,None]
out=out/np.abs(out).max()*0.8
w=wave.open('music.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
