# Eski saytlar uchun yo'naltirish

`system-design-uz.vercel.app`, `cs50-uz.vercel.app`, `clean-code-khaki.vercel.app` loyihalariga shu papka statik sayt sifatida deploy qilingan (repo'lari arxiv, tegilmagan). Har qanday eski manzil yangi saytdagi mos sahifaga o'tadi, shu domendagi localStorage progressi `#progress=` bilan olib o'tiladi.

Eski manzillar: `/dars/N`, `/system-design/dars/N`, `/cs50/dars/N`, `/clean-code/<slug>` (slug -> dars raqami `index.html` ichida).

`index.html` dagi `RENUMBER` `content/<kurs>/renumber.json` ning barcha qadamlarini ketma-ket qo'llab, qo'lda yaratilgan (o'zgarmagan raqamlar yo'q). Kursga yangi qayta raqamlash qadami qo'shilsa, xaritani qayta yarating va eski loyihalarga (`cs50-uz`, `system-design-uz`, `clean-code`) qayta deploy qiling.
