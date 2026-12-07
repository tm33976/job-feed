const form = document.querySelector(".filters");
const searchBox = document.getElementById("q");
const clearSearchButton = document.getElementById("clear-search");
const chips = document.getElementById("chips");
const statusLine = document.getElementById("status");
const orderLabel = document.getElementById("order");
const list = document.getElementById("jobs");
const showMoreButton = document.getElementById("show-more");
const empty = document.getElementById("empty");
const allCitiesButton = document.getElementById("all-cities");
const resetSearchButton = document.getElementById("reset-search");
const chipTemplate = document.getElementById("city-chip");
const cardTemplate = document.getElementById("job-card");

// posted_on is a plain date (YYYY-MM-DD). Format it in UTC so it does not move by a day in other time zones.
const dateFormat = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
const PAGE_SIZE = 20;

let jobs = [];
let visibleCount = PAGE_SIZE;
const chipCounts = new Map();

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
  for (const city of ["", ...cities]) chips.append(makeChip(city));

  const params = new URLSearchParams(location.search);
  const wantedCity = (params.get("city") || "").toLowerCase();
  selectCity(cities.find((city) => city.toLowerCase() === wantedCity) || "");
  searchBox.value = params.get("q") || "";
  render();
}

function render() {
  const text = searchBox.value.trim();
  const query = text.toLowerCase();
  const city = form.elements.city.value;

  const found = jobs.filter((job) => !query || `${job.title} ${job.company}`.toLowerCase().includes(query));
  const shown = city ? found.filter((job) => job.city === city) : found;

  for (const [chipCity, countLabel] of chipCounts) {
    const count = chipCity ? found.filter((job) => job.city === chipCity).length : found.length;
    countLabel.textContent = count;
    countLabel.parentElement.classList.toggle("is-empty", count === 0);
  }

  list.replaceChildren(...shown.slice(0, visibleCount).map((job) => makeCard(job, query)));
  const left = shown.length - visibleCount;
  showMoreButton.hidden = left <= 0;
  showMoreButton.textContent = `Show more jobs (${left} left)`;
  statusLine.textContent = describe(shown.length, text, city);
  orderLabel.hidden = shown.length < 2;
  clearSearchButton.hidden = !text;

  empty.hidden = shown.length > 0;
  allCitiesButton.hidden = !city || found.length === 0;
  allCitiesButton.textContent = `Search all cities (${found.length})`;
  resetSearchButton.hidden = !text;

  saveToUrl(text, city);
}

function selectCity(city) {
  for (const input of chips.querySelectorAll("input")) input.checked = input.value === city;
  chips.querySelector(":checked").closest(".chip").scrollIntoView({ block: "nearest", inline: "nearest" });
}

function makeChip(city) {
  const chip = chipTemplate.content.firstElementChild.cloneNode(true);
  chip.querySelector("input").value = city;
  chip.querySelector(".chip-name").textContent = city || "All";
  chipCounts.set(city, chip.querySelector(".chip-count"));
  return chip;
}

function makeCard(job, query) {
  const card = cardTemplate.content.firstElementChild.cloneNode(true);
  highlight(card.querySelector(".title"), job.title, query);
  highlight(card.querySelector(".company"), job.company, query);
  card.querySelector(".city").textContent = job.city;
  card.querySelector(".experience").textContent = job.experience;
  const posted = card.querySelector(".posted");
  posted.dateTime = job.posted_on;
  posted.textContent = `Posted ${dateFormat.format(new Date(job.posted_on))}`;
  const apply = card.querySelector(".apply");
  apply.href = job.url;
  apply.setAttribute("aria-label", `Apply for ${job.title} at ${job.company} (opens in a new tab)`);
  return card;
}

function highlight(element, text, query) {
  const start = query ? text.toLowerCase().indexOf(query) : -1;
  if (start === -1) {
    element.textContent = text;
    return;
  }
  const mark = document.createElement("mark");
  mark.textContent = text.slice(start, start + query.length);
  element.replaceChildren(text.slice(0, start), mark, text.slice(start + query.length));
}

function describe(count, text, city) {
  const what = text ? ` for "${text}"` : "";
  const where = city ? ` in ${city}` : "";
  if (count === 0) return `No fresher jobs${what}${where}`;
  return `${count} fresher ${count === 1 ? "job" : "jobs"}${what}${where}`;
}

function saveToUrl(text, city) {
  const params = new URLSearchParams();
  if (city) params.set("city", city);
  if (text) params.set("q", text);
  const query = params.toString();
  history.replaceState(null, "", query ? `?${query}` : location.pathname);
}

function applyFilters() {
  visibleCount = PAGE_SIZE;
  render();
}

function clearSearch() {
  searchBox.value = "";
  applyFilters();
  searchBox.focus();
}

searchBox.addEventListener("input", applyFilters);
chips.addEventListener("change", applyFilters);
clearSearchButton.addEventListener("click", clearSearch);
resetSearchButton.addEventListener("click", clearSearch);
allCitiesButton.addEventListener("click", () => {
  selectCity("");
  applyFilters();
});
showMoreButton.addEventListener("click", () => {
  const firstNew = visibleCount;
  visibleCount += PAGE_SIZE;
  render();
  list.children[firstNew].querySelector(".apply").focus();
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchBox.blur();
});

start();
