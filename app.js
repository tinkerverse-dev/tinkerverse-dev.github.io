(() => {
  const searchInput = document.getElementById("search-input");
  const clearBtn = document.getElementById("clear-btn");
  const resultCount = document.getElementById("result-count");
  const emptyState = document.getElementById("empty-state");
  const domainBtns = Array.from(document.querySelectorAll("#domain-filters .filter-btn"));
  const langBtns = Array.from(document.querySelectorAll("#lang-filters .filter-btn"));
  const rows = Array.from(document.querySelectorAll("#repo-tbody .repo-row"));
  const tableWrap = document.querySelector(".table-wrap");

  if (!searchInput || rows.length === 0) return;

  let activeDomain = "all";
  let activeLang = "all";

  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    let visible = 0;

    for (const row of rows) {
      const domainOk = activeDomain === "all" || row.dataset.domain === activeDomain;
      const langOk = activeLang === "all" || row.dataset.lang === activeLang;
      const queryOk = !query || (row.dataset.search || "").includes(query);
      const show = domainOk && langOk && queryOk;
      row.hidden = !show;
      if (show) visible += 1;
    }

    resultCount.textContent = `Showing ${visible} of ${rows.length} repositories`;
    const hasFilter = activeDomain !== "all" || activeLang !== "all" || query.length > 0;
    clearBtn.hidden = !hasFilter;
    emptyState.hidden = visible > 0;
    tableWrap.hidden = visible === 0;
  }

  function setActive(group, target) {
    for (const btn of group) {
      const active = btn === target;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    }
  }

  for (const btn of domainBtns) {
    btn.addEventListener("click", () => {
      activeDomain = btn.dataset.domain || "all";
      setActive(domainBtns, btn);
      applyFilters();
    });
  }

  for (const btn of langBtns) {
    btn.addEventListener("click", () => {
      activeLang = btn.dataset.lang || "all";
      setActive(langBtns, btn);
      applyFilters();
    });
  }

  searchInput.addEventListener("input", applyFilters);

  clearBtn.addEventListener("click", () => {
    activeDomain = "all";
    activeLang = "all";
    searchInput.value = "";
    setActive(domainBtns, domainBtns[0]);
    setActive(langBtns, langBtns[0]);
    applyFilters();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement !== searchInput && event.target.tagName !== "INPUT" && event.target.tagName !== "TEXTAREA") {
      event.preventDefault();
      searchInput.focus();
    }
  });

  applyFilters();
})();
