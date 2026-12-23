"""Summarize exported Luma trial CSVs. Optional grouped training needs landmark consent."""
import argparse,csv,json,math
from pathlib import Path
from collections import Counter
from sklearn.metrics import classification_report,confusion_matrix
from sklearn.model_selection import LeaveOneGroupOut,cross_val_predict
from sklearn.ensemble import RandomForestClassifier
import numpy as np

labels=['Open palm','Fist','Two fingers','Index finger','Other','No hand']
def analyse(files):
    rows=[];seen=set()
    for filename in files:
        with open(filename,encoding='utf-8-sig',newline='') as f:
            for r in csv.DictReader(f):
                uid=(r['session'],r['trial'])
                if uid in seen:raise ValueError('Duplicate observation. Use one export per session.')
                seen.add(uid)
                if r['expected'] not in labels or r['predicted'] not in labels:raise ValueError('Unknown label')
                rows.append(r)
    if not rows: raise ValueError('No observations')
    y=[r['expected'] for r in rows]; pred=[r['predicted'] for r in rows]
    result={'trials':len(rows),'participants':len(set(r['participant'] for r in rows)),
            'overall_agreement':sum(a==b for a,b in zip(y,pred))/len(y),
            'matrix_order':labels,'true_rows_predicted_columns':confusion_matrix(y,pred,labels=labels).tolist(),
            'metrics':classification_report(y,pred,output_dict=True,zero_division=0),
            'misfires_on_negative_trials':sum(a in labels[-2:] and b in labels[:4] for a,b in zip(y,pred)),
            'negative_trials':sum(a in labels[-2:] for a in y),
            'lighting_counts':dict(Counter(r['lighting'] for r in rows))}
    x=[];targets=[];people=[]
    for r in rows:
        pts=json.loads(r['landmarks'] or 'null')
        if pts is None or r['expected']=='No hand':continue
        v=np.asarray(pts,dtype=float)
        if v.shape!=(21,3) or not np.isfinite(v).all():raise ValueError('Invalid landmarks')
        x.append(v.ravel());targets.append(r['expected']);people.append(r['participant'])
    result['usable_landmark_trials']=len(x)
    if len(set(people))>=3 and all(len({p for p,t in zip(people,targets) if t==c})>=2 for c in labels[:4]):
        model=RandomForestClassifier(n_estimators=120,random_state=23,class_weight='balanced')
        guesses=cross_val_predict(model,np.array(x),np.array(targets),groups=people,cv=LeaveOneGroupOut())
        result['experimental_leave_one_person_out_detected_hands_only']=classification_report(targets,guesses,output_dict=True,zero_division=0)
    else:
        result['experimental_classifier']='Skipped. Need consented landmarks from at least 3 distinct adults, each command represented by at least 2 people. Use one code per person.'
    return result
if __name__=='__main__':
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('files',nargs='+')
    a=ap.parse_args()
    report=analyse(a.files)
    Path('results').mkdir(exist_ok=True)
    Path('results/gesture_summary.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
    print('Trials:',report['trials'],'Label agreement:',round(report['overall_agreement']*100,1),'%')
    print('See results/gesture_summary.json for the confusion matrix and classifier status.')
