#!/usr/bin/env python3
"""Prythian: costruisce um.js, um.css, um-boot.js e i riquadri di ForumFree.
   python3 tools/build.py [commit]   (senza commit, i riquadri restano con VERSIONE)"""
import html, json, math, os, re, sys, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "src")
J = lambda *p: os.path.join(ROOT, *p)

# ---------- il Cerimoniale: dal testo al libro ----------
def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", s)
    s = re.sub(r"(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])", r"<i>\1</i>", s)
    return s

def chapter(lines):
    out, i = [], 0
    while i < len(lines):
        ln = lines[i]
        if not ln.strip():
            i += 1; continue
        if ln.startswith(":::"):
            title = ln[3:].strip().split(" ", 1)
            title = title[1] if len(title) > 1 else ""
            body = []; i += 1
            while i < len(lines) and not lines[i].startswith(":::"):
                body.append(lines[i]); i += 1
            i += 1
            out.append('<div class="um-note">' + ("<h5>" + inline(title) + "</h5>" if title else "") + chapter(body) + "</div>")
            continue
        if ln.startswith("## "):
            out.append("<h3>" + inline(ln[3:]) + "</h3>"); i += 1; continue
        if ln.startswith("### "):
            out.append("<h4>" + inline(ln[4:]) + "</h4>"); i += 1; continue
        if ln.startswith("> "):
            q = []
            while i < len(lines) and lines[i].startswith("> "):
                q.append(lines[i][2:]); i += 1
            out.append("<blockquote>" + inline(" ".join(q)) + "</blockquote>"); continue
        if ln.startswith("- "):
            items = []
            while i < len(lines) and lines[i].startswith("- "):
                items.append("<li>" + inline(lines[i][2:]) + "</li>"); i += 1
            out.append("<ul>" + "".join(items) + "</ul>"); continue
        if re.match(r"^\d+\. ", ln):
            items = []
            while i < len(lines) and re.match(r"^\d+\. ", lines[i]):
                items.append("<li>" + inline(re.sub(r"^\d+\. ", "", lines[i])) + "</li>"); i += 1
            out.append("<ol>" + "".join(items) + "</ol>"); continue
        if ln.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")]); i += 1
            t = "<thead><tr>" + "".join("<th>" + inline(c) + "</th>" for c in rows[0]) + "</tr></thead><tbody>"
            t += "".join("<tr>" + "".join("<td>" + inline(c) + "</td>" for c in r) + "</tr>" for r in rows[1:]) + "</tbody>"
            out.append('<div class="um-tw"><table>' + t + "</table></div>"); continue
        if re.match(r"^\[\[\w+\]\]$", ln.strip()):
            out.append(ln.strip()); i += 1; continue
        p = []
        while i < len(lines) and lines[i].strip() and not re.match(r"^(## |### |> |- |\d+\. |\||:::|\[\[)", lines[i]):
            p.append(lines[i].strip()); i += 1
        out.append("<p>" + inline(" ".join(p)) + "</p>")
    return "".join(out)

def libro():
    txt = open(J("content", "cerimoniale.md"), encoding="utf-8").read()
    chs, cur = [], None
    for ln in txt.split("\n"):
        if ln.startswith("@@ "):
            parts = [x.strip() for x in ln[3:].split("|")]
            cur = {"id": parts[0], "num": parts[1], "t": parts[2], "sub": parts[3] if len(parts) > 3 else "", "lines": []}
            chs.append(cur)
        elif cur is not None:
            cur["lines"].append(ln)
    return [{"id": c["id"], "num": c["num"], "t": c["t"], "sub": c["sub"], "html": chapter(c["lines"])} for c in chs]

# ---------- gli ornamenti: angoli a ricciolo e la stella a otto punte ----------
def uri(svg):
    return 'url("data:image/svg+xml,' + urllib.parse.quote(svg, safe=" =:/,.-()'") + '")'

CORNER = ("<path d='M3 38V12Q3 3 12 3h26'/><path d='M8.5 38V15q0-6.5 6.5-6.5h23' stroke-width='.8'/>"
          "<path d='M14.5 14.5q6.5-.5 6.5 6q0 4-4 4q-3 0-3-3q0-2.2 2.2-2.2'/><path d='M3 3l6 6' stroke-width='1.1'/>")
def corner(tr):
    return uri("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'><g transform='" + tr + "'><g fill='none' stroke='#000' stroke-width='1.7' stroke-linecap='round'>" + CORNER +
               "</g><circle cx='38' cy='3' r='1.7'/><circle cx='3' cy='38' r='1.7'/></g></svg>")
def star():
    p = []
    for i in range(16):
        a = math.pi / 8 * i - math.pi / 2
        r = 11.5 if i % 2 == 0 else 4.2
        p.append("%.2f,%.2f" % (12 + r * math.cos(a), 12 + r * math.sin(a)))
    return uri("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><polygon points='" + " ".join(p) + "'/></svg>")

def angoli():
    return ("--k-tl:" + corner("") + ";\n  --k-tr:" + corner("translate(40 0) scale(-1 1)") + ";\n  --k-bl:" + corner("translate(0 40) scale(1 -1)") +
            ";\n  --k-br:" + corner("translate(40 40) scale(-1 -1)") + ";\n  --k-star:" + star() + ";")

def main():
    commit = sys.argv[1] if len(sys.argv) > 1 else "VERSIONE"
    sez = json.load(open(J("tools", "sezioni.json"), encoding="utf-8"))
    order = ["01-head.js", "00-data.js", "02-config.js", "10-frame.js", "20-home.js", "30-forum.js", "40-sheet.js", "50-topic.js", "60-libro.js", "90-start.js"]
    js = "".join(open(os.path.join(SRC, f), encoding="utf-8").read() for f in order)
    js = js.replace("__SEZIONI__", json.dumps(sez, ensure_ascii=False)).replace("__LIBRO__", json.dumps(libro(), ensure_ascii=False))
    open(J("um.js"), "w", encoding="utf-8").write(js)
    css = "".join(open(os.path.join(SRC, "css", f), encoding="utf-8").read() for f in sorted(os.listdir(os.path.join(SRC, "css"))) if f.endswith(".css"))
    css = css.replace("__ANGOLI__", angoli())
    open(J("um.css"), "w", encoding="utf-8").write(css)
    open(J("um-boot.js"), "w", encoding="utf-8").write(open(os.path.join(SRC, "um-boot.js"), encoding="utf-8").read())
    for f in os.listdir(J("forumfree")):
        if f.endswith(".tpl.html"):
            t = open(J("forumfree", f), encoding="utf-8").read().replace("VERSIONE", commit)
            open(J("forumfree", f.replace(".tpl", "")), "w", encoding="utf-8").write(t)
    print("um.js %d  um.css %d  capitoli %d  sezioni %d  commit %s" % (len(js), len(css), len(libro()), len([v for v in sez.values() if v]), commit))

if __name__ == "__main__":
    main()
