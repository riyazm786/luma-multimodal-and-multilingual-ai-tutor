from PIL import Image,ImageDraw,ImageFont
import subprocess as sp,math,functools,textwrap,io
from pathlib import Path
d=Path('frontend/public/studio')
work=Path('tmp/plant11')
work.mkdir(parents=True,exist_ok=True)
scenes=[
('tree','Where does food come from?','A tree cannot walk to a shop. How does it get food?'),
('leaf','Inside a leaf','A leaf makes food for the plant. This process is called photosynthesis.'),
('sun','Energy from sunlight','The Sun provides light. A green pigment called chlorophyll captures its energy.'),
('roots','From soil to stem','Roots take in water from the soil. Tiny tubes carry it up the stem.'),
('water','Two ingredients','Water reaches the leaf. Carbon dioxide enters through tiny openings in the leaf.'),
('sugar','Making sugar','The plant uses light energy to turn water and carbon dioxide into sugar.'),
('green','Oxygen moves out','A green leaf releases oxygen during photosynthesis. Follow the arrow out of the leaf.'),
('food','Your turn','The plant has made its food. Which gas went into the leaf for photosynthesis?')]
@functools.lru_cache(None)
def f(z,b=True):return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',z)
ink='#102e38';leaf='#118559';gold='#ffbf3c';sea='#0475ae';white='white'
def label(x,y,t,size=25,c=ink,b=True,a='mm'):dr.text((x,y),t,font=f(size,b),fill=c,anchor=a)
def circle(x,y,r,col):dr.ellipse((x-r,y-r,x+r,y+r),fill=col)
def line(a,b,c,w=4):dr.line([a,b],c,w)
def pill(x,y,s,c=ink):
 w=f(22).getlength(s)/2+17;dr.rounded_rectangle((x-w,y-22,x+w,y+22),22,c);label(x,y,s,22,white)
def arrow(x,y,X,Y,col,u):
 line((x,y),(X,Y),col,4);a=math.atan2(Y-y,X-x)
 for s in [-1,1]:line((X,Y),(X-15*math.cos(a+s*.52),Y-15*math.sin(a+s*.52)),col,5)
 circle(x+(X-x)*u,y+(Y-y)*u,8,col)
def blade(x,y,s,flip):
 def p(a,b):return(x+flip*s*a,y+s*b)
 for h,color in [(1,'#11885f'),(-1,'#33b879')]:
  path=[p(t*180,-t*86+h*53*math.sin(t*math.pi)**.8) for t in [i/50 for i in range(51)]]
  dr.polygon(path,fill=color)
  for j in [.24,.44,.64]:line(p(j*180,-j*86),p(j*180+21,-j*86+h*36-10),'#8be2a3',3)
 line(p(0,0),p(175,-84),'#dcf8c7',3)
def render(i,t,signer):
 global dr
 im=Image.new('RGB',(1280,720),'#f6f8f3');dr=ImageDraw.Draw(im)
 name,title,cap=scenes[i];u=t/8
 label(56,44,'Luma    /    Science lab',24,leaf,True,'lm');label(1225,44,'PHOTOSYNTHESIS     •     '+str(i+1)+' / 8',20,ink,True,'rm')
 dr.rounded_rectangle((43,86,733,542),24,'#e1f3eb');label(388,131,title,31)
 circle(150,225,36,gold)
 for j in range(10):
  a=j*math.pi/5+t*.13
  line((150+45*math.cos(a),225+45*math.sin(a)),(150+55*math.cos(a),225+55*math.sin(a)),gold,5)
 dr.rounded_rectangle((78,419,696,511),20,'#d9b388')
 line((375,428),(375,256),leaf,12)
 for j in [-1,1]:
  blade(375,303 if j>0 else 359,1+.025*math.sin(t*2),j)
  for k in [0,1,2]:
   x=375+j*(40+k*41);y=492-k*12
   line((375,419),(x,y),'#93532c',6);line((x-j*31,y-17),(x-j*21,y+10),'#93532c',3)
 if i==0:pill(558,360,'Where is its food?')
 if i in [1,2,5]:
  arrow(207,215,333,274,'#c57b00',(t*.6)%1);pill(345,196,'Light','#936000')
 if i in [3,4,5]:
  for k in range(4):circle(370,445-((t*46+k*34)%139),7,'#1494ce')
  arrow(175,460,318,451,sea,(t*.6)%1);pill(176,389,'Water',sea)
 if i in [4,5,6,7]:
  if i!=6:
   arrow(670,311,510,276,'#5f4baf',(t*.56)%1);pill(579,365,'Carbon dioxide' if i!=7 else 'Which gas?', '#5f4baf')
  else:
   arrow(473,278,644,223,sea,(t*.55)%1);pill(578,350,'Oxygen out',sea)
 if i==1:pill(553,353,'Leaf',leaf)
 if i==3:pill(571,468,'Roots','#79471e')
 if i==5:
  for j in range(3):circle(410+j*27,276-j*12,8,gold)
  pill(508,185,'Sugar',leaf)
 dr.rounded_rectangle((755,86,1237,542),24,ink);im.paste(signer,(756,109))
 label(996,429,'ISL KEYWORD',20,'#91e7c5');label(996,485,name.title(),42,'#ffe682')
 for j,s in enumerate(textwrap.wrap(cap,66)):label(640,586+40*j,s,30,ink,False)
 label(47,680,'Sign clips  /  ISLV Dictionary, Bridge Connectivity Solutions  •  CC BY-SA 4.0  •  Resized and repeated',16,'#455f60',False,'lm')
 dr.rectangle((0,709,1280*(i+u)/8,719),leaf)
 return im
files=[]
for i,(word,title,cap) in enumerate(scenes):
 frames=sp.check_output(f'ffmpeg -v error -i {d}/isl10/{word}.mp4 -f rawvideo -pix_fmt rgb24 -'.split())
 size=480*270*3;n=len(frames)//size
 caption=work/'speech.txt';caption.write_text(cap)
 dest=work/f'part{i}.mp4'
 cmd=f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1280x720 -r 20 -i pipe:0 -f lavfi -i flite=textfile={caption}:voice=slt -af atempo=0.93,adelay=390,apad -t 8 -c:a aac -ar 44100 -b:a 96k -c:v libx264 -preset veryfast -threads 3 -crf 20 -pix_fmt yuv420p {dest}'
 proc=sp.Popen(cmd.split(),stdin=sp.PIPE)
 for j in range(160):
  idx=max(0,min(n-1,(j%80)-7));img=Image.frombytes('RGB',(480,270),frames[idx*size:(idx+1)*size])
  proc.stdin.write(render(i,j/20,img).tobytes())
 proc.stdin.close();assert proc.wait()==0;files.append("file '"+dest.name+"'");print(word,flush=True)
(work/'join.txt').write_text('\n'.join(files))
sp.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i',str(work/'join.txt'),'-c','copy','-metadata','comment=Original lesson by Luma. ISLV Dictionary clips from https://huggingface.co/datasets/bridgeconn/sign-dictionary-isl . CC BY-SA 4.0 https://creativecommons.org/licenses/by-sa/4.0/','-movflags','+faststart',str(d/'photosynthesis11.mp4')],check=True)
