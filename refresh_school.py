import re,html,json,os,urllib.parse as u
from pathlib import Path
import tempfile,urllib.request,concurrent.futures
out=Path(__file__).resolve().parent/'school-data.candidate.js'
cache=tempfile.TemporaryDirectory()
os.chdir(cache.name)
def get(pair):
 name,url=pair
 with urllib.request.urlopen(url,timeout=45) as r:
  data=r.read()
  if len(data)<5000:raise ValueError(url)
  Path(name).write_bytes(data)
get(('8','https://cbseacademic.nic.in/curriculum_2027.html'))
with concurrent.futures.ThreadPoolExecutor(3) as pool:
 list(pool.map(get,[(f'cl{i}',f'https://ciet.ncert.gov.in/audio-books?class={i}') for i in range(1,13)]))
 ids=set(re.findall(r'/audio-book/([0-9]+)', ''.join(p.read_text(encoding='utf8') for p in Path('.').glob('cl*'))))
 list(pool.map(get,[('a'+i,'https://ciet.ncert.gov.in/audio-book/'+i) for i in ids]))
def clean(s):return ' '.join(html.unescape(s).split())
books=[]
def add(g,s,t,n='',c='',a=0):
 rows=[(v,'') for v in n.split('|')] if type(n)==str and n else n or []
 books.append(dict(g=g,s=s,t=t,rows=rows,c=c,a=a))
codes={118:'aejm1',117:'ahsr1',116:'bemr1',120:'bhsr1',121:'bejm1',124:'chve1',125:'cesa1',126:'cemm1',146:'desa1',148:'deev1',147:'deky1',157:'eesa1',133:'ehve1',166:'fecu1',167:'fsde1',168:'fees1',169:'fekb1',174:'fekr1',177:'fhcu1',152:'gecu1',155:'gegp1',149:'gekr1',139:'ghcu1',128:'hecu1',130:'hegp1',131:'hhml1',143:'hsde1',186:'iemh1',187:'iebe1',98:'jess1',104:'jeff1'}
for grade in range(1,13):
 for key,title,sub in re.findall(r'audio-book/(\d+).*?name mb-2">([^<]+).*?subject">Subject: ([^<]+)',Path(f'cl{grade}').read_text(encoding='utf8'),re.S):
  k=int(key);sub=clean(sub)
  if sub.startswith('Physical'):sub='Physical Education'
  if sub=='SS':sub='Social Science'
  if sub=='Mathemstics':sub='Mathematics'
  items=[]
  for lab,url in re.findall(r'<div class="title">([^<]+)</div>.*?source src="([^"]+)',Path('a'+key).read_text(encoding='utf8'),re.S):
   lab=clean(lab)
   path=u.unquote(html.unescape(url)).split('/')[-1].rsplit('.',1)[0].replace('_',' ')
   name=re.split(r'(?i)(?:chapter|unit|project|ch|adhyay)[ -]*\d+[ -]*',path)
   if len(name)>1 and re.match(r'^(?:Unit[- ]*\d+ )?(Chapter|Unit|Project)[- ]*\d+$',lab,re.I) and len(name[-1])>3:
    lab+=' · '+clean(name[-1]).replace(' nd Down',' and Down')
   if not url.startswith('/storage/'):url=''
   items.append([lab,html.unescape(url)])
  def order(item):return [int(i) for i in re.findall(r'\d+',item[0])[:2]] or [999]
  if k not in [104,100,103,115,116,117]:items.sort(key=order)
  add(grade,sub,clean(title),items,codes.get(k,''),k)
def fill(k,s):
 b=next(b for b in books if b['a']==k)
 b['rows']=[[v,''] for v in s.split('|')]
fill(124,'|'.join('पाठ '+str(i) for i in range(1,19)))
fill(125,'Colours|Badal and Moti|Best Friends|Out in the Garden|Talking Toys|Paper Boats|The Big Laddoo|Thank God|Madhu’s Wish|Night|Chanda Mama Counts the Stars|Chandrayaan')
fill(126,'What’s in a Name?|Toy Joy|Double Century|Vacation with My Nani Maa|Fun with Shapes|House of Hundreds – I|Raksha Bandhan|Fair Share|House of Hundreds – II|Fun at Class Party|Filling and Lifting|Give and Take|Time Goes On|The Surajkund Fair')
add(3,'The World Around Us','Our Wondrous World','Family and friends|Going to the mela|Celebrating festivals|Getting to know plants|Plants and animals|Living in harmony|Water|Food|Staying healthy|Things around us|Making things|Waste','ceev1')
add(5,'The World Around Us','Our Wondrous World','|'.join('Chapter '+str(i) for i in range(1,13)),'eeev1')
add(6,'Mathematics','Ganita Prakash','Patterns in Mathematics|Lines and Angles|Number Play|Data Handling and Presentation|Prime Time|Perimeter and Area|Fractions|Playing with Constructions|Symmetry|The Other Side of Zero','fegp1')
add(6,'English','Poorvi','Fables and Folk Tales|Friendship|Nurturing Nature|Sports and Wellness|Culture and Tradition')
add(6,'Hindi','मल्हार','मातृभूमि|गोल|पहली बूँद|हार की जीत|रहीम के दोहे|मेरी माँ|जलाते चलो|सत्रिया और बिहू नृत्य|मैया मैं नहिं माखन खायो|परीक्षा|चेतक की वीरता|हिंद महासागर में छोटा-सा हिंदुस्तान|पेड़ की बात')
for g in [7,8]:
 add(g,'Social Science','Exploring Society · Part 2','|'.join('Chapter '+str(i) for i in range(1,9 if g==7 else 10)),('g' if g==7 else 'h')+'ees2')
add(9,'Science','Exploration','Scientific enquiry|Cells|Tissues|Describing motion|Mixtures and separation|Forces and motion|Work, energy and simple machines|Inside the atom|Atomic foundations of matter|Sound waves|Reproduction|Diversity and classification','iesc1')
add(9,'Social Science','Social Science · Part 1','Understanding social science|Shaping Earth’s surface|Atmosphere and climate|Early humans|State and society|Democracy|Elections|Economics basics|Prices and markets')
add(9,'Social Science','Social Science · Part 2','Oceans and life|Life on Earth|Resistance and resilience|India and the world|Authority|From ideas to startups')
add(10,'Mathematics','Mathematics','Real numbers|Polynomials|Pairs of linear equations|Quadratic equations|Arithmetic progressions|Triangles|Coordinate geometry|Introduction to trigonometry|Applications of trigonometry|Circles|Areas related to circles|Surface areas and volumes|Statistics|Probability','jemh1')
add(10,'Science','Science','Chemical reactions and equations|Acids, bases and salts|Metals and non-metals|Carbon and its compounds|Life processes|Control and coordination|Reproduction|Heredity|Light – reflection and refraction|Human eye and the colourful world|Electricity|Magnetic effects of electric current|Our environment','jesc1')
add(10,'Social Science','India and the Contemporary World II','Nationalism in Europe|Nationalism in India|Making of a global world|Industrialisation|Print culture','jess3')
add(10,'Social Science','Democratic Politics II','Power sharing|Federalism|Gender, religion and caste|Political parties|Outcomes of democracy','jess4')
add(10,'Social Science','Understanding Economic Development','Development|Economic sectors|Money and credit|Globalisation|Consumer rights','jess2')
fill(98,'Resources and development|Forests and wildlife|Water resources|Agriculture|Minerals and energy|Manufacturing|National economy')
fill(104,'A Letter to God|Nelson Mandela|Stories About Flying|From the Diary of Anne Frank|Glimpses of India|Mijbil the Otter|Madam Rides the Bus|The Sermon at Benares|The Proposal|Dust of Snow|Fire and Ice|A Tiger in the Zoo|How to Tell Wild Animals|The Ball Poem|Amanda!|The Trees|Fog|The Tale of Custard the Dragon|For Anne Gregory')
add(10,'English','Footprints Without Feet','A Triumph of Surgery|The Thief’s Story|The Midnight Visitor|A Question of Trust|Footprints Without Feet|The Making of a Scientist|The Necklace|Bholi|The Book that Saved the Earth','jefp1')
add(10,'English','Words and Expressions II','Unit 1|Unit 2|Unit 3|Unit 4|Unit 7|Unit 8|Unit 9|Unit 10|Unit 11')
for b in books:
 if b['a']==157:
  titles="Papa’s Spectacles|Gone with the Scooter|The Rainbow|The Wise Parrot|The Frog|What a Tank!|Gilli Danda|The Decision of the Panchayat|Vocation|Glass Bangles".split('|')
  b['rows']=[[t,b['rows'][i][1] if i<len(b['rows']) else ''] for i,t in enumerate(titles)]
 if b['a']==133:
  titles='किरण|न्याय की कुर्सी|चाँद का कुरता|साड़-केन|सुंदरिया|चतुर चित्रकार|मेरा बचपन|काजीरंगा राष्ट्रीय उद्यान की यात्रा|न्याय|तीन मछलियाँ|हमारे ये कलामंदिर|गंगा की कहानी'.split('|')
  for j,t in enumerate(titles):b['rows'][j][0]=t
 if b['c']=='eeev1':
  b['rows']=[[v,''] for v in 'Water — The Essence of Life|Journey of a River|The Mystery of Food|Our School — A Happy Place|Our Vibrant Country|Some Unique Places|Energy — How Things Work|Clothes — How Things Are Made|Rhythms of Nature|Earth — Our Shared Home'.split('|')]
 if b['a']==113:b['t']='Kaleidoscope'
cb={}
for grade,start,end in [(9,39,220),(10,220,352),(11,352,490),(12,352,490)]:
 rows=[]
 for url,t in re.findall(r'<li>\s*<a [^>]*href="([^"]+)"[^>]*>([^<]+)</a>','\n'.join(Path('8').read_text(encoding='utf8').splitlines()[start:end]),re.I):
  link=u.urljoin('https://cbseacademic.nic.in/',html.unescape(url.strip()))
  if link.startswith(('https://cbseacademic.nic.in/web_material/','https://skilleducation.cbseit.in/')):rows.append([clean(t),link])
 cb[grade]=list(dict(rows).items())
print(len(books),sum(len(b['rows']) for b in books),[len(x) for x in cb.values()])
for b in books:
 if not b['rows'] or b['a'] in (166,186,128,155):print(b['t'],str([x[0] for x in b['rows']])[:360])
assert len(books)>=100 and all(b['rows'] for b in books) and min(map(len,cb.values()))>40
os.chdir(out.parent)
cache.cleanup()
out.write_text('const schoolData='+json.dumps(dict(books=books,cb=cb),ensure_ascii=False)+';',encoding='utf8')

