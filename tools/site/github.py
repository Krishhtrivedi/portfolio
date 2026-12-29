"""Refreshes kt/github.json, the saved copy shown until live GitHub numbers load.

    python tools/site/github.py
"""
import datetime, json, pathlib, urllib.request
USER = "Krishhtrivedi"
def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "portfolio-build"}), timeout=30))
repos = [r for r in get(f"https://api.github.com/users/{USER}/repos?per_page=100&sort=pushed") if not r["fork"]]
c = get(f"https://github-contributions-api.jogruber.de/v4/{USER}?y=last"); days = c["contributions"]
out = {"date": datetime.date.today().isoformat(), "public_repos": get(f"https://api.github.com/users/{USER}")["public_repos"], "contributions": c["total"]["lastYear"], "start": days[0]["date"], "levels": "".join(str(d["level"]) for d in days), "repos": [{"name": r["name"], "language": r["language"]} for r in repos[:4]]}
(pathlib.Path(__file__).resolve().parents[2] / "kt/github.json").write_text(json.dumps(out) + "\n", encoding="utf-8", newline="\n")
print({k: v for k, v in out.items() if k != "levels"}, len(out["levels"]))
