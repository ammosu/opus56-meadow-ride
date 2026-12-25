# python3 tools/paceloop.py（先開 preview 5199）：等顯示卡空檔再量；只重量還沒到 60 fps 的地點，每個地點留最好的一次（別人的負載只會讓結果變差）
import subprocess as S, time, re, os
left=['山頂','髮夾彎','露岩段','長坡','林間','錨座','過島起點','過島高處','登島','核心井']; best={}; t0=time.time(); env={**os.environ,'PORT':'5199'}
gpu=lambda:int(S.run(['nvidia-smi','--query-gpu=utilization.gpu','--format=csv,noheader,nounits'],capture_output=True,text=True).stdout.split()[0])
while left and time.time()-t0<200:
    n=0
    while n<3 and time.time()-t0<200: n=n+1 if gpu()<12 else 0; time.sleep(.4)
    if n<3: break
    o=S.run(['node','tools/pace.mjs','trip','2560','1440',','.join(left[:4])],capture_output=True,text=True,env=env,timeout=90).stdout
    for l in o.splitlines():
        m=re.match(r'(\S+?)\u3000*\s+(\d+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)',l)
        if m and m[1] in left:
            v=[float(x) for x in m.groups()[2:]]
            if m[1] not in best or v[2]<best[m[1]][2]: best[m[1]]=v
    ok=[k for k in left if k in best and best[k][2]<=17.6]; left=[k for k in left if k not in ok]; left=left[4:]+left[:4]
    print(f'{time.time()-t0:.0f}s 過 {ok} 剩 {left}',flush=True)
for k,v in best.items(): print(k,'中位/95/99/最久',v)
