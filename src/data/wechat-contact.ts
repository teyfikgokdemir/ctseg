import type { ActiveLocale } from './locales';

// Public contact profile supplied by CTSEG. The URL is the exact payload
// decoded from the supplied QR, not a guessed account/deep link.
export const wechatContact = {
  id: 'ctseg_global',
  href: 'https://u.wechat.com/kAmy5U9Ic9FWxjr5ap85rgA?s=0',
  qr: '/images/wechat/ctseg-global-qr.jpeg',
} as const;

type Copy = { name:string; instruction:string; open:string; copy:string; copied:string; manual:string; close:string };
export const wechatCopy:Record<ActiveLocale,Copy> = {
  tr:{name:'WeChat',instruction:'QR kodunu WeChat ile tarayın veya ID’yi kopyalayarak kişilere ekleyin.',open:'WeChat bağlantısını aç',copy:'ID’yi kopyala',copied:'ID kopyalandı.',manual:'ID’yi seçip kopyalayabilirsiniz.',close:'Kapat'},
  en:{name:'WeChat',instruction:'Scan the QR in WeChat or copy the ID to add us.',open:'Open WeChat link',copy:'Copy ID',copied:'ID copied.',manual:'Select and copy the ID manually.',close:'Close'},
  de:{name:'WeChat',instruction:'QR-Code in WeChat scannen oder die ID kopieren, um uns hinzuzufügen.',open:'WeChat-Link öffnen',copy:'ID kopieren',copied:'ID kopiert.',manual:'ID auswählen und manuell kopieren.',close:'Schließen'},
  it:{name:'WeChat',instruction:'Scansiona il QR in WeChat o copia l’ID per aggiungerci.',open:'Apri il link WeChat',copy:'Copia ID',copied:'ID copiato.',manual:'Seleziona e copia manualmente l’ID.',close:'Chiudi'},
  ru:{name:'WeChat',instruction:'Отсканируйте QR-код в WeChat или скопируйте ID, чтобы добавить нас.',open:'Открыть ссылку WeChat',copy:'Копировать ID',copied:'ID скопирован.',manual:'Выделите и скопируйте ID вручную.',close:'Закрыть'},
  fa:{name:'WeChat',instruction:'کد QR را در وی‌چت اسکن کنید یا شناسه را برای افزودن ما کپی کنید.',open:'باز کردن پیوند وی‌چت',copy:'کپی شناسه',copied:'شناسه کپی شد.',manual:'شناسه را انتخاب و دستی کپی کنید.',close:'بستن'},
  zh:{name:'微信 WeChat',instruction:'使用微信扫一扫，或复制微信号添加我们。',open:'打开微信链接',copy:'复制微信号',copied:'微信号已复制。',manual:'请手动选择并复制微信号。',close:'关闭'},
  vi:{name:'WeChat',instruction:'Quét mã QR trong WeChat hoặc sao chép ID để thêm chúng tôi.',open:'Mở liên kết WeChat',copy:'Sao chép ID',copied:'Đã sao chép ID.',manual:'Chọn và sao chép ID thủ công.',close:'Đóng'},
  uk:{name:'WeChat',instruction:'Відскануйте QR-код у WeChat або скопіюйте ID, щоб додати нас.',open:'Відкрити посилання WeChat',copy:'Копіювати ID',copied:'ID скопійовано.',manual:'Виберіть і скопіюйте ID вручну.',close:'Закрити'},
  ro:{name:'WeChat',instruction:'Scanați codul QR în WeChat sau copiați ID-ul pentru a ne adăuga.',open:'Deschide linkul WeChat',copy:'Copiază ID-ul',copied:'ID copiat.',manual:'Selectați și copiați ID-ul manual.',close:'Închide'},
  bg:{name:'WeChat',instruction:'Сканирайте QR кода в WeChat или копирайте ID, за да ни добавите.',open:'Отвори връзката WeChat',copy:'Копирай ID',copied:'ID е копирано.',manual:'Изберете и копирайте ID ръчно.',close:'Затвори'},
  ar:{name:'WeChat',instruction:'امسح رمز QR في WeChat أو انسخ المعرّف لإضافتنا.',open:'افتح رابط WeChat',copy:'انسخ المعرّف',copied:'تم نسخ المعرّف.',manual:'حدد المعرّف وانسخه يدوياً.',close:'إغلاق'},
  he:{name:'WeChat',instruction:'סרקו את קוד ה-QR או העתיקו את המזהה ב-WeChat.',open:'פתיחת קישור WeChat',copy:'העתקת מזהה',copied:'המזהה הועתק.',manual:'בחרו והעתיקו את המזהה ידנית.',close:'סגירה'},
};
