from inspect_sites import SITES,ROOT
import asyncio,json,re,sys
from urllib.parse import urlsplit
from playwright.async_api import async_playwright
NAME='Hồ Sơ Mẫu'
async def attempt(b,k,sem):
 async with sem:
  c=await b.new_context(viewport={'width':1280,'height':850},locale='vi-VN')
  p=await c.new_page();p.set_default_timeout(4200)
  trace=[]
  async def fill(css,v): await p.locator(css).first.fill(v)
  async def sel(css,v):
   loc=p.locator(css).first
   if isinstance(v,int): await loc.select_option(index=v,force=True)
   else: await loc.select_option(label=v,force=True)
  async def click(label): await p.get_by_role('button',name=label,exact=True).last.click()
  async def pairs(vals):
   for s,v in vals: await sel(s,v)
  try:
   await p.goto(SITES[k],wait_until='domcontentloaded',timeout=22000)
   await p.wait_for_timeout(800)
   decline=p.get_by_role('button',name='Từ chối',exact=True)
   if await decline.count() and await decline.first.is_visible(): await decline.first.click()
   if k=='vietnamcom':
    await fill('input[name=ho-ten]',NAME);await click('Nam')
    for field,option in [('Năm sinh','1990'),('Tháng sinh','Tháng 5'),('Ngày sinh','15'),('Giờ sinh','Thìn')]:
     await click(field)
     opt=p.get_by_role('option',name=re.compile(option if field=='Giờ sinh' else '^'+option+'$'))
     if not await opt.count() and field=='Tháng sinh': opt=p.get_by_role('option',name='5',exact=True)
     await opt.first.click()
    await click('Lập lá số ngay')
   elif k=='thienco':
    for lab,v in [('Ví dụ: Nguyễn Văn An',NAME),('Ngày','15'),('Tháng','5'),('Năm','1990')]: await p.get_by_placeholder(lab,exact=True).fill(v)
    await sel('select',5);await click('Nam')
    await p.locator('input[type=checkbox]').check();await click('Lập lá số miễn phí')
   elif k=='cohoc':
    for s,v in [('#hovaten',NAME),('#namsinh','1990'),('#giosinhH','8'),('#giosinhM','0')]: await fill(s,v)
    await pairs([('#thangsinh','5'),('#ngaysinh','15')]);await click('Lấy lá số')
   elif k=='tracuu':
    await fill('#fFullName',NAME);await fill('#fYear','1990');await pairs([('#fMonth','5'),('#fDay','15'),('#fHour','8 giờ'),('#fMinute','0 phút')]);await click('Lập lá số miễn phí')
   elif k=='khoahoctuvi':
    await fill('input[name=name]',NAME);await pairs([('select[name=month]','5'),('select[name=day]','15'),('select[name=year]','1990'),('select[name=hour]',5)]);await p.get_by_role('button',name=re.compile('Xem luận giải')).click()
   elif k=='amlich':
    for s,v in [('#ls-ten',NAME),('[name=ngay]','15'),('[name=thang]','5'),('[name=nam]','1990')]: await fill(s,v)
    await sel('#ls-gio',4);await click('Lập lá số')
   elif k=='pkb':
    await fill('input[placeholder]',NAME);await fill('input[type=date]','1990-05-15');await p.locator('select').last.select_option(index=4)
    await p.get_by_role('button',name=re.compile('An sao lá số miễn phí')).click()
   elif k=='lasoai':
    await fill('#name',NAME);await p.get_by_text('Nam',exact=True).first.click();await pairs([('#date-year','1990'),('#date-month','5'),('#date-day','15'),('#time',5)]);await click('Lập lá số')
   elif k=='ansao':
    await fill('#name',NAME)
    await p.locator('#gender').select_option(label='Nam')
    for i,label in [(3,'1990'),(2,'5'),(1,'15'),(4,'08'),(5,'00')]: await p.locator('select').nth(i).select_option(label=label)
    await click('Lập lá số')
   elif k=='thienluong':
    await fill('[name=tvch_name]',NAME);await fill('[name=tvch_birth_year]','1990');await pairs([('[name=tvch_gender]','Nam'),('[name=tvch_birth_month]','05'),('[name=tvch_birth_day]','15'),('[name=tvch_time]',5),('[name=tvch_viewing_year]','2026')]);await click('Lập lá số')
   elif k=='ngoctaman':
    await fill('#nta_name',NAME);await pairs([('#nta_ngay','15'),('#nta_thang','5'),('#nta_nam','1990'),('#nta_gio',8),('#nta_phut',0)]);await click('AN SAO LÁ SỐ')
   elif k=='tuvivn':
    await fill('input[name=name]:visible',NAME);await fill('input[name=yearOfDOB]:visible','1990');await pairs([('[name=monthOfDOB]:visible','Tháng 5'),('[name=dayOfDOB]:visible','15'),('[name=hourOfDOB]:visible','8 Giờ'),('[name=minOfDOB]:visible','0 Phút')]);await click('Lập lá số')
   trace.append('action')
   await p.wait_for_timeout(3000);p=c.pages[-1]
   await p.wait_for_timeout(400)
  except Exception as e:trace.append(str(e).split('Call log')[0][:180])
  try:
   rendered=await p.locator('body').inner_text(timeout=5500)
   elems=await p.evaluate("""() => [...document.querySelectorAll('canvas,svg,img,h1,h2,h3,button')].filter(e=>e.getBoundingClientRect().width>0).filter(e=>(e.matches('canvas,svg,img')?e.getBoundingClientRect().width>320:true)).map(e=>[e.tagName,(e.innerText||e.alt||'').trim().slice(0,80),Math.round(e.getBoundingClientRect().top+scrollY),Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)]).slice(0,180)""")
   (ROOT/f'{k}.flow').write_text(json.dumps({'text':rendered[:72000],'elements':elems,'trace':trace,'samepage':p.url.split('#')[0]==SITES[k].split('#')[0]},ensure_ascii=False),encoding='utf-8')
   if k in ('cohoc','tracuu') and await p.locator('canvas:visible').count():
    await p.locator('canvas:visible').first.evaluate("e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-65,behavior:'instant'})")
   elif k=='pkb':
    await p.get_by_role('button',name='Chia sẻ / Tải ảnh').evaluate("e=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY-60)")
   elif k=='amlich':
    await p.get_by_role('button',name='Tải lá số về máy').evaluate("e=>window.scrollTo({top:e.getBoundingClientRect().top+scrollY-60,behavior:'instant'})")
   await p.wait_for_timeout(350)
   await p.screenshot(path=ROOT/f'{k}-result.jpg',type='jpeg',quality=86,timeout=9000)
   if k in ('cohoc','amlich','vietnamcom'):
    from PIL import Image
    from io import BytesIO
    if k=='cohoc': start=next((max(0,y-35) for tag,_,y,w,h in elems if tag.upper() in ('CANVAS','IMG') and w>600 and h>700),None)
    elif k=='amlich': start=next((max(0,y-30) for tag,t,y,w,h in elems if t=='Tải lá số về máy'),None)
    else: start=next((max(0,y-40) for tag,t,y,w,h in elems if tag=='H2' and NAME in t),None)
    if start is not None:
     await p.evaluate("document.documentElement.style.scrollBehavior='auto'")
     full=Image.open(BytesIO(await p.screenshot(type='jpeg',quality=88,full_page=True,timeout=13500)))
     full.crop((0,start,min(1280,full.width),start+850)).save(ROOT/f'{k}-result.jpg',quality=90)
   if k=='thienco':
    try:
     async with p.expect_download(timeout=12000) as dl:
      await p.get_by_role('button',name='Tải lá số (PNG)').click()
     download=await dl.value
     await download.save_as(ROOT/'thienco-export.png')
    except Exception as ex: print('export',str(ex)[:120])
   if k=='amlich':
    async with p.expect_download(timeout=10000) as export:
     await p.get_by_role('button',name='Tải lá số về máy').click()
    file=await export.value
    await file.save_as(ROOT/'amlich-export.png')
   if k=='vietnamcom':
    hide=p.get_by_text('Ẩn thông tin sinh',exact=True)
    await hide.first.click()
    details=await p.locator('body').inner_text()
    print('hide-toggle',k,'Hiện thông tin sinh' in details, 'Hồ Sơ Mẫu' in details, [x for x in details.splitlines() if 'thông tin sinh' in x.lower()][:4],flush=True)
   elif k=='pkb':
    year=p.locator('select:visible').filter(has=p.locator('option',has_text='2027'))
    if await year.count():
     await year.first.select_option(label='2027')
     await p.wait_for_timeout(250)
     print('year-change',await year.first.input_value(),flush=True)
   print(k,trace,rendered.count(NAME),[(k1,t[:40],y) for k1,t,y,_,_ in elems if k1 in ('CANVAS','H1','H2')][:9],flush=True)
  except Exception as e: print(k,str(e)[:160],flush=True)
  await c.close()
async def main():
 async with async_playwright() as w:
  b=await w.chromium.launch(channel='chrome')
  sem=asyncio.Semaphore(3)
  await asyncio.gather(*(attempt(b,k,sem) for k in (sys.argv[1:] or 'thienco vietnamcom khoahoctuvi pkb ansao lasoai cohoc tracuu thienluong amlich tuvivn'.split())))
  await b.close()
asyncio.run(main())
