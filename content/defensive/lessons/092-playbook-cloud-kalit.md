---
n: 92
slug: playbook-cloud-kalit
title: "Playbook: sizgan cloud kaliti"
summary: "Sizgan uzoq muddatli access key uchun tartib: chaqiruvlarni saqlash, kalitni Inactive qilish, u yaratgan kalit va resurslarni topish, vaqtinchalik sessiyalarni rad etish, tozalash va manbani yopish. Nega kalitni o'chirish yoki Inactive qilish vaqtinchalik sessiyalarni o'ldirmaydi. Laboratoriyada sintetik CloudTrail izidan kalit inventari tuziladi."
duration: 50
sources:
  - id: aws-ir-guide
    note: "AWS muhitida hodisaga javob berish asoslari: tushunchalar, tayyorgarlik va foydali imkoniyatlar (umumiy ko'rinish)"
  - id: aws-revoke-sessions
    note: "Rol sessiyalarini vaqt bo'yicha bekor qilish: aws:TokenIssueTime, AWSRevokeOlderSessions, cheklovlar"
  - id: aws-cloudtrail-userid
    note: "userIdentity elementi: accessKeyId, vaqtinchalik credential maydonlari"
  - id: aws-compromised-key
    note: "Ochiq qolgan kalitni almashtirish: yangi kalit, eskisini deactivate qilish, darhol o'chirmaslik"
quiz:
  - q: "Sizgan kalit `Inactive` qilindi. Hujumchi undan oldin shu kalit bilan vaqtinchalik sessiya olgan. Nima bo'ladi?"
    options:
      - "Sessiya kalit bilan birga darhol bekor bo'ladi"
      - "Sessiya muddati tugaguncha ishlashi mumkin, uni alohida rad etish kerak"
      - "Sessiya o'qishni davom ettiradi, lekin yozish chaqiruvlari shu zahoti rad etiladi"
      - "Sessiya keyingi chaqiruvda ota kalit holatini tekshiradi va rad etiladi"
    answer: 1
    explain: "AWS hujjatiga ko'ra vaqtinchalik credential muddati tugaguncha yaroqli; bekor qilish uchun foydalanuvchi yoki rol ruxsatlarini o'zgartirish yoki rol sessiyalarini vaqt bo'yicha rad etish kerak."
  - q: "`aws:TokenIssueTime` sharti bilan eski rol sessiyalari rad etildi. Hujumchida hali faol uzoq muddatli kalit bor va u shu rolni qayta oladi. Xulosa?"
    options:
      - "Yangi sessiya ham rad etiladi, chunki siyosat shu rolga biriktirilgan"
      - "Rol himoyalangan: `Deny` turgan ekan, hujumchi uni qayta ololmaydi"
      - "Yangi sessiya o'tadi, shuning uchun manba kaliti yopiladi"
      - "Yangi sessiya faqat MFA bilan o'tadi: kalitning o'zi yetmaydi"
    answer: 2
    explain: "Deny faqat ko'rsatilgan vaqtdan oldin berilgan sessiyalarga qo'llanadi. Kalit ochiq qolsa, hujumchi yangisini oladi."
  - q: "Nega kalitni darhol o'chirmay, avval `Inactive` qilinadi?"
    options:
      - "`Inactive` qaytariladi: qonuniy ilova to'xtasa, tiklasa bo'ladi"
      - "AWS kalitni 24 soatgacha o'chirtirmaydi"
      - "`Inactive` kalit o'qish chaqiruvlarini qabul qiladi, shuning uchun tekshiruv davom etadi"
      - "O'chirilsa, eski loglar ham o'chadi"
    answer: 0
    explain: "AWS ham eski kalitni darhol o'chirmaslikni tavsiya qiladi. Buzilgan kalitda kutish uzoq bo'lmaydi, lekin qaytish yo'li bor."
  - q: "CloudTrail'da `userIdentity.accessKeyId` `ASIA` bilan boshlanadi. Bu nimani bildiradi?"
    options:
      - "Uzoq muddatli IAM foydalanuvchi kaliti"
      - "Root foydalanuvchining kaliti bilan imzolangan so'rov, shuning uchun u eng xavfli turdagi hodisa"
      - "Kalit sizgan va begona qo'lda ekani"
      - "Vaqtinchalik (STS) credential bilan imzolangan so'rov"
    answer: 3
    explain: "AKIA uzoq muddatli, ASIA vaqtinchalik. Prefiksning o'zi sizganlikni ko'rsatmaydi."
  - q: "Playbook'da `newkeys` qadami nimaga kerak?"
    options:
      - "Sizgan kalitni ishlatadigan ilovalarga yangi kalit tarqatib, sozlamasini yangilash uchun"
      - "Hujumchi yaratgan yangi kalit yoki foydalanuvchini topish uchun"
      - "Hisob-kitobdagi qo'shimcha to'lovni hisoblash uchun"
      - "Yangi kalit CloudTrail'ga yozilishini tekshirish uchun"
    answer: 1
    explain: "Cloud'da persistence ko'pincha yangi kalit, foydalanuvchi yoki rol shaklida bo'ladi."
task:
  title: "Sizgan kalit inventari"
  prompt: |
    `keyInventory(events, keyId)` funksiyasini yozing. U faqat `data.userIdentity.accessKeyId` shu `keyId` bo'lgan CloudTrail hodisalaridan qaytaradi:

    - `sources`: `data.sourceIPAddress` qiymatlari (takrorsiz, saralangan);
    - `created`: `CreateAccessKey` yoki `CreateUser` hodisalaridagi `data.requestParameters.userName` (takrorsiz, saralangan);
    - `reads`: `GetObject` hodisalari soni.
  lang: ts
  starter: |
    function keyInventory(events: any[], keyId: string) {
      // TODO: hozir hamma hodisa hisoblanadi
      return { sources: events.map((e) => e.data.sourceIPAddress), created: [], reads: 0 };
    }

    const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["cloud-key"] });
    const out = keyInventory(d.of("cloudtrail").filter((e) => d.malicious(e)), "AKIAIOSFODNN7EXAMPLE");
    console.log(out.sources.length, out.created, out.reads);
  solution: |
    function keyInventory(events: any[], keyId: string) {
      const mine = events.filter((e) => e.data.userIdentity?.accessKeyId === keyId);
      const uniq = (xs: string[]) => [...new Set(xs)].sort();
      return {
        sources: uniq(mine.map((e) => e.data.sourceIPAddress)),
        created: uniq(mine.filter((e) => e.data.eventName === "CreateAccessKey" || e.data.eventName === "CreateUser").map((e) => e.data.requestParameters.userName)),
        reads: mine.filter((e) => e.data.eventName === "GetObject").length,
      };
    }

    const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["cloud-key"] });
    console.log(keyInventory(d.of("cloudtrail").filter((e) => d.malicious(e)), "AKIAIOSFODNN7EXAMPLE"));
  solutionNotes: |
    - Kalit bo'yicha filtr: foydalanuvchi nomi bo'yicha emas, chunki bitta foydalanuvchida ikki kalit bo'lishi mumkin.
    - Yaratilgan obyektlar keyingi aylanada o'zlari kalit sifatida tekshiriladi.
    - `reads` faqat data event yoqilgan bo'lsa to'liq; bo'lmasa nol ham xavfsizlik degani emas.
  checklist:
    - "Faqat berilgan kalit hodisalari"
    - "Manbalar va yaratilganlar takrorsiz"
    - "Ikkala yaratish hodisasi hisobga olinadi"
    - "GetObject soni"
---

## Muammo

Kechqurun 16:00 da `ci-deployer` kaliti noma'lum manzildan `GetCallerIdentity` chaqiradi, keyin ro'yxatlar, keyin yangi access key va o'nlab `GetObject`. Kimdir kalitni o'chirib tashlashni taklif qiladi. Ikki kun o'tib ma'lum bo'ladiki, `zaxira-admin` nomli foydalanuvchi uchun yaratilgan kalit hali ishlayapti va build tizimi esa o'chirilgan kalit sababli ikki kun to'xtab turibdi.

Cloud kaliti parol emas: u MFA so'ramasligi mumkin, internetdan istalgan joydan ishlaydi va u bilan yangi kalit, rol va resurs yaratish mumkin. Javob **sizgan kalitni yopish** bilan birga, u yaratgan hamma narsani topishni ham qamraydi.

## Asosiy g'oya

AWS'da ikki turdagi credential ajratiladi. Uzoq muddatli IAM foydalanuvchi kaliti `AKIA` bilan boshlanadi, AWS STS bergan **vaqtinchalik credential** `ASIA` bilan. CloudTrail'da `userIdentity.accessKeyId` so'rovni imzolagan kalitni ko'rsatadi, `userIdentity.type` esa kim ekanini (`IAMUser`, `AssumedRole` va boshqalar). Vaqtinchalik credential muddat tugaguncha yaroqli va AWS hujjatiga ko'ra uzoq muddatli kalitdan alohida hisoblanadi.

Kurs playbook'i (`soc.ir.playbooks.cloudKey`):

| Qadam | Mazmun | Bog'liqlik |
|---|---|---|
| `scope` | kalit bilan qilingan chaqiruvlarni saqlash | yo'q |
| `deactivate` | kalitni `Inactive` qilish (tasdiq) | `scope` |
| `newkeys` | u yaratgan kalit, foydalanuvchi, rol va resurslarni topish | `scope` |
| `sessions` | vaqtinchalik sessiyalarni bekor qilish | `deactivate` |
| `cleanup` | yaratilgan narsalarni o'chirish (tasdiq) | `newkeys`, `sessions` |
| `rotate` | yangi kalitni xavfsiz joyga qo'yish, eskisini o'chirish | `deactivate` |
| `source` | kalit qayerdan sizganini topib yopish | `scope` |

`scope` birinchi, chunki keyingi qadamlar holatni o'zgartiradi. Lekin u soatlab cho'zilmasligi kerak: ma'lum chaqiruvlar eksport qilinishi yetarli, keyin darhol `deactivate`.

## Chuqurroq: nima nimani bekor qiladi

### Inactive va o'chirish

`aws iam update-access-key` kalitni `Inactive` holatiga o'tkazadi: shu kalit bilan yangi so'rovlar rad etiladi, va kerak bo'lsa qaytarib yoqish mumkin. AWS kalit almashtirish tartibida eskisini darhol o'chirmaslikni, avval `Inactive` qilib, hech narsa to'xtamaganini tekshirishni tavsiya qiladi. Hodisada tartib shu: `Inactive`, tekshirish, keyin o'chirish. `aws iam get-access-key-last-used` kalit oxirgi marta qachon va qaysi xizmatda ishlatilganini ko'rsatadi.

```bash
aws iam list-access-keys --user-name ci-deployer
aws iam get-access-key-last-used --access-key-id AKIAIOSFODNN7EXAMPLE
aws iam update-access-key --user-name ci-deployer --access-key-id AKIAIOSFODNN7EXAMPLE --status Inactive
```

### Tasdiq va tezlik

`deactivate` tasdiq talab qiladi, chunki qonuniy tizim to'xtashi mumkin. Lekin tasdiq sekin bo'lsa, hujumchi ishlashda davom etadi. Oldindan kelishing: qaysi belgilar (noma'lum manzildan yangi kalit yaratish, ommaviy o'qish) bo'lsa tahlilchi tasdiqsiz `Inactive` qiladi va darhol egasiga xabar beradi, qaysi holatda egasini kutadi. Har kalit uchun to'xtash narxi oldindan yozilgan bo'lsa, qaror daqiqalarda chiqadi.

### Vaqtinchalik sessiyalar

Kalitni yopish u orqali avval olingan vaqtinchalik credentialni o'ldirmaydi. AWS ikkita narsani aytadi: vaqtinchalik credential muddati tugaguncha yaroqli, va ruxsatlar har so'rovda qayta baholanadi. Demak foydalanuvchi yoki rol ruxsatlariga `Deny` qo'yish mavjud sessiyani ham to'xtatadi.

Rol uchun IAM konsolidagi "revoke sessions" amali `AWSRevokeOlderSessions` nomli ichki siyosat qo'shadi: `aws:TokenIssueTime` ko'rsatilgan vaqtdan oldin bo'lsa, hamma ruxsat rad etiladi. E'tibor beriladigan cheklovlar:

- siyosat shu rolni olgan **barcha** foydalanuvchi va ilovalarga ta'sir qiladi, ular qayta autentifikatsiya qiladi;
- shu vaqtdan **keyin** olingan sessiyaga qo'llanmaydi, shuning uchun manba kaliti yoki ishonch siyosati avval yopiladi;
- service-linked rol sessiyasini bu yo'l bilan bekor qilib bo'lmaydi;
- IAM Identity Center permission set'idan yaratilgan rolni IAM'da tahrirlab bo'lmaydi, u yerda bekor qilish boshqa yo'l bilan.

Root foydalanuvchi nomidan `GetSessionToken` bilan olingan sessiyaning ruxsatini o'zgartirib bo'lmaydi: AWS shu sabab root'dan vaqtinchalik credential olmaslikni maslahat beradi.

### Yaratilgan narsalar

Qidiring: `CreateAccessKey`, `CreateUser`, `CreateRole`, ishonch siyosatini o'zgartirish, siyosat biriktirish, login profili, Lambda va instance yaratish, saqlash bucket'i siyosatini o'zgartirish, barcha region'larda. Hujumchi e'tibor kam region'ni tanlashi mumkin. Har topilgan yangi credential uchun inventar takrorlanadi: u ham `scope` ga kiradi.

### Ma'lumot ta'siri

`GetObject` kabi data event'lar standart trail'da yozilmaydi: ularni alohida yoqish kerak (18-dars). Yoqilmagan bo'lsa, "o'qilmagan" deb yozib bo'lmaydi, faqat "bu manba yo'q" deb yoziladi. `ListSecrets` sirlar ro'yxatini ko'rsatadi, qiymatini emas; lekin keyin `GetSecretValue` bo'lganini alohida qidiring.

### Kalit qayerdan sizgan

Manba yopilmasa, yangi kalit ham sizadi. Tipik joylar: kod repozitoriyasi, CI o'zgaruvchilari va loglari, konteyner image, noutbukdagi konfiguratsiya fayli, buzilgan server. Uzoq muddatli kalit o'rniga rol va qisqa muddatli credential ishlatish eng katta yaxshilanish.

### CloudTrail'ni o'qishda uch savol

Birinchisi: **kim imzoladi**. `userIdentity.type` va `accessKeyId` birga qaraladi. `AssumedRole` hodisasida `sessionContext.sessionIssuer` qaysi roldan olingani ko'rsatadi, ya'ni zanjirni orqaga kuzatasiz: rolni kim oldi, u qaysi kalit bilan kirgan edi. Sizgan kalit bilan olingan har sessiya ham qamrovga kiradi.

Ikkinchisi: **qayerdan**. `sourceIPAddress` va `userAgent` rasmiy CI manzillari va vositalari bilan solishtiriladi. Ikkalasi ham o'zgarishi mumkin, shuning uchun ular yakka dalil emas: vaqt, amal ketma-ketligi va natija birga baholanadi.

Uchinchisi: **natija**. `errorCode` bor chaqiruv muvaffaqiyatsiz: u hujumchi nima qilmoqchi bo'lganini ko'rsatadi, lekin nima qilganini emas. Muvaffaqiyatli chaqiruvlar ichida o'zgarish kiritganlari alohida ro'yxatga olinadi. Ko'p `AccessDenied` - ruxsatlarni sinash belgisi (69-dars).

### Narx va xabardorlik

Cloud'da sizgan kalit hisob-kitobga ham tegadi: ruxsatsiz yaratilgan resurslar pul yeydi. Shuning uchun inventarga xarajat va limit o'zgarishlari ham kiradi, barcha region'lar tekshiriladi va moliya xabardor qilinadi. Provayderdan xavfsizlik ogohlantirishi kelgan bo'lsa (masalan ochiq qolgan kalit haqida), uni hodisa kartasiga biriktiring va provayder so'ragan amallarni bajarib javob bering. Shaxsga doir ma'lumot bor bucket o'qilgan bo'lsa, 88-darsdagi xabar berish qarori alohida qabul qilinadi.

## Misol: CloudTrail'dan inventar

> **Ta'lim maqsadida.** Sizgan cloud kaliti bilan qilingan chaqiruvlar bu yerda faqat himoyachi ko'radigan sintetik log sifatida berilgan. Bunday kalitdan ruxsatsiz foydalanish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). Batafsil: 2-dars.

```soc run
const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["cloud-key"] });
const ev = d.of("cloudtrail").filter((e) => e.data.userIdentity.accessKeyId === "AKIAIOSFODNN7EXAMPLE" && e.src === "203.0.113.50");
soc.table(soc.q(ev, "stats count, min(time) as birinchi by data.eventName | sort birinchi").map((r) => ({ eventName: r["data.eventName"], soni: r.count, birinchi: soc.time.iso(soc.time.parse(r.birinchi)).slice(11, 19) })));
const k = ev.find((e) => e.data.eventName === "CreateAccessKey");
console.log("yangi kalit kimga:", k.data.requestParameters.userName);
```

```text
 eventName           | soni | birinchi
---------------------+------+----------
 GetCallerIdentity   | 1    | 16:00:00
 ListUsers           | 1    | 16:00:20
 ListRoles           | 1    | 16:00:23
 DescribeInstances   | 1    | 16:00:26
 ListBuckets         | 1    | 16:00:29
 GetAccountSummary   | 1    | 16:00:32
 ListSecrets         | 1    | 16:00:35
 DescribeDBInstances | 1    | 16:00:38
 CreateAccessKey     | 1    | 16:02:00
 GetObject           | 60   | 16:03:20
yangi kalit kimga: zaxira-admin
```

Tartib aniq: kim ekanini tekshirish, keng ro'yxatlash, yangi kalit, ommaviy o'qish. Yangi kalit `zaxira-admin` uchun yaratilgan: asosiy kalitni yopish bu kalitga ta'sir qilmaydi. Real CloudTrail'da muvaffaqiyatli `CreateAccessKey` hodisasining `responseElements` maydonida yangi kalitning identifikatori bo'ladi (maxfiy qismi emas): keyingi qidiruvni shu qiymatdan boshlang. Laboratoriya hodisasida `responseElements` yo'q, shuning uchun bu yerda identifikatorni IAM'dan `list-access-keys` bilan olish kerak bo'lardi.

Endi sessiyalar. Kichik model: rad etish sharti "sessiya bekor qilish vaqtidan oldin berilgan".

```soc run
const revokeAt = soc.time.parse("2026-03-03T16:30:00Z");
const sessions = [
  { nom: "hujumchi sessiyasi", issued: "2026-03-03T16:05:00Z" },
  { nom: "CI build", issued: "2026-03-03T16:10:00Z" },
  { nom: "kalit ochiq qolsa, yangisi", issued: "2026-03-03T16:40:00Z" },
];
for (const s of sessions) console.log(s.nom, soc.time.parse(s.issued) < revokeAt ? "RAD" : "o'tadi");
```

```text
hujumchi sessiyasi RAD
CI build RAD
kalit ochiq qolsa, yangisi o'tadi
```

Qonuniy CI ham rad etiladi: u yangi sessiya olishi kerak. Uchinchi qator eng muhim ogohlantirish: manba yopilmagan bo'lsa, bekor qilish befoyda.

Uchinchi blok playbook'ni ijro etadi va containment variantlarini solishtiradi.

```soc run
const pb = soc.ir.playbooks.cloudKey;
const r = soc.ir.run(pb, { incident: "INC-92", targets: ["ci-deployer"], approvals: ["deactivate"] });
console.log(r.log.map((l) => `${l.step}:${l.status}`).join(" "));
for (const ids of [["delete-key"], ["deactivate-key", "revoke-role-sessions"]]) {
  const c = soc.ir.contain(ids, ["key", "session"]);
  console.log(ids.join("+"), "yopilmagan:", c.missing.join() || "-", "qaytmas:", c.irreversible.join() || "-");
}
```

```text
scope:done deactivate:done newkeys:done sessions:done cleanup:waiting rotate:done source:done
delete-key yopilmagan: session qaytmas: delete-key
deactivate-key+revoke-role-sessions yopilmagan: - qaytmas: -
```

`cleanup` tasdiqni kutadi. Faqat kalitni o'chirish sessiyani yopmaydi va qaytarib bo'lmaydi; `Inactive` va rol sessiyalarini rad etish ikkala ehtiyojni yopadi.

### Mashq: sizgan kalit inventari

```soc run
function keyInventory(events: any[], keyId: string) {
  // TODO: hozir hamma hodisa hisoblanadi
  return { sources: events.map((e) => e.data.sourceIPAddress), created: [], reads: 0 };
}

const d = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["cloud-key"] });
const out = keyInventory(d.of("cloudtrail").filter((e) => d.malicious(e)), "AKIAIOSFODNN7EXAMPLE");
console.log(out.sources.length, out.created, out.reads);
```

```soc test
const E = (keyId, eventName, ip, userName) => ({ data: { eventName, sourceIPAddress: ip, userIdentity: { accessKeyId: keyId }, requestParameters: userName ? { userName } : null } });
const set = [E("K1", "CreateUser", "192.0.2.2", "b"), E("K1", "CreateAccessKey", "192.0.2.1", "b"), E("K1", "GetObject", "192.0.2.1"), E("K2", "CreateAccessKey", "192.0.2.9", "z"), E("K1", "CreateAccessKey", "192.0.2.2", "a")];
check("manbalar takrorsiz va saralangan", () => keyInventory(set, "K1").sources.join() === "192.0.2.1,192.0.2.2");
check("yaratilganlar ikki hodisadan", () => keyInventory(set, "K1").created.join() === "a,b");
check("boshqa kalit qo'shilmaydi", () => keyInventory(set, "K2").created.join() === "z" && keyInventory(set, "K2").reads === 0);
check("o'qishlar sanaladi", () => keyInventory(set, "K1").reads === 1);
check("laboratoriya izi", () => { const ds = soc.day({ date: "2026-03-03", seed: 5, scenarios: ["cloud-key"] }); const x = keyInventory(ds.of("cloudtrail").filter((e) => ds.malicious(e)), "AKIAIOSFODNN7EXAMPLE"); return x.reads === 60 && x.created.join() === "zaxira-admin" && x.sources.join() === "203.0.113.50"; });
```

### Tozalash va qaytish mezoni

`cleanup` eng ehtiyotli qadam. Hujumchi yaratgan resursni o'chirishdan oldin uning konfiguratsiyasi va loglarini saqlang: instance uchun disk snapshot, funksiya uchun kodi va sozlamasi, foydalanuvchi uchun biriktirilgan siyosatlar ro'yxati. O'chirilgandan keyin bu savollarga javob yo'q. Qaysi resurs hujumchiniki, qaysi biri jamoaniki ekanini teg, yaratgan kalit va vaqt birga ko'rsatadi; bittasi yetmaydi.

Hodisani yopishdan oldingi tekshiruv ro'yxati:

- eski kalit o'chirilgan, yangisi xavfsiz joyda va ilovalar ishlayapti;
- hujumchi yaratgan barcha identifikatorlar ro'yxati yopilgan, har biri uchun dalil saqlangan;
- rol ishonch siyosatlarida begona hisob yo'q;
- `AWSRevokeOlderSessions` va vaqtinchalik `Deny` siyosatlari ko'rib chiqilgan, keraksizlari olib tashlangan;
- sizish manbasi topilgan va yopilgan, yoki "aniqlanmadi" deb yozilgan;
- shu kalit bo'yicha alert kuzatuv davrida saqlanadi: o'chirilgan kalitdan urinish ham signal.

Oxirgi band foydali: `Inactive` kalit bilan kelgan so'rov hujumchi hali ham sinayotganini va qaysi manzildan sinayotganini ko'rsatadi.

### Bir misolda qarorlar ketma-ketligi

Laboratoriya izidagi holatni boshidan oxirigacha o'qing. 16:00 da noma'lum manzildan kim ekanini tekshirish chaqiruvi: buning o'zi zaif signal. 16:02 da yangi access key yaratildi: endi kutishga asos yo'q, chaqiruvlar eksport qilinadi va sizgan kalit `Inactive` qilinadi. Keyin `zaxira-admin` kalitlari ro'yxati olinadi, chunki hujumchining ikkinchi eshigi shu. U ham yopiladi va uning chaqiruvlari alohida inventar qilinadi. Shundan so'ng rol sessiyalari, o'qilgan obyektlar ro'yxati va ularda shaxsga doir ma'lumot bor-yo'qligi. Oxirida kalit qayerdan chiqqani: CI logi, repozitoriy yoki noutbuk. Har qadamning vaqti kartada turadi, shunda keyin "kalit yopilguncha qancha o'tdi" degan savolga aniq javob beriladi.

## Qachon qo'llamaslik kerak

**Tasdiqlanmagan shubhada ishlab turgan production kalitini o'chirmang.** Avval manbani tekshiring: rasmiy CI manzili o'zgargan bo'lishi mumkin. Ammo noma'lum manzildan yangi kalit yaratish kuzatilsa, kutish oqlanmaydi.

**Faqat kalitga qaramang.** Rol, ishonch siyosati, instance profile va tashqi hisobga berilgan ruxsatlar ham persistence bo'lishi mumkin.

**Katta `Deny` siyosatini ko'r qo'ymang.** U monitoring va tiklash rollariga ham tegishi mumkin. Avval qaysi ilovalar to'xtashini ko'ring va javobchi rol ishlab turganiga ishonch hosil qiling.

**Sirlarni logga yozmang.** Hodisa kartasiga kalitning to'liq maxfiy qismi hech qachon yozilmaydi, identifikator yetadi.

## Amalda nima qilish kerak

- CloudTrail barcha region'da va muhim bucket'larda data event yoqilgan bo'lsin, log alohida hisobda saqlansin;
- har uzoq muddatli kalit uchun egasi va ishlatadigan ilova yozilsin, shunda `deactivate` narxi ma'lum;
- yangi access key, foydalanuvchi va ishonch siyosati o'zgarishiga alert;
- playbook buyruqlarini sinov hisobida mashq qiling va javobchi rolni oldindan tayyorlang;
- iloji boricha uzoq muddatli kalitni rol bilan almashtiring.

## Xulosa

- Avval chaqiruvlarni saqlang, keyin kalitni `Inactive` qiling.
- Vaqtinchalik sessiya muddatigacha yashaydi: ruxsatlarni rad etish yoki `aws:TokenIssueTime` bilan bekor qilish kerak, manba yopilgan holda.
- Hujumchi yaratgan kalit, foydalanuvchi va resurslarni barcha region'da qidiring.
- Sizish manbasini yoping va data event yo'qligini "o'qilmagan" deb yozmang.
- Keyingi dars bu qadamlarni avtomatlashtirish va uning xavfi haqida.
