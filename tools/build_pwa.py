import re, os, shutil, json, zipfile
OUT='pwa/XTECH_dastur'
shutil.rmtree('pwa', ignore_errors=True); os.makedirs(OUT+'/icons')
h=open('dist/index.html',encoding='utf8').read()
h=re.sub(r'<link rel="apple-touch-icon" href="data:image/png;base64,[^"]+">','<link rel="apple-touch-icon" href="icons/ios-apple-touch-icon-180.png">',h)
h=re.sub(r'<link rel="icon" type="image/png" href="data:image/png;base64,[^"]+">','<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">\n<link rel="manifest" href="manifest.webmanifest">',h)
h=h.replace('</body>','''<script>
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
</script>
</body>''')
open(OUT+'/index.html','w',encoding='utf8').write(h)
for f in ['ios-apple-touch-icon-180.png','favicon-32.png','android-icon-192.png','android-icon-512.png','android-maskable-192.png','android-maskable-512.png','pc-icon-256.png','xtech-icon-1024.png']:
    shutil.copy('icon/pack2/'+f, OUT+'/icons/'+f)
shutil.copy('icon/pack2/xtech.ico', OUT+'/favicon.ico')
man={"name":"XTECH Yig'ma kalkulyatori","short_name":"XTECH Yig'ma","description":"Summa yoki xarakteristika bo'yicha kompyuter yig'ish va narxini hisoblash",
 "lang":"uz","start_url":"./","scope":"./","display":"standalone","orientation":"portrait","background_color":"#0b0716","theme_color":"#0b0716",
 "icons":[{"src":"icons/android-icon-192.png","sizes":"192x192","type":"image/png","purpose":"any"},
          {"src":"icons/android-icon-512.png","sizes":"512x512","type":"image/png","purpose":"any"},
          {"src":"icons/android-maskable-192.png","sizes":"192x192","type":"image/png","purpose":"maskable"},
          {"src":"icons/android-maskable-512.png","sizes":"512x512","type":"image/png","purpose":"maskable"}]}
json.dump(man,open(OUT+'/manifest.webmanifest','w',encoding='utf8'),ensure_ascii=False,indent=1)
open(OUT+'/sw.js','w').write('''/* XTECH Yig'ma — oflayn ishlash uchun kesh. Yangi versiya chiqqanda VERSION ni o'zgartiring. */
const VERSION = 'xtech-2026-12-02b';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icons/android-icon-192.png', 'icons/android-icon-512.png', 'icons/ios-apple-touch-icon-180.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // o'z fayllari: avval tarmoq (yangi narxlar darrov chiqsin), internet bo'lmasa kesh
    e.respondWith(fetch(req).then(r => { const cp = r.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return r; }).catch(() => caches.match(req).then(r => r || caches.match('index.html'))));
  } else if (/fonts\\.(googleapis|gstatic)\\.com|cdnjs\\.cloudflare\\.com/.test(url.host)) {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => { const cp = res.clone(); caches.open(VERSION).then(c => c.put(req, cp)); return res; })));
  }
});
''')
open(OUT+'/O\'QING.txt','w',encoding='utf8').write('''XTECH Yig'ma kalkulyatori — o'rnatiladigan dastur (PWA)

1) Shu papkadagi hamma fayllarni HTTPS saytga yuklang (masalan: kalkulyator.xtech.uz
   yoki bepul Netlify / GitHub Pages / Cloudflare Pages). Fayllar bir papkada turishi kerak.
2) O'rnatish:
   - Android: Chrome'da saytni oching -> menyu (⋮) -> "Ilovani o'rnatish" / "Install app".
   - iPhone: Safari'da oching -> "Ulashish" -> "На экран «Домой»" (Add to Home Screen).
   - Windows: Chrome yoki Edge'da oching -> manzil qatoridagi "O'rnatish" belgisi.
3) Play Market (.apk/.aab) va Microsoft Store (.msix) fayllari kerak bo'lsa:
   pwabuilder.com saytiga sayt manzilini kiriting -> "Package for stores".
4) Narxlarni yangilash: yangi index.html faylini almashtirib yuklang va sw.js ichidagi
   VERSION qatorini o'zgartiring.
''')
z=zipfile.ZipFile('pwa/XTECH_dastur.zip','w',zipfile.ZIP_DEFLATED)
for root,_,files in os.walk(OUT):
    for f in files: p=os.path.join(root,f); z.write(p, os.path.relpath(p,'pwa'))
z.close()
print(sorted(os.listdir(OUT)), os.path.getsize('pwa/XTECH_dastur.zip'))
