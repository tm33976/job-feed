const searchBox = document.getElementById("q");
const citySelect = document.getElementById("city");
const statusLine = document.getElementById("status");
const list = document.getElementById("jobs");
const clearButton = document.getElementById("clear");
const cardTemplate = document.getElementById("job-card");

// posted_on is a plain date (YYYY-MM-DD). Format it in UTC so it does not move by a day in other time zones.
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });

let jobs = [];

async function start() {
  try {
    const response = await fetch("feed.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    jobs = await response.json();
  } catch {
    statusLine.textContent = "Could not load jobs. Please refresh the page.";
    return;
  }

  const cities = [...new Set(jobs.map((job) => job.city))].sort();
  for (const city of cities) citySelect.add(new Option(city, city));

  const params = new URLSearchParams(location.search);
  const wantedCity = (params.get("city") || "").toLowerCase();
  citySelect.value = cities.find((city) => city.toLowerCase() === wantedCity) || "";
  searchBox.value = params.get("q") || "";
  render();
}

function render() {
  const text = searchBox.value.trim();
  const query = text.toLowerCase();
  const city = citySelect.value;

  const matches = jobs.filter((job) =>
    (!city || job.city === city) &&
    (!query || `${job.title} ${job.company}`.toLowerCase().includes(query))
  );

  list.replaceChildren(...matches.map(makeCard));
  statusLine.textContent = describe(matches.length, text, city);
  clearButton.hidden = !text && !city;
  saveToUrl(text, city);
}

function makeCard(job) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  card.querySelector(".title").textContent = job.title;
  card.querySelector(".company").textContent = job.company;
  card.querySelector(".city").textContent = job.city;
  card.querySelector(".experience").textContent = job.experience;
  const posted = card.querySelector(".posted");
  posted.dateTime = job.posted_on;
  posted.textContent = `Posted ${dateFormat.format(new Date(job.posted_on))}`;
  const apply = card.querySelector(".apply");
  apply.href = job.url;
  apply.setAttribute("aria-label", `Apply for ${job.title} at ${job.company}`);
  return card;
}

function describe(count, text, city) {
  const what = text ? ` for "${text}"` : "";
  const where = city ? ` in ${city}` : "";
  if (count === 0) return `No fresher jobs${what}${where}. Try another city or a shorter word.`;
  return `${count} fresher ${count === 1 ? "job" : "jobs"}${what}${where}`;
}

function saveToUrl(text, city) {
  const params = new URLSearchParams();
  if (city) params.set("city", city);
  if (text) params.set("q", text);
  const query = params.toString();
  history.replaceState(null, "", query ? `?${query}` : location.pathname);
}

searchBox.addEventListener("input", render);
citySelect.addEventListener("change", render);
clearButton.addEventListener("click", () => {
  searchBox.value = "";
  citySelect.value = "";
  render();
  searchBox.focus();
});
document.querySelector(".filters").addEventListener("submit", (event) => event.preventDefault());

start();
