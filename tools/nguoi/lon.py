from toc import *
import pickle
R={}
for t,f in TEN.items():
    if t=='dark': continue
    M=Mau(f);ls=[x for d in manh(M) for x in(tachlon(d) if d['mat']!='BACK' else [d])]
    for l in ls:l['X']=np.zeros(len(l['P'])) if l['mat']=='BACK' else bay(l)
    R[t]=ls
pickle.dump(R,open('/home/claude/nguoi/lon.pkl','wb'))
for t in R:
    print('==',t)
    for i,l in enumerate(R[t]):
        P=l['P'];c=P.mean(0);lo,hi=P.min(0),P.max(0);print(f"{i}:{l['mat'][-2:]} c({c[0]:.2f},{c[1]:.2f},{c[2]:.2f}) y{lo[1]:.2f}..{hi[1]:.2f} x{lo[0]:.2f}..{hi[0]:.2f} z{lo[2]:.2f}..{hi[2]:.2f} n{len(P)}",end=' | ' if i%2==0 else '\n')
    print()
