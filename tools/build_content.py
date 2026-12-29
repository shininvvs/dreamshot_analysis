"""src/data/content.json 을 만든다: 실제 코드 발췌 + 줄 설명 + study 스크립트의 실행 결과.

python tools/build_content.py <DreamShot-Code 경로>      (torch, einops 가 있는 Python, CPU면 충분)
"""
import contextlib, io, json, runpy, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "tools"))
from lessons import LESSONS  # noqa: E402
from quiz import QUIZ  # noqa: E402
from lessons_more import MORE, ORDER, PARTS  # noqa: E402

code = Path(sys.argv[1])
commit = subprocess.run(["git", "-C", str(code), "rev-parse", "--short=7", "HEAD"], capture_output=True, text=True, check=True).stdout.strip()
assert commit == "b2e0dff", f"DreamShot-Code commit changed ({commit}): check the line numbers in lessons.py"

lessons, part = [], None
all_lessons = {**{x['id']: x for x in LESSONS}, **MORE}
assert set(ORDER) == set(all_lessons)
for lesson in (all_lessons[k] for k in ORDER):
    part = PARTS.get(lesson['id'], part)
    blocks = []
    for b in lesson["blocks"]:
        lines = (code / b["file"]).read_text().split("\n")[b["start"] - 1:b["end"]]
        notes, at = {}, 0
        for match, text, *shape in b["notes"]:
            i = next((i for i in range(at, len(lines)) if match in lines[i]), None)
            assert i is not None, (b["file"], b["start"], match)
            notes[i] = dict(text=text, shape=shape[0] if shape else None)
            at = i
        indent = min(len(s) - len(s.lstrip()) for s in lines if s.strip())
        blocks.append(dict(title=b["title"], file=b["file"], start=b["start"], end=b["end"],
                           lines=[s[indent:].rstrip() for s in lines], notes=notes))
    lessons.append(dict(id=lesson["id"], title=lesson["title"], goal=lesson["goal"], part=part, blocks=blocks))

out = io.StringIO()
with contextlib.redirect_stdout(out):
    runpy.run_path(str(ROOT / "study/toy_dreamshot.py"), run_name="__main__")
toy = dict(code=(ROOT / "study/toy_dreamshot.py").read_text().rstrip(), output=out.getvalue().rstrip())

(ROOT / "src/data/content.json").write_text(json.dumps(
    dict(lessons=lessons, toy=toy, quiz=[dict(q=q, options=o, answer=a, why=w) for q, o, a, w in QUIZ]),
    ensure_ascii=False, indent=1))
print(len(lessons), "lessons", sum(len(b["notes"]) for x in lessons for b in x["blocks"]), "notes")
