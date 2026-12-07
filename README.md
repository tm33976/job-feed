# job-feed-starter (practice repo for a hiring task)

A small Python job feed. `jobfeed/feed.py` cleans `data/jobs.json` (325 fictional posts) into a fresher-only feed.
Run the tests: `pip install pytest && pytest -q`. The three starter tests used to fail; they now pass unedited. See `NOTES.md` for what broke.

## Frontend track: the fresher feed page

Live: https://job-feed-mu.vercel.app

- One mobile-first page in `public/`: plain HTML, CSS and JavaScript, with no build step and no libraries.
- City buttons that show how many jobs match, and a search box (role or company) that highlights matches.
  The filters are saved in the link, so https://job-feed-mu.vercel.app/?city=Pune&q=analyst opens with them filled in.
- It shows 20 jobs at a time; "Show more" loads the next 20.
- When nothing matches, the page offers "Search all cities" or "Clear search" instead of a blank list.
- The page reads `public/feed.json`. The fixed Python code writes that file, so the cleaning rules live only in Python.
  After changing the Python code or the data, run `python -m jobfeed.build`. A test fails if the file is out of date.

Run it locally: `python -m http.server -d public 8000`, then open http://localhost:8000
