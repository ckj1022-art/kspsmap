# dist/*.glb → pub/*.glb（gzip，只處理有變的）
import os,shutil,gzip,hashlib,json,concurrent.futures as cf
D,P='/home/claude/web2/dist','/home/claude/web2/pub';os.makedirs(P,exist_ok=True);J=P+'.json';H=json.load(open(J)) if os.path.exists(J) else {}
def one(f):
    b=open(f'{D}/{f}','rb').read();h=hashlib.md5(b).hexdigest()
    if f.endswith('.glb'):
        if H.get(f)==h and os.path.exists(f'{P}/{f}'):return f,h
        try:
            import zopfli.gzip as z;c=z.compress(b,numiterations=3,blocksplitting=True)
        except ImportError:c=gzip.compress(b,9,mtime=0)
        assert gzip.decompress(c)==b;open(f'{P}/{f}','wb').write(c)
    else:shutil.copy(f'{D}/{f}',f'{P}/{f}')
    return f,h
if __name__=='__main__':
    with cf.ProcessPoolExecutor(2) as e:H=dict(e.map(one,sorted(os.listdir(D))))
    json.dump(H,open(J,'w'));s=0
    for f in sorted(os.listdir(P)):n=os.path.getsize(f'{P}/{f}');s+=n;print(f,os.path.getsize(f'{D}/{f}'),'→',n)
    print(round(s/1e6,1),'MB')
