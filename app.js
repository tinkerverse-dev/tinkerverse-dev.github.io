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
    clearUrlParams();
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

  function clearUrlParams(onlyRepo = false) {
    if (!window.history || !window.history.replaceState) return;
    const params = new URLSearchParams(window.location.search);
    if (onlyRepo) {
      if (!params.has("repo")) return;
      params.delete("repo");
    } else {
      params.delete("repo");
      params.delete("lang");
      params.delete("domain");
      params.delete("q");
    }
    const nextQuery = params.toString();
    const nextUrl = window.location.pathname + (nextQuery ? `?${nextQuery}` : "") + window.location.hash;
    window.history.replaceState(null, "", nextUrl);
  }

  function applyInitialDeepLinks() {
    const params = new URLSearchParams(window.location.search);
    const repoParam = params.get("repo");
    const langParam = params.get("lang");
    const domainParam = params.get("domain");
    const queryParam = params.get("q");

    let shouldScrollCatalog = false;
    if (domainParam) {
      const matchDomain = domainBtns.find(
        (b) => b.dataset.domain === domainParam || b.textContent === domainParam
      );
      if (matchDomain) {
        activeDomain = matchDomain.dataset.domain || "all";
        syncChipState(domainBtns, "domain", activeDomain);
        shouldScrollCatalog = true;
      }
    }
    if (langParam) {
      const matchLang = langBtns.find((b) => b.dataset.lang === langParam);
      if (matchLang) {
        activeLang = matchLang.dataset.lang || "all";
        syncChipState(langBtns, "lang", activeLang);
        shouldScrollCatalog = true;
      }
    }
    if (queryParam) {
      searchInput.value = queryParam.slice(0, 80);
      shouldScrollCatalog = true;
    }

    applyFilters();

    if (repoParam && byName.has(repoParam)) {
      openInspector(repoParam);
    } else if (shouldScrollCatalog) {
      const catEl = document.getElementById("catalog");
      if (catEl) catEl.scrollIntoView({ behavior: "smooth" });
    }
  }

  dialog.addEventListener("close", () => {
    clearUrlParams(true);
  });

  applyInitialDeepLinks();

  // Interactive Octilinear Circuit-Bus Background Canvas
  (function initCircuitCanvas() {
    const canvas = document.getElementById("bg-canvas");
    const toggleBtn = document.getElementById("motion-toggle");
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceQuery = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
    let fxEnabled = !(reduceQuery && reduceQuery.matches);
    let rafId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cols = 0;
    let rows = 0;
    const CELL = 48;

    const traces = [];
    const pads = [];
    const packets = [];
    const ripples = [];
    let rippleFlip = false;
    const pointer = { x: -9999, y: -9999, active: false };

    const COLOR_TRACE = "rgba(116, 92, 134, 0.24)";
    const COLOR_TRACE_LIT = "rgba(210, 245, 78, 0.42)";
    const COLOR_PAD = "rgba(140, 114, 158, 0.28)";
    const COLOR_EMBER = "rgba(245, 108, 42, ";
    const COLOR_ACID = "rgba(214, 248, 72, ";

    function seedRand(seed) {
      let s = seed >>> 0;
      return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
      };
    }

    function buildLattice() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.ceil(width / CELL) + 1;
      rows = Math.ceil(height / CELL) + 1;

      traces.length = 0;
      pads.length = 0;
      packets.length = 0;

      const rng = seedRand(cols * 9973 + rows * 3137 + 42);
      const padSet = new Set();

      const traceCount = Math.max(18, Math.min(44, Math.floor((cols * rows) / 14)));
      for (let t = 0; t < traceCount; t += 1) {
        let cx = Math.floor(rng() * cols);
        let cy = Math.floor(rng() * rows);
        const pts = [{ x: cx * CELL, y: cy * CELL }];
        padSet.add(`${cx},${cy}`);
        const segs = 3 + Math.floor(rng() * 5);
        let dir = Math.floor(rng() * 4);
        for (let s = 0; s < segs; s += 1) {
          const steps = 1 + Math.floor(rng() * 3);
          const diag = rng() < 0.28;
          let dx = 0;
          let dy = 0;
          if (diag) {
            dx = rng() < 0.5 ? steps : -steps;
            dy = rng() < 0.5 ? steps : -steps;
          } else if (dir === 0) {
            dx = steps;
          } else if (dir === 1) {
            dy = steps;
          } else if (dir === 2) {
            dx = -steps;
          } else {
            dy = -steps;
          }
          cx = Math.max(0, Math.min(cols - 1, cx + dx));
          cy = Math.max(0, Math.min(rows - 1, cy + dy));
          const prev = pts[pts.length - 1];
          const nx = cx * CELL;
          const ny = cy * CELL;
          if (nx !== prev.x || ny !== prev.y) {
            pts.push({ x: nx, y: ny });
            padSet.add(`${cx},${cy}`);
          }
          dir = (dir + (rng() < 0.5 ? 1 : 3)) % 4;
        }
        if (pts.length >= 2) {
          const lengths = [];
          let total = 0;
          for (let i = 1; i < pts.length; i += 1) {
            const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
            lengths.push(len);
            total += len;
          }
          if (total >= CELL) {
            traces.push({
              pts,
              lengths,
              total,
              tone: t % 2 === 0 ? "ember" : "acid",
            });
          }
        }
      }

      for (const key of padSet) {
        const parts = key.split(",");
        pads.push({ x: Number(parts[0]) * CELL, y: Number(parts[1]) * CELL });
      }

      const packetCount = Math.min(traces.length, 28);
      for (let i = 0; i < packetCount; i += 1) {
        const tr = traces[i];
        packets.push({
          traceIdx: i,
          dist: rng() * tr.total,
          speed: 38 + rng() * 54,
          dir: rng() < 0.5 ? 1 : -1,
          tone: tr.tone,
        });
      }
    }

    function pointAt(trace, dist) {
      let rem = Math.max(0, Math.min(trace.total, dist));
      for (let i = 0; i < trace.lengths.length; i += 1) {
        const len = trace.lengths[i];
        if (rem <= len || i === trace.lengths.length - 1) {
          const frac = len > 0 ? rem / len : 0;
          const a = trace.pts[i];
          const b = trace.pts[i + 1];
          return { x: a.x + (b.x - a.x) * frac, y: a.y + (b.y - a.y) * frac };
        }
        rem -= len;
      }
      return trace.pts[0];
    }

    function emitRipple(x, y) {
      if (!fxEnabled) return;
      rippleFlip = !rippleFlip;
      ripples.push({
        x,
        y,
        r: 6,
        maxR: 180 + Math.random() * 80,
        alpha: 0.72,
        tone: rippleFlip ? "ember" : "acid",
      });
      if (ripples.length > 6) {
        ripples.shift();
      }
    }

    function drawFrame(dt) {
      ctx.clearRect(0, 0, width, height);

      // Subtle structural coordinate dots
      ctx.fillStyle = "rgba(155, 130, 175, 0.14)";
      for (let gx = 0; gx < width; gx += CELL) {
        for (let gy = 0; gy < height; gy += CELL) {
          ctx.fillRect(gx - 1, gy - 1, 2, 2);
        }
      }

      // Octilinear PCB traces
      ctx.lineCap = "square";
      ctx.lineJoin = "miter";
      for (let i = 0; i < traces.length; i += 1) {
        const tr = traces[i];
        ctx.beginPath();
        ctx.moveTo(tr.pts[0].x, tr.pts[0].y);
        for (let k = 1; k < tr.pts.length; k += 1) {
          ctx.lineTo(tr.pts[k].x, tr.pts[k].y);
        }
        let lit = false;
        if (pointer.active) {
          for (let k = 0; k < tr.pts.length; k += 1) {
            if (Math.hypot(tr.pts[k].x - pointer.x, tr.pts[k].y - pointer.y) < 130) {
              lit = true;
              break;
            }
          }
        }
        ctx.lineWidth = lit ? 2 : 1.25;
        ctx.strokeStyle = lit ? COLOR_TRACE_LIT : COLOR_TRACE;
        ctx.stroke();
      }

      // Solder-pad junction nodes
      for (let i = 0; i < pads.length; i += 1) {
        const pad = pads[i];
        const near = pointer.active ? Math.hypot(pad.x - pointer.x, pad.y - pointer.y) : 9999;
        if (near < 150) {
          const k = 1 - near / 150;
          ctx.fillStyle = COLOR_ACID + (0.28 + k * 0.52).toFixed(2) + ")";
          ctx.fillRect(pad.x - 4, pad.y - 4, 8, 8);
          ctx.fillStyle = "#19101f";
          ctx.fillRect(pad.x - 1.5, pad.y - 1.5, 3, 3);
        } else {
          ctx.fillStyle = COLOR_PAD;
          ctx.fillRect(pad.x - 2.5, pad.y - 2.5, 5, 5);
        }
      }

      // Pointer orthogonal crosshair resonance
      if (pointer.active) {
        const snapX = Math.round(pointer.x / CELL) * CELL;
        const snapY = Math.round(pointer.y / CELL) * CELL;
        ctx.strokeStyle = "rgba(245, 108, 42, 0.28)";
        ctx.lineWidth = 1;
        ctx.strokeRect(snapX - 10, snapY - 10, 20, 20);
        ctx.beginPath();
        ctx.moveTo(snapX - 24, snapY);
        ctx.lineTo(snapX - 10, snapY);
        ctx.moveTo(snapX + 10, snapY);
        ctx.lineTo(snapX + 24, snapY);
        ctx.moveTo(snapX, snapY - 24);
        ctx.lineTo(snapX, snapY - 10);
        ctx.moveTo(snapX, snapY + 10);
        ctx.lineTo(snapX, snapY + 24);
        ctx.stroke();
      }

      // Traveling signal packets with crisp trails
      for (let i = 0; i < packets.length; i += 1) {
        const pk = packets[i];
        const tr = traces[pk.traceIdx];
        if (!tr) continue;
        if (dt > 0) {
          pk.dist += pk.speed * pk.dir * dt;
          if (pk.dist > tr.total) {
            pk.dist = tr.total;
            pk.dir = -1;
          } else if (pk.dist < 0) {
            pk.dist = 0;
            pk.dir = 1;
          }
        }
        const prefix = pk.tone === "ember" ? COLOR_EMBER : COLOR_ACID;
        for (let tail = 4; tail >= 1; tail -= 1) {
          const tp = pointAt(tr, pk.dist - pk.dir * tail * 9);
          const alpha = ((5 - tail) / 5) * 0.38;
          ctx.fillStyle = prefix + alpha.toFixed(2) + ")";
          ctx.fillRect(tp.x - 2, tp.y - 2, 4, 4);
        }
        const head = pointAt(tr, pk.dist);
        ctx.fillStyle = prefix + "0.9)";
        ctx.fillRect(head.x - 3, head.y - 3, 6, 6);
      }

      // Expanding square signal ripples from clicks / interactions
      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        if (dt > 0) {
          rp.r += 220 * dt;
          rp.alpha -= 1.05 * dt;
        }
        if (rp.alpha <= 0 || rp.r >= rp.maxR) {
          ripples.splice(i, 1);
          continue;
        }
        const prefix = rp.tone === "ember" ? COLOR_EMBER : COLOR_ACID;
        ctx.strokeStyle = prefix + rp.alpha.toFixed(2) + ")";
        ctx.lineWidth = 2;
        ctx.strokeRect(rp.x - rp.r, rp.y - rp.r, rp.r * 2, rp.r * 2);
        if (rp.r > 28) {
          const inner = rp.r - 18;
          ctx.strokeStyle = prefix + (rp.alpha * 0.45).toFixed(2) + ")";
          ctx.lineWidth = 1;
          ctx.strokeRect(rp.x - inner, rp.y - inner, inner * 2, inner * 2);
        }
      }
    }

    let lastTs = 0;
    function tick(ts) {
      if (!fxEnabled || document.hidden) {
        rafId = 0;
        return;
      }
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      drawFrame(dt);
      rafId = window.requestAnimationFrame(tick);
    }

    function syncToggleUi() {
      if (!toggleBtn) return;
      toggleBtn.setAttribute("aria-pressed", fxEnabled ? "true" : "false");
      toggleBtn.textContent = fxEnabled ? "FX: On" : "FX: Off";
    }

    function startLoop() {
      if (!fxEnabled || document.hidden || rafId) return;
      lastTs = 0;
      rafId = window.requestAnimationFrame(tick);
    }

    function stopLoop() {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    buildLattice();
    drawFrame(0);
    syncToggleUi();
    startLoop();

    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => {
        fxEnabled = !fxEnabled;
        syncToggleUi();
        if (fxEnabled) {
          emitRipple(width * 0.5, height * 0.4);
          startLoop();
        } else {
          stopLoop();
          ripples.length = 0;
          drawFrame(0);
        }
      });
    }

    window.addEventListener("resize", () => {
      buildLattice();
      drawFrame(0);
    }, { passive: true });

    window.addEventListener("pointermove", (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      pointer.active = true;
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    window.addEventListener("pointerdown", (event) => {
      emitRipple(event.clientX, event.clientY);
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    });
  })();
})();
