---
n: 89
slug: z-function
title: "Z-function"
summary: "Z-function: har bir pozitsiyada suffix bilan butun satr prefiksining umumiy boshlanish uzunligi. Z-quti (l, r), nusxa va kengaytirish holatlari, qo'lda jadvalda hisoblash, O(n) isboti, separator bilan naqsh qidirish, eng kichik davr, rotatsiyani tekshirish va Z-function'ni KMP bilan solishtirish."
duration: 55
sources:
  - id: cp-algo
    note: "Z-function maqolasi: ta'rif, [l, r) qutini saqlash orqali O(n) hisoblash, naqsh qidirish va satr davri ilovalari; prefix-function maqolasi bilan taqqoslash uchun"
  - id: cph
    note: "String algorithms bobi, Z-algoritm bo'limi: Z-massivning ta'rifi va uni naqsh qidirishda ishlatish. Bob raqami keltirilmaydi"
  - id: skiena
    note: "Algoritmlar katalogidagi String Matching bo'limi: naqsh qidirish masalasining umumiy ko'rinishi va usullarning o'zaro nisbati"
quiz:
  - q: "s = \"aabaaaba\", Z-quti [4, 8) (l = 4, r = 8), z[3] = 2. Qo'shimcha taqqoslashsiz z[7] nechaga teng?"
    options:
      - "2: chunki z[7 - 4] = z[3] = 2"
      - "1: quti 8 da tugaydi, 7 pozitsiyadan keyin faqat bitta belgi qoladi, shuning uchun min(r - i, z[i - l]) = min(1, 2) = 1"
      - "0: 7 pozitsiya qutining oxirida"
      - "3: z[3] + 1"
    answer: 1
    explain: "Nusxa qoidasi: z[i] = min(r - i, z[i - l]). Quti ichidagi simmetriya faqat qutining oxirigacha kafolatlangan: r - i = 1 belgi. z[3] = 2 esa qutidan tashqariga chiqadi, uni nusxalab bo'lmaydi. Darsdagi jadvalda z[7] = 1."
  - q: "Z-function ichida while (i + k < n && s[k] === s[i + k]) k++ sikli bor, shunga qaramay umumiy vaqt O(n). Nega?"
    options:
      - "Chunki while sikli hamma vaqt bir marta ishlaydi"
      - "Chunki satr tartiblangan"
      - "Chunki z massivi oldindan to'ldirilgan"
      - "Har bir muvaffaqiyatli taqqoslash r ni o'ngga suradi (r kamaymaydi va n dan oshmaydi), muvaffaqiyatsiz taqqoslash har i uchun ko'pi bilan bitta: jami 2n dan oshmaydi"
    answer: 3
    explain: "Kengaytirish faqat i + k >= r bo'lgan joydan boshlanadi, shuning uchun har bir muvaffaqiyatli taqqoslash qutining o'ng chegarasi r ni kamida 1 ga oshiradi. r 0 dan n gacha o'sadi: jami n ta. Har i da bitta muvaffaqiyatsiz taqqoslash: yana n ta. Amortizatsiya (5-dars) argumenti KMP'dagi k bo'yicha argument bilan bir xil ruhda."
  - q: "z[i - l] > r - i bo'lganda z[i] aynan r - i bo'ladi va kengaytirishga hojat yo'q. Nega?"
    options:
      - "Quti r pozitsiyada mos kelmay tugagan: s[r] != s[r - l]. z[i - l] > r - i esa s[r - i] = s[r - l] ni beradi, ya'ni s[r] != s[r - i]: moslik r da to'xtaydi"
      - "Chunki z[i - l] hamma vaqt r - i dan kichik"
      - "Chunki kengaytirish faqat i = l bo'lganda ishlaydi"
      - "Chunki bu holat hech qachon uchramaydi"
    answer: 0
    explain: "Qutini cheklagan mos kelmaslik aynan r pozitsiyada: s[r] != s[r - l] (yoki r = n). Prefiks nusxasi z[i - l] > r - i bo'lsa, uning (r - i)-belgisi s[r - l] ga teng. Demak s[r - i] = s[r - l] != s[r], moslik ayni r da uziladi. Faqat z[i - l] = r - i bo'lganda noma'lum qoladi va kengaytiramiz."
  - q: "s = \"abcabcab\" (n = 8) uchun z = [0, 0, 0, 5, 0, 0, 2, 0]. p + z[p] = n shartini qanoatlantiradigan eng kichik p va uning ma'nosi?"
    options:
      - "p = 6: 6 + 2 = 8, eng uzun davr"
      - "p = 5: z[3] = 5 ning o'zi davr"
      - "p = 3: 3 + 5 = 8, satr davri 3 (s[i] = s[i + 3]), lekin 8 % 3 != 0 bo'lgani uchun butun takror emas"
      - "p = 8: faqat butun satr davr bo'ladi"
    answer: 2
    explain: "p + z[p] = n degani s[p..] butun satrning prefiksi: s[i] = s[i + p] barcha i uchun, ya'ni p davr. p = 3 va p = 6 ikkalasi ham shartni qanoatlantiradi, eng kichigi 3. n % p = 2, shuning uchun satr 'abc' ning butun takrori emas, faqat davri 3. KMP'dagi p = n - pi[n - 1] bilan bir xil javob."
  - q: "Bir satr ichida har pozitsiya uchun 'suffix butun satr prefiksi bilan qancha mos' degan savol berilgan. Bu uchun qaysi vosita eng to'g'ridan-to'g'ri javob beradi va nega?"
    options:
      - "Prefiks-funksiya: u hamma pozitsiyalar uchun bevosita LCP beradi"
      - "Z-function: z[i] aynan shu kattalikning ta'rifi. Prefiks-funksiya esa border uzunligini beradi"
      - "Suffix array: boshqa vosita yo'q"
      - "Rolling hash: hammasini bir xil tezlikda va aniq hal qiladi"
    answer: 1
    explain: "z[i] ta'rifi bo'yicha s va s[i..] ning umumiy prefiksi uzunligi. pi[i] esa s[0..i] ning eng uzun border'i: bog'liq, lekin boshqa kattalik (ikkalasi bir-biridan O(n) da hisoblanadi). Suffix array (91-dars) bu savol uchun ortiqcha og'ir, rolling hash esa ehtimoliy va binary search talab qiladi."
  - q: "t satri s ning siklik siljishi (rotatsiyasi) ekanini Z-function bilan qanday tekshiramiz?"
    options:
      - "Uzunliklari teng bo'lsa va t ni s + s ichida qidirib topilsa (masalan t + separator + s + s ning Z massividan)"
      - "t ni faqat s ning o'zida qidirib"
      - "z[0] = n ekanini tekshirib"
      - "s va t ning Z massivlari tengligini tekshirib"
    answer: 0
    explain: "s ning har bir rotatsiyasi s + s ning uzunligi |s| bo'lgan substring'i. Shuning uchun uzunliklar teng va t s + s da bor bo'lsa, rotatsiya. t ni s ning o'zida qidirsak, to'ntarilgan (wrap) holatlar topilmaydi. Z massivlari teng bo'lishi rotatsiyadan ancha kuchli (va ko'pincha yolg'on) shart."
task:
  title: "Hamma suffix'larning butun satr bilan o'xshashligi yig'indisi"
  prompt: |
    `similaritySum(s)` funksiyasini yozing. s ning har bir suffix'i (s[i..], i = 0 .. n - 1) uchun uning butun s satri bilan umumiy prefiksining uzunligini hisoblang va hammasini qo'shing. i = 0 suffix'i s ning o'zi, uning uzunligi n.

    Cheklovlar: 0 <= s.length <= 200000. Natija 2^53 dan kichik. Vaqt: O(n). Bo'sh satr uchun 0.

    Misollar:
    - `similaritySum("aaa")` -> `6` (3 + 2 + 1)
    - `similaritySum("abab")` -> `6` (4 + 0 + 2 + 0)
    - `similaritySum("ababaa")` -> `11` (6 + 0 + 3 + 0 + 1 + 1)
  lang: ts
  starter: |
    function similaritySum(s: string): number {
      // Hozir faqat birinchi suffix'ning (butun satrning) hissasini qaytaradi
      return s.length;
    }

    console.log(similaritySum("ababaa"));
  solution: |
    function similaritySum(s: string): number {
      const n = s.length;
      if (n === 0) return 0;
      const z: number[] = new Array(n).fill(0);
      let l = 0;
      let r = 0;
      let total = n;
      for (let i = 1; i < n; i++) {
        let k = 0;
        if (i < r) k = Math.min(r - i, z[i - l]);
        while (i + k < n && s[k] === s[i + k]) k++;
        z[i] = k;
        if (i + k > r) {
          l = i;
          r = i + k;
        }
        total += k;
      }
      return total;
    }

    console.log(similaritySum("ababaa"));
  solutionNotes: |
    - Suffix s[i..] ning butun satr bilan umumiy prefiksi aynan z[i] (i >= 1), i = 0 uchun n. Javob n + z[1] + ... + z[n - 1].
    - Z-function'ni [l, r) qutisi bilan O(n) da hisoblaymiz: quti ichida z[i] = min(r - i, z[i - l]) dan boshlaymiz, so'ng kengaytiramiz.
    - Naive usul har suffix uchun noldan solishtiradi: "aaaa...a" da O(n^2). Z-function bilan jami taqqoslashlar 2n dan oshmaydi.
    - Murakkablik: vaqt O(n), xotira O(n). Natija n(n + 1)/2 gacha o'sishi mumkin: n = 200000 da ~ 2 * 10^10, Number'da aniq.
    - Nozik joylar: bo'sh satr, bitta belgi (javob 1), hamma belgi bir xil (n(n + 1)/2).
  checklist:
    - "Bo'sh satr uchun 0 qaytadi"
    - "i = 0 suffix'ining hissasi n sifatida qo'shiladi"
    - "'aaa' -> 6, 'abab' -> 6, 'ababaa' -> 11"
    - "Kichik satrlarda brute force bilan bir xil"
    - "a^100000 da O(n) vaqtda 5000050000 qaytaradi"
---

## Muammo

87-darsda prefiks-funksiya har bir pozitsiyada "prefiks suffix sifatida qayta uchraydigan eng uzun qism" ni berdi. Endi boshqa, ko'proq to'g'ridan-to'g'ri savol: s satrining i-pozitsiyasidan boshlanadigan suffix'i butun s ning boshi bilan necha belgi mos tushadi? Bu kattalik Z-function (z[i]) deyiladi. U kerak bo'ladi, masalan: "satr boshi" yana qayerda va qancha takrorlanadi (takrorlanuvchi shablonlar, log'dagi bir xil sarlavhalar), naqshni matndan qidirish, satr davrini topish.

Sodda usul: har i uchun s[0] bilan s[i], s[1] bilan s[i + 1] va hokazo solishtiramiz, birinchi farqda to'xtaymiz. Bu har pozitsiyada ko'pi bilan n - i taqqoslash. Eng yomon holat a^n (hamma belgi bir xil): hech qayerda farq chiqmaydi.

```ts run
function naiveZ(s: string): { z: number[]; comparisons: number } {
  const n = s.length;
  const z: number[] = new Array(n).fill(0);
  let comparisons = 0;
  for (let i = 1; i < n; i++) {
    let k = 0;
    while (i + k < n) {
      comparisons++;
      if (s[k] !== s[i + k]) break;
      k++;
    }
    z[i] = k;
  }
  return { z, comparisons };
}

for (const n of [500, 1000, 2000]) {
  const r = naiveZ("a".repeat(n));
  console.log(`n=${n} taqqoslash=${r.comparisons} n(n-1)/2=${(n * (n - 1)) / 2}`);
}
console.log(naiveZ("aabaaaba").z.join(" "));
```

```text
n=500 taqqoslash=124750 n(n-1)/2=124750
n=1000 taqqoslash=499500 n(n-1)/2=499500
n=2000 taqqoslash=1999000 n(n-1)/2=1999000
0 1 0 2 4 1 0 1
```

Uch qatorda taqqoslashlar n(n - 1)/2 ga teng: n ikki baravar oshganda to'rt baravar oshadi, ya'ni Theta(n^2). Isrof aniq ko'rinadi: n = 500 da z[1] = 499 ni topish uchun 499 ta belgini o'qidik, z[2] uchun yana 498 tasini, holbuki z[1] = 499 bo'lsa s[1..] va s ning boshi bir xil ekani allaqachon ma'lum va z[2] shu ma'lumotdan kelib chiqadi. Z-function shu bilimni qayta ishlatadi.

## Asosiy g'oya

### Ta'rif va Z-quti

z[i] - s va s[i..] ning umumiy prefiksi uzunligi (i >= 1). z[0] ni kelishuv bo'yicha 0 deymiz (yoki n; bu darsda u ishlatilmaydi). Hisoblashda hozirgacha topilgan "eng o'ngga yetgan moslik" ni eslab turamiz: [l, r) - shunday oraliq, undagi s[l..r) butun satr boshining s[0..r-l) bilan aynan bir xil nusxasi, va r ning qiymati hozirgacha ko'rilgan hamma i + z[i] orasida eng kattasi. Bu Z-quti (Z-box).

Yangi i uchun ikki holat:

1. **i >= r**: i quti tashqarisida, hech narsa bilmaymiz. z[i] ni noldan taqqoslab topamiz va agar i + z[i] > r bo'lsa, qutini yangilaymiz: l = i, r = i + z[i].
2. **i < r**: i quti ichida. s[l..r) = s[0..r-l) bo'lgani uchun s[i..r) = s[i-l..r-l). Demak s[i..] ning boshi s[i-l..] ning boshi bilan r gacha bir xil. z[i-l] allaqachon hisoblangan (i - l < i). z[i] kamida min(r - i, z[i - l]) ga teng, ya'ni:
   - agar z[i - l] < r - i bo'lsa, z[i] = z[i - l] aniq, qo'shimcha taqqoslash kerak emas (nusxa ichida mos kelmaslik oldin uchragan);
   - agar z[i - l] > r - i bo'lsa, z[i] = r - i aniq (pastda isbot);
   - agar z[i - l] = r - i bo'lsa, qutidan keyingi belgilar noma'lum: shu yerdan boshlab kengaytiramiz.

### Qo'lda: s = "aabaaaba"

n = 8. Har i uchun: boshlang'ich k, kengaytirish va yangi quti.

| i | s[i..] | holat | boshlang'ich k | kengaytirish | z[i] | quti [l, r) |
|---|--------|-------|----------------|--------------|------|-------------|
| 1 | abaaaba | quti tashqarisida (i >= r = 0) | 0 | s[0] = s[1] = a mos, s[1] = a va s[2] = b farq | 1 | [1, 2) |
| 2 | baaaba | quti tashqarisida (i = 2 >= r = 2) | 0 | s[0] = a va s[2] = b farq | 0 | [1, 2) |
| 3 | aaaba | quti tashqarisida (i = 3 >= r = 2) | 0 | s[0] = s[3], s[1] = s[4] mos, s[2] = b va s[5] = a farq | 2 | [3, 5) |
| 4 | aaba | ichkarida, z[1] = 1 = r - i | min(1, 1) = 1 | s[1] = s[5], s[2] = s[6], s[3] = s[7] mos, satr tugadi | 4 | [4, 8) |
| 5 | aba | ichkarida, z[1] = 1 < r - i = 3 | 1 | s[1] = a va s[6] = b farq | 1 | [4, 8) |
| 6 | ba | ichkarida, z[2] = 0 < r - i = 2 | 0 | s[0] = a va s[6] = b farq | 0 | [4, 8) |
| 7 | a | ichkarida, z[3] = 2 > r - i = 1 | 1 | i + k = 8 = n: satr tugadi | 1 | [4, 8) |

Natija `z = [0, 1, 0, 2, 4, 1, 0, 1]`. Jadvalda uch xil holat ko'rinadi. i = 4 da z[i - l] aynan r - i ga teng edi: shu yerda kengaytirish kerak bo'ldi va quti [4, 8) ga cho'ldi. i = 5 va 6 da z[i - l] < r - i: javob nusxadan olinadi, bir marta tekshiruv ham muvaffaqiyatsiz. i = 7 da z[3] = 2, lekin quti 1 belgidan keyin tugaydi: nusxa 1 ga kesildi. Kod shu jadvalni qayta hosil qiladi:

```ts run
function zFunction(s: string, trace = false): number[] {
  const n = s.length;
  const z: number[] = new Array(n).fill(0);
  let l = 0;
  let r = 0;
  for (let i = 1; i < n; i++) {
    let k = 0;
    let kind = "yangi";
    if (i < r) {
      k = Math.min(r - i, z[i - l]);
      const inner = z[i - l];
      kind = inner < r - i ? "ichki" : inner > r - i ? "kesilgan" : "chekka";
    }
    const start = k;
    while (i + k < n && s[k] === s[i + k]) k++;
    z[i] = k;
    if (i + k > r) {
      l = i;
      r = i + k;
    }
    if (trace) console.log(`i=${i} holat=${kind} boshlang'ich=${start} kengaytirildi=${k - start} z=${k} quti=[${l},${r})`);
  }
  return z;
}

console.log(zFunction("aabaaaba", true).join(" "));
console.log(zFunction("abcabcab").join(" "));
```

```text
i=1 holat=yangi boshlang'ich=0 kengaytirildi=1 z=1 quti=[1,2)
i=2 holat=yangi boshlang'ich=0 kengaytirildi=0 z=0 quti=[1,2)
i=3 holat=yangi boshlang'ich=0 kengaytirildi=2 z=2 quti=[3,5)
i=4 holat=chekka boshlang'ich=1 kengaytirildi=3 z=4 quti=[4,8)
i=5 holat=ichki boshlang'ich=1 kengaytirildi=0 z=1 quti=[4,8)
i=6 holat=ichki boshlang'ich=0 kengaytirildi=0 z=0 quti=[4,8)
i=7 holat=kesilgan boshlang'ich=1 kengaytirildi=0 z=1 quti=[4,8)
0 1 0 2 4 1 0 1
0 0 0 5 0 0 2 0
```

## Chuqurroq: nega to'g'ri va nega O(n)

### To'g'rilik

Quti ichida (i < r) z[i] ni nusxa bilan topish uchta holatni ajratadi. t = z[i - l] < r - i bo'lsin. Ta'rifga ko'ra s[i - l .. i - l + t) = s[0..t) va s[i - l + t] != s[t]. i + t < r bo'lgani uchun s[i + t] pozitsiyasi qutining ichida, quti esa nusxa: s[i + t] = s[i - l + t]. Demak s[i + t] != s[t] va z[i] aynan t. Kodimizda bu holatda kengaytirish sikli bir marta taqqoslab to'xtaydi.

z[i - l] > r - i bo'lsa: quti r pozitsiyada mos kelmay tugagan (s[r] != s[r - l], yoki r = n). z[i - l] > r - i prefiks nusxasining s[r - i] belgisi s[r - l] ga teng ekanini beradi. Demak s[r] != s[r - l] = s[r - i], ya'ni moslik r da uziladi: z[i] = r - i. Kod buni alohida tekshirmaydi, `min` bilan boshlab kengaytirish siklini chaqiradi va u bir marta taqqoslab to'xtaydi.

z[i - l] = r - i bo'lsa, nusxa r gacha kafolat beradi, undan keyingisi noma'lum: haqiqiy kengaytirish shu yerda bo'ladi.

### Vaqt: amortizatsiya

Kengaytirish i + k >= r nuqtadan boshlanadi (chunki quti ichidagi qismni nusxadan oldik). Har bir muvaffaqiyatli taqqoslash i + k ni, ya'ni r ning potentsial o'ng chegarasini bittaga suradi. r hech qachon kamaymaydi, n dan oshmaydi: jami muvaffaqiyatli taqqoslashlar n dan ko'p emas. Har i da muvaffaqiyatsiz taqqoslash ko'pi bilan bitta (yoki i + k = n): yana n. Jami 2n, ya'ni O(n) vaqt, O(n) xotira (z massivi). Naive usul esa yuqorida n(n - 1)/2 sarfladi.

Bu argument 87-dagi KMP argumentiga o'xshaydi: ikkala usulda ham "yaxshi" harakat (r yoki k oshishi) cheklangan, "qimmat" harakatlar uning hisobiga to'lanadi. Farq: prefiks-funksiya matnni chap-o'ngga oqim sifatida o'qiydi (online ishlaydi), Z-function esa butun satrni oldindan bilishni talab qiladi, lekin har i uchun bevosita LCP beradi.

### Naqsh qidirish: separator

P naqshini T matnidan qidirish uchun S = P + "#" + T satrini yasaymiz, "#" P va T da bo'lmagan belgi. S ning Z massividan z[i] = m (m = |P|) bo'lgan har i T da (i - m - 1) pozitsiyadagi moslikka to'g'ri keladi. Separator z qiymatlarini m bilan cheklaydi (u P da yo'q, shuning uchun moslik undan o'ta olmaydi), shuning uchun z[i] = m sharti "aynan m ta belgi mos" degani. Kodda separator sifatida `\u0000` olingan. Vaqt O(n + m), xotira O(n + m): KMP bilan bir xil darajada, lekin bu yerda qo'shimcha massiv uzunroq.

### Davr va rotatsiya

p + z[p] = n bo'lsa, s[p..] s ning prefiksi, ya'ni s[i] = s[i + p] barcha i da: p - satr davri. Eng kichik shunday p - eng kichik davr; butun takror uchun n % p = 0 ham kerak (87-darsdagi p = n - pi[n - 1] bilan bir xil javob). Rotatsiya: t satri s ning siklik siljishi bo'lishi uchun |t| = |s| va t ning s + s da uchrashi kerak. Bu ham Z orqali tekshiriladi.

### Chekka holatlar

- Bo'sh satr va bitta belgi: sikl ishlamaydi, z = [0] yoki [].
- z[0]: kelishuv. Naqsh qidirishda i >= m + 1 pozitsiyalarni ko'ramiz, shuning uchun z[0] ahamiyatsiz.
- Separator belgisi T da uchrasa, z qiymatlari m dan oshib ketishi mumkin va tekshiruv "z[i] >= m" ga o'zgaradi. Ishonchli yo'l: P va T da bo'lmagan belgini tanlash.
- UTF-16: indekslar code unit'larda (13-dars).

## Misol: Z bilan qidiruv, rotatsiya va taqqoslashlar soni

Quyidagi kod Z-function'ni taqqoslashlarni sanab hisoblaydi, undan qidiruv va rotatsiya tekshiruvini quradi, so'ng naive bilan tasodifiy solishtiradi.

```ts run
function zWithCount(s: string): { z: number[]; comparisons: number } {
  const n = s.length;
  const z: number[] = new Array(n).fill(0);
  let comparisons = 0;
  let l = 0;
  let r = 0;
  for (let i = 1; i < n; i++) {
    let k = i < r ? Math.min(r - i, z[i - l]) : 0;
    while (i + k < n) {
      comparisons++;
      if (s[k] !== s[i + k]) break;
      k++;
    }
    z[i] = k;
    if (i + k > r) {
      l = i;
      r = i + k;
    }
  }
  return { z, comparisons };
}

function zSearch(text: string, pattern: string): number[] {
  const m = pattern.length;
  if (m === 0) return [];
  const { z } = zWithCount(pattern + "\u0000" + text);
  const found: number[] = [];
  for (let i = m + 1; i < z.length; i++) {
    if (z[i] === m) found.push(i - m - 1);
  }
  return found;
}

function isRotation(s: string, t: string): boolean {
  return s.length === t.length && (t.length === 0 || zSearch(s + s, t).length > 0);
}

for (const n of [500, 1000, 2000]) {
  const r = zWithCount("a".repeat(n));
  console.log(`n=${n} taqqoslash=${r.comparisons} chegara=${2 * n}`);
}
console.log(JSON.stringify(zSearch("abababcabab", "abab")));
console.log(isRotation("abcde", "cdeab"), isRotation("abcde", "abced"), isRotation("", ""));

let seed = 7;
function nextInt(limit: number): number {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return (seed >>> 16) % limit;
}
function randomString(length: number): string {
  let s = "";
  for (let i = 0; i < length; i++) s += "ab"[nextInt(2)];
  return s;
}
let different = 0;
for (let round = 0; round < 300; round++) {
  const text = randomString(40);
  const pattern = randomString(1 + nextInt(5));
  const expected: number[] = [];
  for (let i = 0; i + pattern.length <= text.length; i++) {
    if (text.startsWith(pattern, i)) expected.push(i);
  }
  if (JSON.stringify(expected) !== JSON.stringify(zSearch(text, pattern))) different++;
}
console.log("farq qilgan holatlar: " + different);
```

```text
n=500 taqqoslash=499 chegara=1000
n=1000 taqqoslash=999 chegara=2000
n=2000 taqqoslash=1999 chegara=4000
[0,2,7]
true false true
farq qilgan holatlar: 0
```

a^n da Z-function n = 2000 uchun 2n dan kam taqqoslash qiladi, naive esa 1 999 000 qilardi. `abababcabab` ichida `abab` yana 0, 2, 7 pozitsiyalarda topildi: 87-dagi KMP natijasi bilan bir xil. Rotatsiya tekshiruvi `cdeab` ni `abcde` ning siljishi deb topadi, `abced` ni esa yo'q.

### Mashq: o'xshashlik yig'indisi

`similaritySum(s)` - s ning har bir suffix'ining butun s bilan umumiy prefiksi uzunliklari yig'indisi (i = 0 suffix'i n beradi). Starter hozir faqat s.length ni qaytaradi.

```ts run
function similaritySum(s: string): number {
  // Hozir faqat birinchi suffix'ning (butun satrning) hissasini qaytaradi
  return s.length;
}

console.log(similaritySum("ababaa"));
```

```ts test
function brute(s: string): number {
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    let k = 0;
    while (i + k < s.length && s[k] === s[i + k]) k++;
    total += k;
  }
  return total;
}
check("bo'sh satr: 0", () => similaritySum("") === 0);
check("bitta belgi: 1", () => similaritySum("x") === 1);
check("aaa -> 6", () => similaritySum("aaa") === 6);
check("abab -> 6", () => similaritySum("abab") === 6);
check("ababaa -> 11", () => similaritySum("ababaa") === 11);
check("barcha ikkilik satrlar (uzunlik <= 10) brute force bilan bir xil", () => {
  for (let len = 0; len <= 10; len++) {
    for (let mask = 0; mask < 1 << len; mask++) {
      let s = "";
      for (let b = 0; b < len; b++) s += (mask >> b) & 1 ? "b" : "a";
      if (similaritySum(s) !== brute(s)) return false;
    }
  }
  return true;
});
check("a x 100000 -> n(n + 1)/2 = 5000050000, tez", () => similaritySum("a".repeat(100000)) === 5000050000);
```

## Qachon qo'llamaslik kerak

- **Matn oqim bo'lib kelsa.** Z massivini hisoblash uchun butun satr kerak. Belgilar ketma-ket kelayotgan bo'lsa, KMP (87-dars) har belgidan keyin javob beradi.
- **Bir marta, bitta naqsh.** Ichki `indexOf` kifoya. Z-function qo'lda yozish faqat oldindan hisoblangan LCP massivi kerak bo'lganda (davr, o'xshashlik yig'indisi, takrorlar) foydali.
- **Ko'p so'rov, o'zgarmas matn.** Z massivi faqat bitta prefiks (satr boshi) bilan taqqoslaydi. Ixtiyoriy ikki pozitsiya orasidagi LCP yoki ko'p naqsh uchun suffix array (91-dars) yoki Aho-Corasick avtomati kerak.
- **Moslashuvchan qidiruv.** Xatolarga chidamli (fuzzy) yoki regex qidiruvda Z-function yordam bermaydi.
- **Xotira cheklangan.** S = P + separator + T qo'shimcha O(n + m) xotira oladi. Pi massivi bilan KMP faqat O(m). Katta T uchun bu farq sezilishi mumkin.

## Intervyuda

Z-function intervyuda kam nomi bilan uchraydi, ko'pincha KMP, xesh yoki oddiy sikl o'rniga ishlatiladi. Savollar: "Find the Index of the First Occurrence in a String", "Repeated Substring Pattern" (davr), "Rotate String" (rotatsiya tekshiruvi, s + s ichida qidirish), "Sum of Scores of Built Strings" (aynan shu darsdagi mashq: Z yig'indisi), "Longest Happy Prefix". Tanib olish belgisi: "har bir suffix uchun prefiks bilan mos uzunlik" yoki bitta satrning o'zi ichida takror.

Ko'p xatolar: quti ichida z[i - l] ni r - i bilan kesishni unutish (xato natija yoki O(n^2)); kengaytirishni qutining boshidan boshlash (har safar qayta o'qish); separatorni qo'shmaslik yoki P yoki T ichida uchraydigan belgini tanlash; z[0] ni ishlatish. Murakkablikni isbotlashda "r kamaymaydi" ni ayting: bu amortizatsiya argumentining asosi.

## Xulosa

- z[i] - s va s[i..] ning umumiy prefiksi uzunligi. Noldan hisoblash har i uchun O(n), jami O(n^2) (a^n da n(n - 1)/2).
- Z-quti [l, r): eng o'ngga yetgan moslik. Quti ichida z[i] ni z[i - l] dan min(r - i, z[i - l]) bilan boshlaymiz; z[i - l] r - i dan katta bo'lsa javob aynan r - i.
- Faqat quti chegarasida (z[i - l] = r - i) yoki quti tashqarisida haqiqiy kengaytirish bo'ladi; r hech qachon kamaymaydi: jami taqqoslashlar 2n dan oshmaydi, vaqt O(n).
- P + separator + T ning Z massividan z[i] = m bo'lgan pozitsiyalar moslik beradi; p + z[p] = n eng kichik davrni, s + s ichida qidirish esa rotatsiyani tekshiradi.
- Z-function butun satrni oldindan talab qiladi va satr boshi bilan taqqoslaydi; oqimda KMP, ixtiyoriy suffix juftliklari uchun suffix array (91-dars) mos.
