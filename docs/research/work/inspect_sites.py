import asyncio, json
from pathlib import Path
from playwright.async_api import async_playwright

ROOT=Path(__file__).parent / 'evidence'
ROOT.mkdir(exist_ok=True)
SITES=dict(line.split(' ',1) for line in '''tracuu https://xem.tracuutuvi.com/
cohoc https://tuvi.cohoc.net/lap-la-so-tu-vi.html
tuvivn https://tuvi.vn/lap-la-so-tu-vi
vietnam https://tuvivietnam.vn/lasotuvi/
caimenh https://tuvicaimenh.com/lap-la-so-tu-vi
battu https://tuvibattu.vn/la-so-tu-vi
lyso https://lyso.vn/lasotuvi.php
khoahoc-old https://tuvikhoahoc.vn/lay-la-so-tu-vi
thienluong https://tuvithienluong.com/#ansaolaso
thanso https://thansohoconline.com/lap-la-so-tu-vi
vietnamcom https://tuvivietnam.com.vn/lap-la-so-tu-vi/
somenh https://tuvisomenh.com.vn/la-so-tu-vi.html
lichngaytot https://lichngaytot.com/la-so-tu-vi.html
ansao https://ansao.vn/
khoahoctuvi https://khoahoctuvi.vn/lap-la-so-tu-vi
ngoctaman https://ngoctaman.vn/lap-la-so-tu-vi
pkb https://www.tuvi-pkb.com/
amlich https://amlich.org/la-so-tu-vi
thienco https://thiencoai.vn/lap-la-so-tu-vi
lasoai https://lasoai.vn/
toantuvi https://toantuvi.com/lap-la-so-tu-vi'''.splitlines())
SNAP=r"""() => {
 const visible=e=>e.getBoundingClientRect().width>0 && e.getBoundingClientRect().height>0;
 const els=s=>Array.from(document.querySelectorAll(s)).filter(visible);
 const row=e=>({tag:e.tagName,id:e.id,name:e.name||'',type:e.type||'',placeholder:e.placeholder||'',label:(e.labels?.[0]?.innerText||e.getAttribute('aria-label')||'').slice(0,100), options:e.options?[...e.options].slice(0,4).map(o=>o.text):undefined, y:Math.round(e.getBoundingClientRect().top+window.scrollY)});
 return {url:location.href,title:document.title,width:document.documentElement.scrollWidth, text:document.body.innerText.slice(0,42000),forms:els('input,select,textarea').slice(0,70).map(row), buttons:els('button,input[type=submit],a[role=button]').map(x=>(x.innerText||x.value||'').trim()).filter(Boolean).slice(0,70),heads:els('h1,h2,h3').map(x=>x.innerText.trim()).filter(Boolean).slice(0,50), links:els('a[href]').map(a=>[a.innerText.trim(),a.href]).filter(a=>a[0] && /lá số|điều khoản|bản quyền|giấy phép|dùng thử|xem mẫu|luận mẫu|ví dụ/i.test(a[0])).slice(0,100), assets:els('img').filter(x=>x.currentSrc.startsWith('http')).map(x=>[x.alt,x.currentSrc]).slice(0,36)}
}"""
async def capture(browser,key,url,sem):
 async with sem:
  context=await browser.new_context(viewport={'width':1280,'height':850},locale='vi-VN',reduced_motion='reduce')
  page=await context.new_page()
  data={}
  try:
   response=await page.goto(url,wait_until='commit',timeout=18000)
   try: await page.wait_for_load_state('domcontentloaded',timeout=14000)
   except: pass
   await page.wait_for_timeout(1800)
   data=await page.evaluate(SNAP)
   data['status']=response.status if response else None
   await page.screenshot(path=ROOT/f'{key}-desktop.jpg',type='jpeg',quality=82,timeout=9000)
   await page.set_viewport_size({'width':390,'height':844})
   await page.wait_for_timeout(320)
   data['mobileWidth']=await page.evaluate('document.documentElement.scrollWidth')
   await page.screenshot(path=ROOT/f'{key}-mobile.jpg',type='jpeg',quality=82,timeout=9000)
   print(key,data['status'],data['title'][:60],len(data['forms']),data['mobileWidth'],flush=True)
  except Exception as e:
   data['error']=str(e)[:280];print(key,data['error'],flush=True)
  finally:
   (ROOT/f'{key}.json').write_text(json.dumps(data,ensure_ascii=False,indent=1),encoding='utf-8')
   await context.close()
async def main():
 async with async_playwright() as p:
  b=await p.chromium.launch(channel='chrome',headless=True)
  sem=asyncio.Semaphore(3)
  await asyncio.gather(*(capture(b,k,v,sem) for k,v in SITES.items()))
  await b.close()
if __name__=='__main__': asyncio.run(main())
