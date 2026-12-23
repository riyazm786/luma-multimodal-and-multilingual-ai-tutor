"""Reproduce the optional static-letter classifier. Run in its own Python 3.12 venv."""
import os,sys,random,json,zipfile,collections,string,hashlib,multiprocessing as mp
from pathlib import Path
os.environ.update(OMP_NUM_THREADS="1",OPENBLAS_NUM_THREADS="1",MKL_NUM_THREADS="1")
import numpy as np
def init(zname):
 global detector,z,cv2
 import cv2,mediapipe as mediapipe
 cv2.setNumThreads(1)
 z=zipfile.ZipFile(zname)
 detector=mediapipe.solutions.hands.Hands(static_image_mode=True,max_num_hands=2,model_complexity=1,min_detection_confidence=.45)
def detect(name):
 im=cv2.imdecode(np.frombuffer(z.read(name),np.uint8),cv2.IMREAD_COLOR)
 if im is None:return (name,[])
 h,w=im.shape[:2]
 result=detector.process(cv2.cvtColor(im,cv2.COLOR_BGR2RGB))
 pts=[[[p.x*w,p.y*h] for p in hand.landmark] for hand in (result.multi_hand_landmarks or [])]
 return (name,pts)
def feat(pts):
 hands=sorted(pts,key=lambda hand:hand[0,0])
 root=np.mean([h[0] for h in hands],axis=0)
 scale=max(1e-6,np.mean([np.linalg.norm(h[9]-h[0]) for h in hands]))
 features=[]
 for h in hands:
  features.extend(np.clip((h[0]-root)/scale,-3,3))
  features.extend(np.clip((h[1:]-h[0])/max(1e-6,np.linalg.norm(h[9]-h[0])),-3,3).ravel())
 return np.array(features+[0.]*(84-len(features))+[float(len(pts)-1)])
if __name__=='__main__':
 zname=sys.argv[1];cache=Path(sys.argv[2]);dst=Path(sys.argv[3])
 with open(zname,'rb') as f:assert hashlib.file_digest(f,'sha256').hexdigest()=='008cae248e346b8c31fbbea057fcc3f69c6909d29a88e6bb1fb0369f528de2b5'
 if not cache.exists():
  with zipfile.ZipFile(zname) as f: names=f.namelist()
  rng=random.Random(43);subset=[]
  for split,count in [('Training',699),('Testing',200)]:
   for ch in string.ascii_uppercase:
    subset+=rng.sample([n for n in names if n.startswith(split+'/'+ch+'/') and n.lower().endswith('.jpg')],count)
  with mp.Pool(5,initializer=init,initargs=(zname,)) as pool:
   with cache.with_suffix('.part').open('w') as out:
    for i,row in enumerate(pool.imap(detect,subset,chunksize=10)):
     print(json.dumps(row),file=out)
     if i%300==0:print(i,flush=True)
  cache.with_suffix('.part').rename(cache)
 from sklearn.neural_network import MLPClassifier
 from sklearn.metrics import confusion_matrix
 X=[];Y=[];test=[]
 # Remove repeated frames inside each split and any overlap with training.
 archive=zipfile.ZipFile(zname)
 seen=set();repeats=collections.Counter()
 with zipfile.ZipFile(zname) as f: names=f.namelist()
 rng=random.Random(43)
 pilot=set()
 for split,count in [('Training',100),('Testing',30)]:
  for ch in string.ascii_uppercase:
   selected=rng.sample([n for n in names if n.startswith(split+'/'+ch+'/') and n.lower().endswith('.jpg')],count)
   if split=='Testing':pilot.update(selected)
 excluded={hashlib.sha256(archive.read(n)).digest() for n in pilot}
 for row in cache.read_text().splitlines():
  name,pts=json.loads(row); label=name.split('/')[1]
  digest=hashlib.sha256(archive.read(name)).digest()
  if digest in seen:
   repeats[name.split('/')[0]]+=1
   continue
  seen.add(digest)
  if name.startswith('Testing/'):
   if digest in excluded:repeats['pilot']+=1;continue
   test.append((name,label,pts))
  elif pts:
   for sign in [1,-1]:
    X.append(feat(np.asarray(pts)*[sign,1]));Y.append(ord(label)-65)
 m=MLPClassifier((96,52),max_iter=350,alpha=.03,random_state=8,early_stopping=True,n_iter_no_change=22).fit(X,Y)
 print(len(X)//2,collections.Counter(Y),flush=True)
 assert len(m.classes_)==26
 model={'letters':list(string.ascii_uppercase),'layers':[{'w':w.round(7).tolist(),'b':b.round(7).tolist()} for w,b in zip(m.coefs_,m.intercepts_)]}
 dst.write_text(json.dumps(model,separators=(',',':')))
 import csv
 counts=collections.Counter()
 with open('results/alphabet-check.csv','w') as f:
  out=csv.writer(f);out.writerow(['example','target','hands','predicted','max_softmax','outcome'])
  for name,label,pts in test:
   pred='';score=0
   if pts:
    p=m.predict_proba([feat(np.asarray(pts)*[s,1]) for s in [1,-1]]).mean(axis=0)
    score=p.max()
    if score>=.72:pred=chr(65+int(p.argmax()))
   outcome='miss' if not pts else 'uncertain' if not pred else 'correct' if pred==label else 'wrong'
   counts[outcome]+=1;out.writerow([name,label,len(pts),pred,round(score,5),outcome])
 print(dict(counts),repeats)

