---
n: 79
slug: http2-muammolar
title: "HTTP/2 muammolari: TCP HoL va rapid reset"
summary: "HTTP/2 hamma stream'ni bitta TCP ulanishga joylaydi, shuning uchun bitta yo'qolgan segment barcha stream'larni kutdiradi (48-darsdagi HoL, endi ilova darajasida), va stream'ni ochib darhol bekor qilish MAX_CONCURRENT_STREAMS chegarasini aylanib o'tadi (rapid reset, CVE-2023-44487). Dars model simulyatorida bitta va uchta ulanishni solishtiradi, veth ustida real yo'qotishni tshark bilan ko'rsatadi, reset hisobini modellaydi va himoya nuqtai nazaridan ulanish qo'riqchisini (reset soni va nisbati bo'yicha GOAWAY ENHANCE_YOUR_CALM) o'quvchi yozadigan mashq beradi."
duration: 50
sources:
  - id: rfc9113
    note: "5.1.2 (stream limiti: faqat open va half-closed hisobga kiradi), 5.4 (xato boshqaruvi), 6.4 (RST_STREAM), 6.8 va 8.7 (GOAWAY), 7 (ENHANCE_YOUR_CALM), 10.5 (resurs cheklovlari)"
  - id: cloudflare-rapid-reset
    note: "Rapid reset hujumi tavsifi, CVE-2023-44487, 2023 yil avgust-oktabr va himoya tajribasi"
  - id: rfc9000
    note: "13 (stream multiplexing va yo'qotish: faqat yo'qolgan paketdagi stream'lar bloklanadi)"
quiz:
  - q: "Bitta HTTP/2 ulanishda uchta javob stream'i parallel kelmoqda. 1-stream'ning bitta segmenti yo'qoldi, 2 va 3-stream'ning segmentlari esa butun yetib keldi. Qabul qiluvchi tomonda nima bo'ladi?"
    options:
      - "2 va 3-stream'lar darhol ilovaga beriladi, faqat 1-stream kutadi"
      - "Uchala stream ham qayta yuboriladi"
      - "TCP teshik to'lguncha (yo'qolgan segment qayta kelguncha) keyingi baytlarni ilovaga bermaydi, shuning uchun 2 va 3-stream ham kutadi"
      - "HTTP/2 yo'qolgan segmentni o'zi qayta yuboradi, TCP bilmaydi"
    answer: 2
    explain: "TCP baytlar oqimini tartib bilan topshiradi va stream chegaralarini bilmaydi. Teshikdan keyin kelgan baytlar buferda turadi, ilovaga berilmaydi. HTTP/2 stream'lari mantiqiy, ular bitta TCP oqimida tartiblangan, shuning uchun hamma stream kutadi (48-dars: head-of-line blocking)."
  - q: "Modelda (RTT 50 ms) bitta ulanishda uchta stream 101.4 ms da tugadi, 1-stream'ning bir segmenti yo'qolganda hammasi 151 ms da tugadi. Nega aynan 50 ms qo'shildi?"
    options:
      - "Yo'qolgan segment qayta yetib borishi uchun bir RTT kerak: yo'qotish dup ACK'lar bilan bilinadi, tez retransmit yuboriladi va u keladi"
      - "Server har stream'dan oldin 50 ms kutadi"
      - "HPACK jadvali qayta tiklanadi"
      - "Flow control oynasi nolga tushadi"
    answer: 0
    explain: "Yo'qotish jo'natuvchiga dup ACK bilan qaytib keladi (yo'l bir tomonga 25 ms), qayta yuborilgan segment yana 25 ms yo'l yuradi: qo'shimcha RTT atrofida kechikish. Uchta alohida ulanishda faqat yo'qotilgan ulanish kechikdi (150.6 ms), qolgan ikkitasi 101 ms da tugadi."
  - q: "Server SETTINGS_MAX_CONCURRENT_STREAMS = 100 e'lon qilgan. Mijoz stream ochib darhol RST_STREAM bilan yopayapti va shu zahoti yangisini ochmoqda. Nega bu limit so'rovlar tezligini cheklamaydi?"
    options:
      - "Limit faqat server push'ga tegadi"
      - "Reset qilingan stream 'closed' bo'ladi va hisobga kirmaydi (RFC 9113 5.1.2: faqat open va half-closed), shuning uchun slot darhol bo'shaydi; limit vaqt birligidagi so'rovlar sonini emas, bir vaqtdagi ochiq stream'larni cheklaydi"
      - "RST_STREAM ulanishni uzadi, shuning uchun limit qo'llanmaydi"
      - "Limit faqat DATA frame'lari soniga tegadi"
    answer: 1
    explain: "MAX_CONCURRENT_STREAMS bir vaqtda ochiq stream'larni cheklaydi, tezlikni emas. Ochib-yopish naqshida ochiq stream soni 1 atrofida qoladi. Agar server har stream uchun backend ishini boshlab bo'lgan bo'lsa, bu ish stream yopilgandan keyin ham davom etadi: shuning uchun himoya reset'ni alohida hisoblashi va backend ishini cheklashi kerak."
  - q: "Operator rapid reset'dan himoya uchun faqat MAX_CONCURRENT_STREAMS'ni 10 ga tushirmoqchi. Eng to'g'ri baho qaysi?"
    options:
      - "Yetarli: limit qancha kichik bo'lsa shuncha xavfsiz"
      - "Yetarli, agar TLS yoqilgan bo'lsa"
      - "Faqat IP bo'yicha bloklash yetarli, ulanish darajasidagi hisob keraksiz"
      - "Yetarli emas: limit reset oqimini to'xtatmaydi, qonuniy mijozlarni esa sekinlashtiradi. Asosiy chora: ulanish bo'yicha RST_STREAM soni va nisbatini hisoblab, oshganda GOAWAY (ENHANCE_YOUR_CALM) bilan yopish va backend'ga bir vaqtda berilgan ishni cheklash"
    answer: 3
    explain: "Cloudflare maqolasiga ko'ra limit 64 ga tushirilganda qonuniy mijozlar ulanishlari yopildi (ular SETTINGS'ni kutmay 100 deb hisoblaydi), shuning uchun limit 100 ga o'zgartirildi. RFC 9113 10.5: endpoint xususiyatlar ishlatilishini kuzatishi (SHOULD) va shubhali faollikni ENHANCE_YOUR_CALM bilan yopishi (MAY) mumkin. IP bo'yicha bloklash tarqoq manbalarda yolg'iz yetmaydi va NAT ortidagi qonuniy mijozlarni ham to'sadi."
  - q: "Reset sonini bo'sagina sanaydigan qo'riqchi (oynada 100 tadan oshsa yopadi) brauzer ishlatuvchilarida muammo chiqarmoqda. Nima uchun va nima qilish kerak?"
    options:
      - "Sahifadan chiqib ketayotgan brauzer ko'p stream'ni birdan bekor qiladi, qonuniy faollik ham chegaradan oshishi mumkin: reset sonini yangi stream soniga nisbati va vaqt oynasi bilan baholash kerak, chegara esa kuzatuvdan tanlanadi"
      - "Brauzer RST_STREAM yubormaydi, muammo boshqa joyda"
      - "Chegarani 1 ga tushirish kerak"
      - "Qo'riqchini butunlay o'chirish kerak"
    answer: 0
    explain: "RST_STREAM qonuniy hodisa: foydalanuvchi sahifadan chiqsa yoki Stop bosganda stream'lar bekor qilinadi (HAProxy hujjati ham shunday ta'kidlaydi). Faqat son qo'llansa yolg'on ijobiy chiqadi. Nisbat (resetlar / yangi stream'lar) va vaqt oynasi qonuniy ommaviy bekor qilishni hujum oqimidan ajratishga yordam beradi. Aniq chegara o'z trafigingizdagi o'lchovdan olinadi."
  - q: "QUIC'da 1-stream'ning ma'lumoti bo'lgan paket yo'qoldi. Boshqa stream'larning ma'lumoti boshqa paketlarda edi. RFC 9000 13 bo'yicha nima kutiladi?"
    options:
      - "Barcha stream'lar bloklanadi, xuddi TCP'dagidek"
      - "Faqat yo'qolgan paketda ma'lumoti bor stream'lar kutadi, qolganlari ilovaga beriladi; lekin bitta paketda bir nechta stream'ning ma'lumoti bo'lsa, ularning hammasi bloklanadi"
      - "Hech qaysi stream bloklanmaydi, hatto yo'qolgan stream ham"
      - "Faqat eng kichik raqamli stream bloklanadi"
    answer: 1
    explain: "QUIC'da yo'qotishdan tiklash va tartiblash stream bo'yicha ishlaydi. RFC 9000 13: faqat shu paketdagi stream'lar kutadi, lekin bir paketga bir nechta stream sig'dirilsa ularning hammasi kutadi, shuning uchun implementatsiyalar paketga iloji boricha kam stream joylashi tavsiya etiladi. Bu 80-81-darslarda batafsil."
task:
  title: "Reset oqimi qo'riqchisi"
  prompt: |
    Server tomonida mijozdan kelayotgan HTTP/2 frame'larni kuzatib, rapid reset'ga o'xshash naqshni topadigan `guard(chunks, p)` funksiyasini yozing. Bu himoya mantig'i: oqim faqat tahlil qilinadi, hech narsa yuborilmaydi.

    - `chunks` - vaqt tartibida kelgan bo'laklar: `{ t, bytes }` (`t` - kelgan vaqt, ms; `bytes` - butun frame'lar, client preface'siz). Frame'larni `net.http2.frames(bytes)` bilan o'qing.
    - Yangi stream - stream raqami shu paytgacha ko'rilgan eng katta raqamdan katta bo'lgan HEADERS (`type === 1`). Mavjud stream'dagi HEADERS (trailer) yangi stream emas. `RST_STREAM` (`type === 3`) - reset.
    - Har hodisadan keyin oxirgi `p.windowMs` ichidagi (`t - windowMs` dan keyingi) yangi stream va reset'lar sanaladi. Agar resetlar soni `p.maxResets` dan **katta** va `resetlar / yangi stream'lar >= p.minRatio` bo'lsa, qaror: GOAWAY.
    - Qaror: `{ action: "goaway", at: t, lastStream, frame }`. `at` - chegarani buzgan hodisaning vaqti, `lastStream` - shu paytgacha ko'rilgan eng katta stream raqami, `frame` - `GOAWAY` frame'i (0-stream, last-stream-id va xato kodi `ENHANCE_YOUR_CALM` = 0x0b). Aks holda `{ action: "ok" }`.
    - SETTINGS, PING, WINDOW_UPDATE va boshqa frame'lar sanalmaydi.

    Starterda frame'lar o'qilmaydi va funksiya har doim "ok" qaytaradi.
  lang: ts
  starter: |
    type Policy = { windowMs: number; maxResets: number; minRatio: number };
    type Chunk = { t: number; bytes: Uint8Array }; // t - kelgan vaqt (ms), bytes - butun frame'lar
    type Verdict = { action: "ok" } | { action: "goaway"; at: number; lastStream: number; frame: Uint8Array };

    // Mijozdan kelgan frame oqimini kuzatadi va ulanishni yopish kerakmi, hal qiladi.
    function guard(chunks: Chunk[], p: Policy): Verdict {
      // TODO: RST_STREAM va yangi stream ochuvchi HEADERS'larni oxirgi p.windowMs ichida sanang.
      return { action: "ok" };
    }

    const f = net.http2.frame;
    const rst = (id: number) => f({ type: "RST_STREAM", stream: id, payload: net.hex("00000008") }); // CANCEL
    const pair = (i: number) => net.concat(f({ type: "HEADERS", flags: 0x05, stream: 2 * i + 1 }), rst(2 * i + 1));
    const burst = Array.from({ length: 30 }, (_, i) => ({ t: i, bytes: pair(i) }));
    const v = guard(burst, { windowMs: 1000, maxResets: 10, minRatio: 0.5 });
    console.log(v.action, v.action === "goaway" ? `t=${v.at} ms, lastStream=${v.lastStream}` : "");
  solution: |
    type Policy = { windowMs: number; maxResets: number; minRatio: number };
    type Chunk = { t: number; bytes: Uint8Array }; // t - kelgan vaqt (ms), bytes - butun frame'lar
    type Verdict = { action: "ok" } | { action: "goaway"; at: number; lastStream: number; frame: Uint8Array };

    // Mijozdan kelgan frame oqimini kuzatadi va ulanishni yopish kerakmi, hal qiladi.
    function guard(chunks: Chunk[], p: Policy): Verdict {
      const starts: number[] = [], resets: number[] = []; // oynadagi hodisalar vaqti
      let last = 0; // ko'rilgan eng katta stream raqami
      for (const c of chunks) {
        for (const fr of net.http2.frames(c.bytes)) {
          if (fr.type === 1 && fr.stream > last) { last = fr.stream; starts.push(c.t); }
          else if (fr.type === 3) resets.push(c.t);
          else continue;
          while (starts.length && starts[0] <= c.t - p.windowMs) starts.shift();
          while (resets.length && resets[0] <= c.t - p.windowMs) resets.shift();
          if (resets.length > p.maxResets && resets.length / Math.max(starts.length, 1) >= p.minRatio) {
            const payload = new net.Writer().u32(last).u32(0x0b).toBytes(); // ENHANCE_YOUR_CALM
            return { action: "goaway", at: c.t, lastStream: last, frame: net.http2.frame({ type: "GOAWAY", payload }) };
          }
        }
      }
      return { action: "ok" };
    }

    const f = net.http2.frame;
    const rst = (id: number) => f({ type: "RST_STREAM", stream: id, payload: net.hex("00000008") }); // CANCEL
    const pair = (i: number) => net.concat(f({ type: "HEADERS", flags: 0x05, stream: 2 * i + 1 }), rst(2 * i + 1));
    const burst = Array.from({ length: 30 }, (_, i) => ({ t: i, bytes: pair(i) }));
    const v = guard(burst, { windowMs: 1000, maxResets: 10, minRatio: 0.5 });
    console.log(v.action, v.action === "goaway" ? `t=${v.at} ms, lastStream=${v.lastStream}` : "");
  solutionNotes: |
    - Faqat HEADERS va RST_STREAM sanaladi; yangi stream'ni `stream > last` sharti ajratadi, shuning uchun trailer HEADERS'i hisobga kirmaydi va `lastStream` doim eng katta ko'rilgan raqam bo'ladi.
    - Oyna `shift()` bilan eski vaqtlardan tozalanadi (`t - windowMs` dan eski yoki unga teng hodisalar chiqariladi). Shu sabab sekin oqim (100 ms da bitta reset) hech qachon chegaraga yetmaydi, tez oqim esa 100 dan oshganda to'xtatiladi.
    - Faqat son emas, nisbat ham tekshiriladi: ko'p so'rov va oz reset (qonuniy foydalanuvchi) yopilmaydi. Bo'linishda `Math.max(starts, 1)` nolga bo'lishdan saqlaydi.
    - GOAWAY yuk: 4 bayt last-stream-id va 4 bayt xato kodi (`ENHANCE_YOUR_CALM`, 0x0b). `net.Writer().u32(...)` ikkalasini katta-endian tartibida yozadi, `net.http2.frame` frame sarlavhasini qo'shadi.
    - Chegaralarni kodga qotirmang: ular o'z trafigingiz o'lchovidan olinadi va monitoringda ko'rinadigan metrikalar bilan birga o'zgartiriladi.
  checklist:
    - "Faqat HEADERS (yangi stream) va RST_STREAM sanaladi; boshqa frame'lar e'tiborga olinmaydi"
    - "Hodisalar vaqt oynasi bilan cheklanadi (eski hodisalar chiqariladi)"
    - "Chegara faqat sondan emas, reset/yangi stream nisbatidan ham iborat"
    - "GOAWAY: 0-stream, lastStream va ENHANCE_YOUR_CALM (0x0b)"
    - "Sekin oqim va ko'p so'rov/oz reset holatlari yopilmaydi"
---

## Muammo

HTTP/2 brauzerni oltita parallel TCP ulanishdan bittasiga o'tkazdi: barcha so'rovlar bitta ulanishda stream sifatida ketadi. 77-darsda bu foydasini ko'rdik: bitta handshake, bitta HPACK jadvali, bitta congestion window. Lekin "hamma narsa bitta ulanishda" degani "hamma narsa bitta nuqtada sinadi" degani ham.

Birinchi muammo yo'qotish. Telefon yoki Wi-Fi'da paket yo'qolishi odatiy hodisa. HTTP/1.1'da brauzer oltita ulanish ochgan edi va yo'qotish faqat bittasini kutdirardi. HTTP/2'da esa bitta segment yo'qolsa, TCP uni qayta olguncha keyingi baytlarni ilovaga bermaydi, ya'ni boshqa stream'larning to'liq kelgan javoblari ham kutadi. Bu 48-darsdagi head-of-line blocking, faqat endi uning ustida ko'p stream turibdi. Ba'zi sharoitlarda (yo'qotish ko'p, RTT katta) HTTP/2 HTTP/1.1'dan yomonroq ishlashi shundan.

Ikkinchi muammo serverda. Server har ulanishda `SETTINGS_MAX_CONCURRENT_STREAMS` bilan bir vaqtdagi ochiq stream'lar sonini cheklaydi (masalan 100) va shu bilan xotira va ishni cheklagan deb o'ylaydi. 2023 yilda bu taxmin aldadi: mijoz stream ochib darhol `RST_STREAM` bilan yopsa, stream chegaraga hisoblanmaydi, mijoz esa yangisini ochaveradi. Cloudflare maqolasiga ko'ra hujumning cho'qqisi sekundiga 201 milliondan sal ko'p so'rovga yetdi, zaiflikka CVE-2023-44487 raqami berildi. Bu dars ikkala muammoni ham himoya nuqtai nazaridan ko'radi: nima uchun bo'ladi, qanday o'lchanadi va server tomonida qanday cheklanadi. Hujum vositasi yozmaymiz.

## Asosiy g'oya

### TCP'da stream'lar mustaqil emas

HTTP/2 stream'lari mantiqiy tushuncha. TCP esa yagona baytlar oqimini tartib bilan topshiradi va stream chegaralarini bilmaydi. Server uch javobni DATA frame'lari bilan aralashtirib yuborsa (77-dars), bitta segment yo'qolganda uning ortidagi barcha baytlar, qaysi stream'ga tegishli bo'lishidan qat'i nazar, qabul qiluvchi buferida kutadi. Retransmit yetib kelguncha ilova ularni ko'rmaydi. Kutish davomiyligi tez retransmit bo'lsa bir RTT atrofida, retransmission timeout bilan tiklansa undan ko'p bo'ladi. RFC 9113 bu muammoni hal qilmaydi: u TCP'ning xususiyati.

Yana bir nozik jihat: bitta ulanish bitta congestion window demak. Yo'qotishdan keyin oyna qisqaradi va barcha stream'lar sekinlashadi, HTTP/1.1'da esa faqat shikastlangan ulanish sekinlashardi. Yechim transport darajasida: QUIC stream'larni transportning o'zida mustaqil qiladi. RFC 9000 13-bo'limga ko'ra, paket yo'qolganda faqat shu paketda ma'lumoti bo'lgan stream'lar kutadi. Bitta paketga bir nechta stream sig'dirilsa, ularning hammasi bloklanadi. QUIC va HTTP/3 80-81-darslarda.

### Stream limiti tezlikni emas, bir vaqtdagi sonni cheklaydi

RFC 9113 5.1.2: faqat "open" va "half-closed" holatdagi stream'lar `MAX_CONCURRENT_STREAMS` hisobiga kiradi. `RST_STREAM` yuborilgan stream darhol "closed" bo'ladi va slotni bo'shatadi. Mijoz `HEADERS` yuborib, ortidan `RST_STREAM` yuborsa, ochiq stream soni deyarli o'zgarmaydi, lekin server stream ochilganini ko'rib, so'rovni qayta ishlashni boshlagan bo'lishi mumkin. Mijozning "bekor qilish" xabari kelguncha backend ish qilib qo'ygan. Natija: limit saqlanadi, lekin serverdagi ish soni mijoz tezligi bilan o'sadi. `RST_STREAM` qonuniy xususiyat: foydalanuvchi sahifadan chiqsa, brauzer ketayotgan so'rovlarni bekor qiladi. Shuning uchun uni taqiqlab bo'lmaydi, faqat hisoblash va cheklash mumkin.

### Himoya: hisoblash, cheklash, yopish

RFC 9113 10.5 shunday deydi: endpoint ushbu xususiyatlar ishlatilishini kuzatishi (SHOULD) va shubhali faollikni `ENHANCE_YOUR_CALM` xatosi bilan ulanish xatosi deb hisoblashi (MAY) mumkin. Bu RFC rapid reset'dan oldin yozilgan va uni nomlamaydi, lekin umumiy tamoyil shu. Amaliyotda uch qatlam ishlaydi:

- ulanish bo'yicha `RST_STREAM` sonini (va yangi stream'larga nisbatini) vaqt oynasida hisoblash va chegaradan oshganda `GOAWAY` bilan yopish;
- backend'ga bir vaqtda berilgan ishni stream limitidan mustaqil cheklash (navbat, handler soni chegarasi) va reset kelganda hali boshlanmagan ishni bekor qilish;
- jurnal va metrika: ulanish bo'yicha reset hisobini va yopilgan ulanishlarni ko'rish.

`GOAWAY` frame'i ulanishni tinch yoki xato bilan yopadi: unda oxirgi ishlov berilgan (aniqrog'i ishlov berilishi mumkin bo'lgan) stream raqami va xato kodi bor. `ENHANCE_YOUR_CALM` (0x0b) RFC 9113 7-bo'limga ko'ra "endpoint peer haddan tashqari yuk keltiradigan xatti-harakatni aniqladi" degani.

## Chuqurroq: model, real yo'qotish va hisob

### Bitta ulanish va uchta ulanish

Quyidagi model (simulyator, real tarmoq emas) bir xil ma'lumotni ikki xil usulda yuboradi: uchta javob stream'i, har biri 6 ta 1000 baytli bo'lak, RTT 50 ms, bitta tomonga 25 ms. Birinchi usul: bitta ulanishda bo'laklar aralashgan (HTTP/2). Ikkinchi: har stream o'z ulanishida (HTTP/1.1). Ikkala holatda 1-stream'ning ikkinchi bo'lagi yo'qotiladi. Ilovaga "tartib bilan berilgan" baytlar sonini `conn.rcvNxt` dan o'qiymiz: shu bilan stream'ning oxirgi bo'lagi ilovaga qachon berilganini topamiz.

```net run
// Bir xil ma'lumot: 3 ta javob (stream), har biri 6 ta 1000 baytli bo'lak. Server -> mijoz link'ida
// 1-streamning ikkinchi bo'lagi yo'qoladi. Yo'l: 25 ms bir tomonga, RTT 50 ms.
const MSS = 1000, CHUNKS = 6;
function scenario(shared: boolean, lose: boolean) {
  const sim = new net.Sim({ seed: 1 });
  const c = sim.host("client", { ip: "10.0.1.2/24", gateway: "10.0.1.1" });
  const r = sim.router("r1");
  const s = sim.host("server", { ip: "10.0.2.2/24", gateway: "10.0.2.1" });
  sim.connect(c, r, { delay: 1, bandwidth: 1e9 }, { b: "10.0.1.1/24" });
  let count = 0;
  const target = shared ? 4 : 2; // 1-streamning ikkinchi bo'lagi ulanishdagi nechanchi segment
  sim.connect(r, s, { delay: 24, bandwidth: 100e6, drop: (p: any, _n: number, dir: number) =>
    lose && dir === 1 && p.data?.srcPort === 4430 && p.data.len > 0 && ++count === target }, { a: "10.0.2.1/24" });
  // plans[i][k] - i-ulanishning k-bo'lagi qaysi streamga tegishli
  const plans = shared
    ? [Array.from({ length: 3 * CHUNKS }, (_, k) => (k % 3) + 1)]
    : [1, 2, 3].map((st) => Array.from({ length: CHUNKS }, () => st));
  const done: Record<number, number> = {};
  plans.forEach((plan, i) => {
    s.tcp.listen(4430 + i, (conn) => conn.write(plan.length * MSS), { mss: MSS, cc: "newreno", initialCwnd: 20 });
    const conn = c.tcp.connect("10.0.2.2", 4430 + i, { mss: MSS, cc: "newreno" });
    let seen = 0;
    conn.on("data", () => {
      const inOrder = Math.floor((conn.rcvNxt - 1) / MSS); // ilovaga tartib bo'yicha berilgan bo'laklar
      for (; seen < inOrder; seen++) done[plan[seen]] = sim.now; // stream'ning oxirgi bo'lagi vaqti
    });
  });
  sim.run({ until: 3000 });
  return [1, 2, 3].map((st) => +done[st].toFixed(1));
}
net.table([
  { ulanish: "bitta (HTTP/2)", yoqotishsiz: scenario(true, false).join(" / "), "1-segment yo'qolsa": scenario(true, true).join(" / ") },
  { ulanish: "uchta (HTTP/1.1)", yoqotishsiz: scenario(false, false).join(" / "), "1-segment yo'qolsa": scenario(false, true).join(" / ") },
]);
```

```text
 ulanish          | yoqotishsiz           | 1-segment yo'qolsa
------------------+-----------------------+---------------------
 bitta (HTTP/2)   | 101.4 / 101.4 / 101.5 | 151 / 151 / 151
 uchta (HTTP/1.1) | 100.5 / 101 / 101.5   | 150.6 / 101 / 101.5
```

Yo'qotishsiz holatda ikkala usul bir xil (101 ms atrofida: handshake va yo'l kechikishi). Yo'qotish bo'lganda bitta ulanishda uchala stream 151 ms da tugaydi: har biri bitta qo'shimcha RTT (50 ms) kutdi, garchi 2 va 3-stream'ning ma'lumoti yo'qolmagan bo'lsa ham. Uchta ulanishda faqat 1-stream kechikdi (150.6 ms), qolgan ikkitasi 101 ms da tugadi. Bu bitta yo'qotishli, qisqa ssenariy: haqiqiy ta'sir yo'qotish soniga, RTT'ga va yuborilayotgan hajmga bog'liq, modeldagi raqamlar o'lchov emas, mantiq namoyishi.

### Real tarmoqda: veth, iptables va tshark

Real yo'qotishni ko'rish uchun ikkita namespace'ni veth bilan ulab (192.0.2.1 va 192.0.2.2), serverda `nghttpd`, mijozda esa Node.js `http2` mijozi ishlatdik. Mijoz tomonida `iptables` (INPUT zanjiri, TCP'ga o'tishdan oldin, tcpdump esa undan oldin ko'radi) har beshinchi katta segmentni tashlab yubordi. `tcpdump -Z root` bilan olingan faylni tshark yo'qotish belgilari bo'yicha filtrladi:

```bash
ip netns exec l79c iptables -A INPUT -p tcp --sport 18079 -m length --length 1000:1600 \
  -m statistic --mode nth --every 1000 --packet 5 -j DROP
ip netns exec l79c tcpdump -Z root -i v79a -nn -U -w l079.pcap 'tcp port 18079' &
ip netns exec l79c node l079-client.mjs
tshark -r l079.pcap -n -Y 'tcp.analysis.flags && !tcp.analysis.window_update'
```

```text
   21   0.002489    192.0.2.1 → 192.0.2.2    TCP 78 [TCP Dup ACK 19#1] 39692 → 18079 [ACK] Seq=110 Ack=7256 Win=76800 Len=0 TSval=3197449561 TSecr=3908148441 SLE=8704 SRE=11600
   23   0.002491    192.0.2.1 → 192.0.2.2    TCP 78 [TCP Dup ACK 19#2] 39692 → 18079 [ACK] Seq=110 Ack=7256 Win=76800 Len=0 TSval=3197449561 TSecr=3908148441 SLE=8704 SRE=13048
   25   0.002527    192.0.2.1 → 192.0.2.2    TCP 78 [TCP Dup ACK 19#3] 39692 → 18079 [ACK] Seq=110 Ack=7256 Win=76800 Len=0 TSval=3197449561 TSecr=3908148441 SLE=8704 SRE=14496
   35   0.002582    192.0.2.1 → 192.0.2.2    TCP 78 [TCP Dup ACK 19#4] 39692 → 18079 [ACK] Seq=110 Ack=7256 Win=76800 Len=0 TSval=3197449561 TSecr=3908148441 SLE=8704 SRE=26080
   42   0.002619    192.0.2.1 → 192.0.2.2    TCP 78 [TCP Dup ACK 19#5] 39692 → 18079 [ACK] Seq=110 Ack=7256 Win=76800 Len=0 TSval=3197449561 TSecr=3908148441 SLE=8704 SRE=36216
   43   0.002623    192.0.2.2 → 192.0.2.1    TCP 1514 [TCP Fast Retransmission] 18079 → 39692 [ACK] Seq=7256 Ack=110 Win=65536 Len=1448 TSval=3908148441 TSecr=3197449561
```

Chiqishda ketma-ketlik shunday: `Seq=7256` dagi segmentni iptables tashlab yubordi (tcpdump uni ko'radi, lekin TCP'ga yetmaydi). Keyingi segmentlar kelgani sari mijoz bir xil `Ack=7256` ni takrorladi (beshta Dup ACK), SACK bloklari (`SLE` va `SRE`) bilan "7256 yo'q, 8704 dan keyingisi bor" deb bildirdi. Beshinchi Dup ACK'dan 0.004 ms keyin server `Fast Retransmission` yubordi. Shu davr ichida mijoz TCP'si 8704 dan keyingi baytlarni buferda ushlab turdi va HTTP/2 qatlamiga bermadi: stream'lar kutdi.

Halol izoh: veth'da RTT 0.1 ms atrofida, shuning uchun tiklanish millisekunddan kam davom etdi va stream'lar orasidagi kechikish mijoz tomonida sezilmadi. Sakkizta yugurishda katta fayl 9-15 ms da tugadi, bittasida 225 ms (yo'qotish oxirgi segmentlarga tushgan holatga mos, biz buni alohida tshark bilan tekshirmadik), kichik stream'lar 6-10 ms. `tc netem` bu muhitda yo'q, shuning uchun kechikishni ko'rsatadigan haqiqiy HoL tajribasi o'rniga yuqoridagi model ishlatildi. Real yo'lda RTT o'n va yuz millisekund, shuning uchun bir RTT kechikish sezilarli bo'ladi.

### Reset hisobi: ochiq stream soni va backend ishi

Endi ikkinchi muammoni modellaymiz. Bu hisob modeli: vaqt hisobga olinmaydi, faqat hodisalar tartibi. Server `MAX_CONCURRENT_STREAMS = 100` e'lon qilgan. Ikki naqsh: "oddiy" (100 tadan to'lqin: ochiladi, javob olinadi, yopiladi) va "ochib-yopish" (har stream ochilib darhol reset qilinadi). Har bir naqsh to'rt sxemada hisoblanadi: faqat stream soni cheklangan (limit), handler soni cheklangan (100), handler cheklovi bilan reset hisobi (50 ta resetdan keyin GOAWAY).

```net run
// Model: server MAX_CONCURRENT_STREAMS=100 e'lon qilgan. Streamlar holati (RFC 9113 5.1.2: faqat open va half-closed
// hisobga kiradi) va backend'da boshlangan ish alohida sanaladi. Vaqt hisobga olinmaydi, faqat hodisalar tartibi.
type Policy = { nom: string; handlerCap: number; resetGuard: number };
function run(pattern: "oddiy" | "ochib-yopish", p: Policy, total = 300) {
  const LIMIT = 100;
  let open = 0, maxOpen = 0, started = 0, wasted = 0, running = 0, resets = 0, closedConn = false;
  const queue: number[] = [];           // handler'ga navbat kutayotgan so'rovlar
  const begun = new Set<number>();        // handler'i boshlangan so'rovlar
  const startHandler = (id: number) => { running++; started++; begun.add(id); };
  const openStream = (id: number) => {
    open++; maxOpen = Math.max(maxOpen, open);
    if (running < p.handlerCap) startHandler(id); else queue.push(id);
  };
  const closeStream = (id: number, byReset: boolean) => {
    open--;
    if (byReset) { resets++; if (begun.has(id)) wasted++; const k = queue.indexOf(id); if (k >= 0) queue.splice(k, 1); }
  };
  if (pattern === "oddiy") {
    // 100 tadan to'lqin: ochiladi, javob olinadi, yopiladi (handler tugaydi)
    for (let w = 0; w < total / LIMIT; w++) {
      for (let i = 0; i < LIMIT; i++) openStream(w * LIMIT + i);
      for (let i = 0; i < LIMIT; i++) { closeStream(w * LIMIT + i, false); running--; if (queue.length) startHandler(queue.shift()!); }
    }
  } else {
    for (let i = 0; i < total && !closedConn; i++) {
      openStream(i);
      closeStream(i, true);                // RST_STREAM darhol keldi; handler (boshlangan bo'lsa) ishlayveradi
      if (p.resetGuard && resets >= p.resetGuard) closedConn = true; // GOAWAY(ENHANCE_YOUR_CALM)
    }
  }
  return { sxema: p.nom, naqsh: pattern, max_ochiq_stream: maxOpen, backend_boshlandi: started, behuda_ish: wasted };
}
const naive: Policy = { nom: "limit faqat stream soni", handlerCap: Infinity, resetGuard: 0 };
const cap: Policy = { nom: "handler cheklovi (100)", handlerCap: 100, resetGuard: 0 };
const guard: Policy = { nom: "handler cheklovi + reset hisobi", handlerCap: 100, resetGuard: 50 };
net.table([run("oddiy", naive), run("ochib-yopish", naive), run("ochib-yopish", cap), run("ochib-yopish", guard)]);
```

```text
 sxema                           | naqsh        | max_ochiq_stream | backend_boshlandi | behuda_ish
---------------------------------+--------------+------------------+-------------------+------------
 limit faqat stream soni         | oddiy        | 100              | 300               | 0
 limit faqat stream soni         | ochib-yopish | 1                | 300               | 300
 handler cheklovi (100)          | ochib-yopish | 1                | 100               | 100
 handler cheklovi + reset hisobi | ochib-yopish | 1                | 50                | 50
```

Jadval hisob-kitob (hech narsa yuborilmaydi). `max_ochiq_stream` limit ishlayotganini ko'rsatadi: oddiy naqshda 100, ochib-yopishda 1. Demak limit "buzilmadi", lekin ochib-yopish 300 stream'ning hammasi uchun backend ishi boshlangan (`backend_boshlandi` = 300, `behuda_ish` = 300: reset kelganda ish allaqachon ketgan edi). Handler cheklovi bir vaqtdagi ishni 100 ga tushiradi (qolgani navbatda turadi va reset kelsa bekor qilinadi). Reset hisobi esa ulanishni 50-resetda yopadi va hisobni 50 da to'xtatadi. Ikkala chora birgalikda ishlaydi: biri har ulanishdagi bir vaqtdagi yukni, ikkinchisi umumiy tezlikni cheklaydi.

Real serverlar buni qanday qiladi? Go'ning `net/http` HTTP/2 qismida handler'lar soni e'lon qilingan stream limitidan oshmaydi, navbat limitning to'rt barobaridan oshsa, ulanish `ENHANCE_YOUR_CALM` bilan yopiladi (kodda `too_many_early_resets`). HAProxy hujjatida `tune.h2.fe.max-rst-at-once` (bir vaqtda ishlanadigan RST_STREAM soni: oshgach ulanish past ustuvorlikli navbatga qo'yiladi), `tune.h2.fe.glitches-threshold` (ulanishdagi "g'alati" hodisalar chegarasi, 0 - o'chiq, 75% da `GOAWAY`, keyin ulanish uziladi) va `tune.h2.fe.max-total-streams` (bitta ulanishdagi umumiy stream'lar chegarasi, so'ng muloyim `GOAWAY`) bor. Hujjatda ta'kidlanishicha, `glitches-threshold` uchun noldan farqli qiymat yuzlar yoki minglar bo'lishi kerak, aks holda biroz noto'g'ri mijozlar ham zarar ko'radi. Aniq nomlar versiyaga bog'liq: o'zingizning versiyangiz hujjatini tekshiring.

## Misol: ulanish qo'riqchisi

Hisoblash va chegaralash mantig'ini o'zingiz yozasiz. Qo'riqchi `RST_STREAM` va yangi stream ochuvchi `HEADERS` ni vaqt oynasida sanaydi va resetlar chegaradan oshgan, yangi stream'larga nisbati yuqori bo'lganda `GOAWAY` (`ENHANCE_YOUR_CALM`) qaror qiladi. Bu faqat kuzatuv va qaror: hech qanday trafik yaratilmaydi.

### Mashq: reset oqimi qo'riqchisi

```net run
type Policy = { windowMs: number; maxResets: number; minRatio: number };
type Chunk = { t: number; bytes: Uint8Array }; // t - kelgan vaqt (ms), bytes - butun frame'lar
type Verdict = { action: "ok" } | { action: "goaway"; at: number; lastStream: number; frame: Uint8Array };

// Mijozdan kelgan frame oqimini kuzatadi va ulanishni yopish kerakmi, hal qiladi.
function guard(chunks: Chunk[], p: Policy): Verdict {
  // TODO: RST_STREAM va yangi stream ochuvchi HEADERS'larni oxirgi p.windowMs ichida sanang.
  return { action: "ok" };
}

const f = net.http2.frame;
const rst = (id: number) => f({ type: "RST_STREAM", stream: id, payload: net.hex("00000008") }); // CANCEL
const pair = (i: number) => net.concat(f({ type: "HEADERS", flags: 0x05, stream: 2 * i + 1 }), rst(2 * i + 1));
const burst = Array.from({ length: 30 }, (_, i) => ({ t: i, bytes: pair(i) }));
const v = guard(burst, { windowMs: 1000, maxResets: 10, minRatio: 0.5 });
console.log(v.action, v.action === "goaway" ? `t=${v.at} ms, lastStream=${v.lastStream}` : "");
```

```net test
const tg = net.http2.frame;
const tCancel = (id: number) => tg({ type: "RST_STREAM", stream: id, payload: net.hex("00000008") });
const tReq = (id: number) => tg({ type: "HEADERS", flags: 0x05, stream: id });
const tPol = { windowMs: 1000, maxResets: 100, minRatio: 0.5 };
const tBurst = Array.from({ length: 200 }, (_, i) => ({ t: i * 0.5, bytes: net.concat(tReq(2 * i + 1), tCancel(2 * i + 1)) }));
const tv = guard(tBurst, tPol);
check("tez ochish-bekor qilish: 101-reset'da GOAWAY, lastStream = 201", () => tv.action === "goaway" && tv.at === 50 && tv.lastStream === 201);
check("GOAWAY frame'i: 0-stream, ENHANCE_YOUR_CALM (0x0b), lastStream", () => {
  if (tv.action !== "goaway") return false;
  const fr = net.http2.frames(tv.frame)[0];
  return fr.typeName === "GOAWAY" && fr.stream === 0 && fr.errorCode === 0x0b && new net.Reader(fr.payload).u32() === 201;
});
const slow = Array.from({ length: 200 }, (_, i) => ({ t: i * 100, bytes: net.concat(tReq(2 * i + 1), tCancel(2 * i + 1)) }));
check("sekin oqim: 1 soniyada 10 ta reset, jami 200 ta bo'lsa ham ruxsat", () => guard(slow, tPol).action === "ok");
const busy = Array.from({ length: 1000 }, (_, i) => ({ t: i * 0.5, bytes: i % 7 === 0 ? net.concat(tReq(2 * i + 1), tCancel(2 * i + 1)) : tReq(2 * i + 1) }));
check("ko'p so'rov, kam reset (143/1000): nisbat 0.5 dan kichik, ruxsat", () => guard(busy, tPol).action === "ok");
const waves = [0, 5000].flatMap((base, w) => Array.from({ length: 90 }, (_, i) => ({ t: base + i, bytes: net.concat(tReq(2 * (w * 90 + i) + 1), tCancel(2 * (w * 90 + i) + 1)) })));
check("90 ta reset, 5 soniyadan keyin yana 90 ta: oyna bo'yicha chegaradan oshmaydi", () => guard(waves, tPol).action === "ok");
const mixed = [{ t: 0, bytes: net.concat(tg({ type: "SETTINGS" }), tg({ type: "PING", payload: new Uint8Array(8) }), tg({ type: "WINDOW_UPDATE", payload: net.hex("00000100") })) }, ...tBurst.slice(0, 120)];
check("boshqa frame'lar sanalmaydi, preface'siz ham ishlaydi", () => { const r = guard(mixed, { windowMs: 1000, maxResets: 100, minRatio: 0.5 }); return r.action === "goaway" && r.at === 50 && r.lastStream === 201; });
```

Starter har doim `ok` chiqaradi va testlarning bir qismidan yiqiladi; yechim esa namuna oqimi (30 ta ochib-yopish, chegara 10) uchun `goaway t=10 ms, lastStream=21` chiqaradi: 11-reset 10-millisekundda keldi, shu paytgacha eng katta stream raqami 21. Boshlash tartibi: avval frame'larni o'qing va `HEADERS`/`RST_STREAM` ni ajrating, keyin oyna, oxirida nisbat va GOAWAY.

## Qachon qo'llamaslik kerak

- **Barcha muammoni `MAX_CONCURRENT_STREAMS` bilan hal qilishga urinish.** U bir vaqtdagi ochiq stream'larni cheklaydi, tezlikni emas. Uni haddan tashqari kamaytirish (Cloudflare tajribasi: 64 da SETTINGS'ni kutmay 100 deb hisoblaydigan qonuniy mijozlar uzildi, limit 100 ga o'zgartirildi) foydalanuvchilarga zarar qiladi, ochib-yopish naqshini esa to'xtatmaydi.
- **RST_STREAM'ni umuman taqiqlash.** U foydalanuvchi sahifadan chiqqanda yoki yuklashni to'xtatganda qonuniy ishlatiladi. Nisbat va oyna bilan baholang, faqat son bilan emas.
- **Faqat IP bo'yicha bloklash.** Hujum ko'p manbadan kelishi mumkin, qonuniy mijozlar esa NAT ortida bitta manzilni ulashadi. Ulanish darajasidagi hisob (har ulanishga alohida) IP ro'yxatidan muhimroq.
- **HoL'ni "HTTP/2'ni o'chirish" bilan davolash.** Ko'p hollarda HTTP/2 baribir tezroq: bitta handshake va HPACK. O'chirishdan oldin yo'qotish va RTT'ni o'lchang, `tcp.analysis.retransmission` hisoblagichini ko'ring. Haqiqiy yechim - HTTP/3 (QUIC) yoki yo'qotishni kamaytirish.
- **Kichik oynalar va chegaralar bilan "ishonchlilik" tuyg'usi.** Qo'riqchi yaxshi o'lchangan chegarasiz o'zi muammo manbai bo'ladi: ishlab chiqarishga chiqarishdan oldin "faqat jurnal" rejimida ishlating.
- **Mijoz tomonidagi himoya o'rniga.** Bu darsdagi qo'riqchi serverga mo'ljallangan. Ulanish haqiqatan ham serverdan o'tib ketsa (proxy, CDN), chegarani proxy'da qo'ying: backend'ga yetib borgan ish allaqachon sarflangan.

## Production'da

- Metrika: ulanish va umumiy hisobda `RST_STREAM` soni, ularning yangi stream'larga nisbati, `GOAWAY` yuborilgan ulanishlar (xato kodi bo'yicha, ayniqsa `ENHANCE_YOUR_CALM`) va stream limiti to'lgan ulanishlar. Sakrash yuz bersa, qaysi mijoz va qaysi ulanish ekanini jurnaldan toping.
- Paketlar: `tshark -Y 'http2.type==3'` reset'larni, `-e http2.rst_stream.error` esa ularning xato kodlarini ko'rsatadi; `http2.goaway.error` va `http2.goaway.last_stream_id` maydonlari `GOAWAY` uchun (maydon nomlarini o'z tshark versiyangizda `tshark -G fields` bilan tekshiring).
- Node.js'da `session.on("stream", ...)` va `stream.on("close", ...)` ichida `stream.rstCode` bilan hisob yuritish mumkin. Real ishga tushirishda (10 ta stream, ulardan ikkitasi mijoz tomonidan bekor qilingan) hisob `session yopildi: stream=10 cancel=2 nisbat=0.20` chiqardi: oddiy brauzer ishlatuvchisi uchun shunday nisbat qonuniy, hujumda u birga yaqinlashadi. Hisob uchun `http2.constants.NGHTTP2_CANCEL` va `NGHTTP2_ENHANCE_YOUR_CALM` (11) ishlatiladi; ulanishni yopish uchun `session.goaway(code)` mavjud.
- Reverse proxy sozlamalari: ulanishdagi umumiy stream va reset chegaralarini, hamda handler/navbat cheklovlarini yoqing (HAProxy misoli yuqorida; nginx va Envoy'da mos parametrlarni versiya hujjatidan tekshiring).
- Dasturiy ta'minotni yangilab turing: rapid reset ko'p implementatsiyada tuzatildi, tuzatish odatda aynan reset hisobi va navbat cheklovi bilan bog'liq.
- HoL uchun: `tcp.analysis.retransmission`, `tcp.analysis.fast_retransmission` hisoblagichlari va mijoz tomonidagi TTFB/yuklash vaqti taqsimotini (p50 bilan birga p95-p99) kuzating. Yo'qotishli tarmoqda uzoq dum ko'rsatgichi HoL ning belgisi.

## Xulosa

- HTTP/2 hamma stream'ni bitta TCP oqimiga joylaydi: bitta yo'qolgan segment boshqa stream'larning kelgan baytlarini ham teshik to'lguncha kutdiradi (modelda 101.4 dan 151 ms gacha, bir RTT).
- Real veth tajribasida yo'qotish Dup ACK'lar, SACK bloklari va Fast Retransmission bilan ko'rindi; tiklanish veth'da tez bo'lgani uchun kechikish sezilmadi, ta'sir RTT bilan o'sadi.
- `MAX_CONCURRENT_STREAMS` faqat ochiq stream'larni cheklaydi; reset qilingan stream hisobga kirmaydi, shuning uchun ochib-yopish naqshi limitni aylanib o'tadi va backend ishini ko'paytiradi (rapid reset, CVE-2023-44487).
- Himoya: ulanish bo'yicha reset soni va nisbatini oynada hisoblash, chegaradan oshganda `GOAWAY` (`ENHANCE_YOUR_CALM`), backend ishini cheklash va metrikalar.
- Limitni haddan tashqari pasaytirish yoki faqat IP bloklash yetarli emas; chegaralar o'z trafigingiz o'lchovidan olinadi.
- QUIC stream'larni transportda mustaqil qiladi: faqat yo'qolgan paketdagi stream'lar kutadi (RFC 9000 13).
