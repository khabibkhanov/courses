---
n: 114
slug: capstone-javob
title: "Capstone: containment, eradication va tiklash qarorlari"
summary: "Tasdiqlangan zanjir bo'yicha qarorlar: app01 va cloud kalitini qanday to'xtatish, qonuniy CI ishi bilan umumiy kalitning narxi, dalilni saqlab eradication tartibi, tiklash jadvali va toza zaxira nusxani tanlash. Har qaror tekshiruv mezoni bilan yoziladi."
duration: 55
sources:
  - id: cisa-playbooks
    note: "Containment choralari va ta'sirni hisobga olish; eradication'ga o'tishdan oldin barcha kirish yo'llari, containment va dalil to'planganiga ishonch"
  - id: nist-800-184
    note: "Tiklash rejasi, ustuvorlik va ildiz sababni hisobga olgan tiklash"
  - id: nist-61r3
    note: "RS.MI-01 (containment), RS.MI-02 (eradication), RC.RP-02, RC.RP-03 (zaxira butunligi), RC.RP-05 (tiklangan aktivni tekshirish), RC.RP-06 (tiklash yakuni)"
  - id: aws-compromised-key
    note: "Oshkor bo'lgan kalitni yangilash, eskisini deaktivatsiya qilish va darhol o'chirmaslik tavsiyasi"
quiz:
  - q: "`ci-deployer` kaliti hujumchida ham, qonuniy CI runner'da ham ishlayapti. To'g'ri yondashuv qaysi?"
    options:
      - "Deploy to'xtamasligi uchun kalitni faol qoldirib, har bir chaqiruvni CloudTrail'da hodisa yopilguncha kuzatish"
      - "Kalitni darhol butunlay o'chirib, CI egasiga keyin, tiklash paytida xabar berish"
      - "Faqat `203.0.113.50` ni bloklash: begona chaqiruvlar shundan kelgan, CI to'xtamaydi"
      - "Yangi kalitni CI uchun tayyorlab, eskisini Inactive qilish va qisqa uzilishni egasi bilan kelishish"
    answer: 3
    explain: "Manzil oson almashadi, o'chirish esa qaytmas. Yangi kalit tayyor bo'lsa uzilish qisqa, eski kalit Inactive holatida kerak bo'lsa tekshirishga qoladi. Hujum faol bo'lsa, CI uzilishi kutib turmaydi."
  - q: "Nega `app01` ni o'chirib qo'yish (`power-off`) odatda birinchi tanlov emas?"
    options:
      - "Xotira, tarmoq ulanishlari va ishlab turgan processlar haqidagi dalil o'chirish bilan yo'qoladi"
      - "O'chirish persistence'ni mustahkamlaydi: keyingi yoqilishda u ko'proq huquq oladi"
      - "O'chirish tarmoqdan ajratishga qaraganda arzon va tez, shuning uchun u faqat past muhimlikdagi hostlarda qo'llanadi"
      - "Hostni o'chirish undagi cloud kalitini ham bekor qiladi, natijada CloudTrail'da hujum izi davom etmay qoladi"
    answer: 0
    explain: "Volatile dalil o'chirishda yo'qoladi. Tarmoqdan ajratish aloqani kesadi va xotirani saqlaydi. Muammo boshqa: ajratilgan hostda persistence va process qoladi."
  - q: "`app01` dagi `authorized_keys` hodisa paytida yozilgan. Eng to'g'ri eradication qaysi?"
    options:
      - "Faylni butunlay o'chirib tashlash va deploy kalitini keyin qo'lda qayta qo'shish"
      - "Begona yozuvni baseline bilan solishtirib olib tashlash, keyin hostni toza image'dan qayta qurish"
      - "Faylni dalil sifatida o'zgarishsiz qoldirish: ajratilgan hostda u xavf tug'dirmaydi"
      - "Faqat `deploy` parolini almashtirish: shunda begona SSH kaliti ham kuchini yo'qotadi"
    answer: 1
    explain: "Qonuniy deploy shu akkauntga `publickey` bilan kiradi, o'chirish uni ham sindiradi. Root huquqi bo'lgan sessiyadan keyin ayrim fayllarni tozalash yetarli emas, qayta qurish kerak. Parol SSH kalitiga ta'sir qilmaydi."
  - q: "Zaxira nusxalar: 03-02 (tekshirilgan), 03-03 (tekshirilmagan), 03-04 (tekshirilgan). Birinchi kirish 03-03 22:06. Qaysi birini tanlaysiz?"
    options:
      - "03-04: eng yangi, yo'qotish eng kam"
      - "03-03: kirishdan oldin olingan, tekshirmasdan ham ishonchli"
      - "03-02: birinchi kirishdan oldingi, tekshirilgan nusxa"
      - "Hech birini: barcha zaxiralar shubhali, noldan qurish kerak"
    answer: 2
    explain: "03-04 buzilishdan keyin olingan. 03-03 nusxa tekshirilmagan, `RC.RP-03` ishlatishdan oldin tekshirishni talab qiladi. 03-02 dan hozirgacha bo'lgan ma'lumot boshqa yo'l bilan tiklanadi yoki yo'qotish sifatida qabul qilinadi."
  - q: "Eradication'ga o'tishdan oldin nima tekshiriladi?"
    options:
      - "Barcha parollar almashtirilgani: qolgan yo'llar shunda o'zi yopiladi"
      - "Kirish yo'llari hisobga olingani, faoliyat chegaralangani va dalil to'plangani"
      - "Rahbariyat yakuniy hisobotni o'qib tasdiqlagani, chunki tozalash qaytarib bo'lmaydigan amal"
      - "Qoidalar qamrovi 100 foizga yetgani: har bir bo'shliq ochiq yo'ldir"
    answer: 1
    explain: "CISA playbook shu uch shartni ta'kidlaydi. Bitta yo'l qolib ketsa, tozalash hujumchiga qaytish va sizga ogohlantirish beradi xolos."
task:
  title: "Eng yengil containment to'plami"
  prompt: |
    `cheapest(needs)` funksiyasini yozing. `soc.ir.actions` ichidan 1-3 amalli to'plam tanlang: hamma ehtiyoj yopilsin, amallar dalil yo'qotmasin (`lost` bo'sh) va qaytarsa bo'ladigan bo'lsin (`reversible`). Eng kichik `disruption` yig'indisi, teng bo'lsa amali kami tanlansin. Id'lar alifbo tartibida qaytsin, topilmasa bo'sh massiv.

    Starter bo'sh massiv qaytaradi. Testlar qamrov, cheklovlar va yopib bo'lmaydigan holatni tekshiradi.
  lang: ts
  starter: |
    type Need = "c2" | "lateral" | "login" | "session" | "key" | "persistence" | "exfil";

    function cheapest(needs: Need[]): string[] {
      // TODO: soc.ir.actions ichidan hamma ehtiyojni yopadigan, dalil yo'qotmaydigan (lost bo'sh)
      // va qaytarsa bo'ladigan (reversible) 1-3 amalli to'plamni toping. Eng kichik disruption
      // yig'indisi, teng bo'lsa amallari kami. Topilmasa bo'sh massiv. Id'lar alifbo tartibida.
      return [];
    }

    console.log(cheapest(["c2", "lateral", "persistence", "login", "key"]));
  solution: |
    type Need = "c2" | "lateral" | "login" | "session" | "key" | "persistence" | "exfil";

    function cheapest(needs: Need[]): string[] {
      const pool = soc.ir.actions.filter((a) => a.lost.length === 0 && a.reversible);
      let sets = pool.map((a) => [a]);
      for (let size = 2, last = sets; size <= 3; size++) {
        last = last.flatMap((set) => pool.filter((a) => pool.indexOf(a) > pool.indexOf(set[set.length - 1])).map((a) => [...set, a]));
        sets = sets.concat(last);
      }
      const sum = (set: typeof pool) => set.reduce((n, a) => n + a.disruption, 0);
      const best = sets
        .filter((set) => needs.every((n) => set.some((a) => a.stops.includes(n))))
        .sort((a, b) => sum(a) - sum(b) || a.length - b.length)[0];
      return best ? best.map((a) => a.id).sort() : [];
    }

    console.log(cheapest(["c2", "lateral", "persistence", "login", "key"]));
  solutionNotes: |
    - Avval cheklovga mos bo'lmagan amallar (`power-off`, `reimage`, `delete-key`) chiqarib tashlanadi.
    - Amallar oz, shuning uchun 1-3 elementli barcha to'plamlarni sanash yetarli.
    - Natija taklif: u qonuniy CI ishi, telemetriya qabuli yoki SLA narxini bilmaydi. Qaror odamniki.
  checklist:
    - "Hamma ehtiyoj yopilgan"
    - "Dalil yo'qotadigan va qaytmas amal yo'q"
    - "Disruption yig'indisi minimal"
    - "Imkonsiz holatda bo'sh massiv"
    - "Biznes ta'sirini alohida tekshirdim"
---

## Muammo

Timeline tayyor. Muhokamada kimdir aytadi: "`app01` ni o'chiring, kalitni o'chiring, parollarni almashtiring, tamom". Har uchalasi mantiqli eshitiladi. Lekin `app01` avtopark mashinalaridan telemetriya qabul qiladi, `ci-deployer` kaliti bilan hozir ham qonuniy CI ishlayapti, o'chirilgan hostning xotirasi esa qaytmaydi. Shoshilinch va noto'g'ri tartibdagi javob hodisadan qimmatga tushishi yoki hujumchiga boshqa yo'ldan qaytish imkonini qoldirishi mumkin.

Bu darsda to'rt savol hal qilinadi: nimani darhol to'xtatamiz, qanday narxda, qaysi tartibda tozalaymiz va qachon "tiklandi" deymiz.

## Asosiy g'oya

### Uch bosqich, uch xil maqsad

800-61r3 `RS.MI-01` hodisani chegaralashni, `RS.MI-02` yo'q qilishni (eradication) alohida natija qiladi, tiklash esa `RC.RP` natijalariga kiradi.

| Bosqich | Maqsad | Capstone misoli |
|---|---|---|
| Containment | zarar kengaymasin | `app01` ni ajratish, kalitni Inactive qilish |
| Eradication | kirish yo'llari va persistence yo'qolsin | fayllar, service, begona IAM kalit |
| Recovery | xizmat ishonchli holatga qaytsin | toza image, tekshirilgan nusxa, kuzatuv |

CISA playbook containment paytida hujumchining javobini va ogohlanib qolish xavfini hisobga olishni, faoliyatni to'liq aniqlash bilan uning davom etish xavfi orasida muvozanat izlashni tavsiya qiladi. Eradication'ga o'tishdan oldin esa barcha kirish yo'llari hisobga olingani, faoliyat yetarlicha chegaralangani va dalil to'plangani tekshiriladi.

### Qaysi ehtiyoj yopiladi

Containment amalini "kuchli" yoki "kuchsiz" deb emas, qaysi xavfni to'xtatishiga qarab tanlang (86-dars). Bu hodisada beshta ehtiyoj bor: tashqi aloqa, ichkariga o'tish, persistence, yangi kirish va cloud kaliti. Bitta amal hammasini yopmaydi.

## Chuqurroq: narx, dalil, tartib

### Umumiy kalit

`ci-deployer` uchun bir kalit ikki tomonda ishlayapti. Deaktivatsiya hujumni ham, deploy'ni ham to'xtatadi. AWS oshkor bo'lgan kalitni yangilash, eskisini deaktivatsiya qilish va darhol o'chirmaslikni tavsiya qiladi. IAM foydalanuvchisida ko'pi bilan ikkita access key bo'ladi, shuning uchun ikkinchisini yaratib, CI'ga o'rnatib, eskisini Inactive qilish mumkin. Faol suiiste'mol davom etayotgan bo'lsa, tartibni teskari qiling: avval Inactive, keyin CI'ni tiklash. Uzoq muddatli kalitni deaktivatsiya qilish undan oldin berilgan vaqtinchalik sessiyalarni alohida ko'rib chiqishni almashtirmaydi (92-dars). `zaxira-admin` uchun yaratilgan yangi kalit ham alohida yopiladi, aks holda eshik ochiq qoladi.

Yangi kalit yana `app01` dagi faylga yozilmasin. Sir qayerda turishini shu bosqichda o'zgartiring: AWS hujjati uzoq muddatli kalit o'rniga imkon bo'lsa IAM rol kabi vaqtinchalik ma'lumotlarni tavsiya qiladi.

### Persistence va host

Uchta fayl, bitta yoqilgan service va root huquqiga ega bo'lgan sessiya. Ajratish yangi ulanishni kesadi, lekin service ishlab turaveradi. Root bo'lgan sessiyadan keyin "topilgan uchta faylni o'chirdik" degan tozalash ishonch bermaydi: ko'rmagan narsangizni o'chira olmaysiz. Shuning uchun tartib: dalil (xotira, disk, loglar), keyin toza image'dan qayta qurish. `authorized_keys` faylida qonuniy deploy kaliti ham bo'lishi kerak, chunki `mon01` dan `publickey` kirishlar ishlaydi; uni ko'r-ko'rona o'chirmang.

### Bir vaqtda yoki ketma-ket

Containment amallarini birin-ketin, orasida soatlab tanaffus bilan bajarish hujumchiga qolgan yo'llarni ishlatish imkonini beradi. Shuning uchun bog'langan amallar bitta containment to'plami sifatida, bitta oynada, oldindan kelishilgan ro'yxat bo'yicha qilinadi: `app01` ajratiladi, `deploy` ning parol bilan kirishi yopiladi, `www` dan `app01:22` yo'li to'siladi, `ci-deployer` ning sizgan kaliti va `zaxira-admin` uchun yaratilgan kalit Inactive qilinadi. Ro'yxatda har qatorning bajaruvchisi, tasdiqlovchisi va tekshiruvi bo'ladi. Muhokama buzilgan bo'lishi mumkin bo'lgan serverlar va akkauntlardan tashqaridagi kanalda olib boriladi (83-dars).

`deploy` akkauntini butunlay o'chirish ham variant, lekin u rejali deploy'ni to'xtatadi: hodisa paytida ham 4-mart kuni `mon01` dan deploy va xizmat restarti bo'lgan. Bu restart qonuniy ko'rinsa ham, hisobotda qayd etiladi: persistence yozilgan hostda xizmat qayta ishga tushgan. Qarorni platforma jamoasi bilan qabul qiling: deploy'ni vaqtincha muzlatish ko'pincha akkauntni o'chirishdan arzon.

## Misol: qarorni tekshirish

> **Ta'lim maqsadida.** Buzilgan server, persistence yozuvlari va sizgan cloud kaliti bu yerda sintetik ma'lumot sifatida berilgan. Bunday amalni ruxsatsiz bajarish Jinoyat kodeksining 278-2 (Kompyuter axborotidan ruxsatsiz foydalanish) yoki 278-4 (Kompyuter axborotini modifikatsiyalashtirish) moddasi doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Containment tanlashdan oldin kim ta'sirlanishini so'raymiz va uch variantni solishtiramiz:

```soc run
const d = soc.capstone().dataset;
const br = soc.ir.blastRadius(d.events, "app01");
console.log("app01:", br.criticality, "| ulanadigan hostlar:", br.hosts.join(","));

const calls = d.of("cloudtrail").filter((e) => e.user === "ci-deployer");
const by = soc.groupBy(calls, (e) => `${e.src} ${e.data.userAgent}`);
for (const [k, es] of by) console.log(k.padEnd(32), es.length, "chaqiruv, oxirgisi", es[es.length - 1].time.slice(5, 16));

const needs = ["c2", "lateral", "persistence", "login", "key"] as const;
const plans: [string, string[]][] = [
  ["A: faqat bloklash", ["block-ip"]],
  ["B: o'chirib qo'yish", ["power-off", "disable-account", "deactivate-key"]],
  ["C: ajratish", ["isolate-host", "disable-account", "deactivate-key"]],
];
for (const [name, ids] of plans) {
  const r = soc.ir.contain(ids, [...needs], { criticality: "high", hours: 4 });
  console.log(`${name}: qolgan [${r.missing}] | uzilish ${r.disruption} | yo'qoladi [${r.lost}]`);
}
```

```text
app01: high | ulanadigan hostlar: www
198.51.100.2 ci-runner/3         60 chaqiruv, oxirgisi 03-05T12:50
203.0.113.50 aws-cli/2.27        69 chaqiruv, oxirgisi 03-04T16:05
A: faqat bloklash: qolgan [lateral,persistence,key] | uzilish 1 | yo'qoladi []
B: o'chirib qo'yish: qolgan [persistence] | uzilish 3 | yo'qoladi [xotira,tarmoq ulanishlari,ishlab turgan processlar]
C: ajratish: qolgan [persistence] | uzilish 2 | yo'qoladi []
```

`ci-deployer` bo'yicha ikki satr bir narsani ko'rsatadi: ofis NAT'dan `ci-runner` qonuniy chaqiruvlari hodisadan keyin ham davom etgan. Kalit umumiy. (O'quv to'plami oldindan yozilgan: containment qaroringiz undagi 5-mart satrlarini o'zgartirmaydi.) `blastRadius` esa faqat `www` ni ko'rsatdi, chunki funksiya `dst` maydoni bor yozuvlarga qaraydi: `mon01` dan SSH kirishlari `sshd` satrida va ro'yxatga kirmagan. Ko'ringan yagona `www` ulanishi esa hujum izining o'zi, qonuniy bog'liqlik emas. Avtopark mashinalaridan keladigan telemetriya ham bu ro'yxatda yo'q. Bo'sh yoki qisqa ro'yxat "hech kim ta'sirlanmaydi" degani emas. Vosita javobini aktiv egasi bilan tekshiring.

Variantlar: bloklash uchta ehtiyojni ochiq qoldiradi. O'chirish ko'p narsani yopadi, lekin volatile dalilni yo'qotadi. Ajratish dalilni saqlaydi, persistence esa keyingi bosqichga qoladi. Modeldagi `uzilish` bali o'quv bahosi; real qarorda telemetriya qancha vaqt to'xtashini `app01` egasi aytadi.

Cloud kaliti uchun playbook (92-dars) va tiklash jadvali:

```soc run
const pb = soc.ir.playbooks.cloudKey;
const hasty = ["deactivate", "cleanup", "scope"];
console.log("shoshilinch tartib:", soc.ir.checkOrder(pb, hasty).map((x) => `${x.step} oldidan ${x.needs}`).join("; "));
const r1 = soc.ir.run(pb, { incident: "CAP-1", targets: ["ci-deployer"] });
for (const l of r1.log) console.log(l.step.padEnd(10), l.status);
const r2 = soc.ir.run(pb, { incident: "CAP-1", targets: ["ci-deployer"], approvals: ["deactivate", "cleanup"], done: r1.done });
console.log("tasdiqdan keyin tugadi:", r2.complete);

const plan = soc.ir.recovery([
  { id: "cloud-kalitlar", priority: 1, hours: 2, rto: 4 },
  { id: "ci", after: ["cloud-kalitlar"], priority: 2, hours: 2, rto: 8 },
  { id: "app01", after: ["ci"], priority: 1, hours: 6, rto: 8 },
  { id: "www", after: ["ci"], priority: 3, hours: 3, rto: 24 },
]);
for (const s of plan) console.log(`${s.id.padEnd(15)} ${s.start}-${s.end} soat, RTO ${s.rto}: ${s.met ? "yetadi" : "YETMAYDI"}`);

const b = soc.ir.cleanBackup([{ at: "2026-03-02T01:00:00Z", verified: true }, { at: "2026-03-03T01:00:00Z", verified: false }, { at: "2026-03-04T01:00:00Z", verified: true }], "2026-03-03T22:06:32Z", "2026-03-05T10:00:00Z");
console.log("toza nusxa:", b?.at, "| yo'qotiladigan oraliq (soat):", b?.lossHours);
```

```text
shoshilinch tartib: deactivate oldidan scope; cleanup oldidan newkeys; cleanup oldidan sessions
scope      done
deactivate waiting
newkeys    done
sessions   blocked
cleanup    blocked
rotate     blocked
source     done
tasdiqdan keyin tugadi: true
cloud-kalitlar  0-2 soat, RTO 4: yetadi
ci              2-4 soat, RTO 8: yetadi
app01           4-10 soat, RTO 8: YETMAYDI
www             10-13 soat, RTO 24: yetadi
toza nusxa: 2026-03-02T01:00:00Z | yo'qotiladigan oraliq (soat): 81
```

Birinchi satr shoshilinch tartibning xatosini ko'rsatadi: deaktivatsiyadan oldin CloudTrail yozuvlarini saqlamaslik va yaratilgan narsalarni aniqlamasdan tozalash. Playbook tasdiq talab qiladigan qadamda kutadi: `deactivate` va `cleanup` avtomatik bajarilmaydi (93-dars).

Jadval esa noqulay haqiqatni aytadi: ketma-ket bog'liqlik bilan `app01` 10-soatda tayyor bo'ladi, RTO 8 soat. Sonlar o'quv uchun berilgan, lekin savol real: tayyor toza image bilan qurish vaqtini qisqartirish, bog'liqlikni o'zgartirish yoki rahbariyatdan kechikishni ochiq qabul qildirish kerak. Zaxirada 3-martdagi nusxa tekshirilmagan, 4-martdagisi buzilishdan keyin olingan. Qolgani 2-mart nusxasi va 81 soatlik oraliq (tiklash vaqti 5-mart 10:00 UTC deb olingan). Amalda avval 3-mart nusxasini tekshirib ko'ring: u tekshiruvdan o'tsa, oraliq 57 soatga qisqaradi (105-dars).

### Mashq: eng yengil to'plam

```soc run
type Need = "c2" | "lateral" | "login" | "session" | "key" | "persistence" | "exfil";

function cheapest(needs: Need[]): string[] {
  // TODO: soc.ir.actions ichidan hamma ehtiyojni yopadigan, dalil yo'qotmaydigan (lost bo'sh)
  // va qaytarsa bo'ladigan (reversible) 1-3 amalli to'plamni toping. Eng kichik disruption
  // yig'indisi, teng bo'lsa amallari kami. Topilmasa bo'sh massiv. Id'lar alifbo tartibida.
  return [];
}

console.log(cheapest(["c2", "lateral", "persistence", "login", "key"]));
```

```soc test
const act = (id: string) => soc.ir.actions.find((a) => a.id === id)!;
const covers = (ids: string[], needs: string[]) => needs.every((n) => ids.some((i) => act(i).stops.includes(n as never)));
const total = (ids: string[]) => ids.reduce((s, i) => s + act(i).disruption, 0);
const all: Need[] = ["c2", "lateral", "persistence", "login", "key"];
check("capstone ehtiyojlari yopiladi", () => covers(cheapest(all), all));
check("dalil yo'qotadigan yoki qaytmas amal yo'q", () => cheapest(all).length > 0 && cheapest(all).every((i) => act(i).lost.length === 0 && act(i).reversible));
check("faqat login uchun eng yengil amal", () => cheapest(["login"]).length === 1 && total(cheapest(["login"])) === 1);
check("kalit va sessiya birga", () => covers(cheapest(["key", "session"]), ["key", "session"]) && total(cheapest(["key", "session"])) === 3);
check("uch amal yetmasa bo'sh javob", () => cheapest(["encryption" as Need, "session", "key", "persistence", "login"]).length === 0);
```

To'g'ri javobni o'qing: u `suspend-vm` ni tanlaydi, chunki persistence'ni yopadigan, dalilni saqlaydigan va qaytarsa bo'ladigan yagona amal shu. Lekin u `app01` xizmatini to'xtatadi. Model narxi bilan biznes narxi bir emas, shuning uchun natija tavsiya, buyruq emas.

### Tiklandi deyish mezoni

`RC.RP-05` tiklangan aktivning butunligini tekshirishni, `RC.RP-06` tiklash yakunini mezon asosida e'lon qilishni talab qiladi. Capstone uchun mezon:

```text
app01: toza image'dan qurilgan; parol bilan SSH o'chirilgan (sshd -T bilan tasdiqlangan);
       persistence joylari baseline bilan bir xil; auditd qoidalari ishlayapti
www:   parol bilan SSH o'chirilgan; www -> app01:22 firewall'da yopilgan va sinalgan
cloud: eski va begona kalitlar Inactive; yangi CI chaqiruvlari faqat ofis manzilidan
kuzatuv: 14 kun davomida 115-darsdagi yangi qoidalar faol, kunlik ko'rib chiqish
```

14 kun tashkilot tanlaydigan qiymat.

### Qarorni yozib qoldiring

Containment qarori keyin albatta muhokama qilinadi: "nega ajratdingiz" yoki "nega kutdingiz". Shuning uchun har qaror bir necha satr bilan yoziladi: qaysi faktlarga tayanildi, qanday variantlar ko'rildi, nega shunisi tanlandi, kim tasdiqladi va qaysi belgida qayta ko'riladi. Masalan: "CI uzilishi qabul qilindi, chunki begona manzildan chaqiruvlar o'sha kalit bilan qilingan; yangi kalit CI'da sinovdan o'tgach yopiladi". Bunday yozuv qarorni natijaga qarab emas, o'sha paytdagi ma'lumotga qarab baholash imkonini beradi (94-dars).

### Containment'dan keyin kuzatuv

Amal bajarilgani uning ishlaganini bildirmaydi. Containment'dan keyin kamida shu savollar loglardan tekshiriladi: `203.0.113.20` va `203.0.113.50` dan yangi urinishlar rad etilyaptimi; `deploy` uchun parol bilan kirish qayta paydo bo'ldimi; `zaxira-admin` yoki boshqa identity yangi manzildan chaqiruv qilyaptimi; ajratilgan `app01` dan tashqi ulanish urinishlari bormi. Yangi belgi chiqsa, scoping qayta ochiladi: bu muvaffaqiyatsizlik emas, iterativ jarayonning davomi (85-dars). Bloklangan manzillarga tayanib qolmang, chunki manzil oson almashadi; akkaunt va xatti-harakat bo'yicha kuzatuv uzoqroq ishlaydi.

Kuzatuv muddati va mas'uli ham hodisa kartasiga yoziladi. Smena almashganda ochiq tekshiruvlar og'zaki emas, ro'yxat bilan topshiriladi (6-dars).

## Qachon qo'llamaslik kerak

Avtomatik containment'ni muhim hostda tasdiqsiz ishga tushirmang: yolg'on signalda o'zingizga DoS qilasiz.

Hujumchi hali faol bo'lib, ko'rinishi to'liq emas bo'lsa, bitta yo'lni yopib qolganini ochiq qoldirish uni ogohlantiradi. Lekin ma'lumot o'qilayotgan yoki yangi kalit yaratilayotgan bo'lsa, kutish qimmatroq.

Tiklashni "tizim yonyapti" degan holatning o'zi bilan yakunlamang. Ildiz sabab yopilmagan bo'lsa, toza image ham o'sha yo'ldan qayta buziladi. NIST SP 800-184 ildiz sababni containment va tiklashni rejalash uchun muhim deb biladi, lekin uni to'liq topish har doim ham mumkin emasligini aytadi: topilmagan qismini cheklov sifatida yozing va kuzatuvni kuchaytiring.

Zaxiradan tiklash hodisa oqibatini doim hal qilmaydi: o'qilgan ma'lumotni qaytarib olib bo'lmaydi.

## Amalda nima qilish kerak

- Har containment amalining narxi, egasi va qaytarish yo'lini yozing.
- O'zgartirishdan oldin dalil to'plang: xotira, disk, CloudTrail eksporti, hash bilan.
- Kalitlarni egasi bo'lmagan yoki umumiy ishlatiladigan holda qoldirmang; har xizmatga alohida identity.
- Har amaldan keyin natijani tekshiring: kalit holati, ulanish sinovi, `sshd -T`.
- Kim nimani qachon qilganini hodisa kartasiga yozib boring (`RS.AN-06`).
- Eskalatsiya: RTO bajarilmasa yoki uzilish SLA'ga tegsa, qarorni rahbariyat qabul qiladi.

## Xulosa

- Containment qaysi ehtiyojni yopishiga qarab tanlanadi, bitta amal hammasini yopmaydi.
- Umumiy kalit deaktivatsiyasi qonuniy CI'ni ham to'xtatadi: yangisini tayyorlang va egasi bilan kelishing.
- Root bo'lgan sessiyadan keyin host fayllarni o'chirish bilan emas, qayta qurish bilan tozalanadi.
- "Tiklandi" tekshirilgan mezonlar bilan e'lon qilinadi.
- Keyingi dars: yakuniy hisobot, saboqlar va bo'shliqni yopadigan yangi qoidalar.
