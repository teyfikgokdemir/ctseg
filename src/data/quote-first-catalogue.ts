import type { ActiveLocale } from './locales';
import type { ProductCommercialSpec } from './product-evidence';

export const quoteFirstProductIds = ['green-peeled-pistachio', 'date-paste-syrup'] as const;
type QuoteFirstProductId = (typeof quoteFirstProductIds)[number];
export const isQuoteFirstProduct = (id:string): id is QuoteFirstProductId =>
  (quoteFirstProductIds as readonly string[]).includes(id);

// Product pages describe a sourcing request, not a standing stock or supply offer.
type Common = readonly [origin:string, packaging:string, moq:string, sample:string, privateLabel:string, delivery:string, leadTime:string, storage:string];
const common = {
  tr: ['Menşe ve üretim tesisi teklifte parti belgeleriyle doğrulanır.', 'İstediğiniz ambalajı ve net paket ağırlığını belirtin.', 'Asgari sipariş miktarı ürün, ambalaj ve üreticiye göre teklifte belirlenir.', 'Numune olanağı, miktarı ve koşulları ticari ön değerlendirmeden sonra teyit edilir.', 'Özel marka gerekiyorsa talebinize ekleyin.', 'Teslim yeri ve tercih edilen Incoterm üzerinden değerlendirilir.', 'Termin, parti ve sevkiyat planı belli olduğunda teklifte teyit edilir.', 'Depolama ve taşıma koşulları üreticinin teknik veri föyünden teyit edilir.'],
  en: ['Origin and production site are confirmed against lot documents for the quote.', 'State your preferred pack format and net weight per pack.', 'Minimum order quantity is confirmed for the product, pack and producer in the quote.', 'Sample availability, quantity and terms are confirmed after buyer qualification.', 'Include any private-label requirement in your request.', 'Assessed for the named destination and preferred Incoterm.', 'Lead time is confirmed once the lot and shipping plan are known.', 'Storage and transport conditions are confirmed against the producer’s technical data sheet.'],
  de: ['Herkunft und Produktionsstätte werden anhand der Chargenunterlagen zum Angebot bestätigt.', 'Bitte gewünschte Verpackungsart und Nettogewicht je Gebinde angeben.', 'Die Mindestbestellmenge wird je nach Produkt, Gebinde und Hersteller im Angebot bestätigt.', 'Verfügbarkeit, Menge und Bedingungen für Muster werden nach Prüfung der Anfrage bestätigt.', 'Bedarf an einer Eigenmarke bitte in der Anfrage angeben.', 'Die Lieferung wird für den genannten Zielort und den gewünschten Incoterm geprüft.', 'Die Lieferzeit wird nach Klärung der Charge und des Versandplans bestätigt.', 'Lagerung und Transport richten sich nach dem technischen Datenblatt des Herstellers.'],
  it: ['Origine e stabilimento sono confermati dai documenti di lotto in fase di offerta.', 'Indicare formato e peso netto per confezione.', 'Il minimo d’ordine è confermato in offerta per prodotto, confezione e produttore.', 'Disponibilità, quantità e condizioni dei campioni sono confermate dopo la valutazione dell’acquirente.', 'Indicare eventuali requisiti di marca privata.', 'La consegna è valutata in base alla destinazione e all’Incoterm indicato.', 'I tempi vengono confermati quando sono noti il lotto e il piano di spedizione.', 'Conservazione e trasporto seguono la scheda tecnica del produttore.'],
  ru: ['Страна происхождения и предприятие подтверждаются документами на партию при подготовке предложения.', 'Укажите вид упаковки и массу нетто одной единицы.', 'Минимальная партия зависит от продукта, упаковки и производителя и указывается в предложении.', 'Наличие, количество и условия получения образцов уточняются после оценки заявки покупателя.', 'Укажите, нужна ли собственная торговая марка.', 'Условия поставки оцениваются по указанному пункту назначения и предпочтительному Incoterm.', 'Срок подтверждается после определения партии и плана отгрузки.', 'Условия хранения и перевозки сверяются с техническим паспортом производителя.'],
  fa: ['مبدأ و محل تولید در پیشنهاد بر اساس مدارک همان بچ تأیید می‌شوند.', 'نوع بسته‌بندی و وزن خالص هر بسته را مشخص کنید.', 'حداقل سفارش بسته به محصول، بسته‌بندی و تولیدکننده در پیشنهاد تأیید می‌شود.', 'امکان تهیه نمونه، مقدار و شرایط آن پس از بررسی درخواست خریدار تأیید می‌شود.', 'نیاز به برند اختصاصی را در درخواست ذکر کنید.', 'تحویل بر اساس مقصد مشخص و اینکوترمز ترجیحی بررسی می‌شود.', 'زمان تحویل پس از مشخص شدن محموله و برنامه حمل تأیید می‌شود.', 'شرایط نگهداری و حمل با برگه مشخصات فنی تولیدکننده تطبیق داده می‌شود.'],
  zh: ['原产地及生产工厂以报价时核验的批次文件为准。', '请注明包装形式和单件净重。', '起订量按产品、包装及生产商在报价中确认。', '样品是否可提供、数量和条件在完成买方资质评估后确认。', '如需自有品牌加工，请在询价时说明。', '按指定交货地及意向 Incoterm 评估。', '批次和运输计划明确后确认交期。', '储存及运输条件以生产商的技术资料表为准。'],
  vi: ['Xuất xứ và cơ sở sản xuất được xác nhận theo hồ sơ lô hàng khi báo giá.', 'Nêu quy cách đóng gói và khối lượng tịnh mỗi gói.', 'Số lượng đặt tối thiểu tùy sản phẩm, bao bì và nhà sản xuất, được xác nhận khi báo giá.', 'Khả năng cung cấp, số lượng và điều kiện mẫu được xác nhận sau khi đánh giá người mua.', 'Nêu yêu cầu nhãn riêng nếu có.', 'Điều kiện giao hàng được đánh giá theo điểm đến và Incoterm ưu tiên.', 'Tiến độ được xác nhận khi xác định được lô hàng và kế hoạch vận chuyển.', 'Điều kiện bảo quản và vận chuyển được xác nhận theo bảng thông số kỹ thuật của nhà sản xuất.'],
  uk: ['Походження і виробничий майданчик підтверджуються документами партії під час підготовки пропозиції.', 'Вкажіть бажану тару та масу нетто одиниці пакування.', 'Мінімальний обсяг залежить від продукту, пакування та виробника і зазначається в пропозиції.', 'Наявність, кількість і умови надання зразків підтверджуються після оцінки запиту покупця.', 'Зазначте потребу у власній торговельній марці.', 'Умови доставки оцінюються для вказаного пункту призначення та бажаного Incoterm.', 'Строк підтверджується після визначення партії та плану відвантаження.', 'Умови зберігання і перевезення звіряються з технічним паспортом виробника.'],
  ro: ['Originea și unitatea de producție se confirmă pe baza documentelor lotului la ofertare.', 'Indicați tipul de ambalaj și greutatea netă per unitate.', 'Comanda minimă se confirmă în ofertă, în funcție de produs, ambalaj și producător.', 'Disponibilitatea, cantitatea și condițiile pentru mostre se confirmă după evaluarea solicitării cumpărătorului.', 'Menționați eventualele cerințe de marcă proprie.', 'Livrarea se evaluează pentru destinația indicată și Incotermul preferat.', 'Termenul se confirmă după stabilirea lotului și a planului de transport.', 'Depozitarea și transportul se confirmă conform fișei tehnice a producătorului.'],
  bg: ['Произходът и производственият обект се потвърждават с документи за партидата при офериране.', 'Посочете вида на опаковката и нетното тегло на единица.', 'Минималното количество зависи от продукта, опаковката и производителя и се потвърждава в офертата.', 'Наличността, количеството и условията за мостри се потвърждават след оценка на запитването.', 'Посочете изискванията за собствена марка, ако има такива.', 'Доставката се оценява за посочената дестинация и предпочитания Incoterm.', 'Срокът се потвърждава след уточняване на партидата и плана за транспорт.', 'Условията за съхранение и транспорт се сверяват с техническата спецификация на производителя.'],
  he: ['המקור ואתר הייצור מאומתים במסמכי האצווה בעת הכנת ההצעה.', 'ציינו סוג אריזה ומשקל נקי ליחידה.', 'כמות ההזמנה המזערית תיקבע לפי המוצר, האריזה והיצרן בהצעה.', 'זמינות הדוגמה, הכמות והתנאים יאומתו לאחר בדיקת הבקשה.', 'ציינו דרישות למותג פרטי אם ישנן.', 'המשלוח נבחן לפי היעד הנקוב ותנאי Incoterm המועדפים.', 'המועד יאומת לאחר קביעת האצווה ותוכנית המשלוח.', 'תנאי האחסון וההובלה יאומתו מול המפרט הטכני של היצרן.'],
  ar: ['يُؤكَّد المنشأ وموقع الإنتاج استنادًا إلى وثائق الدفعة عند إعداد العرض.', 'حدّد شكل العبوة والوزن الصافي لكل وحدة.', 'يُؤكَّد الحد الأدنى للطلب في العرض بحسب المنتج والعبوة والمنتِج.', 'يُؤكَّد توفر العينة وكميتها وشروطها بعد تقييم طلب المشتري.', 'اذكر متطلبات العلامة الخاصة في طلبك إن وجدت.', 'يُقيَّم التسليم بحسب الوجهة المحددة وشرط Incoterm المفضّل.', 'يُؤكَّد الموعد بعد تحديد الدفعة وخطة الشحن.', 'تُراجَع شروط التخزين والنقل وفق ورقة البيانات الفنية للمنتِج.'],
} satisfies Record<ActiveLocale, Common>;

type Product = readonly [variety:string, qualityDocs:string, intendedUse:string, request:string];
const pistachio = {
  tr: ['Soyulmuş yeşil iç fıstık; bütün veya kırık, hedef renk ve boyuta göre değerlendirilir.', 'Partiye ait analiz sertifikası (COA) ile aflatoksin, mikrobiyoloji ve varış ülkesinde istenen diğer belgeleri belirtin.', 'Dondurma, çikolata, pastacılık ve şekerleme.', 'Kabul edilen menşe, hedef renk (varsa referans numune), bütün/kırık tercihi, miktar, ambalaj ve teslim ülkesi.'],
  en: ['Green peeled kernels; whole or broken, assessed against your target colour and size.', 'Specify the lot COA, aflatoxin and microbiology results and any documents required by the destination market.', 'Gelato, chocolate, pastry and confectionery.', 'Accepted origin, target colour or reference sample, whole or broken kernels, quantity, pack and delivery country.'],
  de: ['Grüne geschälte Kerne, ganz oder gebrochen; Bewertung nach gewünschter Farbe und Größe.', 'Bitte Chargen-COA, Aflatoxin- und Mikrobiologie-Ergebnisse sowie erforderliche Dokumente des Zielmarkts angeben.', 'Gelato, Schokolade, Feinbackwaren und Süßwaren.', 'Akzeptierte Herkunft, Zielfarbe oder Referenzmuster, ganze oder gebrochene Kerne, Menge, Gebinde und Lieferland.'],
  it: ['Pistacchi verdi pelati interi o spezzati, secondo il colore e la pezzatura richiesti.', 'Indicare COA di lotto, risultati per aflatossine e microbiologia e documenti richiesti dal mercato di destinazione.', 'Gelato, cioccolato, pasticceria e confetteria.', 'Origine accettata, colore o campione di riferimento, interi o spezzati, quantità, confezione e paese di consegna.'],
  ru: ['Зелёные очищенные ядра, целые или дроблёные; параметры цвета и размера согласуются по заявке.', 'Укажите нужные анализы партии (COA), результаты по афлатоксинам и микробиологии и документы для рынка назначения.', 'Джелато, шоколад, выпечка и кондитерские изделия.', 'Допустимое происхождение, цвет или эталонный образец, целые или дроблёные ядра, объём, упаковка и страна доставки.'],
  fa: ['مغز پسته سبز پوست‌گرفته، کامل یا شکسته، بر اساس رنگ و اندازه مورد نظر بررسی می‌شود.', 'گواهی آنالیز بچ (COA)، نتایج آفلاتوکسین و میکروبی و مدارک مورد نیاز مقصد را مشخص کنید.', 'ژلاتو، شکلات، شیرینی‌پزی و قنادی.', 'مبدأ قابل قبول، رنگ یا نمونه مرجع، مغز کامل یا شکسته، مقدار، بسته‌بندی و کشور مقصد.'],
  zh: ['脱皮绿开心果仁，可按目标色泽与规格评估整仁或碎仁。', '请注明批次分析证书（COA）、黄曲霉毒素和微生物检测及目的地所需文件。', '意式冰淇淋、巧克力、烘焙甜点及糖果。', '可接受产地、目标色泽或参照样品、整仁或碎仁、数量、包装和交货国家。'],
  vi: ['Nhân hạt dẻ cười xanh đã bóc vỏ lụa, nguyên hoặc vỡ, đánh giá theo màu sắc và kích cỡ yêu cầu.', 'Nêu COA lô hàng, kết quả aflatoxin, vi sinh và giấy tờ thị trường đích yêu cầu.', 'Kem gelato, sô-cô-la, bánh ngọt và bánh kẹo.', 'Xuất xứ chấp nhận, màu hoặc mẫu đối chiếu, hạt nguyên hay vỡ, số lượng, bao bì và quốc gia giao hàng.'],
  uk: ['Зелені очищені ядра, цілі або подрібнені; оцінюються за потрібним кольором і розміром.', 'Зазначте COA партії, аналізи на афлатоксини й мікробіологію та документи ринку призначення.', 'Джелато, шоколад, випічка і кондитерські вироби.', 'Прийнятне походження, колір або зразок, цілі чи подрібнені ядра, обсяг, пакування та країна доставки.'],
  ro: ['Miez verde decojit, întreg sau spart, evaluat după culoarea și calibrul dorit.', 'Indicați COA pentru lot, analizele de aflatoxine și microbiologie, precum și documentele cerute la destinație.', 'Gelato, ciocolată, patiserie și cofetărie.', 'Originea acceptată, culoarea sau mostra de referință, miez întreg sau spart, cantitatea, ambalajul și țara de livrare.'],
  bg: ['Обелени зелени ядки, цели или натрошени, оценявани по желания цвят и размер.', 'Посочете COA за партидата, резултати за афлатоксини и микробиология и документите за пазара на местоназначение.', 'Джелато, шоколад, печива и сладкарски изделия.', 'Допустим произход, цвят или референтна мостра, цели или натрошени ядки, количество, опаковка и държава на доставка.'],
  he: ['גרעינים ירוקים קלופים, שלמים או שבורים, נבחנים לפי הצבע והגודל הרצויים.', 'ציינו COA של האצווה, תוצאות אפלטוקסינים ומיקרוביולוגיה, ומסמכים הנדרשים ביעד.', 'ג׳לטו, שוקולד, מאפים וממתקים.', 'מקור מקובל, צבע או דוגמת ייחוס, שלם או שבור, כמות, אריזה ומדינת יעד.'],
  ar: ['لب فستق أخضر مقشور، كامل أو مجروش، يُقيَّم حسب اللون والحجم المطلوبين.', 'حدّد شهادة تحليل الدفعة (COA) وفحوص الأفلاتوكسين والميكروبيولوجيا والوثائق التي يتطلبها سوق الوجهة.', 'الجيلاتو والشوكولاتة والمخبوزات والحلويات.', 'المنشأ المقبول، اللون أو العينة المرجعية، كامل أو مجروش، الكمية، العبوة وبلد التسليم.'],
} satisfies Record<ActiveLocale, Product>;

const dates = {
  tr: ['Hurma ezmesi ve hurma şurubu; içerik, şurubun °Bx değeri ve ezmenin kıvamı ürüne göre teyit edilir.', 'İçerik beyanı, teknik veri föyü (TDS), parti analiz sertifikası (COA) ve varsa varış pazarı için ek belge gereksinimlerini belirtin.', 'Fırıncılık, atıştırmalık barları, bisküvi dolguları ve şekerleme.', 'Ezme veya şurup, hedef °Bx ya da kıvam, içerik şartları, miktar, ambalaj ve teslim ülkesi.'],
  en: ['Date paste and date syrup; ingredients, syrup °Bx and paste texture are confirmed for the quoted product.', 'Specify the ingredient declaration, technical data sheet (TDS), lot COA and any additional destination-market documents required.', 'Bakery, snack bars, biscuit fillings and confectionery.', 'Paste or syrup, target °Bx or texture, ingredient requirements, quantity, pack and delivery country.'],
  de: ['Dattelpaste und Dattelsirup; Zutaten, °Bx-Wert des Sirups und Konsistenz der Paste werden für das angebotene Produkt bestätigt.', 'Bitte Zutatenliste, technisches Datenblatt (TDS), Chargen-COA und weitere Dokumente des Zielmarkts angeben.', 'Backwaren, Snackriegel, Keksfüllungen und Süßwaren.', 'Paste oder Sirup, gewünschter °Bx-Wert oder Konsistenz, Zutatenanforderungen, Menge, Gebinde und Lieferland.'],
  it: ['Pasta e sciroppo di datteri: ingredienti, °Bx dello sciroppo e consistenza della pasta si confermano per il prodotto in offerta.', 'Indicare dichiarazione ingredienti, scheda tecnica (TDS), COA di lotto e documenti richiesti dal mercato di destinazione.', 'Prodotti da forno, barrette, farciture per biscotti e confetteria.', 'Pasta o sciroppo, °Bx o consistenza desiderati, requisiti sugli ingredienti, quantità, confezione e paese di consegna.'],
  ru: ['Финиковая паста и сироп; состав, показатель °Bx сиропа и консистенция пасты подтверждаются по предлагаемому продукту.', 'Укажите декларацию состава, технический паспорт (TDS), COA партии и дополнительные документы для рынка назначения.', 'Выпечка, батончики, начинки для печенья и кондитерские изделия.', 'Паста или сироп, целевые °Bx или консистенция, требования к составу, объём, упаковка и страна доставки.'],
  fa: ['خمیر و شیره خرما؛ ترکیبات، درجه بریکس شیره و بافت خمیر برای محصول پیشنهادی تأیید می‌شوند.', 'اظهارنامه ترکیبات، برگه فنی (TDS)، گواهی آنالیز بچ (COA) و مدارک اضافی بازار مقصد را مشخص کنید.', 'محصولات نانوایی، انواع بار، مغزی بیسکویت و شیرینی.', 'خمیر یا شیره، بریکس یا بافت مورد نظر، شرایط ترکیبات، مقدار، بسته‌بندی و کشور مقصد.'],
  zh: ['椰枣泥和椰枣糖浆；成分、糖浆的 °Bx（白利糖度）及枣泥的质地以报价产品资料为准。', '请注明成分声明、技术资料表（TDS）、批次分析证书（COA）及目的地市场所需的其他文件。', '烘焙、零食棒、饼干夹心及糖果。', '注明枣泥或糖浆、目标糖度或质地、成分要求、数量、包装与交货国家。'],
  vi: ['Paste và siro chà là; thành phần, °Bx của siro và kết cấu của paste được xác nhận theo sản phẩm báo giá.', 'Nêu công bố thành phần, thông số kỹ thuật (TDS), COA theo lô và giấy tờ bổ sung mà thị trường đích yêu cầu.', 'Sản phẩm nướng, thanh ăn nhẹ, nhân bánh quy và bánh kẹo.', 'Paste hay siro, °Bx hoặc kết cấu yêu cầu, yêu cầu thành phần, số lượng, bao bì và quốc gia giao hàng.'],
  uk: ['Фінікова паста та сироп; склад, °Bx сиропу і консистенція пасти підтверджуються для запропонованого продукту.', 'Зазначте декларацію складу, технічний паспорт (TDS), COA партії та інші документи ринку призначення.', 'Випічка, батончики, начинки для печива та кондитерські вироби.', 'Паста чи сироп, бажані °Bx або консистенція, вимоги до складу, обсяг, пакування та країна доставки.'],
  ro: ['Pastă și sirop de curmale; ingredientele, valoarea °Bx a siropului și textura pastei se confirmă pentru produsul ofertat.', 'Indicați declarația de ingrediente, fișa tehnică (TDS), COA al lotului și documentele cerute la destinație.', 'Produse de panificație, batoane, umpluturi pentru biscuiți și cofetărie.', 'Pastă sau sirop, valoarea °Bx ori textura dorită, cerințele privind ingredientele, cantitatea, ambalajul și țara de livrare.'],
  bg: ['Паста и сироп от фурми; съставът, °Bx на сиропа и текстурата на пастата се потвърждават за оферирания продукт.', 'Посочете декларацията за състава, техническата спецификация (TDS), COA за партидата и документите за пазара на местоназначение.', 'Печива, барове, пълнежи за бисквити и сладкарски изделия.', 'Паста или сироп, желани °Bx или текстура, изисквания към състава, количество, опаковка и държава на доставка.'],
  he: ['מחית וסירופ תמרים; המרכיבים, ערך °Bx של הסירופ ומרקם המחית מאומתים עבור המוצר המוצע.', 'ציינו הצהרת מרכיבים, מפרט טכני (TDS), תעודת אנליזה לאצווה (COA) ומסמכים נוספים לשוק היעד.', 'מוצרי מאפה, חטיפים, מילויי עוגיות וממתקים.', 'מחית או סירופ, ערך °Bx או מרקם רצויים, דרישות מרכיבים, כמות, אריזה ומדינת יעד.'],
  ar: ['معجون ودبس التمر؛ تُؤكَّد المكوّنات ودرجة °Bx للدبس وقوام المعجون للمنتج الوارد في العرض.', 'حدّد بيان المكوّنات وورقة البيانات الفنية (TDS) وشهادة تحليل الدفعة (COA) وأي وثائق إضافية لسوق الوجهة.', 'المخبوزات وألواح الوجبات الخفيفة وحشوات البسكويت والحلويات.', 'معجون أم دبس، درجة °Bx أو القوام المطلوب، متطلبات المكوّنات والكمية والعبوة وبلد التسليم.'],
} satisfies Record<ActiveLocale, Product>;

export const quoteOriginByLocale = {
  tr:'Menşe teklif sırasında teyit edilir', en:'Origin subject to confirmation', de:'Herkunft wird bestätigt',
  it:'Origine da confermare', ru:'Происхождение уточняется', fa:'مبدأ نیازمند تأیید است',
  zh:'产地待确认', vi:'Xuất xứ cần xác nhận', uk:'Походження уточнюється',
  ro:'Origine de confirmat', bg:'Произходът се уточнява', he:'המקור טעון אימות', ar:'المنشأ رهن التأكيد',
} satisfies Record<ActiveLocale, string>;

export const quoteFirstDescriptions = {
  'green-peeled-pistachio': {
    tr:'Pastacılık, çikolata ve dondurma için soyulmuş yeşil iç fıstık tedariki. Bütün veya kırık iç ve hedef renk derecesi talebinize göre değerlendirilir.',
    en:'B2B sourcing of green peeled pistachio kernels for pastry, chocolate and gelato. Request your target colour grade and whole or broken kernels.',
    de:'B2B-Beschaffung von grünen geschälten Pistazienkernen für Feingebäck, Schokolade und Gelato. Geben Sie Farbstufe und Format an.',
    it:'Ricerca B2B di pistacchi verdi pelati per pasticceria, cioccolato e gelato. Indica il colore e se servono interi o spezzati.',
    ru:'Подбор очищенных зелёных ядер фисташек для кондитерских изделий, шоколада и джелато. Укажите желаемый цвет и формат ядра.',
    fa:'تأمین مغز پسته سبز پوست‌گرفته برای قنادی، تولید شکلات و ژلاتو. رنگ و نوع مغز کامل یا شکسته را مشخص کنید.',
    zh:'为烘焙、巧克力和意式冰淇淋企业对接脱皮绿开心果仁。询价时可注明目标色泽及整仁或碎仁需求。',
    vi:'Tìm nguồn nhân hạt dẻ cười xanh đã bóc vỏ lụa cho bánh ngọt, sô-cô-la và kem gelato. Nêu màu yêu cầu và dạng nguyên hoặc vỡ.',
    uk:'Пошук зелених очищених ядер фісташок для кондитерських виробів, шоколаду й джелато. Вкажіть бажаний колір та формат.',
    ro:'Aprovizionare B2B cu miez de fistic verde decojit pentru patiserie, ciocolată și gelato. Indicați culoarea și forma dorită.',
    bg:'Търсене на обелени зелени шамфъстъкови ядки за сладкарство, шоколад и джелато. Посочете желания цвят и дали ядките да са цели или натрошени.',
    he:'איתור ספקים לגרעיני פיסטוק ירוקים קלופים לקונדיטוריה, לשוקולד ולג׳לטו. ציינו את הצבע ואת צורת הגרעינים המבוקשים.',
    ar:'توريد لب الفستق الأخضر المقشور لقطاع المخبوزات والشوكولاتة والجيلاتو. حدّد اللون ونوع اللب المطلوب: كامل أو مجروش.',
  },
  'date-paste-syrup': {
    tr:'Fırıncılık, bar ve dolgu üretimi için hurma ezmesi ve şurubu tedariki. Şurubun hedef Brix değerini, ezmenin kıvamını ve içerik şartlarını belirtin.',
    en:'B2B sourcing of date paste and date syrup for bakery, bars and fillings. Specify target Brix, paste texture and ingredient requirements.',
    de:'B2B-Beschaffung von Dattelpaste und Dattelsirup für Backwaren, Riegel und Füllungen. Geben Sie Brix, Konsistenz und Zutatenanforderungen an.',
    it:'Ricerca B2B di pasta e sciroppo di datteri per prodotti da forno, barrette e farciture. Indica Brix, consistenza e requisiti sugli ingredienti.',
    ru:'Подбор финиковой пасты и сиропа для выпечки, батончиков и начинок. Укажите целевые Brix, консистенцию и требования к составу.',
    fa:'تأمین خمیر و شیره خرما برای محصولات نانوایی، انواع بار و مغزی. بریکس، بافت و الزامات ترکیبات را مشخص کنید.',
    zh:'为烘焙、零食棒和夹心生产企业对接椰枣泥与椰枣糖浆。询价时请注明目标糖度（Brix）、枣泥质地及成分要求。',
    vi:'Tìm nguồn paste và siro chà là cho bánh nướng, thanh ăn nhẹ và nhân bánh. Nêu Brix, kết cấu và yêu cầu thành phần.',
    uk:'Пошук фінікової пасти та сиропу для випічки, батончиків і начинок. Вкажіть потрібні Brix, консистенцію та вимоги до складу.',
    ro:'Aprovizionare B2B cu pastă și sirop de curmale pentru panificație, batoane și umpluturi. Indicați cerințele de Brix, textură și ingrediente.',
    bg:'Търсене на паста и сироп от фурми за печива, барове и пълнежи. Посочете изискванията за Brix, текстура и състав.',
    he:'איתור ספקים למחית ולסירופ תמרים למאפים, לחטיפים ולמילויים. ציינו ערך Brix, מרקם ודרישות מרכיבים.',
    ar:'توريد معجون ودبس التمر للمخبوزات والألواح والحشوات. حدّد درجة Brix وقوام المعجون ومتطلبات المكوّنات.',
  },
} satisfies Record<QuoteFirstProductId, Record<ActiveLocale, string>>;

function evidenceFor(copy:Record<ActiveLocale, Product>): ProductCommercialSpec {
  const fields = ['origin','packaging','moq','samplePolicy','privateLabel','incoterms','leadTime','storage','variety','qualityDocs','intendedUse','quoteRequirements'] as const;
  return Object.fromEntries(fields.map((field,index) => [
    field,
    Object.fromEntries(Object.entries(common).map(([locale, strings]) =>
      [locale,[...strings,...copy[locale as ActiveLocale]][index]]
    ))
  ])) as ProductCommercialSpec;
}

export const quoteFirstEvidence = {
  'green-peeled-pistachio': evidenceFor(pistachio),
  'date-paste-syrup': evidenceFor(dates),
};
