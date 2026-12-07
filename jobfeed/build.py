"""Write public/feed.json for the web page: the cleaned fresher feed, newest first."""
import json
from pathlib import Path

from jobfeed.feed import fresher_feed, load

OUT_FILE = Path(__file__).resolve().parent.parent / "public" / "feed.json"

def page_feed():
    return sorted(fresher_feed(load()), key=lambda j: j["posted_on"], reverse=True)

if __name__ == "__main__":
    jobs = page_feed()
    OUT_FILE.parent.mkdir(exist_ok=True)
    OUT_FILE.write_text(json.dumps(jobs, indent=1) + "\n", encoding="utf-8", newline="\n")
    print(f"Wrote {len(jobs)} jobs to {OUT_FILE}")
