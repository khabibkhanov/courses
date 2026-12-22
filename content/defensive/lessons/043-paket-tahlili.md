---
n: 43
slug: paket-tahlili
title: "Paket tahlili: pcap'dan savolga javob"
summary: "pcap fayl formati, capture filtri, TCP oqimini yig'ish va baytdan xulosagacha yo'l: savol qo'yish, filtrlash, suhbatni topish, oqimni yig'ish, teshik va kesilgan paketni ko'rish. Laboratoriyada o'quv capture'dan fayl yuklab olinganini, uning to'liqligini va rad etilgan portlarni aniqlaymiz."
duration: 60
sources:
  - id: pcap-format
    note: "Fayl sarlavhasi 24 bayt, har paket sarlavhasi 16 bayt, magic qiymatlari va kesilgan paket uzunligi"
  - id: pcap-filter
    note: "Filtr primitivlari, `tcp-syn` kabi bayroq nomlari, not eng yuqori, and va or teng ustunlik"
  - id: rfc-9293
    note: "Sequence number har oktetga, kumulyativ ACK, SYN va FIN ham raqam egallaydi, RST va checksum"
  - id: wireshark-guide
    note: "Follow Stream imkoniyati va checksum offloading tushuntirishi"
quiz:
  - q: "Capture'da serverdan kelgan uchta segmentdan o'rtadagisi yo'q. Yig'ilgan fayl hajmi `Content-Length` dan 1460 baytga kam. Qaysi xulosa to'g'ri?"
    options:
      - "Fayl mijozga ham yetib bormagan: serverning o'zi shu segmentni yubormagan"
      - "Fayl zararli, chunki server uni ataylab to'liq bo'lmagan holda uzatgan"
      - "Capture'da teshik bor: fayl tarkibi va hash'i bu dalildan aniqlanmaydi"
      - "Mavjud baytlarning hash'i asl faylniki, chunki TCP yo'qolgan qismni o'zi to'ldiradi"
    answer: 2
    explain: "Sensor paketni yo'qotishi mumkin. Mijoz tomondan kumulyativ ACK keyingi baytlargacha yetgan bo'lsa, u olgan bo'lishi mumkin, lekin bizda bayt yo'q. To'liq bo'lmagan baytlarning hash'i boshqa faylniki."
  - q: "`udp or tcp and port 80` filtri qanday o'qiladi?"
    options:
      - "`(udp or tcp) and port 80`: teng ustunlik, chapdan o'ngga bog'lanadi"
      - "`udp or (tcp and port 80)`: `and` ko'p tillardagi kabi `or` dan har doim ustun"
      - "Sintaksis xatosi: qavssiz `and` va `or` aralashgan filtr kompilyatsiya qilinmaydi"
      - "`udp or tcp` va `port 80` ikkita mustaqil filtr sifatida alohida qo'llanadi"
    answer: 0
    explain: "pcap-filter'da negatsiya eng yuqori, `and` va `or` esa teng va chapdan o'ngga bog'lanadi. Ko'p dasturlash tilidan farqli: noaniqlikni qavs bilan yo'qoting."
  - q: "SOC serverining o'zida yozilgan capture'da shu server yuborgan paketlarning TCP checksum'i noto'g'ri ko'rinmoqda, kelayotgan paketlarda esa hammasi joyida. Eng ehtimolli sabab?"
    options:
      - "Yo'lda turgan hujumchi serverdan chiqayotgan paketlarni o'zgartirmoqda"
      - "Checksum offloading: capture karta checksum'ni hisoblashidan oldin olingan"
      - "Server soati noto'g'ri, checksum esa vaqt belgisidan ham hisoblanadi"
      - "pcapng dan pcap'ga aylantirishda checksum maydonlari buzilgan"
    answer: 1
    explain: "Wireshark hujjati shu holatni tushuntiradi: capture qilayotgan host o'zi yuborgan paketda checksum hali to'ldirilmagan bo'lishi mumkin. Boshqa nuqtada olingan capture bilan tasdiqlanadi."
  - q: "Capture'da `snaplen 96` bilan yozilgan. Undan nimani olib bo'ladi?"
    options:
      - "Fayl tarkibi va hash'i: asl uzunlik paket sarlavhasida saqlanadi"
      - "Hech narsani: kesilgan paketli capture'ni vositalar o'qimaydi"
      - "To'liq HTTP javobini: TCP kesilgan qismni qayta yig'ib beradi"
      - "Manzil, port, bayroq va paket hajmi; payload asosan kesilgan"
    answer: 3
    explain: "Har paket boshidan cheklangan bayt saqlanadi, asl uzunlik esa per-packet sarlavhada qoladi. Metadata tahlili mumkin, tarkib tiklanmaydi."
  - q: "`10.20.20.12:3389` ga bitta `SYN` ketgan va hech qanday javob yo'q. `10.20.20.11:23` ga `SYN` ga `RA` qaytgan. Farqi nima?"
    options:
      - "Ikkalasida ham port ochiq, ikkinchisi ulanishni keyin yopgan"
      - "Birinchisi javobsiz (sababi noma'lum), ikkinchisi faol rad etilgan"
      - "Birinchisi rad etilgan, ikkinchisi firewall'da javobsiz tashlangan"
      - "Birinchisi yopiq port, ikkinchisi o'rnatilgan ulanishni bildiradi"
    answer: 1
    explain: "`RST` javobi host mavjud va port yopiq (yoki qurilma faol rad etyapti) ekanini ko'rsatadi. Jimlik esa bir nechta sababga ega, bittasi sensorning faqat bir yo'nalishni ko'rishi."
  - q: "SOC yuklab olingan faylni pcap'dan chiqarib, ichida xodimning ismi va telefon raqamlari bor ro'yxatni ko'rdi. Eng to'g'ri harakat qaysi?"
    options:
      - "Ro'yxatni jamoa chatiga yuborib, kimga xabar berishni birga hal qilish"
      - "Faylni shaxsiy noutbukda shifrlab saqlash va tergov tugagach o'chirish"
      - "Cheklangan joyda saqlab, faqat keragini ko'rish va kirishni qayd etish"
      - "Shaxsiy ma'lumot bo'lgani uchun capture va faylni darhol o'chirib yuborish"
    answer: 2
    explain: "Paket yozuvi shaxsga doir ma'lumot va sirlarni o'z ichiga olishi mumkin. O'chirish dalilni yo'qotadi, tarqatish esa vakolatdan tashqari."
task:
  title: "TCP oqimini yig'ish va teshikni ko'rsatish"
  prompt: |
    `yigish(segs, isn)` funksiyasini yozing. `segs` bir yo'nalishdagi payload'li segmentlar (`seq`, `payload`), kelish tartibida; `isn` shu tomonning SYN'idagi boshlang'ich sequence number (ma'lumotning birinchi bayti `isn + 1`).

    Natija: `{ text, gaps }`. `text` ketma-ket baytlar (takror segmentlar ikki marta qo'shilmaydi), `gaps` esa yo'qolgan bo'laklar ro'yxati `{ at, len }` (`at` oqim boshidan hisoblanadi). Teshik o'rniga `?` belgisi qo'ying. Sequence raqami 2^32 dan aylanib o'tishi mumkin.

    Starter segmentlarni shunchaki kelish tartibida qo'shadi.
  lang: ts
  starter: |
    type Seg = { seq: number; payload: Uint8Array };

    function yigish(segs: Seg[], isn: number): { text: string; gaps: { at: number; len: number }[] } {
      // TODO: seq bo'yicha joylashtiring, takrorni tashlang, teshikni ko'rsating
      return { text: segs.map((s) => soc.ascii(s.payload)).join(""), gaps: [] };
    }

    const pk = soc.net.sample();
    const s = soc.net.packet.decodeAll(pk).filter((x) => x.src === "203.0.113.80" && x.payload.length);
    console.log(yigish(s, 5000).text.slice(0, 15));
  solution: |
    type Seg = { seq: number; payload: Uint8Array };

    function yigish(segs: Seg[], isn: number): { text: string; gaps: { at: number; len: number }[] } {
      const base = (isn + 1) >>> 0;
      const buf: string[] = [];
      for (const s of segs) {
        const at = (s.seq - base) >>> 0;
        const chars = soc.ascii(s.payload);
        for (let i = 0; i < chars.length; i++) if (buf[at + i] === undefined) buf[at + i] = chars[i];
      }
      const gaps: { at: number; len: number }[] = [];
      let text = "";
      for (let i = 0; i < buf.length; i++) {
        if (buf[i] !== undefined) {
          text += buf[i];
          continue;
        }
        text += "?";
        const last = gaps[gaps.length - 1];
        if (last && last.at + last.len === i) last.len++;
        else gaps.push({ at: i, len: 1 });
      }
      return { text, gaps };
    }

    const pk = soc.net.sample();
    const s = soc.net.packet.decodeAll(pk).filter((x) => x.src === "203.0.113.80" && x.payload.length);
    console.log(yigish(s, 5000).text.slice(0, 15));
  solutionNotes: |
    - `(seq - base) >>> 0` ayirmani 32 bitli ishorasiz songa aylantiradi, shuning uchun aylanib o'tish o'zi hal bo'ladi.
    - Birinchi kelgan bayt qoladi. Ustma-ust kelib, tarkibi farq qiladigan segment alohida shubha belgisi; sizning funksiyangiz uni sanamaydi.
    - Teshik bor bo'lsa, natijadan hash hisoblamang: u asl fayl hash'i emas.
    - `isn` dan oldingi (eski) segmentlar juda katta ofset bo'lib qoladi; real vositada ular tashlanadi.
  checklist:
    - "tartibsiz segmentlar to'g'ri joylashadi"
    - "retransmit ikki marta qo'shilmaydi"
    - "teshik joyi va uzunligi to'g'ri"
    - "seq aylanib o'tganda ham ishlaydi"
---

## Muammo

IDS soat 05:00 da alert berdi: ichki stansiya tashqi serverdan `tarif.txt` faylini yuklab oldi. Menejer so'raydi: "Zararlimi?" Alert bunga javob bermaydi: u faqat so'rovni ko'rgan. Javob uchun kamida uch narsani bilish kerak: fayl **yuklab bo'linganmi**, undagi **baytlar qaysi** (hash, turi) va shu stansiya undan keyin **kimga ulangan**. Bu savollarga paket yozuvi (pcap) javob berishi mumkin, lekin faqat to'g'ri o'qilsa: tartibsiz segmentlar, takrorlar va sensor yo'qotgan paketlar o'qimasdan xulosa chiqarishni xavfli qiladi.

## Asosiy g'oya

### Savol avval, paket keyin

Katta pcap'ni boshidan o'qish samarasiz. Tartib: aniq savol (kim, kimga, qachon, nima), vaqt va manzil bo'yicha filtr, suhbatlar ro'yxati, kerakli oqimni yig'ish, natijani boshqa manba (proxy, DNS, EDR) bilan tasdiqlash. Har qadamda nimani isbotlamaganingizni yozib boring.

### pcap fayli

Klassik libpcap formati sodda (`pcap-savefile` man sahifasi): 24 baytli umumiy sarlavha (magic, versiya, snapshot uzunligi, link turi), undan keyin har paket uchun 16 baytli sarlavha va paket baytlari. Magic `0xa1b2c3d4` mikrosekundli, `0xa1b23c4d` nanosekundli vaqtni bildiradi; teskari ko'rinishi yozgan mashina bayt tartibini ko'rsatadi. Paket sarlavhasida ikki uzunlik bor: saqlangan va asl. Saqlangani asldan kichik bo'lsa, paket **kesilgan**.

Zamonaviy vositalar pcapng formatidan ham foydalanadi; laboratoriyaning modeli faqat klassik pcap'ni o'qiydi.

### Capture filtri va display filtri

`tcpdump` va `pcap-filter` sintaksisi **capture** paytida ishlaydi: mos kelmagan paket faylga umuman tushmaydi. Wireshark'ning display filtri esa (`tcp.port == 80`) yozilgan faylni ko'rsatishda saralaydi, boshqa til. Tergovda capture filtrini keng oling, chunki tashlab yuborilgan paketni qaytarib bo'lmaydi. `pcap-filter` da negatsiya eng yuqori, `and` va `or` teng ustunlikda va chapdan o'ngga bog'lanadi; bayroqlarni `tcp[tcpflags] & tcp-syn != 0` kabi tekshirish mumkin.

## Chuqurroq: baytdan oqimgacha

### Qatlamlar

Ethernet sarlavhasi 14 bayt; undan keyin IPv4 (uzunligi sarlavhadagi IHL maydonida), so'ng TCP (uzunligi data offset maydonida) yoki UDP (8 bayt). Payload qayerdan boshlanishi shu uzunliklardan hisoblanadi. Networking kursining 8, 16, 37 va 39-darslari Ethernet, IPv4, UDP va TCP sarlavhalarini maydonma-maydon beradi.

### TCP sequence raqami

RFC 9293 bo'yicha yuborilgan **har bir oktet** o'z sequence raqamiga ega, tasdiq (ACK) kumulyativ: `X` qiymati `X` dan oldingi hamma baytlar kelganini bildiradi. `SYN` va `FIN` ham bittadan raqam egallaydi, shuning uchun ma'lumotning birinchi bayti `ISN + 1` da. Raqam 32 bitli va aylanib o'tadi. `RST` ulanishni darhol uzadi.

Oqimni yig'ish shu qoidalarga tayanadi: segmentlar `seq` bo'yicha joylanadi, takrori tashlanadi, bo'sh qolgan oraliq **teshik** deb belgilanadi. Wireshark'dagi Follow Stream shu ishni bajaradi. Ustma-ust kelgan segmentlarda bayt farq qilsa, qaysi birini qabul qilish qabul qiluvchi steklari orasida farq qiladi: buni alohida belgi sifatida qayd eting.

### Checksum va offload

TCP checksum sarlavha va ma'lumot ustidan 16 bitli bir-to'ldiruvchi yig'indining to'ldiruvchisi (9293). Buzuq checksum paket yo'lda shikastlanganini, lekin ko'pincha shunchaki **offload** ni ko'rsatadi: tarmoq kartasi hisobni keyin qiladi, host o'zidagi capture esa to'ldirilmagan maydonni ko'radi. Qabul qilingan paketlarda bunday bo'lmasligi kerak.

### Teshik kimniki

Capture'dagi teshik "tarmoqda yo'qoldi" degani emas. SPAN port yuk ostida paket tashlaydi, sensor ulgurmaydi, asimmetrik marshrut bitta yo'nalishni boshqa yo'ldan olib ketadi. Farqlash uchun: qabul qiluvchi ACK'i teshikdan o'tib ketganmi (u olgan), qayta yuborish ko'rinadimi (tarmoqda yo'qolgan bo'lishi mumkin), sensor statistikasida drop bormi.

### Savoldan filtrga

Har savol uchun boshlang'ich filtr va undan keyingi qadam boshqacha:

| Savol | Capture filtri (boshlanish) | Keyingi qadam | Nimani isbotlamaydi |
|---|---|---|---|
| Bu host kim bilan gaplashgan | `host 10.20.10.101` | suhbatlar ro'yxati, hajm | suhbat ichida nima bo'lgani |
| Qaysi portlarga urinish bo'lgan | `src host 10.20.10.101 and tcp[tcpflags] & tcp-syn != 0` | javob turi: `SYN-ACK`, `RST`, jimlik | urinish sababi |
| Fayl yuklandimi | `host 203.0.113.80 and tcp port 80` | oqimni yig'ish, uzunlikni solishtirish | fayl ishga tushirilgani |
| Qaysi nom so'ralgan | `port 53` | so'rov va javobni `ID` bo'yicha juftlash | shifrlangan DNS (DoH) ichidagi nom |

Oxirgi ustun eng muhimi. Paket yozuvi tarmoqda nima o'tganini ko'rsatadi; host ichida nima bo'lganini (fayl diskka yozildimi, ochildimi, kim bosdi) ko'rsatmaydi. Bu savol EDR va process telemetriyasiga (52-53 darslar) tegishli.

### NAT va vaqt

Capture nuqtasi NAT'dan tashqarida bo'lsa, hamma ichki stansiya bitta tashqi manzil bilan ko'rinadi. Masalan, tashqi xizmat "bizga 198.51.100.2:62000 dan kelgan" desa, javob faqat NAT jurnali va **aniq vaqt** bilan topiladi: port qisqa vaqtdan keyin boshqa host'ga beriladi. Shuning uchun sensorlar va NAT qurilmasi NTP bilan sinxron bo'lsin (10-dars) va xabarda vaqt mintaqasi ko'rsatilsin.

### Hajm va vaqtning ma'nosi

Capture'dagi vaqt sensor paketni **ko'rgan** vaqt, jo'natilgan vaqt emas. Ikki nuqtadagi yozuvni solishtirganda millisekundli farqlar va paket tartibining o'zgarishi odatiy. `len` (kadr hajmi) va payload hajmini ham aralashtirmang: Zeek'ning `orig_bytes` i ilova baytlarini, paket hisoblagichlari esa sarlavha bilan birga o'lchaydi. Hisobotda qaysi birini sanaganingizni yozing.

### Protokollar capture ichida

DNS odatda UDP/53 da bitta so'rov va bitta javob, ular `ID` maydoni bilan juftlanadi; nom siqish tufayli javobdagi nom baytlari so'rovga ko'rsatkich bo'lishi mumkin. TLS ulanishida ko'riladigan narsa handshake boshidagi `ClientHello` (server nomi, taklif etilgan algoritmlar) va shifrlangan record'larning hajmi hamda vaqti. HTTP esa matn: so'rov satri, sarlavhalar va `Content-Length` bo'yicha tana. Shuning uchun bir xil capture'dan uchta mutlaqo boshqa hajmdagi ma'lumot olinadi, va hisobotda protokol nomi "nimani ko'rdim" degan savolning chegarasini belgilaydi.

### Xulosani yozish

Paket dalilidan yozilgan xulosa to'rt qismdan iborat bo'lsin: **manba** (qaysi fayl, hash, sensor), **fakt** (vaqt, manzillar, baytlar), **talqin** (bu nimani anglatishi mumkin) va **noma'lum** (ko'rilmagan yo'nalish, shifrlangan qism, teshik). "Stansiya zararli fayl yuklab oldi" degan gap talqinni fakt qilib ko'rsatadi. To'g'ri shakli: "stansiya fayl so'radi, server 3840 baytli javob qaytardi, baytlar to'liq, tarkib tahlilga berildi".

## Misol: o'quv capture

> **Ta'lim maqsadida.** Bu yerda paket yozuvi sintetik baytlardan yasalgan. Real trafik yozuvi parol, xat va shaxsga doir ma'lumotni o'z ichiga olishi mumkin: uni faqat tizim egasi bergan vakolat, e'lon qilingan maqsad va zarur hajm doirasida yozing (O'RQ-547, 10 va 19-moddalar, kurs talqini). Batafsil: 2-dars.

### Fayl va suhbatlar

`soc.net.sample()` bitta kichik capture beradi: DNS so'rovlari, HTTP yuklash, TLS boshlanishi va ikki yopiq port. Uni pcap baytlariga yozib, qayta o'qiymiz:

```soc run
const N = soc.net;
const fayl = N.pcap.write(N.sample());
console.log("sarlavha:", soc.toHex(fayl.subarray(0, 24)));
const q = N.pcap.read(fayl);
console.log(`linktype ${q.linktype}, snaplen ${q.snaplen}, paket ${q.packets.length}, kesilgan ${q.truncated}`);
for (const ifoda of ["udp", "tcp and dst port 80", "host 10.20.20.12", "udp or tcp and port 80", "udp or (tcp and port 80)"]) {
  console.log(`${ifoda}: ${N.filter(q.packets, ifoda).length} paket`);
}
soc.table(N.flows(q.packets), ["id.resp_h", "id.resp_p", "proto", "conn_state", "orig_bytes", "resp_bytes"]);
const kes = N.pcap.read(N.pcap.write(q.packets, 96));
console.log(`snaplen 96: kesilgan ${kes.truncated} ta paket`);
```

```text
sarlavha: d4 c3 b2 a1 02 00 04 00 00 00 00 00 00 00 00 00 00 00 04 00 01 00 00 00
linktype 1, snaplen 262144, paket 25, kesilgan 0
udp: 4 paket
tcp and dst port 80: 6 paket
host 10.20.20.12: 1 paket
udp or tcp and port 80: 12 paket
udp or (tcp and port 80): 16 paket
 id.resp_h    | id.resp_p | proto | conn_state | orig_bytes | resp_bytes
--------------+-----------+-------+------------+------------+------------
 10.20.10.10  | 53        | udp   | SF         | 35         | 51
 203.0.113.80 | 80        | tcp   | SF         | 85         | 3907
 203.0.113.90 | 443       | tcp   | RSTO       | 135        | 0
 10.20.10.10  | 53        | udp   | SF         | 40         | 40
 10.20.20.11  | 23        | tcp   | REJ        | 0          | 0
 10.20.20.12  | 3389      | tcp   | S0         | 0          | 0
snaplen 96: kesilgan 5 ta paket
```

Sarlavhaning birinchi baytlari `d4 c3 b2 a1`: mikrosekundli magic'ning little-endian yozilishi, keyin versiya 2.4. Filtr qatorlarida `udp or tcp and port 80` va `udp or (tcp and port 80)` turli son beradi: birinchisi `(udp or tcp) and port 80` kabi o'qiladi va DNS'ni tashlab yuboradi. Qavs yozish odat bo'lsin. Jadvaldagi `conn_state` savolga qisqa javob: 80-port `SF` (o'rnatilib, to'g'ri yopilgan), 443 `RSTO` (ulanishni boshlovchi uzgan), 23 `REJ` (rad etilgan), 3389 `S0` (javobsiz). Bu belgilar 45-darsda batafsil. `snaplen 96` bilan qayta yozilganda katta paketlar kesiladi: metadata qoladi, tarkib ketadi.

### Fayl yig'ilishi

Endi HTTP javobini yig'amiz va taqqoslash uchun paketlardan bittasini olib tashlaymiz:

```soc run
const N = soc.net;
const pk = N.sample();
const s = N.streams(pk)[0];
console.log(soc.ascii(s.c2s.data).split("\r\n")[0]);
console.log(soc.ascii(s.s2c.data).split("\r\n").slice(0, 3).join(" | "));
const f = N.zeek(pk).files[0];
console.log(`${f.name} ${f.size} bayt, to'liq: ${f.complete}, sha256 ${f.sha256.slice(0, 16)}...`);
const yoqolgan = pk.filter((p, i) => i !== 8);
const t = N.streams(yoqolgan)[0].s2c;
console.log("teshik:", JSON.stringify(t.gaps));
const g = N.zeek(yoqolgan).files[0];
console.log(`to'liq: ${g.complete}, sha256 ${g.sha256.slice(0, 16)}...`);
```

```text
GET /tarif.txt HTTP/1.1
HTTP/1.1 200 OK | Content-Type: text/plain | Content-Length: 3840
tarif.txt 3840 bayt, to'liq: true, sha256 c0a378441030c867...
teshik: [{"at":1460,"len":1460}]
to'liq: false, sha256 0cd83e4684126a25...
```

Fayl 3840 bayt, hash bor. Bitta segment olib tashlanganda o'sha 3840 baytning 1460 tasi nol bilan to'ladi va `complete` `false` bo'ladi. Hash boshqacha chiqdi: **to'liq bo'lmagan faylning hash'ini reputatsiya bazasida qidirmang**, "topilmadi" degan javob hech narsani anglatmaydi. Tahlilchi yozadi: "`ws-101` 05:00:00 da `files.example.net` dan `tarif.txt` so'ragan; javob to'liq (3840 bayt, SHA-256 ...); matn zararsiz o'quv jadvali; boshqa tekshirilmagan".

Zararsizligini kim aniqlaydi? Paket yozuvi faylning **baytlarini** beradi, turi va xulqini esa fayl triage'i (60-dars) aniqlaydi. Tarmoq tahlilchisi "fayl zararsiz" deb yozishi uchun matnni o'qigan yoki hash'ni ishonchli manbada tekshirgan bo'lishi kerak; aks holda "tekshirilmagan" deb yozadi.

Zeek'ning `files.log` i ham shunga o'xshash ajratadi, lekin o'z qoidalari va maydonlari bor (45-dars); laboratoriya uning kichik modeli.

```mermaid
sequenceDiagram
  participant C as "ws-101"
  participant S as "203.0.113.80"
  C->>S: SYN seq=1000
  S->>C: SYN-ACK seq=5000 ack=1001
  C->>S: ACK va GET /tarif.txt
  S->>C: 3 ta segment, seq 5001, 6461, 7921
  C->>S: ACK ack=8908
  C->>S: FIN
  S->>C: FIN
```

`ack=8908` kumulyativ: mijoz 5001 dan 8907 gacha hamma baytni olganini aytadi (3907 bayt: sarlavha va fayl). Teshik faqat capture'da bo'lsa, shu ACK sensor yo'qotganini ko'rsatuvchi dalil bo'ladi.

### NAT bo'yicha javob

Tashqi manzil va portdan ichki hostni topish vaqtsiz ishlamaydi:

```soc run
const T = soc.time.parse("2026-03-03T05:00:00Z");
const jurnal = [
  { start: T, end: T + 60, inside_ip: "10.20.10.101", inside_port: 50100, outside_ip: "198.51.100.2", outside_port: 62000 },
  { start: T + 600, end: T + 660, inside_ip: "10.20.10.102", inside_port: 50999, outside_ip: "198.51.100.2", outside_port: 62000 },
];
for (const dt of [10, 610, 300]) {
  const r = soc.net.natLookup(jurnal, { t: T + dt, ip: "198.51.100.2", port: 62000 });
  console.log(`+${dt}s: ${r.map((x) => x.inside_ip).join(",") || "javob yo'q"}`);
}
```

```text
+10s: 10.20.10.101
+610s: 10.20.10.102
+300s: javob yo'q
```

Bitta port o'n daqiqada ikki xil xodimga tegishli bo'ldi. Vaqt noto'g'ri bo'lsa yoki sensor soati og'sa, tergov begunoh odamga olib boradi.

### Mashq: oqimni o'zingiz yig'ing

`yigish` segmentlarni `seq` bo'yicha joylab, takror va teshikni hisobga olsin.

```soc run
type Seg = { seq: number; payload: Uint8Array };

function yigish(segs: Seg[], isn: number): { text: string; gaps: { at: number; len: number }[] } {
  // TODO: seq bo'yicha joylashtiring, takrorni tashlang, teshikni ko'rsating
  return { text: segs.map((s) => soc.ascii(s.payload)).join(""), gaps: [] };
}

const pk = soc.net.sample();
const s = soc.net.packet.decodeAll(pk).filter((x) => x.src === "203.0.113.80" && x.payload.length);
console.log(yigish(s, 5000).text.slice(0, 15));
```

```soc test
const me = "10.20.10.101", srv = "203.0.113.80";
const body = "A".repeat(50) + "B".repeat(50) + "C".repeat(30);
const conv = (isn: number) => soc.net.packet.conversation({ t: 0, src: me, dst: srv, sport: 40000, dport: 80, mss: 50, isn: [isn, 5000], messages: [{ from: "c", data: body }] });
const segs = (isn: number) => soc.net.packet.decodeAll(conv(isn)).filter((x) => x.src === me && x.payload.length);
const [a, b, c] = segs(1000);
check("tartib bilan kelgan oqim", () => yigish([a, b, c], 1000).text === body && yigish([a, b, c], 1000).gaps.length === 0);
check("tartibsiz va takror segment", () => yigish([c, a, a, b], 1000).text === body);
check("o'rtadagi teshik", () => { const r = yigish([a, c], 1000); return r.gaps.length === 1 && r.gaps[0].at === 50 && r.gaps[0].len === 50 && r.text === "A".repeat(50) + "?".repeat(50) + "C".repeat(30); });
check("boshdagi teshik", () => { const r = yigish([b, c], 1000); return r.gaps[0].at === 0 && r.gaps[0].len === 50; });
check("sequence raqami aylanib o'tadi", () => { const w = segs(0xffffff90); return yigish([w[2], w[0], w[1]], 0xffffff90).text === body; });
check("bo'sh ro'yxat", () => yigish([], 7).text === "" && yigish([], 7).gaps.length === 0);
```

## Oqim yig'ish nimani o'zgartiradi

Fayl, so'rov yoki sertifikat paketlar ustida emas, yig'ilgan oqim ustida o'qiladi. Shuning uchun IDS ham (44-dars), Zeek ham (45-dars) avval yig'adi, keyin tekshiradi. Tahlilchi uchun amaliy xulosa: paketlar ro'yxatidan matn izlash natija bermasa, bu matn yo'qligini isbotlamaydi, avval oqimni yig'ing.

Boshqa tahlilchi xulosangizni qayta tekshira olishi kerak: ishlatilgan filtr, oqimning ikki uchi va vaqt oralig'ini hisobotga ko'chiring. Shunda bahs xotira ustida emas, bitta fayl va bitta hash ustida boradi.

## Qachon qo'llamaslik kerak

**To'liq paket yozuvini hamma joyda saqlash.** Hajm katta, saqlash qimmat, ichida parol va shaxsiy ma'lumot bo'lishi mumkin. Ko'pincha flow va protokol loglari (17 va 45-darslar) yetadi; to'liq capture qisqa muddatli va maqsadli bo'lsin.

**Shifrlangan trafikdan tarkib kutish.** TLS ichidagi fayl pcap'da ko'rinmaydi. Sertifikat, SNI va hajm qoladi (47-dars).

**Bitta nuqtadagi yozuvni to'liq haqiqat deb olish.** Sensor yo'qotishi, offload va asimmetrik yo'l bor. Ikki nuqta yoki host telemetriyasi bilan tasdiqlang.

**Faylni tahlil stansiyasida ochish.** Ajratilgan baytlarni ishga tushirmang va oddiy dastur bilan ochmang; hash va turini xavfsiz muhitda tekshiring (60-dars).

**Javobni bitta paketdan chiqarmang.** Bitta `RST` yoki bitta katta segment hech narsani isbotlamaydi. Ulanishning boshi, yo'nalishi va oxirini ko'ring. Capture ulanish o'rtasidan boshlangan bo'lsa (`SYN` yo'q), kim boshlovchi ekanini port va oqim bo'yicha taxmin qilish mumkin, lekin hisobotda taxmin deb belgilang.

## Amalda nima qilish kerak

- Har capture uchun yozib qo'ying: kim, qayerda (interfeys, SPAN), qachon, qanday filtr va `snaplen` bilan yozgan.
- Faylni olgach, darhol SHA-256 hisoblang va saqlang (dalil yaxlitligi, 95-dars).
- Savoldan boshlang: manzil va vaqt oralig'i, keyin suhbatlar ro'yxati, keyin oqim.
- Teshik, retransmit va sensor drop sonini hisobotga qo'shing.
- Paket yozuviga kirishni cheklang va saqlash muddatini belgilang.

## Xulosa

- pcap: 24 baytli sarlavha va har paketga 16 baytli sarlavha; kesilgan paketdan tarkib tiklanmaydi.
- Capture filtri tashlab yuborgan narsa qaytmaydi; `and` va `or` teng ustunlikda, qavs yozing.
- TCP oqimi sequence raqami bilan yig'iladi; takror va teshikni alohida hisoblang.
- To'liq bo'lmagan fayl hash'i asl fayl hash'i emas; offload tufayli checksum xatosi ko'rinishi mumkin.
- Paket yozuvi shaxsga doir ma'lumot: vakolat, maqsad va hajm cheklovi bilan ishlang.
