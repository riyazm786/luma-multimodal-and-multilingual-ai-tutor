// Orthographic projection. Rotate points about the vertical axis, tilt the camera,
// then paint back to front. Canvas also works on devices without WebGL.
window.drawChapter=(lesson,index,u,angle,{ctx,txt,line,dot,green,gold,ink,violet})=>{
 const yaw=angle+(u-1)*.48,focus=Math.min(2,Math.floor(index*3/lesson.lines.length));
 const project=(x,y,z)=>{
  const d=x*Math.sin(yaw)+z*Math.cos(yaw);
  return [x*Math.cos(yaw)-z*Math.sin(yaw),y*.94+d*.34,d*.94-y*.34]
 };
 function oval(x,y,w,h,c,r=0){
  ctx.beginPath();ctx.ellipse(x,y,w,h,r,0,Math.PI*2);ctx.fillStyle=c;ctx.fill()
 }
 function ball(x,y,r,c){
  const paint=ctx.createRadialGradient(x-r*.37,y-r*.45,r*.05,x,y,r);
  paint.addColorStop(0,'#fffce2');paint.addColorStop(.32,c);paint.addColorStop(1,'#102744');
  dot(x,y,r,paint)
 }
 function plate(x,y,r){
  oval(x,y+10,r+9,28,'#0e1e3b');oval(x,y+4,r,26,'#8fb3d6');
  oval(x,y,r,25,'#e6f4ff');oval(x,y,r*.8,18,'#b9d5e5')
 }
 function food(k){
  plate(0,45,87);
  if(k===0){
   ctx.rotate(-.48+.32*Math.sin(yaw));
   for(let j=-1;j<=1;j++)oval(j*13,-62,9,27,'#82d949',j*.49);
   for(let j=0;j<=55;j++){
    const r=29*(1-j/58)**.74,y=-44+1.85*j;
    const g=ctx.createLinearGradient(-r,0,r,0);g.addColorStop(0,'#d45418');g.addColorStop(.42,'#ffb535');g.addColorStop(1,'#dc5114');
    oval(0,y,r,5,g);if(j%12===7)line(-r*.75,y,0,y+2,'#de681f',2)
   }
  }else if(k===1){
   const seeds=Array.from({length:7},(_,j)=>project(39*Math.cos(j*2.4),j<4?14:-14,32*Math.sin(j*2.4)));
   seeds.sort((a,b)=>a[2]-b[2]).forEach(([x,y,z])=>ball(x,y,23+z*.08,'#a5df4e'))
  }else{
   for(const j of [-1,1,0]){
    ctx.save();ctx.translate(0,40);ctx.rotate(j*.76+Math.sin(yaw)*.3);
    const w=29+7*Math.cos(yaw+j);
    oval(0,-62,w,50,j?'#349f6d':'#63ca72');
    line(0,0,0,-103,'#cbef9f',4);
    for(let y=-30;y>=-78;y-=15)for(const d of [-1,1])line(0,y,d*w*.72,y-15,'#b9e796',2);
    ctx.restore()
   }
  }
 }
 function flask(k){
  const c=['#ff8977','#61debc','#99afff'][k],h=25+u*37;
  oval(0,57,71,14,'#112540');
  ctx.fillStyle='#cdeaff2b';ctx.strokeStyle='#d4eeff';ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(-50,-69);ctx.lineTo(-50,43);ctx.bezierCurveTo(-50,65,50,65,50,43);ctx.lineTo(50,-69);ctx.stroke();ctx.fill();
  oval(0,-69,51,12,'#bbdcff55');
  const g=ctx.createLinearGradient(-47,0,47,0);g.addColorStop(0,c);g.addColorStop(1,'#253c68');
  ctx.fillStyle=g;ctx.fillRect(-47,43-h,94,h);oval(0,43,47,12,g);oval(0,43-h,47,10,c);
  for(let j=0;j<4;j++)line(29,-42+j*19,44,-42+j*19,ink,2);
  const x=34*Math.sin(yaw-.9);line(x,-57,x,40,'#ffffff88',6);
  txt([3,7,9][k],0,24,30,'#fff')
 }
 if(lesson.kind==='carbon'){
  const atoms=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(([x,y,z])=>project(x*83,y*73,z*83)).sort((a,b)=>a[2]-b[2]);
  function hydrogen([x,y,z]){
   const r=23+z*.05;
   line(480,195,480+x,195+y,'#afc6ef',10);
   ball(480+x,195+y,r,green);txt('H',480+x,202+y,20,'#102744')
  }
  atoms.filter(v=>v[2]<0).forEach(hydrogen);
  ball(480,195,41,violet);txt('C',480,205,32,ink);
  atoms.filter(v=>v[2]>=0).forEach(hydrogen);
  lesson.labels.forEach((label,k)=>txt(label,166,143+k*55,25,k===focus?gold:ink,244));
  txt('CH₄',771,211,48,green);return
 }
 if(lesson.kind==='map'){
  // Project a three-node concept model. Each node carries a lesson label.
  const nodes=lesson.labels.map((s,k)=>{
   const a=k*2*Math.PI/3+yaw*.7;
   return {x:480+275*Math.sin(a),y:182+68*Math.cos(a),z:Math.cos(a),s,k}
  });
  for(const n of nodes)line(480,184,n.x,n.y,'#8b9aca',4);
  ball(480,184,23,green);
  for(const {x,y,z,s,k} of nodes.sort((a,b)=>a.z-b.z)){
   const r=29+z*6+(focus===k?10:0);
   ball(x,y,r,[green,gold,violet][k]);txt(k+1,x,y+9,24,'#132440');
   txt(s,x,y+r+29,23,ink,235)
  }
  return
 }
 for(let k=0;k<3;k++){
  const x=185+295*k;
  ctx.save();ctx.translate(x,193);const scale=k===focus?1.12:.88;ctx.scale(scale,scale);
  if(lesson.kind==='food')food(k);else flask(k);
  ctx.restore();txt(lesson.labels[k],x,322,28,k===focus?gold:ink,258)
 }
};
