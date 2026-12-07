import json

from jobfeed.build import OUT_FILE, page_feed


def test_page_data_matches_the_python_feed():
    assert json.loads(OUT_FILE.read_text(encoding="utf-8")) == page_feed(), \
        "public/feed.json is out of date: run python -m jobfeed.build"
