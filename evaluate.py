"""Run from the repository root. The follow-up probes are frozen, authored development checks."""
from pathlib import Path
import csv, os, statistics, time
os.environ.update(LLM_PROVIDER="fallback", EMBEDDING_PROVIDER="scikit")
from backend.app.services.rag.retriever import curriculum_retriever as db
from tutor_check import CASES, LANGS, score
PROBES=[
 ("Photosynthesis","What does chlorophyll do in a leaf?","क्लोरोफिल पौधों के लिए क्यों ज़रूरी है?","ಕ್ಲೋರೊಫಿಲ್ ಸಸ್ಯಕ್ಕೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ?"),
 ("Water Cycle","Where does water vapour go after evaporation?","जल वाष्प से बादल कैसे बनते हैं?","ಆವಿಯಿಂದ ಮೋಡಗಳು ಹೇಗೆ ರೂಪುಗೊಳ್ಳುತ್ತವೆ?"),
 ("Fractions","Do two quarters make a half?","क्या दो चौथाई एक आधे के बराबर हैं?","ಎರಡು ಕಾಲು ಭಾಗಗಳು ಅರ್ಧವಾಗುತ್ತವೆಯೇ?"),
 ("Solar System","Which object does Earth orbit?","पृथ्वी किसकी परिक्रमा करती है?","ಭೂಮಿ ಯಾವುದರ ಸುತ್ತ ಸುತ್ತುತ್ತದೆ?"),
 ("Magnets","How does a compass needle point north?","कम्पास की सुई उत्तर दिशा कैसे दिखाती है?","ದಿಕ್ಸೂಚಿ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ?"),
 ("Human Circulatory System","What do veins carry to the heart?","नसें हृदय तक क्या पहुँचाती हैं?","ಹೃದಯಕ್ಕೆ ಶುದ್ಧ ರಕ್ತ ಹೇಗೆ ಬರುತ್ತದೆ?"),
 ("","Can you teach me to bake bread?","केक बनाने की विधि क्या है?","ಅಡುಗೆ ಮಾಡುವುದು ಹೇಗೆ?"),
 ("","How do I design a logo?","चित्रकारी कैसे सीखें?","ಕಥೆ ಬರೆಯುವುದು ಹೇಗೆ?"),
]
def run(data,name):
    rows=[]
    for i,lang in enumerate(LANGS,1):
        pack=[]
        for case in data:
            start=time.perf_counter()
            found=db.retrieve(case[i],top_k=3)
            ms=round((time.perf_counter()-start)*1000,3)
            row=dict(language=lang,query=case[i],expected=case[0] or 'OUT_OF_SCOPE',threshold=.15,ms=ms,**score(case[0],found))
            pack.append(row)
        print(name, lang,'Top 1',sum(x['hit1'] for x in pack[:6]),'/6, top 3',sum(x['hit3'] for x in pack[:6]),'/6, false accepts',sum(x['false_accept'] for x in pack[6:]),'/2')
        rows.extend(pack)
    with (Path('results')/(name+'.csv')).open('w',encoding='utf-8-sig',newline='') as f:
        writer=csv.DictWriter(f,fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
if __name__=='__main__':
    Path('results').mkdir(exist_ok=True)
    run(CASES,'glossary')
    run(PROBES,'follow_up')
