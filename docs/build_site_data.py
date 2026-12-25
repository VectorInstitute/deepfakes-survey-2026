"""Build the data behind the project page: the paper map (docs/data/map.json) and the globe (docs/data/globe.json).

Run from the repository root:  python3 docs/build_site_data.py PATH_TO_PAPER_SOURCE ABSTRACTS_JSON

Sources (nothing is recomputed by hand):
  README.md                paper list: topic of every work, plus paper, code and data links
  data/detectors.csv       A1-A5b codes and test protocols of the coded detectors (Table 3)
  data/benchmarks.csv      A1-A5b codes of the coded benchmarks (Table 6)
  PATH_TO_PAPER_SOURCE     LaTeX source of the paper (not in this repository): references.bib, the section
                           files (where else a work is discussed) and tables/taxonomy.tex (Table 2)
  ABSTRACTS_JSON           {citation key: abstract}, from OpenAlex and Semantic Scholar (not in this repository).
                           Only used to measure similarity; no abstract is written. Works without one use their title.

Connections between works:
  similar   a work and its closest others by TF-IDF cosine similarity of title and abstract
  cited     cited in the same sentence of the paper
  tested    a coded detector and a benchmark named in its training or test protocol (Table 3)
"""
from __future__ import annotations

import csv
import json
import math
import random
import re
import sys
import unicodedata
from collections import Counter
from itertools import combinations
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "data" / "map.json"
GLOBE = ROOT / "docs" / "data" / "globe.json"
CODES = ["A1", "A2", "A3", "A4", "A5a", "A5b"]

# README heading prefix -> area name, colour, description, centre and radii of its topics on the map (0-1)
AREAS = {
    "1. ": ("Foundations", "#5F6B7A", "Generative models, preprocessing, and the forensic signals that detectors build on.", (0.47, 0.13), (0.10, 0.07)),
    "2. ": ("Generation", "#0072B2", "How deepfakes are made, from face swaps to joint audio-video generation.", (0.21, 0.43), (0.19, 0.32)),
    "3. ": ("Detection", "#D55E00", "How deepfakes are detected, localized, and attributed.", (0.76, 0.35), (0.18, 0.25)),
    "4. ": ("Social media lifecycle", "#009E73", "What happens after creation: platform processing, spread, provenance, and governance.", (0.47, 0.83), (0.13, 0.11)),
    "5. ": ("Datasets & benchmarks", "#C98A00", "The data used to train and test detectors.", (0.83, 0.83), (0.11, 0.10)),
    "6. ": ("Related surveys", "#B65C93", "Earlier surveys of deepfake generation and detection.", (0.13, 0.93), (0, 0)),
}
SHORT = {
    "Generative modelling foundations": "Generative models", "Preprocessing and representation": "Preprocessing",
    "Talking-head synthesis": "Talking heads", "Lip-sync manipulation": "Lip sync", "Pose and gesture transfer": "Pose transfer",
    "Full-body puppetry and attribute editing": "Full body", "Voice conversion and speech editing": "Voice conversion",
    "Text-to-video generation": "Text to video", "Image-to-video generation": "Image to video", "Video-to-video editing": "Video editing",
    "Joint and conditioned audio-video generation": "Joint audio-video", "Hybrid and multi-stage pipelines": "Hybrid pipelines",
    "Signal-driven forensics": "Signal-driven", "Acoustic and speech-forensic detection": "Speech forensics", "CNN-based detection": "CNN-based",
    "Transformer & temporal": "Transformer & temporal", "Foundation-model-adapted": "Foundation models", "Multimodal detection": "Multimodal",
    "Reasoning-based & agentic": "Reasoning & agents", "Generalization & adaptation": "Generalization",
    "Adversarial robustness & evasion": "Evasion", "Distribution I: Platform Upload and Forensic Transformation": "Platform processing",
    "Distribution II: Algorithmic Propagation and Cross-Platform Reposting": "Propagation",
    "Provenance, Watermarking, and Content Authenticity": "Provenance", "Platform Governance and Remediation": "Governance",
    "Video and visual benchmarks": "Visual", "Audio benchmarks": "Audio", "Audio–visual and multimodal benchmarks": "Audio-visual",
    "Fully synthetic and real-world multimodal benchmarks": "Real-world & synthetic", "Prior deepfake surveys": "Prior surveys",
}
RENAME = {   # plain topic names on the page
    "Distribution I: Platform Upload and Forensic Transformation": "Platform upload and processing",
    "Distribution II: Algorithmic Propagation and Cross-Platform Reposting": "Propagation and reposting",
    "Provenance, Watermarking, and Content Authenticity": "Provenance and watermarking",
    "Platform Governance and Remediation": "Governance and remediation",
    "Generative modelling foundations": "Generative modeling foundations",
}
SECTIONS = {   # paper subsection -> README topic; a work cited there is also listed under that topic
    "Forensic Signals and Assumptions": "Forensic signals",
    "Hybrid and Multimodal Pipelines": "Hybrid and multi-stage pipelines",
    "Generalization and Adaptation": "Generalization & adaptation",
    "Reasoning-Based and Agentic Detection": "Reasoning-based & agentic",
    "Adversarial Robustness and Evasion": "Adversarial robustness & evasion",
    "Distribution I: Platform Upload and Forensic Transformation": "Distribution I: Platform Upload and Forensic Transformation",
    "Distribution II: Algorithmic Propagation and Cross-Platform Reposting": "Distribution II: Algorithmic Propagation and Cross-Platform Reposting",
    "Provenance, Watermarking, and Content Authenticity": "Provenance, Watermarking, and Content Authenticity",
    "Platform Governance and Remediation": "Platform Governance and Remediation",
}
FIXED_LINKS = {"https://runwayml.com/research/gen-3-alpha": "https://runwayml.com/research/introducing-gen-3-alpha"}   # moved page
CITE = re.compile(r"\\cite[a-z]*\*?(?:\[[^\]]*\])*\{([^}]*)\}")
ACCENTS = {'"': "\u0308", "'": "\u0301", "`": "\u0300", "^": "\u0302", "~": "\u0303", "=": "\u0304", ".": "\u0307",
           "v": "\u030c", "c": "\u0327", "u": "\u0306", "H": "\u030b", "k": "\u0328", "r": "\u030a"}


def detex(s: str) -> str:
    accent = lambda m: unicodedata.normalize("NFC", m[2].replace("\\i", "i") + ACCENTS[m[1]])   # noqa: E731
    s = re.sub(r"\\([\"'`^~=.])\s*\{?(\\?[A-Za-z])\}?", accent, s)
    s = re.sub(r"\\([vcuHkr])(?:\s*\{|\s+)([A-Za-z])\}?", accent, s)
    for a, b in {r"\ss": "ß", r"\o": "ø", r"\O": "Ø", r"\l": "ł", r"\L": "Ł", r"\ae": "æ", r"\aa": "å", r"\i": "i"}.items():
        s = re.sub(re.escape(a) + r"(?![A-Za-z])\s*", b, s)
    s = re.sub(r"\\(?:text|math|emph|url)[a-z]*\{([^{}]*)\}", r"\1", s)
    s = s.replace("---", "—").replace("--", "–").replace("~", " ").replace(r"\,", " ")
    return " ".join(re.sub(r"[{}$\\]", "", s).split())


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", detex(s))
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in s if not unicodedata.combining(c)).lower())


def strip_comments(s: str) -> str:
    return re.sub(r"(?<!\\)%.*", "", s)


def keys(s: str) -> list[str]:
    return [k.strip() for k in re.split(r"[,;]", s) if k.strip()]


def bibliography(path: Path) -> dict[str, dict]:
    out = {}
    for entry in re.split(r"\n(?=\s*@)", path.read_text(encoding="utf-8")):
        head = re.match(r"\s*@(\w+)\s*\{\s*([^,\s]+)", entry)
        if not head:
            continue
        fields = {}
        for m in re.finditer(r"(?:^|,)\s*(\w+)\s*=\s*", entry):
            i = m.end()
            if entry[i:i + 1] == "{":
                depth, j = 0, i
                while j < len(entry):
                    depth += {"{": 1, "}": -1}.get(entry[j], 0)
                    j += 1
                    if depth == 0:
                        break
                value = entry[i + 1:j - 1]
            elif entry[i:i + 1] == '"':
                value = entry[i + 1:entry.index('"', i + 1)]
            else:
                value = re.match(r"[^,}\n]*", entry[i:])[0]
            fields.setdefault(m[1].lower(), value.strip())
        out[head[2]] = fields
    return out


def short_authors(field: str) -> str:
    field = " ".join(field.split())
    if re.fullmatch(r"\{.*\}", field) or "," not in field and " and " not in field and field.endswith("Labs"):
        return detex(field)   # an organisation, not a person
    names = [n for n in re.split(r"\s+and\s+", field) if n]
    def last(n: str) -> str:
        if n.startswith("{"):
            return detex(n)
        return detex(n.split(",")[0] if "," in n else n.split()[-1])
    if not names:
        return ""
    if len(names) == 1:
        return last(names[0])
    if len(names) == 2 and names[1].lower() != "others":
        return f"{last(names[0])} and {last(names[1])}"
    return f"{last(names[0])} et al."


def readme_list() -> list[dict]:
    """Every entry of the README paper list, with its area and topic."""
    rows, area, topic = [], None, None
    for line in (ROOT / "README.md").read_text(encoding="utf-8").splitlines():
        if line.startswith(("## ", "### ")):
            area, topic = next((p for p in AREAS if line.lstrip("# ").startswith(p)), None), None
        elif m := re.match(r"<summary><strong>(.+?)</strong>", line):
            topic = m[1].replace("&amp;", "&")
        elif area and topic and (m := re.match(r"- \[(\d{4})\] \*\*(.+?)\*\*(.*)", line)):
            links = dict(re.findall(r"\[\[(\w+)\]\((\S+?)\)\]", m[3]))
            rows.append({"area": area, "topic": topic, "year": int(m[1]), "title": m[2], "links": links})
    return rows


def section_topics(paper: Path) -> dict[str, set]:
    out: dict[str, set] = {}
    for name in ("2-background", "3-taxonomy", "4-detection", "5-distribution"):
        text = strip_comments((paper / f"{name}.tex").read_text(encoding="utf-8"))
        for part in re.split(r"\\(?=(?:sub)?section\{)", text):
            title = re.match(r"(?:sub)?section\{([^}]*)\}", part)
            if title and title[1] in SECTIONS:
                for m in CITE.finditer(part):
                    for k in keys(m[1]):
                        out.setdefault(k, set()).add(SECTIONS[title[1]])
    return out


def generation_codes(paper: Path) -> tuple[dict[str, list], dict[str, str]]:
    """Table 2: whether A1, A2 and A5b hold for each generation method, and the traces of each family."""
    text = strip_comments((paper / "tables" / "taxonomy.tex").read_text(encoding="utf-8"))
    state = {"Ahold": "holds", "Apart": "partly", "Afail": "fails"}
    methods: dict[str, list] = {}
    for row in re.split(r"\\\\\*?", text):
        s = re.findall(r"\\(Ahold|Apart|Afail)\b", row)
        c = CITE.search(row)
        cells = row.split("&")
        if len(cells) != 7 or not c:
            continue
        # a topic's first row also carries the table head or the topic's own heading and traces
        cell = re.sub(r".*\\txFamily\{[^{}]+\}\{(?:[^{}]|\{[^{}]*\})+\}", "", row[:c.start()], flags=re.S)
        name = detex(re.sub(r"\\(?:txSep|txGroupRule)\b", "", cell).strip())
        assert 1 < len(name) < 40, name
        # "--" marks an assumption that does not apply (audio methods have no edit boundary)
        vals = [state[m[1]] if (m := re.search(r"\\(Ahold|Apart|Afail)\b", x)) else "n/a" for x in cells[4:7]]
        assert s, row
        for k in keys(c[1]):
            methods.setdefault(k, []).append({"name": name, **dict(zip(("A1", "A2", "A5b"), vals))})
    traces = {detex(a): detex(b) for a, b in re.findall(r"\\txFamily\{([^{}]+)\}\{((?:[^{}]|\{[^{}]*\})+)\}", text)}
    return methods, traces


STOP = set("""a an and are as at be been between both but by can could do does et al for from has have here how in into is it its
more most new not of on or our over paper propose proposed present results show such than that the their them then there these they
this those through to under use used using via was we well were what when where which while who will with without based approach method
methods novel however also different existing achieve performance experiments demonstrate state art recent work two one first model
models each only many across further moreover high introduce framework significantly outperforms extensive code available""".split())
BENCHMARKS = {   # name in a detector's protocol -> citation key
    r"\bFF(?:\+\+)?(?![\w+])": "rossler2019faceforensics", r"Celeb-DF|\bCDF(?:v?[12])?\b": "li2020celeb", r"\bDFDC\b": "dolhansky2020deepfake",
    r"\bWild\b|\bWDF\b": "zi2020wilddeepfake", r"FakeAVCeleb": "khalid2021fakeavceleb", r"LAV-DF": "cai2022youLavdf",
    r"AV-Deepfake1M": "cai2024avdeepfake1m", r"ASVspoof 2019": "wang2020asvspoof", r"AVLips": "liu2024lips", r"GenVideo": "chen2026demamba",
}
SIMILAR_K, SIMILAR_MIN = 3, 0.10


def similar(papers: list[dict], abstracts: dict[str, str]) -> list[dict]:
    """Each work's closest works by TF-IDF cosine, with the terms that contribute most."""
    docs = {}
    for p in papers:
        text = re.sub(r"\S*(?:https?:|www\.|\.com|\.io|\.org)\S*", " ", f"{p['title']} {p['title']} {abstracts.get(p['id'], '')}".lower())
        words = [w for w in re.findall(r"[a-z][a-z0-9]+", text.replace("deep fake", "deepfake")) if w not in STOP and len(w) > 2]
        words = [re.sub(r"ies$", "y", w) if w.endswith("ies") else re.sub(r"(?<=[^s])s$", "", w) for w in words]   # singular
        docs[p["id"]] = Counter(words)
    df = Counter(w for d in docs.values() for w in d)
    vec = {}
    for k, d in docs.items():
        v = {w: (1 + math.log(c)) * math.log(len(docs) / df[w]) for w, c in d.items() if df[w] > 1}
        size = math.sqrt(sum(x * x for x in v.values())) or 1
        vec[k] = {w: x / size for w, x in v.items()}
    out = {}
    for a in vec:
        near = sorted(((sum(x * vec[b].get(w, 0) for w, x in vec[a].items()), b) for b in vec if b != a), reverse=True)[:SIMILAR_K]
        for score, b in near:
            if score >= SIMILAR_MIN:
                terms = sorted((w for w in vec[a] if w in vec[b]), key=lambda w: -vec[a][w] * vec[b][w])[:3]
                out[tuple(sorted((a, b)))] = {"kind": "similar", "w": round(score, 3), "why": ", ".join(terms)}
    return [{"a": a, "b": b, **e} for (a, b), e in sorted(out.items())]


def cited_together(paper: Path) -> list[dict]:
    pairs = Counter()
    for f in sorted(paper.glob("*.tex")):
        text = re.sub(r"\\begin\{table\}.*?\\end\{table\}", "", strip_comments(f.read_text(encoding="utf-8")), flags=re.S)
        for sentence in re.split(r"(?<=[.?!])\s+(?=[A-Z\\])|\n\s*\n", text):
            pairs.update(combinations(sorted({k for m in CITE.finditer(sentence) for k in keys(m[1])}), 2))
    return [{"a": a, "b": b, "kind": "cited", "w": n} for (a, b), n in sorted(pairs.items())]


def tested_on(rows: list[dict]) -> list[dict]:
    return [{"a": r["citation_key"], "b": k, "kind": "tested", "w": 1} for r in rows for pattern, k in BENCHMARKS.items()
            if re.search(pattern, r["test_protocol"]) and k != r["citation_key"]]


def layout(topics: dict[str, list[str]], size: Counter) -> dict[str, tuple[float, float]]:
    """Fixed positions: the topics of an area sit on one or two rings around the area's centre."""
    pos = {}
    for prefix, names in topics.items():
        (cx, cy), (rx, ry) = AREAS[prefix][3:]
        inner = 0 if len(names) <= 5 else round(len(names) * 0.3)
        order = sorted(names, key=lambda n: -size[n])
        rings = [(order[:inner], 0.42, 0.5), ([n for n in names if n not in order[:inner]], 1.0, 0.0)]
        for ring, scale, shift in rings:
            for i, n in enumerate(ring):
                a = 2 * math.pi * (i + shift) / len(ring) - math.pi / 2
                pos[n] = (round(cx + scale * rx * math.cos(a), 4), round(cy + scale * ry * math.sin(a), 4))
    return pos


def globe(papers: list[dict], pos: dict[str, tuple[float, float]], edges: list[dict]) -> dict:
    """The landing page's globe: works spread over a sphere, near their topic, with the strongest connections."""
    rand = random.Random(5)
    unit = lambda v: [x / math.hypot(*v) for x in v]   # noqa: E731
    home = []
    for p in papers:   # wrap the map around the sphere: x becomes longitude, y latitude
        x, y = pos[p["topics"][0]]
        lon, lat = (x - 0.5) * math.radians(330), (0.5 - y) * math.radians(135)
        home.append([math.cos(lat) * math.sin(lon), math.sin(lat), math.cos(lat) * math.cos(lon)])
    at = [unit([c + rand.uniform(-0.15, 0.15) for c in h]) for h in home]
    gap = 3.7 / math.sqrt(len(at))   # push works apart until they cover the sphere evenly
    for _ in range(160):
        push = [[0.006 * (h - c) for h, c in zip(hs, cs)] for hs, cs in zip(home, at)]
        for i, a in enumerate(at):
            for j in range(i):
                b = at[j]
                d = [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
                far = math.sqrt(d[0] * d[0] + d[1] * d[1] + d[2] * d[2]) or 1e-6
                if far < gap:
                    f = 0.3 * (gap - far) / far
                    for k in range(3):
                        push[i][k] += f * d[k]
                        push[j][k] -= f * d[k]
        at = [unit([c + q for c, q in zip(cs, ps)]) for cs, ps in zip(at, push)]

    index = {p["id"]: i for i, p in enumerate(papers)}
    pairs = lambda es: {tuple(sorted((index[e["a"]], index[e["b"]]))) for e in es}   # noqa: E731
    near = lambda e: sum(x * y for x, y in zip(at[index[e["a"]]], at[index[e["b"]]])) > 0.35   # noqa: E731, short lines keep it readable
    best = sorted((e for e in edges if e["kind"] == "similar"), key=lambda e: -e["w"])
    lines = pairs([e for e in best if near(e)][:300]) | pairs(e for e in edges if e["kind"] == "cited" and near(e))
    for e in best:   # every work keeps at least one line
        a, b = index[e["a"]], index[e["b"]]
        if not all(any(i in line for line in lines) for i in (a, b)):
            lines.add(tuple(sorted((a, b))))
    degree = Counter(i for a, b in pairs(edges) for i in (a, b))
    def face(v: list[float]) -> list[float]:   # keep names off the poles, where they would never turn to the front
        y = max(-0.5, min(0.7, v[1]))
        s = math.sqrt((1 - y * y) / (1 - v[1] * v[1]))
        return [v[0] * s, y, v[2] * s]
    areas = [[name, *(round(c, 3) for c in face(unit([sum(v[k] for v, p in zip(at, papers) if p["area"] == name) for k in range(3)])))]
             for name in dict.fromkeys(p["area"] for p in papers)]   # where each area's name goes: the middle of its works
    return {"dots": [[*(round(c, 3) for c in v), degree[i]] for i, v in enumerate(at)], "lines": sorted(lines), "areas": areas}


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    paper = Path(sys.argv[1])
    bib = bibliography(paper / "references.bib")
    cited = {k for f in paper.glob("**/*.tex") if "archived" not in f.parts
             for m in CITE.finditer(strip_comments(f.read_text(encoding="utf-8"))) for k in keys(m[1])}
    key_of = {norm(bib[k]["title"]): k for k in cited}
    assert len(key_of) == len(cited), "two cited works share a title"

    entries, topics = {}, {p: [] for p in AREAS}
    for r in readme_list():
        k = key_of.get(norm(r["title"]))
        assert k, f"README entry is not cited in the paper: {r['title']}"
        e = entries.setdefault(k, {"topics": [], "links": {}})
        e["topics"].append(r["topic"])
        e["links"].update(r["links"])
        e.setdefault("area", r["area"])
        if r["topic"] not in topics[r["area"]]:
            topics[r["area"]].append(r["topic"])
    assert not cited - set(entries), f"cited but not in the README: {sorted(cited - set(entries))}"

    also = section_topics(paper)
    gen, traces = generation_codes(paper)
    code_of = lambda r: {c: r[c] for c in CODES}   # noqa: E731
    read = lambda n: list(csv.DictReader(open(ROOT / "data" / n, encoding="utf-8", newline="")))   # noqa: E731
    det_rows, ben_rows = read("detectors.csv"), read("benchmarks.csv")
    det = {k: {"name": r["method"], **code_of(r)} for r in det_rows for k in keys(r["citation_key"])}
    ben = {k: {"name": r["benchmark"], **code_of(r)} for r in ben_rows for k in keys(r["citation_keys"])}

    papers = []
    for k, e in entries.items():
        f, links = bib[k], e["links"]
        venue = detex(next((f[x] for x in ("journal", "booktitle", "howpublished", "publisher", "institution") if f.get(x)), ""))
        own = list(dict.fromkeys(e["topics"]))
        papers.append({
            "id": k, "title": detex(f["title"]), "authors": short_authors(f.get("author", "")), "year": int(f["year"]),
            "venue": "" if "http" in venue else venue,
            "area": AREAS[e["area"]][0],
            "topics": own + sorted(also.get(k, set()) - set(own)), "own": len(own),
            "link": FIXED_LINKS.get(links.get("paper"), links.get("paper") or links.get("spec") or ""), "code": links.get("code", ""), "data": links.get("data", ""),
            **({"det": det[k]} if k in det else {}), **({"ben": ben[k]} if k in ben else {}), **({"gen": gen[k]} if k in gen else {}),
        })
    papers.sort(key=lambda p: (-p["year"], p["title"].lower()))

    size = Counter(t for p in papers for t in p["topics"])
    pos = layout(topics, size)
    ids = {t: f"t{i}" for i, t in enumerate(t for ts in topics.values() for t in ts)}
    edges = similar(papers, json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))) + cited_together(paper) + tested_on(det_rows)
    assert {e[x] for e in edges for x in "ab"} <= set(entries)
    ball = globe(papers, pos, edges)
    for p in papers:
        p["topics"] = [ids[t] for t in p["topics"]]
    trace = lambda t: next((v for n, v in traces.items() if n.split()[0] == t.split()[0] and n.split()[-1] == t.split()[-1]), "")   # noqa: E731
    components = [{"name": AREAS[a][0], "colour": AREAS[a][1], "about": AREAS[a][2], "categories": [
        {"code": ids[t], "name": RENAME.get(t, t), "short": SHORT.get(t, t), "size": size[t], "x": pos[t][0], "y": pos[t][1],
         "what": trace(t) if a == "2. " else ""} for t in ts]} for a, ts in topics.items()]

    # Checks: the codes reproduce the counts in the paper (Section 7).
    n = lambda rows, c, v: sum(r[c] == v for r in rows)   # noqa: E731
    assert (len(det_rows), len(ben_rows)) == (63, 35)
    assert (n(det_rows, "A3", "M"), n(det_rows, "A4", "M"), n(det_rows, "A4", "D"), n(det_rows, "A1", "n/a")) == (44, 6, 57, 40)
    assert (n(ben_rows, "A3", "C"), n(ben_rows, "A4", "C"), n(ben_rows, "A2", "C"), n(ben_rows, "A1", "C"), n(ben_rows, "A5a", "C")) == (21, 4, 17, 16, 8)
    assert sum("det" in p for p in papers) == 63 and not (set(det) | set(ben)) - set(entries)

    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(json.dumps({"components": components, "papers": papers,
                               "edges": edges},
                              ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    GLOBE.write_text(json.dumps(ball, separators=(",", ":")), encoding="utf-8")
    print(f"globe: {len(ball['dots'])} works, {len(ball['lines'])} lines")
    print(f"{len(papers)} works, {len(ids)} topics, connections: {dict(Counter(e['kind'] for e in edges))}")
    linked = {e[x] for e in edges for x in "ab"}
    print("unconnected:", [p["id"] for p in papers if p["id"] not in linked])
    print(f"{len(gen)} coded generation works, {len(det)} detectors, {len(ben)} benchmark papers")
    print("no link:", [p["id"] for p in papers if not p["link"]] or "-")
    print("no venue:", sum(not p["venue"] for p in papers))
    print("generation topics without traces:", [c["name"] for c in components[1]["categories"] if not c["what"]])


if __name__ == "__main__":
    main()
