---
n: 11
slug: vlan
title: "VLAN (802.1Q) va trunk"
summary: "VLAN bitta fizik switch'ni bir nechta mustaqil broadcast domain'ga bo'ladi. Dars 802.1Q tag'ining 4 baytini (TPID, PCP, DEI, VID), access va trunk portlarni, native VLAN va tag qo'shish va olib tashlash qoidalarini, VLAN bo'yicha MAC learning va flooding'ni, VLAN'lar orasida router kerakligini, frame o'lchami 1522 bo'lishini va double tagging orqali VLAN hopping xavfini ko'rsatadi. Real Linux'da tegli frame'lar qo'lda yasalib ushlanadi, laboratoriyada VLAN-aware switch modeli quriladi va mashqda tag qo'shish va olib tashlash qoidalari yoziladi."
duration: 45
sources:
  - id: ieee-8021q
    note: "VLAN tag formati (TPID 0x8100, 3 bit priority, 1 bit drop eligibility, 12 bit VID), ingress va egress qoidalari, VLAN'ga a'zolik va untagged (native) frame'lar. Standart pullik: maydon o'lchamlari laboratoriyada real ushlangan frame'dan o'qildi"
  - id: kurose
    note: "6-bob (link layer): virtual local area network'lar, trunk port, 802.1Q tag'li frame, VLAN'lar orasida router orqali aloqa"
  - id: man-ip-link
    note: "ip-link(8): `type vlan` (id, protocol, reorder_hdr, ingress-qos-map, egress-qos-map) va `type bridge` (vlan_filtering, ageing_time) parametrlari. Bu laboratoriya yadrosida VLAN qurilmasi mavjud emas, shuning uchun buyruqlar ishga tushirilmagan"
quiz:
  - q: "Access port VLAN 10 ga tegishli. Unga ulangan hostdan oddiy (tagsiz) frame keldi va switch uni trunk portga uzatmoqda (trunk'ning native VLAN'i 1). Trunk'ga chiqayotgan frame qanday bo'ladi?"
    options:
      - "Tagsiz chiqadi: switch tagsiz frame'ni o'zgartirmaydi"
      - "802.1Q tag'li, VID = 10: switch uni kirish portining VLAN'iga qarab qo'yadi"
      - "802.1Q tag'li, VID = 1: trunk'dagi hamma frame native VLAN raqami bilan belgilanadi"
      - "Frame tashlanadi: access portdan kirgan frame trunk port orqali chiqa olmaydi"
    answer: 1
    explain: "Host VLAN'dan bexabar: switch kirishda frame'ni port VLAN'iga (10) biriktiradi va trunk'ga chiqarishda VID=10 tag'ini qo'shadi. Faqat VLAN trunk'ning native VLAN'iga teng bo'lsa (bu yerda 1), tag qo'shilmaydi. VID 1 yoki tashlab yuborish bu qoidalarga to'g'ri kelmaydi. Laboratoriyadagi modelda trunk'dagi frame 4 bayt kattaroq (68 bayt) va VID 10 bilan ko'rindi."
  - q: "Ikki switch orasidagi trunk'da birinchi switch'da native VLAN 1, ikkinchisida native VLAN 5. VLAN 1 dagi host frame yubordi. Nima bo'ladi?"
    options:
      - "Ikkinchi switch'da ham VLAN 1 ga tushadi: VLAN raqami frame ichida saqlanib boradi"
      - "Frame tashlanadi: native VLAN mos kelmasa, port o'chadi"
      - "Frame VID = 1 tag'i bilan boradi va ikkinchi switch uni VLAN 1 da to'g'ri qabul qiladi"
      - "Tagsiz boradi va ikkinchi switch uni VLAN 5 ga biriktiradi: VLAN'lar adashadi"
    answer: 3
    explain: "Native VLAN tagsiz yuboriladi va qabul qiluvchi tagsiz frame'ni o'z native VLAN'iga qo'yadi. Mos kelmasa frame boshqa VLAN'ga tushadi: bu jim xato, port o'chmaydi (ba'zi apparatlar buni log'ga yozadi). Shuning uchun trunk ikkala tomonida native VLAN bir xil bo'lishi kerak. Tag'li variant VLAN 1 uchun to'g'ri kelmaydi, chunki native VLAN tag'siz ketadi."
  - q: "Switch'ning VLAN 10 dagi hosti VLAN 20 dagi hostga ping yuboradi, ikkalasi bir switch'da. Javob kelmayapti, ARP so'rovi ham javobsiz. Nega?"
    options:
      - "VLAN'lar alohida broadcast domain: ular orasida router yoki L3 switch kerak"
      - "Switch'ning MAC table'i to'lib qolgan: VLAN 20 dagi host manzilini o'rgana olmayapti"
      - "ARP faqat bitta VLAN'da ishlaydi, shuning uchun hostning IP manzilini o'zgartirish kifoya"
      - "Trunk o'chiq: VLAN'lar trunk orqali bog'lanadi"
    answer: 0
    explain: "Bitta switch'dagi har VLAN alohida L2 segment, MAC learning ham VLAN bo'yicha alohida. Ikki VLAN odatda ikki subnet va ularni bog'lash L3 ishi (router, 19-dars): host default gateway'ga yuboradi. Trunk bu holatda ishtirok etmaydi, chunki ikkala host ham bir switch'da. Laboratoriyada ham h3 ga mo'ljallangan unicast frame h3 ga yetmadi."
  - q: "802.1Q tag'li frame'da 14-15 baytlar 0xa064. PCP, DEI va VID qiymatlari qanday va qaysi tarkib?"
    options:
      - "PCP 2, DEI 1, VID 100"
      - "PCP 5, DEI 0, VID 100"
      - "PCP 5, DEI 1, VID 24"
      - "PCP 0, DEI 0, VID 41060"
    answer: 1
    explain: "TCI 16 bit: yuqori 3 bit PCP, keyingi 1 bit DEI, qolgan 12 bit VID. 0xa064 = 1010 0000 0110 0100: PCP = 101 = 5, DEI = 0, VID = 0x064 = 100. Laboratoriyada real ushlangan frame'da ham aynan shunday ko'rindi (vlan 100, p 5). Boshqa variantlar bit chegaralarini noto'g'ri olgan; to'rtinchisi TCI'ni butun son deb o'qigan."
  - q: "Ethernet MTU 1500, lekin VLAN tag'li frame 1522 bayt. Tarmoqda eski switch faqat 1518 baytgacha frame'ni qabul qiladi. Nima bo'lishi mumkin?"
    options:
      - "Hech narsa bo'lmaydi: tag payload ichida joylashgani uchun frame o'lchami 1518 dan oshmaydi"
      - "IP MTU avtomatik 1496 ga tushadi va hostlar kichikroq paket yuboradi, shuning uchun yo'qotish bo'lmaydi"
      - "To'liq o'lchamli tegli frame'lar shu switch'da tashlanadi, kichik paketlar esa o'tadi"
      - "Switch katta frame'larni ikkiga fragmentatsiya qiladi, shuning uchun hamma so'rov sekinroq o'tadi"
    answer: 2
    explain: "Tag header'ga 4 bayt qo'shadi, payload (MTU) esa 1500 qoladi. Frame 1522 gacha o'sadi va yo'ldagi har qurilma shuni qabul qilishi kerak. Eski qurilma 1518 dan kattasini tashlaydi: faqat to'liq o'lchamli frame'lar yo'qoladi, qisqa so'rovlar o'tadi: aynan 'ba'zi so'rovlar ishlaydi, katta javoblar to'xtaydi' belgisi. Switch fragmentatsiya qilmaydi, IP MTU esa o'z-o'zidan o'zgarmaydi (14-dars)."
  - q: "Real Linux'da bir host boshqasiga VLAN 100 tegli ICMP echo yubordi: ikkinchi host'da VLAN interfeysi yo'q, tcpdump frame'ni ko'rsatdi, lekin javob bo'lmadi. Tagsiz echo esa javob oldi. Nima uchun?"
    options:
      - "tcpdump tegli frame'ni kernel olmagan bo'lsa ham o'zi qayta yasab ko'rsatgan, frame hostga yetmagan"
      - "VLAN 100 Linux kernel'ida xizmat uchun band qilingan, shu sababli undagi frame'larga javob berilmaydi"
      - "ICMP echo faqat tagsiz frame'da ishlaydi, chunki 802.1Q tag'i ICMP checksum'ini buzadi"
      - "VID 100 uchun VLAN interfeysi yo'q, shuning uchun kernel frame'ni IP qatlamiga bermaydi"
    answer: 3
    explain: "Tegli frame (EtherType 0x8100) IP paket emas: kernel uni VID bo'yicha mos VLAN subinterface'ga beradi. Interfeys bo'lmasa frame jimgina tashlanadi, tcpdump esa kartadan olingan frame'ni ko'rsatadi. Laboratoriyada ham: tagsiz echo javob oldi, VLAN 100 va qo'sh tegli echo javobsiz qoldi. Tcpdump xato qilmagan, ICMP esa tag bilan ham ishlaydi (VLAN interfeysi bo'lganda)."
  - q: "Hujumchi o'zi ulangan access porti (VLAN 1, trunk'ning native VLAN'i ham 1) orqali ichki VLAN 20 ga frame yubormoqchi. U ikkita tag qo'yib yubordi: tashqisi VID 1, ichkisi VID 20. Bu hujum nima deyiladi va eng samarali oldini olish qaysi?"
    options:
      - "Double tagging: trunk'larda native VLAN sifatida hech kim ishlatmaydigan alohida VID belgilash"
      - "MAC flooding: har bir access portda ruxsat etilgan MAC sonini port security bilan qat'iy cheklash"
      - "ARP spoofing: gateway va serverlar uchun statik ARP yozuvlarini qo'lda birma-bir kiritib chiqish"
      - "DHCP starvation: access portlarda DHCP snooping yoqib, so'rovlar tezligini cheklash"
    answer: 0
    explain: "Birinchi switch trunk'ga chiqarishda native VLAN (1) tag'ini olib tashlaydi, ichki VID 20 tag'i esa qoladi va ikkinchi switch frame'ni VLAN 20 ga qo'yadi. Hujum bir tomonlama (javob qaytmaydi). Foydalanuvchi portlari native VLAN'da bo'lmasa yoki native VLAN hech kim ishlatmaydigan VID bo'lsa, hujum ishlamaydi. Bu mexanizm 802.1Q qoidalaridan kelib chiqadi: real apparatda xatti-harakat konfiguratsiyaga bog'liq. Boshqa variantlar boshqa hujumlar."
task:
  title: "VLAN-aware flooding"
  prompt: |
    `flood(ports, inPort, tag)` funksiyasini yozing. U VLAN-aware switch'ga `inPort` portida kelgan frame qaysi portlarga qaysi tag bilan uzatilishini qaytaradi (broadcast yoki noma'lum unicast uchun, ya'ni flooding).

    - `ports[i]` yoki `{ mode: "access", vlan }` (faqat tagsiz frame'lar, `vlan` ga a'zo), yoki `{ mode: "trunk", native, allowed }` (`allowed` ro'yxatidagi VLAN'lar o'tadi, `native` VLAN tagsiz yuboriladi va tagsiz kelgan frame `native` ga biriktiriladi).
    - `tag` - kelgan frame'dagi 802.1Q VID, tag bo'lmasa `null`.
    - Kirishda: access portga tegli frame kelsa, u tashlanadi (bo'sh ro'yxat). Trunk'da VLAN `tag ?? native`; agar u `allowed` da bo'lmasa, tashlanadi. Access portda VLAN port VLAN'iga teng.
    - Chiqishda (o'sish tartibida, `inPort`dan tashqari): VLAN'ga a'zo portlarga uzatiladi. Access portga `tag: null`; trunk portga VLAN native bo'lsa `tag: null`, aks holda `tag: VLAN`. A'zo bo'lmagan portlarga uzatilmaydi.

    Natija `{ port, tag }` obyektlar ro'yxati.
  lang: ts
  starter: |
    type PortCfg = { mode: "access"; vlan: number } | { mode: "trunk"; native: number; allowed: number[] };
    type Out = { port: number; tag: number | null };

    function flood(ports: PortCfg[], inPort: number, tag: number | null): Out[] {
      // TODO: 1) kirishda frame VLAN'ini aniqlang (yoki tashlang)
      //       2) shu VLAN'ga a'zo portlarni toping va tag'ni qoidaga ko'ra qo'ying
      return [];
    }

    const ports: PortCfg[] = [
      { mode: "access", vlan: 10 },
      { mode: "access", vlan: 10 },
      { mode: "access", vlan: 20 },
      { mode: "trunk", native: 1, allowed: [10, 20] },
    ];
    console.log(JSON.stringify(flood(ports, 0, null)));
    console.log(JSON.stringify(flood(ports, 3, 20)));
  solution: |
    type PortCfg = { mode: "access"; vlan: number } | { mode: "trunk"; native: number; allowed: number[] };
    type Out = { port: number; tag: number | null };

    function flood(ports: PortCfg[], inPort: number, tag: number | null): Out[] {
      const p = ports[inPort];
      let vid: number;
      if (p.mode === "access") {
        if (tag !== null) return [];
        vid = p.vlan;
      } else {
        vid = tag ?? p.native;
        if (!p.allowed.includes(vid)) return [];
      }
      const out: Out[] = [];
      ports.forEach((q, i) => {
        if (i === inPort) return;
        if (q.mode === "access") {
          if (q.vlan === vid) out.push({ port: i, tag: null });
        } else if (q.allowed.includes(vid)) {
          out.push({ port: i, tag: vid === q.native ? null : vid });
        }
      });
      return out;
    }

    const ports: PortCfg[] = [
      { mode: "access", vlan: 10 },
      { mode: "access", vlan: 10 },
      { mode: "access", vlan: 20 },
      { mode: "trunk", native: 1, allowed: [10, 20] },
    ];
    console.log(JSON.stringify(flood(ports, 0, null)));
    console.log(JSON.stringify(flood(ports, 3, 20)));
  solutionNotes: |
    - Ikki qadam: kirishda frame'ning VLAN'ini aniqlash (access: port VLAN'i, trunk: tag yoki native), keyin shu VLAN'ga a'zo portlarga chiqarish. Frame'ning VLAN'i butun jarayon davomida bitta, faqat tag'ning ko'rinishi (bor yoki yo'q) portga qarab o'zgaradi.
    - Access portga hamisha `tag: null`: host VLAN'dan bexabar. Trunk'ga native VLAN ham tagsiz ketadi, shuning uchun `vid === q.native` tekshiruvi har trunk uchun alohida (har trunk'ning native'i boshqa bo'lishi mumkin).
    - Tegli frame access portga kelsa tashlanadi (bu modelning qoidasi: real switch'lar buni sozlamaga qarab boshqacha qilishi mumkin). Trunk'da `allowed`da bo'lmagan VLAN ham tashlanadi: shuning uchun trunk'da `allowed` ro'yxati xavfsizlik chegarasi.
    - Bu faqat flooding qismi. To'liq switch VLAN bo'yicha alohida MAC table yuritadi (kalit `vlan + mac`), laboratoriyadagi modelga qarang.
  checklist:
    - "Access port frame'ni port VLAN'iga biriktiradi, tegli frame'ni tashlaydi"
    - "Trunk'da VLAN `tag ?? native`, `allowed`da bo'lmasa tashlanadi"
    - "Chiqishda faqat VLAN'ga a'zo portlar, ingress port tashqarida, o'sish tartibida"
    - "Native VLAN har trunk uchun tagsiz, qolganlari tegli; access portlar doim tagsiz"
---

## Muammo

Bitta ofis switch'ida uch xil trafik yuradi: backend serverlari, IP kameralar va mehmonlar Wi-Fi'si. Uchovini bitta tarmoqqa qo'ysangiz, mehmon laptopi serverning ARP so'rovlarini ko'radi, kameralar oqimi server bilan umumiy broadcast domain'da, bitta ifloslangan qurilma hammaga ta'sir qiladi (9-dars). Har tur uchun alohida switch sotib olish qimmat va egilmas. Ikkinchi holat: Kubernetes node'iga bitta kabel orqali bir necha tarmoq keladi, `ping` esa ishlamaydi, `tcpdump` kartada frame'larni ko'rsatadi, lekin javob yo'q.

Yechim bitta: VLAN (virtual LAN). U bir fizik switch'ni mantiqiy bir nechta mustaqil segmentga bo'ladi, har biri alohida broadcast domain. Mexanizm oddiy: frame'ga qaysi VLAN'ga tegishli ekanini bildiruvchi 4 baytlik tag qo'shiladi, switch esa frame'ni faqat shu VLAN portlariga uzatadi. Lekin tag qayerda qo'shiladi, qayerda olinadi va u noto'g'ri bo'lsa nima bo'ladi: bu darsning mazmuni.

## Asosiy g'oya

### VLAN va uning portlari

**VLAN** (virtual local area network) ichida hamma bir-birining broadcast'ini ko'radi, tashqarisida esa yo'q. Switch har portni bitta VLAN'ga a'zo qiladi (yoki bir nechtasiga, trunk bo'lsa). MAC learning VLAN bo'yicha alohida yuritiladi: jadval kaliti `(VLAN, MAC)`, flooding esa faqat shu VLAN portlariga ketadi. Natija: bitta switch o'rniga bir nechta mustaqil switch, hamma narsasi bitta quti ichida.

Port ikki xil rolda ishlaydi:

- **Access port**: bitta VLAN'ga tegishli, oddiy hostlar uchun. Host tag'dan bexabar, oddiy tagsiz frame yuboradi va qabul qiladi. Switch kirishda frame'ni port VLAN'iga biriktiradi, chiqishda tag'ni olib tashlaydi.
- **Trunk port**: bir nechta VLAN'ni bitta link orqali tashiydi, odatda switch'lar orasida yoki switch bilan router/server orasida. Har frame'da qaysi VLAN'ga tegishli ekani tag bilan yoziladi.

```mermaid
flowchart LR
  H1["h1 (VLAN 10)"] --- S1["sw1"]
  H2["h2 (VLAN 10)"] --- S1
  H3["h3 (VLAN 20)"] --- S1
  S1 ---|"trunk: VLAN 10 va 20 (tegli)"| S2["sw2"]
  S2 --- H4["h4 (VLAN 10)"]
  S2 --- H5["h5 (VLAN 20)"]
```

### 802.1Q tag

IEEE 802.1Q frame'ga 4 bayt qo'shadi: source MAC'dan keyin va EtherType'dan oldin. Ikki qismdan iborat:

| Maydon | Bit | Ma'no |
|--------|-----|-------|
| TPID | 16 | doim `0x8100`: "bu tegli frame" (oddiy EtherType o'rnida turadi) |
| PCP | 3 | priority code point: 0-7 ustuvorlik (QoS) |
| DEI | 1 | drop eligible indicator: tiqilinchda birinchi tashlanishi mumkin |
| VID | 12 | VLAN ID |

Oxirgi uch maydon birgalikda 16 bitli **TCI** (tag control information). Haqiqiy EtherType (masalan `0x0800`) tag'dan keyin keladi. VLAN ID 12 bit: 0 va 4095 maxsus (0: VLAN yo'q, faqat priority; 4095: zaxira), shuning uchun amalda 1-4094. VID 1 odatda default VLAN deb ishlatiladi, lekin bu qiymat qat'iy ma'noga ega emas.

Tag'ning 4 bayti frame'ni kattalashtiradi: eng katta frame 1518 dan 1522 baytga o'sadi. MTU (payload) 1500 qoladi: yo'ldagi har qurilma kattaroq frame'ni qabul qilishi kerak (14-dars).

### Native VLAN

Trunk'da bitta VLAN **native** deb belgilanishi mumkin: uning frame'lari tag'siz yuboriladi, trunk'da tag'siz kelgan frame esa native VLAN'ga biriktiriladi. Maqsad: VLAN'dan bexabar qurilmalar bilan moslik. Narxi: ikkala tomonda native VLAN bir xil bo'lishi shart (aks holda frame jimgina boshqa VLAN'ga tushadi) va u xavfsizlik teshigiga aylanishi mumkin (pastda).

### VLAN'lar orasida aloqa

Har VLAN odatda alohida IP subnet. Ikki VLAN'dagi host bir-biriga to'g'ridan-to'g'ri yeta olmaydi (ARP so'rovi boshqa VLAN'ga flood qilinmaydi): trafik default gateway'ga boradi va router uni boshqa VLAN interfeysi orqali yuboradi. Router bitta trunk orqali ulanishi mumkin ("router on a stick", har VLAN uchun tegli subinterface) yoki switch'ning o'zi L3 funksiyasiga ega (L3 switch). Marshrutlash 19-darsda.

## Chuqurroq: Linux, o'lchamlar va xavflar

### Linux'da VLAN

Linux'da ikki yo'l bor. Birinchisi, **VLAN subinterface**: kartaning ustida virtual interfeys, uning ustidan o'tgan frame'larga tag avtomatik qo'shiladi va qabul qilganda olib tashlanadi.

```bash
ip link add link eth0 name eth0.100 type vlan id 100
ip addr add 192.0.2.10/24 dev eth0.100
ip link set eth0.100 up
```

`type vlan` parametrlari: `id`, `protocol` (`802.1Q` yoki `802.1ad`), `reorder_hdr` (default yoqilgan: tag header'i kartaga yaqin joyda qo'shiladi va qabul qilishda yashiriladi, ya'ni ushlash dasturi har doim ham tag'ni ko'rmasligi mumkin), `ingress-qos-map` va `egress-qos-map` (PCP va Linux paket ustuvorligi o'rtasidagi moslik). Ikkinchisi, **bridge VLAN filtering**: Linux bridge'ni VLAN-aware qilish (`ip link add br0 type bridge vlan_filtering 1`), keyin har portga `bridge vlan add dev <port> vid 100 pvid untagged` kabi buyruq bilan access yoki trunk rolini berish. Bu konteyner node'larida va hypervisor'larda keng qo'llanadi.

Muhim: kernel tegli frame'ni IP'ga o'zi bermaydi. Mos VLAN subinterface bo'lmasa frame jimgina tashlanadi. Real laboratoriyada bu o'lchandi (pastda). Bu laboratoriya yadrosida VLAN qurilmasi umuman yo'q:

```bash
ip link add link lo name lo.1 type vlan id 1
```

```text
Error: Unknown device type.
```

Shu sabab real frame'larni subinterface o'rniga Python raw socket bilan qo'lda yasadik va `tcpdump` bilan ushladik. Shuningdek `bridge vlan_filtering 1` ham shu yadroda qo'llab-quvvatlanmaydi (`Operation not supported`), shuning uchun VLAN-aware switch simulyatorda modellashtirilgan.

### QoS va Q-in-Q

PCP maydoni 8 ustuvorlik sinfini beradi: switch tiqilinchda navbatda yuqori ustuvorlikni oldinroq uzatishi mumkin (ovoz va video uchun). PCP faqat shu link'larga ishonch bo'lsagina foyda beradi: host o'zi yuqori ustuvorlik yozsa, switch uni qayta yozishi yoki e'tiborsiz qoldirishi kerak. Xizmat ko'rsatuvchilar uchun 802.1ad (Q-in-Q) ikkita tag'ni ishlatadi: tashqisi provayder VLAN'i (TPID `0x88a8`), ichkisi mijozniki. Linux `type vlan protocol 802.1ad` bilan buni qo'llaydi.

### Double tagging va VLAN hopping

Native VLAN qoidasidan hujum kelib chiqadi. Hujumchining porti native VLAN'da (masalan, VLAN 1), trunk'ning native VLAN'i ham 1. U frame'ga ikkita tag qo'yadi: tashqisi VID 1 (native), ichkisi VID 20 (nishon). Birinchi switch frame'ni trunk'ga uzatayotib, native VLAN tag'ini olib tashlaydi (native tagsiz yuboriladi): ichki tag qoladi. Ikkinchi switch frame'ni endi VLAN 20 deb ko'radi va VLAN 20 portlariga uzatadi. Hujum bir tomonlama (javob teskari yo'lda VLAN 20 tag'i bilan hujumchiga qaytmaydi) va faqat shartlar mos kelganda ishlaydi. Real apparatda xatti-harakat konfiguratsiya va ishlab chiqaruvchiga bog'liq: bu mexanizm 802.1Q qoidalaridan kelib chiqadigan oqibat, biz uni real switch'da sinamadik, laboratoriyada esa qo'sh tegli frame real ushlandi va ochiladi.

Oldini olish: foydalanuvchi portlarini native VLAN'da qoldirmaslik, trunk'larda native VLAN'ni hech kim ishlatmaydigan alohida VID qilish, trunk'larda `allowed` ro'yxatini aniq berish (barcha 4094 VLAN o'rniga kerakli VLAN'lar) va ishlatilmayotgan portlarni o'chirish yoki access qilib qo'yish. Ba'zi switch'larda port avtomatik trunk bo'lib ketishi mumkin (dinamik muzokara): host'ga ulangan portlarda uni o'chirib, qo'lda access qilish kerak.

## Misol: tegli frame va VLAN switch

### Real tegli frame

Ikki namespace orasida veth, ikkala tomonda ham VLAN interfeysi yo'q. Birinchi namespace'dan raw socket orqali uch frame yuborildi: tagsiz echo, VLAN 100 (PCP 5) tegli echo va qo'sh tegli (VID 1 ichida VID 100) echo. Qabul qiluvchi tomonda `tcpdump -e`:

```bash
ip netns exec l11b tcpdump -i v11b -nn -e -l icmp or vlan
ip netns exec l11a python3 l011-send.py v11a $B $A 192.0.2.11 192.0.2.12 ""
ip netns exec l11a python3 l011-send.py v11a $B $A 192.0.2.11 192.0.2.12 "100:5"
ip netns exec l11a python3 l011-send.py v11a $B $A 192.0.2.11 192.0.2.12 "1:0,100:0"
```

```text
16:00:07.800458 26:7f:d7:65:7c:c4 > ae:72:d5:05:7f:a3, ethertype IPv4 (0x0800), length 60: 192.0.2.11 > 192.0.2.12: ICMP echo request, id 4369, seq 1, length 17
16:00:07.800519 ae:72:d5:05:7f:a3 > 26:7f:d7:65:7c:c4, ethertype IPv4 (0x0800), length 51: 192.0.2.12 > 192.0.2.11: ICMP echo reply, id 4369, seq 1, length 17
16:00:08.359792 26:7f:d7:65:7c:c4 > ae:72:d5:05:7f:a3, ethertype 802.1Q (0x8100), length 60: vlan 100, p 5, ethertype IPv4 (0x0800), 192.0.2.11 > 192.0.2.12: ICMP echo request, id 4369, seq 1, length 17
16:00:08.913091 26:7f:d7:65:7c:c4 > ae:72:d5:05:7f:a3, ethertype 802.1Q (0x8100), length 60: vlan 1, p 0, ethertype 802.1Q (0x8100), vlan 100, p 0, ethertype IPv4 (0x0800), 192.0.2.11 > 192.0.2.12: ICMP echo request, id 4369, seq 1, length 17
```

Tagsiz echo javob oldi (ikkinchi qator). VLAN 100 va qo'sh tegli echo'larga javob yo'q: qabul qiluvchi ularni IP paket sifatida talqin qilmadi, chunki unda VLAN 100 interfeysi yo'q. `tcpdump` kartadagi frame'ni ko'rsatadi (`ethertype 802.1Q`, `vlan 100, p 5`), lekin kernel ularni jimgina tashladi. Aynan shuning uchun "tcpdump'da frame bor, lekin ping ishlamaydi" holati VLAN sozlamasi mos emasligidan darak beradi. Tegli frame'ning baytlarini laboratoriyada ochamiz.

```net run
const tagged = net.hex(`
  0x0000:  ae72 d505 7fa3 267f d765 7cc4 8100 a064  .r....&..e|....d
  0x0010:  0800 4500 0025 2222 4000 4001 949e c000  ..E..%""@.@.....
  0x0020:  020b c000 020c 0800 0d41 1111 0001 766c  .........A....vl
  0x0030:  616e 2d64 656d 6f00 0000 0000`);
console.log(net.dissect(tagged).split("\n").slice(0, 4).join("\n"));

// Tag'ni qo'lda ajratamiz: 4 bayt, 12-baytdan boshlab
const r = new net.Reader(tagged);
r.skip(12);
const tpid = r.u16(), tci = r.u16();
net.table([{
  TPID: "0x" + tpid.toString(16),
  TCI: "0x" + tci.toString(16),
  "PCP (3 bit)": tci >> 13,
  "DEI (1 bit)": (tci >> 12) & 1,
  "VID (12 bit)": tci & 0xfff,
}]);

const e = net.ethernet.decode(tagged);
console.log(`decode: vlan ${JSON.stringify(e.vlan)}, type ${e.typeName}, header ${e.headerLength} bayt`);

// Qo'sh tag (802.1Q ichida 802.1Q)
const dbl = net.hex(`
  0x0000:  ae72 d505 7fa3 267f d765 7cc4 8100 0001
  0x0010:  8100 0064 0800 4500 0025 2222 4000 4001`);
const d = net.ethernet.decode(dbl);
console.log("qo'sh tag: tashqi VID", d.vlan!.id, "| keyingi type:", d.typeName, "| ichki tag VID:", new net.Reader(d.payload).u16() & 0xfff);
```

```text
Ethernet II, Src: 26:7f:d7:65:7c:c4, Dst: ae:72:d5:05:7f:a3
  802.1Q VLAN, ID: 100, PCP: 5
  Type: IPv4 (0x0800)
Internet Protocol Version 4, Src: 192.0.2.11, Dst: 192.0.2.12
 TPID   | TCI    | PCP (3 bit) | DEI (1 bit) | VID (12 bit)
--------+--------+-------------+-------------+--------------
 0x8100 | 0xa064 | 5           | 0           | 100
decode: vlan {"pcp":5,"dei":0,"id":100}, type IPv4, header 18 bayt
qo'sh tag: tashqi VID 1 | keyingi type: 802.1Q | ichki tag VID: 100
```

Tag 12-baytdan boshlanadi: `8100` TPID, `a064` TCI. `0xa064` = `1010 0000 0110 0100`: yuqori 3 bit `101` (PCP 5), DEI 0, quyi 12 bit `0x064` (VID 100). Header 14 emas, 18 bayt: tag 4 bayt qo'shdi. Qo'sh tegli frame'da `net.ethernet.decode` faqat birinchi tag'ni olib tashlaydi: u tashqi VID 1 ni qaytaradi, `type` esa `802.1Q`, ya'ni ichida yana tag bor: payload ning boshi ichki tag, VID 100. Double tagging hujumining baytlari shunday ko'rinadi.

### VLAN-aware switch modeli

`sim.switch` VLAN'ni bilmaydi, shuning uchun `sim.node` ustida o'z switch'imizni quramiz: port konfiguratsiyasi (access yoki trunk), `(VLAN, MAC)` bo'yicha jadval, kirishdagi VLAN aniqlash va chiqishdagi tag qoidasi. Topologiya yuqoridagi diagramma: sw1 da h1, h2 (VLAN 10), h3 (VLAN 20), sw2 da h4 (VLAN 10), h5 (VLAN 20), switch'lar orasida trunk.

```net run
// VLAN-aware switch modeli (sim.switch VLAN bilmaydi, shuning uchun o'zimiz yozamiz)
type PortCfg = { mode: "access"; vlan: number } | { mode: "trunk"; native: number; allowed: number[] };
type Frame = { srcMac: string; dstMac: string; vlan?: number; size: number; note?: string };

function vlanSwitch(sim: any, name: string, cfg: PortCfg[]) {
  const sw = sim.node(name);
  const fdb = new Map<string, any>(); // `${vlan}/${mac}` -> chiqish interfeysi
  sw.onReceive = (iface: any, f: Frame) => {
    const i = sw.ifaces.indexOf(iface), p = cfg[i];
    // 1) kirishda frame qaysi VLAN'ga tegishli ekanini aniqlash
    let vid: number;
    if (p.mode === "access") { if (f.vlan !== undefined) return; vid = p.vlan; }
    else { vid = f.vlan ?? p.native; if (!p.allowed.includes(vid)) return; }
    fdb.set(`${vid}/${f.srcMac}`, iface); // MAC learning har VLAN uchun alohida
    // 2) chiqish portlari: faqat shu VLAN'ga a'zo portlar
    const known = fdb.get(`${vid}/${f.dstMac}`);
    const outs = known && f.dstMac !== "ff:ff:ff:ff:ff:ff" ? [known] : sw.ifaces.filter((x: any) => x !== iface);
    for (const o of outs) {
      const q = cfg[sw.ifaces.indexOf(o)];
      if (q.mode === "access") { if (q.vlan === vid) o.send({ ...f, vlan: undefined }); }
      else if (q.allowed.includes(vid)) o.send({ ...f, vlan: vid === q.native ? undefined : vid, size: f.size + (vid === q.native ? 0 : 4) });
    }
  };
  return sw;
}

const sim = new net.Sim({ seed: 1 });
const sw1 = vlanSwitch(sim, "sw1", [{ mode: "access", vlan: 10 }, { mode: "access", vlan: 10 }, { mode: "access", vlan: 20 }, { mode: "trunk", native: 1, allowed: [10, 20] }]);
const sw2 = vlanSwitch(sim, "sw2", [{ mode: "trunk", native: 1, allowed: [10, 20] }, { mode: "access", vlan: 10 }, { mode: "access", vlan: 20 }]);
const names = ["h1 (VLAN 10)", "h2 (VLAN 10)", "h3 (VLAN 20)"], names2 = ["h4 (VLAN 10)", "h5 (VLAN 20)"];
const hosts = [...names, ...names2].map((n) => sim.node(n));
const got = new Map<string, string[]>();
const trunk: string[] = [];
hosts.forEach((h) => { got.set(h.name, []); h.onReceive = (_i: any, f: Frame) => got.get(h.name)!.push(f.note ?? ""); });
for (let i = 0; i < 3; i++) sim.connect(hosts[i], sw1, { delay: 0.1 });
const t = sim.connect(sw1, sw2, { delay: 0.1 }); // trunk
sim.connect(hosts[3], sw2, { delay: 0.1 });
sim.connect(hosts[4], sw2, { delay: 0.1 });
// trunk linkda ko'rinadigan frame'larni yozib boramiz
const orig = t.link.transmit.bind(t.link);
t.link.transmit = (dir: 0 | 1, p: Frame) => { trunk.push(`${p.note}: tag ${p.vlan ?? "yo'q"}, ${p.size} bayt`); orig(dir, p); };

const BC = "ff:ff:ff:ff:ff:ff";
hosts[0].iface.send({ srcMac: hosts[0].iface.mac, dstMac: BC, size: 64, note: "h1 broadcast" });
hosts[2].iface.send({ srcMac: hosts[2].iface.mac, dstMac: BC, size: 64, note: "h3 broadcast" });
hosts[0].iface.send({ srcMac: hosts[0].iface.mac, dstMac: hosts[2].iface.mac, size: 64, note: "h1 -> h3 unicast" });
sim.run();
net.table([...got].map(([name, notes]) => ({ host: name, "olgan frame'lari": notes.join(", ") || "-" })));
console.log("trunk link:", trunk.join(" | "));
```

```text
 host         | olgan frame'lari
--------------+--------------------------------
 h1 (VLAN 10) | -
 h2 (VLAN 10) | h1 broadcast, h1 -> h3 unicast
 h3 (VLAN 20) | -
 h4 (VLAN 10) | h1 broadcast, h1 -> h3 unicast
 h5 (VLAN 20) | h3 broadcast
trunk link: h1 broadcast: tag 10, 68 bayt | h3 broadcast: tag 20, 68 bayt | h1 -> h3 unicast: tag 10, 68 bayt
```

h1 ning broadcast'i faqat VLAN 10 hostlariga (h2, h4) yetdi: h3 va h5 uni ko'rmadi. h3 ning broadcast'i esa faqat VLAN 20 da (h5). Trunk'da ikkala frame ham tegli (VID 10 va 20) va 4 bayt kattaroq (68). `h1 -> h3 unicast` frame'ida manzil h3, lekin h3 uni olmadi: switch uni VLAN 10 ichida qidirdi, topolmadi va faqat VLAN 10 portlariga flood qildi (h2 va h4 begona unicast'ni oldi). Yagona to'g'ri yo'l: h1 default gateway'ga yuboradi va router VLAN 20 ga qo'yadi. Hosts'larning `ifaces[0]` MAC'idan foydalanilgani uchun bu model sodda; real switch'lar jadval limiti va aging'ni ham hisobga oladi.

### Mashq: VLAN-aware flooding

`flood` funksiyasini yozing: frame qaysi portga kelganini va tag'ini bilib, qaysi portlarga qaysi tag bilan uzatilishini qaytarsin.

```net run
type PortCfg = { mode: "access"; vlan: number } | { mode: "trunk"; native: number; allowed: number[] };
type Out = { port: number; tag: number | null };

function flood(ports: PortCfg[], inPort: number, tag: number | null): Out[] {
  // TODO: 1) kirishda frame VLAN'ini aniqlang (yoki tashlang)
  //       2) shu VLAN'ga a'zo portlarni toping va tag'ni qoidaga ko'ra qo'ying
  return [];
}

const ports: PortCfg[] = [
  { mode: "access", vlan: 10 },
  { mode: "access", vlan: 10 },
  { mode: "access", vlan: 20 },
  { mode: "trunk", native: 1, allowed: [10, 20] },
];
console.log(JSON.stringify(flood(ports, 0, null)));
console.log(JSON.stringify(flood(ports, 3, 20)));
```

```net test
const P: PortCfg[] = [
  { mode: "access", vlan: 10 },
  { mode: "access", vlan: 10 },
  { mode: "access", vlan: 20 },
  { mode: "trunk", native: 1, allowed: [10, 20] },
];
const j = (x: Out[]) => JSON.stringify(x);
check("access'dan kelgan frame: VLAN'dagi hostlarga tagsiz, trunk'ga tegli", () => j(flood(P, 0, null)) === j([{ port: 1, tag: null }, { port: 3, tag: 10 }]));
check("trunk'dan VLAN 20 tegli frame faqat VLAN 20 portiga, tagsiz", () => j(flood(P, 3, 20)) === j([{ port: 2, tag: null }]));
check("trunk'da tagsiz frame native VLAN'ga tushadi va kerakli port yo'q bo'lsa bo'sh", () => j(flood(P, 3, null)) === "[]");
check("access portga tegli frame tashlanadi, trunk'da ruxsat etilmagan VLAN ham", () => j(flood(P, 0, 10)) === "[]" && j(flood(P, 3, 30)) === "[]");
const Q: PortCfg[] = [
  { mode: "trunk", native: 1, allowed: [1, 10, 20] },
  { mode: "trunk", native: 10, allowed: [1, 10] },
  { mode: "access", vlan: 1 },
  { mode: "access", vlan: 10 },
];
check("native VLAN har trunk'da alohida: bu yerda VLAN 10 ikkinchi trunk'da tagsiz", () => j(flood(Q, 0, 10)) === j([{ port: 1, tag: null }, { port: 3, tag: null }]));
check("tagsiz frame native VLAN'ni tashiydi, boshqa trunk'da tegli chiqadi", () => j(flood(Q, 0, null)) === j([{ port: 1, tag: 1 }, { port: 2, tag: null }]));
check("VLAN allowed'da bo'lmagan trunk'ga o'tmaydi", () => j(flood(Q, 0, 20)) === "[]");
```

Starter doim bo'sh ro'yxat qaytaradi, shuning uchun testlar o'tmaydi. Avval frame'ning VLAN'ini aniqlang (access portda port VLAN'i, trunk'da `tag ?? native`), keyin har chiqish porti uchun a'zolik va tag qoidasini qo'llang.

## Qachon qo'llamaslik kerak

- **VLAN'ni xavfsizlik chegarasi deb hisoblash.** VLAN L2 darajasida broadcast va frame'larni ajratadi, lekin sozlama xatolari (native VLAN, dinamik trunk muzokarasi, hammasi ruxsat etilgan trunk) izolyatsiyani buzadi, VLAN'lar orasidagi trafik esa router'dan o'tadi va uni L3 qoidalari boshqaradi. Maxfiy zonalar uchun VLAN'ga qo'shimcha firewall va shifrlash kerak.
- **Hamma narsani bitta VLAN 1 da qoldirish.** Default VLAN'da turgan boshqaruv trafigi va foydalanuvchilar aralashadi, native VLAN hujumi osonlashadi. Boshqaruv, foydalanuvchi va server trafigi alohida VLAN'da bo'lsin.
- **VLAN'lar sonini cheksiz o'stirish.** 4094 chegarasi katta ko'p tenantli muhitlar uchun yetmaydi. Bulutda va ma'lumotlar markazlarida buning o'rniga overlay (VXLAN, 98-dars) ishlatiladi. Ko'p VLAN'li trunk'larda har switch hamma VLAN jadvalini yuritadi: `allowed` ro'yxatini faqat kerakli VLAN'larga cheklang.
- **Trunk'ning ikki tomonini mos qilmasdan yoqish.** Native VLAN yoki ruxsat etilgan ro'yxat mos kelmasa, xato jim bo'ladi: ba'zi hostlar ishlaydi, boshqalari yo'q. Konfiguratsiyani har ikki tomonda ham tekshiring.
- **MTU'ni hisobga olmaslik.** VLAN tag frame'ni 4 bayt oshiradi: yo'ldagi eski qurilma 1518 dan kattasini tashlasa, to'liq o'lchamli paketlar yo'qoladi, kichiklari o'tadi. Overlay'lar (VXLAN) yana ko'proq overhead qo'shadi.
- **Laboratoriya modeli = real switch.** Model aging, jadval limiti, dinamik trunk muzokarasi va STP'ni o'z ichiga olmaydi (12-dars).

## Production'da

- Linux serverda VLAN: `ip -d link show eth0.100` (`vlan protocol 802.1Q id 100` ko'rinadi), `bridge vlan show` (bridge VLAN filtering), tcpdump'da `-e` kaliti tag'ni ko'rsatadi: `tcpdump -nn -e -i eth0 vlan 100`. Subinterface'da `reorder_hdr` yoqilgan bo'lsa, ushlash dasturi tag'ni ko'rmasligi mumkin: asosiy interfeysda (`eth0`) ushlang.
- "Frame kartada ko'rinadi, lekin javob yo'q" bo'lsa, birinchi tekshiruv: bu VLAN uchun subinterface (yoki bridge VLAN) mavjudmi, tag mos keladimi (`tcpdump -e` dagi `vlan N`), switch porti tegli yoki tagsiz yuborayotganmi.
- Trunk'ning ikki tomonida native VLAN va `allowed` ro'yxati bir xilligini tekshiring. Switch log'larida native VLAN mos kelmasligi haqida ogohlantirish bo'lishi mumkin (nomi ishlab chiqaruvchiga bog'liq).
- Katta paketlar uziladi, kichiklari ishlaydi: MTU va jumbo frame sozlamasini yo'lning hamma qurilmasida tekshiring (frame 1522 bayt). `ping -M do -s 1472 <ip>` bilan to'liq o'lchamli paketni sinab ko'ring (20-dars).
- Kubernetes va hypervisor node'larida bitta fizik kartada ko'p VLAN: node interfeysida `ip -d link` va `bridge vlan show` bilan VID'lar mos ekanini tekshiring. Konteyner trafigi VLAN'siz ketayotgan bo'lsa (tegsiz), u native VLAN'ga tushadi.
- QoS uchun PCP: faqat ishonchli portlarda PCP'ni qabul qiling, qolganlarida switch uni qayta yozsin.

## Xulosa

- VLAN bitta fizik switch'ni mustaqil broadcast domain'larga bo'ladi: MAC learning, flooding va broadcast VLAN bo'yicha alohida. VLAN'lar orasida aloqa uchun router yoki L3 switch kerak.
- Access port bitta VLAN'ga tegishli, hostlar tag'dan bexabar. Trunk port bir nechta VLAN'ni tegli frame'lar bilan tashiydi; native VLAN tagsiz ketadi va ikkala tomonda bir xil bo'lishi kerak.
- 802.1Q tag 4 bayt: TPID `0x8100`, PCP (3 bit), DEI (1 bit), VID (12 bit, amalda 1-4094). Frame 1522 baytgacha o'sadi, MTU 1500 qoladi: yo'ldagi hamma qurilma katta frame'ni qabul qilishi kerak.
- Mos VLAN interfeysi bo'lmasa kernel tegli frame'ni jimgina tashlaydi: `tcpdump` frame'ni ko'rsatadi, lekin javob yo'q. VLAN'ni ikkala tomonda va switch portida mos sozlash kerak.
- Native VLAN va ruxsatli ro'yxat xatolari VLAN hopping'ga (double tagging) imkon beradi. VLAN xavfsizlik chegarasi emas: native VLAN'ni foydalanuvchi portlaridan ajrating, `allowed` ni cheklang, ortiqcha portlarni o'chiring.
- VLAN'lar ichida ham 4094 chegarasi, MTU va trunk mos kelmasligi kabi cheklovlar bor: katta tarmoqlarda overlay (VXLAN) ishlatiladi.
