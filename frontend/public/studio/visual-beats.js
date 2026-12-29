// Sentence boundaries are shared by chapter, pasted text and page playback.
(()=>{
const initials=/^(?:\p{L}|\d{1,3}|[ivxlcdm]+|mr|mrs|ms|dr|rev|hon|gen|dept|approx|vs|p|pp|incl|est|st|prof|sr|jr|etc|no|fig|eq|ex|ch|vol|e\.g|i\.e|[a-z](?:\.[a-z])+)\.$/iu;
const marker=/^(?:(?:[A-Z]|\d{1,3})[.)]|\((?:[A-Z]|\d{1,3})\))$/i;
const meaningful=s=>/\d\s*(?:[²³]|[+−\-=/×^]\s*\d)/.test(s)||
 (s.match(/\p{L}/gu)||[]).length>1&&s.split(/\s+/).some(w=>!initials.test(w)&&!marker.test(w)&&/\p{L}/u.test(w));
window.teachingBeats=(lines,single=false)=>{
 const sentences=[];
 let row='';
 for(const input of lines){
 const words=String(input).replace(/\(?\b(?:fig(?:ure)?|eq|table)\.?\s*\d+(?:\.\d+)*(?:\([a-z]\))?\)?(?=\s|[.,:;)]|$)/gi,'').replace(/^\s*[:;,.)\s]+/,'').trim().replace(/^([A-Z]|\d+)\s+([.)])/, '$1$2').split(/\s+/);
 for(const word of words){
  if(marker.test(word)&&(!row||!meaningful(row)))continue;
  row+=(row?' ':'')+word;
  if(/[.!?।]["”’)]?$/.test(word)&&!initials.test(word)&&meaningful(row)){
   sentences.push(row);row=''
  }
 }
 if(meaningful(row)&&!initials.test(row.split(' ').at(-1))){sentences.push(row);row=''}
 else if(row&&!meaningful(row)&&!initials.test(row))row=''
 }
 if(meaningful(row))sentences.push(row);
 if(single)return sentences;
 // A short lead-in and its explanation belong together.
 return sentences.reduce((out,s,i)=>{
  if(i&&out.at(-1)===sentences[i-1]&&short(out.at(-1)+' '+s)&&out.at(-1).split(' ').length<5&&s.split(' ').length<=9)
   out[out.length-1]+=' '+s;
  else out.push(s);
  return out
 },[])
};
const packs={
indicator:[
'Litmus test|Acid|Neutral|Base|Acid turns blue litmus red.|In neutral water, both strips keep their colours.|A base turns red litmus blue.',
'लिटमस परीक्षण|अम्ल|उदासीन|क्षार|अम्ल नीले लिटमस को लाल करता है।|उदासीन पानी में दोनों रंग नहीं बदलते।|क्षार लाल लिटमस को नीला करता है।',
'ಲಿಟ್ಮಸ್ ಪರೀಕ್ಷೆ|ಆಮ್ಲ|ತಟಸ್ಥ|ಪ್ರತ್ಯಾಮ್ಲ|ಆಮ್ಲ ನೀಲಿ ಲಿಟ್ಮಸ್ ಅನ್ನು ಕೆಂಪಾಗಿಸುತ್ತದೆ.|ತಟಸ್ಥ ನೀರಿನಲ್ಲಿ ಎರಡೂ ಬಣ್ಣಗಳು ಹಾಗೆಯೇ ಉಳಿಯುತ್ತವೆ.|ಪ್ರತ್ಯಾಮ್ಲ ಕೆಂಪು ಲಿಟ್ಮಸ್ ಅನ್ನು ನೀಲಿಯಾಗಿಸುತ್ತದೆ.',
'லிட்மஸ் சோதனை|அமிலம்|நடுநிலை|காரம்|அமிலம் நீல லிட்மஸைச் சிவப்பாக்கும்.|நடுநிலை நீரில் இரு நிறங்களும் மாறாது.|காரம் சிவப்பு லிட்மஸை நீலமாக்கும்.'],
reveal:[
'Hidden message|Paper|Spray|Message|The sheet looks blank at first.|A fine spray lands on the sheet.|A colour change reveals the hidden message.',
'छिपा संदेश|कागज़|फुहार|संदेश|पहले कागज़ खाली दिखता है।|कागज़ पर छोटी बूँदें पड़ती हैं।|रंग बदलने से छिपा संदेश दिखता है।',
'ಗುಪ್ತ ಸಂದೇಶ|ಕಾಗದ|ಸಿಂಪಡಣೆ|ಸಂದೇಶ|ಮೊದಲು ಕಾಗದ ಖಾಲಿಯಾಗಿ ಕಾಣುತ್ತದೆ.|ಕಾಗದದ ಮೇಲೆ ಸಣ್ಣ ಹನಿಗಳು ಬೀಳುತ್ತವೆ.|ಬಣ್ಣ ಬದಲಾದಾಗ ಗುಪ್ತ ಸಂದೇಶ ಕಾಣುತ್ತದೆ.',
'மறைந்த செய்தி|காகிதம்|தெளிப்பு|செய்தி|முதலில் காகிதம் வெறுமையாகத் தெரிகிறது.|சிறு துளிகள் காகிதத்தில் விழுகின்றன.|நிறம் மாறும்போது மறைந்த செய்தி தெரிகிறது.'],
growth:[
'Germination|Seed|Root|Shoot|A seed takes in water.|A tiny root grows down.|A shoot grows up towards light.',
'अंकुरण|बीज|जड़|अंकुर|बीज पानी सोखता है।|छोटी जड़ नीचे बढ़ती है।|अंकुर रोशनी की ओर बढ़ता है।',
'ಮೊಳಕೆ|ಬೀಜ|ಬೇರು|ಚಿಗುರು|ಬೀಜ ನೀರನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತದೆ.|ಬೇರು ಕೆಳಕ್ಕೆ ಬೆಳೆಯುತ್ತದೆ.|ಚಿಗುರು ಬೆಳಕಿನ ಕಡೆಗೆ ಬೆಳೆಯುತ್ತದೆ.',
'முளைத்தல்|விதை|வேர்|தளிர்|விதை நீரை உறிஞ்சுகிறது.|சிறிய வேர் கீழே வளர்கிறது.|தளிர் ஒளியை நோக்கி வளர்கிறது.'],
lines:[
'Line directions|Horizontal|Vertical|Slanting|A horizontal line runs across.|A vertical line goes up or down.|A slanting line goes diagonally.',
'रेखाएँ|क्षैतिज|खड़ी|तिरछी|क्षैतिज रेखा आड़ी होती है।|खड़ी रेखा ऊपर या नीचे जाती है।|तिरछी रेखा ढलान बनाती है।',
'ಗೆರೆಗಳು|ಅಡ್ಡ|ಲಂಬ|ಓರೆ|ಅಡ್ಡ ಗೆರೆ ಬದಿಗೆ ಸಾಗುತ್ತದೆ.|ಲಂಬ ಗೆರೆ ಮೇಲಕ್ಕೆ ಅಥವಾ ಕೆಳಕ್ಕೆ ಸಾಗುತ್ತದೆ.|ಓರೆ ಗೆರೆ ಕರ್ಣವಾಗಿ ಸಾಗುತ್ತದೆ.',
'கோடுகள்|கிடைமட்டம்|செங்குத்து|சாய்வு|கிடைமட்டக் கோடு குறுக்கே செல்கிறது.|செங்குத்துக் கோடு மேலே அல்லது கீழே செல்கிறது.|சாய்வுக் கோடு சாய்ந்து செல்கிறது.'],
water:[
'Water cycle|Evaporation|Condensation|Rain|Sunlight warms water and turns it into vapour.|Cooling vapour forms tiny droplets in clouds.|Heavy droplets fall back to Earth as rain.',
'जल चक्र|वाष्पीकरण|संघनन|वर्षा|सूरज की गर्मी पानी को भाप बनाती है।|ठंडी भाप से बादलों में छोटी बूँदें बनती हैं।|भारी बूँदें बारिश बनकर धरती पर गिरती हैं।',
'ಜಲಚಕ್ರ|ಆವಿಯಾಗುವಿಕೆ|ಘನೀಕರಣ|ಮಳೆ|ಸೂರ್ಯನ ಶಾಖದಿಂದ ನೀರು ಆವಿಯಾಗುತ್ತದೆ.|ಆವಿ ತಣ್ಣಗಾಗಿ ಮೋಡಗಳಲ್ಲಿ ಸಣ್ಣ ಹನಿಗಳಾಗುತ್ತದೆ.|ಭಾರವಾದ ಹನಿಗಳು ಮಳೆಯಾಗಿ ಭೂಮಿಗೆ ಬೀಳುತ್ತವೆ.',
'நீர்ச் சுழற்சி|ஆவியாதல்|நீர்த்துளிகள்|மழை|சூரிய வெப்பத்தில் நீர் ஆவியாகிறது.|நீராவி குளிர்ந்து மேகத்தில் சிறு துளிகளாகிறது.|கனமான துளிகள் மழையாகப் பூமியில் விழுகின்றன.'],
chain:[
'Food chain|Grass|Rabbit|Fox|Grass uses sunlight to make food.|A rabbit gets energy by eating grass.|A fox gets energy by eating the rabbit.',
'खाद्य शृंखला|घास|खरगोश|लोमड़ी|घास धूप से भोजन बनाती है।|खरगोश को घास खाने से ऊर्जा मिलती है।|लोमड़ी को खरगोश खाने से ऊर्जा मिलती है।',
'ಆಹಾರ ಸರಪಳಿ|ಹುಲ್ಲು|ಮೊಲ|ನರಿ|ಹುಲ್ಲು ಸೂರ್ಯನ ಬೆಳಕಿನಿಂದ ಆಹಾರ ತಯಾರಿಸುತ್ತದೆ.|ಮೊಲವು ಹುಲ್ಲನ್ನು ತಿಂದು ಶಕ್ತಿ ಪಡೆಯುತ್ತದೆ.|ನರಿ ಮೊಲವನ್ನು ತಿಂದು ಶಕ್ತಿ ಪಡೆಯುತ್ತದೆ.',
'உணவுச் சங்கிலி|புல்|முயல்|நரி|புல் சூரிய ஒளியில் உணவு தயாரிக்கிறது.|முயல் புல்லைத் தின்று ஆற்றல் பெறுகிறது.|நரி முயலைத் தின்று ஆற்றல் பெறுகிறது.'],
digestion:[
'Digestion|Mouth|Stomach|Small intestine|Teeth break food into smaller pieces.|The stomach mixes food with digestive juices.|The small intestine absorbs nutrients from food.',
'पाचन|मुँह|पेट|छोटी आँत|दाँत भोजन को छोटे टुकड़ों में तोड़ते हैं।|पेट में भोजन पाचक रसों से मिलता है।|छोटी आँत भोजन से पोषक तत्व लेती है।',
'ಜೀರ್ಣಕ್ರಿಯೆ|ಬಾಯಿ|ಹೊಟ್ಟೆ|ಸಣ್ಣ ಕರುಳು|ಹಲ್ಲುಗಳು ಆಹಾರವನ್ನು ಸಣ್ಣ ತುಂಡುಗಳಾಗಿ ಮಾಡುತ್ತವೆ.|ಹೊಟ್ಟೆಯಲ್ಲಿ ಆಹಾರ ಜೀರ್ಣರಸದೊಂದಿಗೆ ಬೆರೆಯುತ್ತದೆ.|ಸಣ್ಣ ಕರುಳು ಪೋಷಕಾಂಶಗಳನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತದೆ.',
'செரிமானம்|வாய்|வயிறு|சிறுகுடல்|பற்கள் உணவைச் சிறு துண்டுகளாக உடைக்கின்றன.|வயிற்றில் உணவு செரிமானச் சாறுகளுடன் கலக்கிறது.|சிறுகுடல் உணவிலிருந்து சத்துகளை உறிஞ்சுகிறது.'],
reaction:[
'Chemical reaction|Reactants|Rearrange|Product|Hydrogen and oxygen start as separate molecules.|The atoms rearrange into new groups.|Each water molecule contains two hydrogen atoms and one oxygen atom.',
'रासायनिक अभिक्रिया|अभिकारक|बदलाव|उत्पाद|हाइड्रोजन और ऑक्सीजन के अणु अलग हैं।|परमाणु नए समूह बनाते हैं।|पानी में दो हाइड्रोजन और एक ऑक्सीजन परमाणु होते हैं।',
'ರಾಸಾಯನಿಕ ಕ್ರಿಯೆ|ಆರಂಭ|ಬದಲಾವಣೆ|ಉತ್ಪನ್ನ|ಹೈಡ್ರೋಜನ್ ಮತ್ತು ಆಮ್ಲಜನಕ ಅಣುಗಳು ಪ್ರತ್ಯೇಕವಾಗಿವೆ.|ಪರಮಾಣುಗಳು ಹೊಸ ಗುಂಪುಗಳನ್ನು ರಚಿಸುತ್ತವೆ.|ನೀರಿನ ಅಣುವಿನಲ್ಲಿ ಎರಡು ಹೈಡ್ರೋಜನ್ ಮತ್ತು ಒಂದು ಆಮ್ಲಜನಕ ಪರಮಾಣು ಇರುತ್ತವೆ.',
'வேதிவினை|தொடக்கம்|மாற்றம்|விளைபொருள்|ஹைட்ரஜனும் ஆக்சிஜனும் தனி மூலக்கூறுகளாக உள்ளன.|அணுக்கள் புதிய குழுக்களாக மாறுகின்றன.|நீரில் இரண்டு ஹைட்ரஜன் அணுக்களும் ஓர் ஆக்சிஜன் அணுவும் உள்ளன.'],
plant:[
'Plant parts|Roots|Seeds|Leaves|Roots take up water from the soil.|A seed can grow into a new plant.|Green leaves use sunlight to make food.',
'पौधे के भाग|जड़ें|बीज|पत्तियाँ|जड़ें मिट्टी से पानी सोखती हैं।|बीज से नया पौधा उग सकता है।|हरी पत्तियाँ धूप से भोजन बनाती हैं।',
'ಸಸ್ಯದ ಭಾಗಗಳು|ಬೇರುಗಳು|ಬೀಜಗಳು|ಎಲೆಗಳು|ಬೇರುಗಳು ಮಣ್ಣಿನಿಂದ ನೀರನ್ನು ಹೀರಿಕೊಳ್ಳುತ್ತವೆ.|ಬೀಜದಿಂದ ಹೊಸ ಸಸ್ಯ ಬೆಳೆಯಬಹುದು.|ಹಸಿರು ಎಲೆಗಳು ಬೆಳಕಿನಿಂದ ಆಹಾರ ತಯಾರಿಸುತ್ತವೆ.',
'தாவரத்தின் பாகங்கள்|வேர்கள்|விதைகள்|இலைகள்|வேர்கள் மண்ணிலிருந்து நீரை உறிஞ்சுகின்றன.|விதையிலிருந்து புதிய செடி வளரலாம்.|பச்சை இலைகள் சூரிய ஒளியில் உணவு தயாரிக்கின்றன.'],
acid:[
'Acids and bases|Lemon|Water|Soap|Lemon juice is acidic.|Pure water is neutral at room temperature.|Soap solution is usually basic.',
'अम्ल और क्षार|नींबू|पानी|साबुन|नींबू का रस अम्लीय है।|कमरे के तापमान पर शुद्ध पानी उदासीन है।|साबुन का घोल आमतौर पर क्षारीय होता है।',
'ಆಮ್ಲ ಮತ್ತು ಪ್ರತ್ಯಾಮ್ಲ|ನಿಂಬೆ|ನೀರು|ಸಾಬೂನು|ನಿಂಬೆ ರಸ ಆಮ್ಲೀಯವಾಗಿದೆ.|ಕೊಠಡಿಯ ಉಷ್ಣತೆಯಲ್ಲಿ ಶುದ್ಧ ನೀರು ತಟಸ್ಥವಾಗಿದೆ.|ಸಾಬೂನಿನ ದ್ರಾವಣ ಸಾಮಾನ್ಯವಾಗಿ ಕ್ಷಾರೀಯವಾಗಿದೆ.',
'அமிலமும் காரமும்|எலுமிச்சை|நீர்|சோப்பு|எலுமிச்சைச் சாறு அமிலத்தன்மை கொண்டது.|அறை வெப்பநிலையில் தூய நீர் நடுநிலையானது.|சோப்புக் கரைசல் பொதுவாகக் காரத்தன்மை கொண்டது.'],
ph:[
'pH scale|Acidic|Neutral|Basic|Values below seven are acidic.|Seven is neutral at room temperature.|Values above seven are basic.',
'pH पैमाना|अम्लीय|उदासीन|क्षारीय|सात से कम मान अम्लीय हैं।|कमरे के तापमान पर सात उदासीन है।|सात से अधिक मान क्षारीय हैं।',
'pH ಮಾಪಕ|ಆಮ್ಲೀಯ|ತಟಸ್ಥ|ಕ್ಷಾರೀಯ|ಏಳಕ್ಕಿಂತ ಕಡಿಮೆ ಮೌಲ್ಯ ಆಮ್ಲೀಯವಾಗಿದೆ.|ಕೊಠಡಿಯ ಉಷ್ಣತೆಯಲ್ಲಿ ಏಳು ತಟಸ್ಥವಾಗಿದೆ.|ಏಳಕ್ಕಿಂತ ಹೆಚ್ಚು ಮೌಲ್ಯ ಕ್ಷಾರೀಯವಾಗಿದೆ.',
'pH அளவுகோல்|அமிலம்|நடுநிலை|காரம்|ஏழுக்குக் குறைவான மதிப்பு அமிலத்தன்மை காட்டும்.|அறை வெப்பநிலையில் ஏழு நடுநிலையானது.|ஏழைவிட அதிகமான மதிப்பு காரத்தன்மை காட்டும்.'],
circuit:[
'Electric circuit|Cell|Switch|Bulb|A cell supplies energy to the circuit.|Closing the switch completes the path.|Current flows through the bulb and it lights up.',
'विद्युत परिपथ|सेल|स्विच|बल्ब|सेल परिपथ को ऊर्जा देता है।|स्विच बंद करने पर रास्ता पूरा होता है।|धारा बहती है और बल्ब जल उठता है।',
'ವಿದ್ಯುತ್ ಮಂಡಲ|ಕೋಶ|ಸ್ವಿಚ್|ಬಲ್ಬ್|ಕೋಶವು ಮಂಡಲಕ್ಕೆ ಶಕ್ತಿ ನೀಡುತ್ತದೆ.|ಸ್ವಿಚ್ ಮುಚ್ಚಿದಾಗ ವಿದ್ಯುತ್ ಮಾರ್ಗ ಪೂರ್ಣವಾಗುತ್ತದೆ.|ವಿದ್ಯುತ್ ಹರಿದು ಬಲ್ಬ್ ಬೆಳಗುತ್ತದೆ.',
'மின்சுற்று|மின்கலம்|விசை|விளக்கு|மின்கலம் மின்சுற்றுக்கு ஆற்றல் அளிக்கிறது.|விசையை மூடும்போது பாதை முழுமையாகிறது.|மின்னோட்டம் பாய்ந்து விளக்கு எரிகிறது.'],
fraction:[
'Fractions|Whole|Equal parts|Selected parts|Start with one whole circle.|Divide it into equal parts.|The shaded parts show the fraction.',
'भिन्न|पूरा|बराबर भाग|चुने हुए भाग|एक पूरे गोले से शुरू करें।|इसे बराबर भागों में बाँटें।|रंगे हुए भाग भिन्न दिखाते हैं।',
'ಭಿನ್ನರಾಶಿ|ಪೂರ್ಣ|ಸಮ ಭಾಗಗಳು|ಆಯ್ದ ಭಾಗಗಳು|ಒಂದು ಪೂರ್ಣ ವೃತ್ತದಿಂದ ಪ್ರಾರಂಭಿಸಿ.|ಅದನ್ನು ಸಮ ಭಾಗಗಳಾಗಿ ವಿಂಗಡಿಸಿ.|ಬಣ್ಣದ ಭಾಗಗಳು ಭಿನ್ನರಾಶಿಯನ್ನು ತೋರಿಸುತ್ತವೆ.',
'பின்னங்கள்|முழுமை|சம பாகங்கள்|தேர்ந்த பாகங்கள்|ஒரு முழு வட்டத்துடன் தொடங்குங்கள்.|அதைச் சம பாகங்களாகப் பிரியுங்கள்.|நிறமிட்ட பாகங்கள் பின்னத்தைக் காட்டுகின்றன.'],
power:[
'Powers|Side|Square|Cube|Count the units along one side.|Equal rows and columns form a square.|Stack equal square layers to make a cube.',
'घात|भुजा|वर्ग|घन|एक भुजा की इकाइयाँ गिनें।|बराबर पंक्तियाँ और स्तंभ मिलकर वर्ग बनाते हैं।|वर्गों की बराबर परतें रखकर घन बनाएँ।',
'ಘಾತಗಳು|ಬದಿ|ವರ್ಗ|ಘನ|ಒಂದು ಬದಿಯ ಘಟಕಗಳನ್ನು ಎಣಿಸಿ.|ಸಮಾನ ಸಾಲುಗಳು ಮತ್ತು ಕಂಬಗಳು ಚೌಕವನ್ನು ರೂಪಿಸುತ್ತವೆ.|ಚೌಕದ ಪದರಗಳನ್ನು ಜೋಡಿಸಿ ಘನ ರಚಿಸಿ.',
'அடுக்குகள்|பக்கம்|சதுரம்|கனசதுரம்|ஒரு பக்கத்தின் அலகுகளை எண்ணுங்கள்.|சமமான வரிசைகளும் நிரல்களும் சதுரத்தை உருவாக்குகின்றன.|சதுர அடுக்குகளைச் சேர்த்துக் கனசதுரம் உருவாக்குங்கள்.'],
number:[
'Number line|Start|Move|Result|Find the starting point on the line.|Follow the arrow one step at a time.|Read the number where the arrow stops.',
'संख्या रेखा|आरंभ|चाल|परिणाम|रेखा पर आरंभ बिंदु खोजें।|तीर के साथ एक कदम चलें।|जहाँ तीर रुका वहाँ की संख्या पढ़ें।',
'ಸಂಖ್ಯಾರೇಖೆ|ಆರಂಭ|ಚಲನೆ|ಫಲಿತಾಂಶ|ರೇಖೆಯಲ್ಲಿ ಆರಂಭದ ಬಿಂದುವನ್ನು ಹುಡುಕಿ.|ಬಾಣದೊಂದಿಗೆ ಒಂದೊಂದು ಹೆಜ್ಜೆ ಸಾಗಿ.|ಬಾಣ ನಿಂತ ಜಾಗದ ಸಂಖ್ಯೆ ಓದಿ.',
'எண் கோடு|தொடக்கம்|நகர்வு|விடை|கோட்டில் தொடக்கப் புள்ளியைக் கண்டுபிடியுங்கள்.|அம்பைத் தொடர்ந்து ஒவ்வொரு படியாக நகருங்கள்.|அம்பு நிற்கும் எண்ணைப் படியுங்கள்.'],
yoga:[
'Mountain pose|Stand|Reach|Relax|The learner stands tall with both feet steady.|Both arms rise slowly above the head.|The shoulders relax as the arms come down.',
'ताड़ासन|खड़े हों|ऊपर उठाएँ|आराम|बच्चा दोनों पैर टिकाकर सीधा खड़ा है।|दोनों हाथ धीरे से ऊपर उठते हैं।|हाथ नीचे आते हैं और कंधे ढीले होते हैं।',
'ತಾಡಾಸನ|ನಿಲ್ಲಿ|ಮೇಲೆತ್ತಿ|ವಿಶ್ರಾಂತಿ|ಮಗು ಎರಡೂ ಪಾದಗಳ ಮೇಲೆ ನೇರವಾಗಿ ನಿಂತಿದೆ.|ಎರಡೂ ಕೈಗಳು ನಿಧಾನವಾಗಿ ಮೇಲೆ ಏರುತ್ತವೆ.|ಕೈಗಳು ಕೆಳಗಿಳಿದಾಗ ಭುಜಗಳು ಸಡಿಲವಾಗುತ್ತವೆ.',
'மலை நிலை|நில்|உயர்த்து|ஓய்வு|குழந்தை இரண்டு கால்களிலும் நேராக நிற்கிறது.|இரண்டு கைகளும் மெதுவாக மேலே உயர்கின்றன.|கைகள் கீழே வரும்போது தோள்கள் தளர்கின்றன.'],
story:[
'Story actions|Look|Read|Retell|Look for the main idea in the passage.|Follow what happens in this part.|Retell the idea in your own words.',
'कहानी की क्रियाएँ|देखें|पढ़ें|बताएँ|इस अंश का मुख्य विचार खोजें।|देखें कि इस भाग में क्या होता है।|विचार को अपने शब्दों में बताएँ।',
'ಕಥೆಯ ಕ್ರಿಯೆಗಳು|ನೋಡಿ|ಓದಿ|ಹೇಳಿ|ಈ ಭಾಗದ ಮುಖ್ಯ ವಿಚಾರ ಹುಡುಕಿ.|ಈ ಭಾಗದಲ್ಲಿ ಏನಾಗುತ್ತದೆ ಎಂದು ಗಮನಿಸಿ.|ನಿಮ್ಮ ಮಾತಿನಲ್ಲಿ ವಿಚಾರವನ್ನು ಹೇಳಿ.',
'கதை நிகழ்வுகள்|பார்|படி|சொல்|பகுதியின் முக்கியக் கருத்தைக் கண்டுபிடியுங்கள்.|இந்தப் பகுதியில் என்ன நடக்கிறது என்று பாருங்கள்.|கருத்தை உங்கள் சொற்களில் சொல்லுங்கள்.'],
space:[
'Solar system|Sun|Earth|Moon|The Sun gives Earth light and warmth.|Earth travels around the Sun.|The Moon travels around Earth.',
'सौर मंडल|सूरज|धरती|चाँद|सूरज धरती को रोशनी और गर्मी देता है।|धरती सूरज का चक्कर लगाती है।|चाँद धरती का चक्कर लगाता है।',
'ಸೌರಮಂಡಲ|ಸೂರ್ಯ|ಭೂಮಿ|ಚಂದ್ರ|ಸೂರ್ಯ ಭೂಮಿಗೆ ಬೆಳಕು ಮತ್ತು ಶಾಖ ಕೊಡುತ್ತಾನೆ.|ಭೂಮಿ ಸೂರ್ಯನ ಸುತ್ತ ತಿರುಗುತ್ತದೆ.|ಚಂದ್ರ ಭೂಮಿಯ ಸುತ್ತ ತಿರುಗುತ್ತಾನೆ.',
'சூரியக் குடும்பம்|சூரியன்|பூமி|நிலவு|சூரியன் பூமிக்கு ஒளியும் வெப்பமும் தருகிறது.|பூமி சூரியனைச் சுற்றுகிறது.|நிலவு பூமியைச் சுற்றுகிறது.']
};
const routes=[
 ['reveal',/spray\w*[^.!?]{0,90}(sheet|paper|liquid)|hidden (?:message|ink)|science fair|invisible ink|white sheet of paper/i],
 ['indicator',/litmus|acid.base indicator|turmeric indicator|acidic.{0,22}basic.{0,18}neutral|लिटमस|ಲಿಟ್ಮಸ್|லிட்மஸ்/i],
 ['lines',/\b(?:horizontal|vertical|slanting|diagonal|curved|straight) (?:lines?|threads?|vectors?)|playing with lines|रेखाएँ|ಗೆರೆಗಳು|கோடுகள்/i],
 ['growth',/germinat|sprout|seedling|अंकुर|ಮೊಳಕೆ|முளை/i],
 ['water',/water12|water cycle|evaporat|condensat|rainfall|precipitation|जल चक्र|ಜಲಚಕ್ರ|நீர்ச் சுழற்சி/i],
 ['chain',/food (chain|web)|predator|खाद्य (?:शृंखला|श्रृंखला)|ಆಹಾರ ಸರಪಳಿ|உணவுச் சங்கிலி/i],
 ['digestion',/digest|stomach|intestin|पाचन|ಜೀರ್ಣ|செரிமான/i],
 ['ph',/\bpH\b|पीएच/i],['reaction',/reaction|reactants?|अभिक्रिया|ರಾಸಾಯನಿಕ ಕ್ರಿಯೆ|வேதிவினை/i],
 ['acid',/acid|\bbases?\b|alkali|अम्ल|ಕ್ಷಾರ|ಆಮ್ಲ|அமில/i],
 ['circuit',/circuit|electri(?:city|c current)|विद्युत|ವಿದ್ಯುತ್|மின்சுற்று/i],
 ['plant',/plant|photo.?synth|seed|roots?\b|leaves|leaf|mystery of food|पौध|पत्त|बीज|ಸಸ್ಯ|ಬೀಜ|ಎಲೆ|தாவர|இலை|விதை/i],
 ['fraction',/fraction|equal parts|half|quarter|\d+\s*\/\s*\d+|भिन्न|ಭಿನ್ನರಾಶಿ|பின்னம்/i],
 ['power',/squares?|cubes?|power play|\bpowers?\b|exponent|[²³^]|वर्ग|घात|ಘಾತ|ವರ್ಗ|சதுரம்|அடுக்குகள்/i],
 ['yoga',/yoga|asanas?|योग|आसन|ಯೋಗ|ಆಸನ|யோக|ஆசன/i],
 ['space',/solar|orbit10|planet|moon|सौर|ಸೌರ|சூரியக் குடும்ப/i],
 ['number',/number line|integers?|addition|subtract|counting|\d+\s*[+−-]\s*\d+|संख्या|ಸಂಖ್ಯೆ|எண் கோடு/i]
];
const classify=s=>routes.find(([,re])=>re.test(s))?.[0];
const groups={
 chemistry_indicator:['indicator','reveal','ph','acid'],chemistry_reaction:['reaction'],
 geometry_lines:['lines','line_geometry_3d'],math:['fraction','number','power'],
 biology_process:['growth','chain','digestion','plant','water'],sequence:['circuit','space'],
 story_passage:['story','yoga','pose_blocks_3d'],comparison:['split_compare_3d']
};
window.sceneType=kind=>Object.keys(groups).find(type=>groups[type].includes(kind))||kind;
window.routeConcept=(text,context='',hint='')=>{
 const direct=classify(text),nearby=classify(context);
 const choices=Object.hasOwn(groups,hint)&&groups[hint];
 if(choices&&hint!=='comparison'){
  const match=[direct,nearby].find(k=>choices.includes(k));
  if(match)return match;
  if(!direct&&['chemistry_indicator','chemistry_reaction','geometry_lines','story_passage'].includes(hint))return choices[0]
 }
 return direct||nearby||'story'
};
const native=s=>[/[a-z]{2}/i,/[\u0900-\u097f]/,/[\u0c80-\u0cff]/,/[\u0b80-\u0bff]/][lang].test(s);
const short=s=>s.split(/\s+/).length<=12&&s.length<=112;
window.shortNarration=(lines,limit=12)=>teachingBeats(lines,true).flatMap(sentence=>{
 const words=sentence.split(/\s+/),parts=[];
 while(words.length>limit){
  let n=Math.min(limit,Math.ceil(words.length/2));
  while(n>2&&initials.test(words[n-1]))n--;
  parts.push(words.splice(0,n).join(' '))
 }
 return parts.concat(words.join(' ')).filter(meaningful)
});
function action(s){
 if(/\b(run|runs|ran|running|walk\w*|went|goes|jump\w*)\b|दौड़|चलना|ಓಡ|நடந்|ஓட/i.test(s))return 'move';
 if(/\b(wave\w*|hello|greet\w*)\b/i.test(s))return 'wave';
 if(/throw|catch|ball|खेल|ಚೆಂಡು|பந்து/i.test(s))return 'ball';
 return 'read'
}
window.easyPack=(kind,language=lang)=>(packs[kind]||packs.story)[language].split('|');
window.planMovie=(title,lines,key,lesson)=>{
 const easy=schoolMode()===1,beats=teachingBeats(lines,easy),body=lines.join(' ');
 const forced={ph:'ph',food:'plant',carbon:'carbon'}[lesson?.kind];
 const topic=forced||routeConcept(body,title+' '+key,lesson?.scenes?.[0]?.scene_type);
 const dedicated=!lang&&!lesson&&/^(circle8\||bits\||kings$|trade$|net$|sky$|percent$)/.test(key);
 const model=topic==='carbon'||dedicated;
 const pack=k=>packs[k]?.[lang].split('|');
 const primary=pack(topic)||pack('story');
 if(!beats.length&&!dedicated)return {heading:primary[0],frames:[]};
 const frames=[];
 function append(kind,step,text,source){
  const data=pack(kind)||primary,labels=data.slice(1,4);
  const motion=action(source);
  if(kind==='story'&&motion!=='read')labels[step]={
   move:tr('Move','चलना','ಚಲನೆ','நகர்வு'),wave:tr('Wave','हाथ हिलाना','ಕೈ ಬೀಸು','கையசை'),ball:tr('Play','खेलना','ಆಡು','விளையாடு')
  }[motion];
  const phrase=kind==='story'&&native(source)&&source===text?
   (text.match(/\b(?:ran|walked|running|walks?|runs?|jumped|waved|threw|read|caught|playing)\b/i)?.[0]||null):null;
  frames.push({kind,step,labels,text,source,motion,phrase,heading:data[0],examples:data.slice(4)})
 }
 const usable=beats.filter(native);
 const example=topic==='story'&&action(body);
 const localAction={
  move:tr('Watch how the character moves.','देखें कि पात्र कैसे चलता है।','ಪಾತ್ರ ಹೇಗೆ ಚಲಿಸುತ್ತದೆ ಎಂದು ನೋಡಿ.','கதாபாத்திரம் எப்படி நகர்கிறது என்று பாருங்கள்.'),
  wave:tr('The character waves a hand.','पात्र हाथ हिलाता है।','ಪಾತ್ರವು ಕೈ ಬೀಸುತ್ತದೆ.','கதாபாத்திரம் கையை அசைக்கிறது.'),
  ball:tr('Watch the ball move through the air.','हवा में गेंद की चाल देखें।','ಗಾಳಿಯಲ್ಲಿ ಚೆಂಡಿನ ಚಲನೆಯನ್ನು ನೋಡಿ.','பந்து காற்றில் நகர்வதைப் பாருங்கள்.')
 };
 const focus=(kind,s,index)=>{
  const groups={
   indicator:[/blue litmus|acid/i,/neutral/i,/red litmus|alkali|base/i],
   plant:[/root|जड़|ಬೇರು|வேர்/i,/seed|बीज|ಬೀಜ|விதை/i,/leaf|leaves|sunlight|पत्त|ಎಲೆ|இலை/i],
   water:[/evaporat|sunlight/i,/condens|cloud/i,/rain|precipitation/i],
   ph:[/below|less than|acidic/i,/neutral/i,/above|basic|alkaline/i],
   acid:[/acid|lemon/i,/water|neutral/i,/alkali|base|soap/i],
   circuit:[/cell|battery/i,/switch/i,/bulb|lamp/i],
   fraction:[/whole/i,/equal/i,/shaded|numerator/i],
   power:[/side|length/i,/square/i,/cube/i],
   digestion:[/teeth|mouth/i,/stomach/i,/intestine/i]
  };
  const matched=groups[kind]?.findIndex(re=>re.test(s))??-1;
  return matched<0?index:matched
 };
 // Explain isolated prompts and foreign-language examples using a localized sequence.
 // A ready passage or a validated generated lesson keeps its own teaching order.
 const sequence=!model&&topic!=='story'&&(!usable.length||(!lesson?.generated&&
   (beats.length<2||(easy||['chain','reaction','yoga','power','fraction','ph'].includes(topic))&&key!=='page')));
 if(sequence){
  if(topic==='lines'&&/curv/i.test(body)){
   append(topic,2,tr('A curved line bends smoothly.','वक्र रेखा मुड़ती है।','ಬಾಗಿದ ಗೆರೆ ತಿರುಗುತ್ತದೆ.','வளைந்த கோடு மெதுவாக வளைகிறது.'),body);
   frames[0].labels[2]=tr('Curved','वक्र','ಬಾಗಿದ','வளைவு')
  }else for(let j=0;j<3;j++)append(topic,j,primary[4+j],body)
 }else{
  for(let i=0;i<usable.length;i++){
   const sentence=usable[i],kind=forced||routeConcept(sentence,topic==='story'?'':title,lesson?.scenes?.[i]?.scene_type);
   const resolved=kind==='story'?topic:kind;
   const step=focus(resolved,sentence,Math.min(2,Math.floor(i*3/usable.length)));
   const data=pack(resolved)||primary;
   let text=sentence;
   if((easy&&!short(text))||text.length>230){
    const clause=sentence.split(/[,;:–—]|\s+(?:because|while|which|but|and then)\s+/i)[0].trim();
    text=short(clause)&&clause.split(' ').length>=4?clause+'.':data[4+step]
   }
   if(easy&&text.split(' ').length<2&&lang===0)text=data[4+step];
   append(resolved,step,text,sentence)
  }
  if(!frames.length&&localAction[example])append('story',1,localAction[example],body);
  if(!frames.length)for(let j=0;j<3;j++)append('story',j,primary[4+j],'')
 }
 const heading=(model||topic==='story')&&native(title)&&meaningful(title)&&title.length<50?title:primary[0];
 const quiz=sequence&&['chain','digestion','water','reaction','circuit','yoga'].includes(topic)?
  [tr('Which step came first?','सबसे पहले कौन सा चरण था?','ಮೊದಲ ಹಂತ ಯಾವುದು?','முதல் படி எது?'),primary[1],primary[3]]:null;
 return {heading,frames,model,quiz,hint:primary[4]}
};
})();
