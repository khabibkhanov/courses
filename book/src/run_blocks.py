# Kitob build'i uchun: scripts/run-blocks.py dagi ishga tushirgichlardan foydalanadi (veb bilan bir xil natija).
# stdin: [{"lang": "python", "code": "...", "tests": "..."|null}, ...]  ->  stdout: [{"ok": bool, "out": "..."}, ...]
import importlib.util
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
spec = importlib.util.spec_from_file_location("run_blocks", os.path.join(ROOT, "scripts", "run-blocks.py"))
rb = importlib.util.module_from_spec(spec)
spec.loader.exec_module(rb)


def run(b):
    lang, code, tests = rb.LANG.get(b["lang"]), b["code"], b.get("tests")
    if lang == "python":
        return rb.run_python(rb.PY_CHECK + code, tests + rb.PY_EXIT) if tests is not None else rb.run_python(code)
    if lang == "sql":
        return rb.run_sql(code)
    if lang in ("js", "ts"):
        return rb.run_js(code + ("\n;\n" + tests if tests is not None else ""), lang == "ts")
    return False, f"qo'llab-quvvatlanmaydigan til: {b['lang']}"


out = []
for b in json.load(sys.stdin):
    ok, text = run(b)
    out.append({"ok": ok, "out": text})
json.dump(out, sys.stdout, ensure_ascii=False)
