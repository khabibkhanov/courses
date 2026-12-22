---
n: 2
slug: huquq-va-maxfiylik
title: "Huquq va maxfiylik: monitoring, shaxsga doir ma'lumot va hodisa haqida xabar berish"
summary: "SOC xodimi nimani yig'ishi mumkin, kim ko'ra oladi, qancha saqlanadi va hodisa haqida kimga xabar beriladi: O'RQ-547 va O'RQ-764 talablari, keyingi darslar tayanadigan moddalar jadvali (278-2, 278-4, 278-5, 278-6, 46-2, 141-2), laboratoriyada shaxsga doir maydonlar inventari, minimizatsiya va kirish so'rovini tekshirish mashqi."
duration: 50
sources:
  - id: lex-cyber
    note: "O'RQ-764: 3 (kiberxavfsizlik hodisasi va subyekti), 11 (vakolatli organ), 15, 16, 22, 24, 28, 30, 37-moddalar; matn AppSec kursining 9 va 96-darslarida lex.uz'dan o'qilgan holda olingan"
  - id: lex-pdp
    note: "O'RQ-547: 4, 8, 10, 12, 16-19, 22, 23, 25, 27-1, 28, 31-moddalar, VMQ-415 4-bandi va quyi hujjatlar; AppSec 96-darsi orqali (lex.uz, 2026-11-11 holati)"
  - id: lex-criminal-code
    note: "Jinoyat kodeksi 141-2, 278-2, 278-4, 278-5, 278-6-moddalari sarlavha va 1-qism sanksiyalari; AppSec 9, 96 va Offensive 2-darslari orqali"
  - id: lex-admin-code
    note: "Ma'muriy javobgarlik kodeksining 46-2 va 155-1-moddalari; AppSec 9 va 96-darslari orqali"
quiz:
  - q: "Tahlilchi phishing hodisasini tekshirayotib, hamkasbining shaxsiy pochta mavzularini ko'rib chiqmoqchi: \"log baribir SIEM'da turibdi\". Nima to'g'ri?"
    options:
      - "Log qonuniy yig'ilgan, shuning uchun uni istalgan xizmat savoli uchun o'qish mumkin"
      - "Maqsad va xizmat vazifasidan chiqilmaydi: hodisaga aloqasiz yozuv ochilmaydi"
      - "Mavzu satri xat matni emas, shunchaki metama'lumot, shuning uchun uni ko'rish erkin"
      - "Ko'rganini hech kimga aytmasa, ochib o'qish qoidani buzmaydi"
    answer: 1
    explain: "O'RQ-547 12-moddasi foydalanishni bildirilgan maqsad va xodimning majburiyati bilan cheklaydi. Yozuv mavjudligi uni o'qish huquqini bermaydi; vaqt va do'stlik asos emas."
  - q: "O'RQ-764 ning 16-moddasi hodisa haqida xabar berish bo'yicha nimani aytadi?"
    options:
      - "Har qanday kiberxavfsizlik hodisasi aniqlangach, 24 soat ichida organga xabar qilinadi"
      - "Xabar faqat zarar miqdori isbotlangandan keyin, tekshiruv hisoboti bilan birga yuboriladi"
      - "Vakolatli organ xabardor qilinadi, raqamli izlar saqlanadi; muddat yozilmagan"
      - "Hodisani resurs egasi o'zi tekshiradi, vakolatli organga faqat so'rov kelsa javob beradi"
    answer: 2
    explain: "Modda xabardor qilishni majburiyat qiladi, lekin muddatni yozmagan. 24 va 72 soat VMQ-415 ning chet elga uzatilgan shaxsga doir ma'lumot sizib chiqishi bo'yicha bandi, umumiy hodisalarga ko'chirilmaydi."
  - q: "Jamoa SIEM'ga API so'rov tanasini to'liq yozmoqchi: \"keyin kerak bo'lib qolar\". Unda telefon va pasport raqami bor. To'g'ri javob qaysi?"
    options:
      - "Maqsadga zarur maydonlar olinadi, qolgani yozilmaydi yoki maskalanadi"
      - "SIEM ichki tizim va kirish cheklangan, shuning uchun tana to'liq yoziladi"
      - "Indeks diskda shifrlansa, so'rov tanasini to'liq saqlash mumkin"
      - "To'liq tana yoziladi, 30 kundan keyin avtomatik o'chadigan qilinadi"
    answer: 0
    explain: "O'RQ-547 10 va 19-moddalar hajm va xususiyat maqsadga mos bo'lishini talab qiladi. Shifrlash himoya beradi, ortiqcha yig'ishni oqlamaydi; muddat alohida talab."
  - q: "Domen administratori vazifasi yo'q holda fayl serveridagi jurnalni o'chirib tashladi (unga kirish huquqi bor). Birinchi navbatda qaysi norma ko'riladi?"
    options:
      - "Hech qaysi: ruxsat berilgan xodimning amali faqat ichki intizom masalasi"
      - "Jinoyat kodeksi 278-6: jurnalni o'chirish zararli dastur ishlatishga tenglashtiriladi"
      - "O'RQ-764 24-moddasi: o'chirish zaiflikni oshkor qilish tartibini buzadi"
      - "Ma'muriy kodeks 155-1; zarar va holatga qarab Jinoyat kodeksi ham (kurs talqini)"
    answer: 3
    explain: "155-1 aynan tizimga ruxsati bor shaxsga qaratilgan. 278-6 zararli dastur haqida, 24-modda esa zaiflik axborotini oshkor qilish haqida."
  - q: "Hodisaga aloqador loglar 90 kunlik rotatsiya bilan o'chib ketishidan 3 kun qoldi. Eng to'g'ri harakat qaysi?"
    options:
      - "Rotatsiyaga tegmaslik: maqsadga qarab belgilangan muddatni hodisa ham o'zgartirmaydi"
      - "Hodisaga oid yozuvlarni sabab va muddatli hold bilan saqlash, qolgani o'chsin"
      - "Hamma rotatsiyani to'xtatib, tergovdan keyin ham cheksiz saqlash"
      - "Kerakli loglarni tahlilchi noutbukiga ko'chirib olish va tergovdan keyin o'chirib yuborish"
    answer: 1
    explain: "O'RQ-764 16-moddasi raqamli izlar yo'qolishiga yo'l qo'ymaslikni talab qiladi, O'RQ-547 esa muddatni maqsad bilan bog'laydi. Tor hold ikkalasiga mos; cheksiz saqlash va shaxsiy nusxa ikkalasini ham buzadi."
  - q: "Tahlilchi login'larni hash bilan almashtirib, \"endi bu anonim ma'lumot\" deydi. Nega bu noto'g'ri?"
    options:
      - "SHA-256 ni teskari hisoblash oson, asl qiymat to'g'ridan-to'g'ri tiklanadi"
      - "Anonim bo'lishi uchun hash'ning faqat dastlabki sakkiz belgisi qolishi kerak edi"
      - "Loginlar ro'yxati kichik: hash'lab solishtirib, shaxsni qayta aniqlash mumkin"
      - "Hash'lash yetarli, faqat har bir subyektdan alohida rozilik kerak edi"
    answer: 2
    explain: "O'RQ-547 16-moddasidagi egasizlantirish subyektni aniqlash imkoni qolmasligini talab qiladi. Ma'lum loginlarni hash'lab solishtirish mumkin bo'lgani uchun yozuv shaxsga doir bo'lib qoladi (kurs talqini)."
task:
  title: "Log'ga kirish so'rovini tekshirish"
  prompt: |
    `accessProblems(r)` funksiyasini yozing. U jamoa siyosati bo'yicha kamchilik kodlarini **shu tartibda** qaytaradi:

    1. `purpose` bo'sh (yoki faqat bo'shliq): `"maqsad"`.
    2. `role` `l1`, `l2`, `ir` dan biri emas: `"vakolat"`.
    3. `ticket` yo'q: `"chipta"`.
    4. `analyst` va `subject` bir xil: `"manfaat"` (o'z yozuvini o'zi tekshirmaydi).
    5. `role` `ir` bo'lmasa, `fields` ichidagi har mazmun maydoni (`body`, `subject`, `url`, `password`) uchun: `"ortiqcha:<maydon>"`.
    6. `role` `ir` bo'lmasa va `days` 30 dan katta: `"muddat"`.

    Bu kurs uchun yozilgan namuna siyosat, qonun matni emas.
  lang: ts
  starter: |
    type Request = {
      analyst: string;
      role: string;
      subject: string;
      purpose: string;
      ticket?: string;
      fields: string[];
      days: number;
    };

    function accessProblems(r: Request): string[] {
      // TODO: hozir faqat maqsad tekshiriladi
      const out: string[] = [];
      if (!r.purpose.trim()) out.push("maqsad");
      return out;
    }

    console.log(accessProblems({
      analyst: "s.tursunov", role: "dasturchi", subject: "s.tursunov", purpose: "tekshiruv",
      fields: ["time", "src", "body"], days: 90,
    }));
  solution: |
    type Request = {
      analyst: string;
      role: string;
      subject: string;
      purpose: string;
      ticket?: string;
      fields: string[];
      days: number;
    };

    const ROLES = ["l1", "l2", "ir"];
    const CONTENT = ["body", "subject", "url", "password"];

    function accessProblems(r: Request): string[] {
      const out: string[] = [];
      if (!r.purpose.trim()) out.push("maqsad");
      if (!ROLES.includes(r.role)) out.push("vakolat");
      if (!r.ticket) out.push("chipta");
      if (r.analyst === r.subject) out.push("manfaat");
      if (r.role !== "ir") for (const f of r.fields) if (CONTENT.includes(f)) out.push("ortiqcha:" + f);
      if (r.days > 30 && r.role !== "ir") out.push("muddat");
      return out;
    }

    console.log(accessProblems({
      analyst: "s.tursunov", role: "dasturchi", subject: "s.tursunov", purpose: "tekshiruv",
      fields: ["time", "src", "body"], days: 90,
    }));
  solutionNotes: |
    - Har kamchilik alohida kod: rad etilgan so'rov egasi nimani tuzatishni biladi.
    - Rol va maqsad alohida tekshiriladi: vakolatli xodim ham maqsadsiz kira olmaydi.
    - Mazmun maydonlari ro'yxati minimizatsiyani ifodalaydi; `ir` istisnosi ham chipta va maqsad talabini bekor qilmaydi.
    - 30 kun va rollar ro'yxati jamoa qarori: real siyosatda uni yurist va mas'ul bo'linma bilan belgilang.
  checklist:
    - "Maqsad, vakolat va chipta alohida tekshiriladi"
    - "O'z yozuvini o'zi tekshirish rad etiladi"
    - "Mazmun maydonlari oddiy rollarga berilmaydi"
    - "ir roli ham chiptasiz o'tmaydi"
---

## Muammo

Kechasi L1 tahlilchisi dispetcher Malika Ergasheva hisobidan noodatiy kirish haqida alert oladi. SIEM'da uning pochta mavzulari, ochgan saytlari, VPN manzillari va ish vaqti bir qidiruv bilan chiqadi. Qaysi biri hodisaga tegishli, qaysi biri shunchaki boshqa odamning hayoti? Ertalab rahbar "u ishdan bo'shamoqchimi, loglardan qarab ber" deydi. Bir haftadan keyin ma'lum bo'ladiki, API so'rov tanasi to'liq yozilgan va haydovchilarning pasport raqamlari hamma dasturchiga ochiq indeksda yotibdi. Hodisa tasdiqlanganda esa hech kim kimga xabar berishni bilmaydi.

SOC boshqalarning tizimini buzmaydi, lekin boshqalar haqidagi ma'lumotning eng katta to'plamlaridan birini yuritadi. Shuning uchun texnik imkoniyat bilan huquqiy vakolatni ajratish kerak: "ko'ra olaman" va "ko'rishim kerak" bir narsa emas. Bu dars to'rt savolga javob beradi: nimani yig'ish mumkin, kim ko'ra oladi, qancha saqlanadi, hodisa haqida kimga xabar beriladi.

Huquqiy faktlar AppSec kursining 9 va 96-darslari hamda Offensive kursining 2-darsidan olingan; u yerda matnlar lex.uz'ning 2026-yilgi tahriridan o'qilgan (11.11.2026 holati). Qonun o'zgaradi, shuning uchun real ishda amaldagi tahrirni tekshiring va yuristdan fikr oling. Bu dars yuridik maslahat emas. Pentest ruxsat xati bu yerda takrorlanmaydi: u Offensive kursining 2-darsida.

## Asosiy g'oya

### Loglar ko'pincha shaxsga doir ma'lumot

O'RQ-547 ning 4-moddasi muayyan jismoniy shaxsga taalluqli yoki uni identifikatsiya qilish imkonini beradigan axborotni shaxsga doir ma'lumot deb ta'riflaydi. "Ishlov berish" tushunchasi yig'ish, saqlash, ishlatish, uzatish va yo'q qilishni ham qamraydi. Demak SIEM'ga log yozish ham ishlov berishdir. Login, ish stansiyasi IP'si, pochta manzili, telefon raqami odamni ko'rsata oladi (kurs talqini). `src=10.20.10.103` o'z-o'zidan ism emas, lekin aktivlar reyestri bilan birga aniq xodimni beradi.

Yig'ishdan oldin har log manbasi uchun to'rt savol yoziladi.

| Savol | Tayanch | SOC'dagi javob shakli |
|---|---|---|
| Nega yig'iladi? | 18-modda asoslari; 12, 19 (maqsad) | "Hisobni egallashni aniqlash" kabi aniq maqsad, egasi va asosi |
| Nima yig'iladi? | 10, 19 (zarur va yetarli hajm) | maydonlar ro'yxati, qolganlari yozilmaydi yoki maskalanadi |
| Kim ko'radi? | 12, 28, 31 | rollar, chipta, kirish logi |
| Qancha saqlanadi? | 10, 17 (muddat maqsad bilan) | har manba uchun kun soni va o'chirish jarayoni |

18-modda asoslar qatorida subyekt roziligi, shartnomani bajarish, operatorning qonuniy majburiyatlari va qonuniy manfaatlarni (subyekt huquqlari buzilmasa) sanaydi. Xavfsizlik monitoringi qaysi asosga tayanishi har tashkilotda yurist bilan hal qilinadi. Kursning o'qishi: O'RQ-764 16-moddasi kiberxavfsizlik subyektiga ruxsatsiz kirishning oldini olish va tahlil uchun ma'lumotni saqlashni yuklaydi, bu qonuniy majburiyat asosining bir qismi bo'lishi mumkin. U har qanday maydonni yig'ishga ruxsat bermaydi.

Maqsad o'zgarsa (xavfsizlik uchun yig'ilgan login jurnalidan xodim intizomini baholash), 19-modda yangi rozilikni talab qiladi. 22 va 23-moddalar subyektga ishlov haqida axborot berishni nazarda tutadi, shuning uchun monitoring e'lon qilinadi: ichki siyosat, mehnat shartnomasi ilovasi yoki alohida xabarnoma. Yashirin kuzatuvni bu dars tavsiya qilmaydi.

### Alohida e'tibor talab qiladigan toifalar

25-modda maxsus ma'lumotlarni sanaydi: irqiy va ijtimoiy kelib chiqish, siyosiy va diniy e'tiqod, partiya va kasaba uyushmasi a'zoligi, salomatlik, shaxsiy hayot, sudlanganlik. Ularga ishlov berish istisnolardan tashqari taqiqlanadi. Proxy yoki DNS logida tibbiy sayt yoki diniy tashkilot domeni shunday ma'lumotga aylanishi mumkin (kurs talqini). Amaliy javob: toifalash kerak bo'lsa domen kategoriyasi bilan ishlang, odam bo'yicha "qiziqishlar ro'yxati" tuzmang.

26-modda biometrik va genetik ma'lumotga, shaxsni aniqlash uchun ishlatilsa, istisnolardan tashqari faqat subyekt roziligi bilan ishlov berishni belgilaydi. 27-1-modda esa biometrik va genetik ma'lumotlarni hamda O'zbekistondagi telekommunikatsiya operatorlaridagi foydalanuvchi ma'lumotlarini O'zbekistonda saqlashni shart qiladi; boshqa ma'lumotni chet elda saqlash uchun uch shartdan biri kerak (AppSec kursining 96-darsi). Bulutdagi SIEM'ni tanlashda shu savol birinchi kuni beriladi: loglar qayerda jismonan turadi va ular qaysi toifada.

## Chuqurroq: kirish, muddat va xabar berish

### Kim ko'ra oladi

12-modda foydalanishni bildirilgan maqsad va xodimning o'z majburiyati bilan cheklaydi, 28-modda maxfiylikni, 31-modda esa himoya choralari va mas'ul bo'linma yoki mansabdorni talab qiladi. 19-mh quyi hujjati ishdan chiqqan xodimning kirishini bekor qilishni nazarda tutadi. Bulardan SOC uchun quyidagi tartib chiqadi (kurs tavsiyasi):

- rollar bo'yicha ko'rinish: L1 metama'lumotni ko'radi, xabar matni va so'rov tanasi faqat hodisa tergovida va chipta bilan ochiladi;
- har qidiruv audit qilinadi: kim, qachon, kim haqida, qaysi chipta bilan;
- o'z yozuvini yoki yaqin kishining yozuvini tekshirmaslik: ish boshqa tahlilchiga o'tadi;
- HR yoki rahbar so'rovi alohida yozma asos bilan keladi, chatdagi "qarab ber" asos emas.

Kirish huquqi bor xodim qoidani buzib axborot yo'q qilinishi yoki o'zgarishiga sabab bo'lsa, Ma'muriy kodeksning 155-1-moddasi ko'riladi. O'qishning o'zi uchun esa 46-2 va shaxsiy hayotga oid normalar turadi (kurs talqini).

### Qancha saqlanadi

O'RQ-547 10-moddasi muddatni maqsadga erishilgan sana bilan bog'laydi, 17-modda maqsadga erishilganda yo'q qilishni majburiy qiladi. Boshqa tomondan O'RQ-764 16-moddasi raqamli izlar yo'qolishiga yo'l qo'ymaslik va tahlil uchun ma'lumotni doimiy saqlashni talab qiladi. Ikkisi birga shunday o'qiladi (kurs talqini): har log turi uchun xavfsizlik maqsadidan kelib chiqqan muddat belgilanadi, hodisaga oid yozuvlar alohida ushlab qolinadi, qolgani o'chadi.

O'qilgan matnlarda hamma tashkilot uchun yagona log saqlash muddati yo'q. Uchta yaqin norma bor va ularni aralashtirmang:

- O'RQ-764 15-moddasi: davlat organlari va muhim axborot infratuzilmasi (MAI) obyektlari uchun zaxira nusxalar kamida oxirgi uch oy saqlanadi. Bu zaxira nusxa haqida.
- DXX 91-son hujjati: kiberxavfsizlik darajasini baholash mezonlari orasida hodisalar jurnali kamida oxirgi 3 oy saqlanishi bor. Bu baholash mezoni.
- 20-mh: rozilik qaytarilsa ma'lumot keyingi ish kunida, maqsad tugasa 3 kunda yo'q qilinadi.

### Hodisa haqida kimga xabar beriladi

O'RQ-764 3-moddasiga ko'ra kiberxavfsizlik hodisasi axborot tizimlari ishlashida uzilishlarga yoki axborotning ochiqligi, yaxlitligi va erkin foydalanilishi buzilishiga olib kelgan hodisadir. Sizning tashkilotingiz "kiberxavfsizlik subyekti" ta'rifiga kirishini alohida aniqlang.

| Holat | Majburiyat | Muddat |
|---|---|---|
| Subyektda hodisa yoki kiberjinoyat | Vakolatli organni (11-modda: Davlat xavfsizlik xizmati) xabardor qilish, raqamli izlarni saqlash, tizimni tiklash (16) | Modda matnida ko'rsatilmagan; umumiy tartibni belgilovchi qonunosti hujjati lex.uz'da topilmagan (11.11.2026) |
| MAI subyekti | 28-modda: hodisa axborotini yetkazish, ko'maklashish; PQ-167 1-ilova 12-band | "Belgilangan tartibda darhol" |
| Chet elga uzatilgan shaxsga doir ma'lumot sizib chiqdi | VMQ-415 4-band | 24 soatda vakolatli organga xabar, 72 soatda sabablar va choralar |
| Boshqa shaxsga doir ma'lumot sizib chiqishi | O'RQ-547 da alohida xabar berish moddasi yo'q; 16-modda va shartnoma majburiyatlari tekshiriladi | Yurist bilan aniqlanadi |

MAI hodisalari haqidagi axborot 30-moddaga ko'ra cheklangan. Zaiflik haqidagi axborot esa 24-moddaga ko'ra himoya choralari ko'rilgandan keyin subyekt ruxsati bilan oshkor qilinadi. Shuning uchun hodisani ommaviy chatga yoki ijtimoiy tarmoqqa SOC xodimi o'zi yozmaydi. 22-modda bo'yicha hodisani vakolatli organ mansabdorlari tekshiradi, resurs egasi imkoniyati bo'lsa o'zi ham tekshirib, natijani bildiradi.

### Keyingi darslar tayanadigan moddalar

Hujum izi ko'rsatiladigan darslardagi "Ta'lim maqsadida" bloklari quyidagi raqam va sarlavhalarga tayanadi. Jarimalar bazaviy hisoblash miqdorida (BHM) va 1-qism bo'yicha; har moddada og'irroq qismlar ham bor.

| Modda | Sarlavha | Qachon esga olinadi (kurs talqini) | 1-qism sanksiyasi |
|---|---|---|---|
| Jinoyat kodeksi 278-2 | Kompyuter axborotidan ruxsatsiz foydalanish | Ruxsatsiz kirish, o'qish, nusxalash | 100 BHM gacha jarima, yoki 3 yilgacha muayyan huquqdan mahrum qilish, yoki 1 yilgacha axloq tuzatish ishlari |
| Jinoyat kodeksi 278-4 | Kompyuter axborotini modifikatsiyalashtirish | O'zgartirish, shifrlash, o'chirish; ko'p miqdorda zarar yoki jiddiy ziyon sharti | 100 BHM gacha jarima yoki 2 yilgacha axloq tuzatish, ozodlikni cheklash yoki ozodlikdan mahrum qilish |
| Jinoyat kodeksi 278-5 | Kompyuter sabotaji | Uskuna yoki tizim ishini qasddan buzish | 300-400 BHM jarima (3 yilgacha huquqdan mahrum qilib) yoki 2 yilgacha ozodlikni cheklash yoxud ozodlikdan mahrum qilish |
| Jinoyat kodeksi 278-6 | Zarar keltiruvchi dasturlar | Zararli dastur yaratish, ishlatish, tarqatish | 100-300 BHM jarima yoki 2 yilgacha ozodlikni cheklash yoxud ozodlikdan mahrum qilish |
| Ma'muriy kodeks 46-2 | Shaxsga doir ma'lumotlar to'g'risidagi qonunchilikni buzish | Ma'lumotni qonunga xilof yig'ish, saqlash, uzatish | Fuqarolarga 7, mansabdorlarga 50 BHM |
| Jinoyat kodeksi 141-2 | Shaxsga doir ma'lumotlar to'g'risidagi qonunchilikni buzish | 46-2 dagi huquqbuzarlik ma'muriy jazodan keyin | 100-150 BHM jarima, yoki 3 yilgacha huquqdan mahrum qilish, yoki 2 yilgacha axloq tuzatish ishlari |

XX1 bobda yaxshi niyatli tadqiqotchi uchun istisno yo'q (AppSec kursining 9-darsi). "Men SOC xodimiman" degani ham har qanday amalni oqlamaydi: vakolat ish beruvchi yoki tizim egasi bergan vazifa doirasida.

## Misol: loglardagi odam

Laboratoriya sintetik bir kunlik loglarni yaratadi. Birinchi savol: qaysi manbalarda xodimni to'g'ridan-to'g'ri yoki aktiv orqali aniqlash mumkin?

```soc run
const d = soc.day({ date: "2026-03-03", seed: 2 });
const staff = new Set(soc.users.filter((u) => !u.service).map((u) => u.user));
soc.table(d.summary().map(({ source, events }) => {
  const list = d.of(source);
  return {
    manba: source,
    hodisa: events,
    "xodim logini": list.filter((e) => e.user && staff.has(e.user)).length,
    "xodim IP": list.filter((e) => e.src && soc.asset(e.src)?.user).length,
  };
}));
```

```text
 manba      | hodisa | xodim logini | xodim IP
------------+--------+--------------+----------
 windows    | 246    | 245          | 210
 sysmon     | 258    | 228          | 0
 linux      | 70     | 2            | 2
 auditd     | 4      | 0            | 0
 web        | 445    | 0            | 0
 dns        | 364    | 0            | 364
 flow       | 1104   | 0            | 1103
 proxy      | 360    | 360          | 360
 fw         | 80     | 0            | 0
 cloudtrail | 25     | 5            | 0
 k8s        | 34     | 0            | 0
 idp        | 46     | 46           | 0
 mail       | 90     | 90           | 0
```

Ikki ustunni qo'shib bo'lmaydi: bitta hodisada ikkalasi ham bo'lishi mumkin. Muhimi boshqa: login ustuni nol bo'lgan manbada ham IP orqali odam topiladi. Demak "bu logda ism yo'q" degan gap uni shaxsga doir bo'lmagan qilmaydi. Har manba shu jadvaldan inventarga tushadi.

Ikkinchi qadam minimizatsiya. Tahlilchiga spraying'ni ko'rish uchun xat mavzusi kerak emas, pochta hodisasida esa u bor. Quyidagi kod har maqsad uchun maydonlar ro'yxatini beradi va qabul qiluvchini qisqa hash bilan almashtiradi.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 2 });
const mail = d.of("mail")[0];
const alias = (s) => "u-" + pt.hash.sha256(new TextEncoder().encode(s)).slice(0, 8);
const VIEW = { "phishing-triage": ["from", "spf", "dkim", "dmarc", "urls"], statistika: ["action"] };
function view(ev, purpose) {
  const out = { time: ev.time, to: alias(ev.data.to) };
  for (const f of VIEW[purpose] ?? []) out[f] = ev.data[f];
  return out;
}
console.log("xom maydonlar:", Object.keys(mail.data).join(", "));
console.log(view(mail, "statistika"));
console.log("qayta aniqlash:", soc.users.find((u) => u.email && alias(u.email) === alias(mail.data.to))?.user);
```

```text
xom maydonlar: from, to, subject, spf, dkim, dmarc, urls, attachments, action
{
  "time": "2026-03-03T01:18:16.257Z",
  "to": "u-f9f110b2",
  "action": "delivered"
}
qayta aniqlash: m.ergasheva
```

Oxirgi qator darsning muhim qismi: xodimlar ro'yxati ma'lum bo'lsa, hash'lab solishtirish bilan odam qayta topiladi. Bu pseudonymization (taxallus berish), O'RQ-547 16-moddasidagi egasizlantirish emas. U ko'rinishni toraytiradi, lekin yozuvni shaxsga doir bo'lmagan qilmaydi. Real tizimda maxfiy kalitli HMAC va kalitni alohida saqlash qayta aniqlashni qiyinlashtiradi (AppSec kursining kriptografiya darslari), ammo kalit egasi baribir bog'lay oladi.

Uchinchi qadam: hodisa tasdiqlanganda qaysi majburiyatlar yonadi. Funksiya yuqoridagi jadvalni kodga ko'chiradi; u huquqiy xulosa chiqarmaydi, faqat unutilmasin degan ro'yxat.

```soc run
function duties(f) {
  const out = [];
  if (f.subject) out.push("O'RQ-764 16: vakolatli organni xabardor qilish (muddat matnda yo'q)");
  if (f.subject) out.push("O'RQ-764 16: raqamli izlarni saqlash");
  if (f.mai) out.push("MAI: 28-modda va PQ-167, darhol");
  if (f.crossBorderPdLeak) out.push("VMQ-415 4: 24 soatda xabar, 72 soatda sabab va choralar");
  return out;
}
console.log(duties({ subject: true, mai: false, crossBorderPdLeak: true }).join("\n"));
```

```text
O'RQ-764 16: vakolatli organni xabardor qilish (muddat matnda yo'q)
O'RQ-764 16: raqamli izlarni saqlash
VMQ-415 4: 24 soatda xabar, 72 soatda sabab va choralar
```

`mai` belgisini tahlilchi taxmin qilmaydi: Avtopark yuk tashish kompaniyasi, transport MAI sohalari qatorida, lekin obyekt toifasi va reyestrda borligi tashkilot hujjatidan olinadi.

### Mashq: log'ga kirish so'rovi

Jamoa SIEM'dagi shaxsiy yozuvlarga kirishni so'rov orqali beradi. So'rovni tekshiradigan funksiyani yozing; qoidalar `task` matnidagi tartibda.

```soc run
type Request = {
  analyst: string;
  role: string;
  subject: string;
  purpose: string;
  ticket?: string;
  fields: string[];
  days: number;
};

function accessProblems(r: Request): string[] {
  // TODO: hozir faqat maqsad tekshiriladi
  const out: string[] = [];
  if (!r.purpose.trim()) out.push("maqsad");
  return out;
}

console.log(accessProblems({
  analyst: "s.tursunov", role: "dasturchi", subject: "s.tursunov", purpose: "tekshiruv",
  fields: ["time", "src", "body"], days: 90,
}));
```

```soc test
const ok = () => ({ analyst: "j.nazarov", role: "l1", subject: "m.ergasheva", purpose: "alert A-17 triage", ticket: "INC-17", fields: ["time", "src"], days: 7 });
check("to'g'ri so'rovda kamchilik yo'q", () => accessProblems(ok()).length === 0);
check("bo'sh maqsad va chiptasizlik", () => accessProblems({ ...ok(), purpose: "  ", ticket: undefined }).join() === "maqsad,chipta");
check("o'z yozuvini o'zi tekshirmaydi", () => accessProblems({ ...ok(), analyst: "m.ergasheva" }).join() === "manfaat");
check("L1 mazmun maydonini ko'rmaydi", () => accessProblems({ ...ok(), fields: ["body", "time", "url"] }).join() === "ortiqcha:body,ortiqcha:url");
check("ir uzoq davr va mazmunni ochadi, lekin chiptasiz emas", () => accessProblems({ ...ok(), role: "ir", days: 90, fields: ["body"], ticket: undefined }).join() === "chipta");
check("notanish rol va uzoq davr", () => accessProblems({ ...ok(), role: "hr", days: 31 }).join() === "vakolat,muddat");
```

## Qachon qo'llamaslik kerak

**Huquqiy savolni kod bilan yopmang.** `duties` va `accessProblems` eslatma ro'yxati. Tashkilot MAI toifasidami, sizib chiqqan yozuv qaysi asosda uzatilgan, rozilik bormi - bularni mas'ul bo'linma va yurist aniqlaydi.

**Minimizatsiyani ko'r-ko'rona qilmang.** Maydonni umuman yig'masangiz, keyin uni tiklab bo'lmaydi. `src` yoki natija kodini maskalash hodisani tekshirishni buzadi. Qaysi maydon qaysi savolga javob berishini yozib, shunga qarab qaror qiling (21-dars).

**Maxfiylikni hodisani yashirish uchun bahona qilmang.** Ma'lumot himoyasi xabar berish majburiyatini bekor qilmaydi.

**Kuzatuvni intizom vositasiga aylantirmang.** Kim kechikib kelgani yoki qaysi saytni ko'p ochgani xavfsizlik maqsadiga kirmaydi; boshqa maqsad uchun alohida asos va xabardor qilish kerak.

**Sud amaliyoti bu kursda tekshirilmagan.** Chegara holatda (xodimning shaxsiy qurilmasi, shaxsiy pochta, umumiy kompyuter) yozma savol bering va javob kelguncha faqat zarur minimumni qiling.

## Amalda nima qilish kerak

- har log manbasi uchun bir qatorli pasport yozing: maqsad, egasi, maydonlar, toifa, joylashuv, saqlash muddati, kirish rollari;
- monitoring haqida xodimlarga yozma xabar bering va siyosat versiyasini saqlang;
- SIEM qidiruvlarining o'z audit logini yoqing va uni oyda bir marta ko'rib chiqing;
- so'rov tanasi, parol va token logga tushmasligini sinov bilan tekshiring (9 va 16-darslar);
- hodisa kartasiga "xabar berish kerakmi, kimga, kim qaror qildi, qachon" degan maydon qo'shing;
- vakolatli organ va mas'ul shaxs kontaktlarini hodisa rejasiga yozib, yiliga kamida bir marta tekshiring.

## Xulosa

- Log ko'pincha shaxsga doir ma'lumot: yig'ishdan oldin maqsad, hajm, kirish va muddat yoziladi (O'RQ-547 10, 12, 19).
- Ko'ra olish imkoniyati vakolat emas: kirish rol, chipta va maqsad bilan cheklanadi va o'zi audit qilinadi.
- Yagona log saqlash muddati o'qilgan matnlarda topilmadi; muddat maqsaddan chiqadi, hodisaga oid yozuv alohida saqlanadi.
- O'RQ-764 16-moddasi vakolatli organga xabar va raqamli izlarni saqlashni talab qiladi, muddatni yozmagan; 24 va 72 soat VMQ-415 dagi chet elga uzatilgan ma'lumot holati.
- Keyingi darslar 278-2, 278-4, 278-5, 278-6, 46-2 va 141-2 sarlavhalariga tayanadi. Keyingi dars himoyani CSF 2.0 bo'yicha qayerdan boshlashni ko'rsatadi.
