// Frames depend only on lesson time and user input so pause, replay and video export agree.
window.drawTeachingScene=(frame,t,angle,control,{ctx:c,txt,line,dot,boxy})=>{
 const {kind,step:k,labels:L,source}=frame;
 const ink='#133451',teal='#087b70',mint='#41c6aa',blue='#387fe1',yellow='#ffbd48',coral='#eb654e',white='#ffffff',tau=Math.PI*2;
 const ease=n=>{n=Math.min(1,Math.max(n,0));return n*n*(3-2*n)};
 const u=control==null?ease(t*1.45):1,wave=Math.sin(t*tau),bob=wave*6;
 const label=(s,x,y,size=26,color=ink,max=260)=>txt(s,x,y,size,color,max);
 function path(points,fill,stroke,width=5){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
 }
 function oval(x,y,w,h,color,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,tau);c.fillStyle=color;c.fill()}
 function glow(x,y,r,color='#ffca47'){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color+'dc');g.addColorStop(1,color+'00');dot(x,y,r,g)
 }
 function arrow(x,y,X,Y,p=1){
  const a=Math.atan2(Y-y,X-x),dx=(X-x)*p,dy=(Y-y)*p;
  line(x,y,X,Y,'#a8d4d2',6);line(x,y,x+dx,y+dy,teal,6);
  c.save();c.translate(x+dx,y+dy);c.rotate(a);path([[-13,-11],[6,0],[-13,11]],teal);c.restore()
 }
 function icon(s,x,y,size){
  c.font=size+'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';c.textAlign='center';c.fillStyle=ink;c.fillText(s,x,y+size*.34)
 }
 function tag(j,x,y,selected=k){
  const active=j===selected;label(L[j],x,y,active?29:25,active?teal:ink);
  if(active)line(x-40,y+12,x+40,y+12,mint,5)
 }
 c.save();c.lineCap='round';c.lineJoin='round';
 c.beginPath();c.rect(0,63,960,287);c.clip();
 c.translate(0,10*(1-u));c.globalAlpha=.72+.28*ease(t*4);
 const focus=control??k;
 const icons={water:['🌞','☁️','🌧️'],chain:['🌿','🐇','🦊'],digestion:['🦷','🍲','🧬'],acid:['🍋','💧','🧼']};
 if(kind==='indicator'){
  // Two strips per tube: neutral water leaves both strips unchanged.
  for(let j=0;j<3;j++){
   const x=206+274*j,dip=ease(t*2.1-j*.09),level=195;
   if(j===k)glow(x,197,134);
   if(frame.labIcon)icon(frame.labIcon,x,frame.labIcon==='💧'?74+78*dip:99+bob,43);
   const glass=c.createLinearGradient(x-59,0,x+59,0);
   glass.addColorStop(0,'#80b9cc');glass.addColorStop(.27,'#e8ffff');glass.addColorStop(1,'#67afc0');
   c.fillStyle=glass;c.beginPath();c.roundRect(x-59,142,118,142,[6,6,46,46]);c.fill();
   c.fillStyle='#85d9ec';c.beginPath();c.roundRect(x-53,level,106,83,[0,0,42,42]);c.fill();
   oval(x,142,62,11,ink);oval(x,level,53,9,'#a7eaf4');
   for(const side of [-1,1]){
    const X=x+side*20,Y=73+dip*63,red='#d82754',blue='#2657df';
    boxy(X-12,Y,24,105,side<0?blue:red);
    if(j!==1&&Y+105>level)boxy(X-12,level,24,Y+105-level,j===0?red:blue)
   }
   line(x-43,160,x-43,230,'#ffffffb0',6);tag(j,x,320)
  }
 }else if(kind==='reveal'){
  c.shadowColor='#19355530';c.shadowBlur=13;
  boxy(342,91,419,185,white);if(k===0)line(385,236,385+325*u,236,'#9fbabf',4);c.shadowBlur=0;
  path([[726,91],[761,126],[726,126]],'#d2dfea');
  const spray=k===0?0:k===1?u:1;
  c.save();c.translate(190,166+6*wave);
  boxy(-36,16,82,88,teal);oval(5,17,41,14,mint);boxy(-14,-26,38,41,blue);
  boxy(-23,-40,101,22,ink);line(42,-18,61,7,ink,10);c.restore();
  if(k)for(let j=0;j<36;j++){
   const p=((j*.618+t*2)%1)*spray;
   dot(268+p*405,125+p*(65+72*Math.sin(j*2.7)),3+3*p,'#339ddca8')
  }
  c.save();c.beginPath();c.rect(344,96,(k===2?1:spray*.5)*418,178);c.clip();
  label(tr('Welcome!','स्वागत है!','ಸ್ವಾಗತ!','வரவேற்கிறோம்!'),555,200,52,'#71389e',350);c.restore();
  [210,480,738].forEach((x,j)=>tag(j,x,321))
 }else if(kind==='lines'){
  const curve=/curv/i.test(source),p=[[244,185,721,185],[480,266,480,87],[292,254,665,96]][k];
  for(let x=200;x<=760;x+=40)for(let y=89;y<286;y+=40)dot(x,y,3,'#b4d7d9');
  if(curve){
   c.beginPath();c.moveTo(245,130);
   for(let j=1;j<=80;j++){const r=u*j/80;c.lineTo(245+470*r,130+112*Math.sin(r*Math.PI))}
   c.lineWidth=10;c.strokeStyle=teal;c.stroke()
  }else arrow(...p,u);
  tag(k,480,318)
 }else if(kind==='growth'){
  for(let j=0;j<3;j++){
   const x=190+j*284,p=j<k?1:j===k?u:0;
   if(j===k)glow(x,180,125);
   oval(x,229,96,43,'#976239');oval(x,209,96,30,'#be8856');
   if(j>0)for(let sign of [-1,1])line(x,205,x+sign*34*p,206+44*p,'#fff2cc',6);
   oval(x,197,24,13,'#fdd479',-.33);
   if(j===2){
    line(x,190,x,190-64*p,teal,9);
    for(let sign of [-1,1])oval(x+sign*29*p,191-68*p,36*p,17*p,mint,-sign*.48)
   }
   if(j<2)arrow(x+102,175,x+178,175,k>j?1:u);
   tag(j,x,311)
  }
 }else if(icons[kind]||kind==='reaction'){
  const active=focus;
  for(let j=0;j<3;j++){
   const x=174+j*306,y=184,hot=j===active;
   if(hot)glow(x,y,125+bob);
   dot(x,y,86,hot?'#ffedbb':'#ffffff');
   if(j<2&&kind!=='acid')arrow(x+100,y,x+200,y,ease((t*3-j)*1.15));
   if(kind==='reaction'&&frame.diagram){
    const symbols=frame.diagram==='magnesium'?['Mg','🔥','MgO']:frame.diagram==='reaction'?['🔩','💧','🟤']:['①','②','③'];
    label(symbols[j],x,y+18+(hot?bob:0),56,ink,145)
   }else if(kind==='reaction'){
    // Two hydrogen pairs plus an oxygen pair regroup as two water molecules.
    for(const side of [-1,1]){
     const d=j===1?ease(t):j/2;
     const ox=x+side*(18+20*d);
     for(let h of [-1,1]){
      const hx=x+h*10+(side*38+h*14)*d,hy=y+side*(55-31*d);
      if(d>.65)line(ox,y,hx,hy,ink,4);
      dot(hx,hy,11,blue);label('H',hx,hy+5,13,white)
     }
     dot(ox,y,18,coral);label('O',ox,y+6,17,white)
    }
   }else if(kind==='digestion'&&j>0){
    if(j===1){
     line(x-17,y-55,x-17,y-9,coral,18);oval(x+6,y+6,40,51,'#fa9079',.65);
     for(let a=0;a<6;a++)dot(x+8+23*Math.cos(a+t*9),y+9+17*Math.sin(a+t*9),5,'#ac4736')
    }else{
     for(let a=0;a<5;a++){
      line(x-39,y-41+a*20,x+39,y-41+a*20,'#ec9274',15);
      if(a<4)line(x+(a%2?-39:39),y-41+a*20,x+(a%2?-39:39),y-21+a*20,'#ec9274',15)
     }
     for(let a=-1;a<=1;a++)dot(x+a*27,y-45-24*u,6,teal)
    }
   }else icon(icons[kind][j],x,y+(hot?bob:0),hot?102:81);
   if(kind==='water'){
    for(let n=0;n<4;n++){
     const px=x-45+n*30,py=(t*2+n*.23)%1;
     if(j===0){line(px,248,px+20,248,blue,6);dot(px,236-50*py,5,blue)}
     if(j===2)line(px,205+48*py,px-3,212+48*py,blue,4)
    }
   }
   tag(j,x,318,active)
  }
 }else if(kind==='plant'){
  const p=[[423,272],[531,105],[405,150]],a=control??k;
  oval(470,265,186,46,'#dfbf90');oval(470,247,186,28,'#b88a57');
  for(let j=-2;j<=2;j++)path([[469,233],[467+j*19,260],[472+j*31,294+5*Math.cos(j)]],null,'#fff1c9',7);
  path([[470,243],[465,165],[479,113],[520,103]],null,teal,10);
  for(let j of [-1,1]){
   const x=469+j*65,y=j===1?186:147;
   oval(x,y,75,29,j===1?'#20a674':'#68c35e',-j*.38+wave*.035);
   line(468,y+25,x+j*55,y-21,'#117658',3)
  }
  for(let j=0;j<9;j++)oval(527+26*Math.cos(j*tau/9),105+25*Math.sin(j*tau/9),13,20,yellow,j*tau/9);
  dot(527,105,23,'#754831');
  for(let j=0;j<9;j++)dot(527+(j%3-1)*11,105+(Math.floor(j/3)-1)*11,4,'#ffdb85');
  p.forEach(([x,y],j)=>{
   const right=j===1,tx=right?783:167;
   if(j===a)glow(x,y,62+bob);
   const start=tx+(right?-87:87);
   line(start,y,start+(x-start)*(j===a?.34+.66*u:1),y,j===a?teal:'#8bafad',4);
   dot(x,y,8,white);dot(x,y,5,teal);tag(j,tx,y+8,a)
  });
  for(let j=0;j<4;j++)dot(469,247-92*((t+j*.25)%1),4,'#86e4ff')
 }else if(kind==='circuit'){
  const on=k===2||k===1&&t>.33;
  const pts=[[221,112],[221,256],[727,256],[727,112],[568,112]];
  path(pts,null,ink,8);line(221,112,399,112,ink,8);
  line(399,112,568,112-(k===1?41*(1-ease(t*3)):on?0:41),teal,9);
  [399,568].forEach(x=>dot(x,112,10,ink));
  boxy(187,138,68,92,teal);boxy(187,138,68,27,yellow);label('+',221,159,23);label('−',221,214,26,white);
  if(on){glow(727,178,107+bob);for(let a=0;a<10;a++)dot(270+420*((t+a*.1)%1),256,5,yellow)}
  dot(727,173,48,on?'#ffcb4c':'#ccdae6');path([[707,204],[718,165],[735,194],[747,167]],null,ink,4);boxy(706,211,42,19,ink);
  [221,480,727].forEach((x,j)=>tag(j,x,316))
 }else if(kind==='ph'){
  const value=control??[2,7,12][k],x=95+55*value;
  for(let j=0;j<=14;j++){
   const a=95+j*55;
   boxy(a-25,156,50,65,'hsl('+(j*19)+' 68% 53%)');
   label(j,a,254,24)
  }
  const dx=control==null?480+(x-480)*u:x;
  glow(dx,129,55);dot(dx,110,27,ink);label(value,dx,119,25,white);
  path([[dx-10,139],[dx+10,139],[dx,153]],ink);
  [216,480,744].forEach((x,j)=>tag(j,x,310,value===7?1:value<7?0:2))
 }else if(kind==='fraction'){
  const m=source.match(/(\d+)\s*\/\s*(\d+)/);
  const den=m&&+m[2]<=16&&+m[2]>0&&+m[1]<=+m[2]?+m[2]:/half/i.test(source)?2:4;
  const num=control??(m&&+m[2]===den?+m[1]:1);
  const split=k===0&&control==null?1:den;
  for(let j=0;j<split;j++){
   c.beginPath();c.moveTo(333,200);c.arc(333,200,123,j*tau/split-tau/4,(j+1)*tau/split-tau/4);c.closePath();
   c.fillStyle=split===1?mint:j<num&&(control!=null||k===2&&j<=u*num)?blue:'#c6dfe9';c.fill();c.strokeStyle=white;c.lineWidth=5;c.stroke()
  }
  label(split===1?1:k===1&&control==null?den:num+' / '+den,656,204,66);tag(control==null?k:2,656,264)
 }else if(kind==='power'){
  const n=Number(source.match(/\b([2-5])\s*(?:[²³^]|to the power)/)?.[1]||3);
  const dim=control??k,w=135/n,h=w*.43,H=118/n;
  c.save();c.translate(355,dim===2?196:165);c.scale(.95+.05*Math.cos(angle),1);
  for(let z=0;z<(dim===2?n:1);z++)for(let j=0;j<(dim?n:1);j++)for(let i=0;i<n;i++){
   const x=(i-j)*w,y=(i+j)*h-z*H+(1-u)*z*19;
   const top=z===n-1||dim!==2;
   path([[x-w,y],[x,y+h],[x,y+h+H],[x-w,y+H]],'#17867f',white,2);
   path([[x+w,y],[x,y+h],[x,y+h+H],[x+w,y+H]],'#235d98',white,2);
   path([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],top?'#7ddbc7':mint,white,2)
  }
  c.restore();label([n,n+'² = '+n*n,n+'³ = '+n**3][dim],712,209,54);tag(dim,712,264,dim)
 }else if(kind==='number'){
  const m=source.match(/(-?\d+)\s*([+−-])\s*(\d+)/);
  const a=m?+m[1]:0,b=m?(m[2]==='+'?1:-1)*+m[3]:3;
  const min=Math.min(a,a+b)-1,span=Math.abs(b)+2,X=v=>106+748*(v-min)/span;
  line(88,218,872,218,ink);
  for(let j=0;j<=span;j+=Math.max(1,Math.ceil(span/10))){
   const x=X(min+j);line(x,205,x,230,ink,3);label(min+j,x,265,23,ink,65)
  }
  arrow(X(a),165,X(a+b),165,u);dot(X(a+b*u),218,12,coral);
  label(a+(b<0?' − ':' + ')+Math.abs(b)+' = '+(a+b),480,116,36)
 }else if(kind==='space'){
  const a=t*tau+angle;glow(230,187,138);dot(230,187,74,yellow);
  const x=593+42*Math.sin(a*.5),y=186+18*Math.cos(a);
  c.beginPath();c.ellipse(x,y,148,62,0,0,tau);c.strokeStyle='#9bb5cf';c.lineWidth=3;c.stroke();
  dot(x,y,48,blue);oval(x-16,y,17,30,mint,.45);oval(x+19,y-14,18,13,mint);
  dot(x+148*Math.cos(a),y+62*Math.sin(a),19,'#899bb6');
  [230,573,814].forEach((x,j)=>tag(j,x,317))
 }else{
  if(kind==='story'&&frame.motion==='read'){
   const history=/history|century|empire|kingdom|dynasty|battle|इतिहास|ಇತಿಹಾಸ|வரலாறு/i.test(source);
   const places=/mountain|map|river|journey|travel|country|नदी|ಪ್ರಯಾಣ|பயணம்/i.test(source);
   if(history||places){
    path([[126,110],[332,79],[578,116],[818,81],[818,276],[578,310],[332,271],[126,301]],'#ffe4ae','#cb9951',3);
    for(const x of [332,578])line(x,x===332?79:116,x,x===332?271:310,'#dda95e',4);
    const sites=[[224,208],[459,161],[697,219]];
    sites.forEach(([x,y],j)=>{
     if(j<2)arrow(x+51,y,sites[j+1][0]-50,sites[j+1][1],u);
     icon(history?['🏛️','📜','🏰'][j]:['⛰️','🌊','🏠'][j],x,y,54+12*(j===k?u:0))
    });
   }else{
    // An opening book and a moving lens draw attention to successive details.
    const left=157+105*(1-u);
    for(const side of [-1,1]){
     const x=480+side*(480-left);
     path([[480,122],[x,80],[x,273],[480,316]],white,teal,6);
     for(let j=0;j<5;j++)line(480+side*32,150+j*29,x-side*34,116+j*29,j===k?'#e39b21':'#abc8d7',9)
    }
    const x=252+380*u,y=135+29*k;
    line(x+42,y+42,x+109,y+107,ink,21);dot(x,y,64,blue);dot(x,y,53,'#ddfaff');
    icon(['🔍','💡','💬'][k],x,y,58)
   }
   label(L[k],480,339,23,ink,465);c.restore();return
  }
  // Jointed figure. Each action uses the same shoulder and hip anchors.
  const yoga=kind==='yoga',walk=frame.motion==='move'&&!yoga,read=frame.motion==='read'&&!yoga;
  const x=walk?210+235*u:340,y=169+(walk?Math.abs(bob):read?bob*.4:0);
  if(walk){for(let i=0;i<6;i++)oval(233+i*62,305+i%2*13,20,8,i<=u*6?teal:'#b7dbd2')}
  else if(frame.motion==='wave'){
   dot(728,135,38,'#99623f');oval(728,224,58,65,blue);
   for(const side of [-1,1])dot(728+side*12,135,4,ink);
   line(680,217,623+wave*19,125,blue,19);dot(623+wave*19,125,13,'#99623f');
   oval(728,281,87,12,'#89b4bf')
  }else if(yoga)glow(x,175,172)
  else{line(765,110,765,289,ink,10);line(721,148,792,148,coral,8)}
  oval(x,306,108,10,'#6aafa2');
  if(yoga)line(177,305,505,305,'#7e61ce',13);
  for(let side of [-1,1]){
   const foot=x+side*(24+(walk?wave*32:0));
   path([[x+side*14,y+61],[foot,y+97],[foot,295]],null,ink,17);line(foot,296,foot+12,296,'#f57648',13);
   const lift=yoga?[0,u,1-u][k]:read?0.63:frame.motion==='wave'&&side===1?0.85+wave*.11:walk?0.24+side*.15*wave:0.45;
   const a=.25+lift*2.65,ex=x+side*(21+39*Math.sin(a)),ey=y+40*Math.cos(a);
   const hx=read?x+side*33:ex+side*35*Math.sin(a),hy=read?y+25:ey+35*Math.cos(a);
   path([[x+side*23,y],[ex,ey],[hx,hy]],null,'#aa6346',13);dot(hx,hy,9,'#c98256')
  }
  path([[x-24,y-9],[x+24,y-9],[x+30,y+64],[x-30,y+64]],teal);
  dot(x,y-46,37,'#473147');dot(x,y-39,32,'#d99062');
  oval(x-7,y-65,33,14,'#473147',-.19);
  for(let s of [-1,1])dot(x+s*12,y-40,3,ink);
  c.beginPath();c.arc(x,y-32,10,.15,Math.PI-.15);c.lineWidth=3;c.strokeStyle=ink;c.stroke();
  if(read)for(let j of [-1,1])path([[x,y+12],[x+j*48,y],[x+j*48,y+46],[x,y+56]],'#fffaf0',blue,3);
  if(frame.motion==='ball'&&!yoga)dot(x+95+193*u,250-112*Math.sin(u*Math.PI),23,coral);
  const phrase=frame.phrase||L[k];
  const px=walk?623:frame.motion==='wave'?490:544;
  label(phrase,px,164,31,ink,222);line(px-66,182,px-66+132*u,182,yellow,7)
 }
 c.restore()
};
