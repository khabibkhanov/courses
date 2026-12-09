#!/usr/bin/env python3
"""
Kurs darslarini qayta raqamlash (bir martalik, content/<kurs>/renumber.json dagi qadam bo'yicha).

  python3 scripts/renumber-content.py <kurs> <id>

- Dars fayllarini yangi raqamga ko'chiradi (git mv).
- Kurs darslari, quiz'lari va lug'atdagi (course: <kurs>) "N-dars", "N-M-darslar", "N va M-darslarda" kabi
  havolalarni va lug'at `lesson:` maydonini xarita bo'yicha yangilaydi.
- Bo'lingan darsga havolalar birinchi qismga boradi; ular ro'yxati oxirida chiqariladi (qo'lda tekshirish uchun).
- "N-modul" havolalarini o'zgartirmaydi, ro'yxatini chiqaradi.
"""
import json, re, subprocess, sys
from pathlib import Path

course, step_id = sys.argv[1], sys.argv[2]
root = Path("content") / course
step = next(s for s in json.loads((root / "renumber.json").read_text()) if s["id"] == step_id)
m = {int(k): v for k, v in step["map"].items()}
split = {int(k) for k in step["split"]}

# Boshqa kurs nomi yaqin turgan havola o'sha kursga tegishli: o'zgartirilmaydi, ko'rib chiqishga chiqadi.
OTHER = re.compile(r"(System Design|Clean Code|Go|AppSec|Rust)\b[^.\n]{0,40}$")

# "12-dars", "12-13-darslar", "12 va 14-darslarda", "3, 5-dars" - oxirgi raqamdan keyin "-dars".
REF = re.compile(r"(?<![\d.])((?:\d+\s*(?:,\s*|\s+va\s+|-|\s-\s)\s*)*\d+)(-dars)")
review: list[str] = []

def remap(text: str, where: str) -> str:
    def one(mt: re.Match) -> str:
        nums = mt.group(1)
        if OTHER.search(text[max(0, mt.start() - 60):mt.start()]):
            review.append(f"{where} (boshqa kurs?): ...{text[max(0, mt.start() - 80):mt.end() + 40]}...".replace("\n", " "))
            return mt.group(0)
        if any(int(x) in split for x in re.findall(r"\d+", nums)):
            review.append(f"{where}: ...{text[max(0, mt.start() - 80):mt.end() + 40]}...".replace("\n", " "))
        new = re.sub(r"\d+", lambda x: str(m.get(int(x.group()), int(x.group()))), nums)
        return new + mt.group(2)
    return REF.sub(one, text)

# 1) fayllar: avval vaqtinchalik nomga, keyin yangisiga (to'qnashuvsiz).
moves = [(o, n) for o, n in m.items() if o != n]
missing = [f"{o:03d}{ext}" for o, _ in moves for ext in (".md", ".quiz.json") if not (root / f"{o:03d}{ext}").exists()]
if missing:
    sys.exit(f"fayl yo'q, hech narsa ko'chirilmadi: {', '.join(missing)}")
for o, _ in moves:
    for ext in (".md", ".quiz.json"):
        subprocess.run(["git", "mv", root / f"{o:03d}{ext}", root / f"tmp-{o:03d}{ext}"], check=True)
for o, n in moves:
    for ext in (".md", ".quiz.json"):
        subprocess.run(["git", "mv", root / f"tmp-{o:03d}{ext}", root / f"{n:03d}{ext}"], check=True)

# 2) darslar va quiz'lar.
for f in sorted(list(root.glob("[0-9][0-9][0-9].md")) + list(root.glob("[0-9][0-9][0-9].quiz.json"))):
    t = f.read_text()
    nt = remap(t, f.name)
    if nt != t:
        f.write_text(nt)

# 3) lug'at: faqat shu kurs yozuvlari.
for f in sorted(Path("content/glossary").glob("*.yaml")):
    t = f.read_text()
    blocks = re.split(r"(?m)^(?=- term:)", t)
    out = []
    for b in blocks:
        if re.search(rf"(?m)^\s+course:\s*{re.escape(course)}\s*$", b):
            b = re.sub(r"(?m)^(\s+lesson:\s*)(\d+)", lambda x: x.group(1) + str(m.get(int(x.group(2)), int(x.group(2)))), b)
            b = remap(b, f.name)
        out.append(b)
    nt = "".join(out)
    if nt != t:
        f.write_text(nt)

print("Bo'lingan darsga havolalar (tekshiring):")
print("\n".join(review))
print("\nModul havolalari (tekshiring):")
for f in sorted(root.glob("[0-9][0-9][0-9].md")):
    for mt in re.finditer(r"\d+(?:\s+va\s+\d+)?-modul\w*", f.read_text()):
        print(f"{f.name}: {mt.group()}")
