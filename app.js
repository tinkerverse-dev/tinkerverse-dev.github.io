(() => {
  const catalogEl = document.getElementById("catalog-data");
  const layersEl = document.getElementById("layers-data");
  if (!catalogEl || !layersEl) return;

  const catalog = JSON.parse(catalogEl.textContent || "[]");
  const layers = JSON.parse(layersEl.textContent || "[]");
  const byName = new Map(catalog.map((item) => [item.name, item]));

  const stackButtons = Array.from(document.querySelectorAll("#stack-list .stack-row"));
  const stackBlurb = document.getElementById("stack-preview-blurb");
  const stackRepos = document.getElementById("stack-preview-repos");
  const stackFilterBtn = document.getElementById("stack-filter-btn");

  const flagshipTabs = Array.from(document.querySelectorAll("#flagship-rail .flagship-tab"));
  const fpPanel = document.getElementById("flagship-panel");
  const fpName = document.getElementById("fp-name");
  const fpLang = document.getElementById("fp-lang");
  const fpDomain = document.getElementById("fp-domain");
  const fpRelease = document.getElementById("fp-release");
  const fpDesc = document.getElementById("fp-desc");
  const fpTopics = document.getElementById("fp-topics");
  const fpCiLink = document.getElementById("fp-ci-link");
  const fpCiBadge = document.getElementById("fp-ci-badge");
  const fpClone = document.getElementById("fp-clone");
  const fpCopyBtn = document.getElementById("fp-copy-btn");
  const fpRepoLink = document.getElementById("fp-repo-link");
  const fpReleaseLink = document.getElementById("fp-release-link");

  const searchInput = document.getElementById("search-input");
  const clearBtn = document.getElementById("clear-btn");
  const sortSelect = document.getElementById("sort-select");
  const viewBtns = Array.from(document.querySelectorAll(".view-btn"));
  const domainBtns = Array.from(document.querySelectorAll("#domain-filters .chip"));
  const langBtns = Array.from(document.querySelectorAll("#lang-filters .chip"));
  const langBarBtns = Array.from(document.querySelectorAll("#lang-bars .lang-bar-row"));
  const repoList = document.getElementById("repo-list");
  const repoItems = Array.from(document.querySelectorAll("#repo-list .repo-item"));
  const resultCount = document.getElementById("result-count");
  const emptyState = document.getElementById("empty-state");

  const dialog = document.getElementById("inspector-dialog");
  const dlgTitle = document.getElementById("dlg-title");
  const dlgLang = document.getElementById("dlg-lang");
  const dlgDomain = document.getElementById("dlg-domain");
  const dlgRelease = document.getElementById("dlg-release");
  const dlgDesc = document.getElementById("dlg-desc");
  const dlgTopics = document.getElementById("dlg-topics");
  const dlgCiLink = document.getElementById("dlg-ci-link");
  const dlgCiBadge = document.getElementById("dlg-ci-badge");
  const dlgClone = document.getElementById("dlg-clone");
  const dlgCopyBtn = document.getElementById("dlg-copy-btn");
  const dlgRepoLink = document.getElementById("dlg-repo-link");
  const dlgReleaseLink = document.getElementById("dlg-release-link");
  const dlgCloseBtn = document.getElementById("dlg-close-btn");
  const dlgPrevBtn = document.getElementById("dlg-prev-btn");
  const dlgNextBtn = document.getElementById("dlg-next-btn");
  const dlgPos = document.getElementById("dlg-pos");

  const navRollBtn = document.getElementById("nav-roll-btn");
  const heroRollBtn = document.getElementById("hero-roll-btn");

  let activeDomain = "all";
  let activeLang = "all";
  let activeSort = "domain";
  let visibleNames = catalog.map((r) => r.name);
  let activeInspectIdx = 0;

  function safeGithubUrl(raw) {
    try {
      const parsed = new URL(String(raw || ""), "https://github.com");
      if (
        parsed.protocol === "https:" &&
        parsed.hostname === "github.com" &&
        parsed.pathname.startsWith("/tinkerverse-dev/")
      ) {
        return parsed.href;
      }
    } catch (_err) {
      // fall through to safe org URL
    }
    return "https://github.com/tinkerverse-dev";
  }

  function renderTopics(container, topics) {
    container.textContent = "";
    for (const topic of topics) {
      const span = document.createElement("span");
      span.className = "topic-tag";
      span.textContent = topic;
      container.appendChild(span);
    }
  }

  function copyWithFeedback(text, btn) {
    const original = btn.textContent;
    const markDone = () => {
      btn.textContent = "Copied";
      window.setTimeout(() => {
        btn.textContent = original;
      }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markDone).catch(() => fallbackCopy(text, markDone));
    } else {
      fallbackCopy(text, markDone);
    }
  }

  function fallbackCopy(text, done) {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      done();
    } catch (_err) {
      // ignore if clipboard blocked
    }
    document.body.removeChild(area);
  }

  function selectLayer(idx) {
    const layer = layers[idx];
    if (!layer) return;
    for (const btn of stackButtons) {
      const isSel = Number(btn.dataset.layerIdx) === idx;
      btn.classList.toggle("is-selected", isSel);
      btn.setAttribute("aria-pressed", isSel ? "true" : "false");
    }
    stackBlurb.textContent = layer.blurb;
    stackFilterBtn.dataset.domain = layer.domain;
    stackRepos.textContent = "";
    for (const repo of catalog) {
      if (repo.domain !== layer.domain) continue;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "mini-repo-btn";
      b.textContent = repo.name;
      b.addEventListener("click", () => openInspector(repo.name));
      stackRepos.appendChild(b);
    }
  }

  for (const btn of stackButtons) {
    btn.addEventListener("click", () => selectLayer(Number(btn.dataset.layerIdx)));
  }

  stackFilterBtn.addEventListener("click", () => {
    activeDomain = stackFilterBtn.dataset.domain || "all";
    activeLang = "all";
    searchInput.value = "";
    syncChipState(domainBtns, "domain", activeDomain);
    syncChipState(langBtns, "lang", activeLang);
    applyFilters();
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });

  function selectFlagship(name) {
    const item = byName.get(name);
    if (!item) return;
    for (const tab of flagshipTabs) {
      const active = tab.dataset.repo === name;
      tab.classList.toggle("is-selected", active);
      tab.setAttribute("aria-selected", active ? "true" : "false");
      if (active) {
        fpPanel.setAttribute("aria-labelledby", tab.id);
      }
    }
    fpName.textContent = item.name;
    fpLang.textContent = item.language;
    fpDomain.textContent = item.domain;
    fpRelease.textContent = item.release;
    fpDesc.textContent = item.description;
    renderTopics(fpTopics, item.topics);
    fpCiLink.href = safeGithubUrl(item.ci_url);
    fpCiBadge.src = safeGithubUrl(item.badge);
    const cmd = `git clone ${item.cloneUrl}`;
    fpClone.textContent = cmd;
    fpCopyBtn.dataset.copy = cmd;
    fpRepoLink.href = safeGithubUrl(item.url);
    fpReleaseLink.href = safeGithubUrl(item.releaseUrl);
  }

  for (const tab of flagshipTabs) {
    tab.addEventListener("click", () => selectFlagship(tab.dataset.repo));
  }

  fpCopyBtn.addEventListener("click", () => {
    copyWithFeedback(fpCopyBtn.dataset.copy || fpClone.textContent, fpCopyBtn);
  });

  function syncChipState(group, attr, value) {
    for (const btn of group) {
      const match = btn.dataset[attr] === value;
      btn.classList.toggle("is-active", match);
      btn.setAttribute("aria-pressed", match ? "true" : "false");
    }
  }

  function applyFilters() {
    const query = searchInput.value.trim().toLowerCase();
    const sorted = [...repoItems].sort((a, b) => {
      if (activeSort === "name") {
        return a.dataset.name.localeCompare(b.dataset.name);
      }
      if (activeSort === "lang") {
        const cmp = a.dataset.lang.localeCompare(b.dataset.lang);
        return cmp !== 0 ? cmp : a.dataset.name.localeCompare(b.dataset.name);
      }
      return Number(a.dataset.idx) - Number(b.dataset.idx);
    });

    visibleNames = [];
    for (const el of sorted) {
      repoList.appendChild(el);
      const dOk = activeDomain === "all" || el.dataset.domain === activeDomain;
      const lOk = activeLang === "all" || el.dataset.lang === activeLang;
      const qOk = !query || (el.dataset.search || "").includes(query);
      const show = dOk && lOk && qOk;
      el.hidden = !show;
      if (show) {
        visibleNames.push(el.dataset.name);
      }
    }

    resultCount.textContent = `Showing ${visibleNames.length} of ${repoItems.length}`;
    const hasFilter = activeDomain !== "all" || activeLang !== "all" || query.length > 0 || activeSort !== "domain";
    clearBtn.disabled = !hasFilter;
    emptyState.hidden = visibleNames.length > 0;
    repoList.hidden = visibleNames.length === 0;
  }

  for (const btn of domainBtns) {
    btn.addEventListener("click", () => {
      activeDomain = btn.dataset.domain || "all";
      syncChipState(domainBtns, "domain", activeDomain);
      applyFilters();
    });
  }

  for (const btn of langBtns) {
    btn.addEventListener("click", () => {
      activeLang = btn.dataset.lang || "all";
      syncChipState(langBtns, "lang", activeLang);
      applyFilters();
    });
  }

  for (const bar of langBarBtns) {
    bar.addEventListener("click", () => {
      activeDomain = "all";
      activeLang = bar.dataset.jumpLang || "all";
      searchInput.value = "";
      syncChipState(domainBtns, "domain", activeDomain);
      syncChipState(langBtns, "lang", activeLang);
      applyFilters();
      document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
    });
  }

  searchInput.addEventListener("input", applyFilters);

  sortSelect.addEventListener("change", () => {
    activeSort = sortSelect.value;
    applyFilters();
  });

  clearBtn.addEventListener("click", () => {
    activeDomain = "all";
    activeLang = "all";
    activeSort = "domain";
    sortSelect.value = "domain";
    searchInput.value = "";
    syncChipState(domainBtns, "domain", "all");
    syncChipState(langBtns, "lang", "all");
    applyFilters();
  });

  for (const vb of viewBtns) {
    vb.addEventListener("click", () => {
      const mode = vb.dataset.view;
      for (const b of viewBtns) {
        const active = b === vb;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      }
      repoList.classList.toggle("is-cards", mode === "cards");
      repoList.classList.toggle("is-list", mode !== "cards");
    });
  }

  function populateInspector(name) {
    const item = byName.get(name);
    if (!item) return;
    const pool = visibleNames.includes(name) ? visibleNames : catalog.map((r) => r.name);
    activeInspectIdx = Math.max(0, pool.indexOf(name));
    dlgTitle.textContent = item.name;
    dlgLang.textContent = item.language;
    dlgDomain.textContent = item.domain;
    dlgRelease.textContent = item.release;
    dlgDesc.textContent = item.description;
    renderTopics(dlgTopics, item.topics);
    dlgCiLink.href = safeGithubUrl(item.ci_url);
    dlgCiBadge.src = safeGithubUrl(item.badge);
    dlgCiBadge.hidden = false;
    const cmd = `git clone ${item.cloneUrl}`;
    dlgClone.textContent = cmd;
    dlgCopyBtn.dataset.copy = cmd;
    dlgRepoLink.href = safeGithubUrl(item.url);
    dlgReleaseLink.href = safeGithubUrl(item.releaseUrl);
    dlgPos.textContent = `${activeInspectIdx + 1} / ${pool.length}`;
  }

  function openInspector(name) {
    populateInspector(name);
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
  }

  function stepInspector(delta) {
    const pool = visibleNames.length > 0 && visibleNames.includes(dlgTitle.textContent)
      ? visibleNames
      : catalog.map((r) => r.name);
    const nextIdx = (activeInspectIdx + delta + pool.length) % pool.length;
    populateInspector(pool[nextIdx]);
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-inspect]");
    if (target) {
      openInspector(target.dataset.inspect);
    }
  });

  dlgCloseBtn.addEventListener("click", () => dialog.close());
  dlgPrevBtn.addEventListener("click", () => stepInspector(-1));
  dlgNextBtn.addEventListener("click", () => stepInspector(1));
  dlgCopyBtn.addEventListener("click", () => {
    copyWithFeedback(dlgCopyBtn.dataset.copy || dlgClone.textContent, dlgCopyBtn);
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  function rollRandomRepo() {
    const pool = visibleNames.length > 0 ? visibleNames : catalog.map((r) => r.name);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    openInspector(pick);
  }

  navRollBtn.addEventListener("click", rollRandomRepo);
  heroRollBtn.addEventListener("click", rollRandomRepo);

  document.addEventListener("keydown", (event) => {
    const tag = event.target && event.target.tagName;
    const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
    if (dialog.open) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepInspector(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepInspector(1);
      }
      return;
    }
    if (event.key === "/" && !typing) {
      event.preventDefault();
      searchInput.focus();
    } else if ((event.key === "r" || event.key === "R") && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      rollRandomRepo();
    }
  });

  applyFilters();
})();
