from analyse_trials import analyse, labels
import csv,json
import pytest
def test_trial_scoring(tmp_path):
    f=tmp_path/'synthetic.csv'
    with f.open('w',newline='') as out:
        w=csv.writer(out);w.writerow('session trial participant lighting expected predicted landmarks'.split())
        for p in range(3):
            for i,name in enumerate(labels):
                w.writerow([str(p),i,'P0'+str(p),'Dim',name,'No hand' if i==0 else name,
                    'null' if i in (0,5) else json.dumps([[i/10,0,0]]*21)])
    r=analyse([f]);assert r['trials']==18 and r['true_rows_predicted_columns'][0][5]==3
    assert r['overall_agreement']==pytest.approx(5/6)
    assert 'experimental_classifier' in r
    with pytest.raises(ValueError):analyse([f,f])
