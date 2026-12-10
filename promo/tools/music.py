import numpy as np, wave, sys
SR=44100; DUR=30.0; N=int(SR*DUR)
t=np.arange(N)/SR
L=np.zeros(N); R=np.zeros(N)
rng=np.random.default_rng(7)
def note(m): return 440*2**((m-69)/12)
def env_adsr(n,a,r):
    e=np.ones(n); ai=int(a*SR); ri=int(r*SR)
    if ai>0: e[:ai]=np.linspace(0,1,ai)**2
    if ri>0: e[-ri:]*=np.linspace(1,0,ri)**1.5
    return e
def add(sig,start,gl=1,gr=1):
    i=int(start*SR); j=min(N,i+len(sig))
    if j<=i: return
    L[i:j]+=sig[:j-i]*gl; R[i:j]+=sig[:j-i]*gr
# progression (4s per chord): Dmaj9, Bm9, Gmaj7#11, A6sus
chords=[[50,57,62,66,69,76],[47,54,62,66,69,73],[43,50,59,62,66,73],[45,52,57,61,64,71]]
roots=[38,35,31,33]
seq=[0,1,2,3,0,1,2,3]
for k,ci in enumerate(seq):
    st=k*4.0
    if st>=DUR: break
    d=min(4.6,DUR-st)
    n=int(d*SR); tt=np.arange(n)/SR
    pad=np.zeros(n)
    for m in chords[ci]:
        f=note(m)
        for det in (-0.12,0.0,0.11):
            ff=f*2**(det/12)
            pad+=np.sin(2*np.pi*ff*tt+rng.uniform(0,6))*0.5+0.12*np.sin(4*np.pi*ff*tt)
    pad*=env_adsr(n,1.2,1.2)*(0.85+0.15*np.sin(2*np.pi*0.25*tt))
    lvl=0.010 if st<4 else 0.013
    add(pad*lvl,st,1.0,0.9); add(pad*lvl*0.9,st+0.013,0.85,1.0)
    # sub bass
    if st>=4:
        b=np.sin(2*np.pi*note(roots[ci])*tt)*env_adsr(n,0.05,0.6)*0.10
        # pulse to beat
        b*=0.7+0.3*np.cos(2*np.pi*2*tt)**2
        add(b,st)
# arpeggio plucks 8th notes from t=0
step=0.25
pat=[0,2,4,5,3,4,2,5]
for i in range(int(DUR/step)):
    st=i*step
    if st>=28.5: break
    ci=seq[int(st//4)%8]
    m=chords[ci][pat[i%8]]+12
    f=note(m); n=int(0.9*SR); tt=np.arange(n)/SR
    s=(np.sin(2*np.pi*f*tt)+0.3*np.sin(4*np.pi*f*tt)+0.1*np.sin(6*np.pi*f*tt))*np.exp(-tt*7)
    s*=np.minimum(1,tt*400)
    g=0.045 if st>=8 else 0.03
    if 18<=st<23: g*=0.8
    pan=0.5+0.35*np.sin(i*0.9)
    for e,(dl,dg) in enumerate([(0,1),(0.375,0.35),(0.75,0.15)]):
        p=pan if e%2==0 else 1-pan
        add(s*g*dg,st+dl,1.2*(1-p)+0.2,1.2*p+0.2)
# kick + hats
def kick():
    n=int(0.45*SR); tt=np.arange(n)/SR
    f=45+90*np.exp(-tt*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-tt*9)*0.32
K=kick()
def hat(dec=40):
    n=int(0.12*SR); tt=np.arange(n)/SR
    w=rng.standard_normal(n); w=np.diff(np.concatenate([[0],w])); w=np.diff(np.concatenate([[0],w]))
    return w*np.exp(-tt*dec)*0.018
for i in range(60):
    st=i*0.5
    if 4<=st<28 and not (17.0<=st<18.0):
        add(K*(0.75 if st<8 else 1),st)
    if 8<=st<28 and not (17.0<=st<18.0):
        add(hat(),st+0.25,0.8,1.0)
        add(hat(70)*0.6,st+0.125,1.0,0.7)
# risers & impacts at transitions
def riser(d):
    n=int(d*SR); tt=np.arange(n)/SR
    w=rng.standard_normal(n)
    # crude lowpass by moving average with shrinking window -> use cumulative sums
    c=np.cumsum(w); k=8; lp=(c[k:]-c[:-k])/k; lp=np.concatenate([lp,np.zeros(k)])
    hp=w-lp
    e=(tt/d)**2.5
    return (lp*0.6+hp*0.25)*e*0.05
def impact():
    n=int(1.6*SR); tt=np.arange(n)/SR
    s=np.sin(2*np.pi*(40+60*np.exp(-tt*12))*tt)*np.exp(-tt*3.5)*0.25
    w=rng.standard_normal(n)*np.exp(-tt*6)*0.03
    return s+w
def shimmer():
    n=int(1.8*SR); tt=np.arange(n)/SR; s=np.zeros(n)
    for m in (86,90,93,98):
        s+=np.sin(2*np.pi*note(m)*tt)*np.exp(-tt*2.2)
    return s*0.012*np.minimum(1,tt*60)
for tr in (4,8,13,18,23):
    add(riser(1.0),tr-1.0,0.9,1.0)
    add(impact()*0.7,tr)
    add(shimmer(),tr,1.0,0.8)
add(impact(),0.9); add(shimmer()*1.4,0.9)
# final chord hit
add(impact()*0.8,28.0)
mix=np.stack([L,R],1)
# fades
fi=int(0.05*SR); mix[:fi]*=np.linspace(0,1,fi)[:,None]
fo=int(1.8*SR); mix[-fo:]*=np.linspace(1,0,fo)[:,None]**1.3
pk=np.max(np.abs(mix)); mix=mix/pk*0.89
mix=np.tanh(mix*1.1)/np.tanh(1.1)
out=(mix*32767).astype(np.int16)
with wave.open(sys.argv[1],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('ok')
