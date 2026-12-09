#!/usr/bin/env python3
"""
Kurs darslarini qayta raqamlash (bir martalik, content/<kurs>/renumber.json dagi qadam bo'yicha).

  python3 scripts/renumber-content.py <kurs> <id>

- Dars fayllarini yangi raqamga ko'chiradi (git mv; clean-code formatida frontmatter `n:` ham).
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
NAMES = {"cs50": "CS50", "system-design": "System Design", "clean-code": "Clean Code", "go": "Go", "appsec": "AppSec", "rust": "Rust"}
OTHER = re.compile(r"(" + "|".join(v for k, v in NAMES.items() if k != course) + r")\b[^.\n]{0,40}$")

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

# Dars fayllari: lessons-md formatida NNN.md va NNN.quiz.json, clean-code formatida lessons/NNN-slug.md.
clean = (root / "lessons").is_dir()

def lesson_files() -> list[Path]:
    if clean:
        return sorted((root / "lessons").glob("[0-9][0-9][0-9]-*.md"))
    return sorted(list(root.glob("[0-9][0-9][0-9].md")) + list(root.glob("[0-9][0-9][0-9].quiz.json")))

def files_of(o: int) -> list[tuple[Path, str]]:
    """Eski raqamdagi fayllar va ularning raqamsiz qoldig'i ("-slug.md", ".md", ".quiz.json")."""
    if clean:
        return [(f, f.name[3:]) for f in (root / "lessons").glob(f"{o:03d}-*.md")]
    return [(root / f"{o:03d}{ext}", ext) for ext in (".md", ".quiz.json")]

# 1) fayllar: avval vaqtinchalik nomga, keyin yangisiga (to'qnashuvsiz).
moves = [(o, n) for o, n in m.items() if o != n]
missing = [str(o) for o, _ in moves if not files_of(o) or not all(f.exists() for f, _ in files_of(o))]
if missing:
    sys.exit(f"fayl yo'q, hech narsa ko'chirilmadi: {', '.join(missing)}")
planned = [(f, rest, n) for o, n in moves for f, rest in files_of(o)]
for f, rest, _ in planned:
    subprocess.run(["git", "mv", f, f.with_name("tmp-" + f.name)], check=True)
for f, rest, n in planned:
    target = f.with_name(f"{n:03d}{rest}")
    subprocess.run(["git", "mv", f.with_name("tmp-" + f.name), target], check=True)
    if clean:
        # frontmatter'dagi `n:` maydoni.
        t = target.read_text()
        target.write_text(re.sub(r"\A(---\n(?:.*\n)*?)n:\s*\d+\n", lambda x: f"{x.group(1)}n: {n}\n", t, count=1))

# 2) darslar va quiz'lar.
for f in lesson_files():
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
for f in lesson_files():
    for mt in re.finditer(r"\d+(?:\s+va\s+\d+)?-modul\w*", f.read_text()):
        print(f"{f.name}: {mt.group()}")
