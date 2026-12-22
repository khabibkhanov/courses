---
n: 84
slug: c2-tushunchasi
title: "Command and control: tushuncha va tarmoq izlari"
summary: "Command and control (ATT&CK TA0011) himoyachi ko'zi bilan: aloqa kanali qaysi protokollarda yashirinadi, DNS, HTTPS va DoH qaysi jurnallarda ko'rinadi va qaysilarida ko'rinmaydi. Laboratoriyada sintetik oqim jurnalidan davriy va noyob manzilni topish, T1071.004 uchun DNS telemetriyasini yig'ish, qoida yozish va uni oddiy trafikda sinash."
duration: 50
sources:
  - id: attack-ta0011
    note: "TA0011 ta'rifi va texnikalar ro'yxati: T1071 (Application Layer Protocol), T1071.004 (DNS), T1090, T1095, T1102, T1568, T1572, T1573"
  - id: nist-800-94
    note: "IDPS qo'llanmasi (2007): aniqlash usullari (signature, anomaliya, protokol tahlili) va joylashtirish turlari"
  - id: rfc-8484
    note: "DNS over HTTPS: DNS so'rov-javobi HTTP almashinuviga joylanadi, 443-portdagi boshqa HTTPS trafik bilan aralashadi"
quiz:
  - q: "Proxy jurnalida ws-101 bitta noma'lum domenga har 60 soniyada bir xil hajmli so'rov yuboryapti. Eng to'g'ri xulosa qaysi?"
    options:
      - "Bu aniq C2 kanali: bir xil davr va hajm yetarli dalil, hostni darhol formatlash kerak"
      - "Bu tekshirish uchun gipoteza: endi jarayonni, domen egasini va boshqa hostlarni aniqlash kerak"
      - "Trafik xavfsiz: so'rovlar HTTPS orqali ketgani uchun zararli kanal bo'lishi mumkin emas"
      - "Bu monitoring agenti: davriy trafik har doim qonuniy bo'ladi, shuning uchun tekshirish shart emas"
    answer: 1
    explain: "Yangilanish tekshiruvi, monitoring va sinxronizatsiya ham aniq davr bilan ishlaydi. Davriylik noyob manzil va jarayon konteksti bilan birga signal bo'ladi. Darhol formatlash dalilni yo'qotadi, ko'r-ko'rona e'tiborsizlik esa haqiqiy kanalni o'tkazib yuboradi."
  - q: "SIEM'ga faqat firewall jurnali keladi. Ichki host korporativ DNS resolver orqali g'ayrioddiy ko'p so'rov yuboryapti. Nima ko'rinadi?"
    options:
      - "Har bir DNS so'rovidagi to'liq nom (`qname`) va turi, chunki paketlar firewall'dan o'tadi"
      - "Hech narsa: DNS trafigi 53-portdan yurgani uchun firewall jurnaliga umuman yozilmaydi"
      - "Tarmoq oqimlari (manzil, port, hajm), lekin so'ralgan nomlar ko'rinmaydi"
      - "So'rov yuborgan jarayon nomi va uning buyruq qatori, chunki firewall host manzilini biladi"
    answer: 2
    explain: "Firewall manzil, port va hajmni ko'radi. Nom va so'rov turi DNS qatlamida, jarayon esa endpoint telemetriyasida (masalan Sysmon DNS so'rovi hodisasi) ko'rinadi."
  - q: "DoH haqida qaysi gap himoyachi uchun to'g'ri?"
    options:
      - "Tashqi DoH resolver ishlatilsa, korporativ resolver jurnalida so'rov ko'rinmaydi"
      - "DoH ichki tarmoqda ishlaydi, shuning uchun tashqi resolverga so'rov yubora olmaydi"
      - "DoH so'rovni shifrlamaydi, shuning uchun firewall domen nomlarini bemalol o'qiyveradi"
      - "DoH 53-portdan foydalanadi, shuning uchun uni oddiy DNS qoidalari bilan to'liq ushlash mumkin"
    answer: 0
    explain: "RFC 8484 DNS so'rov va javobini HTTP almashinuviga moslaydi va 443-portdagi boshqa HTTPS trafik bilan aralashishi mumkin. Himoya: korporativ resolver majburiy, ruxsatsiz DoH manzillari egress'da nazorat qilinadi."
  - q: "Purple team natijasida T1071.004 bandi `missed`, izoh: manba yig'ilmaydi: dns. Birinchi ish qaysi?"
    options:
      - "Mavjud DNS qoidasini yanada qat'iy qilib qayta yozish va chegaralarini pasaytirish"
      - "Yig'ilmagan bandni hisobotdan olib tashlab, qamrov foizini qayta hisoblash"
      - "Shu texnikaga tegishli alert darajasini critical qilib, SOC navbatiga chiqarish"
      - "DNS jurnalini yig'ishni yoqish: yig'ilmagan hodisada hech bir qoida ishlamaydi"
    answer: 3
    explain: "Ketma-ketlik doim shunday: avval hodisa yozilishi va yetib kelishi, keyin qoida, keyin qoidani sinash. Qoida va daraja ma'lumot bo'lmasa hech narsani o'zgartirmaydi."
  - q: "Yangi DNS qoidasi mijozning CDN'iga tegishli uzun nomlarda ham alert berdi. Eng yaxshi tuzatish qaysi?"
    options:
      - "Yolg'on alertlar takrorlanmasligi uchun qoidani butunlay o'chirib qo'yish"
      - "Sinov va ishlab chiqarishdagi barcha `.test` domenlarini istisno qilish"
      - "Tasdiqlangan domen suffiksini sababi va ko'rish sanasi bilan istisnoga kiritish"
      - "Shu qoida alertlarini hech kim kuzatmaydigan alohida kanalga yo'naltirish"
    answer: 2
    explain: "Tor va hujjatlangan istisno signalni saqlaydi. Keng istisno kanalning o'zini ochib qo'yadi, qoidani o'chirish esa qamrovni yo'q qiladi."
task:
  title: "Davriy va noyob manzilni ajratish"
  prompt: |
    `suspects(conns, known)` funksiyasini yozing. `conns` - ulanishlar ro'yxati: `src`, `dst`, `t` (daqiqa). `known` - tasdiqlangan manzillar ro'yxati. Funksiya tekshirishga arziydigan `"src -> dst"` satrlarini alifbo tartibida qaytaradi. Juftlik quyidagi shartlarning **hammasiga** mos bo'lsa kiritiladi:

    1. `dst` `known` ichida emas;
    2. kamida 6 ta ulanish bor;
    3. shu `dst` ga faqat bitta `src` ulangan;
    4. ketma-ket ulanishlar orasidagi vaqtlarning o'rtachadan eng katta chetlanishi o'rtachaning 10% idan oshmaydi.

    Ulanishlar ro'yxati vaqt bo'yicha saralanmagan bo'lishi mumkin. Bu tahlilchi uchun navbat, alert yoki isbot emas.
  lang: ts
  starter: |
    type Conn = { src: string; dst: string; t: number };

    function suspects(conns: Conn[], known: string[]): string[] {
      // TODO: noyoblik va davriylikni ham tekshiring
      const count: Record<string, number> = {};
      for (const c of conns) count[c.src + " -> " + c.dst] = (count[c.src + " -> " + c.dst] ?? 0) + 1;
      return Object.keys(count).filter((k) => count[k] >= 6);
    }

    const demo: Conn[] = [0, 5, 10, 15, 20, 25].map((t) => ({ src: "10.20.10.101", dst: "203.0.113.200", t }));
    console.log(suspects(demo, []).join(", "));
  solution: |
    type Conn = { src: string; dst: string; t: number };

    function suspects(conns: Conn[], known: string[]): string[] {
      const pairs = new Map<string, Conn[]>();
      const sources = new Map<string, Set<string>>();
      for (const c of conns) {
        const key = c.src + " -> " + c.dst;
        pairs.set(key, [...(pairs.get(key) ?? []), c]);
        sources.set(c.dst, (sources.get(c.dst) ?? new Set()).add(c.src));
      }
      const out: string[] = [];
      for (const [key, list] of pairs) {
        const dst = list[0].dst;
        if (known.includes(dst) || list.length < 6 || sources.get(dst)!.size !== 1) continue;
        const times = list.map((c) => c.t).sort((a, b) => a - b);
        const gaps = times.slice(1).map((t, i) => t - times[i]);
        const mean = gaps.reduce((s, g) => s + g, 0) / gaps.length;
        if (mean > 0 && gaps.every((g) => Math.abs(g - mean) <= mean * 0.1)) out.push(key);
      }
      return out.sort();
    }

    const demo: Conn[] = [0, 5, 10, 15, 20, 25].map((t) => ({ src: "10.20.10.101", dst: "203.0.113.200", t }));
    console.log(suspects(demo, []).join(", "));
  solutionNotes: |
    - Noyoblik `dst` bo'yicha hisoblanadi: ko'p host ulanadigan manzil odatda umumiy xizmat, lekin buni isbot deb olmang.
    - Vaqtlar saralanadi, chunki jurnal hodisalari tartibsiz kelishi mumkin.
    - `known` ro'yxati egasi va sababi bilan yuritiladi; unga manzil qo'shish o'zgarish sifatida ko'rib chiqiladi.
    - Funksiya bitta usulni beradi. Davriy bo'lmagan aloqa ham xavfli bo'lishi mumkin, shuning uchun boshqa signallar (yangi domen, jarayon, hajm) alohida tekshiriladi.
  checklist:
    - "tasdiqlangan manzil natijaga kirmaydi"
    - "6 tadan kam ulanish kirmaydi"
    - "bir nechta manbadan ulanilgan manzil kirmaydi"
    - "tartibsiz vaqtlar to'g'ri saralanadi"
---

## Muammo

Avtopark SOC navbatchisi Dilshod Rahimovga savol beradi: "Agar ofisdagi bitta kompyuter allaqachon boshqa birovning qo'lida bo'lsa, biz buni tarmoqdan ko'ra olamizmi?" Jamoa firewall jurnaliga ishora qiladi: tashqaridan kirish yopiq. Ammo bu savolga javob emas. Buzilgan host boshqaruv oluvchiga o'zi ulanadi, ya'ni trafik ichkaridan tashqariga ketadi, ko'pincha ruxsat etilgan portlar va oddiy protokollar orqali.

Bu aloqa command and control (C2) deyiladi. Pentest va purple team kontekstida C2 ni qurish bizning ishimiz emas va kursda C2 vositasi, implant yoki kanal sozlash yo'riqnomasi yo'q. Bizning savolimiz boshqacha: tashkilot bunday aloqaning izini yig'adimi, qoidasi bormi, qoida ishlaydimi va oddiy trafikda yolg'on signal bermaydimi. Ko'p uchraydigan xato: "bizda IDS bor" deb hisoblash va DNS so'rovlari, proxy jurnali yoki endpoint telemetriyasi umuman saqlanmayotganini bilmaslik.

## Asosiy g'oya

### TA0011 nimani qamraydi

MITRE ATT&CK'da Command and Control (`TA0011`) taktikasi hujumchi buzilgan tizimlar bilan aloqa qilib, ularni boshqarishga urinishi sifatida ta'riflanadi. Muhim kuzatuv: aloqa odatda kutilgan, oddiy trafikka o'xshashga intiladi. Shuning uchun himoya bitta "yomon port" ro'yxatiga tayana olmaydi.

Himoyachi uchun foydali texnikalar va ular ko'rinadigan qatlam:

| Texnika | ATT&CK nomi | Qaysi ma'lumot yordam beradi |
|---|---|---|
| `T1071` | Application Layer Protocol | proxy, web filtr, ilova protokoli jurnali |
| `T1071.004` | DNS | resolver so'rov jurnali, endpoint DNS hodisalari |
| `T1095` | Non-Application Layer Protocol | oqim jurnali: ICMP, UDP va boshqa protokollar |
| `T1090` | Proxy | oraliq manzillar, kutilmagan ichki zanjirlar |
| `T1572` | Protocol Tunneling | protokolga mos kelmaydigan hajm va davomiylik |
| `T1573` | Encrypted Channel | mazmun ko'rinmaydi, metama'lumot qoladi |
| `T1102` | Web Service | mashhur bulut xizmatiga g'ayrioddiy foydalanish |
| `T1568` | Dynamic Resolution | tez o'zgaradigan domen va manzillar |

### Nima uchun yo'l tanlash qoida bo'lib qoladi

Eng kuchli nazorat aniqlash emas, chiqish yo'lini toraytirishdir. Server segmenti internetga to'g'ridan-to'g'ri chiqmasa, ofis hostlari faqat korporativ proxy va resolver orqali chiqsa, ko'p kanal turi ishlamaydi va qolgan urinish ikki joyda jurnalga tushadi. Egress siyosati (tashqariga chiqish ruxsatlari) va aniqlash bir-birini to'ldiradi: birinchisi yo'llar sonini kamaytiradi, ikkinchisi qolgan yo'llarni kuzatadi.

## Chuqurroq: qaysi iz qayerda qoladi

### Aniqlash usullari

NIST SP 800-94 (2007) IDPS tizimlarida uch asosiy aniqlash usulini ajratadi: signature asosidagi (ma'lum belgi bilan solishtirish), anomaliya asosidagi (odatiy holatdan chetlanish) va holatli protokol tahlili (protokol kutilgan tarzda ishlatilyaptimi). Qo'llanma eskirgan va uning qayta ko'rib chiqilgan qoralamasi bekor qilingan, lekin bu uch yondashuv hamon foydali tasnif. C2 uchun har biri turli narsani ushlaydi: signature ma'lum domen yoki belgini, anomaliya yangi manzil va davriylikni, protokol tahlili DNS yoki HTTP'dan g'ayrioddiy foydalanishni.

### Jurnal qatlamlari

| Qatlam | Nimani ko'radi | Nimani ko'rmaydi |
|---|---|---|
| Firewall yoki oqim | manba, manzil, port, hajm, vaqt | domen nomi, jarayon, mazmun |
| DNS resolver | so'ralgan nom, tur, javob kodi | resolver'ni chetlab ketgan so'rov, jarayon |
| Proxy | URL yoki server nomi, metod, hajm | proxy'dan o'tmagan trafik |
| Endpoint | qaysi jarayon ulandi yoki nom so'radi | agent o'rnatilmagan qurilmalar |

Bitta qatlam yetarli emas. "Qaysi jarayon" savoliga faqat endpoint javob beradi, "qaysi hostlar" savoliga tarmoq qatlami. Purple team hisobotida har band uchun qaysi qatlam yig'ilishi yozilishi kerak.

### Shifrlangan trafik va DoH

TLS mazmunni yashiradi, lekin hamma narsani emas: manzil, vaqt, davomiylik va baytlar soni qoladi, server nomi esa sozlamaga qarab ko'rinishi yoki ko'rinmasligi mumkin. DNS over HTTPS (RFC 8484) DNS so'rov va javobini HTTP almashinuviga joylaydi. 443-portdagi boshqa HTTPS trafik bilan aralashgani uchun oraliqdagi kuzatuvchi DNS tahlil qila olmaydi. Bu foydalanuvchi maxfiyligi uchun ataylab qilingan xususiyat. Korxona uchun oqibati: agar ilova tashqi DoH resolver'dan foydalansa, korporativ resolver jurnalida hech narsa yo'q. Chora: ruxsat etilgan resolver'ni qurilma siyosati bilan belgilash, egress'da tasdiqlanmagan DoH manzillarini nazorat qilish va endpoint telemetriyasini saqlash.

### Davriylik va noyoblik

Boshqaruv aloqasi ko'pincha qayta-qayta bog'lanadi. Shuning uchun tahlilchi ikki xususiyatni birga qaraydi: oraliqlar qanchalik bir tekis va manzilni tashkilotda nechta host ishlatadi. Ikkalasi ham isbot emas. Yangilanish xizmati, monitoring agenti va GPS dispetcher klienti ham davriy ishlaydi, mijozning yangi hamkori ham noyob manzil bo'lishi mumkin. Natija alert emas, tekshirish navbati: egasini toping, jarayonni ko'ring, domen yoshini va boshqa jurnallarni solishtiring.

### Vaziyatni Avtopark tarmog'iga qo'llash

Avtopark tarmog'ida uch xil chiqish profili bor va har biriga alohida kutish yoziladi. Server segmenti (masalan `app01.srv.avtopark.test`) faqat aniq ro'yxatdagi manzillarga chiqishi kerak: paket ombori, to'lov provayderi, cloud API. Bu yerda ro'yxatdan tashqari har qanday ulanish urinishining o'zi ko'rib chiqishga arziydi, chunki server odatda yangi manzil "kashf qilmaydi". Ofis segmenti esa keng va shovqinli: xodimlar minglab domenga kiradi, shuning uchun u yerda ro'yxat emas, proxy toifalari, yangi domenlar va jarayon konteksti ishlaydi. Domain controller va boshqa boshqaruv serverlari internetga umuman chiqmasligi mumkin, bu eng arzon va eng aniq nazorat.

Bu kutishlar pentest hisobotida tekshiriladigan savollarga aylanadi. Server segmentidan ruxsatsiz manzilga ulanish firewall'da rad etiladimi? Rad etilgani yoziladimi? Yozuv SIEM'ga yetib keladimi? Uni kimdir ko'radimi? To'rt savolning har biri alohida buzilishi mumkin, shuning uchun javoblar alohida yoziladi. "Firewall bloklaydi" degan javob faqat birinchisiga tegishli.

### Tergov navbati

Alert yoki shubhali qator kelganda navbatchi bir xil tartibda ishlasa, qaror takrorlanadigan bo'ladi:

1. Manba hostni va shu paytdagi foydalanuvchini aniqlash (DHCP va inventar yozuvlari bilan).
2. Ulanishni ochgan jarayonni endpoint telemetriyasidan topish.
3. Manzil yoki domenni boshqa hostlarda qidirish va birinchi ko'ringan vaqtni belgilash.
4. Egasini so'rash: tasdiqlangan xizmat bo'lsa, istisnoga sababi bilan yozish.
5. Tushuntirib bo'lmasa, incident response jarayoniga topshirish. Hostni o'zboshimchalik bilan o'chirish yoki formatlash dalilni yo'qotishi mumkin.

### Bazaviy holat nimadan iborat

Anomaliyani ko'rish uchun odatiy holat yozib olingan bo'lishi kerak. Amalda bu uch oddiy ro'yxat: har server roli uchun kutilgan tashqi manzillar, tashkilotda birinchi marta ko'ringan domenlar (kunlik) va har host bo'yicha DNS so'rovlarining odatiy soni hamda turlari. Bazani yig'ish davrida muhitda allaqachon begona faollik bo'lishi ham mumkin, shuning uchun "doim shunday edi" degan javob manzilni avtomatik ishonchli qilmaydi. Har yozuvning egasi bo'lsin: egasi topilmagan doimiy ulanishning o'zi topilma bo'la oladi, hatto u zararsiz bo'lib chiqsa ham, chunki hech kim uning nima uchunligini ayta olmaydi.

## Misol: DNS va oqim izlarini topish

> **Ta'lim maqsadida.** DNS C2 belgilarining emulyatsiyasi faqat kursning o'ylab topilgan laboratoriyasida ko'rsatilgan; real tizimda egasining yozma ruxsati va scope doirasida bajaring. Ruxsatsiz urinish Jinoyat kodeksining 278-2-moddasi (Kompyuter axborotidan ruxsatsiz foydalanish) doirasiga tushishi mumkin (kurs talqini). 2-dars.

Birinchi blokda paket yuborilmaydi: biz tahlil uchun sintetik oqim jurnali yozamiz. Ichida uch xil aloqa bor: bir tekis davrli va faqat bitta hostdan noyob manzil, davrli, lekin barcha ish stansiyalari ishlatadigan xizmat va tartibsiz foydalanuvchi trafigi.

```pt run
const lab = pt.lab();
const emit = (min: number, src: string, dst: string) =>
  lab.eng.telemetry.push({ t: min, time: "", source: "fw", kind: "allow", src, dst, data: { dport: 443 } });
for (let i = 0; i < 8; i++) emit(i * 10, "10.20.10.101", "203.0.113.200");
for (const h of ["10.20.10.101", "10.20.10.102", "10.20.10.103"])
  for (let i = 0; i < 8; i++) emit(i * 15, h, "198.51.100.77");
for (const t of [1, 2, 9, 31, 33, 58, 90]) emit(t, "10.20.10.102", "203.0.113.90");

const flows = new Map<string, number[]>();
for (const e of lab.eng.telemetry) {
  const key = e.src + " " + e.dst;
  flows.set(key, [...(flows.get(key) ?? []), e.t]);
}
pt.table([...flows].map(([key, times]) => {
  const [src, dst] = key.split(" ");
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  const mean = gaps.reduce((s, g) => s + g, 0) / gaps.length;
  const spread = Math.max(...gaps.map((g) => Math.abs(g - mean))) / mean;
  const hosts = new Set(lab.eng.telemetry.filter((e) => e.dst === dst).map((e) => e.src)).size;
  return { src, dst, soni: times.length, "o'rtacha": mean.toFixed(1), chetlanish: spread.toFixed(2), hostlar: hosts };
}));
```

```text
 src          | dst           | soni | o'rtacha | chetlanish | hostlar
--------------+---------------+------+----------+------------+---------
 10.20.10.101 | 203.0.113.200 | 8    | 10.0     | 0.00       | 1
 10.20.10.101 | 198.51.100.77 | 8    | 15.0     | 0.00       | 3
 10.20.10.102 | 198.51.100.77 | 8    | 15.0     | 0.00       | 3
 10.20.10.103 | 198.51.100.77 | 8    | 15.0     | 0.00       | 3
 10.20.10.102 | 203.0.113.90  | 7    | 14.8     | 1.16       | 1
```

Birinchi qator tekshirishga arziydi: chetlanish nol va manzilni faqat bitta host ishlatadi. `198.51.100.77` ham bir tekis, lekin uch host ulanadi, bu umumiy xizmatga o'xshaydi (tasdiqlash kerak). Oxirgi qator tartibsiz. E'tibor bering: jadval hech narsani "zararli" demaydi.

### Manbadan alertgacha

Endi purple team yo'li. Laboratoriyadagi `T1071.004` ssenariysi mazmunsiz, uzun nomli test so'rovlari hodisalarini yozadi; hech qanday kanal qurilmaydi. RoE'da `emulation` alohida ruxsat bo'lishi shart. Uch holatni ketma-ket ko'ramiz: DNS yig'ilmaydi, yig'iladi, lekin qoida yo'q, qoida yozilgan. So'ng qoidani mijozning oddiy CDN nomlarida sinaymiz.

```pt run
const lab = pt.lab({ engagement: {
  scope: { include: ["*.avtopark.test", "10.20.0.0/16"] }, allow: ["emulation"],
} });
const plan = lab.purple.plan(["T1071.004"]);
lab.purple.emulate(plan);
const status = (opts?: object) => lab.purple.run(plan, opts).items[0].result;
console.log("dns yig'ilmaydi:", status());
const collected = ["fw", "dns"];
console.log("dns yig'iladi:  ", status({ collected }));

const spec = {
  name: "DNS: bir hostdan ko'p uzun nomli so'rov", source: "dns", attack: "T1071.004",
  where: { qname: (v: unknown) => String(v).split(".")[0].length > 30 },
  groupBy: "src", threshold: 10, window: 5,
};
const rule = pt.detect.rule(spec);
console.log("qoida bilan:    ", status({ collected, rules: [rule] }));

// Oddiy trafik: CDN'ning uzun nomlari
for (let i = 0; i < 12; i++)
  lab.eng.emit({ source: "dns", kind: "query", src: "10.20.10.102",
    data: { qname: `asset-${"a1b2c3d4e5".repeat(4)}${i}.cdn.avtopark.test`, qtype: "A" } });
const bad = (e: { data: Record<string, unknown> }) => !!e.data.purple;
console.log("istisnosiz:", JSON.stringify(pt.detect.score(rule, lab.eng.telemetry, bad)));
const tuned = pt.detect.rule({ ...spec, not: { qname: (v: unknown) => String(v).endsWith(".cdn.avtopark.test") } });
console.log("istisno bilan:", JSON.stringify(pt.detect.score(tuned, lab.eng.telemetry, bad)));
console.log(lab.eng.events({ source: "dns" }).length, "dns hodisasi,", lab.eng.log.length, "logbook yozuvi");
```

```text
dns yig'ilmaydi: missed
dns yig'iladi:   logged
qoida bilan:     detected
istisnosiz: {"alerts":2,"tp":1,"fp":1,"fn":0,"precision":0.5}
istisno bilan: {"alerts":1,"tp":1,"fp":0,"fn":0,"precision":1}
24 dns hodisasi, 1 logbook yozuvi
```

Ketma-ketlik muhim: `missed` bosqichida eng yaxshi qoida ham foydasiz. Manba yoqilgach natija `logged`, ya'ni ma'lumot bor, lekin hech kim xabar olmaydi. Qoida bilan `detected`. CDN trafigi qo'shilgach qoida bitta yolg'on alert beradi (`fp`), aniqlik yarimga tushadi; egasi tasdiqlangan suffiks uchun tor istisno uni olib tashlaydi va haqiqiy signal saqlanadi. Uzunlik va son chegaralari bu kursning o'quv qiymatlari: real muhitda ular bir necha haftalik bazaviy trafikdan olinadi.

Logbook yozuvi pentester tomonidagi dalil: emulyatsiya qachon va qaysi band bo'yicha bajarilgani. Mijoz SOC alert vaqtini shu yozuv bilan solishtiradi va aniqlash kechikishini hisoblaydi.

### Mashq: davriy va noyob manzil

`suspects` funksiyasini to'ldiring: tasdiqlangan manzillarni chiqarib tashlang, noyoblik va davriylikni tekshiring.

```pt run
type Conn = { src: string; dst: string; t: number };

function suspects(conns: Conn[], known: string[]): string[] {
  // TODO: noyoblik va davriylikni ham tekshiring
  const count: Record<string, number> = {};
  for (const c of conns) count[c.src + " -> " + c.dst] = (count[c.src + " -> " + c.dst] ?? 0) + 1;
  return Object.keys(count).filter((k) => count[k] >= 6);
}

const demo: Conn[] = [0, 5, 10, 15, 20, 25].map((t) => ({ src: "10.20.10.101", dst: "203.0.113.200", t }));
console.log(suspects(demo, []).join(", "));
```

```pt test
const mk = (src: string, dst: string, ts: number[]) => ts.map((t) => ({ src, dst, t }));
const even = [0, 5, 10, 15, 20, 25];
check("davriy va noyob manzil topiladi", () => suspects(mk("a", "x", even), []).join() === "a -> x");
check("tasdiqlangan manzil chiqariladi", () => suspects(mk("a", "x", even), ["x"]).length === 0);
check("ikki host ishlatadigan manzil noyob emas", () => suspects([...mk("a", "x", even), ...mk("b", "x", even)], []).length === 0);
check("tartibsiz oraliq davriy emas", () => suspects(mk("a", "y", [0, 1, 2, 30, 31, 60]), []).length === 0);
check("saralanmagan jurnal", () => suspects(mk("c", "z", [50, 0, 30, 10, 40, 20]), []).join() === "c -> z");
check("kam ulanish kirmaydi", () => suspects(mk("a", "x", [0, 5, 10]), []).length === 0);
```

## Qachon qo'llamaslik kerak

**Haqiqiy C2 infratuzilmasi bu engagement'ga kirmaydi.** Purple team uchun maqsad telemetriya va qoidani sinash; buning uchun kelishilgan, zararsiz va oldindan e'lon qilingan test hodisalari yetadi. Tashqi boshqaruv serveri yoki agent o'rnatish alohida yozma ruxsat, xavf bahosi va tajribali jamoa talab qiladi va bu kursda o'rgatilmaydi.

**Uchinchi tomon xizmati orqali sinov qilinmaydi.** Mashhur bulut yoki DNS provayderiga test trafikini yo'naltirish ularning qoidalari va ruxsatiga bog'liq. Test nomlari mijozning o'z test zonasiga yoki izolyatsiyalangan muhitga yo'naltiriladi.

**Mazmunni ochib ko'rish har doim ham mumkin emas.** TLS inspection xodimlar ma'lumotiga tegadi. Uni joriy qilish huquqiy asos, siyosat va istisnolar talab qiladi; pentester uni o'zi yoqmaydi (8-dars).

**Bitta signaldan hukm chiqarilmaydi.** Davriylik, uzun nom yoki yangi domen alohida-alohida ko'p zararsiz sababga ega.

## Himoyachi nuqtai nazaridan

Bazaviy choralar tartibi: chiqish yo'llarini toraytirish (server segmenti uchun aniq ruxsat ro'yxati, ofis uchun proxy va korporativ resolver), DNS so'rov va proxy jurnalini SIEM'ga yig'ish, endpoint'da jarayonga bog'langan ulanish va DNS hodisalarini saqlash (82 va 86-darslar), soat sinxronizatsiyasi. Qoidalar ikki turda bo'lsin: ma'lum belgilar ro'yxati va xatti-harakat qoidalari. Har xatti-harakat qoidasining egasi, istisnolar ro'yxati va sinov sanasi yozib qo'yiladi.

Hisobotga yozing: qaysi egress yo'llari ochiqligi, qaysi qatlamlar yig'ilmasligi, qaysi ssenariy `detected`, `logged` yoki `missed` bo'lgani va aniqlash vaqti. Tavsiya aniq bo'lsin, masalan "app segmentidan internetga to'g'ridan-to'g'ri chiqishni yoping va resolver jurnalini 90 kun saqlang" (muddat mijoz talabiga qarab).

## Xulosa

- C2 (`TA0011`) buzilgan hostning tashqi boshqaruv bilan aloqasi; u ko'pincha ruxsat etilgan protokollarga o'xshashga intiladi.
- Egress toraytirish yo'llar sonini kamaytiradi, DNS, proxy, oqim va endpoint jurnallari qolganini ko'rsatadi.
- DoH korporativ resolver jurnalida bo'shliq yaratishi mumkin: resolver siyosati va egress nazorati kerak.
- Davriylik va noyoblik tekshiruv gipotezasi, isbot emas.
- Tartib: hodisa yig'ilsin, keyin qoida, keyin oddiy trafikda sinov va tor istisno.
- Keyingi dars shu ishni bitta kanaldan butun emulyatsiya rejasiga kengaytiradi.
