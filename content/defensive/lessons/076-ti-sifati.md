---
n: 76
slug: ti-sifati
title: "TI sifati: manba ishonchi, Admiralty Code va TLP 2.0"
summary: "Manba ishonchliligi va ma'lumot ishonarliligini alohida baholash, aylanma tasdiqdan saqlanish, STIX confidence bilan bog'lash va TLP 2.0 bo'yicha tarqatish chegaralari; laboratoriyada baholash va tarqatish filtri."
duration: 45
sources:
  - id: admiralty-code
    note: "MISP admiralty-scale taksonomiyasi: manba ishonchliligi A-G, ma'lumot ishonarliligi 1-6 nomlari va tavsifi; FM 2-22.3 va NATO hujjatlariga tayanadi"
  - id: tlp-2
    note: "TLP 2.0: RED, AMBER, AMBER+STRICT, GREEN, CLEAR ta'riflari, mijozlar va hamjamiyat tushunchasi, ruxsat so'rash, yozuv shakli"
  - id: nist-800-150
    note: "Hamjamiyatni baholash savollari (o'z vaqtida, ishonchli, sifati ma'lum), manba handling talablariga rioya, ulashishdan oldin ma'lumotni tozalash"
  - id: stix-21
    note: "confidence xususiyati va Appendix A: Admiralty Credibility qiymatlarini STIX confidence'ga moslash"
quiz:
  - q: "`B2` kodi nimani bildiradi?"
    options:
      - "Manba B darajada, xabar esa ikkinchi mustaqil manbada tasdiqlangan"
      - "Xabar taxminan 80 foiz ehtimol bilan to'g'ri, chunki B yuqori daraja"
      - "Manba odatda ishonchli, xabari esa tasdiqlanmagan, lekin ehtimol to'g'ri"
      - "Manba B toifali, xabarning xavf darajasi esa ikkinchi pog'onada turadi"
    answer: 2
    explain: "Harf manbaga, raqam shu xabarning o'ziga tegishli. 2 - probably true: tasdiqlanmagan, lekin mantiqiy va boshqa ma'lumotga mos. Foizga aylantirish standartning o'zida yo'q."
  - q: "Blog, forum va CERT bir xil IP haqida yozdi. Blog va forum CERT xabarini takrorlagan. Nechta mustaqil tasdiq bor?"
    options:
      - "Uchta: blog, forum va CERT alohida tashkilotlar, har biri o'z tahriri bilan chiqqan"
      - "Ikkita: CERT birinchi dalil, blog va forum birgalikda ikkinchi dalil bo'ladi"
      - "Hech qanday: takror paydo bo'lgach, CERT xabarini ham dalil deb sanab bo'lmaydi"
      - "Bitta: blog va forum CERT xabarini takrorlagan, shuning uchun uchalasining kelib chiqishi bir"
    answer: 3
    explain: "Bitta kelib chiqishli xabarlar bitta dalil. Takrorni tasdiq sanash ishonchni sun'iy oshiradi."
  - q: "TLP:AMBER yorliqli ma'lumotni SOC xizmat ko'rsatadigan mijozga berish mumkinmi?"
    options:
      - "Ha, need-to-know asosida: AMBER mijozlarni ham qamrab oladi"
      - "Yo'q: AMBER faqat tashkilot ichida qoladi, mijoz tashqi tomon hisoblanadi"
      - "Ha, lekin mijoz uni o'z hamjamiyatiga ham cheklovsiz uzatishi mumkin bo'ladi"
      - "Faqat manbadan har bir mijoz uchun alohida yozma ruxsat olingandan keyin"
    answer: 0
    explain: "TLP 2.0 da AMBER tashkilot va uning mijozlariga need-to-know asosida ruxsat beradi; manba faqat tashkilot bilan cheklamoqchi bo'lsa AMBER+STRICT yozadi."
  - q: "TLP:GREEN ma'lumotni ochiq ijtimoiy tarmoqda e'lon qilish mumkinmi?"
    options:
      - "Ha, GREEN hamjamiyatga ochiq, ijtimoiy tarmoq obunachilari ham hamjamiyat"
      - "Yo'q: hamjamiyat ichida tarqatiladi, lekin ommaviy kanalda e'lon qilinmaydi"
      - "Ha, agar manba nomi va ichki tafsilotlar olib tashlansa, yorliq cheklovi tugaydi"
      - "Faqat shaxsiy sahifada: u tashkilotning rasmiy ommaviy kanali hisoblanmaydi"
    answer: 1
    explain: "GREEN peers va hamkorlar uchun; ommaviy kanal taqiqlangan. Cheklovsiz tarqatish CLEAR'da."
  - q: "Ikki manbaning xabari bir-biriga zid: B2 'domen zararli', C3 'domen qonuniy xizmat'. Nima qilish kerak?"
    options:
      - "Ziddiyatni yozib qo'yib, o'z loglari va mustaqil manbada qo'shimcha tekshirish"
      - "Harfi yuqori bo'lgan B2 ni qabul qilib, C3 xabarni bazadan o'chirib tashlash"
      - "Ikkala bahoning o'rtacha ballini hisoblab, chegaradan oshsa domenni darhol bloklash"
      - "Ikkala xabarni ham rad etish, chunki ziddiyat ikkala manbani ham F darajaga tushiradi"
    answer: 0
    explain: "Ziddiyat yangi dalil talab qiladi. Ball formulasi ziddiyatni yashiradi; qaror sababi yozilishi kerak."
  - q: "Hisobot TLP:RED. Siz uni IR guruhi chatiga joylamoqchisiz (ular yig'ilishda bo'lmagan). To'g'ri yo'l?"
    options:
      - "Joylash mumkin: chat ichki va a'zolari bir tashkilot, bir jamoaning xodimlari"
      - "Yorliqni o'zingiz AMBER ga o'zgartirib joylash va buni xabarda ochiq yozib qo'yish"
      - "Manba nomi va IoC'larni olib tashlab, qisqacha mazmunini o'z so'zingiz bilan joylash"
      - "Joylashdan oldin manbadan aniq ruxsat so'rash, chunki RED faqat shaxsan oluvchilarga"
    answer: 3
    explain: "RED faqat shaxsan oluvchilar uchun. Kengroq tarqatish uchun manbadan aniq ruxsat kerak; yorliqni o'zingiz pasaytira olmaysiz."
task:
  title: "TLP bo'yicha tarqatish"
  lang: ts
  prompt: |
    `release(items, to)` funksiyasini yozing: auditoriyaga yuborish mumkin bo'lgan qiymatlar (kelgan tartibida) va shu to'plamning eng qattiq yorlig'ini qaytaring. `soc.intel.canShare` va `soc.intel.strictest` ishlatilishi mumkin. Testlar beshta auditoriyani tekshiradi.
  starter: |
    type Item = { value: string; label: string };
    type To = "recipient" | "organization" | "client" | "community" | "public";

    function release(items: Item[], to: To): { values: string[]; label: string } {
      // TODO: hozir hamma narsani TLP:CLEAR deb beradi
      return { values: items.map((i) => i.value), label: "TLP:CLEAR" };
    }

    console.log(release([
      { value: "203.0.113.45", label: "TLP:AMBER" },
      { value: "avtopark-hujjat.test", label: "TLP:GREEN" },
    ], "client"));
  solution: |
    type Item = { value: string; label: string };
    type To = "recipient" | "organization" | "client" | "community" | "public";

    function release(items: Item[], to: To): { values: string[]; label: string } {
      const ok = items.filter((i) => soc.intel.canShare(i.label, to));
      return { values: ok.map((i) => i.value), label: soc.intel.strictest(ok.map((i) => i.label)) };
    }

    console.log(release([
      { value: "203.0.113.45", label: "TLP:AMBER" },
      { value: "avtopark-hujjat.test", label: "TLP:GREEN" },
    ], "client"));
  solutionNotes: |
    - Avval har element yorlig'i auditoriyaga mos keladimi tekshiriladi, keyin yorliq faqat qolganlardan hisoblanadi.
    - Yorliqni barcha kirish elementlaridan hisoblash mijozga yuborilgan hujjatga keraksiz qattiq yorliq qo'yadi.
    - Funksiya avtomatik filtr xolos: AMBER'dagi need-to-know va manbaning qo'shimcha cheklovlarini odam tekshiradi.
  checklist:
    - "Har element alohida filtrlanadi"
    - "Yorliq yuboriladigan to'plamdan olinadi"
    - "RED faqat shaxsan oluvchida qoladi"
    - "Manbaning qo'shimcha cheklovlari alohida ko'riladi"
---

## Muammo

Bir kuni ertalab Avtopark MChJ SOC'ida uch xil manbadan bir IP haqida xabar keldi: hamkor CERT, xavfsizlik blogi va forum. `u.sobirov` "uch manba aytyapti, demak aniq" deb blok so'radi. Keyinroq ma'lum bo'ldiki, blog va forum CERT xabarini ko'chirgan. Ikkinchi muammo: hisobot `TLP:AMBER` belgisi bilan kelgan va xodim uni mijozlar uchun ochiq byulletenga kiritmoqchi edi. Birinchisida ishonch noto'g'ri hisoblandi, ikkinchisida chegara buzilishiga oz qoldi. TI sifati shu ikki savol: **qanchalik ishonish mumkin** va **kimga berish mumkin**.

## Asosiy g'oya

Ikki savolga ikki alohida vosita bor. Admiralty Code (NATO tizimi deb ham ataladi) ishonchni, **Traffic Light Protocol** (TLP) tarqatishni belgilaydi. Birini ikkinchisi bilan almashtirib bo'lmaydi: A1 ma'lumot TLP:RED bo'lishi mumkin, F6 ma'lumot esa TLP:CLEAR.

### Admiralty Code: manba va xabar alohida

**Admiralty Code** ikki baho qo'yadi. Harf manbaning ishonchliligi, raqam aynan shu ma'lumotning ishonarliligi. MISP taksonomiyasi (FM 2-22.3 va NATO hujjatlariga tayanadi) quyidagi nomlarni beradi:

| Harf | Manba ishonchliligi |
|---|---|
| A | Completely reliable |
| B | Usually reliable |
| C | Fairly reliable |
| D | Not usually reliable |
| E | Unreliable |
| F | Reliability cannot be judged |
| G | Deliberately deceptive (MISP'ning qo'shimcha qiymati) |

| Raqam | Ma'lumot ishonarliligi |
|---|---|
| 1 | Confirmed by other sources |
| 2 | Probably true |
| 3 | Possibly true |
| 4 | Doubtful |
| 5 | Improbable |
| 6 | Truth cannot be judged |

Eng ko'p xato: harf va raqamni aralashtirish. Ishonchli manba ham noto'g'ri xabar berishi mumkin (B5), notanish manba esa tasdiqlangan narsani aytishi mumkin (F1). F va 6 "yomon" degani emas, "baholab bo'lmaydi" degani. Laboratoriyadagi `soc.intel.admiralty` faqat A-F va 1-6 ni qabul qiladi.

### TLP 2.0

TLP 2.0 FIRST standarti, 2022-yil avgustdan amalda. To'rt yorliq: `TLP:RED`, `TLP:AMBER`, `TLP:GREEN`, `TLP:CLEAR`; `AMBER+STRICT` AMBER'ning cheklangan shakli. Yozuvda probel bo'lmaydi va katta harf ishlatiladi. Yorliq tarjima qilinmaydi.

| Yorliq | Kimga berish mumkin |
|---|---|
| `TLP:RED` | faqat shaxsan oluvchilar, keyingi oshkor qilish yo'q |
| `TLP:AMBER` | o'z tashkiloti va uning mijozlari, need-to-know asosida |
| `TLP:AMBER+STRICT` | faqat o'z tashkiloti, need-to-know asosida |
| `TLP:GREEN` | hamjamiyat ichida (peers va hamkorlar), ommaviy kanalsiz |
| `TLP:CLEAR` | cheklovsiz (mualliflik qoidalari saqlanadi) |

"Mijoz" TLP'da tashkilotdan kiberxavfsizlik xizmati oladigan odam yoki tashkilot. "Hamjamiyat" aniqlanmasa, standart uni kiberxavfsizlik va mudofaa hamjamiyati deb olishni aytadi. Kengroq tarqatish kerak bo'lsa, oluvchi manbadan **aniq ruxsat** oladi. Manba qo'shimcha cheklov qo'yishi ham mumkin. Yorliq xat mavzusida yoki matndan bevosita oldin yoziladi.

Muhim chegara: TLP litsenziya, shifrlash yoki qonuniy maxfiylik tasnifi emas. Shaxsga doir ma'lumot yoki davlat siri talablari yorliqdan mustaqil ishlaydi.

## Chuqurroq: aylanma tasdiq, confidence va hujjat

### Aylanma tasdiq

**Aylanma tasdiq** bitta xabar ko'p joyda takrorlanib mustaqil dalil bo'lib ko'rinishi. Har xabar uchun "buni qayerdan oldi" (origin) yozilsa, takrorlar bir dalilga birlashadi. Origin noma'lum bo'lsa, tasdiqni mustaqil deb sanamang. Mustaqillik ham nisbiy: ikki vendor bir sensor tarmog'idan yoki bir ommaviy ro'yxatdan olishi mumkin.

### Sondan ehtiyot bo'ling

Admiralty'da raqamli ehtimol yo'q. STIX 2.1 ning `confidence` xususiyati 0-100, va Appendix A Admiralty ishonarliligini unga moslash jadvalini beradi: 1 uchun 90, 2 uchun 70, 3 uchun 50, 4 uchun 30, 5 uchun 10, 6 uchun "Not Specified". Bu almashish uchun konvensiya, o'lchangan ehtimol emas. MISP taksonomiyasi ham o'z raqamli qiymatlarini qo'yadi (masalan B uchun 75), ular STIX jadvali bilan bir xil emas. Qaysi jadvalni ishlatganingizni yozib qo'ying.

Laboratoriyadagi `weight` va `fuse` ham o'quv modeli: bir origin ichidagi eng katta og'irlik olinadi, mustaqil originlar `1 - (1 - w1)(1 - w2)...` bilan qo'shiladi. Formula faqat "mustaqil tasdiq ishonchni oshiradi" g'oyasini ko'rsatadi; qarorni unga topshirmang.

### NIST savollari

NIST SP 800-150 sharing hamjamiyatini baholashda ma'lumot o'z vaqtida, ishonchli va sifati ma'lummi, tegishlimi va amalda qo'llab bo'ladimi, deb so'rashni taklif qiladi. Shu savollarni har manba uchun yozib borish mumkin: qachon keldi (hodisadan qancha keyin), nechtasi FP bo'ldi, nechtasi amalda ishlatildi.

### Baholash yozuvi

Har ma'lumot bilan quyidagilar saqlanadi: manba va kelib chiqish, Admiralty kodi, kim baholadi va qachon, TLP yorlig'i va manbaning qo'shimcha sharti, qayta ko'rish sanasi. Bahosiz ma'lumot bir necha kundan keyin "hamma biladigan fakt"ga aylanadi.

```mermaid
flowchart TB
  A["Xabar keldi"] --> B["Manba va origin aniqlandi"]
  B --> C["Harf va raqam alohida qo'yildi"]
  C --> D["Mustaqil tasdiq sanaldi"]
  D --> E["TLP va manba sharti yozildi"]
  E --> F{"Kimga yuborish kerak?"}
  F -- "doirada" --> G["Yuborish va qayd"]
  F -- "doiradan tashqari" --> H["Manbadan aniq ruxsat so'rash"]
```

### Amaliy baholash tartibi

Kod qo'yish uchun tahlilchi ketma-ket uch savolni beradi. Birinchi savol manbaga: bu manba o'tmishda to'g'ri ma'lumot berganmi, va biz buni tekshirganmizmi. Tekshirmagan bo'lsak, F yozish halolroq. Ikkinchi savol xabarga: uni boshqa mustaqil manba yoki o'z loglarimiz qo'llaydimi, ichki mantiqqa zid emasmi. Uchinchi savol vaqtga: ma'lumot qachon kuzatilgan va hali yaroqlimi (74-dars).

| Holat | Kod | Qaror |
|---|---|---|
| Ichki EDR ogohlantirishi va proxy logi bir xil manzilni ko'rsatdi | ichki sensor va ikkinchi tasdiq | darhol tekshiruv |
| Tajribali hamkor CERT, tasdiqsiz, mantiqiy | B2 | kuzatuv va alert |
| Noma'lum forum, hech kim tasdiqlamagan | F6 | tarixiy qidiruv, blok yo'q |
| Ishonchli manba, lekin o'z loglarimiz zid | B4 yoki B5 | manbadan tafsilot so'rash |

Jadvaldagi harf va raqamlar misol, standartning o'zi ularni qarorga bog'lamaydi. Har tashkilot o'z "kod bo'yicha harakat" jadvalini yozadi va uni yiliga bir marta FP tajribasi bo'yicha tekshiradi.

Baho o'zgaradi. Bugun F6 bo'lgan xabar ertaga hamkorning mustaqil tasdig'i bilan F1 bo'lishi mumkin (raqam o'zgaradi, harf esa manbaning bahosi, bitta tasdiqdan ko'tarilmaydi), B2 xabar esa manba o'zi tuzatgach B5 ga tushishi mumkin. Shuning uchun baho yozuvida tarix saqlanadi: kim, qachon, nega o'zgartirdi. Eski bahoni o'chirib yangisini yozsangiz, qaror nega qabul qilinganini keyin tiklab bo'lmaydi.

### TLP amalda uchraydigan savollar

Hisobot bir necha manbadan yig'ilsa, har qism yorlig'i saqlanadi. Chat kanalida yorliq birinchi xabarda va fayl nomida bo'lsin, chunki xabarlar ko'chirib yuborilganda sarlavha qoladi. Pudratchi yoki tashqi SOC xizmati bilan ishlasangiz, ular sizning "tashkilotingiz" ichidami yoki alohida tomonmi, shartnomada yozing: AMBER+STRICT uchun bu farq hal qiladi. Ovozli brifingda yorliqni boshida aytish odat bo'lsin, va uchrashuvda faqat bo'lganlar ko'rishi mumkin bo'lgan RED ma'lumotni yozib olmang.

NIST SP 800-150 oluvchilar manba ko'rsatgan handling, attribution, tarqatish va saqlash talablariga rioya qilishi kerakligini ta'kidlaydi. Diqqat: SP 800-150 (2016) TLP 1.0 jadvalini keltiradi; yangi almashinuvda FIRST'ning 2.0 ta'riflaridan foydalaning. RFC 9424 ning 3.2.3 bandidagi qisqa TLP izohida ham AMBER va AMBER+STRICT o'rni FIRST ta'rifiga teskari berilgan, shuning uchun yorliq ma'nosi uchun birlamchi manba FIRST.

## Misol: baho va tarqatish

Admiralty kodlarining modeldagi og'irligi va bir xil kelib chiqishli xabarlarning birlashishi.

```soc run
const I = soc.intel;
for (const c of ["A1", "B2", "C3", "F6"]) {
  const a = I.admiralty(c);
  console.log(c, "|", a.reliability, "|", a.credibility, "| og'irlik", a.weight);
}
const reports = [
  { value: "203.0.113.45", source: "hamkor-CERT", code: "B2" },
  { value: "203.0.113.45", source: "blog", code: "C3", origin: "hamkor-CERT" },
  { value: "203.0.113.45", source: "forum", code: "D4", origin: "hamkor-CERT" },
  { value: "198.51.100.200", source: "ichki EDR", code: "B2" },
  { value: "198.51.100.200", source: "hamkor kompaniya", code: "C3" },
];
for (const f of I.fuse(reports)) console.log(f.value, "xabar:", f.reports, "mustaqil:", f.independent, "ishonch:", f.confidence);
```

```text
A1 | to'liq ishonchli | boshqa manbalar tasdiqlagan | og'irlik 0.903
B2 | odatda ishonchli | ehtimol to'g'ri | og'irlik 0.6
C3 | ancha ishonchli | bo'lishi mumkin | og'irlik 0.3
F6 | ishonchliligini baholab bo'lmaydi | rostligini baholab bo'lmaydi | og'irlik 0.25
198.51.100.200 xabar: 2 mustaqil: 2 ishonch: 72
203.0.113.45 xabar: 3 mustaqil: 1 ishonch: 60
```

`203.0.113.45` haqida uch xabar, lekin mustaqil manba bitta: blog va forum `origin` orqali CERT'ga bog'langan, ishonch faqat eng kuchli xabarnikidek 60. `198.51.100.200` haqida ikki mustaqil xabar, ular bir-birini qo'llab ishonchni 72 ga chiqardi. Xabarlar soni bo'yicha saralasangiz tartib teskari bo'lardi.

Endi tarqatish. `canShare` yorliq va auditoriya bo'yicha javob beradi, `strictest` birlashtirilgan hujjatga eng qattiq yorliqni qo'yadi.

```soc run
const I = soc.intel;
const who = ["recipient", "organization", "client", "community", "public"];
for (const l of ["TLP:RED", "TLP:AMBER+STRICT", "TLP:AMBER", "TLP:GREEN", "TLP:CLEAR"])
  console.log(l.padEnd(17), who.filter((w) => I.canShare(l, w)).join(", "));
console.log("birlashtirilgan:", I.strictest(["TLP:CLEAR", "TLP:AMBER", "TLP:GREEN"]));
```

```text
TLP:RED           recipient
TLP:AMBER+STRICT  recipient, organization
TLP:AMBER         recipient, organization, client
TLP:GREEN         recipient, organization, client, community
TLP:CLEAR         recipient, organization, client, community, public
birlashtirilgan: TLP:AMBER
```

Birlashtirilgan hujjat qoidasi amaliy odat: CLEAR, AMBER va GREEN qismlar bir faylda bo'lsa, fayl AMBER yuradi yoki CLEAR qismi alohida ajratib yuboriladi. Ikkinchisi ko'pincha yaxshiroq, chunki ommaga tegishli qism ortiqcha qisilmaydi.

### Mashq: TLP bo'yicha tarqatish

```soc run
type Item = { value: string; label: string };
type To = "recipient" | "organization" | "client" | "community" | "public";

function release(items: Item[], to: To): { values: string[]; label: string } {
  // TODO: hozir hamma narsani TLP:CLEAR deb beradi
  return { values: items.map((i) => i.value), label: "TLP:CLEAR" };
}

console.log(release([
  { value: "203.0.113.45", label: "TLP:AMBER" },
  { value: "avtopark-hujjat.test", label: "TLP:GREEN" },
], "client"));
```

```soc test
const L: any = [
  { value: "a", label: "TLP:RED" },
  { value: "b", label: "TLP:AMBER+STRICT" },
  { value: "c", label: "TLP:AMBER" },
  { value: "d", label: "TLP:GREEN" },
  { value: "e", label: "TLP:CLEAR" },
];
const is = (to: any, values: string, label: string) => { const r = release(L, to); return r.values.join("") === values && r.label === label; };
check("mijozga AMBER+STRICT va RED bormaydi", () => is("client", "cde", "TLP:AMBER"));
check("tashkilot ichida AMBER+STRICT mumkin", () => is("organization", "bcde", "TLP:AMBER+STRICT"));
check("hamjamiyatga faqat GREEN va CLEAR", () => is("community", "de", "TLP:GREEN"));
check("ommaga faqat CLEAR", () => is("public", "e", "TLP:CLEAR"));
check("RED faqat shaxsan oluvchida qoladi", () => is("recipient", "abcde", "TLP:RED"));
```

Starter hamma narsani `TLP:CLEAR` deb yuboradi. Real tizimda bu AMBER ma'lumotni ommaga chiqarish degani.

### Qarorga bog'lash

Baho o'zicha hech narsa qilmaydi. Har kombinatsiyaga bitta harakat va bitta egani oldindan yozing: blok, alert, faqat log, tarixiy qidiruv yoki manbadan so'rash. Harakat qaytariladigan bo'lsa chegara past bo'lishi mumkin (alert), qaytarish qiyin bo'lsa (domen bloki, hisobni o'chirish) mustaqil tasdiq va inson ruxsati talab qilinadi. Laboratoriyadagi ikki manzil shu farqni ko'rsatadi: `198.51.100.200` ikki mustaqil xabar bilan yuqoriroq ballga ega, `203.0.113.45` esa uch xabarli bo'lsa ham bitta origin'ga tayanadi. Ammo oldingi darslardagi loglarda aynan ikkinchisi haqiqatan C2 sifatida kuzatilgan. O'z telemetriyangizdagi dalil tashqi bahodan kuchli, va ball uni almashtirmaydi.

Xulosa matnida bahoni yashirmang. "Manba B, ma'lumot 2, bitta origin, 3-mart kuni kuzatilgan, o'z loglarimizda ikki hostda moslik" jumlasi o'quvchiga qarorni qayta tekshirish imkonini beradi.

## Qachon qo'llamaslik kerak

**Admiralty kodini har yozuvga mexanik qo'ymang.** Ichki sensor yozuvi uchun sensor turi va uning FP darajasi foydaliroq. Kod tashqi, odam yoki hisobotdan kelgan ma'lumotda o'rinli.

**Kodni ball deb o'qimang.** B2 va C1 dan qaysi biri kuchli ekani vazifaga bog'liq. Raqamli formula qarorni tushuntirmaydi.

**TLP'ni himoya deb o'ylamang.** Yorliq kelishuv belgisi, texnik to'siq emas. Kirish huquqlari, shifrlash va saqlash muddati alohida sozlanadi.

**Haddan tashqari yuqori yorliq qo'ymang.** Hamma narsani RED qilsangiz, ma'lumot hech kimga yetmaydi va sharing ma'nosini yo'qotadi.

**Manbani oshkor qilmang.** Sharing'da manba nomi ko'pincha cheklangan; anonimlik shartini saqlang.

**Baholashni tezlik o'rniga qo'ymang.** Faol hodisa paytida kodni bir daqiqada qo'ying, "F6, tekshirilmoqda" deb yozing va keyin qayta baholang. Bahosi yo'qligi ma'lumotni kechiktirishga sabab bo'lmasin, lekin baholanmagan qiymat avtomatik blokka ham tushmasin.

## Amalda nima qilish kerak

- har kiruvchi ma'lumotda manba, origin, Admiralty kodi, sana va TLP maydonlari majburiy bo'lsin;
- TLP'ni xat mavzusi, hujjat sarlavhasi va platforma maydonida saqlang;
- eksport va byulleten skriptida auditoriya bo'yicha filtr va test qo'ying;
- ruxsat so'rash yo'lini (kimga, qaysi kanal) oldindan yozing;
- chorakda bir marta manbalar bo'yicha FP va foydalanilgan yozuvlar ulushini ko'rib, harfni yangilang;
- tahliliy xulosada ishonch darajasini so'z bilan ham yozing: asos, faraz va nima o'zgartiradi (8-dars).

## Xulosa

- Manba ishonchliligi va ma'lumot ishonarliligi ikki alohida baho.
- Bitta originning takrorlari bitta dalil; mustaqillikni isbotlamasdan sanamang.
- Confidence sonlari konvensiya, qaysi jadval ishlatilganini yozing.
- TLP tarqatish chegarasini belgilaydi: RED shaxsan, AMBER tashkilot va mijozlar, AMBER+STRICT tashkilot, GREEN hamjamiyat, CLEAR hamma.
- Kengroq ulashish uchun manbadan aniq ruxsat kerak.
- Keyingi dars bir nechta hodisani qanday qilib bitta klasterga yig'ish va "kim qilgan" savolida qayerda to'xtashni ko'rsatadi.
