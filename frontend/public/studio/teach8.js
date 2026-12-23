(()=>{
const norm=s=>s.toLowerCase().replace(/[^\p{L}\p{M}0-9]+/gu,' ').trim();
const hi=schoolData.books.find(b=>b.a===189);
function answer(el,n,lines,source){
 const [g,s,t]=n;el.lang=s==='Hindi'?'hi':'en';
 if(s==='Hindi')el.dataset.visual='Hindi '+t;
 output(el,t,lines,source||(s==='Hindi'?'कक्षा '+g+' · सरल अध्ययन सामग्री':'Study guide · Class '+g+' · '+s));return true
}
window.explain8=(el,q,b,row)=>{
 const n=newNotes[b?.ids?.[row]];if(!n)return false;
 let x=norm(q);
 if(b.authors&&/लेखक|कवि कौन|लेखिका|रचनाकार|किसने लिख|author|who wrote|writer|कवयित्री/.test(x))return answer(el,n,[n[2]+' के रचनाकार का नाम '+b.authors[row]+' है।',n[3].split('।')[0]+'।']);
 if(/^(सार बताइए|सार|सारांश|सरल शब्दों में समझाओ|पाठ समझाओ|मुख्य भाव|explain this chapter|summary|explain this lesson|summarize this chapter)$/.test(x))return answer(el,n,n.slice(3,5));
 if(/^(give an example|उदाहरण|उदाहरण दीजिए)$/.test(x))return answer(el,n,[n[4]]);
 if(x==='मुख्य प्रश्न'||x==='quiz question'||norm(n[5])===x)return answer(el,n,[n[5],n[6]]);
 if(b.authors){
 const tokens=x.split(' ').filter(z=>z.length>1&&!/^(क्या|कैसे|इस|हैं|है|का|के|की|को|पर|और|कौन|नाम|में|बताओ|बताइए|क्यों|थे|था|थी)$/.test(z));
 if(row===0&&/नाम|name/i.test(q)&&/बैल|bullock|oxen/.test(x))return answer(el,n,['दोनों बैलों के नाम हीरा और मोती हैं।',n[4]]);
 if(tokens.some(w=>norm(n.slice(2,7).join(' ')).split(' ').includes(w)))return answer(el,n,[n[3],n[4]],'इस पाठ से संबंधित अंश · '+b.authors[row]);
 }
 return false
};
window.find8=(el,q,scoped)=>{
 if(scoped||q.length>160)return false;
 const x=norm(q),matches=newNotes.filter(n=>{const s=norm(n[2]);return s.length>=6&&(' '+x+' ').includes(' '+s+' ')});
 if(!matches.length)return false;
 const n=matches.sort((a,b)=>b[2].length-a[2].length)[0];
 if(n[1]==='Hindi'&&hi.ids.includes(newNotes.indexOf(n))&&window.explain8(el,q,hi,hi.ids.indexOf(newNotes.indexOf(n))))return true;
 return answer(el,n,n.slice(3,5))
};
window.pi8=(el,q)=>{
 const x=q.toLowerCase();
 if(!(/π|पाई|ಪೈ|பை எண்|\bpi\b|\bpie\s+(?:number|value|formation|formula)|\b(?:number|value of)\s+pie\b/.test(x))||/\b(?:pie chart|apple pie|raspberry pi)\b/.test(x))return false;
 const r=x.match(/(?:radius|त्रिज्या|r)\s*(?:=|of|is|:)?\s*(\d+(?:\.\d+)?)/);
 const d=x.match(/(?:diameter|व्यास|d)\s*(?:=|of|is|:)?\s*(\d+(?:\.\d+)?)/);
 const diam=d?+d[1]:r?2*r[1]:10;
 if(!Number.isFinite(diam)||diam<=0||diam>1e6){el.textContent='Use a positive diameter up to 1,000,000.';return true}
 const c=+(Math.PI*diam).toPrecision(6),area=+(Math.PI*(diam/2)**2).toPrecision(6);
 el.dataset.visual='circle8|'+diam;
 const lines=[tr('Pi (π) is the distance around a circle divided by its diameter.','वृत्त की परिधि को उसके व्यास से भाग देने पर पाई मिलता है।','ವೃತ್ತದ ಸುತ್ತಳತೆಯನ್ನು ವ್ಯಾಸದಿಂದ ಭಾಗಿಸಿದರೆ ಪೈ ಸಿಗುತ್ತದೆ.','வட்டத்தின் சுற்றளவை விட்டத்தால் வகுத்தால் பை கிடைக்கும்.'),
 tr('Imagine rolling a round lid once along a line. Its centre travels one circumference.','गोल ढक्कन को एक बार पूरा घुमाओ। तय दूरी उसकी परिधि है।','ವೃತ್ತವನ್ನು ಒಂದು ಸುತ್ತು ಉರುಳಿಸಿ. ಅದು ಸಾಗಿದ ದೂರ ಅದರ ಸುತ್ತಳತೆ.','ஒரு வட்டத்தை ஒரு முறை உருட்டினால் அது செல்லும் தொலைவு அதன் சுற்றளவு.'),
 tr('Diameter','व्यास','ವ್ಯಾಸ','விட்டம்')+' = '+diam+'   •   '+tr('Circumference','परिधि','ಸುತ್ತಳತೆ','சுற்றளவு')+' ≈ '+c,
 c+' ÷ '+diam+' ≈ 3.14159',
 tr('Every circle gives the same ratio. The digits of π continue without repeating.','हर वृत्त में यह अनुपात समान है। पाई के दशमलव अंक बिना कोई क्रम दोहराए चलते हैं।','ಎಲ್ಲ ವೃತ್ತಗಳಲ್ಲೂ ಈ ಅನುಪಾತ ಒಂದೇ.','எல்லா வட்டங்களுக்கும் இந்த விகிதம் ஒன்றே.')];
 if(/area|क्षेत्रफल/.test(x))lines.splice(3,0,'A = π × '+diam/2+'² ≈ '+area);
 output(el,'π ≈ 3.14159',lines,'C = π × d   ·   d = 2r');return true
};
window.draw8=(key,i,scenes,u,{txt,line,dot,boxy,green,gold,ink,violet,ctx})=>{
 if(key.startsWith('circle8|')){
 const d=Number(key.split('|')[1]),r=85,y=183,dist=r*2*Math.PI,left=(960-dist)/2,x=left+(i===0?0:dist*u);
 line(left,268,left+dist,268,'#57669c',5);line(left,268,x,268,gold,8);
 ctx.strokeStyle=green;ctx.lineWidth=6;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();
 const t=Math.PI/2+(i===0?0:u*2*Math.PI);
 line(x-r,y,x+r,y,ink,3);dot(x,y,6,ink);dot(x+r*Math.cos(t),y+r*Math.sin(t),10,gold);
 txt('d = '+d,x,y-17,24,ink,148);txt('C ≈ '+Number((Math.PI*d).toPrecision(6)),480,325,28,gold);return true
 }
 if(/[\u0900-\u097f]/u.test(key)){
 const j=hi.rows.findIndex(([t])=>key.endsWith(t));
 const terms=j>=0?hi.terms[j].split(' • '):[scenes[i].split(' ').slice(0,4).join(' ')];
 const word=terms[Math.min(terms.length-1,Math.floor(i*terms.length/scenes.length))];
 const shade=[gold,green,'#ffb0d6'][i%3];
 txt(j>=0?hi.authors[j]:'हिन्दी',480,125,30,ink);
 txt(word,480,218-8*u,48+12*u,shade,780);
 line(480-164*u,243,480+164*u,243,shade,5);
 terms.forEach((w,k)=>txt(w,480+(k-(terms.length-1)/2)*281,318,27,word===w?shade:ink,255));return true
 }
 if(key.includes('Playing with Lines')){
 line(160,255,160,255-u*129,green);line(352,235,352+190*u,235,gold);line(642,252,642+151*u,252-u*138,violet);
 ['Standing','Sleeping','Slanting'].forEach((v,k)=>txt(v,160+280*k,308,29));return true
 }
 if(key.includes('Fun with Numbers')){
 for(let j=0;j<40;j++)dot(220+Math.floor(j/10)*177+(j%5)*29,145+(j%10>=5?36:0),11,j<30?green:j<36?gold:u>.65&&i>0?violet:'#455482');
 txt(i?'30 + 6 + 4 = 40':'3 tens + 6 ones = 36',480,280,32,ink);return true
 }
 return false
};
})();
