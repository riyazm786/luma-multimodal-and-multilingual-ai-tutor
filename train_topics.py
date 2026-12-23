"""Fit a compact character TF-IDF nearest-example topic retriever. Synthetic English data."""
import json,re
from pathlib import Path
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import f1_score
from sklearn.metrics.pairwise import linear_kernel
root=Path(__file__).parent
train=[
'how to trade stocks|buy and sell shares|share market for beginners|how to start investing in stocks|what happens when a share price falls|paper trade example',
'how do neural nets learn|train a neural net|layers of neurons|deep neural net|deep lerning|deep learning model',
'negative whole numbers|subtract on a number line|how to subtract below zero|numbers less than zero|adding negative numbers',
'words that describe nouns|words describing a noun|describing a kite|how to describe a noun|adjectve example',
'why does the sky look blue|what makes the sky blue|why is the sky reddish at sunset|blue colour of the sky',
'what does AI mean|what is artificial inteligence|how can computers learn|how machines learn from data|meaning of AI',
'how web pages load|how does a webpage load|how the web works|what happens when I visit a website|domain name system',
'comparison using like or as|comparing things with like or as|direct comparison in poetry|similie vs metaphore',
'verb for an action happening now|present progressive|action in progress|daily routine verb tense',
'what does percent mean|out of a hundred|25 percent of 80|one quarter as a percent|meaning of percent']
val=['how do i trade stocks','how do neural nets work','subtract below zero','describe a noun','why the sky looks blue','can computers learn','how does the web work','comparison with like or as','action happening now','what is percent',
'trade winds','brain neurons','whole wheat','noun and pronoun','what is a sunset','what does RAM mean','web design','write poetry','action movies','one quarter of a pizza','how do i start a business','a number puzzle','share a photo']
test=['teach me how to trade stocks','how are neural nets trained','what are numbers below zero','words that describe a noun','why is the sky coloured blue','how do machines learn from data','how do web pages load','compare using like or as','what is present progressive','what is the meaning of percent',
'what is a bond','what is a computer','how to bake a cake','animals of india','is the moon blue','how to buy books','who invented the telephone','explain trade routes','what is animation','how does photosynthesis work']
def clean(s):return ' '.join(re.findall('[a-z0-9]+',s.lower()))
examples=[(i,clean(s)) for i,b in enumerate(train) for s in b.split('|')]
v=TfidfVectorizer(analyzer='char',ngram_range=(3,3),lowercase=False)
x=v.fit_transform(s for i,s in examples)
def scores(q):return linear_kernel(v.transform(map(clean,q)),x)
def predict(m,t):
 return [examples[row.argmax()][0] if row.max()>=t else -1 for row in m]
def gold(q):return list(range(10))+[-1]*(len(q)-10)
m=scores(val)
threshold=max([t/100 for t in range(55,91)],key=lambda t:(f1_score(gold(val),predict(m,t),average='macro'),t))
d={'threshold':threshold,'idf':{k:float(v.idf_[n]) for k,n in v.vocabulary_.items()},'examples':examples}
(root/'frontend/public/studio/topics.js').write_text('window.topicIndex='+json.dumps(d)+';')
results=list(zip(test,gold(test),predict(scores(test),threshold)))
print(len(examples),threshold,sum(y==p for q,y,p in results),len(results))
(root/'results/topics.json').write_text(json.dumps({'training':train,'calibration':val,'threshold':threshold,'test':results},indent=2))

