// CTSEG progressive enhancement. No CacheStorage, background sync, push or queued requests.
const copy = {
  "tr": [
    "İnternet bağlantısı yok",
    "Güncel içeriklere erişmek için yeniden bağlanın. Bu ekrandan talep gönderilemez.",
    "Ana sayfaya dön"
  ],
  "en": [
    "No internet connection",
    "Reconnect to view current content. Requests cannot be sent from this screen.",
    "Return to home"
  ],
  "de": [
    "Keine Internetverbindung",
    "Stellen Sie die Verbindung wieder her. Von diesem Bildschirm können keine Anfragen gesendet werden.",
    "Zur Startseite"
  ],
  "it": [
    "Nessuna connessione Internet",
    "Riconnettiti per consultare i contenuti aggiornati. Da questa schermata non è possibile inviare richieste.",
    "Torna alla home"
  ],
  "fa": [
    "اتصال اینترنت برقرار نیست",
    "برای مشاهده اطلاعات به‌روز دوباره متصل شوید. از این صفحه نمی‌توان درخواست ارسال کرد.",
    "بازگشت به صفحه اصلی"
  ],
  "ru": [
    "Нет интернет-соединения",
    "Подключитесь снова, чтобы увидеть актуальную информацию. С этого экрана нельзя отправлять запросы.",
    "На главную"
  ],
  "zh": [
    "无网络连接",
    "请重新连接网络以查看最新内容。无法从此页面发送请求。",
    "返回首页"
  ],
  "vi": [
    "Không có kết nối Internet",
    "Kết nối lại để xem nội dung mới nhất. Không thể gửi yêu cầu từ màn hình này.",
    "Về trang chủ"
  ],
  "uk": [
    "Немає інтернет-з’єднання",
    "Підключіться знову, щоб переглянути актуальну інформацію. З цього екрана не можна надсилати запити.",
    "На головну"
  ],
  "ro": [
    "Fără conexiune la internet",
    "Reconectați-vă pentru a vedea conținutul actual. Nu se pot trimite cereri de pe acest ecran.",
    "Înapoi la pagina principală"
  ],
  "bg": [
    "Няма интернет връзка",
    "Свържете се отново, за да видите актуалната информация. От този екран не могат да се изпращат заявки.",
    "Към началната страница"
  ],
  "ar": [
    "لا يوجد اتصال بالإنترنت",
    "أعد الاتصال للاطلاع على المعلومات الحالية. لا يمكن إرسال الطلبات من هذه الشاشة.",
    "العودة إلى الصفحة الرئيسية"
  ]
};
const rtl = new Set(['fa','ar']);
function publicLocale(request) {
  if(request.method !== 'GET' || request.mode !== 'navigate') return null;
  const url = new URL(request.url);
  if(url.origin !== self.location.origin || url.search || !url.pathname.endsWith('/')) return null;
  let path;
  try {path=decodeURIComponent(url.pathname);} catch {return null;}
  if(/\\|[\u0000-\u001f]/.test(path)) return null;
  const segments=path.split('/').filter(Boolean);
  if(segments.some(s=>s.startsWith('.') || /^(?:api|admin|auth|account|login|dashboard|private|cdn-cgi)$/i.test(s))) return null;
  const lang=segments[0] || 'tr';
  return Object.hasOwn(copy,lang) ? lang : null;
}
function offlinePage(lang) {
  const [title,description,link]=copy[lang];
  const home=lang==='tr'?'/':'/'+lang+'/';
  return new Response(`<!doctype html><html lang="${lang}" dir="${rtl.has(lang)?'rtl':'ltr'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} | CTSEG</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#071b2c;color:#f4dfc1;font:16px system-ui,sans-serif}main{max-width:34rem;padding:2rem}strong{letter-spacing:.12em}h1{font-size:clamp(1.8rem,6vw,2.7rem);line-height:1.1}p{line-height:1.6}a{display:inline-block;padding:.8rem 1.2rem;background:#d5b07b;color:#071b2c;border-radius:6px;text-decoration:none}</style></head><body><main><strong>CTSEG</strong><h1>${title}</h1><p>${description}</p><a href="${home}">${link}</a></main></body></html>`,{
    status:503,headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"}
  });
}
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const lang=publicLocale(event.request);
 if(lang!==null) event.respondWith(fetch(event.request).catch(()=>offlinePage(lang)));
});
