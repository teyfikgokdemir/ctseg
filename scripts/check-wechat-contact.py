import argparse, contextlib, http.server, os, pathlib, threading, urllib.parse
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser(); parser.add_argument('--smoke',action='store_true'); args=parser.parse_args()
root=pathlib.Path(__file__).resolve().parents[1]/'dist'
class Handler(http.server.SimpleHTTPRequestHandler):
 def __init__(self,*a,**kw): super().__init__(*a,directory=root,**kw)
 def log_message(self,*_): pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Handler); threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}'
paths=['/tr/iletisim/','/en/contact/','/de/kontakt/','/it/contatti/','/ru/kontakty/','/fa/contact/','/zh/contact/','/vi/contact/','/uk/kontakty/','/ro/contact/','/bg/kontakt/','/ar/contact/']
if args.smoke: paths=paths[:1]
link='https://u.wechat.com/kAmy5U9Ic9FWxjr5ap85rgA?s=0'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path=os.environ['CTSEG_CHROMIUM'],args=['--no-sandbox','--disable-dev-shm-usage'])
 count=0
 for path in paths:
  for width in ([1440] if args.smoke else [390,1440]):
   ctx=browser.new_context(viewport={'width':width,'height':900},permissions=['clipboard-read','clipboard-write']); ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(base) and r.request.method=='GET' else r.abort()); page=ctx.new_page(); response=page.goto(base+path,wait_until='domcontentloaded',timeout=20000); assert response.status==200, path
   card=page.locator('[data-contact-wechat]'); assert card.count()==1,f'{path}: WeChat contact card missing'; assert card.is_visible(),path
   assert 'ctseg_global' in card.inner_text(),path
   before=page.url; card.click(); dialog=page.locator('[data-wechat-dialog]'); assert dialog.is_visible(),path
   assert dialog.locator('p,.wechat-instruction').evaluate('''e=>{const c=getComputedStyle(e).color.match(/\\d+/g).map(Number);return c[0]>160&&c[1]>160&&c[2]>160}'''),f'{path}: modal instruction contrast too low'
   qr=dialog.locator('img'); assert qr.count()==1 and qr.get_attribute('src')=='/images/wechat/ctseg-global-qr.jpeg',path
   assert qr.evaluate('(e)=>e.complete&&e.naturalWidth>0'),path
   assert dialog.locator('[data-wechat-open]').get_attribute('href')==link,path
   dialog.locator('[data-wechat-copy]').click(); assert page.evaluate('navigator.clipboard.readText()')=='ctseg_global',path
   assert page.url==before and dialog.is_visible(),path
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),f'{path} {width}: horizontal overflow'
   page.keyboard.press('Escape'); assert not dialog.is_visible(),path
   assert card.evaluate('(e)=>document.activeElement===e'),path
   assert page.locator('[data-contact-whatsapp]').count()==1 and page.locator('[data-contact-email]').count()==1 and page.locator('[data-contact-telegram]').count()==1,path
   ctx.close(); count+=1
 print(f'{count} contact page checks passed')
 browser.close()
server.shutdown()
