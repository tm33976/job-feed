from jobfeed.feed import dedupe, fresher_feed, is_fresher, load, min_years, normalize_city

JOBS = load()


def test_every_city_spelling_maps_to_one_name():
    assert normalize_city("Delhi") == normalize_city(" new delhi ") == "New Delhi"
    assert normalize_city("GURGAON") == "Gurugram"
    assert normalize_city("navi  mumbai") == "Mumbai"
    assert normalize_city("remote") == "Remote"


def test_min_years_handles_every_experience_format_in_the_data():
    cases = {"Fresher": 0, "Freshers welcome": 0, "Internship": 0, "0 to 1 year": 0,
             "0-1 years": 0, "2+ years": 2, "3-5 years": 3, "Not mentioned": None}
    assert {e: min_years(e) for e in cases} == cases


def test_dedupe_keeps_different_openings_at_same_company_title_city():
    jobs = [{"company": "Orbit Retail", "title": "Backend Engineer", "city": "Delhi",
             "url": f"https://jobs.example.com/{n}"} for n in (65, 110, 195)]
    assert len(dedupe(jobs)) == 3


def test_dedupe_strips_only_tracking_params_from_links():
    base = {"company": "Acme Labs", "title": "Data Analyst", "city": "Bangalore"}
    jobs = [dict(base, url="https://x.com/job?id=1"),
            dict(base, city="Bengaluru", url="https://X.com/job/?utm_medium=mail&id=1#apply"),
            dict(base, url="https://x.com/job?id=2&gclid=abc")]
    assert [j["url"] for j in dedupe(jobs)] == ["https://x.com/job?id=1", "https://x.com/job?id=2&gclid=abc"]


def test_real_data_loses_only_the_25_tracking_copies():
    kept = dedupe(JOBS)
    assert len(JOBS) == 325 and len(kept) == 300
    assert not any("utm_" in j["url"] for j in kept)


def test_fresher_feed_has_every_fresher_post_exactly_once():
    expected = {j["url"].split("?")[0] for j in JOBS if is_fresher(j)}
    got = [j["url"].split("?")[0] for j in fresher_feed(JOBS)]
    assert len(got) == len(set(got)) and set(got) == expected
