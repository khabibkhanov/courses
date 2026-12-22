---
n: 41
slug: tcp-yopish
title: "Ulanishni yopish: FIN, RST, half-close va TIME_WAIT"
summary: "TCP ulanishi qanday yopiladi: har yo'nalish alohida FIN bilan yopiladi, shu sababli half-close mumkin. Ketma-ket va bir vaqtda yopish holatlari, CLOSE_WAIT va FIN_WAIT_2 da qotib qolish, RST nima uchun yuboriladi (yopiq port, abort, yopilgan socket'ga kelgan ma'lumot) va ECONNRESET, EPIPE xatolarining kelib chiqishi. TIME_WAIT nega kerak, uni kim ushlab turadi, Linux'da yangi SYN'ni qabul qilishi va RFC 1337 haqida. Hammasi real tcpdump va ss chiqishi hamda simulyator holat jadvallari bilan ko'rsatiladi."
duration: 55
sources:
  - id: rfc9293
    note: "3.3.2 (holatlar), 3.5.2 (reset yuborish qoidalari), 3.6 (yopish: ketma-ket va bir vaqtda), 3.6.1 (half-closed, TIME-WAIT 2*MSL, TIME-WAIT'dan yangi SYN), 3.10.7.4 (TIME-WAIT'da SYN va timestamps)"
  - id: rfc1337
    note: "1-4 bo'limlar: TIME-WAIT assassination, uchta xavf (H1-H3) va tavsiya etilgan yechim (TIME-WAIT'da RST'ni e'tiborsiz qoldirish)"
  - id: man-tcp7
    note: "TCP_LINGER2 (orphan FIN_WAIT2 umri) va tcp_fin_timeout, tcp_syncookies kabi /proc sozlamalari bo'limi"
quiz:
  - q: "Darsdagi ushlashda server avval FIN yubordi, mijoz esa uni ACK qildi, lekin o'z FIN'ini 0.3 s keyin yubordi. Shu oraliqda mijoz qaysi holatda va uzoq cho'zilsa nimani bildiradi?"
    options:
      - "FIN_WAIT_2: mijoz serverning FIN'ini hali kutyapti; uzayishi server ilovasi qotganini bildiradi"
      - "CLOSE_WAIT: ilova socket'ni hali yopmagan; uzoq turishi odatda socket sizishi belgisi"
      - "TIME_WAIT: mijoz faol yopuvchi bo'lib 2*MSL kutyapti; uzayishi port'lar tugashini bildiradi"
      - "LAST_ACK: mijoz oxirgi ACK'ni kutyapti; uzayishi yo'lda paketlar yo'qolayotganini bildiradi"
    answer: 1
    explain: "FIN'ni qabul qilib ACK yuborgan tomon ilova `close()` chaqirguncha CLOSE_WAIT'da turadi: yadro o'zi yopmaydi. FIN_WAIT_2 va TIME_WAIT faol yopuvchining holatlari, LAST_ACK esa CLOSE_WAIT'dan keyin FIN yuborilgach boshlanadi."
  - q: "API gateway'da `ss -tan` 25 000 ta TIME_WAIT ko'rsatdi, orqadagi servislarga ulanishlar uchun. Gateway har so'rovdan keyin ulanishni o'zi yopadi. Nima to'g'ri?"
    options:
      - "`tcp_max_tw_buckets` ni kamaytirib, TIME_WAIT yozuvlarini yo'qotish kerak"
      - "Bu servislarning xatosi: ular ulanishni kech yopib, gateway'da TIME_WAIT yig'yapti"
      - "TIME_WAIT faqat server tomonida bo'ladi, demak `ss` hisoboti xato o'qilgan"
      - "Faol yopuvchi gateway'ning o'zi; u keep-alive pool ishlatishi kerak"
    answer: 3
    explain: "2*MSL kutish faol yopuvchida bo'ladi va 4-tuple'ni band qiladi. Kamaytirish hujjatda ham tavsiya etilmaydi (yozuv darhol o'chiriladi, himoya yo'qoladi). Ulanishni qayta ishlatish yangi ulanish va TIME_WAIT sonini kamaytiradi."
  - q: "Node.js klient keep-alive ulanishda ba'zan `ECONNRESET` / `socket hang up` oladi. Ushlashda: server FIN yuborgan (idle timeout), klient 0.3 s keyin so'rov yuborgan, server RST bilan javob bergan. Sabab nima?"
    options:
      - "Klient server FIN yuborib yopib bo'lgan ulanishga so'rov yozdi"
      - "Server TCP buferi to'lib ketdi va ulanishni RST bilan uzdi"
      - "Yo'ldagi firewall idle ulanishni o'zi RST bilan kesib tashladi"
      - "Eski TIME_WAIT tugamagani uchun server yangi so'rovni rad etdi"
    answer: 0
    explain: "Server idle ulanishni yopganda klient FIN'ni olguncha yangi so'rov yuborishi mumkin: bu poyga. Yopilgan socket'ga kelgan ma'lumotga yadro RST yuboradi; ushlashda klientning keyingi yozishi `EPIPE` bilan tugadi, javob kutayotgan o'qish esa `ECONNRESET` bilan tugashi mumkin (Node.js'da `socket hang up`). Yechim: klient keep-alive timeout'ini serverdan qisqa qiling va idempotent so'rovni yangi ulanishda takrorlang (60-dars)."
  - q: "Mijoz `shutdown(SHUT_WR)` qildi va javobni kutmoqda; server FIN'dan keyin 12 bayt javob yubordi va yopdi. Mijoz javobni oldimi?"
    options:
      - "Yo'q: FIN yuborilgach, ulanish ikkala yo'nalishda ham yopilib bo'ladi"
      - "Yo'q: server FIN'ni olgan zahoti RST yuborib, ulanishni uzib tashlaydi"
      - "Faqat server TIME_WAIT'da bo'lsa: yopilgan socket'dan javob shunda keladi"
      - "Ha: bu half-close, mijoz FIN_WAIT_2 da qabul qilishda davom etadi"
    answer: 3
    explain: "FIN faqat o'sha yo'nalishni yopadi (RFC 9293 3.6.1). Ushlashda server FIN'dan keyin `length 12` ma'lumot yubordi va faqat keyin o'z FIN'ini. Ilova tomonida buning uchun yozish tomonini yopib o'qishni davom ettiradigan API kerak (`shutdown(SHUT_WR)`, Node.js'da `allowHalfOpen`)."
  - q: "Bitta klient mashinadan bitta server `ip:port` ga ephemeral port oralig'i 32768-60999 va TIME_WAIT 60 s bo'lganda, faol yopuvchi klient uzoq vaqt davomida sekundiga eng ko'pi bilan nechta yangi ulanish ocha oladi?"
    options:
      - "60 ta: TIME_WAIT 60 s"
      - "28232 ta: portlar soni"
      - "470 ta atrofida: 28232 port / 60 s"
      - "Cheklov yo'q: TIME_WAIT faqat serverda"
    answer: 2
    explain: "TIME_WAIT 4-tuple'ni 60 s band qiladi; mijoz IP, server IP va port bir xil bo'lsa faqat mijoz porti o'zgaradi. 28232 / 60 = 470.5 ulanish/s. Shundan oshsa `connect` `EADDRNOTAVAIL` bilan yiqiladi (62-dars). Oralig'ni kengaytirish, bir nechta manba IP yoki ulanishlarni qayta ishlatish bu chegarani olib tashlaydi."
  - q: "`l_onoff=1, l_linger=0` bilan socket yopildi. Ushlashda FIN o'rniga RST ketdi. Bu qachon oqilona, qachon xavfli?"
    options:
      - "Buzilgan ulanishni abort qilishda oqilona; yuborilmagan ma'lumot yo'qolishi xavfli"
      - "Har doim oqilona: TIME_WAIT hosil bo'lmaydi va yuborilmagan ma'lumot ham yo'qolmaydi"
      - "UDP'da oqilona, chunki unda FIN yo'q; TCP'da esa xavfli, kernel RST'ni rad qiladi"
      - "Serverda har doim xavfli: RST'dan keyin u yangi ulanishlarni qabul qilmay qo'yadi"
    answer: 0
    explain: "RST yuborilmagan va tasdiqlanmagan ma'lumotni tashlab yuboradi, peer esa yopilish sababini normal EOF sifatida emas, xato sifatida ko'radi. TIME_WAIT dan qutulish uchun uni ishlatish xato yo'l: odatda yo'qolgan javoblar va `ECONNRESET`'lar hosil bo'ladi (61-dars)."
task:
  title: "Yopish holatlari bashoratchisi"
  prompt: |
    `finalStates(mode, first, afterTimeWait)` funksiyasini yozing. A mijoz (ulanishni ochgan), B server. Ulanish o'rnatilgan, keyin `first` tomon birinchi bo'lib `end()` chaqiradi (FIN yuboradi).

    - `half`: ikkinchi tomon `end()` chaqirmaydi.
    - `sequential`: ikkinchi tomon FIN'ni olgach (`CLOSE-WAIT`) o'zi ham `end()` chaqiradi.
    - `simultaneous`: ikkala tomon bir vaqtda `end()` chaqiradi.
    - `afterTimeWait`: `false` bo'lsa FIN almashinuvi tugagan, lekin TIME-WAIT taymeri hali tugamagan payt; `true` bo'lsa taymer tugagan payt.

    Funksiya ikkala tomonning holatini (`"A"` va `"B"` kalitlari) simulyatordagi nomlar bilan qaytaradi. Testlar javobingizni xuddi shu stsenariyni `net.Sim` da yurgizib olingan holatlar bilan solishtiradi.
  lang: ts
  starter: |
    type Mode = "half" | "sequential" | "simultaneous";

    // A mijoz (ulanishni ochgan), B server. `first` birinchi bo'lib end() chaqirgan tomon.
    // half: ikkinchi tomon end() chaqirmaydi; sequential: ikkinchi tomon FIN'ni olgach end() chaqiradi;
    // simultaneous: ikkala tomon bir vaqtda end() chaqiradi. afterTimeWait: TIME-WAIT taymeri tugagandan keyingi holat.
    function finalStates(mode: Mode, first: "A" | "B", afterTimeWait: boolean): { A: string; B: string } {
      // TODO: har rejim uchun ikkala tomon holatini aniqlang (first muhim emas bo'lgan rejimlar ham bor).
      const second = first === "A" ? "B" : "A";
      return { [first]: "TIME-WAIT", [second]: "CLOSED" } as { A: string; B: string };
    }

    for (const mode of ["half", "sequential", "simultaneous"] as Mode[]) console.log(mode, finalStates(mode, "A", false));
  solution: |
    type Mode = "half" | "sequential" | "simultaneous";

    // A mijoz (ulanishni ochgan), B server. `first` birinchi bo'lib end() chaqirgan tomon.
    // half: ikkinchi tomon end() chaqirmaydi; sequential: ikkinchi tomon FIN'ni olgach end() chaqiradi;
    // simultaneous: ikkala tomon bir vaqtda end() chaqiradi. afterTimeWait: TIME-WAIT taymeri tugagandan keyingi holat.
    function finalStates(mode: Mode, first: "A" | "B", afterTimeWait: boolean): { A: string; B: string } {
      const second = first === "A" ? "B" : "A";
      const out: Record<string, string> = {};
      if (mode === "half") {
        out[first] = "FIN-WAIT-2"; // FIN tasdiqlandi, narigi tomonning FIN'ini kutadi (taymer yo'q: socket orphan emas)
        out[second] = "CLOSE-WAIT"; // FIN keldi, ilova hali end() chaqirmagan
      } else if (mode === "sequential") {
        out[first] = afterTimeWait ? "CLOSED" : "TIME-WAIT"; // faol yopuvchi 2*MSL kutadi
        out[second] = "CLOSED"; // LAST-ACK dan ACK olgach darhol yopiladi
      } else {
        out[first] = out[second] = afterTimeWait ? "CLOSED" : "TIME-WAIT"; // ikkalasi CLOSING orqali TIME-WAIT'ga o'tadi
      }
      return out as { A: string; B: string };
    }

    for (const mode of ["half", "sequential", "simultaneous"] as Mode[]) console.log(mode, finalStates(mode, "A", false));
  solutionNotes: |
    - Faol yopuvchi (birinchi `end()` chaqirgan) TIME-WAIT'ga tushadi, passiv yopuvchi LAST-ACK'dan ACK olgach to'g'ridan-to'g'ri CLOSED bo'ladi: 2*MSL kutish faqat faol tomonda.
    - Bir vaqtda yopishda ikkala tomon FIN-WAIT-1'dan CLOSING orqali TIME-WAIT'ga o'tadi, shuning uchun ikkalasida ham TIME-WAIT turadi.
    - Half-close'da ikkinchi tomon CLOSE-WAIT'da qoladi va birinchisi FIN-WAIT-2'da: simulyatorda hech qanday taymer bu holatni tugatmaydi (Linux'da faqat orphan socket uchun `tcp_fin_timeout` bor, ilova hali socket'ni ushlab tursa FIN_WAIT_2 cheksiz turishi mumkin).
    - TIME-WAIT taymeri tugagach faqat TIME-WAIT'dagi tomon CLOSED bo'ladi; half-close holati esa o'zgarmaydi.
  checklist:
    - "Faol yopuvchi aniqlanadi (`first`) va TIME-WAIT faqat unda bo'ladi"
    - "Bir vaqtda yopishda ikkala tomon TIME-WAIT'da"
    - "Half-close: FIN-WAIT-2 va CLOSE-WAIT, taymer o'zgartirmaydi"
    - "`afterTimeWait` faqat TIME-WAIT'dagi tomonlarni CLOSED qiladi"
---

## Muammo

Node.js servisingiz boshqa servisga keep-alive ulanishlar bilan so'rov yuboradi. Ba'zan, kamdan-kam, so'rov `socket hang up` yoki `ECONNRESET` bilan tugaydi, qayta yuborsangiz o'tadi. Boshqa kuni API gateway mashinasida `ss -tan | grep -c TIME-WAIT` 25 000 chiqadi va yangi ulanishlar `EADDRNOTAVAIL` bilan yiqila boshlaydi. Uchinchi holat: serverda `CLOSE-WAIT` ulanishlar soni soatlar davomida faqat o'sib boradi va oxiri `EMFILE` (fayl deskriptorlari tugadi) bilan servis yiqiladi.

Uchala holat ham bitta mexanizmning turli tomonlari: ulanishni yopish. Ulanishni o'rnatish uch paket, yopish esa murakkabroq, chunki TCP'da ikki yo'nalish bir-biridan mustaqil yopiladi, kimdir yopishni birinchi boshlaydi va kimdir uzoq vaqt "to'xtab turadi". Bu darsda shu jarayonni paketlar va holatlar darajasida ko'ramiz.

## Asosiy g'oya

### Har yo'nalish alohida yopiladi

TCP ulanishi ikki oqimdan iborat: mijozdan serverga va serverdan mijozga. Tomon "yuboradigan ma'lumotim qolmadi" deganda `FIN` flag'li segment yuboradi. `FIN`, xuddi `SYN` kabi, bitta sequence raqamini egallaydi, shuning uchun uni ham ACK bilan tasdiqlash mumkin. Qarshi tomon FIN'ni tasdiqlaydi, lekin o'zi hali yuboradigan ma'lumoti bo'lsa, yuborishda davom etadi. Shunday ulanish **half-closed** deyiladi: bir yo'nalishda yopilgan, ikkinchisida ochiq (RFC 9293, 3.6.1).

Tipik yopish (ketma-ket) shunday:

```mermaid
sequenceDiagram
    participant A as "faol yopuvchi"
    participant P as "passiv tomon"
    Note over A,P: ESTABLISHED
    A->>P: "FIN, seq = u"
    Note over A: FIN-WAIT-1
    P->>A: "ACK, ack = u + 1"
    Note over A: FIN-WAIT-2
    Note over P: CLOSE-WAIT
    P->>A: "FIN, seq = v"
    Note over P: LAST-ACK
    A->>P: "ACK, ack = v + 1"
    Note over A: TIME-WAIT
    Note over P: CLOSED
    Note over A: "2*MSL kutadi, keyin CLOSED"
```

Birinchi `close()` chaqirgan tomon **faol yopuvchi** (active closer). U `FIN-WAIT-1` ga o'tadi, FIN'ning ACK'ini olgach `FIN-WAIT-2` ga (narigi tomonning FIN'ini kutadi). Narigi tomon FIN'ni olib `CLOSE-WAIT`ga o'tadi va u yerda ilova o'z `close()` ini chaqirguncha turadi. Ilova yopgach, u FIN yuboradi (`LAST-ACK`), faol tomonning ACK'ini olgach `CLOSED` bo'ladi. Faol tomon esa `TIME-WAIT`da qoladi. Ikki FIN'ni ba'zan ketma-ket emas, bitta paketga qo'shib bo'ladi: agar passiv tomonning ilovasi FIN kelgan zahoti yopsa, ACK va FIN birga ketadi va yopish 3 paket bo'ladi (ketma-ket yopish deyilgani shu).

Ikki tomon bir vaqtda yopsa (simultaneous close), ikkalasi `FIN-WAIT-1` da turib ikkinchisining FIN'ini oladi, `CLOSING` holatiga o'tadi va ikkalasi `TIME-WAIT` ga tushadi (RFC 9293, 3.6).

### RST: ulanishni keskin uzish

`RST` flag'li segment "bu ulanish yo'q yoki men uni bekor qilaman" degani. U ACK'ni kutmaydi, yuborilmagan ma'lumotni tashlab yuboradi va qabul qilgan tomon ulanishni darhol yopadi. RST bir necha vaziyatda yuboriladi (RFC 9293, 3.5.2 va 3.6.1; quyida Linux'da o'lchaymiz):

- mavjud bo'lmagan ulanishga (masalan, yopiq portga SYN) segment kelganda;
- ilova ulanishni abort qilganda (Linux'da `SO_LINGER` ni `l_onoff=1, l_linger=0` qilib `close()` chaqirish, Node.js'da `socket.resetAndDestroy()`);
- yopilgan socket'ga ma'lumot kelganda (ilova allaqachon `close()` chaqirgan, yadro yangi ma'lumotni qabul qilolmaydi);
- RFC 9293 3.6.1 bo'yicha: ilova yopganda hali o'qilmagan ma'lumot qolgan bo'lsa, half-duplex yopishni amalga oshirgan tomon RST yuborishi kerak (SHOULD), chunki ma'lumot yo'qolganini bildirish lozim.

Qabul qilgan tomonda RST normal EOF'dan farqli: o'qish `ECONNRESET` bilan, yozish `EPIPE` bilan tugaydi. Normal yopishda esa o'qish `0` bayt (EOF) qaytaradi. Ilova bu ikkisini farqlashi kerak: EOF kutilgan yakun, `ECONNRESET` esa ma'lumot yo'qolgan bo'lishi mumkin degani.

### TIME_WAIT nega kerak

Faol yopuvchi oxirgi ACK'ni yuborgach darhol `CLOSED`ga o'tmaydi, `TIME-WAIT` da kutadi. Buning ikki sababi bor:

1. Oxirgi ACK yo'qolishi mumkin. Passiv tomon FIN'ni qayta yuboradi; faol tomon hali TIME-WAIT'da bo'lsa, uni qayta ACK qila oladi. Aks holda javob o'rniga RST ketib, passiv tomon yopilishni xato deb biladi.
2. Eski ulanishning tarmoqda ushlanib qolgan segmentlari yangi ulanishga (xuddi shu 4-tuple) aralashmasligi kerak. Kutish davomida bunday segmentlar yo'qoladi (RFC 9293, 3.4.1).

Standart muddat `2 * MSL`, MSL (maximum segment lifetime) 2 daqiqa deb qabul qilingan (3.4.2), ya'ni 4 daqiqa. Linux doimiy 60 soniya ishlatadi: quyidagi `ss` chiqishida taymer `59sec` dan boshlanadi. Muhim: TIME-WAIT'ni **faol yopuvchi** ushlab turadi. Server yopsa serverda, mijoz yopsa mijozda.

## Chuqurroq: CLOSE_WAIT, FIN_WAIT_2, TIME_WAIT bilan muammolar

### CLOSE_WAIT: ilova yopmagan

`CLOSE-WAIT` yadro tomonidan hech qachon tugatilmaydi: u ilovaning `close()` chaqirishini kutadi. Agar servis qarshi tomon yopgan socket'larni yopishni unutsa (xato yo'lida, timeout'da, yoki pool'da), ular `CLOSE-WAIT` da to'planib boradi va fayl deskriptorlari tugaguncha o'sadi. Bu doim ilovaning xatosi: sozlash bilan davolanmaydi. Node.js'da `socket.on("end")` kelganda va `allowHalfOpen: false` bo'lsa, yopish avtomatik, lekin `allowHalfOpen: true` bilan (yoki HTTP agent'larning pool xatosida) yopish sizning mas'uliyatingiz.

### FIN_WAIT_2: kutilmagan FIN

Faol tomon FIN'ni ACK qildirgach, narigi tomon yopguncha `FIN-WAIT-2` da turadi. Agar ilova faqat yozish tomonini yopgan bo'lsa (`shutdown(SHUT_WR)`), socket orphan emas va u cheksiz turishi mumkin: bu to'g'ri "faqat qabul qilish" holati. Agar ilova socket'ni to'liq `close()` qilgan bo'lsa (orphan), Linux uni `tcp_fin_timeout` (default 60 s) dan keyin o'zi uzadi: hujjat aytishicha, aks holda orphan narigi tomon yopishini abadiy kutib qolardi. `TCP_LINGER2` socket opsiyasi shu muddatni bitta socket uchun o'zgartiradi (tcp(7)).

### TIME_WAIT va 4-tuple

TIME-WAIT yozuvi 4-tuple'ni (mijoz IP, mijoz port, server IP, server port) band qiladi. Server tomonida faqat bir 4-tuple band, bu yangi mijozlarga xalaqit bermaydi. Mijoz tomonida esa server IP va port bir xil bo'lgani uchun faqat mijoz porti o'zgaradi: Linux'da ephemeral port oralig'i default `32768-60999` (28232 port). 60 soniyalik TIME-WAIT bilan bitta serverga uzoq muddat barqaror ocha oladigan ulanishlar tezligi `28232 / 60 = 470` ulanish/s atrofida. Undan oshsa, `connect` `EADDRNOTAVAIL` bilan yiqiladi (connect(2): ephemeral oraliqdagi hamma port band) va 62-darsda batafsil ko'riladi.

Linux'ning TIME-WAIT bilan ishlashi RFC 9293'dan biroz farq qiladi. Birinchidan, 3.6.1 bo'yicha TIME-WAIT'dagi tomon yangi SYN'ni qabul qilishi mumkin (MAY), agar yangi ISN eskisidan katta bo'lsa, yoki timestamps option mos kelsa (3.10.7.4). Pastdagi real ushlashda server TIME-WAIT'da turganda mijoz xuddi shu portdan qayta ulandi va server yangi SYN'ni darhol qabul qildi. Ikkinchidan, chiquvchi ulanishlar uchun TIME-WAIT'ni qayta ishlatish `net.ipv4.tcp_tw_reuse` bilan boshqariladi: hujjatga ko'ra default `2`, ya'ni faqat loopback trafigi uchun; `1` hamma trafik uchun yoqadi, hujjat buni mutaxassis maslahatisiz o'zgartirmaslikni aytadi. `net.ipv4.tcp_max_tw_buckets` esa TIME-WAIT soketlar sonini chegaralaydi: chegaradan oshgan yangi yozuv darhol o'chiriladi va ogohlantirish chiqadi; hujjat uni sun'iy kamaytirmaslikni talab qiladi.

### TIME-WAIT assassination va RFC 1337

TIME-WAIT'dagi tomonga eski ulanishdan ushlanib qolgan segment (masalan, RST) kelib, uni muddatidan oldin tugatishi mumkin: bu **TIME-WAIT assassination**. RFC 1337 buning uch xavfini sanaydi: eski ma'lumot yangi ulanishga aralashishi (H1), ikki tomonning holati mos kelmay qolishi (H2) va yangi ulanishning eski segment sababli uzilishi (H3). Tavsiya etilgan eng oddiy yechim: TIME-WAIT'da kelgan RST'ni e'tiborsiz qoldirish. Linux'da bu `net.ipv4.tcp_rfc1337` (default 0). Hujjat izohi: o'chiq bo'lsa ham yadro RFC'ga to'liq mos kelmaydi, lekin assassination'ning oldini oladi. Amalda bu sozlamani o'zgartirish kamdan-kam kerak.

## Misol: ulanishni yopish

### Haqiqiy ushlash: ketma-ket yopish

Python serveri har ulanishda javob yuborib, o'zi birinchi yopadi (faol yopuvchi server). Mijoz FIN'ni olgach 0.3 s kutib yopadi. Mijoz tomonida veth ushlashi (`l41c` namespace), ushlashning oxirgi oltita segmenti (server `S`, mijoz `C`):

```bash
ip netns exec l41c tcpdump -i v41c -nn 'tcp port 8041'
```

```text
S.8041 > C.60746: Flags [P.], seq 1:3, ack 3, win 64, options [nop,nop,TS val 1638660389 ecr 2157839048], length 2
C.60746 > S.8041: Flags [.], ack 3, win 63, options [nop,nop,TS val 2157839048 ecr 1638660389], length 0
S.8041 > C.60746: Flags [F.], seq 3, ack 3, win 64, options [nop,nop,TS val 1638660389 ecr 2157839048], length 0
C.60746 > S.8041: Flags [.], ack 4, win 63, options [nop,nop,TS val 2157839089 ecr 1638660389], length 0
C.60746 > S.8041: Flags [F.], seq 3, ack 4, win 63, options [nop,nop,TS val 2157839348 ecr 1638660389], length 0
S.8041 > C.60746: Flags [.], ack 4, win 64, options [nop,nop,TS val 1638660689 ecr 2157839348], length 0
```

(Mijoz portlari tcpdump chiqishida qisqartirilgan: `C.` - `192.0.2.10`, `S.` - `192.0.2.20`.) Server FIN yubordi (`seq 3`), mijoz uni ACK qildi (`ack 4`: FIN bitta raqam oldi), 0.3 s o'tgach mijoz o'z FIN'ini yubordi va server oxirgi ACK'ni yubordi. Shu oraliqda mijoz `CLOSE-WAIT` da edi. Keyin serverdagi holat:

```bash
ip netns exec l41s ss -tano | grep -v LISTEN
```

```text
State     Recv-Q Send-Q Local Address:Port Peer Address:Port Process
TIME-WAIT 0      0         192.0.2.20:8041   192.0.2.10:60746 timer:(timewait,53sec,0)
```

Server `TIME-WAIT` da, taymer 60 s dan sanalmoqda (`53sec` qolgan), mijozda esa yozuv yo'q. Faol yopuvchi server bo'lgani uchun yozuv unda. Endi mijoz serverning TIME-WAIT'i tugamasdan xuddi shu portdan (`60746`) qayta ulanadi:

```text
C.60746 > S.8041: Flags [S], seq 3252892916, win 64240, options [mss 1460,sackOK,TS val 2157846234 ecr 0,nop,wscale 10], length 0
S.8041 > C.60746: Flags [S.], seq 2476469281, ack 3252892917, win 65160, options [mss 1460,sackOK,TS val 1638667575 ecr 2157846234,nop,wscale 10], length 0
C.60746 > S.8041: Flags [.], ack 1, win 63, options [nop,nop,TS val 2157846234 ecr 1638667575], length 0
```

Ulanish darhol o'rnatildi: server TIME-WAIT'dagi 4-tuple uchun yangi SYN'ni qabul qildi (yuqorida aytilgan 3.10.7.4 va timestamps). Bu ushlashda mijozning ISN'i yangi, timestamps esa kattaroq edi. Shartlar buzilganda xatti-harakat boshqacha bo'lishi mumkin: biz faqat shu holatni o'lchadik.

### Haqiqiy ushlash: half-close

Mijoz so'rovni yuboradi, `shutdown(SHUT_WR)` bilan yozishni yopadi va javobni kutadi; server FIN kelguncha o'qiydi, keyin javob yuborib yopadi:

```text
C.60204 > S.8042: Flags [P.], seq 1:7, ack 1, win 63, options [nop,nop,TS val 2983823487 ecr 3210267622], length 6
S.8042 > C.60204: Flags [.], ack 7, win 64, options [nop,nop,TS val 3210267623 ecr 2983823487], length 0
C.60204 > S.8042: Flags [F.], seq 7, ack 1, win 63, options [nop,nop,TS val 2983823487 ecr 3210267623], length 0
S.8042 > C.60204: Flags [P.], seq 1:13, ack 8, win 64, options [nop,nop,TS val 3210267623 ecr 2983823487], length 12
C.60204 > S.8042: Flags [.], ack 13, win 63, options [nop,nop,TS val 2983823487 ecr 3210267623], length 0
S.8042 > C.60204: Flags [F.], seq 13, ack 8, win 64, options [nop,nop,TS val 3210267623 ecr 2983823487], length 0
C.60204 > S.8042: Flags [.], ack 14, win 63, options [nop,nop,TS val 2983823487 ecr 3210267623], length 0
```

Mijozning FIN'idan (`seq 7`) keyin server hali `length 12` ma'lumot yubordi: bu half-close. Ulanish yopilgan yo'nalishdagi FIN'ga ACK keldi (`ack 8`), teskari yo'nalish esa ochiq edi. Shu orada mijoz `FIN-WAIT-2` da turib javobni qabul qildi. Keyin server FIN yubordi va mijoz `TIME-WAIT` ga tushdi: `ss -tano` mijozda `TIME-WAIT ... timer:(timewait,58sec,0)` ko'rsatdi.

### Haqiqiy ushlash: RST turlari

Uchta vaziyat, uchalasi ham RST bilan tugaydi. Yopiq portga ulanish:

```text
C.55876 > S.8049: Flags [S], seq 940010572, win 64240, options [mss 1460,sackOK,TS val 4137961074 ecr 0,nop,wscale 10], length 0
S.8049 > C.55876: Flags [R.], seq 0, ack 940010573, win 0, length 0
```

Mijoz Python'da `ConnectionRefusedError` oldi: server SYN'ga `RST+ACK` (`R.`) bilan javob berdi. `SO_LINGER` ni `{1, 0}` qilib yopilgan server socket'i FIN o'rniga RST yubordi (mijoz yozgan 2 baytni qabul qilgach):

```text
C.58492 > S.8043: Flags [P.], seq 1:3, ack 1, win 63, options [nop,nop,TS val 2124242737 ecr 4126880062], length 2
S.8043 > C.58492: Flags [.], ack 3, win 64, options [nop,nop,TS val 4126880062 ecr 2124242737], length 0
S.8043 > C.58492: Flags [R.], seq 1, ack 3, win 64, options [nop,nop,TS val 4126880062 ecr 2124242737], length 0
```

Mijozning o'qishi `ConnectionResetError` (`ECONNRESET`) bilan tugadi. Va eng ko'p uchraydigan ssenariy: server idle ulanishni yopdi, mijoz esa FIN'ni ko'rmasdan (yoki ko'rib ulgurmasdan) so'rov yubordi:

```text
S.8044 > C.51108: Flags [F.], seq 1, ack 1, win 64, options [nop,nop,TS val 58119439 ecr 2997840788], length 0
C.51108 > S.8044: Flags [.], ack 2, win 63, options [nop,nop,TS val 2997840790 ecr 58119439], length 0
C.51108 > S.8044: Flags [P.], seq 1:6, ack 2, win 63, options [nop,nop,TS val 2997841088 ecr 58119439], length 5
S.8044 > C.51108: Flags [R], seq 3113110847, win 0, length 0
```

Server FIN yubordi, 0.3 s keyin mijoz `GET /` yubordi (5 bayt) va yopilgan socket RST qaytardi. Mijozning keyingi yozishi `BrokenPipeError` (`EPIPE`) bilan tugadi. Real ilovada FIN va yangi so'rov bir vaqtda bo'lsa, ilova "yopilgan" ekanini bilmaydi va `ECONNRESET` / `socket hang up` oladi. Bu keep-alive'ning ichki poygasi (60 va 75-darslarda batafsil).

### Simulyatorda yopish stsenariylari

Uch xil yopishni simulyatorda yurgizamiz va har tomonning holat o'tishlarini vaqt bilan chiqaramiz. Link kechikishi 10 ms, TIME-WAIT 1000 ms (qisqartirilgan, tezroq ko'rinishi uchun):

```net run
function run(mode: "ketma-ket" | "bir vaqtda" | "half-close") {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  sim.connect(a, b, { delay: 10 });
  const log: string[] = [];
  let srv: any, got = 0;
  b.tcp.listen(80, (c) => {
    srv = c;
    c.on("state", (s) => {
      log.push(`${sim.now.toFixed(0).padStart(4)} ms  server ${s}`);
      if (s === "CLOSE-WAIT") { if (mode === "half-close") c.write(3000); c.end(); }
    });
  }, { timeWait: 1000 });
  const c = a.tcp.connect("10.0.0.3", 80, { timeWait: 1000 });
  c.on("state", (s) => log.push(`${sim.now.toFixed(0).padStart(4)} ms  client ${s}`));
  c.on("data", (n) => { got += n; });
  sim.at(100, () => { c.end(); if (mode === "bir vaqtda") srv.end(); });
  sim.run({ until: 3000 });
  console.log(`-- ${mode}${mode === "half-close" ? ` (klient FIN'dan keyin ${got} bayt oldi)` : ""}`);
  console.log(log.slice(1).join("\n"));
}
run("ketma-ket");
run("bir vaqtda");
run("half-close");
```

```text
-- ketma-ket
 100 ms  client FIN-WAIT-1
 110 ms  server CLOSE-WAIT
 110 ms  server LAST-ACK
 120 ms  client FIN-WAIT-2
 120 ms  client TIME-WAIT
 130 ms  server CLOSED
1120 ms  client CLOSED
-- bir vaqtda
 100 ms  client FIN-WAIT-1
 100 ms  server FIN-WAIT-1
 110 ms  server CLOSING
 110 ms  client CLOSING
 120 ms  client TIME-WAIT
 120 ms  server TIME-WAIT
1120 ms  client CLOSED
1120 ms  server CLOSED
-- half-close (klient FIN'dan keyin 3000 bayt oldi)
 100 ms  client FIN-WAIT-1
 110 ms  server CLOSE-WAIT
 120 ms  client FIN-WAIT-2
 130 ms  server LAST-ACK
 140 ms  client TIME-WAIT
 150 ms  server CLOSED
1140 ms  client CLOSED
```

Ketma-ket yopishda mijoz (faol) `FIN-WAIT-1`, `FIN-WAIT-2`, `TIME-WAIT`, `CLOSED` yo'lini bosadi; server esa `CLOSE-WAIT` va `LAST-ACK` orqali `CLOSED` ga o'tadi va TIME-WAIT'da turmaydi. Mijoz TIME-WAIT'ga tushgandan 1000 ms keyin yopiladi. Bir vaqtda yopishda ikkala tomon `CLOSING` orqali o'tadi va ikkalasi ham TIME-WAIT'ga tushadi: har ikkisi faol yopuvchi. Half-close ssenariysida server FIN'ni ko'rgach (`CLOSE-WAIT`) 3000 bayt yozdi, keyin yopdi: mijoz `FIN-WAIT-2` da turib uni to'liq oldi. Eslatma: modelda `close()` va `shutdown(SHUT_WR)` bitta `end()` amali; Linux'da ular farq qiladi (close socket'ni orphan qiladi va ma'lumot kelsa RST beradi).

### RST: ulanish uzildi

Server `reset()` chaqiradi, keyin mijoz yozishga urinadi:

```net run
const sim = new net.Sim({ seed: 1, trace: true });
const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
sim.connect(a, b, { delay: 10 });
let srv: any;
b.tcp.listen(80, (c) => { srv = c; });
const c = a.tcp.connect("10.0.0.3", 80);
sim.at(100, () => srv.reset());
sim.at(200, () => {
  try { c.write(500); } catch (e: any) { console.log("write xatosi:", (e as Error).message); }
});
sim.run({ until: 400 });
console.log(`klient: ${c.state}, xato=${c.error}; server: ${srv.state}, xato=${srv.error}`);
```

```text
    0.000 ms  client:49152 CLOSED -> SYN-SENT
    0.000 ms  client: IP 10.0.0.2.49152 > 10.0.0.3.80: Flags [S], seq 0, win 65535, options [mss 1460,wscale 0,sackOK], length 0
   10.000 ms  server:80 CLOSED -> SYN-RECEIVED
   10.000 ms  server: IP 10.0.0.3.80 > 10.0.0.2.49152: Flags [S.], seq 0, ack 1, win 65535, options [mss 1460,wscale 0,sackOK], length 0
   20.000 ms  client:49152 SYN-SENT -> ESTABLISHED
   20.000 ms  client: IP 10.0.0.2.49152 > 10.0.0.3.80: Flags [.], seq 1, ack 1, win 65535, length 0
   30.000 ms  server:80 SYN-RECEIVED -> ESTABLISHED
  100.000 ms  server: IP 10.0.0.3.80 > 10.0.0.2.49152: Flags [R], seq 1, win 65535, length 0
  100.000 ms  server:80 ESTABLISHED -> CLOSED
  110.000 ms  client:49152 ESTABLISHED -> CLOSED
write xatosi: write: ulanish holati CLOSED
klient: CLOSED, xato=ECONNRESET; server: CLOSED, xato=reset
```

Handshake'dan keyin (100 ms da) server RST yuboradi (`Flags [R]`) va o'zi darhol `CLOSED`ga o'tadi (RFC 9293 3.5.2 RST yuborgan tomon TIME-WAIT'ga tushishini tavsiya qiladi; model buni qilmaydi, Linux'da biz buni o'lchamadik). Mijoz 10 ms keyin RST'ni oladi, `CLOSED` ga o'tadi va `ECONNRESET` xatosini saqlaydi. Keyingi `write` esa yopilgan ulanishga yozish xatosi bilan tugaydi (real Linux'da bu `EPIPE`).

### TIME_WAIT yig'ilishi

Mijoz sekundiga 10 ta qisqa ulanish ochadi, o'zi yopadi va TIME-WAIT 3 s. Har lahzadagi TIME-WAIT yozuvlari soni:

```net run
const sim = new net.Sim({ seed: 1 });
const a = sim.host("client", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
const b = sim.host("server", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
sim.connect(a, b, { delay: 1 });
b.tcp.listen(80, (c) => c.on("state", (s) => { if (s === "CLOSE-WAIT") c.end(); }));
const count = (h: any, st: string) => [...h.tcp.conns.values()].filter((c: any) => c.state === st).length;
for (let i = 0; i < 100; i++) sim.at(i * 100, () => {
  const c = a.tcp.connect("10.0.0.3", 80, { timeWait: 3000 });
  c.on("state", (s) => { if (s === "ESTABLISHED") c.end(); });
});
const rows: any[] = [];
for (const t of [1000, 3000, 6000, 10000, 13500]) sim.at(t, () => rows.push({ t_ms: t, klient_TIME_WAIT: count(a, "TIME-WAIT"), server_TIME_WAIT: count(b, "TIME-WAIT") }));
sim.run({ until: 14000 });
net.table(rows);
```

```text
 t_ms  | klient_TIME_WAIT | server_TIME_WAIT
-------+------------------+------------------
 1000  | 10               | 0
 3000  | 30               | 0
 6000  | 30               | 0
 10000 | 30               | 0
 13500 | 0                | 0
```

Yozuvlar soni 30 da to'xtaydi: ulanishlar tezligi (10/s) ko'paytirilgan TIME-WAIT muddatiga (3 s). Ulanishlar 9.9 s da tugagani uchun 13500 ms da yozuv qolmagan. Linux'ning 60 s da bir xil tezlik 600 yozuv beradi va tezlik oshgan sari bu son chiziqli o'sadi. Server hech qachon TIME-WAIT'da turmadi: faol yopuvchi mijoz. Yopuvchi tomonni o'zgartirish (masalan, javobdan keyin serverga yopishni topshirish) TIME-WAIT yukini ko'chiradi, lekin yo'qotmaydi.

### Mashq: yopish holatlari bashoratchisi

`finalStates` funksiyasini yozing: yopish rejimi (`half`, `sequential`, `simultaneous`), birinchi yopuvchi va TIME-WAIT tugagan yoki tugamaganligi bo'yicha ikkala tomonning holatini bashorat qiladi. Starter hamma rejimda bir xil javob beradi.

```net run
type Mode = "half" | "sequential" | "simultaneous";

// A mijoz (ulanishni ochgan), B server. `first` birinchi bo'lib end() chaqirgan tomon.
// half: ikkinchi tomon end() chaqirmaydi; sequential: ikkinchi tomon FIN'ni olgach end() chaqiradi;
// simultaneous: ikkala tomon bir vaqtda end() chaqiradi. afterTimeWait: TIME-WAIT taymeri tugagandan keyingi holat.
function finalStates(mode: Mode, first: "A" | "B", afterTimeWait: boolean): { A: string; B: string } {
  // TODO: har rejim uchun ikkala tomon holatini aniqlang (first muhim emas bo'lgan rejimlar ham bor).
  const second = first === "A" ? "B" : "A";
  return { [first]: "TIME-WAIT", [second]: "CLOSED" } as { A: string; B: string };
}

for (const mode of ["half", "sequential", "simultaneous"] as Mode[]) console.log(mode, finalStates(mode, "A", false));
```

```net test
type SimMode = "half" | "sequential" | "simultaneous";
function simulate(mode: SimMode, first: "A" | "B", afterTimeWait: boolean) {
  const sim = new net.Sim({ seed: 1 });
  const a = sim.host("A", { ip: "10.0.0.2/24", gateway: "10.0.0.1" });
  const b = sim.host("B", { ip: "10.0.0.3/24", gateway: "10.0.0.1" });
  sim.connect(a, b, { delay: 10 });
  let srv: any;
  b.tcp.listen(80, (c) => { srv = c; }, { timeWait: 2000 });
  const cli = a.tcp.connect("10.0.0.3", 80, { timeWait: 2000 });
  sim.run({ until: 100 });
  const conn = { A: cli, B: srv } as Record<string, any>;
  const second = first === "A" ? "B" : "A";
  if (mode === "sequential") conn[second].on("state", (s: string) => { if (s === "CLOSE-WAIT") conn[second].end(); });
  conn[first].end();
  if (mode === "simultaneous") conn[second].end();
  sim.run({ until: afterTimeWait ? 5000 : 800 });
  return { A: cli.state as string, B: srv.state as string };
}
const same = (mode: SimMode, first: "A" | "B", tw: boolean) => {
  const got = finalStates(mode, first, tw), want = simulate(mode, first, tw);
  return got.A === want.A && got.B === want.B;
};
check("half-close, A yopdi: A FIN-WAIT-2, B CLOSE-WAIT", () => same("half", "A", false));
check("half-close, B yopdi: rollar almashadi", () => same("half", "B", false));
check("ketma-ket yopish, B birinchi: B TIME-WAIT, A CLOSED", () => same("sequential", "B", false));
check("bir vaqtda yopish: ikkalasi TIME-WAIT", () => same("simultaneous", "A", false));
check("TIME-WAIT tugagach ketma-ket yopishda ikkalasi CLOSED", () => same("sequential", "A", true));
check("half-close'da TIME-WAIT taymeri yo'q: holat o'zgarmaydi", () => same("half", "A", true));
```

Starter faqat ketma-ket yopishning bir ko'rinishini biladi. Uchta rejim uchun alohida shartlar yozing: kim TIME-WAIT'ga tushadi, kim to'g'ridan-to'g'ri CLOSED bo'ladi va TIME-WAIT taymeri tugagach nima o'zgaradi.

## Qachon qo'llamaslik kerak

- **TIME_WAIT'ni o'chirishga urinmang.** `tcp_tw_reuse=1`, `SO_LINGER` bilan nol kutish yoki `tcp_max_tw_buckets` ni kamaytirish "TIME_WAIT ko'p" muammosini yashiradi, lekin himoyani olib tashlaydi: eski segmentlar aralashadi, oxirgi ACK yo'qolsa ulanish xato bilan tugaydi. To'g'ri yechim: ulanishlarni qayta ishlatish (keep-alive pool) va kerak bo'lsa yopuvchi tomonni o'zgartirish.
- **`SO_LINGER` bilan `l_linger=0` ni odat qilmang.** U RST yuboradi: yuborilmagan ma'lumot yo'qoladi, peer `ECONNRESET` oladi. Uni faqat buzilgan ulanishni abort qilish uchun ishlating.
- **CLOSE_WAIT ni sozlash bilan davolab bo'lmaydi.** Bu ilova socket'ni yopmaganining belgisi: koddan yoping (`try/finally`, `socket.destroy()`, `end` hodisasi).
- **EOF va `ECONNRESET` ni bir xil deb o'ylamang.** EOF - qarshi tomon yozishni tugatdi. `ECONNRESET` - ulanish uzildi va qabul qilinmagan ma'lumot yo'qolishi mumkin. Javob uzunligi (`Content-Length`) bilan to'liqligini tekshiring.
- **"Yopdim, demak tamom" degan tasavvur.** `close()` qaytganida FIN hali ketmagan bo'lishi mumkin va faol yopuvchi minutlab TIME-WAIT'da turadi; resurs (port, 4-tuple) darhol bo'shamaydi.

## Production'da

- Holatlar soni: `ss -tan state time-wait | wc -l`, umumiy ko'rinish uchun `ss -s`. `ss -tano` `timer:(timewait,...)` ni ham beradi. Ko'p `CLOSE-WAIT` (`ss -tanp state close-wait`) jarayon va fayl deskriptorini ko'rsatadi: ilovadagi yopilmagan socket.
- `nstat -az` dan `TcpExtTW` (TIME-WAIT'ga o'tgan ulanishlar), `TcpExtTCPAbortOnData` (yopilgan socket'ga kelgan ma'lumot uchun RST: keep-alive poygasi belgisi), `TcpExtTCPTimeWaitOverflow` (TIME-WAIT chegarasi oshdi) va `TcpExtTWKilled`. Bizning `l41s` namespace'ida bitta poyga `TcpExtTCPAbortOnData 1` ni oshirdi.
- RST'ni tcpdump bilan toping: `tcpdump -nn 'tcp[tcpflags] & tcp-rst != 0'`. Kim yuborganini va qaysi paketdan keyin ketganini ko'ring: yopiq portga SYN'dan keyin (port yo'q), ma'lumotdan keyin (yopilgan socket) yoki firewall.
- Node.js'da keep-alive mijoz timeout'ini server idle timeout'idan qisqaroq qiling va idempotent so'rovlarni `ECONNRESET`da yangi ulanishda takrorlang (60-dars).
- Ephemeral port tugashi (`EADDRNOTAVAIL`) belgilari: ko'p TIME-WAIT, bitta server `ip:port`ga yuqori ulanish tezligi. Birinchi chora: ulanishlarni qayta ishlatish; keyin `ip_local_port_range` ni kengaytirish va bir nechta manba IP (62-dars).

## Xulosa

- Har yo'nalish o'z FIN'i bilan alohida yopiladi, FIN bitta sequence raqamini sarflaydi. Half-close'da FIN yuborgan tomon qabul qilishda davom etadi.
- Faol yopuvchi `FIN-WAIT-1`, `FIN-WAIT-2`, `TIME-WAIT` yo'lini bosadi; passiv tomon `CLOSE-WAIT` va `LAST-ACK` orqali yopiladi. `CLOSE-WAIT` da to'planish doim ilovaning yopilmagan socket'i.
- `RST` ulanishni keskin uzadi va ma'lumotni tashlaydi: yopiq port, abort (`SO_LINGER` 0) va yopilgan socket'ga kelgan ma'lumot uni keltiradi. Keep-alive ulanishdagi `ECONNRESET` ko'pincha shu poyga.
- `TIME_WAIT` oxirgi ACK yo'qolganini va eski segmentlar aralashishini oldini oladi; uni faol yopuvchi ushlaydi. Linux'da 60 s, bir 4-tuple uchun mijozda port oralig'i `470` ulanish/s atrofida cheklaydi.
- TIME_WAIT'ni o'chirish emas, ulanishlarni qayta ishlatish to'g'ri yechim. Kuzating: `ss -tan` holatlari, `nstat` dagi `TcpExtTW` va `TcpExtTCPAbortOnData`.
