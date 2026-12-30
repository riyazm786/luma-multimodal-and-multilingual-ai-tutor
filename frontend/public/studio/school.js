(()=>{
const {books,cb}=schoolData,root=$('school'),portal='https://ncert.nic.in/textbook.php',syllabus='https://cbseacademic.nic.in/curriculum_2027.html';
// Keep the original title or English message when a translation is unavailable.
const strings={
 "Camera unavailable. Allow camera access, choose a file or type your question.":"कैमरा उपलब्ध नहीं है। अनुमति दें, फ़ाइल चुनें या सवाल लिखें।|ಕ್ಯಾಮೆರಾ ಲಭ್ಯವಿಲ್ಲ. ಅನುಮತಿ ನೀಡಿ, ಕಡತ ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ.|கேமரா கிடைக்கவில்லை. அனுமதி கொடுக்கவும், கோப்பைத் தேர்ந்தெடுக்கவும் அல்லது கேள்வியை எழுதவும்.",
 "No clear English text found. Use a brighter, closer photo or type the question.":"अंग्रेज़ी पाठ स्पष्ट नहीं है। साफ़ फ़ोटो लें या सवाल लिखें।|ಇಂಗ್ಲಿಷ್ ಪಠ್ಯ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ. ಸ್ಪಷ್ಟ ಚಿತ್ರ ಬಳಸಿ ಅಥವಾ ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ.|ஆங்கில உரை தெளிவாக இல்லை. தெளிவான படத்தைப் பயன்படுத்தவும் அல்லது கேள்வியை எழுதவும்.",
 "Print recognition failed. Type the question.":"पाठ पढ़ नहीं सके। सवाल लिखें।|ಪಠ್ಯ ಓದಲು ಆಗಲಿಲ್ಲ. ಪ್ರಶ್ನೆ ಬರೆಯಿರಿ.|உரையைப் படிக்க முடியவில்லை. கேள்வியை எழுதவும்.",
 "Unable to read this scan. The original page is available.":"स्कैन पढ़ नहीं सके। मूल पृष्ठ उपलब्ध है।|ಸ್ಕ್ಯಾನ್ ಓದಲು ಆಗಲಿಲ್ಲ. ಮೂಲ ಪುಟ ಲಭ್ಯವಿದೆ.|ஸ்கேன் படிக்க முடியவில்லை. அசல் பக்கம் உள்ளது.",
 "Could not render this page. Try the text below.":"पृष्ठ नहीं दिखा सके। नीचे का पाठ देखें।|ಪುಟ ತೋರಿಸಲಾಗಲಿಲ್ಲ. ಕೆಳಗಿನ ಪಠ್ಯ ನೋಡಿ.|பக்கத்தைக் காட்ட முடியவில்லை. கீழே உள்ள உரையைப் படிக்கவும்.",
 "Audio could not load here. Use the CIET audio index above.":"ऑडियो नहीं मिला। ऊपर CIET सूची देखें।|ಧ್ವನಿ ಲೋಡ್ ಆಗಲಿಲ್ಲ. ಮೇಲಿನ CIET ಪಟ್ಟಿ ನೋಡಿ.|ஒலி ஏறவில்லை. மேலுள்ள CIET பட்டியலைப் பார்க்கவும்.",
 "Document kept private. Use a prepared lesson or ask using a topic only.":"दस्तावेज़ निजी है। केवल विषय पर सवाल पूछें।|ದಾಖಲೆ ಖಾಸಗಿಯಾಗಿದೆ. ವಿಷಯದ ಬಗ್ಗೆ ಮಾತ್ರ ಕೇಳಿ.|ஆவணம் தனிப்பட்டது. தலைப்பை மட்டும் கேட்கவும்.",
 "Pick a chapter, unit or audio track":"अध्याय, इकाई या ऑडियो चुनें|ಅಧ್ಯಾಯ, ಘಟಕ ಅಥವಾ ಧ್ವನಿ ಆಯ್ಕೆಮಾಡಿ|அத்தியாயம், அலகு அல்லது ஒலியைத் தேர்ந்தெடுக்கவும்",
 "Check the extracted text, especially numbers and symbols.":"पाठ, अंक और चिह्न जाँचें।|ಪಠ್ಯ, ಸಂಖ್ಯೆಗಳು ಮತ್ತು ಚಿಹ್ನೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.|உரை, எண்கள் மற்றும் குறிகளைச் சரிபார்க்கவும்.",
 "Gemini · Adult educators only. Use fictional questions. Do not enter personal information.":"Gemini · केवल वयस्क शिक्षकों के लिए। काल्पनिक सवाल पूछें। निजी जानकारी न दें।|Gemini · ವಯಸ್ಕ ಶಿಕ್ಷಕರಿಗೆ ಮಾತ್ರ. ಕಾಲ್ಪನಿಕ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿ. ಖಾಸಗಿ ಮಾಹಿತಿ ನೀಡಬೇಡಿ.|Gemini · வயதுவந்த ஆசிரியர்களுக்கு மட்டும். கற்பனைக் கேள்விகளைப் பயன்படுத்தவும். தனிப்பட்ட தகவல் தர வேண்டாம்.",
 "Unmatched typed questions go to Gemini. Use fictional questions only.":"बिना मिलान वाले सवाल Gemini को भेजे जाते हैं। केवल काल्पनिक सवाल पूछें।|ಹೊಂದಿಕೆಯಾಗದ ಪ್ರಶ್ನೆಗಳು Gemini ಗೆ ಹೋಗುತ್ತವೆ. ಕಾಲ್ಪನಿಕ ಪ್ರಶ್ನೆಗಳು ಮಾತ್ರ.|பொருந்தாத கேள்விகள் Gemini க்கு அனுப்பப்படும். கற்பனைக் கேள்விகள் மட்டும்.",
 "Prepared lessons and calculations are available on this device.":"इस डिवाइस पर तैयार पाठ और गणनाएँ उपलब्ध हैं।|ಈ ಸಾಧನದಲ್ಲಿ ಸಿದ್ಧ ಪಾಠಗಳು ಮತ್ತು ಲೆಕ್ಕಾಚಾರ ಲಭ್ಯವಿವೆ.|இந்தச் சாதனத்தில் தயாரான பாடங்களும் கணக்கீடுகளும் உள்ளன.",
 "Server AI · Ollama enabled for new questions.":"नए सवालों के लिए Ollama उपलब्ध है।|ಹೊಸ ಪ್ರಶ್ನೆಗಳಿಗೆ Ollama ಲಭ್ಯವಿದೆ.|புதிய கேள்விகளுக்கு Ollama கிடைக்கிறது.",
 "No readable text on this page.":"इस पृष्ठ पर पठनीय पाठ नहीं है।|ಈ ಪುಟದಲ್ಲಿ ಓದಬಹುದಾದ ಪಠ್ಯವಿಲ್ಲ.|இந்தப் பக்கத்தில் படிக்கக்கூடிய உரை இல்லை.",

 "Chapter":"अध्याय|ಅಧ್ಯಾಯ|அத்தியாயம்",
 "Unit":"इकाई|ಘಟಕ|அலகு",
 "Project":"परियोजना|ಯೋಜನೆ|திட்டம்",
 "Playing with Lines":"रेखाओं से खेलना|ಗೆರೆಗಳೊಂದಿಗೆ ಆಟ|கோடுகளுடன் விளையாடுவோம்",
 "The Mystery of Food":"भोजन का रहस्य|ಆಹಾರದ ರಹಸ್ಯ|உணவின் மர்மம்",
 "A Square and a Cube":"वर्ग और घन|ವರ್ಗ ಮತ್ತು ಘನ|சதுரமும் கனசதுரமும்",
 "Power Play":"घातों का खेल|ಘಾತಗಳ ಆಟ|அடுக்குகளின் விளையாட்டு",
 "The Ever-Evolving World of Science":"विज्ञान की बदलती दुनिया|ಬದಲಾಗುತ್ತಿರುವ ವಿಜ್ಞಾನ ಲೋಕ|மாறிவரும் அறிவியல் உலகம்",
 "Exploring Substances Acidic, Basic, and Neutral":"अम्लीय, क्षारीय और उदासीन पदार्थ|ಆಮ್ಲೀಯ, ಪ್ರತ್ಯಾಮ್ಲೀಯ ಮತ್ತು ತಟಸ್ಥ ಪದಾರ್ಥಗಳು|அமில, கார மற்றும் நடுநிலைப் பொருள்கள்",
 "Electricity Circuits and their Components":"विद्युत परिपथ और उनके घटक|ವಿದ್ಯುತ್ ಮಂಡಲಗಳು ಮತ್ತು ಅವುಗಳ ಘಟಕಗಳು|மின்சுற்றுகளும் அவற்றின் கூறுகளும்",
 "Chemical reactions and equations":"रासायनिक अभिक्रियाएँ और समीकरण|ರಾಸಾಯನಿಕ ಕ್ರಿಯೆಗಳು ಮತ್ತು ಸಮೀಕರಣಗಳು|வேதிவினைகளும் சமன்பாடுகளும்",
 "Acids, bases and salts":"अम्ल, क्षारक और लवण|ಆಮ್ಲಗಳು, ಪ್ರತ್ಯಾಮ್ಲಗಳು ಮತ್ತು ಲವಣಗಳು|அமிலங்கள், காரங்கள் மற்றும் உப்புகள்",
 "Metals and non-metals":"धातु और अधातु|ಲೋಹಗಳು ಮತ್ತು ಅಲೋಹಗಳು|உலோகங்களும் அலோகங்களும்",
 "Carbon and its compounds":"कार्बन और उसके यौगिक|ಕಾರ್ಬನ್ ಮತ್ತು ಅದರ ಸಂಯುಕ್ತಗಳು|கார்பனும் அதன் சேர்மங்களும்",
 "Life processes":"जैव प्रक्रम|ಜೀವನ ಕ್ರಿಯೆಗಳು|உயிர் செயல்முறைகள்",
 "Control and coordination":"नियंत्रण और समन्वय|ನಿಯಂತ್ರಣ ಮತ್ತು ಸಮನ್ವಯ|கட்டுப்பாடும் ஒருங்கிணைப்பும்",
 "Reproduction":"जनन|ಸಂತಾನೋತ್ಪತ್ತಿ|இனப்பெருக்கம்",
 "Heredity":"आनुवंशिकता|ಅನುವಂಶೀಯತೆ|மரபியல்",
 "Light – reflection and refraction":"प्रकाश का परावर्तन और अपवर्तन|ಬೆಳಕಿನ ಪ್ರತಿಫಲನ ಮತ್ತು ವಕ್ರೀಭವನ|ஒளி எதிரொளிப்பும் ஒளிவிலகலும்",
 "Human eye and the colourful world":"मानव नेत्र और रंगबिरंगा संसार|ಮಾನವನ ಕಣ್ಣು ಮತ್ತು ವರ್ಣಮಯ ಜಗತ್ತು|மனிதக் கண்ணும் வண்ணமயமான உலகமும்",
 "Electricity":"विद्युत|ವಿದ್ಯುತ್|மின்சாரம்",
 "Magnetic effects of electric current":"विद्युत धारा के चुंबकीय प्रभाव|ವಿದ್ಯುತ್ ಪ್ರವಾಹದ ಕಾಂತೀಯ ಪರಿಣಾಮಗಳು|மின்னோட்டத்தின் காந்த விளைவுகள்",
 "Our environment":"हमारा पर्यावरण|ನಮ್ಮ ಪರಿಸರ|நமது சுற்றுச்சூழல்",
 "Add chapter PDF":"अध्याय की PDF जोड़ें|ಅಧ್ಯಾಯದ PDF ಸೇರಿಸಿ|அத்தியாயத்தின் PDF சேர்க்கவும்",
 "More sources":"अन्य स्रोत|ಇನ್ನಷ್ಟು ಮೂಲಗಳು|மேலும் ஆதாரங்கள்",
 "Paste chapter text":"अध्याय का पाठ चिपकाएँ|ಅಧ್ಯಾಯದ ಪಠ್ಯವನ್ನು ಅಂಟಿಸಿ|அத்தியாய உரையை ஒட்டவும்",
 "Add full chapter PDF":"पूरे अध्याय की PDF जोड़ें|ಸಂಪೂರ್ಣ ಅಧ್ಯಾಯದ PDF ಸೇರಿಸಿ|முழு அத்தியாயத்தின் PDF சேர்க்கவும்",
 "Add your chapter PDF, TXT or JSON for page references":"पृष्ठ संदर्भ के लिए PDF, TXT या JSON जोड़ें|ಪುಟ ಉಲ್ಲೇಖಕ್ಕಾಗಿ PDF, TXT ಅಥವಾ JSON ಸೇರಿಸಿ|பக்கக் குறிப்புக்கு PDF, TXT அல்லது JSON சேர்க்கவும்",
 "Download chapter PDF":"अध्याय की PDF डाउनलोड करें|ಅಧ್ಯಾಯದ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ|அத்தியாய PDF பதிவிறக்கவும்",
 "Scan downloaded PDF":"डाउनलोड की गई PDF स्कैन करें|ಡೌನ್‌ಲೋಡ್ ಮಾಡಿದ PDF ಸ್ಕ್ಯಾನ್ ಮಾಡಿ|பதிவிறக்கிய PDF ஸ்கேன் செய்யவும்",
 "Find textbook on NCERT":"NCERT पर पुस्तक खोजें|NCERT ನಲ್ಲಿ ಪುಸ್ತಕ ಹುಡುಕಿ|NCERT தளத்தில் நூலைத் தேடவும்",
 "Use a different chapter file":"दूसरी फ़ाइल चुनें|ಬೇರೆ ಕಡತ ಆಯ್ಕೆಮಾಡಿ|வேறு கோப்பைத் தேர்ந்தெடுக்கவும்",
 "Add PDF folder":"PDF फ़ोल्डर जोड़ें|PDF ಫೋಲ್ಡರ್ ಸೇರಿಸಿ|PDF கோப்புறையைச் சேர்க்கவும்",
 "Index my chapter files":"अध्याय फ़ाइलों की सूची बनाएँ|ಅಧ್ಯಾಯದ ಕಡತಗಳ ಸೂಚಿ ರಚಿಸಿ|அத்தியாயக் கோப்புகளைப் பட்டியலிடவும்",
 "Read local PDF":"स्थानीय PDF पढ़ें|ಸ್ಥಳೀಯ PDF ಓದಿ|உள்ளூர் PDF படிக்கவும்",
 "Forget saved copy":"सहेजी गई प्रति हटाएँ|ಉಳಿಸಿದ ಪ್ರತಿಯನ್ನು ಅಳಿಸಿ|சேமித்த நகலை நீக்கவும்",
 "Remember my next chapter file on this device":"इस डिवाइस पर अगली अध्याय फ़ाइल सहेजें|ಮುಂದಿನ ಅಧ್ಯಾಯದ ಕಡತವನ್ನು ಈ ಸಾಧನದಲ್ಲಿ ಉಳಿಸಿ|அடுத்த அத்தியாயக் கோப்பை இந்தச் சாதனத்தில் சேமிக்கவும்",
 "Full text unavailable here. Add your authorized PDF, TXT or JSON.":"पूरा पाठ उपलब्ध नहीं है। अपनी अधिकृत PDF, TXT या JSON जोड़ें।|ಪೂರ್ಣ ಪಠ್ಯ ಲಭ್ಯವಿಲ್ಲ. ನಿಮ್ಮ ಅಧಿಕೃತ PDF, TXT ಅಥವಾ JSON ಸೇರಿಸಿ.|முழு உரை கிடைக்கவில்லை. அனுமதி பெற்ற PDF, TXT அல்லது JSON சேர்க்கவும்.",
 "Loading full chapter":"पूरा अध्याय लोड हो रहा है|ಪೂರ್ಣ ಅಧ್ಯಾಯ ಲೋಡ್ ಆಗುತ್ತಿದೆ|முழு அத்தியாயம் ஏற்றப்படுகிறது",
 "Reading chapter…":"अध्याय पढ़ रहे हैं…|ಅಧ್ಯಾಯ ಓದಲಾಗುತ್ತಿದೆ…|அத்தியாயம் படிக்கப்படுகிறது…",
 "Choose a PDF, TXT or matching chapter JSON up to 12 MB and 100 pages.":"12 MB और 100 पृष्ठों तक की PDF, TXT या सही अध्याय की JSON चुनें।|12 MB ಮತ್ತು 100 ಪುಟಗಳವರೆಗಿನ PDF, TXT ಅಥವಾ ಸರಿಯಾದ ಅಧ್ಯಾಯದ JSON ಆಯ್ಕೆಮಾಡಿ.|12 MB மற்றும் 100 பக்கங்கள் வரை உள்ள PDF, TXT அல்லது பொருத்தமான JSON தேர்ந்தெடுக்கவும்.",
 "Cannot read this chapter. Add your own file.":"अध्याय पढ़ नहीं सके। अपनी फ़ाइल जोड़ें।|ಅಧ್ಯಾಯ ಓದಲು ಆಗಲಿಲ್ಲ. ನಿಮ್ಮ ಕಡತ ಸೇರಿಸಿ.|அத்தியாயத்தைப் படிக்க முடியவில்லை. உங்கள் கோப்பைச் சேர்க்கவும்.",
 "Check browser storage and retry.":"ब्राउज़र का संग्रहण जाँचकर फिर प्रयास करें।|ಬ್ರೌಸರ್ ಸಂಗ್ರಹಣೆ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.|உலாவி சேமிப்பகத்தைச் சரிபார்த்து மீண்டும் முயலவும்.",
 "Choose a file smaller than 12 MB.":"12 MB से छोटी फ़ाइल चुनें।|12 MB ಗಿಂತ ಚಿಕ್ಕ ಕಡತ ಆಯ್ಕೆಮಾಡಿ.|12 MB க்கும் சிறிய கோப்பைத் தேர்ந்தெடுக்கவும்.",
 "Could not read this page. Try a sharp English photo, an unlocked PDF, or type the text.":"पृष्ठ पढ़ नहीं सके। साफ़ अंग्रेज़ी फ़ोटो, खुली PDF या लिखित पाठ दें।|ಪುಟ ಓದಲು ಆಗಲಿಲ್ಲ. ಸ್ಪಷ್ಟ ಇಂಗ್ಲಿಷ್ ಚಿತ್ರ, ತೆರೆದ PDF ಅಥವಾ ಪಠ್ಯ ಬಳಸಿ.|பக்கத்தைப் படிக்க முடியவில்லை. தெளிவான ஆங்கிலப் படம், பூட்டில்லாத PDF அல்லது உரையைப் பயன்படுத்தவும்.",
 "Generation unavailable":"उत्तर बनाना संभव नहीं है|ಉತ್ತರ ರಚಿಸಲು ಸಾಧ್ಯವಿಲ್ಲ|பதில் உருவாக்க முடியவில்லை",
 "Server unreachable or invalid response. Check the connection and retry.":"सर्वर से सही उत्तर नहीं मिला। कनेक्शन जाँचकर फिर प्रयास करें।|ಸರ್ವರ್‌ನಿಂದ ಸರಿಯಾದ ಉತ್ತರ ಸಿಗಲಿಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.|சேவையகப் பதில் கிடைக்கவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் முயலவும்.",
 "Authenticated educator access required.":"शिक्षक खाते से साइन इन करें।|ಶಿಕ್ಷಕರ ಖಾತೆಗೆ ಪ್ರವೇಶಿಸಿ.|ஆசிரியர் கணக்கில் உள்நுழையவும்.",
 "Server key missing.":"सर्वर कुंजी नहीं मिली।|ಸರ್ವರ್ ಕೀ ಲಭ್ಯವಿಲ್ಲ.|சேவையகச் சாவி இல்லை.",
 "Credential rejected. Contact the administrator.":"प्रमाण अस्वीकृत। व्यवस्थापक से संपर्क करें।|ಗುರುತು ತಿರಸ್ಕೃತವಾಗಿದೆ. ನಿರ್ವಾಹಕರನ್ನು ಸಂಪರ್ಕಿಸಿ.|அங்கீகாரம் மறுக்கப்பட்டது. நிர்வாகியை அணுகவும்.",
 "Provider access denied.":"सेवा की अनुमति नहीं मिली।|ಸೇವೆಗೆ ಪ್ರವೇಶ ನಿರಾಕರಿಸಲಾಗಿದೆ.|சேவைக்கான அணுகல் மறுக்கப்பட்டது.",
 "Model or service not found.":"मॉडल या सेवा नहीं मिली।|ಮಾದರಿ ಅಥವಾ ಸೇವೆ ಸಿಗಲಿಲ್ಲ.|மாதிரி அல்லது சேவை கிடைக்கவில்லை.",
 "Quota or request limit reached. Wait and retry.":"अनुरोध सीमा पूरी हुई। थोड़ी देर बाद प्रयास करें।|ವಿನಂತಿ ಮಿತಿ ಮುಗಿದಿದೆ. ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಪ್ರಯತ್ನಿಸಿ.|கோரிக்கை வரம்பை அடைந்துவிட்டீர்கள். பிறகு முயலவும்.",
 "Provider timed out. Try a shorter question.":"समय समाप्त हुआ। छोटा सवाल पूछें।|ಸಮಯ ಮೀರಿದೆ. ಚಿಕ್ಕ ಪ್ರಶ್ನೆ ಕೇಳಿ.|நேரம் முடிந்தது. குறுகிய கேள்வியைக் கேட்கவும்.",
 "Check server configuration.":"सर्वर सेटिंग जाँचें।|ಸರ್ವರ್ ಸೆಟ್ಟಿಂಗ್ ಪರಿಶೀಲಿಸಿ.|சேவையக அமைப்பைச் சரிபார்க்கவும்.",
 "Search Wikipedia":"विकिपीडिया पर खोजें|ವಿಕಿಪೀಡಿಯದಲ್ಲಿ ಹುಡುಕಿ|விக்கிப்பீடியாவில் தேடவும்",
 "Matching PDFs stay in this browser and open automatically. Use a private device.":"PDF इसी ब्राउज़र में सहेजी और खोली जाती हैं। निजी डिवाइस इस्तेमाल करें।|PDF ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿದು ತೆರೆಯುತ್ತದೆ. ಖಾಸಗಿ ಸಾಧನ ಬಳಸಿ.|PDF இந்த உலாவியில் சேமிக்கப்பட்டுத் திறக்கப்படும். தனிப்பட்ட சாதனத்தைப் பயன்படுத்தவும்.",
 "Processed on this device. PDFs up to 12 MB and 100 pages.":"इसी डिवाइस पर पढ़ा जाता है। PDF सीमा 12 MB और 100 पृष्ठ।|ಈ ಸಾಧನದಲ್ಲೇ ಓದಲಾಗುತ್ತದೆ. PDF ಮಿತಿ 12 MB ಮತ್ತು 100 ಪುಟಗಳು.|இந்தச் சாதனத்திலேயே படிக்கப்படும். PDF வரம்பு 12 MB மற்றும் 100 பக்கங்கள்.",
 "Save the PDF and add it here to read it.":"PDF सहेजकर पढ़ने के लिए यहाँ जोड़ें।|PDF ಉಳಿಸಿ ಇಲ್ಲಿ ಓದಲು ಸೇರಿಸಿ.|PDF சேமித்து இங்கே படிக்கச் சேர்க்கவும்.",
 "Choose the matching textbook and chapter on NCERT.":"NCERT पर सही पुस्तक और अध्याय चुनें।|NCERT ನಲ್ಲಿ ಸರಿಯಾದ ಪುಸ್ತಕ ಮತ್ತು ಅಧ್ಯಾಯ ಆಯ್ಕೆಮಾಡಿ.|NCERT தளத்தில் சரியான நூலையும் அத்தியாயத்தையும் தேர்ந்தெடுக்கவும்.",
 "No matching passage. Try keywords from this page.":"पाठ नहीं मिला। पृष्ठ के शब्दों से खोजें।|ಹೊಂದುವ ಪಠ್ಯ ಸಿಗಲಿಲ್ಲ. ಪುಟದ ಪದಗಳನ್ನು ಬಳಸಿ.|பொருத்தமான பகுதி இல்லை. பக்கத்தின் சொற்களைப் பயன்படுத்தவும்.",
 "Reading…":"पढ़ रहे हैं…|ಓದಲಾಗುತ್ತಿದೆ…|படிக்கப்படுகிறது…",
 "Unable to check the AI server.":"AI सर्वर की जाँच नहीं हो सकी।|AI ಸರ್ವರ್ ಪರಿಶೀಲಿಸಲಾಗಲಿಲ್ಲ.|AI சேவையகத்தைச் சரிபார்க்க முடியவில்லை.",
 "Original wording":"मूल पाठ|ಮೂಲ ಪಠ್ಯ|மூல உரை",
 "Choose a chapter":"अध्याय चुनें|ಅಧ್ಯಾಯ ಆಯ್ಕೆಮಾಡಿ|அத்தியாயம் தேர்ந்தெடுக்கவும்",
 "Gemini configuration error":"Gemini सेटिंग में त्रुटि|Gemini ಸಂರಚನಾ ದೋಷ|Gemini அமைப்புப் பிழை"
};
const ui=window.studioText=text=>Object.hasOwn(strings,text)?tr(text,...strings[text].split('|'))||text:text;
function chapterTitle(title){
 if(!lang)return title;
 return title.replace(/\b(Chapter|Unit|Project)\b/gi,key=>ui(key[0].toUpperCase()+key.slice(1).toLowerCase()))
  .replace(/^((?:[^\d]*\d+[ .·:–—-]*)?)(.*)$/,(_,prefix,name)=>prefix+ui(name))
}
// Keep CIET tracks and practice notes available alongside the ordered textbooks.
const orderedBooks=typeof syllabusCatalog==='undefined'?[]:syllabusCatalog.books.map(item=>{
 const {grade:g,subject:s,book:t,code:c,board,chapters}=item;
 const base=books.find(b=>b.g===g&&b.c===c&&!b.strand&&!b.custom);
 const aligned=base?.rows.length===chapters.length;
 return {g,s,t,c,board,textbook:board==='NCERT',portal:syllabusCatalog.sources[board],
  ids:aligned?base.ids:undefined,a:aligned?base.a:undefined,
  rows:chapters.map(({title},i)=>[title,aligned?base.rows[i][1]:'']),numbers:chapters.map(x=>x.number)}
});
const ordered=(g,s)=>orderedBooks.filter(b=>b.g===g&&b.s===s);
let catalog=[];
if(typeof backend!=='undefined'&&typeof fetch==='function')window.ncertCatalogReady=fetch(backend?'/api/ncert/catalog':'./ncert_manifest.json',{signal:AbortSignal.timeout(5000)}).then(r=>r.ok?r.json():null).then(items=>{
 if(!Array.isArray(items))return;
 catalog=items;
 if(grade&&!book)draw();
 return true
}).catch(()=>{});
function edition(item){
 const selected=ordered(item.grade,item.subject).find(b=>b.c===item.code);
 if(selected)return selected;
 const existing=books.find(b=>b.g===item.grade&&b.c===item.code&&!b.custom&&!b.strand&&b.rows.length===item.chapters);
 if(existing&&existing.rows.every(([title],j)=>Number(title.match(/^chapter[ -]*(\d+)/i)?.[1]||j+1)===j+1))return existing;
 return {g:item.grade,s:item.subject,c:item.code,t:item.title,textbook:true,
  rows:Array.from({length:item.chapters},(_,i)=>['Chapter '+(i+1),''])}
}
let grade=0,subject='',book=null,row=-1,pages=[],revision=0,reading='';
const $add=(p,tag,t='',cl='')=>{const e=document.createElement(tag);e.textContent=t;e.className=cl;p.append(e);return e};
const button=(p,t,f,chosen=false)=>{const e=$add(p,'button',t,chosen?'primary':'outline');e.type='button';e.onclick=f;return e};
const link=(p,t,url)=>{let e=$add(p,'a',t+' ↗');e.href=url;e.target='_blank';e.rel='noopener noreferrer';return e};
const label=()=>book?classLabel()+' '+grade+' • '+subject+' • '+book.t+(row<0?'':' • '+chapterTitle(book.rows[row][0])):'';
let pdf9,numbered=false;
function releasePdf(){numbered=false;pdf9?.destroy();pdf9=null}
const stopReading=()=>{window.halt10?.();document.querySelectorAll('#school audio').forEach(a=>a.pause());pause()};
function move(g,s='',b=null,i=-1){
 if(s&&!b)b=ordered(g,s)[0];
 if(s&&!b){
 const options=books.filter(x=>x.g===g&&x.s===s&&!x.custom&&!x.strand);
 const editions=catalog.filter(x=>x.grade===g&&x.subject===s);
 if(options.length===1){
  const match=editions.find(x=>x.code===options[0].c)||editions[0];
  b=match?edition(match):options[0]
 }else if(!options.length&&editions.length)b=edition(editions[0]);
 }
 stopReading();grade=g;subject=s;book=b;row=i;releasePdf();pages=[];revision++;reading='';draw();(row>=0?root.querySelector('.chapterpanel')||root:root).scrollIntoView({block:'start',behavior:'instant'})
}
const hook=window.onPage;
window.onPage=tab=>{
 hook(tab);
 if(tab!=='catalog')stopReading();
 else if(!root.childElementCount||root.dataset.key!==lang+'-'+schoolMode()||
  pdf9&&Number(root.querySelector('.book13 .pages7')?.dataset.pageIndex)!==pdfPaging.state(pdf9).activePageIndex)draw();
 if(tab==='book'||tab==='sign')context(tab);
 if(tab==='book')refreshScan()
};
function context(tab){
 let el=$(tab+'Trail');el.replaceChildren();el.hidden=!book;if(!book)return;
 $add(el,'strong',label());button(el,'Back to book',()=>nav('catalog'));
}
const classLabel=()=>tr('Class','कक्षा','ತರಗತಿ','வகுப்பு');
window.clearGrade8=()=>{grade=0;subject='';book=null;row=-1;releasePdf();pages=[];revision++;reading='';draw()};
function draw(){window.halt10?.();
 $('unfiltered8').hidden=!!grade;$('hubAsk').hidden=!!grade;
 root.classList.toggle('focused8',!!grade);root.classList.toggle('hindi8',subject==='Hindi');

 root.dataset.key=lang+'-'+schoolMode();root.replaceChildren();
 let top=$add(root,'div','','apart');$add(top,'h2',tr('Choose your class','अपनी कक्षा चुनें','ನಿಮ್ಮ ತರಗತಿ ಆಯ್ಕೆಮಾಡಿ','உங்கள் வகுப்பைத் தேர்ந்தெடுக்கவும்'));
 if(grade)button(top,'All classes',()=>move(0));else link(top,'CBSE 2026–27',syllabus);
 let grid=$add(root,'div','','classgrid');
 for(let i=1;i<13;i++){let b=button(grid,classLabel()+' '+i,()=>move(i),grade===i);b.setAttribute('aria-pressed',grade===i)}
 $('kicker').textContent='Open questions   /   Visual lessons   /   CBSE';
 if(!grade&&!backend)window.chapterFolder?.($add(root,'div','','links'),()=>catalog);
 if(!grade){$add(root,'p','Choose any class and chapter to play a visual lesson. Curated collections are also available below.');for(const g of [5,10]){let t=$add(root,'div','','apart');$add(t,'h3','Class '+g+' · Visual lessons');button(t,'All subjects →',()=>move(g));pickGrade(root,g)}return}
 const editions=catalog.filter(x=>x.grade===grade);
 const allBooks=[...orderedBooks,...books].filter(x=>x.g===grade);
 const list=allBooks.filter(x=>!(x.custom&&allBooks.some(y=>y.s===x.s&&!y.custom))&&!(x.actual&&allBooks.some(y=>y.c===x.c&&y.s===x.s&&!y.actual))),subjects=[...new Set([...list.map(x=>x.s),...editions.map(x=>x.subject)])].sort(window.subjectOrder);
 if(!subject){const more=$add(root,'div','','choose5');$add(more,'h3','Select a subject');const flow=$add(more,'div','','sub5');
 for(const s of subjects){
 let subset=list.filter(b=>b.s===s),total=subset.reduce((n,b)=>n+b.rows.length,0);
 const b=button(flow,'',()=>move(grade,s));$add(b,'small',({'Mathematics':'∑','Science':'⚗','English':'Aa','Social Science':'◎','Hindi':'अ','Kannada':'ಕ','Physics':'λ','Biology':'♧','Chemistry':'⚛','Physical Education':'↗','Arts':'✎','Economics':'₹'})[s]||'▤');
 const body=$add(b,'span');$add(body,'strong',s);$add(body,'span',subset[0]?.board==='KTBS'?'State · KTBS':!subset.length?'NCERT':subset.every(x=>x.custom)?'Guided study':'');
 }
 if(grade===5)$add(root,'p','Science and Social Science share Our Wondrous World.','foot');
 }
 let navs=$add(root,'div','','pad');
 if(subject){
 button(navs,'← All subjects',()=>move(grade));$add(navs,'strong','Class '+grade+'   /   '+subject);
 let picker=$add(navs,'select');picker.ariaLabel='Change subject';for(let s of subjects)picker.add(new Option(s,s,false,s===subject));picker.onchange=()=>move(grade,picker.value)
 }
 let extras=$add(root,'details'),sum=$add(extras,'summary',grade>=9?'All listed CBSE subjects & syllabus links':'More subjects & official books');
 if(subject)extras.hidden=true;let more=$add(extras,'div','','links');
 link(more,'NCERT textbook portal',portal);link(more,'CIET Class '+grade,'https://ciet.ncert.gov.in/audio-books?class='+grade);
 for(let [t,u] of new Map(cb[grade]||[]))link(more,t,u);
 for(const [s,[url,terms]] of Object.entries(window.topicPages?.[grade]||{})){
 const match=subject&&(s===subject||s.startsWith(subject+' '));
 const panel=$add(match?root:extras,'details');$add(panel,'summary',s+' · CBSE '+(grade>10?'XI–XII':grade)+' syllabus pages');
 const items=$add(panel,'div','','links');
 for(const [term,page] of Object.entries(terms))link(items,term+' · p. '+page,url+'#page='+page)
 }
 if(!subject)return
 const core=ordered(grade,subject);
 if(core.length){
  const bar=$add(root,'div','','links');
  const pick=$add(bar,'select');pick.ariaLabel='Choose book';pick.style.maxWidth='100%';
  const choices=core.concat(allBooks.filter(b=>b.s===subject&&!b.board&&!b.strand&&!core.some(x=>x.c===b.c&&x.rows.length===b.rows.length)));
  for(const [i,b] of choices.entries())pick.add(new Option((b.board==='KTBS'?'State · KTBS':b.board||'Extra')+' · '+b.t+' ('+b.rows.length+')',i,false,b===book));
  pick.onchange=()=>move(grade,subject,choices[+pick.value])
 }
 const available=editions.filter(x=>x.subject===subject);
 if(available.length){
  const bar=$add(root,'div','','links'),label=$add(bar,'label','NCERT textbook ');
  const pick=$add(label,'select');pick.ariaLabel='NCERT textbook';pick.style.maxWidth='100%';
  pick.add(new Option('Choose textbook and language',''));
  for(const b of available)pick.add(new Option(b.title+' · '+b.chapters+' chapters',b.code,false,b.code===book?.c));
  pick.onchange=()=>{const b=available.find(x=>x.code===pick.value);if(b)move(grade,subject,edition(b))};
  if(!book&&!list.some(b=>b.s===subject))return;
  if(!book)$add(bar,'small','Select an edition above for the complete textbook chapter list.');
 }
 if(!book){
 if(grade===7&&subject==='Science')button(root,'Solar system · Earth, Moon and Sun',()=>move(7,'Science',books.find(x=>x.c==='gecu1'),11),true);
 for(const item of list.filter(x=>x.s===subject)){
 const group=$add(root,'section','','books8');$add(group,'h3',item.t);
 const stack=$add(group,'div','','stack8');item.rows.forEach(([t],j)=>button(stack,(j+1)+' · '+chapterTitle(t),()=>move(grade,subject,item,j)))
 }
 return;
 }else{
 const bar=$add(root,'div','','links');if(!core.length&&list.filter(x=>x.s===subject).length>1)button(bar,'Books',()=>move(grade,subject));$add(bar,'h3',book.t);
 if(!book.custom&&!book.board)link(bar,'NCERT textbook',book.c?portal+'?'+book.c+'=0-'+({jeff1:9,fees1:14,aejm1:13,iemh1:15,iebe1:11}[book.c]||book.rows.length):portal);
 if(grade>=9&&subject!=='Hindi'&&book.board!=='KTBS'){const syllabusRow=(cb[grade]||[]).find(([s])=>s===subject||s.startsWith(subject+' '));if(syllabusRow)link(bar,'CBSE syllabus',syllabusRow[1])}
 if(book.a&&subject!=='Hindi')link(bar,'CIET audio index','https://ciet.ncert.gov.in/audio-book/'+book.a);
 const shelves=$add(root,'div','','both'),items=$add(shelves,'div','','chapters');
 book.rows.forEach(([t,u],i)=>{let b=button(items,book.board?book.numbers[i]+'. '+chapterTitle(t):t.match(/^(Chapter|Unit|Project|पाठ|\d)/i)?chapterTitle(t):(i+1)+'. '+chapterTitle(t),()=>move(grade,subject,book,i),i===row);if(i===row)items.scrollTop=b.offsetTop-20});
 let panel=$add(shelves,'div','','chapterpanel');
 if(row<0){$add(panel,'h3',window.studioText('Pick a chapter, unit or audio track'));$add(panel,'p','Listen to an available recording or add the matching chapter PDF to find passages by page. You can also ask a question in your lesson language.')}
 else chapter(panel);
 }
 $add(root,'p','Source guide · NCERT and CIET listings include different editions, language versions and supplementary tracks. Some books have partial coverage. Check your school’s edition and CBSE syllabus for assessed topics.','foot')
}
const words=s=>s.toLowerCase().match(/[\p{L}\p{M}\d]+/gu)||[];
const stopWords=new Set('a about after an are and at by can do explain for from how in is it of on or please tell the to what when which who why with me this my class chapter unit part lesson'.split(' '));
function tokens(s){return [...new Set(words(s).filter(w=>!stopWords.has(w)&&w.length>1))]}
const tags=[['acid','base','salts'],['cell'],['bond'],['chemical reaction'],['counting'],['circuit'],['electricity'],['senses'],['food chain'],['fraction','equal share'],['addition','add '],['plant','flower'],['habitat'],['time','clock','day?'],['times','multiplication'],['zero','integer'],['equation','algebra'],['sound'],['gravity'],['heredity'],['life processes','circulat'],['reflection','light','mirror'],['living creature'],['magnet'],['force'],['plant','life processes'],['shape','round'],['earth','space','solar'],['states of water','matter'],['trigonometr'],['water','rain']];
function chapter(p){
 const [title,url]=book.rows[row];$add(p,'h3',chapterTitle(title));
 const note10=newNotes[book.ids?.[row]];
 const downloads=$add(p,'div','','links chapterDownloads');
 const board=book.board==='KTBS'?'State · KTBS':'NCERT';
 const open=link(downloads,board+' · '+tr('Open textbook','पाठ्यपुस्तक खोलें','ಪಠ್ಯಪುಸ್ತಕ ತೆರೆಯಿರಿ','பாடநூலைத் திற'),book.portal||portal);
 open.className='outline';
 const file=$add(downloads,'input');file.id='chapterFile';file.type='file';file.accept='.pdf,.txt,.json';file.hidden=true;
 file.setAttribute('aria-label',ui('Add your chapter PDF, TXT or JSON for page references'));
 const chooseFile=()=>{file.value='';file.click()};
 button(downloads,ui('Add chapter PDF'),chooseFile,true);
 const more=$add(downloads,'details');
 $add(more,'summary',ui('More sources'));
 const sources=$add(more,'div','','links tools10');
 button(sources,ui('Scan downloaded PDF'),chooseFile);
 const tools10=$add(p,'div','','links tools10');
 const ready=$add(p,'small','','sceneBadge');ready.role='status';
 window.schoolStatus12?.then(s=>{if(s?.primary==='gemini')$add(p,'small','Gemini animations send cleaned page text. Keep personal details out of uploads.')});
 const directActions=$add(p,'div','','links');
 const simple=$add(p,'section','','example5');simple.hidden=true;
 const slot=$add(p,'div','','slot10');
 const reader=schoolMode()===0;
 let queueKey='',activeText='',activePage=0,activeResult,signs=reader;
 const show10=(list,source)=>{
 window.halt10?.();slot.replaceChildren();
 window.follow10(slot,chapterTitle(title),list,source,0,queueKey);
 };
 if(reader&&note10)show10([note10.slice(3,5).join('\n\n')],'Luma study guide');

 if(reader&&book.c==='gecu1'&&row===11){
 button(tools10,'Watch six signs',()=>{schoolPlayer('Space · ISL vocabulary');const v=$add($('media'),'video');v.controls=true;v.playsInline=true;v.src='./sign-reel10.mp4';v.play().catch(()=>{});link($('media'),'Download practice video','./sign-reel10.mp4').download='Luma-Sign-and-Read.mp4'},true);
 button(tools10,'Practise Earth · Sun · Moon',()=>{show10(['Earth. Sun. Moon. Star. Day. Night.'],'Key signs');slot.querySelector('button').click()});
 }
 if(reader&&note10)button(tools10,'Read study guide',()=>{show10([note10.slice(3,5).join('\n\n')],'Luma study guide');slot.scrollIntoView({block:'start',behavior:'instant'})});
 const chapterInfo={grade,subject,chapter_title:title,chapter_index:row,chapter_id:[grade,subject,book.c||book.t,row].join(':')};
 const guide=note10?.slice(3,5).join(' ')||'';
 function updateActions(index,text,result){
  if(result?.blocks)result.blocks.chapter=chapterInfo;
  activePage=index;activeText=text||'';activeResult=result;
  simple.hidden=true;simple.replaceChildren();
  ready.textContent=text===null?ui('Reading chapter…'):pages.length?
   (text?'✓ '+tr('Ready','तैयार','ಸಿದ್ಧ','தயார்')+' · '+(index+1)+' / '+pages.length:ui('No readable text on this page.')):
   !reader?'PDF · TXT · JSON':tr('Download PDF → Scan to generate animation & ISL','PDF डाउनलोड करें → एनिमेशन और ISL के लिए स्कैन करें','PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ → ಅನಿಮೇಷನ್ ಮತ್ತು ISL ಗಾಗಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ','PDF பதிவிறக்கி அனிமேஷன் மற்றும் ISL பெற ஸ்கேன் செய்யவும்');
  for(const b of directActions.children)b.disabled=text===null
 }
 const action=(name,run)=>button(directActions,name,()=>{
  if(!activeText)return chooseFile();
  pause();window.halt10?.();run()
 });
 action(tr('Simplified text','सरल पाठ','ಸರಳ ಪಠ್ಯ','எளிய உரை'),()=>{
  simple.hidden=false;simple.replaceChildren();
  const bullets=activeResult?.blocks.filter(b=>b.type!=='teacher_note'&&b.type!=='heading').flatMap(b=>b.narration_bullets);
  const lines=window.shortNarration(bullets?.length?bullets:[activeText],12);
  for(const line of (lines.length?lines:[activeText]).slice(0,8))$add(simple,'p',line);
  simple.scrollIntoView({block:'nearest'})
 });
 function playVisual(){
  pause();window.halt10?.();
  const index=activePage,selection=deck.querySelector('.active13');
  const blocks=activeResult?.blocks;
  const block=blocks?.find(b=>String(b.id)===selection?.dataset.blockId);
  const query=p.querySelector('#schoolQ')?.value.trim();
  const curated=!query&&!pages.length&&[5,10].includes(grade)&&!!note10;
  if(!query&&!pages.length&&!guide&&related.length&&[5,10].includes(grade))return scenePlay(related[0]);
  visualLessons.play({chapter:{...chapterInfo,isCurrent:()=>p.isConnected&&activePage===index},title:chapterTitle(title),
   text:activeText||guide,query,blocks:query?null:blocks,block:query?null:block,
   pageIndex:index,totalPages:pages.length||1,canvas:query?null:activeResult?.canvas,curated})
 }
 button(directActions,'Play visual lesson',playVisual,true);
 button(directActions,tr('Animated explanation','एनिमेशन से समझें','ಅನಿಮೇಷನ್ ವಿವರಣೆ','அசைவூட்ட விளக்கம்'),()=>{
  if(!activeText||![5,10].includes(grade)||!teachingBeats([activeText]).length)return playVisual();
  pause();window.halt10?.();
  const first=activeResult?.blocks.find(b=>b.type!=='teacher_note'&&b.type!=='heading'&&b.narration_bullets.length);
  if(first)return playDocument(documentLesson.plan(activeResult.blocks,first,activeResult.canvas,true));
  if(teachingBeats([activeText]).length)window.playChapterText(chapterTitle(title),activeText,chapterInfo,activePage,pages.length||1);else ready.textContent=ui('No readable text on this page.')
 });
 if(reader)action(tr('Sign & read (ISL)','संकेत और पठन (ISL)','ಸಂಕೇತ ಮತ್ತು ಓದು (ISL)','சைகையுடன் படி (ISL)'),()=>{
  signs=true;
  if(!slot.querySelector('.follow10'))show10([activeText],pages.length?'Page '+(activePage+1)+' of '+pages.length:'Luma study guide');
  slot.scrollIntoView({block:'center'});slot.querySelector('.control10 button')?.click()
 });
 updateActions(0,guide);
 const loading10=$add(p,'small','');loading10.role='status';
 const deck=$add(p,'div','','book13');
 const originalFirst=()=>slot.before(loading10,deck);
 if((book.c==='gecu1'&&row===9)||(book.c==='jesc1'&&row===4))button(tools10,'Photosynthesis lab',()=>plant11(),true);
 window.depthPane(p,book,row);
 const known=book.ids?.[row]!=null;
 if(!known&&!reader&&!pages.length){
 const note=$add(p,'section','','read5');
 $add(note,'strong','Read with the recording');
 $add(note,'p','Read the local chapter below or add your own PDF. You can also paste a passage to watch it with narration.');
 }
 
 window.chapterReader?.(p,book,row);
 if(url){
 const audioBox=$add(p,'section','','audio9');
 $add(audioBox,'strong','Full CIET recording');
 $add(audioBox,'p',known?'Follow the study notes above or add the PDF for the full text. The summary is shorter than this recording.':'Use the page controls to follow along at your own pace.');
 const a=$add(audioBox,'audio');a.onplay=()=>{window.halt10?.();pause();window.endMovie?.()};a.controls=true;a.preload='none';a.src='https://ciet.ncert.gov.in'+url;a.setAttribute('aria-label',title);
 a.onerror=()=>{if(a.isConnected){a.remove();$add(p,'p',window.studioText('Audio could not load here. Use the CIET audio index above.'))}};
 }
 let controls=$add(p,'div','','links');if(schoolMode()===0&&subject!=='Hindi')button(controls,'Sign & ask',()=>nav('sign'));button(controls,'Scan a question',()=>nav('book'));
 const related=tags.flatMap((terms,i)=>terms.some(t=>title.toLowerCase().includes(t))?[i]:[]);
 const direct=window.depthLinks(book,row);if(direct.length)related.splice(0,related.length,...direct);
 if(book.a===166&&row===7)related.splice(0,related.length,28,30);
 for(let k=related.length-1;k>=0;k--)if(courses[related[k]]?.grade!==grade||subject==='Hindi')related.splice(k,1);
 if(related.length){let quick=$add(p,'div','','links');button(quick,'▶ Visual lesson',()=>scenePlay(related[0]),true);button(quick,'Theory & quiz',()=>schoolLesson(related[0]));controls.after(quick);$add(p,'small','Related Luma lessons');let l=$add(p,'div','','pad');for(let i of related)button(l,schoolTitle(i),()=>schoolLesson(i))}
 if(related.length)button(p,tr('Explain a key idea','एक विचार समझाएँ','ವಿವರಿಸಿ','விளக்கவும்'),()=>{$('schoolQ').value=courses[related[0]].title[0];respond('schoolQ','schoolReply')});

 const recording=p.querySelector('.audio9');if(recording){recording.style.position='sticky';recording.style.top='74px';recording.style.zIndex='2'}
 function renderPages(){
  const cards=document.createElement('div');
  window.pages7?.(deck,pages,pdf9,numbered,(index,text,result)=>{
   queueKey=pdf9?pdfPaging.state(pdf9).positionKey+":"+index:"";
   updateActions(index,text,result);
   cards.replaceChildren();
   if(text===null){
    stopReading();slot.replaceChildren();
    const reply=p.querySelector('#schoolReply');
    if(reply){reply.pending?.abort();reply.seq=(reply.seq||0)+1;reply.replaceChildren()}
    return
   }
   if(signs&&text)show10([text],'Page '+(index+1)+' of '+pages.length);
   if(text)window.studyDeck(cards,[text],true,index)
  },chapterInfo);
  deck.append(cards);
  if(!pdf9&&pages.some(x=>x.trim()))window.studyDeck(cards,pages,numbered)
 }
 if(pages.length)renderPages();
 let status=$add(p,'small',reading||ui('Processed on this device. PDFs up to 12 MB and 100 pages.'));status.role='status';
 if(recording)recording.after(status)
 file.onchange=()=>loadChapter(file.files[0],true);
 const initial=revision;
 const library=window.chapterLibrary?.(sources,book,row,loadChapter,()=>slot.isConnected&&initial===revision&&!pages.length,loading10,()=>catalog);
 if(pages.length){loading10.textContent=reading;originalFirst()}
 button(sources,ui('Paste chapter text'),()=>{
 const existing=slot.querySelector('.paste10 textarea');
 if(existing)return existing.focus();
 const box=$add(slot,'div','','paste10'),input=$add(box,'textarea');input.placeholder='Paste text here';input.rows=5;input.maxLength=200000;
 button(box,'Read pasted chapter',()=>{
  const text=input.value.trim();if(!text)return;
  if(reader)show10([text],'Your text');
  else loadChapter(new File([text],'chapter.txt',{type:'text/plain'}));
 },true);input.focus()
 });
 async function loadChapter(f,remember=false,libraryCopy=false){
 if(!f||!slot.isConnected)return;
 loading10.textContent=ui('Reading chapter…');let ver=++revision;releasePdf();pages=[];reading='';deck.replaceChildren();slot.replaceChildren();updateActions(0,null);let doc;
 try{
 if(f.size>(libraryCopy?50331648:12582912))throw Error();
 let data=[],description=f.name;status.textContent=ui('Reading…');
 if(/\.json$/i.test(f.name)){
  const entry=await window.readChapterJSON(f,book.g,library.ref);
  data=entry.pages;description=entry.title+' · '+entry.source
 }else if(/\.txt$/i.test(f.name))data=window.textSections(await f.text());
 else{
 doc=await pdfPaging.open(f,libraryCopy?500:100,library?.id,subject==='Kannada'?'kan':subject==='Hindi'?'hin':'eng');
 pdfPaging.state(doc).chapter=chapterInfo;
 data=Array(doc.numPages).fill('');
 }
 if(!doc&&!data.length)throw Error();if(!slot.isConnected)return;if(ver===revision){pdf9=doc;numbered=!!doc||/\.json$/i.test(f.name);doc=null}
 if(ver===revision){pages=data;renderPages();status.textContent=reading=data.length+(numbered?' pages · ':' sections · ')+description;loading10.textContent=reading;
 originalFirst();
 if(remember)await library?.save(f);
 if(remember&&deck.isConnected)deck.scrollIntoView({block:'start'})}
 }catch{if(ver===revision)updateActions(0,guide);if(ver===revision)loading10.textContent=status.textContent=ui('Choose a PDF, TXT or matching chapter JSON up to 12 MB and 100 pages.')}finally{doc?.destroy()}
 };
 let form=$add(p,'form','','askline'),q=$add(form,'input');q.id='schoolQ';q.placeholder=tr('Ask about this chapter','इस अध्याय से पूछें','ಈ ಪಾಠದ ಬಗ್ಗೆ ಕೇಳಿ','இந்தப் பாடம் பற்றி கேளுங்கள்');q.setAttribute('aria-label',q.placeholder);q.required=true;q.maxLength=600;
 let submit=$add(form,'button',tr('Ask','पूछें','ಕೇಳಿ','கேள்'),'primary');submit.type='submit';
 if(subject==='Hindi'){q.placeholder='इस पाठ के बारे में पूछें';submit.textContent='पूछें'}
 const result=$add(p,'div','','reply');result.id='schoolReply';result.role='status';
 q.oninput=()=>{result.seq=(result.seq||0)+1;result.replaceChildren();pause()};form.onsubmit=e=>{e.preventDefault();respond('schoolQ','schoolReply')};
 if(book.ids){const action=$add(p,'div','','links');
 const tags=subject==='Hindi'?['सार बताइए','लेखक कौन हैं?','मुख्य प्रश्न']:['Explain this chapter','Give an example','Quiz question'];
 if(subject==='Hindi'&&!book.authors)tags.splice(1,1);
 for(let prompt of tags)button(action,prompt,()=>{q.value=prompt;respond('schoolQ','schoolReply')});
 const pane=p.querySelector('.read5');if(pane)pane.after(form,action,result)
 }
 if(row+1<book.rows.length)button(p,'Next entry →',()=>move(grade,subject,book,row+1));
}
function passages(q){
 const terms=tokens(q.normalize('NFKC'));if(!terms.length)return [];
 const hits=[];
 pages.forEach((s,i)=>{
 if(pdf9&&i!==pdfPaging.state(pdf9).activePageIndex)return;
 const a=s.replace(/\s+/g,' ').split(/(?<=[.!?।])\s+/u).flatMap(v=>v.match(/.{1,500}/gu)||[]);
 for(let j=0;j<a.length;j++){
 let set=new Set(words(a[j])),score=terms.filter(w=>set.has(w)).length;
 if(score>=Math.max(Math.min(terms.length,2),Math.ceil(terms.length*.55)))hits.push({score,i:i+1,text:a.slice(j,j+2).join(' ').slice(0,650)})
 }
 });return hits.sort((a,b)=>b.score-a.score).slice(0,2)
}
window.schoolSearch=(el,q)=>{
 if(!book||row<0||!pages.length||el.id!=='schoolReply')return false;
 let hits=passages(q);if(!hits.length){el.textContent=ui('No matching passage. Try keywords from this page.');window.providerNotice?.(el,q);return true}
 output(el,tr('From your chapter','आपके अध्याय से','ನಿಮ್ಮ ಪಾಠದಿಂದ','உங்கள் பாடத்திலிருந்து'),hits.map(h=>(numbered?'p. ':'§ ')+h.i+' · '+h.text),label()+' • Original document language');
 if(backend)window.schoolStatus12?.then(s=>{if(s?.primary==='local'&&s.local&&el.isConnected)button(el,'Simplify with Ollama',async()=>{
 const token=el.seq;const ok=await window.schoolLocal(q,el,token,hits.map(h=>(numbered?'p. ':'§ ')+h.i+' '+h.text).join(' '));if(ok&&token===el.seq)$add(el,'small',(numbered?'Source pages · ':'Source sections · ')+hits.map(h=>h.i).join(', '));if(!ok)toast(el.failure||'The original passage is still visible.')
 })});
 return true
};
window.schoolLocal=async(q,el,seq,excerpt='')=>{
 if(!window.aiAvailable)return false;
 el.pending?.abort();
 const controller=el.pending=new AbortController(), language=lang;
 if(el.id==='response'&&window.cancelDemo)window.cancelDemo.hidden=false;
 const timeout=setTimeout(()=>controller.abort(),65000);
 const stale=()=>el.seq!==seq||lang!==language||el.pending!==controller;
 const cloud=!!$('vertex7')?.checked&&el.id==='response'&&(await window.schoolStatus12)?.primary!=='gemini';
 const hdr={'Content-Type':'application/json'};
 if(cloud)hdr['X-Luma-Provider']='vertex';
 try{
 const available=await window.schoolStatus12;
 const gemini=!cloud&&available?.primary==='gemini';
 if(!cloud){
  if(stale())return true;
  if(available?.error||available?.primary==='missing-key')return false
  if(available?.primary==='restricted'){el.failure=window.providerConfig(available.primary);return false}
  if(!gemini&&!(available?.primary==='local'&&available.local===true))return false;
  if(excerpt&&gemini){el.failure=window.studioText('Document kept private. Use a prepared lesson or ask using a topic only.');return false}
 }
 const r=await window.aiFetch('/api/school-help',{method:'POST',headers:hdr,body:JSON.stringify({question:q.slice(0,600),profile:schoolMode(),context:el.id==='schoolReply'?label().slice(0,300):'',language,excerpt}),signal:controller.signal});
 const d=await r.json().catch(()=>null);if(stale())return true;
 if(!r.ok){
  const message=d?.error?.message||d?.message||d?.detail;
  if(window.aiOfflineResponse(r)){el.offline=true;return false}
  el.failure=(gemini||cloud?'Gemini ':'')+window.providerError(r.status,message);
  if(!cloud)return false;
  el.textContent=el.failure;return true
 }
 if(d.provider!==(cloud?'vertex':gemini?'gemini':'local')||!Array.isArray(d.steps)||!d.steps.length||d.steps.some(x=>typeof x!=='string'||!x.trim()))throw Error();
 el.dataset.lessonProvider=d.provider;el.dataset.cue=d.cue||'';if(d.labels?.length===3)el.dataset.visual='flow7'+JSON.stringify(d.labels);else if(d.cue==='plant')el.dataset.visual='plant12';
 delete el.failure;
 output(el,(d.cached?'Cached · ':'')+(cloud?'Google Cloud · Adult lab':gemini?'Gemini':excerpt?'Simplified passage · Ollama':'Ollama'),d.steps,excerpt?'Based on the supplied text · Verify against the original':(d.cached?'Cached answer':'Generated answer')+' · Check with your teacher');return true
 }catch{
 if(stale())return true;
 el.failure=controller.signal.aborted?window.providerError(504):ui('Server unreachable or invalid response. Check the connection and retry.');
 if(cloud)el.textContent='Google Cloud unavailable · '+el.failure;
 return cloud
 }finally{clearTimeout(timeout);if(el.pending===controller){el.pending=null;if(el.id==='response'&&window.cancelDemo)window.cancelDemo.hidden=true}}
};
window.schoolEnd=(el,q)=>{
 el.textContent=tr('I couldn’t verify this in my lessons. Try a chapter PDF or ask your teacher.','पाठ में उत्तर नहीं मिला। अध्याय की PDF जोड़ें या शिक्षक से पूछें।','ಪಾಠದಲ್ಲಿ ಉತ್ತರ ಸಿಗಲಿಲ್ಲ. PDF ಸೇರಿಸಿ ಅಥವಾ ಶಿಕ್ಷಕರನ್ನು ಕೇಳಿ.','பாடத்தில் பதில் கிடைக்கவில்லை. PDF சேர்க்கவும் அல்லது ஆசிரியரிடம் கேளுங்கள்.');
 const l=$add(el,'div','','links');button(l,'School library',()=>nav('catalog'));link(l,'Official textbooks',portal);
 const terms=tokens(q);
 let ranks=books.flatMap(b=>b.rows.map(([t],i)=>({b,i,t,score:tokens(t).filter(w=>terms.includes(w)).length}))).filter(x=>x.score).sort((a,b)=>b.score-a.score||Number(b.b.g===grade)-Number(a.b.g===grade));
 for(let {b,i,t} of ranks.slice(0,3))button(l,classLabel()+' '+b.g+' · '+chapterTitle(t),()=>{nav('catalog');move(b.g,b.s,b,i)})
};
window.askDepth=(el,q)=>window.askNotes(el,q,book,row);
window.goNote=i=>{let b=books.find(b=>b.ids?.includes(i));if(b){nav('catalog');move(b.g,b.s,b,b.ids.indexOf(i))}};
for(let g=1;g<=12;g++)button($('home5').lastElementChild,'Class '+g,()=>{choosePath(2);move(g)});
window.chapter8=(el,q)=>window.explain8?.(el,q,book,row);
window.schoolContext=label;
window.read7=(code,n)=>{const item=catalog.find(x=>x.code===code);let b=orderedBooks.find(x=>x.c===code)||books.find(x=>x.c===code&&!x.strand);if(item&&(!b||n>b.rows.length))b=edition(item);if(b&&n>0&&n<=b.rows.length){nav('catalog');move(b.g,b.s,b,n-1)}};

window.schoolDraw=draw;
window.pickConcept=()=>{
 const shell=$('picker5');shell.replaceChildren();let bar=$add(shell,'div','','apart');$add(bar,'h2','Jump to a concept');button(bar,'Close',()=>shell.close());
 const grid=$add(shell,'div','','jump5');
 const cols=['Class','Subject','Chapter or concept'].map(t=>{let section=$add(grid,'section');$add(section,'h3',t);return $add(section,'div')});
 function setGrade(g){
 cols.forEach(c=>c.replaceChildren());
 for(let v=1;v<=12;v++)button(cols[0],'Class '+v,()=>setGrade(v),v===g);
 const list=[...orderedBooks,...books.filter(b=>!ordered(g,b.s).length)].filter(x=>x.g===g),subjects=[...new Set(list.map(x=>x.s))].sort(window.subjectOrder);
 function setSubject(sub){
 cols[1].replaceChildren();cols[2].replaceChildren();
 for(const s of subjects)button(cols[1],s,()=>setSubject(s),sub===s);
 for(const r of courses.filter(r=>r.grade===g&&(sub==='Science'&&r.subject!=='Maths'||sub==='Mathematics'&&r.subject==='Maths'))){
 button(cols[2],'▶ '+schoolTitle(r.id),()=>{shell.close();schoolLesson(r.id)})
 }
 for(let b of list.filter(x=>x.s===sub)){
 $add(cols[2],'strong',b.t);b.rows.forEach(([t],j)=>button(cols[2],chapterTitle(t),()=>{shell.close();nav('catalog');move(g,sub,b,j)}))
 }
 }
 setSubject(g===grade&&subjects.includes(subject)?subject:subjects[0])
 }
 setGrade(grade||5);shell.showModal()
};

})();
