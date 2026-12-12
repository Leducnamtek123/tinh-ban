from pathlib import Path
import requests, json, struct, hashlib, concurrent.futures
from bs4 import BeautifulSoup
from urllib.parse import urljoin

DIR=Path(__file__).parent/'models'
DIR.mkdir(exist_ok=True)

def get_model(key,page,url,expected=None):
 r=requests.get(url,timeout=35);r.raise_for_status()
 data=r.content
 assert data[:4]==b'glTF' and len(data)==struct.unpack('<I',data[8:12])[0], (key,data[:24])
 chunk_size=struct.unpack('<I',data[12:16])[0]
 doc=json.loads(data[20:20+chunk_size])
 sha=hashlib.sha256(data).hexdigest()
 if expected: assert sha==expected
 (DIR/(key+'.glb')).write_bytes(data)
 print(key,len(data),len(doc['meshes']),len(doc.get('images',[])),flush=True)
 return dict(key=key,source=page,download=url,sha256=sha,bytes=len(data),mesh=len(doc['meshes']),images=len(doc.get('images',[])),extensions=doc.get('extensionsUsed',[]))

def main():
 m={}
 for q in ('zodiac','dragon'):
  for x in requests.get('https://openaccess-api.clevelandart.org/api/artworks/',params={'q':q,'limit':100},timeout=20).json()['data']:
   if x.get('models') and x['share_license_status']=='CC0':m[x['accession_number']]=x
 picks=[]
 for key,id in [('dan','1972.76.3'),('guong','1995.376')]:
  entry=m[id]; picks.append((key,entry['url'],entry['models']['mobile']['url'],entry['models']['mobile']['sha256']))
 for key,url,lab in [('rong','https://mint.gg/free-3d-models/chinese-dragon','Download GLB'),('thien-cau','https://www.embossify.com/models/armillary-sphere','GLB')]:
  s=BeautifulSoup(requests.get(url,timeout=12).content,'html.parser')
  a=next(a for a in s.select('a[href]') if a.get_text(' ',strip=True).startswith(lab))
  picks.append((key,url,urljoin(url,a['href'])))
 result=[]
 with concurrent.futures.ThreadPoolExecutor(3) as ex:
  jobs={ex.submit(get_model,*it):it[0] for it in picks}
  for f in concurrent.futures.as_completed(jobs):
   try: result.append(f.result())
   except Exception as e:print(jobs[f],str(e)[:150])
 (DIR/'manifest.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
 src=requests.get('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.0.0/dist/model-viewer.min.js',timeout=20)
 src.raise_for_status();(DIR/'viewer.js').write_bytes(src.content)
if __name__=='__main__':main()
