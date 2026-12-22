---
n: 66
slug: email-autentifikatsiya
title: "Email autentifikatsiyasi: SPF, DKIM, DMARC va ARC"
summary: "SPF, DKIM va DMARC nimani tasdiqlaydi va nimani tasdiqlamaydi: alignment, policy baholash, forward muammosi, aggregate hisobotlarni o'qish va ARC maqomi."
duration: 60
sources:
  - id: rfc-7208
    note: "SPF: MAIL FROM/HELO tekshiruvi, mexanizmlar, 10 ta DNS so'rovli term chegarasi va void lookup"
  - id: rfc-6376
    note: "DKIM: imzo, kanonizatsiya, From majburiy imzolanishi va l= tegining xavfi"
  - id: rfc-9989
    note: "DMARC (2026): alignment, DNS tree walk, policy, t tegi, bilvosita yetkazish muammosi; RFC 7489 o'rnini oladi"
  - id: rfc-8617
    note: "ARC: Experimental maqomdagi autentifikatsiya zanjiri"
  - id: rfc-8301
    note: "DKIM algoritmlari yangilanishi: rsa-sha1 imzolash va tekshirishda ishlatilmaydi"
  - id: rfc-9990
    note: "DMARC aggregate hisoboti: tarkibi, kunlik davr va disposition qiymatlari (none, pass, quarantine, reject)"
quiz:
  - q: "Xatda SPF `pass`, lekin MAIL FROM domeni `tarqatma.example.net`, From sarlavhasida esa `avtopark.test`. DKIM yo'q. DMARC natijasi?"
    options:
      - "pass: SPF o'tgani yuboruvchi IP ruxsatli ekanini ko'rsatadi, DMARC uchun shu yetarli"
      - "fail: SPF o'tgan `tarqatma.example.net` From domeni `avtopark.test` bilan moslashmagan"
      - "none: DKIM imzosi bo'lmagan xatda DMARC baholanmaydi va domen siyosati qo'llanmaydi"
      - "temperror: MAIL FROM va From domenlari farq qilsa, baholash keyinroq qayta uriniladi"
    answer: 1
    explain: "DMARC faqat From domeniga moslashgan (aligned) SPF yoki DKIM pass'ni hisoblaydi. Begona domenning SPF'i From haqida hech narsa isbotlamaydi."
  - q: "Xat mailing list orqali o'tdi: ro'yxat uni o'z serveridan yubordi va oxiriga izoh qo'shdi. Eng ehtimoliy natija?"
    options:
      - "SPF va DKIM ikkalasi ham pass, chunki ro'yxat xatni asl yuboruvchi nomidan uzatadi"
      - "SPF pass, DKIM fail: ro'yxat serveri `From` domenining SPF yozuvidan meros oladi"
      - "SPF moslashmaydi, DKIM o'zgartirishdan buzilishi mumkin: DMARC fail"
      - "DKIM pass, chunki imzo faqat sarlavhalarni qamraydi va tanaga qo'shilgan satrga sezgir emas"
    answer: 2
    explain: "SPF yuboruvchi IP'ni tekshiradi, u ro'yxat serveriniki. DKIM esa tana hash'ini imzolaydi: qo'shilgan satr imzoni buzadi."
  - q: "`avtopark-hujjat.test` domenidan kelgan xat DKIM bilan imzolangan va DMARC pass. Nima deyish mumkin?"
    options:
      - "Xat shu domendan yuborilgan, lekin domen bizniki yoki halol ekani isbotlanmagan"
      - "Xat xavfsiz: imzo va siyosat tekshiruvi zararli havola hamda biriktirmalarni ham inkor qiladi"
      - "Xat Avtopark MChJ'dan, chunki qabul qiluvchi server o'xshash domenlarni asosiy domenga bog'laydi"
      - "DMARC xato ishlagan: nomi `avtopark` bilan boshlanadigan begona domen o'ta olmasligi kerak edi"
    answer: 0
    explain: "DMARC From domenining haqiqiyligini tekshiradi, o'xshash domen esa o'z yozuvlarini e'lon qilishi mumkin. Ko'rinishdagi o'xshashlik alohida tekshiruv talab qiladi."
  - q: "SPF yozuvida `include`, `a`, `mx` kabi DNS so'rovli termlar 11 taga yetdi. RFC 7208 bo'yicha natija?"
    options:
      - "pass"
      - "softfail"
      - "neutral"
      - "permerror"
    answer: 3
    explain: "Baholashda DNS so'rovi qiladigan termlar 10 tadan oshmasligi kerak, oshsa natija permerror."
  - q: "Policy `p=none` bo'lganda DMARC nima beradi?"
    options:
      - "Soxta xatlar qabul qiluvchida avtomatik rad etiladi va jo'natuvchiga xato xabari qaytadi"
      - "Chora so'ralmaydi, lekin hisobotlarda domen nomidan yuborayotgan manbalar ko'rinadi"
      - "Xatlar DKIM'siz yuborilsa ham DMARC natijasi har doim pass deb yoziladi va hisobotga kirmaydi"
      - "SPF va DKIM tekshiruvi to'xtatiladi, qabul qiluvchi faqat domen egasiga nusxa xat yuboradi"
    answer: 1
    explain: "p=none - kuzatuv bosqichi: aggregate hisobotlar yordamida qonuniy manbalar topiladi, keyin siyosat kuchaytiriladi."
  - q: "ARC haqida qaysi gap to'g'ri?"
    options:
      - "ARC DMARC o'rnini bosadi: zanjir butun bo'lsa, qabul qiluvchi xatni DMARC pass deb hisoblaydi"
      - "ARC IETF Internet Standard bo'lib, qabul qiluvchi uning natijasiga rioya qilishi majburiy"
      - "ARC Experimental: vositachi ko'rgan natijani saqlaydi va vositachiga ishonilsagina foydali"
      - "ARC xat tanasini vositachilar orasida shifrlaydi va shu bilan DKIM imzosini saqlab qoladi"
    answer: 2
    explain: "RFC 8617 Experimental. Zanjir butunligi vositachining halolligini isbotlamaydi, ishonch qarori qabul qiluvchida qoladi."
task:
  title: "DMARC qarorini alignment va policy bilan hisoblash"
  lang: ts
  prompt: |
    `dmarcVerdict(from, auth, rec)` funksiyasini tuzating. `from` - From domeni; `auth.spf` - SPF **pass** bergan domen (bo'lmasa `undefined`); `auth.dkim` - imzosi to'g'ri chiqqan domenlar; `rec` - DMARC yozuvi teglari.

    - Alignment: standart `r` (tashkilot domeni bir xil), `s` (to'liq bir xil). Mashqda tashkilot domeni - oxirgi ikki yorliq (real tizimda DNS tree walk ishlaydi).
    - `pass` bo'lsa `disposition: "none"`.
    - `fail` bo'lsa: subdomen uchun `sp` (bo'lmasa `p`); `t=y` bo'lsa bir daraja yumshoqroq (`reject` -> `quarantine`, `quarantine` -> `none`).
  starter: |
    const org = (d: string) => d.split(".").slice(-2).join(".");

    // Boshlang'ich kod: alignment, sp va t=y hisobga olinmagan.
    export function dmarcVerdict(
      from: string,
      auth: { spf?: string; dkim?: string[] },
      rec: { p: string; sp?: string; aspf?: string; adkim?: string; t?: string },
    ): { pass: boolean; disposition: string } {
      const pass = Boolean(auth.spf) || (auth.dkim ?? []).length > 0;
      return { pass, disposition: pass ? "none" : rec.p };
    }

    const rec = { p: "reject", sp: "quarantine" };
    console.log(dmarcVerdict("avtopark.test", { spf: "tarqatma.example.net" }, rec));
    console.log(dmarcVerdict("avtopark.test", { dkim: ["avtopark.test"] }, rec));
  solution: |
    const org = (d: string) => d.split(".").slice(-2).join(".");

    export function dmarcVerdict(
      from: string,
      auth: { spf?: string; dkim?: string[] },
      rec: { p: string; sp?: string; aspf?: string; adkim?: string; t?: string },
    ): { pass: boolean; disposition: string } {
      const aligned = (d: string, mode = "r") => (mode === "s" ? d === from : org(d) === org(from));
      const pass =
        (auth.spf !== undefined && aligned(auth.spf, rec.aspf)) ||
        (auth.dkim ?? []).some((d) => aligned(d, rec.adkim));
      if (pass) return { pass, disposition: "none" };
      let policy = from === org(from) ? rec.p : (rec.sp ?? rec.p);
      if (rec.t === "y") policy = policy === "reject" ? "quarantine" : "none";
      return { pass, disposition: policy };
    }

    const rec = { p: "reject", sp: "quarantine" };
    console.log(dmarcVerdict("avtopark.test", { spf: "tarqatma.example.net" }, rec));
    console.log(dmarcVerdict("avtopark.test", { dkim: ["avtopark.test"] }, rec));
  solutionNotes: |
    - `Boolean(auth.spf)` yetmaydi: SPF domeni From bilan moslashishi kerak.
    - Moslik rejimi yozuvdan olinadi: `aspf` va `adkim` alohida.
    - `sp` faqat subdomendan yuborilgan xatga tegishli, tashkilot domeniga `p`.
    - `t=y` - egasi siyosatni sinovda ekanini aytgan, so'ralgan chora bir pog'ona yumshaydi.
  checklist:
    - "Aligned SPF yoki aligned DKIM'dan bittasi yetarli"
    - "Begona domen SPF pass'i hisobga olinmaydi"
    - "adkim=s va aspf=s to'liq moslikni talab qiladi"
    - "Subdomen uchun sp ishlatiladi"
    - "t=y bir daraja yumshatadi"
---

## Muammo

Buxgalteriyaga xat keldi: yuboruvchi sifatida kompaniya direktori, manzil `avtopark.test`, matnda shoshilinch to'lov so'rovi. Pochta mijozi hech qanday ogohlantirish ko'rsatmadi. Xodim so'raydi: "Domen bizniki-ku, demak haqiqiymi?"

Javob: yo'q, bu isbot emas, chunki klassik pochta protokoli `From` sarlavhasini tekshirmaydi: uni xat tuzuvchi o'zi yozadi. Shu bo'shliqni uch mexanizm qisman yopadi. SPF yuboruvchi serverning IP manzilini tekshiradi, DKIM xat ustidagi raqamli imzoni, DMARC esa ikkalasini `From` domeniga bog'laydi va domen egasining siyosatini e'lon qiladi.

SOC tahlilchisi bu uchovini tez-tez noto'g'ri o'qiydi. "SPF pass" ko'rib, xat ichki deb yopiladi. "DMARC pass" ko'rib, xavfsiz deb hisoblanadi. Forward qilingan qonuniy xat esa "soxta" deb bloklanadi. Ushbu darsda har bir natija aynan nimani tasdiqlashini ajratamiz.

## Asosiy g'oya

Xatda ikki xil yuboruvchi bor. **Konvert** (SMTP `MAIL FROM`, `HELO`) serverlar o'rtasidagi manzil, foydalanuvchi uni ko'rmaydi. **Sarlavhadagi** `From` esa mijoz dasturida ko'rinadigan yozuv. SPF birinchisiga, inson ikkinchisiga qaraydi. Aynan shu uzilish firibgarlikka joy beradi.

| Mexanizm | Nimani tekshiradi | Qayerda e'lon qilinadi | Nimani isbotlamaydi |
|---|---|---|---|
| SPF | Ulangan IP `MAIL FROM` (yoki `HELO`) domenidan yuborishga ruxsatlimi | domen TXT yozuvi `v=spf1 ...` | `From` sarlavhasi haqida hech narsa |
| DKIM | Imzolangan sarlavhalar va tana o'zgarmaganmi, imzo `d=` domeni kalitiga mosmi | `selector._domainkey.domen` TXT | imzolagan domen halolmi |
| DMARC | SPF yoki DKIM `From` domeniga moslashgan holda o'tdimi | `_dmarc.domen` TXT | domen o'xshash-soxta emasligi |

DMARC qarori oddiy: **moslashgan SPF pass yoki moslashgan DKIM pass** bo'lsa DMARC pass. Ikkalasi ham bo'lmasa, qabul qiluvchi domen egasi so'ragan choraga qaraydi: `none` (chora so'ralmaydi), `quarantine` (shubhali deb ajratish) yoki `reject` (rad etish). Yakuniy qaror baribir qabul qiluvchining o'z siyosatida.

Alignment ikki rejimda bo'ladi. `relaxed` (standart) da tashkilot domeni bir xil bo'lsa yetarli: `bounce.avtopark.test` va `avtopark.test` mos keladi. `strict` (`aspf=s`, `adkim=s`) da domenlar to'liq bir xil bo'lishi kerak. Tashkilot domenini 2026-yildagi RFC 9989 DNS tree walk bilan aniqlaydi: avvalgi RFC 7489 dagi Public Suffix List yondashuvi o'rniga yuqori domenlar bo'ylab `_dmarc` yozuvlari qidiriladi.

```mermaid
flowchart TD
  A["Xat keldi: From, MAIL FROM, IP"] --> B["SPF: IP MAIL FROM domeniga ruxsatlimi"]
  A --> C["DKIM: imzo va tana hash'i"]
  B --> D["Alignment: domen From bilan mosmi"]
  C --> D
  D -->|"kamida bittasi pass va aligned"| E["DMARC pass"]
  D -->|"yo'q"| F["DMARC fail: domen egasi siyosati none, quarantine yoki reject"]
```

## Chuqurroq: chegaralar, forward va hisobotlar

### SPF tafsilotlari

SPF yozuvi mexanizmlar ro'yxati (`ip4`, `include`, `a`, `mx`, `exists`, `ptr`) va `redirect` modifikatoridan iborat. DNS so'rovi talab qiladigan termlar soni bitta baholashda 10 tadan oshsa, natija `permerror`. Javobsiz (void) so'rovlarni ham RFC ikkita bilan cheklashni tavsiya qiladi, oshsa `permerror`. Ko'p tashqi xizmat (`include`) qo'shgan tashkilot bu chegaraga bilmay uriladi. `-all` (fail) va `~all` (softfail) farqi ham shu yerda: birinchisi ruxsat yo'qligini aytadi, ikkinchisi yumshoq belgi.

### DKIM tafsilotlari

Imzo `DKIM-Signature` sarlavhasida yuradi. `From` sarlavhasi imzolanishi shart. Kanonizatsiya (`simple` yoki `relaxed`) bo'shliq va registr kabi mayda o'zgarishlarga chidamlilikni belgilaydi. `l=` tegi faqat tananing boshidan ma'lum uzunligini imzolaydi: keyin qo'shilgan matn imzoni buzmaydi. Shuning uchun `l=` li imzo ko'rilsa, tanani to'liq ishonchli deb bo'lmaydi. RFC 8301 bo'yicha `rsa-sha1` ishlatilmasligi kerak.

### Forward va mailing list

Oddiy forward'da xat boshqa serverdan ketadi, shuning uchun SPF odatda yiqiladi. DKIM esa matn o'zgarmasa omon qoladi. Mailing list mavzuga prefiks yoki tanaga izoh qo'shsa, DKIM ham buziladi. RFC 9989 `p=reject` bilan bunday bilvosita yo'llar buzilishi mumkinligini alohida ogohlantiradi. Shu sababli domen egasi faqat SPF'ga tayanib `reject` e'lon qilmasligi, DKIM imzosini sozlashi kerak.

**ARC** (Authenticated Received Chain, RFC 8617) shu muammoga urinish: vositachi server qabul qilgan paytdagi autentifikatsiya natijasini va o'z imzosini qatlam-qatlam qo'shib boradi (`ARC-Authentication-Results`, `ARC-Message-Signature`, `ARC-Seal`). RFC 8617 **Experimental** maqomida. 2026-yil oxirida IETF'da ARC'ni Historic qilib qayta tasniflash haqida taklif (draft) bor, lekin u tasdiqlanmagan. Amaliy xulosa: ARC zanjiri faqat o'sha vositachiga ishonilsa dalil, avtomatik "pass" emas.

### Sinov rejimi va subdomenlar

RFC 9989 da eski `pct` tegi olib tashlangan, o'rniga `t=y` (sinov) tegi bor: so'ralgan siyosat bir daraja yumshoqroq qo'llanadi. Subdomen uchun alohida `sp` berilishi mumkin, bo'lmasa `p` ishlaydi.

### Aggregate hisobotlar

`rua=` manziliga qabul qiluvchilar XML ko'rinishidagi yig'ma hisobot yuboradi (RFC 9990): manba IP, xatlar soni, SPF va DKIM natijalari, qo'llangan chora. Xat matni bo'lmaydi. Ular yordamida sizning nomingizdan yuborayotgan barcha manbalar ro'yxati tuziladi: unutilgan CRM, marketing xizmati, printer. Siyosatni kuchaytirishdan oldin aynan shu ro'yxat to'g'rilanadi.

Hisobot o'qishda uch savol beriladi. Birinchisi, manba bizga tanishmi (IP kimga tegishli, qaysi xizmat). Ikkinchisi, u moslashgan SPF yoki DKIM bera oladimi: bermasa, shartnoma yoki sozlama kerak. Uchinchisi, hajm o'zgarganmi: notanish manbadan birdan ko'p `fail` xat paydo bo'lsa, domen nomidan firibgarlik urinishi bo'lishi mumkin. Hisobot kechikib keladi (odatda kunlik davr), shuning uchun u real vaqtli signal emas, tendensiya va inventar manbasi. Real vaqtda shlyuz logidagi `Authentication-Results` ishlatiladi.

### Natijani triage'da o'qish

Tahlilchi sarlavhadagi uch natijani birga va `From` domeni bilan solishtirib o'qiydi. Quyidagi jadval tezkor yo'nalish beradi, hukm emas.

| Ko'rinish | Ehtimoliy izoh | Keyingi tekshiruv |
|---|---|---|
| SPF pass, DMARC fail | boshqa domen nomidan yuborilgan, alignment yo'q | `smtp.mailfrom` domeni kimniki, manba bizga tanishmi |
| SPF fail, DKIM pass, DMARC pass | forward yoki relay | `Received` zanjiridagi oraliq server |
| Ikkalasi ham fail | soxtalik yoki buzilgan qonuniy yo'l | IP egasi, xat mazmuni, oluvchilar soni |
| DMARC pass, domen notanish | o'xshash domen yoki yangi sherik | domen yoshi va yozilishi, biznes aloqasi bormi |
| `none` | domen siyosat e'lon qilmagan | autentifikatsiya yo'q deb emas, ma'lumot yo'q deb qabul qiling |
| `temperror` | vaqtinchalik DNS xatosi | qayta tekshirish, hukm chiqarmaslik |

`Authentication-Results` bitta qabul qiluvchi server ko'rgan narsani aks ettiradi. Xat ichki serverlar orasida qayta tekshirilsa, IP allaqachon ichki bo'ladi va SPF natijasi ma'nosiz chiqishi mumkin. Shuning uchun chegaradagi shlyuz qo'shgan sarlavha asosiy manba hisoblanadi.

## Misol: Avtopark domenini tekshirish

> **Ta'lim maqsadida.** Pochta autentifikatsiyasi natijalari xat sarlavhasi va IP manzillarni qamraydi, ular shaxsga doir ma'lumot bo'lishi mumkin: real tizimda uni faqat tizim egasi bergan vakolat va zarur hajm doirasida ko'ring (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

Laboratoriyadagi `soc.mail` moduli RFC qoidalarining soddalashtirilgan modeli, DNS esa koddagi obyekt. Real tekshiruv DNS va pochta shlyuzida bajariladi. Avval SPF baholashini ko'ramiz.

```soc run
const zone: Record<string, any> = {
  "avtopark.test": { TXT: ["v=spf1 ip4:198.51.100.10 include:_spf.pochta-xizmati.test -all"] },
  "_spf.pochta-xizmati.test": { TXT: ["v=spf1 ip4:192.0.2.0/28 -all"] },
  "kop-include.test": { TXT: ["v=spf1 " + Array.from({ length: 11 }, (_, i) => `a:h${i}.kop-include.test`).join(" ") + " -all"] },
};
for (let i = 0; i < 11; i++) zone[`h${i}.kop-include.test`] = { A: ["192.0.2.200"] };

const show = (ip: string, d = "avtopark.test") => {
  const r = soc.mail.spf(ip, d, zone);
  console.log(`${d.padEnd(16)} ${ip.padEnd(13)} ${r.result.padEnd(9)} DNS termlar=${r.lookups} | ${r.reason}`);
};
show("198.51.100.10");
show("192.0.2.5");
show("203.0.113.70");
show("203.0.113.70", "kop-include.test");
```

```text
avtopark.test    198.51.100.10 pass      DNS termlar=0 | avtopark.test: ip4:198.51.100.10
avtopark.test    192.0.2.5     pass      DNS termlar=1 | avtopark.test: include:_spf.pochta-xizmati.test
avtopark.test    203.0.113.70  fail      DNS termlar=1 | avtopark.test: -all
kop-include.test 203.0.113.70  permerror DNS termlar=11 | DNS so'rovli termlar 10 tadan oshdi
```

`ip4` mexanizmi DNS so'rovi talab qilmaydi, `include` esa bitta term hisoblanadi. 11 ta `a` mexanizmli yozuv chegaradan oshdi va `permerror` bo'ldi: bunday yozuv egasi "SPF bor" deb o'ylaydi, aslida u ishlamayapti.

Endi to'rt holatni uch mexanizm bilan birga baholaymiz: oddiy yetkazish, forward, izohli ro'yxat va imzosiz begona manba.

```soc run
const dns = {
  "avtopark.test": { TXT: ["v=spf1 ip4:198.51.100.10 -all"] },
  "s1._domainkey.avtopark.test": { TXT: [soc.mail.dkimKey()] },
  "_dmarc.avtopark.test": { TXT: ["v=DMARC1; p=reject; rua=mailto:dmarc@avtopark.test"] },
};
const plain = "From: hisob@avtopark.test\nTo: n.yusupova@avtopark.test\nSubject: Oylik hisobot\nDate: Tue, 03 Mar 2026 10:00:00 +0500\n\nSalom.\nHisobot tayyor.\n";
const signed = soc.mail.dkimSign(plain, { domain: "avtopark.test" });
const env = { ip: "198.51.100.10", mailFrom: "hisob@avtopark.test", helo: "mail.avtopark.test" };

const run = (label: string, raw: string, ip: string) => {
  const a = soc.mail.authenticate(raw, { ...env, ip }, dns);
  console.log(`${label.padEnd(20)} spf=${a.spf.result.padEnd(4)} dkim=${a.dkim[0]?.result ?? "none"} dmarc=${a.dmarc.result} -> ${a.dmarc.applied}`);
  return a;
};
const a = run("to'g'ri yo'l", signed, "198.51.100.10");
run("forward", signed, "203.0.113.70");
run("forward + izoh satri", `${signed}-- ro'yxat izohi --\r\n`, "203.0.113.70");
run("imzosiz, begona IP", plain, "203.0.113.41");
console.log(a.header.replaceAll("\r", ""));
```

```text
to'g'ri yo'l         spf=pass dkim=pass dmarc=pass -> none
forward              spf=fail dkim=pass dmarc=pass -> none
forward + izoh satri spf=fail dkim=fail dmarc=fail -> reject
imzosiz, begona IP   spf=fail dkim=none dmarc=fail -> reject
Authentication-Results: mail.avtopark.test;
 spf=pass smtp.mailfrom=avtopark.test;
 dkim=pass header.d=avtopark.test;
 dmarc=pass header.from=avtopark.test
```

Ikkinchi satr DKIM qiymatini ko'rsatadi: forward SPF'ni yiqitdi, lekin imzo saqlandi va DMARC o'tdi. Uchinchi satrda qonuniy xat ro'yxat izohi tufayli rad etiladigan bo'lib qoldi. Shunday xatlarni triage qilayotgan tahlilchi manbani ham ko'rishi kerak. `Authentication-Results` sarlavhasi natijani o'qish uchun qulay, ammo faqat o'z shlyuzingiz qo'shganiga ishoniladi (67-darsda batafsil).

Uchinchi misolda DMARC pass "xat xavfsiz" degani emasligi ko'rinadi. Shu bilan birga hisobot satrlari qanday ko'rinishini kuzatamiz.

```soc run
const zone = {
  "_dmarc.avtopark.test": { TXT: ["v=DMARC1; p=reject; rua=mailto:dmarc@avtopark.test"] },
  "_dmarc.avtopark-hujjat.test": { TXT: ["v=DMARC1; p=reject"] },
};
const pass = (domain: string) => ({ result: "pass", domain });
const cases: [string, Parameters<typeof soc.mail.dmarc>[0]][] = [
  ["o'z domeni, imzo bilan", { from: "avtopark.test", dkim: [pass("avtopark.test")] }],
  ["boshqa domen SPF", { from: "avtopark.test", spf: pass("tarqatma.example.net") }],
  ["subdomen (relaxed)", { from: "avtopark.test", spf: pass("bounce.avtopark.test") }],
  ["o'xshash domen", { from: "avtopark-hujjat.test", dkim: [pass("avtopark-hujjat.test")] }],
];
const rows = cases.map(([label, m], i) => {
  const r = soc.mail.dmarc(m, zone);
  console.log(`${label.padEnd(22)} ${r.result} (spf aligned=${r.spfAligned}, dkim aligned=${r.dkimAligned})`);
  return { ip: i === 1 ? "203.0.113.41" : "198.51.100.10", dmarc: r };
});
for (const x of soc.mail.report(rows))
  console.log(`${x.source_ip} ${x.header_from}: ${x.count} ta, disposition=${x.disposition}, spf=${x.spf}, dkim=${x.dkim}`);
```

```text
o'z domeni, imzo bilan pass (spf aligned=false, dkim aligned=true)
boshqa domen SPF       fail (spf aligned=false, dkim aligned=false)
subdomen (relaxed)     pass (spf aligned=true, dkim aligned=false)
o'xshash domen         pass (spf aligned=false, dkim aligned=true)
198.51.100.10 avtopark.test: 1 ta, disposition=pass, spf=fail, dkim=pass
203.0.113.41 avtopark.test: 1 ta, disposition=reject, spf=fail, dkim=fail
198.51.100.10 avtopark.test: 1 ta, disposition=pass, spf=pass, dkim=fail
198.51.100.10 avtopark-hujjat.test: 1 ta, disposition=pass, spf=fail, dkim=pass
```

`avtopark-hujjat.test` xati DMARC'dan o'tdi, chunki u o'z domenini to'g'ri sozlagan. Autentifikatsiya "kim yubordi" savoliga javob beradi, "bunga ishonsa bo'ladimi" savoliga emas. Hisobot satrida `disposition=pass` RFC 9990 qiymati: DMARC o'tgan, chora qo'llanmagan. `spf=` va `dkim=` moslashgan natijani bildiradi: ikkinchi satr begona manbadan sizning domeningiz nomida urinish bo'lganini ko'rsatadi.

### Mashq: DMARC qarorini hisoblang

Boshlang'ich kod har qanday pass'ni yetarli deb biladi. Uni alignment, `sp` va `t=y` qoidalariga moslang.

```soc run
const org = (d: string) => d.split(".").slice(-2).join(".");

// Boshlang'ich kod: alignment, sp va t=y hisobga olinmagan.
export function dmarcVerdict(
  from: string,
  auth: { spf?: string; dkim?: string[] },
  rec: { p: string; sp?: string; aspf?: string; adkim?: string; t?: string },
): { pass: boolean; disposition: string } {
  const pass = Boolean(auth.spf) || (auth.dkim ?? []).length > 0;
  return { pass, disposition: pass ? "none" : rec.p };
}

const rec = { p: "reject", sp: "quarantine" };
console.log(dmarcVerdict("avtopark.test", { spf: "tarqatma.example.net" }, rec));
console.log(dmarcVerdict("avtopark.test", { dkim: ["avtopark.test"] }, rec));
```

```soc test
const siyosat = { p: "reject", sp: "quarantine" };
const r = dmarcVerdict;
check("begona domen SPF pass hisoblanmaydi", () => { const v = r("avtopark.test", { spf: "tarqatma.example.net" }, siyosat); return !v.pass && v.disposition === "reject"; });
check("relaxed subdomen SPF va DKIM mos keladi", () => r("avtopark.test", { spf: "bounce.avtopark.test" }, siyosat).pass && r("avtopark.test", { dkim: ["avtopark.test"] }, siyosat).disposition === "none");
check("strict rejim to'liq moslik talab qiladi", () => !r("avtopark.test", { dkim: ["m.avtopark.test"] }, { p: "reject", adkim: "s" }).pass);
check("subdomen uchun sp ishlaydi", () => r("xabar.avtopark.test", {}, siyosat).disposition === "quarantine");
check("t=y bir daraja yumshatadi", () => r("avtopark.test", {}, { p: "reject", t: "y" }).disposition === "quarantine" && r("yangi.avtopark.test", {}, { ...siyosat, t: "y" }).disposition === "none");
```

## Qachon qo'llamaslik kerak

- **DMARC pass'ni ishonch belgisi qilmang.** O'xshash domen va buzilgan haqiqiy akkaunt ikkalasi ham pass beradi. Havola, mazmun va kontekst alohida tekshiriladi.
- **`fail` ni darhol "hujum" demang.** Forward, ro'yxat, noto'g'ri sozlangan tashqi xizmat ham `fail` beradi.
- **`p=reject` ga birdan o'tmang.** Avval `p=none` va hisobotlar bilan barcha qonuniy manbalarni toping, keyin `quarantine` (yoki `t=y`), so'ng `reject`.
- **SPF'ning o'ziga tayanmang.** U forward'da yiqiladi va `From` ni ko'rmaydi.
- **Hisobot manzilini nazoratsiz qoldirmang.** Hisobotlar IP va domenlar ro'yxatini tashiydi, ularga kirish cheklanadi va saqlash muddati belgilanadi.

## Amalda nima qilish kerak

1. Barcha yuboruvchi domenlar uchun SPF va DKIM sozlang, xat yuborilmaydigan domenlarga `v=spf1 -all` va `p=reject` qo'ying.
2. DMARC'ni `p=none; rua=...` dan boshlang, bir necha hafta hisobot yig'ing, noma'lum manbalarni inventar bilan solishtiring.
3. DNS o'zgarishlarini nazorat ostiga oling: SPF termlari sonini va DKIM selectorlarini versiyalang.
4. Shlyuzda `Authentication-Results` ni saqlang; tashqaridan kelgan, sizning nomingizni da'vo qiladigan shunday sarlavhalar o'chirilishini tekshiring.
5. O'xshash domenlarni kuzating va foydalanuvchiga `From` ko'rsatilgan nomdan emas, manzildan o'qishni o'rgating.
6. Alert qoidasi: ichki domen nomida kelgan `dmarc=fail` xat alohida belgilansin, lekin ro'yxat va forward manbalari ma'lum ro'yxatga olinsin.

## Xulosa

- SPF konvert manzili va IP'ni, DKIM imzo va butunlikni, DMARC esa ikkalasining `From` domeniga mosligini tekshiradi.
- DMARC pass uchun moslashgan SPF yoki DKIM'dan bittasi yetarli.
- Forward SPF'ni, matnni o'zgartiruvchi ro'yxat DKIM'ni buzadi; shu sababli `reject` ga bosqichma-bosqich o'tiladi.
- Autentifikatsiya xat kimdan kelganini tasdiqlaydi, uning halolligini emas.
- ARC Experimental maqomida, ishonch qarorini almashtirmaydi.
