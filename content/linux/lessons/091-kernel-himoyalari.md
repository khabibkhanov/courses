---
n: 91
slug: kernel-himoyalari
title: "Kernel himoyalari: ASLR, NX, stack canary va KASLR"
summary: "Xotira zaifliklariga qarshi qatlamli himoya: ASLR (stack, heap, mmap, PIE manzillarining tasodifiyligi va uning bitlari), NX (stack va heap bajarilmaydi, GNU_STACK bayrog'i), stack canary (return manzili oldidagi tasodifiy qiymat, -fstack-protector-strong), kernel tomonida KASLR, kptr_restrict, dmesg_restrict va PTI. Real mashinada C dasturlari bilan manzillarning har ishga tushirishda o'zgarishi, stack'dagi kodning SIGSEGV bilan to'xtatilishi, canary orqali 'stack smashing detected' va fork orqali meros bo'ladigan canary ko'rsatiladi; kernel konfiguratsiyasi, /proc/kallsyms va CPU holati o'qiladi. Laboratoriyada ASLR bitlari hisoblanadi va canary bayt-ma-bayt tiklanadi."
duration: 55
sources:
  - id: k-self-protection
    note: "Kernel self-protection: stack canary, KASLR (CONFIG_RANDOMIZE_BASE), read-only va W^X xotira, usercopy tekshiruvlari, ma'lumot sizishining KASLR qiymatini tushirishi"
  - id: k-sysctl-kernel
    note: "sysctl kernel.*: randomize_va_space (0/1/2), kptr_restrict, dmesg_restrict, perf_event_paranoid, unprivileged_bpf_disabled; vm.mmap_min_addr va mmap_rnd_bits"
  - id: gcc-instrumentation
    note: "GCC instrumentation options: -fstack-protector, -fstack-protector-strong, -fstack-protector-all va -fno-stack-protector"
  - id: k-pti
    note: "Page Table Isolation: Meltdown'ga qarshi alohida user va kernel sahifa jadvallari, CONFIG_MITIGATION_PAGE_TABLE_ISOLATION, nopti va pti= parametrlari"
quiz:
  - q: "`kernel.randomize_va_space = 2` nimani bildiradi?"
    options:
      - "Faqat stack va `mmap` bazasi tasodifiy, heap joyi esa o'zgarmaydi"
      - "ASLR o'chiq: 2 qiymati tasodifiylashni ikkinchi boot'gacha to'xtatadi"
      - "ASLR to'liq: stack, `mmap`, VDSO, PIE kodi va heap (`brk`) tasodifiy"
      - "Har jarayon manzillari ishlash davomida ikki marta qayta joylashtiriladi"
    answer: 2
    explain: "Kernel hujjati: 0 - o'chiq, 1 - mmap bazasi, stack va VDSO (shuningdek PIE kodi) tasodifiy, 2 - qo'shimcha ravishda heap (brk) ham. Real mashinada qiymat 2, uchta ketma-ket ishga tushirishda stack, heap, libc va PIE main manzillari har safar boshqacha chiqdi, `setarch -R` bilan esa bir xil."
  - q: "Nega stack canary ning past baytini odatda nol (`00`) qilib qo'yadilar?"
    options:
      - "Past bayt nol bo'lmasa, canary uzunligi har ishga tushishda o'zgarib ketadi"
      - "Nol bayt `strcpy` kabi satr funksiyalarini to'xtatib, canary'ni himoyalaydi"
      - "Nol bayt tekshiruvni tezlashtiradi: CPU faqat shu baytni solishtiradi"
      - "Nol bayt stack'ni 8 baytga tekislaydi, aks holda funksiya qaytishida yiqiladi"
    answer: 1
    explain: "glibc canary'ning past baytini 0 qiladi (terminator canary), shu sabab 8 bayt canary'da 56 bit tasodifiy. Real mashinada barcha olingan canary qiymatlari `...00` bilan tugadi (`0xefe7aa04e1e81400`, `0xc36ec69847e4c600` va boshqalar). `strcpy` shu nolda to'xtaydi: hujumchiga nolni yozmay, canary'ni o'zgartirmasdan oshib o'tish qiyin."
  - q: "Fork qiluvchi server (har ulanishga `fork()` bilan bola jarayon) canary'ni bayt-ma-bayt tiklash uchun hujumchiga qulay. Sabab?"
    options:
      - "Bolada canary bir xil qoladi: har baytni alohida sinash mumkin"
      - "`fork()` bolada canary'ni nolga tushiradi: uni taxmin qilish shart emas"
      - "Bolada canary tekshiruvi o'chadi: faqat ota jarayon uni solishtiradi"
      - "`fork()` bolaning stack'ini executable qiladi: canary chetlab o'tiladi"
    answer: 0
    explain: "Canary jarayon boshlanishida (exec) tanlanadi va fork bilan nusxalanadi. Real tekshiruvda ota va fork qilingan bola bir xil qiymatni ko'rdi, exec qilingan bola esa boshqasini. Shuning uchun fork-server'da ustidan yozilgan bayt to'g'ri bo'lsa bola omon qoladi (aks holda yiqiladi), va 2^56 o'rniga ko'pi bilan 8 x 256 urinish yetadi. Himoya: har ulanishga yangi exec, yoki yiqilgan bolalarni cheklash."
  - q: "`readelf -lW` da `GNU_STACK ... RW` va `GNU_STACK ... RWE` farqi nimani bildiradi?"
    options:
      - "`RW` da stack bajarilmaydi (NX), `RWE` da esa stack'dagi kod ishlaydi"
      - "`RW` da stack faqat o'qiladi, `RWE` da unga yozish ham mumkin bo'ladi"
      - "`RWE` da stack kengaya oladi, `RW` da esa uning hajmi qat'iy bo'ladi"
      - "`RW` statik, `RWE` esa dinamik bog'langan (PIE) dasturni bildiradi"
    answer: 0
    explain: "GNU_STACK sarlavhasi stack'ning ruxsatlarini aytadi. Real tekshiruvda oddiy kompilyatsiya `RW` berdi va stack'dagi `ret` bayti `SIGSEGV` (chiqish kodi 139) bilan to'xtadi; `-z execstack` bilan `RWE` bo'ldi va kod bajarildi. NX bit protsessorning `nx` bayrog'iga tayanadi (bu mashinada `nx` mavjud)."
  - q: "`kernel.kptr_restrict = 0` bo'lsa ham, oddiy foydalanuvchi `/proc/kallsyms` da nol manzillarni ko'rdi, root esa `ffffffff81000000` ni. Nega?"
    options:
      - "Oddiy foydalanuvchiga `/proc` dagi kernel fayllarini o'qish butunlay yopilgan"
      - "`kptr_restrict = 0` manzillarni ochadi, lekin bu qiymat faqat root'ga ta'sir qiladi"
      - "`/proc/kallsyms` aslida bo'sh fayl, manzillar faqat root so'raganda yaratiladi"
      - "`perf_event_paranoid` > 1 bo'lib, CAP_SYSLOG bo'lmasa, manzillar baribir nol ko'rsatiladi"
    answer: 3
    explain: "Real mashinada `kptr_restrict=0`, `perf_event_paranoid=2`. Kernel manbasida (`kernel/ksyms_common.c`, `kallsyms_show_value`) `kptr_restrict == 0` bo'lsa manzil faqat `perf_event_paranoid <= 1` bo'lganda yoki jarayonda `CAP_SYSLOG` bo'lganda ko'rsatiladi. Kuzatuv ham shu: oddiy foydalanuvchi `0000000000000000 T _text`, root `ffffffff81000000 T _text` ko'rdi. Xulosa: kernel manzillarini sizdirmaslik bir necha sozlama birgalikda ishlashiga bog'liq."
  - q: "Bu mashinada `CONFIG_RANDOMIZE_BASE=y`, lekin `/proc/kallsyms` da `_text` = `ffffffff81000000`. Bu nimani bildiradi?"
    options:
      - "KASLR 2^64 ta variant orasidan tasodifan aynan shu manzilni tanlagan"
      - "Bu boot'da baza siljitilmagan: `_text` randomizatsiyasiz default manzilda"
      - "KASLR ishlagan, lekin `kallsyms` doim siljishsiz asl manzilni ko'rsatadi"
      - "KASLR faqat modullarni siljitadi, kernel `_text` manzili esa o'zgarmaydi"
    answer: 1
    explain: "Kernel hujjati: `CONFIG_RANDOMIZE_BASE` kernel bazasini boot paytida siljitadi. `ffffffff81000000` randomizatsiyasiz default joy bo'lgani uchun u KASLR ishlamaganini ko'rsatadi. Sababini men tekshirmadim (Firecracker kernelni to'g'ridan-to'g'ri yuklashi mumkin), faqat kuzatdim. Production serverda `_text` har boot'da boshqacha bo'lishi kerak; `nokaslr` parametri va `/proc/kallsyms` shuni tekshirishga yordam beradi."
task:
  title: "Canary'ni bayt-ma-bayt tiklash"
  prompt: |
    `recoverCanary(oracle, len = 8)` funksiyasini yozing. Hujumchi fork qiluvchi server'dagi stack overflow'dan foydalanadi: `oracle(guess)` canary'ning dastlabki `guess.length` baytini `guess` bilan almashtirib, bola jarayonni ishga tushiradi va jarayon omon qolsa `true`, `__stack_chk_fail` bilan yiqilsa `false` qaytaradi (canary bola jarayonlarda bir xil).

    Funksiya canary'ni bayt-ma-bayt topsin: har pozitsiyada 0 dan 255 gacha qiymatlarni ketma-ket sinaydi (oldin topilgan baytlar + hozirgi taxmin); omon qolgan qiymat to'g'ri bayt. Qaytariladigan obyekt: `canary` (topilgan baytlar massivi yoki hech bir qiymat omon qolmasa `null`) va `tries` (oracle chaqiruvlari soni).
  lang: ts
  starter: |
    type Oracle = (guess: number[]) => boolean;
    
    // oracle(guess): overflow canary'ning dastlabki guess.length baytini guess bilan almashtiradi.
    // Jarayon omon qolsa true, __stack_chk_fail (abort) bo'lsa false.
    function recoverCanary(oracle: Oracle, len = 8): { canary: number[] | null; tries: number } {
      const known: number[] = [];
      let tries = 0;
      // TODO: har pozitsiyada 0..255 ni ketma-ket sinang; omon qolgan bayt to'g'ri, uni known'ga qo'shing
      return { canary: known.length === len ? known : null, tries };
    }
    
    const secret = [0x00, 0x39, 0x46, 0x92, 0xab, 0x87, 0xb4, 0xc5];
    const oracle: Oracle = (g) => g.every((b, i) => b === secret[i]);
    const r = recoverCanary(oracle);
    console.log(r.canary?.map((b) => b.toString(16).padStart(2, "0")).join(" ") ?? "topilmadi", "| urinishlar:", r.tries);
  solution: |
    type Oracle = (guess: number[]) => boolean;
    
    function recoverCanary(oracle: Oracle, len = 8): { canary: number[] | null; tries: number } {
      const known: number[] = [];
      let tries = 0;
      for (let i = 0; i < len; i++) {
        let found = false;
        for (let g = 0; g < 256; g++) {
          tries++;
          if (oracle([...known, g])) {
            known.push(g);
            found = true;
            break;
          }
        }
        if (!found) return { canary: null, tries };
      }
      return { canary: known, tries };
    }
    
    const secret = [0x00, 0x39, 0x46, 0x92, 0xab, 0x87, 0xb4, 0xc5];
    const oracle: Oracle = (g) => g.every((b, i) => b === secret[i]);
    const r = recoverCanary(oracle);
    console.log(r.canary?.map((b) => b.toString(16).padStart(2, "0")).join(" ") ?? "topilmadi", "| urinishlar:", r.tries);
  solutionNotes: |
    - Fork qiluvchi server'da canary bola jarayonlarda bir xil, shuning uchun har pozitsiyani alohida topish mumkin: noto'g'ri bayt faqat bolani yiqitadi, to'g'ri bayt uni omon qoldiradi.
    - Har pozitsiyada oracle'ga oldin topilgan baytlar va yangi taxmin (`[...known, g]`) beriladi: overflow canary'ning dastlabki `known.length + 1` baytini ustidan yozadi.
    - Urinishlar soni har bayt uchun `qiymat + 1` yig'indisi: `0x00` bayt 1 urinish, `0xff` bayt 256 urinish. 8 bayt uchun eng yomon holat 8 x 256 = 2048, butun 2^64 emas.
    - Hech bir qiymat omon qolmasa (masalan, canary har chaqiruvda o'zgaradi, ya'ni har ulanishga yangi exec), funksiya `canary: null` qaytaradi va 256 urinishdan keyin to'xtaydi.
  checklist:
    - "Har pozitsiya uchun 0..255 qiymatlar ketma-ket sinaladi"
    - "Oracle'ga oldin topilgan baytlar va joriy taxmin beriladi"
    - "Omon qolgan bayt `known`'ga qo'shiladi va keyingi pozitsiyaga o'tiladi"
    - "`tries` har oracle chaqiruvini sanaydi"
    - "Hech bir qiymat omon qolmasa `canary: null` qaytariladi"
---

## Muammo

C yoki C++ da yozilgan servis (rasm kutubxonasi, tarmoq daemon'i, kernel moduli) bitta unutilgan chegara tekshiruviga ega: foydalanuvchi ma'lumoti stack'dagi 16 baytlik buferga `strcpy` bilan nusxalanadi. Hujumchi 64 bayt yuboradi, bufer to'lib, qo'shni o'zgaruvchilar, so'ng funksiyaning return manzili ustidan yoziladi. Funksiya qaytganda protsessor hujumchi tanlagan manzilga sakraydi: o'zi yuborgan bayt-kodga yoki dasturning o'z bo'laklariga.

Bu 1990-yillarning hujumi, lekin bugun ham yangi zaifliklar shu sinfdan chiqadi. Zamonaviy tizim bir xatoni darrov to'liq ekspluatatsiyaga aylantirmasligi uchun bir necha mustaqil qatlam qo'yadi: manzillar tasodifiy (ASLR), stack bajarilmaydi (NX), return manzili oldida tasodifiy qiymat turadi (stack canary), kernelning o'zi uchun ham xuddi shunday (KASLR, kptr_restrict). Bu darsda har qatlamni real mashinada ishga tushirib ko'ramiz va ularning chegarasini ham ko'ramiz: bitta qatlam yetarli emas, va ba'zilari bu mashinada kutilgandan boshqacha ishlaydi.

## Asosiy g'oya

### ASLR: manzilni oldindan bilib bo'lmasin

Hujumchiga odatda "qayerga sakrash kerak" ni bilish kerak: libc ichidagi funksiya, dasturning kodi, stack'dagi bufer manzili. ASLR (address space layout randomization) har jarayon boshlanishida stack, heap, mmap bazasi (shared library'lar shu yerga yuklanadi), VDSO va PIE dasturning yuklanish manzilini tasodifiy siljitadi. `kernel.randomize_va_space` sozlamasi: 0 - o'chiq, 1 - mmap, stack, VDSO va PIE, 2 - qo'shimcha heap. Tasodifiylik sahifa chegarasi bilan cheklangan: siljish sahifa (4096 bayt) ning butun soniga teng, shuning uchun manzilning past 12 biti doim bir xil qoladi. Tasodifiy bitlar soni arxitekturaga bog'liq, x86-64 da mmap uchun `vm.mmap_rnd_bits`.

Muhim: ASLR faqat PIE (position-independent executable) bilan dasturning o'z kodini ham qamraydi. PIE bo'lmagan dasturda kod va global ma'lumotlar har doim bir xil manzilda turadi. Ubuntu'da gcc default holda PIE yasaydi.

### NX: ma'lumot kod emas

NX (no-execute) bit sahifa jadvalida sahifani bajarilmaydigan deb belgilaydi. Stack va heap odatda `RW`, kod `RX`: yozish mumkin bo'lgan joyni bajarib bo'lmaydi va aksincha (W^X). Hujumchi stack'ga o'z kodini yozsa, protsessor uni bajarishdan bosh tortadi (`SIGSEGV`). Dastur fayli stack ruxsatini `GNU_STACK` program header'ida ko'rsatadi: `RW` normal, `RWE` esa bajarishni so'raydi. NX protsessor bayrog'i `nx` ga tayanadi.

### Stack canary: return manzili oldidagi qo'riqchi

Kompilyator funksiya kirishida stack'ga tasodifiy qiymat (canary) qo'yadi, chiqishdan oldin uni tekshiradi. Return manzilini o'zgartirish uchun uning oldidagi canary ham ustidan yoziladi; qiymat o'zgargan bo'lsa, funksiya qaytmasdan `__stack_chk_fail` ni chaqiradi va jarayon `stack smashing detected` bilan to'xtaydi. GCC'da `-fstack-protector-strong` lokal massivli yoki lokal adresi olingan funksiyalarni himoyalaydi (Ubuntu'da default), `-fno-stack-protector` o'chiradi. Canary qiymati jarayon boshlanishida kernel bergan tasodifiy ma'lumotdan olinadi va thread'ning `%fs:0x28` manzilida saqlanadi.

### Kernelning o'zi uchun: KASLR, kptr_restrict, PTI

Xuddi shu g'oyalar kernelga ham qo'llanadi. KASLR (`CONFIG_RANDOMIZE_BASE`) kernel kodining bazasini boot'da siljitadi, shu bilan kernel zaifligini ekspluatatsiya qilish qiyinlashadi. Lekin kernel manzillari sizib chiqsa (log, `/proc/kallsyms`, xato xabari), KASLR qiymatini yo'qotadi, shuning uchun `kptr_restrict`, `dmesg_restrict` kabi sozlamalar bor. PTI (page table isolation) esa Meltdown hujumiga qarshi: foydalanuvchi rejimida kernelning to'liq xaritasi bo'lmasligi uchun alohida sahifa jadvallari ishlatiladi.

## Chuqurroq: kernel nima qiladi va sozlamalar

Bu mashinaning haqiqiy sozlamalari va protsessor bayroqlari:

```bash
sysctl kernel.randomize_va_space vm.mmap_rnd_bits vm.mmap_min_addr kernel.kptr_restrict kernel.dmesg_restrict kernel.perf_event_paranoid
grep -o -w -E 'nx|smep|smap' /proc/cpuinfo | sort | uniq -c
cat /sys/devices/system/cpu/vulnerabilities/meltdown
```

```text
kernel.randomize_va_space = 2
vm.mmap_rnd_bits = 28
vm.mmap_min_addr = 4096
kernel.kptr_restrict = 0
kernel.dmesg_restrict = 1
kernel.perf_event_paranoid = 2
      4 nx
      4 smap
      4 smep
Not affected
```

ASLR to'liq (2), mmap uchun 28 tasodifiy bit. Protsessor `nx`, `smep` (kernel foydalanuvchi sahifasidagi kodni bajarmasin) va `smap` (kernel foydalanuvchi ma'lumotiga ruxsatsiz tegmasin) bayroqlariga ega (4 ta CPU uchun). Meltdown'ga bu protsessor "Not affected", shuning uchun PTI garchi kompilyatsiya qilingan bo'lsa ham (`CONFIG_MITIGATION_PAGE_TABLE_ISOLATION=y`), bu mashinada kerak emas. `vm.mmap_min_addr` 4096; kernel hujjati 64k ni tavsiya qiladi (nol sahifa atrofini foydalanuvchi xaritalay olmasligi uchun: kernelning null-dereference xatolari ekspluatatsiya bo'lmasin).

Kernelning o'z himoyalari kompilyatsiya vaqtida tanlanadi:

```bash
zcat /proc/config.gz | grep -E '^CONFIG_(RANDOMIZE_BASE|STACKPROTECTOR_STRONG|STRICT_KERNEL_RWX|HARDENED_USERCOPY|VMAP_STACK|MITIGATION_PAGE_TABLE_ISOLATION)=|^# CONFIG_(INIT_ON_ALLOC_DEFAULT_ON) '
```

```text
CONFIG_RANDOMIZE_BASE=y
CONFIG_MITIGATION_PAGE_TABLE_ISOLATION=y
CONFIG_STACKPROTECTOR_STRONG=y
CONFIG_VMAP_STACK=y
CONFIG_STRICT_KERNEL_RWX=y
# CONFIG_INIT_ON_ALLOC_DEFAULT_ON is not set
CONFIG_HARDENED_USERCOPY=y
```

Kernel o'zining stack canary'si (`STACKPROTECTOR_STRONG`), kod va ma'lumotni ajratuvchi `STRICT_KERNEL_RWX`, foydalanuvchi bilan nusxalashda chegarani tekshiruvchi `HARDENED_USERCOPY` va stack'ni virtual xotirada ajratuvchi `VMAP_STACK` bilan yig'ilgan. `INIT_ON_ALLOC_DEFAULT_ON` esa yoqilmagan: yangi ajratilgan xotira nollanmaydi.

Endi KASLR. Konfiguratsiyada yoqilgan, lekin haqiqiy kernel manzili:

```bash
grep -E ' _text$' /proc/kallsyms
setpriv --reuid=l91a --regid=l91a --clear-groups sh -c 'grep -E " _text$" /proc/kallsyms; dmesg 2>&1 | head -1'
```

```text
ffffffff81000000 T _text
0000000000000000 T _text
dmesg: read kernel buffer failed: Operation not permitted
```

Ikkita kuzatuv. Birinchisi: root `_text` = `ffffffff81000000` ni ko'rdi, bu x86-64 da randomizatsiyasiz default manzil. Ya'ni bu mashinadagi kernel ishga tushganda KASLR siljitishi qo'llanmagan (sababini men tekshirmadim; virtual mashina kernelni to'g'ridan-to'g'ri yuklashi mumkin). Haqiqiy serverda har boot'da boshqa qiymat bo'lishi kerak. Ikkinchisi: oddiy foydalanuvchi uchun manzillar nol (va `dmesg` taqiqlangan), garchi `kptr_restrict = 0` bo'lsa ham. Kernel manbasida (`kallsyms_show_value`) `kptr_restrict = 0` bo'lganda ham manzil faqat `perf_event_paranoid <= 1` yoki `CAP_SYSLOG` bilan ko'rsatiladi; bu mashinada `perf_event_paranoid = 2`. Kernel manzillarini sizdirmaslik bitta sozlamaga emas, bir nechtasiga bog'liq.

## Misol: ASLR, NX va canary real dasturlarda

Hammasi shu mashinada kompilyatsiya qilingan kichik C dasturlari bilan sinaldi. Birinchisi turli manzil turlarini chiqaradi:

```c
#include <stdio.h>
#include <stdlib.h>
int main(void) {
    int local; void *heap = malloc(16);
    printf("stack=%p heap=%p libc(printf)=%p main=%p\n", (void *)&local, heap, (void *)printf, (void *)main);
    return 0;
}
```

Uch marta oddiy, ikki marta `setarch x86_64 -R` bilan (u personality orqali ASLR'ni o'chiradi), ikki marta `-no-pie` kompilyatsiya qilingan variant:

```bash
gcc -o aslr aslr.c; for i in 1 2 3; do ./aslr; done
for i in 1 2; do setarch x86_64 -R ./aslr; done
gcc -no-pie -o aslr_nopie aslr.c; for i in 1 2; do ./aslr_nopie; done
```

```text
stack=0x7ffc71605ffc heap=0x5583cbf9b2a0 libc(printf)=0x7f0d9a060100 main=0x5583bf529179
stack=0x7ffd87baa24c heap=0x55eb2a6702a0 libc(printf)=0x7f827ae60100 main=0x55eb17cea179
stack=0x7fff099ca12c heap=0x55f781ce32a0 libc(printf)=0x7f3895a60100 main=0x55f7555b1179
stack=0x7fffffffa1fc heap=0x5555555592a0 libc(printf)=0x7ffff7c60100 main=0x555555555179
stack=0x7fffffffa1fc heap=0x5555555592a0 libc(printf)=0x7ffff7c60100 main=0x555555555179
stack=0x7fffba615fdc heap=0x2ca5f2a0 libc(printf)=0x7fbe1a460100 main=0x401166
stack=0x7ffde5a3869c heap=0x13e052a0 libc(printf)=0x7facc0860100 main=0x401166
```

Tasodifiy rejimda hamma manzil har safar boshqacha, `setarch -R` bilan esa bir xil (`0x7fffffffa1fc`, `0x555555555179`). PIE bo'lmagan variantda `main` har safar `0x401166`: stack, heap va libc tasodifiy, lekin dasturning o'z kodi joyi ma'lum. Oxirgi uch raqam (`100`, `179`, `2a0`) har bir turda bir xil: sahifa ichidagi offset tasodifiy emas. Birinchi laboratoriya shu uch namunadan qaysi bitlar o'zgarganini hisoblaydi:

```os run
// real mashinada 3 marta ishga tushirilgan ./aslr dan olingan manzillar (bir xil dastur, har safar yangi jarayon)
const samples: Record<string, string[]> = {
  "libc printf": ["0x7f0d9a060100", "0x7f827ae60100", "0x7f3895a60100"],
  "main (PIE)": ["0x5583bf529179", "0x55eb17cea179", "0x55f7555b1179"],
  "heap": ["0x5583cbf9b2a0", "0x55eb2a6702a0", "0x55f781ce32a0"],
  "stack": ["0x7ffc71605ffc", "0x7ffd87baa24c", "0x7fff099ca12c"],
};
const noRandom = "0x7ffff7c60100"; // setarch -R: har safar bir xil
const bitsOf = (m: bigint) => {
  const idx: number[] = [];
  for (let i = 0; i < 48; i++) if ((m >> BigInt(i)) & BigInt(1)) idx.push(i);
  return idx;
};
const rows = Object.entries(samples).map(([name, list]) => {
  const v = list.map((s) => BigInt(s));
  const diff = v.reduce((m, x) => m | (x ^ v[0]), BigInt(0)); // kamida bitta namunada farq qilgan bitlar
  const bits = bitsOf(diff);
  return { nom: name, "farqli bitlar": bits.length ? `${Math.min(...bits)}..${Math.max(...bits)}` : "-", "past 12 bit": "0x" + (v[0] & BigInt(0xfff)).toString(16).padStart(3, "0"), "bir xilmi": v.every((x) => (x & BigInt(0xfff)) === (v[0] & BigInt(0xfff))) ? "ha" : "yo'q" };
});
os.table(rows);
const rnd = 28; // /proc/sys/vm/mmap_rnd_bits
const pageBits = 12;
console.log("mmap_rnd_bits =", rnd, "-> tasodifiy bitlar:", pageBits + ".." + (pageBits + rnd - 1), "| variantlar soni:", (2 ** rnd).toLocaleString("en-US"));
console.log("setarch -R:", noRandom, "(tasodifiylik o'chiq: 3 ta ishga tushirishda ham bir xil)");
```

```text
 nom         | farqli bitlar | past 12 bit | bir xilmi
-------------+---------------+-------------+-----------
 libc printf | 21..39        | 0x100       | ha
 main (PIE)  | 12..38        | 0x179       | ha
 heap        | 12..38        | 0x2a0       | ha
 stack       | 4..33         | 0xffc       | yo'q
mmap_rnd_bits = 28 -> tasodifiy bitlar: 12..39 | variantlar soni: 268,435,456
setarch -R: 0x7ffff7c60100 (tasodifiylik o'chiq: 3 ta ishga tushirishda ham bir xil)
```

`mmap_rnd_bits = 28` degani tasodifiy bitlar 12 dan 39 gacha (28 ta): jami 268 435 456 variant. Uchta namuna bu oraliqning faqat bir qismini ko'rsatadi (libc'da 21..39, chunki past bitlar tasodifan mos tushdi), shuning uchun haqiqiy entropiyani kernel sozlamasidan o'qiymiz, namunalardan emas. Stack'ning past 12 biti ham o'zgargan: stack boshlanishi sahifa ichida ham siljiydi.

Endi NX. Dastur stack'dagi massivga `ret` ko'rsatmasi (`0xc3`) yozib, uni funksiya sifatida chaqiradi:

```c
unsigned char code[16];
memset(code, 0x90, sizeof code);   /* nop */
code[15] = 0xc3;                   /* ret */
((void (*)(void))code)();
```

```bash
gcc -o nx_default nx.c; gcc -z execstack -o nx_exec nx.c
readelf -lW nx_default | grep GNU_STACK; readelf -lW nx_exec | grep GNU_STACK
./nx_default; echo "chiqish kodi: $?"
./nx_exec; echo "chiqish kodi: $?"
```

```text
  GNU_STACK      0x000000 0x0000000000000000 0x0000000000000000 0x000000 0x000000 RW  0x10
  GNU_STACK      0x000000 0x0000000000000000 0x0000000000000000 0x000000 0x000000 RWE 0x10
stack'dagi kodni ishga tushiramiz: 0x7fff2a452960
/bin/bash: line 37: 15259 Segmentation fault      ./nx_default
chiqish kodi: 139
stack'dagi kodni ishga tushiramiz: 0x7ffcba8ae4c0
kod bajarildi
chiqish kodi: 0
```

Oddiy kompilyatsiyada `GNU_STACK` ning bayroqlari `RW`: stack'dagi bitta `ret` ham bajarilmadi (`SIGSEGV`, chiqish kodi 139). `-z execstack` bilan `RWE` bo'ldi va kod ishladi. Shuning uchun `execstack` bilan yig'ilgan binar'lar auditda qizil bayroq. `/bin/ls` ham `RW` ekani tekshirildi.

Stack canary. Zaif funksiya `strcpy` bilan 16 baytlik buferga yozadi:

```c
static void vuln(const char *s) {
    char buf[16];
    strcpy(buf, s);
    printf("vuln qaytdi, buf=%.8s...\n", buf);
}
```

```bash
gcc -O0 -fno-stack-protector -o can_off canary.c
gcc -O0 -fstack-protector-strong -o can_on canary.c
LONG=$(python3 -c 'print("A"*64)')
./can_on hi
./can_off $LONG; echo "kod: $?"
./can_on $LONG; echo "kod: $?"
```

```text
canary = 0xefe7aa04e1e81400
vuln qaytdi, buf=hi...
main oxirigacha yetdi
/bin/bash: line 46: 15669 Segmentation fault      ./can_off $LONG
kod: 139
*** stack smashing detected ***: terminated
/bin/bash: line 47: 15670 Aborted                 ./can_on $LONG
kod: 134
```

Qisqa kirishda ikkala variant ham normal ishlaydi. 64 baytda himoyasiz variant return manzili buzilgani uchun `SIGSEGV` (139) bilan yiqildi: hujumchi tanlagan manzil bo'lsa, bu yerda sakrash bo'lar edi. Canary'li variant esa funksiya qaytishidan oldin buzilishni aniqladi va `SIGABRT` (134) bilan to'xtadi. Himoyalangan funksiyaning disassembly'si:

```bash
objdump -d --no-show-raw-insn can_on | awk '/<vuln>:/,/ret/' | grep -E "fs:0x28|stack_chk|sub |xor|cmp|je|call"
```

```text
    11b1:	sub    $0x30,%rsp
    11b9:	mov    %fs:0x28,%rax
    11c6:	xor    %eax,%eax
    11d6:	call   1080 <strcpy@plt>
    11f1:	call   10b0 <printf@plt>
    11fb:	sub    %fs:0x28,%rax
    1204:	je     120b <vuln+0x62>
    1206:	call   10a0 <__stack_chk_fail@plt>
```

Kirishda `mov %fs:0x28,%rax` canary'ni o'qiydi va stack'ga qo'yadi, chiqishda `sub %fs:0x28,%rax` bilan solishtiriladi; nol bo'lsa (`je`) funksiya qaytadi, aks holda `__stack_chk_fail` chaqiriladi. Himoyasiz variantda (`can_off`) bunday ko'rsatmalar topilmadi (`grep -c` natijasi 0).

Canary qiymatining o'zi: har ishga tushirishda boshqacha, past bayti `00`. Ota va fork qilingan bola esa bir xil qiymatni ko'radi, exec qilingan bola yangisini:

```bash
./can_on | head -1; ./can_on | head -1
./forkc
```

```text
canary = 0xc36ec69847e4c600
canary = 0xc5b487ab92463900
ota:         0x11e3e77645af7900
fork bola:   0x11e3e77645af7900
exec bola:   0x18c46ce938961600
```

Bu "fork-server" muammosining ildizi. Agar server har ulanishga `fork()` qilsa, har bola o'sha canary bilan ishlaydi. Hujumchi overflow'ni canary'ning faqat birinchi baytigacha yetkazib, uni taxmin qiladi: to'g'ri bo'lsa bola omon qoladi, noto'g'ri bo'lsa yiqiladi (va yangi bola o'sha canary bilan boshlanadi). Ikkinchi laboratoriya shu tushunchani modellaydi: canary'ning past bayti nol, qidiruv fazosi 2^56, ammo overflow qisman ustidan yozsa nima bo'lishi ko'rinadi:

```os run
// real mashinada olingan canary qiymatlari (can_on, forkc)
const canaries = [
  "efe7aa04e1e81400", "c36ec69847e4c600", "c5b487ab92463900",
  "11e3e77645af7900", "361c0eb30318a500", "5c81dd58bab17400",
];
const bytesLE = (h: string) => Array.from(os.hex(h)).reverse(); // x86 little-endian: xotirada past bayt birinchi
console.log("past baytlar:", canaries.map((c) => bytesLE(c)[0].toString(16).padStart(2, "0")).join(" "), "(hammasi 00: C satrini to'xtatadigan nol bayt)");
const fixedBits = 8, total = 64;
console.log("qidiruv fazosi: 2^" + (total - fixedBits), "=", (2 ** (total - fixedBits)).toExponential(2), "variant");

// bitta uzun overflow xotiraga yozilgan bayt-lar canary'ning boshidan qisman ustiga yoziladi
const canary = bytesLE("c36ec69847e4c600");
function survives(written: number[]): boolean {
  return written.every((b, i) => b === canary[i]); // __stack_chk_fail: canary o'zgarsa abort
}
const tries: [string, number[]][] = [
  ["1 bayt (00)", [0x00]],
  ["1 bayt (41)", [0x41]],
  ["2 bayt (00 c6)", [0x00, 0xc6]],
  ["2 bayt (00 00)", [0x00, 0x00]],
  ["8 bayt (to'g'ri)", canary],
];
for (const [what, w] of tries) console.log(what.padEnd(18), survives(w) ? "omon qoldi" : "SIGABRT (stack smashing detected)");
console.log("bayt-ma-bayt: har pozitsiyada ko'pi bilan 256 urinish -> 8 x 256 =", 8 * 256, "(past bayt ma'lum bo'lsa 7 x 256 =", 7 * 256 + ")");
```

```text
past baytlar: 00 00 00 00 00 00 (hammasi 00: C satrini to'xtatadigan nol bayt)
qidiruv fazosi: 2^56 = 7.21e+16 variant
1 bayt (00)        omon qoldi
1 bayt (41)        SIGABRT (stack smashing detected)
2 bayt (00 c6)     omon qoldi
2 bayt (00 00)     SIGABRT (stack smashing detected)
8 bayt (to'g'ri)   omon qoldi
bayt-ma-bayt: har pozitsiyada ko'pi bilan 256 urinish -> 8 x 256 = 2048 (past bayt ma'lum bo'lsa 7 x 256 = 1792)
```

Bitta bayt (to'g'ri `00`) omon qoldi, noto'g'ri (`41`) abort bo'ldi; ikki bayt `00 c6` omon qoldi (birinchi ikki bayt to'g'ri). Ya'ni har baytni alohida topish mumkin: butun 2^56 o'rniga ko'pi bilan 8 x 256 urinish. Mashqda shu hujumni (va uning qiymatini) yozasiz.

### Mashq: canary'ni bayt-ma-bayt tiklash

`recoverCanary` oracle (omon qoldimi yoki yo'qmi) orqali canary'ni tiklaydi. Starter hech narsa sinamaydi va `null` qaytaradi.

```os run
type Oracle = (guess: number[]) => boolean;

// oracle(guess): overflow canary'ning dastlabki guess.length baytini guess bilan almashtiradi.
// Jarayon omon qolsa true, __stack_chk_fail (abort) bo'lsa false.
function recoverCanary(oracle: Oracle, len = 8): { canary: number[] | null; tries: number } {
  const known: number[] = [];
  let tries = 0;
  // TODO: har pozitsiyada 0..255 ni ketma-ket sinang; omon qolgan bayt to'g'ri, uni known'ga qo'shing
  return { canary: known.length === len ? known : null, tries };
}

const secret = [0x00, 0x39, 0x46, 0x92, 0xab, 0x87, 0xb4, 0xc5];
const oracle: Oracle = (g) => g.every((b, i) => b === secret[i]);
const r = recoverCanary(oracle);
console.log(r.canary?.map((b) => b.toString(16).padStart(2, "0")).join(" ") ?? "topilmadi", "| urinishlar:", r.tries);
```

```os test
const mkOracle = (secret: number[], log: number[] = []): Oracle => (g) => { log.push(g.length); return g.every((b, i) => b === secret[i]); };
const hexOf = (a: number[] | null) => (a ? a.map((b) => b.toString(16).padStart(2, "0")).join("") : "null");
const s1 = [0x00, 0x39, 0x46, 0x92, 0xab, 0x87, 0xb4, 0xc5];
check("canary to'liq tiklanadi", () => hexOf(recoverCanary(mkOracle(s1)).canary) === "00394692ab87b4c5");
check("urinishlar soni = har bayt uchun (qiymat + 1) yig'indisi", () => recoverCanary(mkOracle(s1)).tries === s1.reduce((a, b) => a + b + 1, 0));
check("past bayt 00 bo'lsa birinchi pozitsiya 1 urinish", () => { const log: number[] = []; recoverCanary(mkOracle([0, 255, 255, 255, 255, 255, 255, 255], log)); return log[0] === 1 && log[1] === 2; });
check("eng yomon holat: hamma bayt 0xff -> 8 x 256", () => recoverCanary(mkOracle(Array(8).fill(255))).tries === 2048);
check("oracle doim false: canary null, 256 urinishdan keyin to'xtaydi", () => { const r = recoverCanary(() => false); return r.canary === null && r.tries === 256; });
check("len parametri va prefiks uzunligi 1..len", () => { const log: number[] = []; const r = recoverCanary(mkOracle([7, 8, 9, 10], log), 4); return hexOf(r.canary) === "0708090a" && Math.max(...log) === 4 && Math.min(...log) === 1; });
```

## Qachon qo'llamaslik kerak

- **Tasodifiylikka asoslanib "xavfsiz" deb hisoblash.** ASLR va canary ma'lumot sizishi bilan yo'qoladi: bitta chop etilgan manzil yoki canary butun tasodifiylikni ochadi. Ular zaiflikni tuzatmaydi, faqat ekspluatatsiyani qimmatlashtiradi.
- **`-z execstack` yoki `RWX` xaritalarni "tezroq ishlashi uchun" qoldirish.** NX'ni o'chirish bitta qatlamni olib tashlaydi. Eski kod uchun ham, bunday binar'larni ajratib, auditdan o'tkazing.
- **Fork-server'ni canary va ASLR bilan yetarli deb hisoblash.** Bola jarayonlar ota layout'ini va canary'sini bo'lishadi, shuning uchun bayt-ma-bayt hujum mumkin. Yiqilgan bolalarni cheklash, har ulanishga exec yoki worker'lar umrini qisqartirish kerak.
- **PIE'siz va `-fno-stack-protector` bilan yig'ilgan binar'lar.** Bu bayroqlar default'dan voz kechadi; paket va vendor binar'larida `readelf -h` (Type: DYN) va `GNU_STACK` ni tekshiring.
- **Kernel sozlamasini bitta qiymat bilan baholash.** `kptr_restrict` ning o'zi emas, `perf_event_paranoid`, `dmesg_restrict`, `CAP_SYSLOG` birgalikda manzil sizishini belgilaydi. Bu mashinada `kptr_restrict=0` bo'lsa ham oddiy foydalanuvchi nol manzil ko'rdi.
- **Kompilyatsiya qilingan himoyani yoqilgan deb o'ylash.** `CONFIG_RANDOMIZE_BASE=y` bo'lsa ham bu mashinada kernel bazasi siljimagan; `CONFIG_MITIGATION_PAGE_TABLE_ISOLATION=y` bo'lsa ham, protsessor Meltdown'ga moyil bo'lmagani uchun PTI kerak emas.

## Production'da

Tekshiruv ro'yxati: `sysctl kernel.randomize_va_space` (2 bo'lishi kerak), `kernel.kptr_restrict`, `kernel.dmesg_restrict`, `kernel.perf_event_paranoid`, `vm.mmap_min_addr`; `/sys/devices/system/cpu/vulnerabilities/*` har zaiflik uchun holatni ko'rsatadi (`Mitigation: ...` yoki `Not affected`); `/proc/cmdline` da `nokaslr`, `nopti`, `mitigations=off` kabi himoyani o'chiruvchi parametrlar bo'lmasligi kerak. Serverga o'rnatiladigan binar'larni audit qiling: `readelf -h <fayl>` (PIE: `Type: DYN`), `readelf -lW <fayl> | grep GNU_STACK` (`RWE` bo'lmasin), `objdump -d <fayl> | grep stack_chk_fail` (canary bor). `checksec` va `hardening-check` shu tekshiruvlarni birlashtiradi. Yig'ishda Ubuntu va Debian default'lari (PIE, `-fstack-protector-strong`, `FORTIFY_SOURCE`, RELRO) ni o'chirmang; o'z build'ingizda `-fstack-protector-strong -fPIE -pie -Wl,-z,relro,-z,now,-z,noexecstack` kabi bayroqlarni qo'ying. Kernel yangilanishi bilan KASLR va PTI holatini qayta tekshiring: `grep ' _text$' /proc/kallsyms` har boot'da boshqa qiymat berishi kerak. Fork qiluvchi daemon'larda (eski Apache prefork, ba'zi custom server'lar) yiqilgan worker'lar sonini kuzating: ketma-ket `stack smashing detected` yoki `SIGSEGV` canary tanlash hujumining belgisi bo'lishi mumkin. Bu mashinada sinov uchun yaratilgan foydalanuvchi va fayllar tugagach o'chirildi.

## Xulosa

- ASLR stack, heap, mmap (libc), VDSO va PIE manzillarini har jarayonda tasodifiy qiladi (`randomize_va_space = 2`); tasodifiylik sahifa bilan cheklangan (past 12 bit bir xil), x86-64 da mmap uchun 28 bit, PIE bo'lmagan dastur kodi esa tasodifiy emas.
- NX stack va heap'ni bajarilmaydigan qiladi: stack'dagi kod `SIGSEGV` beradi, `GNU_STACK` `RW` bo'lishi kerak, `RWE` (`-z execstack`) esa qizil bayroq.
- Stack canary return manzili oldida tasodifiy qiymat turadi; buzilsa `stack smashing detected` va `SIGABRT`; canary jarayon boshida tanlanadi, fork bilan meros bo'ladi (bayt-ma-bayt hujum: 8 x 256 urinish), exec bilan yangilanadi.
- Kernel tomonida KASLR, `kptr_restrict`, `dmesg_restrict`, PTI, `STRICT_KERNEL_RWX` va `HARDENED_USERCOPY` bor; ular konfiguratsiyada yoqilgani faol ekanini bildirmaydi: bu mashinada KASLR siljitmagan (`_text = ffffffff81000000`), PTI esa protsessor Meltdown'ga moyil bo'lmagani uchun kerak emas.
- Bu qatlamlarning hech biri zaiflikni tuzatmaydi, faqat ekspluatatsiyani qiyinlashtiradi; ma'lumot sizishi (manzil yoki canary) ularni yo'q qiladi, shuning uchun manzillarni log va xatolarga chiqarmang.
- Auditda `sysctl`, `/sys/devices/system/cpu/vulnerabilities`, `/proc/cmdline`, `readelf -h/-lW` va `checksec` ishlating; himoyani o'chiruvchi bayroqlar (`nokaslr`, `mitigations=off`, `-z execstack`, `-fno-stack-protector`) bo'lmasin.
