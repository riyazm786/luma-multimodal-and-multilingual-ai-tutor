function diagram(id,n,lang){
const sun='<g stroke="#edaa31" stroke-width="4" stroke-linecap="round">'+Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+')" d="M0 -40V-50"/>').join('')+'</g><circle r="32" fill="#ffbc3f"/><circle cx="-4" cy="-5" r="26" fill="#ffd057"/>';
const leaf='<path fill="url(#leaf)" d="M0 0Q-13 -68 98 -63Q87 21 0 0"/><path fill="#115f43" opacity=".26" d="M0 0Q42 -34 98 -63Q87 21 0 0"/><path d="M0 0Q36 -30 87 -56M25 -18L29 -41M41 -28L67 -26M56 -38L61 -53" fill="none" stroke="#cce78f" stroke-width="2" opacity=".76"/>';
const label=(x,y,t,highlight)=>'<g transform="translate('+x+' '+y+')"><rect x="-53" y="-16" width="106" height="32" rx="16" fill="'+(highlight?'#134e3c':'#fff')+'"/><text text-anchor="middle" y="5" font-size="15" font-weight="600" fill="'+(highlight?'white':'#24493b')+'">'+t+'</text></g>';
const flow=d=>'<path d="'+d+'" fill="none" stroke="#287560" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="6 6" marker-end="url(#tip)" class="pulse"/>';
const txt=(en,hi,kn,ta)=>[en,hi,kn,ta][lang];
let fig='<defs><linearGradient id="leaf" x2="0.25" y2="1"><stop stop-color="#90c949"/><stop offset="1" stop-color="#13885b"/></linearGradient><marker id="tip" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0 0L7 3L0 6Z" fill="#287560"/></marker></defs><circle fill="#fff" opacity=".44" cx="227" cy="200" r="162"/>';
if(id===0){
fig+='<g transform="translate(337 72)">'+sun+'</g><ellipse cx="215" cy="337" rx="144" ry="16" fill="#91cdac" opacity=".4"/><path d="M81 309Q95 273 154 271Q224 250 272 269Q333 270 348 309Q339 356 218 350Q95 350 81 309" fill="#976445"/><ellipse cx="214" cy="295" rx="133" ry="35" fill="#b87a50"/><g fill="#74482e"><ellipse cx="136" cy="289" rx="10" ry="4"/><ellipse cx="270" cy="310" rx="7" ry="3"/><ellipse cx="297" cy="289" rx="13" ry="5"/></g><path d="M213 277Q201 309 161 324M208 292L233 330M213 282Q225 304 273 295M210 300L207 333M197 304L164 301M234 299L257 315" stroke="#ffe0a1" stroke-width="4" stroke-linecap="round" fill="none"/><path d="M214 280Q199 204 224 100M209 240Q176 203 128 195M210 202Q255 171 296 169M213 164Q170 121 146 125" fill="none" stroke="#28784c" stroke-width="9" stroke-linecap="round"/>';
for(const [x,y,r,s,h] of [[210,228,5,-1.1,.95],[213,198,7,1.23,1.07],[214,160,5,-1,1],[218,132,-18,.9,1],[221,115,26,-.72,.83],[210,255,23,.72,.66]])fig+='<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+' '+h+')">'+leaf+'</g>';
fig+=flow('M294 100Q285 115 266 128')+flow('M62 167Q76 181 108 184')+flow('M305 213Q369 218 366 172')+flow('M97 322Q122 323 152 315');
fig+=label(345,28,txt('Sunlight','धूप','ಬೆಳಕು','ஒளி'),n===0)+label(66,140,'CO₂',n===1)+label(368,147,'O₂',n===2)+label(65,302,txt('Water','पानी','ನೀರು','நீர்'),n===1);
}else if(id===1){
fig+='<g transform="translate(106 91)">'+sun+'</g><path fill="#72ac8b" d="M36 298L167 169L225 223L312 122L423 298Z"/><path d="M268 171L312 122L351 185L322 168L305 180L297 163Z" fill="#fff"/><path fill="#409ec7" d="M32 294Q140 270 213 294T418 294Q371 357 226 357T32 294"/><path stroke="#a6e2f6" stroke-width="5" d="M156 319h64m17 10h54M94 304h32"/><rect x="195" y="80" width="171" height="47" rx="22" fill="white"/><circle fill="white" cx="246" cy="79" r="36"/><circle fill="white" cx="297" cy="79" r="46"/>'+flow('M93 267Q43 168 183 97')+flow('M350 140Q400 190 373 278')+label(220,309,txt('Water','पानी','ನೀರು','நீர்'),n===0)+label(276,86,txt('Clouds','बादल','ಮೋಡ','மேகம்'),n===1)+label(362,209,txt('Rain','वर्षा','ಮಳೆ','மழை'),n===2);
}else if(id===2){
fig+='<circle cx="222" cy="179" r="130" fill="#d59443"/><circle cx="222" cy="179" r="119" fill="#ffe29e"/>'+(n?'<path fill="#ee8440" d="M222 179V60A119 119 0 0 1 '+(n===1?'341 179':'222 298')+'Z"/>':'')+'<path stroke="#fff" stroke-width="6" d="M222 48V310M92 179H352"/>'+label(222,342,['1','1 / 4','2 / 4 = 1 / 2'][n],true)
}else if(id===3){
fig+='<circle fill="#183957" cx="226" cy="197" r="170"/><g transform="translate(226 182) scale(.72)">'+sun+'</g>';
for(let i=0;i<3;i++)fig+='<ellipse cx="226" cy="182" rx="'+(55+i*48)+'" ry="'+(51+i*36)+'" stroke="#d8e6f9" opacity=".58" fill="none"/>';
fig+='<circle cx="281" cy="182" r="9" fill="#e9ccc2"/><circle cx="123" cy="182" r="15" fill="#e98440"/><circle cx="226" cy="305" r="21" fill="#5ab8ef"/><path d="M210 293L232 285L244 300L230 304L218 319Z" fill="#65c37e"/>'+label(...[[226,96,txt('Sun','सूर्य','ಸೂರ್ಯ','சூரியன்')],[226,349,txt('Earth','पृथ्वी','ಭೂಮಿ','பூமி')],[335,148,txt('Mercury','बुध','ಬುಧ','புதன்')]][n],true)
}else{
let mag=(x,y,rev)=>'<g transform="translate('+x+' '+y+')"><rect fill="#c95348" width="150" height="72" rx="8"/><path d="M'+(rev?75:0)+' 0h75v72h-75Z" fill="#3376b3"/><text x="26" y="46" font-size="30" font-weight="bold" fill="white">'+(rev?'N':'S')+'</text><text x="102" y="46" font-size="30" font-weight="bold" fill="white">'+(rev?'S':'N')+'</text></g>';
fig+=mag(n?33:150,149,false)+(n?mag(265,149,n===2):'')+(n===2?flow('M179 121H72')+flow('M270 121H377'):n?flow('M76 121H174')+flow('M375 121H275'):'')+label(223,264,[txt('Poles','ध्रुव','ಧ್ರುವ','துருவம்'),txt('Attract','आकर्षण','ಆಕರ್ಷಣೆ','ஈர்ப்பு'),txt('Repel','प्रतिकर्षण','ವಿಕರ್ಷಣೆ','விலக்கு')][n],true)
}
const particles=(count,x,y,color,cls)=>Array.from({length:count},(_,i)=>'<circle class="'+cls+'" cx="'+(x+i*13)+'" cy="'+(y+(i%3)*9)+'" r="'+(4+i%3)+'" fill="'+color+'" style="animation-delay:-'+(i*.31)+'s"/>').join('');
if(id===1)fig+=n===0?particles(5,85,265,'#359dc3','updrop'):n===1?particles(7,228,114,'#87c5ed','updrop'):particles(8,223,136,'#267ab8','raindrop');
if(id===0)fig+=n===2?particles(3,305,181,'#2f92b3','updrop'):n===1?particles(3,167,311,'#287ca6','updrop'):particles(3,300,96,'#e7a222','sunbeam');
if(id===3)fig=fig.replace('<circle cx="281"', '<circle class="orbit" cx="281"');
if(id===2)fig=fig.replace('fill="#ee8440"', 'class="portion" fill="#ee8440"');
if(id===4&&n){let i=0;fig=fig.replace(/<rect fill="#c95348"[^>]*>.*?<\/g>/g,m=>'<g class="mag'+(i++)+' step'+n+'">'+m.slice(0,-4)+'</g></g>')}
return '<svg viewBox="0 0 450 382" role="img" aria-label="'+lessons[id].l[lang][n+1]+'">'+fig+'</svg>'}

