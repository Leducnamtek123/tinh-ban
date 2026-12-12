from pathlib import Path
import io, json, threading, functools
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from PIL import Image,ImageDraw,ImageChops,ImageStat
from playwright.sync_api import sync_playwright
from models import DIR

class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass

def main():
 server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(DIR)))
 threading.Thread(target=server.serve_forever,daemon=True).start()
 (DIR/'stage.html').write_text('''<!doctype html><html><meta charset=utf-8><script type=module src="viewer.js"></script><style>*{margin:0}html,body,model-viewer{width:100%;height:100%}body{background:radial-gradient(ellipse at 50% 72%,#46433e,#25272a 70%)}</style><model-viewer camera-controls shadow-intensity="0.7" shadow-softness=".85" interaction-prompt="none" exposure="1.13" environment-image="neutral" camera-orbit="25deg 78deg 102%" min-camera-orbit="auto auto 50%" max-camera-orbit="auto auto 200%"></model-viewer></html>''','utf8')
 rows=json.loads((DIR/'manifest.json').read_text('utf8'))
 sheet=Image.new('RGB',(770,len(rows)*190),'#e9e6e0');draw=ImageDraw.Draw(sheet)
 with sync_playwright() as w:
  b=w.chromium.launch(channel='chrome')
  p=b.new_page(viewport={'width':850,'height':680});p.set_default_timeout(18000)
  for i,row in enumerate(rows):
   k=row['key']
   p.goto(f'http://127.0.0.1:{server.server_port}/stage.html')
   p.evaluate("async k=>{await customElements.whenDefined('model-viewer');document.querySelector('model-viewer').src=k+'.glb'}",k)
   p.wait_for_function("document.querySelector('model-viewer').loaded === true",timeout=35000)
   draw.text((5,i*190+2),k,fill='black')
   frames=[]
   for j,ang in enumerate([25,110,195]):
    p.evaluate("x=>{let e=document.querySelector('model-viewer');e.cameraOrbit=x+'deg 78deg 102%';e.jumpCameraToGoal()}",ang)
    p.wait_for_timeout(430)
    pic=p.screenshot(type='jpeg',quality=91)
    (DIR/f'{k}-{ang}.jpg').write_bytes(pic)
    im=Image.open(io.BytesIO(pic));im.thumbnail((245,166));sheet.paste(im,(j*252+2,i*190+20));frames.append(im)
   diff=ImageStat.Stat(ImageChops.difference(frames[0],frames[1])).mean
   print(k,'camera delta',round(sum(diff)/3,2),flush=True)
  b.close()
 sheet.save(DIR/'compare.jpg',quality=90)
 server.shutdown()
if __name__=='__main__':main()
