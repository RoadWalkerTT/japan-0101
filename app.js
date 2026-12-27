const state = {
  day: "0101",
  kind: "全部",
  q: "",
  band: "全部"
};

const dayName = (id) => DAYS.find((d) => d.id === id);

function tone(text) {
  if (!text) return "unknown";
  if (text.startsWith("休") || text.includes("樓休")) return "shut";
  if (text.includes("未公布") || text.includes("未定") || text.includes("未核實")) return "unknown";
  return "open";
}

function readHash() {
  const params = new URLSearchParams(location.hash.replace(/^#/, ""));
  const day = params.get("d");
  if (DAYS.some((item) => item.id === day)) state.day = day;
}

function writeHash() {
  const next = `#d=${state.day}`;
  if (location.hash !== next) history.replaceState(null, "", next);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function renderCount() {
  const root = document.querySelector("#count");
  const target = new Date("2027-01-01T00:00:00+09:00");
  const tick = () => {
    const diff = target.getTime() - Date.now();
    root.replaceChildren();
    if (diff <= 0) {
      root.append(el("p", "count-live", "元旦已到。開門表由大晦日數到初四。"));
      return;
    }
    const total = Math.floor(diff / 1000);
    const parts = [
      ["日", Math.floor(total / 86400)],
      ["時", Math.floor((total % 86400) / 3600)],
      ["分", Math.floor((total % 3600) / 60)],
      ["秒", total % 60]
    ];
    const row = el("div", "count-row");
    parts.forEach(([label, value]) => {
      const cell = el("div", "count-cell");
      cell.append(el("b", null, String(value).padStart(2, "0")));
      cell.append(el("span", null, label));
      row.append(cell);
    });
    root.append(el("p", "count-kicker", "距離東京元旦"));
    root.append(row);
  };
  tick();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce) setInterval(tick, 1000);
}

function renderDays() {
  const root = document.querySelector("#days");
  root.replaceChildren();
  DAYS.forEach((day) => {
    const button = el("button", "day");
    button.type = "button";
    button.setAttribute("role", "tab");
    button.setAttribute("aria-selected", day.id === state.day ? "true" : "false");
    button.append(el("strong", null, day.label));
    button.append(el("span", null, `${day.week} · ${day.name}`));
    button.addEventListener("click", () => {
      state.day = day.id;
      writeHash();
      render();
    });
    root.append(button);
  });
  const current = dayName(state.day);
  document.querySelector("#dock-label").textContent = `${current.label} ${current.name}`;
}

function renderKinds() {
  const root = document.querySelector("#kinds");
  root.replaceChildren();
  KINDS.forEach((kind) => {
    const button = el("button", "chip");
    button.type = "button";
    button.textContent = kind;
    button.setAttribute("aria-pressed", kind === state.kind ? "true" : "false");
    button.addEventListener("click", () => {
      state.kind = kind;
      render();
    });
    root.append(button);
  });
}

function visibleVenues() {
  const query = state.q.trim();
  return VENUES.filter((venue) => {
    const kindOk = state.kind === "全部" || venue.kind === state.kind;
    const hay = `${venue.name}${venue.area}${venue.note}`;
    return kindOk && (!query || hay.includes(query));
  });
}

function renderVenues() {
  const list = document.querySelector("#venue-list");
  const wrap = document.querySelector("#table-wrap");
  const venues = visibleVenues();
  list.replaceChildren();
  wrap.replaceChildren();

  if (!venues.length) {
    list.append(el("p", "empty", "冇呢個結果。試下第二個種類，或者清走搜尋。"));
    return;
  }

  const current = dayName(state.day);
  venues.forEach((venue) => {
    const card = el("article", "venue");
    const head = el("div", "venue-head");
    const title = el("div", "venue-title");
    title.append(el("h3", null, venue.name));
    title.append(el("p", null, `${venue.area} · ${venue.kind} · ${venue.confidence}`));
    head.append(title);
    const hours = venue.hours[state.day];
    head.append(el("p", `stamp ${tone(hours)}`, hours));
    card.append(head);
    card.append(el("p", "venue-note", venue.note));
    const link = el("a", "text-link", "公告");
    link.href = venue.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    card.append(link);
    list.append(card);
  });

  const table = el("table", "hours");
  const caption = el("caption", null, `福岡營業 · 而家揀咗 ${current.label} ${current.name}`);
  table.append(caption);
  const thead = document.createElement("thead");
  const headRow = document.createElement("tr");
  headRow.append(el("th", null, "地方"));
  DAYS.forEach((day) => {
    const cell = el("th", day.id === state.day ? "is-day" : "", `${day.label} ${day.name}`);
    cell.scope = "col";
    headRow.append(cell);
  });
  thead.append(headRow);
  table.append(thead);
  const tbody = document.createElement("tbody");
  venues.forEach((venue) => {
    const row = document.createElement("tr");
    const name = el("th", null, venue.name);
    name.scope = "row";
    row.append(name);
    DAYS.forEach((day) => {
      const text = venue.hours[day.id];
      const cell = el("td", `${tone(text)}${day.id === state.day ? " is-day" : ""}`, text);
      row.append(cell);
    });
    tbody.append(row);
  });
  table.append(tbody);
  wrap.append(table);
}

function renderPlans() {
  const root = document.querySelector("#plans");
  if (root.childElementCount) return;
  PLANS.forEach((plan) => {
    const card = el("article", "plan");
    card.append(el("p", "plan-day", plan.day));
    card.append(el("h3", null, plan.title));
    const list = el("ol");
    plan.steps.forEach((step) => list.append(el("li", null, step)));
    card.append(list);
    root.append(card);
  });
}

function renderCityFilters() {
  const root = document.querySelector("#city-filters");
  root.replaceChildren();
  ["全部", "元旦有直飛", "元旦當日無直飛", "季節線"].forEach((band) => {
    const button = el("button", "chip");
    button.type = "button";
    button.textContent = band;
    button.setAttribute("aria-pressed", band === state.band ? "true" : "false");
    button.addEventListener("click", () => {
      state.band = band;
      renderCities();
      renderCityFilters();
    });
    root.append(button);
  });
}

function renderCities() {
  const root = document.querySelector("#city-list");
  root.replaceChildren();
  const cities = CITIES.filter((city) => state.band === "全部" || city.band === state.band);
  const board = el("div", "board");
  board.append(el("p", "board-title", "由香港起飛"));
  cities.forEach((city) => {
    const row = el("a", "board-row");
    row.href = `#city-${city.id}`;
    row.append(el("span", "board-code", city.airport));
    row.append(el("span", "board-name", city.name));
    row.append(el("span", "board-flight", city.flight));
    row.append(el("span", `pill ${city.band === "元旦有直飛" ? "open" : "shut"}`, city.band === "季節線" ? "季節" : city.band === "元旦當日無直飛" ? "1/1無班" : city.freq));
    board.append(row);
  });
  root.append(board);

  cities.forEach((city) => {
    const card = el("article", "city");
    card.id = `city-${city.id}`;
    const head = el("header", "city-head");
    const titles = el("div");
    titles.append(el("p", "city-region", `${city.region} · ${city.airport}`));
    titles.append(el("h3", null, city.name));
    head.append(titles);
    head.append(el("p", `pill ${city.band === "元旦有直飛" ? "open" : "shut"}`, city.band));
    card.append(head);
    card.append(el("p", "city-body", city.body));
    const facts = el("dl", "facts");
    [
      ["航空", city.airlines],
      ["飛行", city.flight],
      ["元旦買嘢", city.shop],
      ["初賣", city.hatsuuri],
      ["初詣", city.shrine]
    ].forEach(([key, value]) => {
      facts.append(el("dt", null, key));
      facts.append(el("dd", null, value));
    });
    card.append(facts);
    const list = el("ul", "points");
    city.points.forEach((point) => list.append(el("li", null, point)));
    card.append(list);
    if (city.id === "fukuoka") {
      const link = el("a", "text-link", "返去福岡開門表");
      link.href = "#board";
      card.append(link);
    }
    root.append(card);
  });
}

function renderSources() {
  const root = document.querySelector("#source-list");
  if (root.childElementCount) return;
  SOURCES.forEach((source) => {
    const item = el("li");
    const link = el("a", null, source.name);
    link.href = source.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    item.append(link);
    root.append(item);
  });
}

function render() {
  renderDays();
  renderKinds();
  renderVenues();
  renderPlans();
  renderCityFilters();
  renderCities();
  renderSources();
}

document.querySelector("#q").addEventListener("input", (event) => {
  state.q = event.target.value;
  renderVenues();
});

readHash();
renderCount();
render();
window.addEventListener("hashchange", () => {
  const before = state.day;
  readHash();
  if (before !== state.day) render();
});
