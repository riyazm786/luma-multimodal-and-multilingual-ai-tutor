import subprocess as sp,math,html
import cairosvg
from functools import lru_cache
scenes=[
('One question, two ways to learn','How do we write 65 in binary?','Start with an accessible lesson. Then try a question of your own.'),
('NCERT and CIET','Indian Sign Language resources','A signed lesson lets a learner follow an explanation in ISL.'),
('Where to find the signed lesson','ciet.ncert.gov.in/sign?lang=en','Choose a class and resource on the official site. The signer provides context.'),
('What Luma adds','Ask a different question','A recording follows a prepared sequence. Luma lets you change the example.'),
('Choose an input','What is the binary number of 65?','Type, scan printed text or compose with shortcuts. Check the text first.'),
('Build a question','Hold   •   Lower   •   Repeat','A steady shortcut adds one token. Lower your hand before the next one.'),
('Make a space','Bring open hands together, then separate','This is a Luma control. It does not translate a sentence in ISL.'),
('First, make it simple','Binary uses only 0 and 1','Each column is worth twice as much as the column to its right.'),
('Start with the largest place','64 fits into 65 once','Place a 1 under 64. We still have 1 left to represent.'),
('Which places do we need?','32, 16, 8, 4 and 2 are too large','Put a 0 under each unused value. The last place is worth 1.'),
('Read the answer','64 + 1 = 65','Read the bottom row from left to right. The binary answer is 1000001.'),
('Test a follow-up','Change the number to 66','This time we need 64 and 2. One changed input produces a new explanation.'),
('A second example from history','Who followed Babur?','Humayun was his son. The next generation includes Akbar.'),
('Read a chapter in small steps','Select a passage and choose Explain','An original page preserves context. A shorter explanation can help with revision.'),
('Two complementary tools','Signed instruction + interactive practice','Use NCERT for signed teaching. Try Luma for examples you can change and replay.'),
('Try it yourself','What is 13 in binary?','Choose 8, 4 and 1. Check your answer in Luma.')]
ink='#152b4b';blue='#275bea';teal='#007b70'
def txt(x,y,s,size=32,c=ink,b=600):
 return f'<text x="{x}" y="{y}" fill="{c}" text-anchor="middle" font-family="DejaVu Sans" font-size="{size}" font-weight="{b}">{html.escape(str(s))}</text>'
def rect(x,y,w,h,c,r=20):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{c}"/>'
def card(x,y,w,s,on=False):return rect(x-w/2,y,w,85,blue if on else '#eaf1ff')+txt(x,y+53,s,26,'white' if on else ink)
proc=sp.Popen('ffmpeg -v error -y -f image2pipe -framerate 6 -i pipe:0 -c:v libx264 -crf 18 -r 24 -pix_fmt yuv420p -preset veryfast -movflags +faststart frontend/public/studio/compare.mp4'.split(),stdin=sp.PIPE)
for i,(title,lead,cap) in enumerate(scenes):
 for j in range(54):
  u=j/53
  s=rect(0,0,1280,720,'#edf4ff',0)+rect(0,0,1280,86,ink,0)+txt(118,56,'Luma',37,'white',700)+txt(922,52,'NCERT + LUMA     /     ILLUSTRATED DEMO     /     %02d'% (i+1),21,'#d2e4ff')
  s+=rect(46,118,1188,435,'white',30)+txt(640,193,title,42,ink,700)+txt(640,261,lead,33,teal)
  if 7<=i<=11 or i==15:
   n=13 if i==15 else 66 if i==11 else 65
   for k,w in enumerate([64,32,16,8,4,2,1]):
    x=214+142*k
    s+=txt(x,357,w,31)
    show=i in [10,11,15] or i==8 and k==0 or i==9 and k<6
    if i in [9,11,15]:show=show and k<1+int(7*u)
    s+=card(x,390,115,(int(bool(n&w)) if show else '·'),bool(show and n&w))
  elif i==6:
   dx=80+235*max(0,min(1,(u-.3)*2.4))
   for sign in [-1,1]:
    x=640+sign*dx
    s+=rect(x-60,370,120,96,blue)
    for z in range(4):s+=rect(x-59+31*z,310+abs(z-1)*10,25,94,blue,12)
   if dx>230:s+=txt(640,411,'SPACE',39,teal)
  else:
   labels={0:['Signed lesson','Your question','New example'],1:['Visual language','Facial expression','Movement'],2:['Open resources','Select a lesson','Watch the signer'],3:['Ask','Review','Replay'],4:['Text','Camera','Hand shortcuts'],5:['What','is','binary?'],12:['Babur','Humayun','Akbar'],13:['Read','Select','Explain'],14:['ISL resources','Short answers','Visual practice']}[i]
   for z,v in enumerate(labels):
    if z<=int(u*4):
     s+=card(268+372*z,365,338,v,z==min(2,int(u*4)))
     if z:s+=txt(83+372*z,419,'›',38,teal)
  s+=txt(640,636,cap,26,ink,500)+rect(0,708,1280*(i+u)/16,12,blue,0)
  proc.stdin.write(cairosvg.svg2png(bytestring=('<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720">'+s+'</svg>').encode()))
proc.stdin.close();assert proc.wait()==0
