---
n: 68
slug: storage-tarmoq
title: "Storage va tarmoq misconfiguration'lari"
summary: "S3 bucket'ga ochiq kirish qayerdan paydo bo'ladi (bucket policy, ACL, Block Public Access), security group'da internetga ochiq boshqaruv porti nega xavfli va data event yoqilmasa o'qish nega ko'rinmaydi. Laboratoriyada imzosiz so'rov bilan ta'sirsiz tasdiqlash, CloudTrail izi, tuzatish va retest."
duration: 60
sources:
  - id: aws-s3-bpa
    note: "Block Public Access'ning to'rtta sozlamasi, darajalari va eng cheklovchisi qo'llanishi, yangi bucket'lar sukut bo'yicha ochiq emasligi, 'public' policy ta'rifi"
  - id: aws-security-groups
    note: "Security group: stateful, faqat ruxsat qoidalari, yangi guruhda kiruvchi qoida yo'q, manbani cheklash"
  - id: attack-t1530
    note: "Data from Cloud Storage: ruxsatlarni audit qilish, shifrlash, IP bo'yicha cheklash, MFA"
quiz:
  - q: "Bucket policy `Principal: \"*\"` bilan `s3:GetObject`ga ruxsat beradi, sharti `aws:SecureTransport = true`. Bu kirishni kimga cheklaydi?"
    options:
      - "AWS akkaunti a'zolariga: TLS ulanishda IAM identity tekshiriladi"
      - "Hech kimga: shart faqat TLS talab qiladi, kim ekanini tekshirmaydi"
      - "VPC ichidagilarga: `SecureTransport` ichki tarmoqni bildiradi"
      - "MFA'li user'larga: xavfsiz transport ikkinchi faktorni ham so'raydi"
    answer: 1
    explain: "Shart so'rov qanday yuborilganini tekshiradi, kim yuborganini emas. HTTPS bilan istalgan kishi o'qiydi."
  - q: "Akkaunt darajasida Block Public Access yoqilgan, bitta bucket'da esa o'chiq. Bucket policy ochiq. Natija?"
    options:
      - "Bucket ochiq qoladi, chunki bucket darajasidagi sozlama akkauntnikidan ustun turadi"
      - "Bucket egasining o'zi ham 403 oladi, chunki ikki sozlama bir-biriga zid kelib qolgan"
      - "S3 ochiq bucket policy'ni avtomatik o'chirib, bucket sozlamasini ham yoqib qo'yadi"
      - "Ochiq kirish bloklanadi: S3 eng cheklovchi kombinatsiyani qo'llaydi"
    answer: 3
    explain: "S3 akkaunt, organization, access point va bucket sozlamalaridan eng cheklovchisini qo'llaydi. BPA policy'ni o'zgartirmaydi, uni kuchsizlantiradi."
  - q: "Security group'da `0.0.0.0/0` dan 443 va 22 portlar ochiq. Auditor nima deydi?"
    options:
      - "Ikkalasi ham kritik: internetdan kiruvchi har qanday port umuman yopilishi shart"
      - "Ikkalasi ham normal: security group stateful bo'lgani uchun begona ulanish o'tmaydi"
      - "443 web uchun kutilgan bo'lishi mumkin, 22 boshqaruv porti esa cheklanishi kerak"
      - "443 ni cheklash kerak, 22 esa xavfsiz: SSH ulanishi boshidan oxirigacha shifrlangan"
    answer: 2
    explain: "Baholash xizmatning vazifasiga bog'liq. Boshqaruv xizmati VPN bloki bilan cheklanadi yoki Session Manager kabi kiruvchi portsiz usul ishlatiladi."
  - q: "Pentester ochiq zaxira bucket'ini topdi. Ta'sirsiz tasdiqlash uchun nima yetarli?"
    options:
      - "Imzosiz list muvaffaqiyati va obyekt nomlari, mijozga darhol xabar"
      - "Barcha fayllarni yuklab olib, sizgan ma'lumot hajmini aniq hisoblab berish"
      - "Bitta faylni ochib, unda haqiqiy mijozlar ma'lumoti borligini tekshirish"
      - "Bucket'ga kichik test fayl yozib, keyin uni o'chirib, ruxsatni isbotlash"
    answer: 0
    explain: "Obyekt mazmunini o'qish shart emas: ruxsat borligi isbotlangan. Yozish holatni o'zgartiradi. Shaxsiy ma'lumot bo'lishi mumkin, shuning uchun minimal dalil."
  - q: "CloudTrail trail management event'larni yozadi, data event'lar esa o'chiq. Zaxira bucket'dan obyekt kim tomonidan o'qilganini ko'rasizmi?"
    options:
      - "Ha: trail yoqilgan bo'lsa, `GetObject` ham management event sifatida yoziladi"
      - "Qisman: muvaffaqiyatsiz o'qish urinishlari ko'rinadi, muvaffaqiyatlilari yo'q"
      - "Yo'q, lekin Event history'da `GetObject` yozuvlari 90 kun davomida saqlanadi"
      - "Yo'q: `GetObject` data event bo'lib, u sukut bo'yicha trail'ga umuman yozilmaydi"
    answer: 3
    explain: "Nozik bucket'lar uchun data event'lar alohida yoqiladi. Aks holda sizish bo'lganini aniqlash va hajmini o'lchash qiyin."
  - q: "`BlockPublicPolicy` nimani qiladi?"
    options:
      - "Mavjud barcha ochiq bucket policy'larni o'chirib, bucket'larni private qiladi"
      - "Ochiq kirish beradigan yangi policy'ni rad etadi, mavjud policy'ga tegmaydi"
      - "Ochiq ACL'larni e'tiborsiz qoldiradi, bucket policy'ga esa ta'sir qilmaydi"
      - "Ochiq policy'li bucket'dagi yangi va eski obyektlarni avtomatik shifrlaydi"
    answer: 1
    explain: "Mavjud ochiq policy ta'sirini cheklash uchun `RestrictPublicBuckets` kerak; ACL uchun `IgnorePublicAcls`. Tavsiya to'rtalasini yoqish."
task:
  title: "Bucket holatini baholash"
  prompt: |
    `bucketVerdict(b)` funksiyasini yozing. `b`: `{ blockPublicAccess, intendedPublic, statements }`, statement: `{ Effect, Principal, Condition? }`. Qaytadi:

    - `"yopiq"`: BPA yoqilgan yoki `Principal: "*"` li Allow yo'q;
    - `"ataylab-ochiq"`: ochiq Allow bor va `intendedPublic`;
    - `"ochiq"`: ochiq Allow bor, lekin faqat `aws:SourceIp` shartli statement'lar bo'lsa `"tekshirish"`, aks holda `"ochiq"`.

    TLS sharti (`aws:SecureTransport`) kimligini cheklamaydi. `intendedPublic` `aws:SourceIp` dan oldin tekshiriladi.
  lang: ts
  starter: |
    type St = { Effect: "Allow" | "Deny"; Principal?: string; Condition?: Record<string, Record<string, string>> };
    type Bucket = { blockPublicAccess: boolean; intendedPublic: boolean; statements: St[] };

    function bucketVerdict(b: Bucket): string {
      // TODO: Condition borligi kirishni cheklaydi degan xato taxmin
      const open = b.statements.filter((s) => s.Effect === "Allow" && s.Principal === "*" && !s.Condition);
      return open.length ? "ochiq" : "yopiq";
    }

    console.log(bucketVerdict({ blockPublicAccess: false, intendedPublic: false,
      statements: [{ Effect: "Allow", Principal: "*", Condition: { Bool: { "aws:SecureTransport": "true" } } }] }));
  solution: |
    type St = { Effect: "Allow" | "Deny"; Principal?: string; Condition?: Record<string, Record<string, string>> };
    type Bucket = { blockPublicAccess: boolean; intendedPublic: boolean; statements: St[] };

    function bucketVerdict(b: Bucket): string {
      const open = b.statements.filter((s) => s.Effect === "Allow" && s.Principal === "*");
      if (b.blockPublicAccess || !open.length) return "yopiq";
      if (b.intendedPublic) return "ataylab-ochiq";
      const narrowedByIp = (s: St) => Object.values(s.Condition ?? {}).some((keys) => "aws:SourceIp" in keys);
      return open.every(narrowedByIp) ? "tekshirish" : "ochiq";
    }

    console.log(bucketVerdict({ blockPublicAccess: false, intendedPublic: false,
      statements: [{ Effect: "Allow", Principal: "*", Condition: { Bool: { "aws:SecureTransport": "true" } } }] }));
  solutionNotes: |
    - BPA eng oldin: yoqilgan bo'lsa ochiq policy ta'sir qilmaydi (lekin policy baribir tozalanadi).
    - Shart borligi o'z-o'zidan cheklov emas: faqat kimdan kelayotganini toraytiradigan shart hisobga olinadi.
    - `aws:SourceIp` bo'lsa ham, keng diapazon (masalan /1) ochiq hisoblanadi: shuning uchun natija "tekshirish".
    - `every` ishlatiladi: bitta cheklanmagan statement yetarli ochiqlik beradi.
    - Model faqat bucket policy'ni ko'radi; ACL va access point policy ham tekshiriladi.
  checklist:
    - "BPA yoqilgan bo'lsa yopiq"
    - "TLS sharti ochiqlikni yo'qotmaydi"
    - "ataylab ochiq bucket alohida"
    - "IP sharti tekshirish talab qiladi"
---

## Muammo

Zaxira nusxalari bucket'i "faqat ichki" deb yaratilgan. Kimdir uni hamkorga fayl berish uchun vaqtincha ochgan va policy'da "xavfsizlik uchun HTTPS majburiy" degan shart qoldirgan. Yillar o'tdi, hamkorlik tugadi, policy qoldi. Kompaniya xodimi "shartimiz bor" deb ishonadi.

Ayni paytda `reports-web` instance'ining security group'ida SSH porti butun internetga ochiq: kimdir bir marta uydan ulanish uchun qo'shgan. Ikkalasi ham sozlama xatosi, zaiflik emas. Skaner ko'pincha ikkinchisini ko'radi, birinchisini esa faqat konfiguratsiyani o'qigan auditor topadi.

Pentester uchun savol aniq: qaysi ma'lumot yoki xizmat kutilmagan tomonga ochiq, buni qanday ta'sirsiz isbotlayman va mijoz buni qanday aniqlaydi.

## Asosiy g'oya

### S3'da ochiq kirish qayerdan keladi

Ochiqlik bir necha joydan berilishi mumkin: bucket policy, ACL, access point policy. Sukut bo'yicha yangi bucket, access point va obyektlar ochiq emas, lekin egasi ularni ochib qo'yishi mumkin. Uning ustidan **S3 Block Public Access** (BPA) turadi: policy va ACL'dan qat'i nazar ochiqlikni bekor qiladi. To'rtta sozlamasi bor:

| Sozlama | Nima qiladi |
|---|---|
| `BlockPublicAcls` | Ochiq ACL yozadigan so'rovlarni rad etadi |
| `IgnorePublicAcls` | Mavjud ochiq ACL'larni e'tiborsiz qoldiradi |
| `BlockPublicPolicy` | Ochiq bucket policy yozilishini rad etadi |
| `RestrictPublicBuckets` | Ochiq policy'li bucket'ga kirishni akkaunt ichidagi vakolatli userlar va AWS servislariga cheklaydi |

Sozlamalar organization, akkaunt, access point va bucket darajasida qo'yiladi va S3 eng cheklovchi kombinatsiyani qo'llaydi. AWS tavsiyasi: akkaunt darajasida to'rtalasini yoqish. BPA yoqilganda mavjud policy o'zgarmaydi: keyinroq BPA o'chirilsa, ochiqlik qaytadi. Shuning uchun BPA va policy ikkalasi ham tozalanadi.

S3 "public" policy'ni keng ta'riflaydi: policy sukut bo'yicha ochiq deb qabul qilinadi va faqat ruxsat aniq qiymatli principal, CIDR yoki boshqa toraytiruvchi shartlarga bog'langan bo'lsagina ochiq emas deb topiladi. `0.0.0.0/1` kabi juda keng IP sharti ham ochiq hisoblanadi.

### Tarmoq: security group

Security group instance oldidagi stateful filtr: faqat ruxsat qoidalari bor (deny yo'q), yangi guruhda kiruvchi qoida yo'q, chiquvchi sukut bo'yicha ochiq. Javob trafigi avtomatik o'tadi. Audit savollari:

1. Manba `0.0.0.0/0` (yoki `::/0`) va port boshqaruv yoki baza xizmatimi (22, 3389, 5432, 3306, 6379)?
2. Qoida kimga kerak va uning egasi bormi?
3. Chiquvchi trafik cheklanganmi (ma'lumot chiqib ketishiga qarshi)?

Ochiq 80 va 443 web server uchun kutilgan holat, lekin boshqaruv porti uchun manbani VPN blokiga cheklash yoki kiruvchi portsiz usul (AWS Systems Manager Session Manager) ishlatiladi. IPv6 qoidalarini unutmang: `0.0.0.0/0` yopilsa ham `::/0` qolishi mumkin.

## Chuqurroq: baholash, loglar va ta'sirsiz tasdiqlash

### Resource policy baholash va imzosiz so'rov

Imzosiz so'rov (anonim) identity policy'ga ega emas: faqat resource policy va BPA hal qiladi. SCP ham anonim so'rovga qo'llanmaydi: uni faqat o'z akkauntingizdagi principal'lar uchun chegara deb o'ylang. Autentifikatsiyalangan boshqa akkaunt uchun `Principal: "*"` ham ochiqlik. Policy'da shart bo'lsa, savolni to'g'ri qo'ying: bu shart **kim** yuborayotganini toraytiradimi (`aws:PrincipalOrgID`, `aws:SourceIp`, `aws:SourceArn`) yoki faqat **qanday** yuborayotganini (`aws:SecureTransport`)?

### Data event va ko'rinish

S3 obyekt darajasidagi amallar (`GetObject`, `ListObjects`, `PutObject` va boshqalar) CloudTrail'da data event: sukut bo'yicha yozilmaydi va Event history'da ko'rinmaydi, qo'shimcha haq ham talab qiladi. Bucket sozlamasini o'zgartiradigan amallar (`PutBucketPolicy`, `DeleteBucketPolicy`, `PutBucketPublicAccessBlock`, akkaunt darajasida `PutAccountPublicAccessBlock`) esa management event. Demak data event'siz akkauntda siz "bucket kim tomonidan ochilgan"ni bilasiz, lekin "undan nima o'qilgan"ni bilmasligingiz mumkin. Bu topilmani hisobotga alohida yozing: sizish hajmini keyinchalik o'lchash imkoni yo'q.

### Ta'sirsiz tasdiqlash chegarasi

Kelishilgan qoida: ochiqlikni imzosiz list yoki mavjudlik so'rovi bilan isbotlang, obyekt mazmunini o'qimang, yozmang, o'chirmang. Fayl nomlaridan shaxsiy ma'lumot borligi ko'rinsa (masalan `exports/drivers.csv`), darhol aloqa kanaliga xabar bering va 8-darsdagi ma'lumotlar tartibiga amal qiling. Ochiq bucket ustiga "takeover" yoki yozish sinovi AWS siyosati va RoE chegarasidan chiqadi (65-dars).

### Ataylab ochiq resurslar

Web sayt uchun logo va CSS turadigan bucket ochiq bo'lishi mumkin. Bu topilma emas, lekin "tasdiqlang" deb yoziladi: egasi bormi, ichida faqat ochiq material bormi, yozish ruxsati yopiqmi. Aks holda har ochiq resursni kritik qilish hisobot ishonchini yo'qotadi.

### Tekshirish tartibi

Katta akkauntda avval inventar (bucket, security group, egasi), keyin sezgirlik (ma'lumot turi), so'ng ochiqlik. Prioritet: ochiqlik x ma'lumot sezgirligi x aniqlash imkoni. Bucket'larning o'nlab bo'lishi IaC'da BPA'ni majburlash va akkaunt darajasida yoqishni tavsiya qilishning sababi.

### Topilmani egasi bilan bog'lash

Ochiq resurs topilgach, eng ko'p vaqt "bu kimniki" degan savolga ketadi. Hisobotga resursni yaratgan yoki oxirgi o'zgartirgan principal va sanani qo'shing: management event'lar (`PutBucketPolicy`, `AuthorizeSecurityGroupIngress`) buni ko'rsatadi, lekin Event history faqat 90 kunni qamraydi. Teg (`owner`, `env`, `data-class`) bo'lsa, u ham dalil. Egasi topilmagan ochiq resurs alohida tashkiliy topilma: unga hech kim javob bermaydi va u yillab qoladi.

### Shifrlash ochiqlikni yopmaydi

Mijozlar ko'pincha "bucket shifrlangan" deb javob beradi. Server tomonidagi shifrlash diskdagi ma'lumotni himoya qiladi, lekin ruxsati bor so'rovga S3 ma'lumotni ochib beradi. Ochiq policy'li bucket'da anonim o'qish shu sababli ishlayveradi (KMS kaliti bilan shifrlangan obyektlarda kalit policy'si qo'shimcha to'siq bo'lishi mumkin, uni alohida tekshiring). Shifrlash boshqa risklarni kamaytiradi va ochiqlik topilmasining tuzatmasi sifatida yozilmaydi.

### Zaxira nusxalari alohida sezgir

Zaxira bucket'i ko'pincha asosiy bazadan ham nozik: unda butun jadvallar, eski parol hash'lari va o'chirilgan yozuvlar bo'ladi. Audit savollari: kim o'qiy oladi, kim o'chira oladi (ransomware holati), versiyalash va o'chirishdan himoya bormi, va tiklash sinab ko'rilganmi. Bular ochiqlikdan keyingi qatlam, lekin mijoz uchun bir xil ahamiyatga ega.

### Tarmoq qoidasini kontekst bilan o'qish

Security group qoidasi o'zi hali ochiqlik emas: paket yetib borishi uchun instance'da public manzil, subnet'da internet gateway'ga yo'l va network ACL ruxsati ham kerak. Auditda ikki xil natija ajratiladi. **Hozir yetib boriladi:** qoida ochiq va yo'l mavjud (laboratoriyada `reports-web` public manzilga ega). **Yashirin risk:** qoida ochiq, lekin hozir yo'l yo'q; bitta o'zgarish bilan ochiladi. Ikkalasi ham tavsiyaga kiradi, lekin prioritet har xil. Tashqi skan natijasi (3-modul) va konfiguratsiya tahlili bir-birini tekshiradi: skan filtrlangan deb ko'rsatsa ham, qoida boshqa manbadan ochiq bo'lishi mumkin.

## Misol: ochiqlikni tekshirish va tuzatish

> **Ta'lim maqsadida.** Bu imzosiz S3 so'rovlari va ro'yxat tekshiruvi faqat kursning o'ylab topilgan akkauntida ko'rsatilgan; real tizimda faqat egasining yozma ruxsati va kelishilgan scope bilan bajaring. Ruxsatsiz bajarish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

Uch bucket'ni imzosiz so'rov bilan tekshiramiz. Model obyekt mazmunini qaytarmaydi, faqat ro'yxatni.

```pt run
const lab = pt.lab();
for (const b of lab.cloud.world.buckets) {
  const r = lab.cloud.anonymous(b.name, "list");
  console.log(b.name.padEnd(24), r.ok ? "OCHIQ " : "yopiq ", "BPA:", b.blockPublicAccess, r.objects.length, "obyekt");
}
const st = lab.cloud.world.buckets[1].policy.Statement[0];
console.log(st.Sid, JSON.stringify(st.Condition));
```

```text
avtopark-public-assets   yopiq  BPA: false 0 obyekt
avtopark-backups         OCHIQ  BPA: false 2 obyekt
avtopark-telemetry       yopiq  BPA: true 0 obyekt
FaqatTLS {"Bool":{"aws:SecureTransport":"true"}}
```

`avtopark-public-assets` ataylab ochiq bo'lishi kerak, lekin imzosiz list ruxsati yo'q (faqat obyekt o'qish), shuning uchun list yopiq. `avtopark-backups` esa list'ga ham javob beradi: policy nomi `FaqatTLS`, u faqat TLS'ni talab qiladi. `avtopark-telemetry` BPA bilan yopilgan.

Endi himoyachi ko'zi bilan: shu so'rovlar va ichki user'ning o'qishi jurnalda qanday ko'rinadi?

```pt run
const lab = pt.lab();
lab.cloud.anonymous("avtopark-backups", "list");
lab.cloud.anonymous("avtopark-backups", "get");
console.log("trail yozib olgan:", lab.cloud.cloudtrail().length);
for (const d of lab.cloud.cloudtrail({ all: true }))
  console.log(d.eventName, d.userIdentity.accountId ?? d.userIdentity.type, d.requestParameters.bucketName, "recorded:", d.recorded);
```

```text
trail yozib olgan: 0
ListObjects anonymous avtopark-backups recorded: false
GetObject anonymous avtopark-backups recorded: false
```

Ikkala so'rov bo'lib o'tdi, lekin trail hech narsa yozmadi: data event'lar o'chiq (`recorded: false`). Model barcha hodisalarni ko'rsata oladi, haqiqiy akkauntda esa yozilmagan narsa yo'q. Mana shu sabab topilmalar ro'yxatida data event'lar ham bor.

Tarmoq va storage topilmalarini yig'ib, tuzatib, qayta tekshiramiz.

```pt run
const lab = pt.lab();
const pick = () => lab.cloud.findings().filter((f) => ["storage", "network", "logging"].includes(f.category));
for (const f of pick()) console.log("oldin:", f.severity, f.title);
const w = lab.cloud.world;
w.buckets[1].blockPublicAccess = true;
w.buckets[1].policy = undefined;
w.securityGroups[0].ingress = w.securityGroups[0].ingress.filter((r) => r.port !== 22);
w.trail.dataEvents = true;
console.log("keyin:", pick().map((f) => f.title).join(" | "));
console.log("backups list:", lab.cloud.anonymous("avtopark-backups").ok);
console.log("trail endi:", lab.cloud.cloudtrail().filter((d) => d.eventName === "ListObjects").length);
```

```text
oldin: info Ataylab ochiq bucket (tasdiqlang)
oldin: critical Bucket hamma uchun ochiq
oldin: high 22-port butun internetga ochiq
oldin: low CloudTrail log fayl yaxlitligi tekshiruvi o'chiq
oldin: medium S3 data event'lar yozilmaydi
keyin: Ataylab ochiq bucket (tasdiqlang) | CloudTrail log fayl yaxlitligi tekshiruvi o'chiq
backups list: false
trail endi: 1
```

Tuzatishdan keyin ataylab ochiq bucket va log fayl yaxlitligi qoldi (ikkinchisi alohida chora). Retest uch narsani ko'rsatadi: topilma yo'qoldi, imzosiz so'rov rad etildi, keyingi o'qish urinishi jurnalga tushadi. Uchinchisi himoya emas, ko'rinish: undan alohida alert kerak. Real akkauntda bu o'zgarishlarni egasi qiladi:

```bash
# Tizim egasi: ochiqlikni yopish va tekshirish
aws s3api put-public-access-block --bucket <bucket> --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api get-bucket-policy-status --bucket <bucket>
aws ec2 describe-security-groups --filters Name=ip-permission.cidr,Values=0.0.0.0/0
```

### Mashq: bucket holati

Policy'ni o'qib to'rt holatdan birini qaytaring. Starter har qanday shartni cheklov deb hisoblaydi.

```pt run
type St = { Effect: "Allow" | "Deny"; Principal?: string; Condition?: Record<string, Record<string, string>> };
type Bucket = { blockPublicAccess: boolean; intendedPublic: boolean; statements: St[] };

function bucketVerdict(b: Bucket): string {
  // TODO: Condition borligi kirishni cheklaydi degan xato taxmin
  const open = b.statements.filter((s) => s.Effect === "Allow" && s.Principal === "*" && !s.Condition);
  return open.length ? "ochiq" : "yopiq";
}

console.log(bucketVerdict({ blockPublicAccess: false, intendedPublic: false,
  statements: [{ Effect: "Allow", Principal: "*", Condition: { Bool: { "aws:SecureTransport": "true" } } }] }));
```

```pt test
const open = { Effect: "Allow" as const, Principal: "*" };
const tls = { ...open, Condition: { Bool: { "aws:SecureTransport": "true" } } };
const ip = { ...open, Condition: { IpAddress: { "aws:SourceIp": "198.51.100.0/24" } } };
const mk = (statements: object[], bpa = false, intended = false) => ({ blockPublicAccess: bpa, intendedPublic: intended, statements: statements as any });
check("TLS sharti ochiqlikni yo'qotmaydi", () => bucketVerdict(mk([tls])) === "ochiq");
check("BPA yoqilgan bo'lsa yopiq", () => bucketVerdict(mk([open], true)) === "yopiq");
check("ataylab ochiq alohida", () => bucketVerdict(mk([open], false, true)) === "ataylab-ochiq");
check("faqat IP sharti: tekshirish", () => bucketVerdict(mk([ip])) === "tekshirish");
check("bitta shartsiz statement yetadi", () => bucketVerdict(mk([ip, open])) === "ochiq");
check("faqat Deny bo'lsa yopiq", () => bucketVerdict(mk([{ Effect: "Deny", Principal: "*" }])) === "yopiq");
```

## Qachon qo'llamaslik kerak

**Obyekt mazmunini yuklab olmang.** Ro'yxat ruxsatni isbotlaydi. Zaxira dump'ini yuklab olish shaxsga doir ma'lumotni sizning mashinangizga ko'chiradi va 2, 8-darslardagi majburiyatlarni keltiradi.

**Tasodifiy bucket nomlarini sinamang.** Bucket nomlari global va boshqaniki bo'lishi mumkin. Faqat mijoz inventari va scope'dagi nomlar tekshiriladi; nom taxmin qilib ro'yxat yuritish begona akkauntga so'rov yuborishdir.

**Yozish bilan sinamang.** "Yozish mumkinmi" savoliga policy tahlili javob beradi (66-dars). Test obyekt yuklash, uni unutish va sayt fayllarini almashtirib qo'yish xavfi katta.

**Skan natijasini konfiguratsiya auditi o'rniga qo'ymang.** Port ochiqligi security group qoidasini ko'rsatadi, lekin ichki manbadan ochiq, IPv6 yoki vaqtincha to'xtatilgan instance qoidalari ko'rinmaydi.

**BPA'ni "hammasi hal" deb o'ylamang.** IAM identity policy orqali berilgan kirish BPA'ga tushmaydi: bu ochiqlik emas, ortiqcha ruxsat muammosi.

## Himoyachi nuqtai nazaridan

Profilaktika: akkaunt va organization darajasida BPA, ochiq resurs uchun alohida, egasi yozilgan istisno ro'yxati, IaC'da security group'ni kod sifatida ko'rib chiqish, boshqaruv portlari o'rniga Session Manager. Aniqlash: `PutBucketPolicy`, `DeleteBucketPolicy`, `PutBucketPublicAccessBlock`, `PutAccountPublicAccessBlock`, `AuthorizeSecurityGroupIngress` kabi management event'larga alert; nozik bucket'larda data event va anonim `userIdentity`li so'rovlarga qoida; IAM Access Analyzer for S3 ochiq va tashqi akkauntga ulashilgan bucket'larni topadi. ATT&CK'da cloud storage'dan ma'lumot olish T1530 (Data from Cloud Storage); kamaytirish choralari ruxsatlarni muntazam audit qilish, shifrlash va kirishni manba bo'yicha cheklash.

Hisobotda har topilma: resurs, ochiqlik manbasi (policy satri yoki qoida), ta'sirsiz tasdiqlash natijasi, ma'lumot turi, jurnalda nima ko'rindi va tavsiya egasi bilan. Keyingi dars konteyner sozlamalariga o'tadi.

## Xulosa

- Ochiqlik policy, ACL va access point'dan keladi; BPA eng cheklovchi kombinatsiyani qo'llaydi, policy esa alohida tozalanadi.
- Shart kim yuborayotganini toraytirmasa (TLS sharti kabi), ruxsat ochiq qoladi.
- Security group'da internetga ochiq boshqaruv porti topilma; web porti vazifaga qarab baholanadi.
- Data event yoqilmasa obyekt o'qilishi ko'rinmaydi: buni alohida topilma qiling.
- Tasdiqlash ro'yxat darajasida, mazmunsiz va yozmasdan.
