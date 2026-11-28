(() => {
  const CANONICAL_ORIGIN = "https://opentex.vercel.app";

  const ICONS = {
    eye: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"/><polyline points="7 7 17 7 17 17"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    external: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>'
  };

  let toastTimer = null;

  function getBasePrefix() {
    const base = document.body.dataset.base;
    return base ? base.replace(/\/+$/, "") : ".";
  }

  function resolvePath(relPath) {
    if (!relPath) return "";
    if (/^https?:\/\//i.test(relPath)) return relPath;
    const cleaned = String(relPath).replace(/^(\.\.?\/)+/, "").replace(/^\/+/, "");
    return `${getBasePrefix()}/${cleaned}`;
  }

  function resolveSubjectHref(subjectPath) {
    const cleaned = String(subjectPath || "").replace(/^\/+/, "").replace(/\/+$/, "");
    if (window.location.protocol === "file:") {
      return `${getBasePrefix()}/${cleaned}/index.html`;
    }
    return `${getBasePrefix()}/${cleaned}/`;
  }

  function showToast(msg) {
    let el = document.getElementById("opentex-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "opentex-toast";
      el.className = "toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2400);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getShareOrigin() {
    if (window.location.protocol === "http:" || window.location.protocol === "https:") {
      if (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") {
        return CANONICAL_ORIGIN;
      }
      return window.location.origin;
    }
    return CANONICAL_ORIGIN;
  }

  function buildShareUrl(pathOrUrl) {
    if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
    const cleaned = String(pathOrUrl).replace(/^(\.\.?\/)+/, "").replace(/^\/+/, "");
    return `${getShareOrigin()}/${cleaned}`;
  }

  function extractYouTubeId(input) {
    if (!input) return "";
    const trimmed = String(input).trim();
    if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
    const match = trimmed.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : "";
  }

  async function shareResource(title, rawPath) {
    const shareUrl = buildShareUrl(rawPath);
    const shareData = {
      title: `${title} — OpenTex`,
      text: `${title} (Class 10 SSC Study Material on OpenTex)`,
      url: shareUrl
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        return;
      } catch (err) {
        if (err && err.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast("Link copied to clipboard");
    } catch {
      const tmp = document.createElement("textarea");
      tmp.value = shareUrl;
      tmp.style.position = "fixed";
      tmp.style.opacity = "0";
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand("copy");
      tmp.remove();
      showToast("Link copied to clipboard");
    }
  }

  /* ---------------- PDF Modal Previewer ---------------- */
  let modalEl = null;

  function ensureModal() {
    if (modalEl) return modalEl;
    modalEl = document.createElement("div");
    modalEl.className = "modal";
    modalEl.id = "pdf-modal";
    modalEl.setAttribute("role", "dialog");
    modalEl.setAttribute("aria-modal", "true");
    modalEl.innerHTML = `
      <div class="modal-bar">
        <h2 class="modal-title" id="modal-pdf-title">Preview</h2>
        <div class="modal-actions">
          <a class="icon-btn" id="modal-open-btn" target="_blank" rel="noopener" aria-label="Open PDF in new tab" title="Open in new tab">${ICONS.external}</a>
          <a class="icon-btn" id="modal-dl-btn" download aria-label="Download PDF" title="Download PDF">${ICONS.download}</a>
          <button class="icon-btn" id="modal-share-btn" type="button" aria-label="Share PDF link" title="Share PDF">${ICONS.share}</button>
          <button class="icon-btn" id="modal-close-btn" type="button" aria-label="Close preview" title="Close">${ICONS.close}</button>
        </div>
      </div>
      <div class="modal-body" id="modal-body"></div>
    `;
    document.body.appendChild(modalEl);

    modalEl.querySelector("#modal-close-btn").addEventListener("click", closePdfModal);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modalEl.classList.contains("open")) closePdfModal();
    });
    return modalEl;
  }

  function closePdfModal() {
    if (!modalEl) return;
    modalEl.classList.remove("open");
    modalEl.querySelector("#modal-body").innerHTML = "";
    document.body.style.overflow = "";
  }

  async function openPdfModal(title, rawPdfPath) {
    const modal = ensureModal();
    const resolvedUrl = resolvePath(rawPdfPath);
    const displayPath = "/" + String(rawPdfPath).replace(/^(\.\.?\/)+/, "").replace(/^\/+/, "");
    const filename = displayPath.split("/").pop() || "document.pdf";

    modal.querySelector("#modal-pdf-title").textContent = title;
    const openBtn = modal.querySelector("#modal-open-btn");
    const dlBtn = modal.querySelector("#modal-dl-btn");
    const shareBtn = modal.querySelector("#modal-share-btn");
    const body = modal.querySelector("#modal-body");

    openBtn.href = resolvedUrl;
    dlBtn.href = resolvedUrl;
    dlBtn.setAttribute("download", filename);
    shareBtn.onclick = () => shareResource(title, rawPdfPath);

    body.innerHTML = `<div class="modal-fallback"><p>Loading PDF preview...</p></div>`;
    modal.classList.add("open");
    document.body.style.overflow = "hidden";

    let exists = true;
    try {
      const res = await fetch(resolvedUrl, { method: "HEAD" });
      const ct = (res.headers.get("content-type") || "").toLowerCase();
      if (!res.ok || ct.includes("text/html")) {
        exists = false;
      }
    } catch {
      exists = false;
    }

    if (!exists) {
      body.innerHTML = `
        <div class="modal-fallback">
          <h3>PDF Not Uploaded Yet</h3>
          <p>Add this file to your repository to enable instant preview and download:</p>
          <p><code>${escapeHtml(displayPath)}</code></p>
          <div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
            <button class="btn" type="button" id="fallback-share">${ICONS.share}<span>Copy Share Link</span></button>
            <button class="btn btn-primary" type="button" id="fallback-close">Close</button>
          </div>
        </div>
      `;
      body.querySelector("#fallback-share").onclick = () => shareResource(title, rawPdfPath);
      body.querySelector("#fallback-close").onclick = closePdfModal;
      return;
    }

    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    const viewerSrc = isMobile
      ? `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(buildShareUrl(rawPdfPath))}`
      : `${resolvedUrl}#view=FitH`;

    body.innerHTML = `<iframe class="modal-frame" src="${escapeHtml(viewerSrc)}" title="${escapeHtml(title)}"></iframe>`;
  }

  /* ---------------- Card Renderers ---------------- */
  function renderPdfCard(item, subjectLabel) {
    const resolvedUrl = resolvePath(item.url);
    const filename = (item.url || "").split("/").pop() || "material.pdf";
    const metaText = subjectLabel ? `${subjectLabel} • ${item.meta || "PDF"}` : (item.meta || "PDF");
    return `
      <article class="item-card" data-type="pdf">
        <div class="item-head">
          <span class="item-badge">${escapeHtml(item.chapter || "PDF")}</span>
          <div class="item-info">
            <h3 class="item-title">${escapeHtml(item.title)}</h3>
            <p class="item-meta">${escapeHtml(metaText)}</p>
          </div>
        </div>
        <div class="item-actions">
          <button class="btn btn-primary" type="button" data-action="preview" data-title="${escapeHtml(item.title)}" data-url="${escapeHtml(item.url)}">
            ${ICONS.eye}<span>Preview</span>
          </button>
          <a class="btn" href="${escapeHtml(resolvedUrl)}" download="${escapeHtml(filename)}">
            ${ICONS.download}<span>Download</span>
          </a>
          <button class="btn" type="button" data-action="share" data-title="${escapeHtml(item.title)}" data-url="${escapeHtml(item.url)}">
            ${ICONS.share}<span>Share</span>
          </button>
        </div>
      </article>
    `;
  }

  function renderVideoCard(item, subjectLabel) {
    const ytId = extractYouTubeId(item.youtubeId || item.url);
    const ytWatchUrl = ytId ? `https://www.youtube.com/watch?v=${ytId}` : "";
    const metaText = subjectLabel ? `${subjectLabel} • ${item.meta || "Video"}` : (item.meta || "Video");

    const mediaHtml = ytId
      ? `<div class="video-box" data-yt-id="${escapeHtml(ytId)}">
           <button class="video-thumb-btn" type="button" data-action="play-video" data-yt-id="${escapeHtml(ytId)}" aria-label="Play ${escapeHtml(item.title)}">
             <img src="https://i.ytimg.com/vi/${escapeHtml(ytId)}/hqdefault.jpg" alt="${escapeHtml(item.title)}" loading="lazy" />
             <span class="play-circle">${ICONS.play}</span>
           </button>
         </div>`
      : `<div class="video-box">
           <div class="video-placeholder">
             <strong>Video Coming Soon</strong>
             <span>Add a YouTube video ID in JSON to embed this lecture.</span>
           </div>
         </div>`;

    const actionsHtml = ytId
      ? `<a class="btn btn-primary" href="${escapeHtml(ytWatchUrl)}" target="_blank" rel="noopener">
           ${ICONS.youtube}<span>Open in YouTube</span>
         </a>
         <button class="btn" type="button" data-action="share" data-title="${escapeHtml(item.title)}" data-url="${escapeHtml(ytWatchUrl)}">
           ${ICONS.share}<span>Share</span>
         </button>`
      : `<span class="btn btn-muted">${ICONS.youtube}<span>YouTube Link Pending</span></span>`;

    return `
      <article class="item-card" data-type="video">
        <div class="item-head">
          <span class="item-badge">${escapeHtml(item.chapter || "VID")}</span>
          <div class="item-info">
            <h3 class="item-title">${escapeHtml(item.title)}</h3>
            <p class="item-meta">${escapeHtml(metaText)}</p>
          </div>
        </div>
        ${mediaHtml}
        <div class="item-actions">${actionsHtml}</div>
      </article>
    `;
  }

  function bindGlobalActions(root) {
    root.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === "preview") {
        openPdfModal(btn.dataset.title, btn.dataset.url);
      } else if (action === "share") {
        shareResource(btn.dataset.title, btn.dataset.url);
      } else if (action === "play-video") {
        const ytId = btn.dataset.ytId;
        const box = btn.closest(".video-box");
        if (box && ytId) {
          box.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(ytId)}?autoplay=1&rel=0" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
        }
      }
    });
  }

  /* ---------------- Home Page Init ---------------- */
  async function initHomePage() {
    const grid = document.getElementById("subject-grid");
    const searchInput = document.getElementById("global-search");
    const clearBtn = document.getElementById("search-clear");
    const resultsWrap = document.getElementById("global-results");
    if (!grid) return;

    bindGlobalActions(document.body);

    let mainData;
    try {
      const res = await fetch(resolvePath("data/main.json"));
      if (!res.ok) throw new Error("Failed to fetch main.json");
      mainData = await res.json();
    } catch {
      grid.innerHTML = `<div class="empty-box">Could not load JSON data. Run with a local server (e.g. Live Server / Acode preview) or deploy on Vercel.</div>`;
      return;
    }

    grid.innerHTML = mainData.subjects
      .map((s) => `
        <a class="subject-card" href="${escapeHtml(resolveSubjectHref(s.path))}">
          <div>
            <div class="subject-top">
              <span class="subject-code">${escapeHtml(s.shortCode)}</span>
              <span class="subject-arrow" aria-hidden="true">${ICONS.arrow}</span>
            </div>
            <h2 class="subject-title" style="margin-top:12px;">${escapeHtml(s.name)}</h2>
            <p class="subject-native">${escapeHtml(s.nativeName)}</p>
            <p class="subject-sub">${escapeHtml(s.subtitle)}</p>
          </div>
          <div class="tag-row">
            ${(s.types || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("")}
            <span class="tag">${escapeHtml(s.chaptersCount)} Ch</span>
          </div>
        </a>
      `)
      .join("");

    let allItemsCache = null;

    async function loadAllItems() {
      if (allItemsCache) return allItemsCache;
      const loaded = await Promise.all(
        mainData.subjects.map(async (subj) => {
          try {
            const r = await fetch(resolvePath(subj.dataFile));
            const d = await r.json();
            const flat = [];
            (d.categories || []).forEach((cat) => {
              (cat.items || []).forEach((item) => {
                flat.push({
                  ...item,
                  subjectName: subj.name,
                  categoryName: cat.name
                });
              });
            });
            return flat;
          } catch {
            return [];
          }
        })
      );
      allItemsCache = loaded.flat();
      return allItemsCache;
    }

    async function handleGlobalSearch() {
      const q = searchInput.value.trim().toLowerCase();
      clearBtn.classList.toggle("visible", q.length > 0);

      if (!q) {
        resultsWrap.innerHTML = "";
        resultsWrap.hidden = true;
        return;
      }

      const items = await loadAllItems();
      const matches = items
        .filter((it) =>
          `${it.title} ${it.chapter} ${it.meta} ${it.subjectName} ${it.categoryName}`
            .toLowerCase()
            .includes(q)
        )
        .slice(0, 20);

      resultsWrap.hidden = false;
      if (!matches.length) {
        resultsWrap.innerHTML = `<div class="section-label"><span>Search Results</span><span>0</span></div><div class="empty-box">No matching chapter or study material found for "${escapeHtml(searchInput.value.trim())}".</div>`;
        return;
      }

      resultsWrap.innerHTML = `
        <div class="section-label"><span>Search Results</span><span>${matches.length} shown</span></div>
        <div class="item-list">
          ${matches
            .map((it) =>
              it.type === "video"
                ? renderVideoCard(it, `${it.subjectName} • ${it.categoryName}`)
                : renderPdfCard(it, `${it.subjectName} • ${it.categoryName}`)
            )
            .join("")}
        </div>
      `;
    }

    searchInput.addEventListener("input", handleGlobalSearch);
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      handleGlobalSearch();
      searchInput.focus();
    });
  }

  /* ---------------- Subject Page Init ---------------- */
  async function initSubjectPage(subjectId) {
    const tabsEl = document.getElementById("category-tabs");
    const listEl = document.getElementById("item-list");
    const countEl = document.getElementById("item-count");
    const searchInput = document.getElementById("subject-search");
    const clearBtn = document.getElementById("search-clear");
    if (!tabsEl || !listEl) return;

    bindGlobalActions(document.body);

    let data;
    try {
      const res = await fetch(resolvePath(`data/${subjectId}.json`));
      if (!res.ok) throw new Error("Failed to fetch subject JSON");
      data = await res.json();
    } catch {
      listEl.innerHTML = `<div class="empty-box">Unable to load subject data. Run via a local server or Vercel deployment.</div>`;
      return;
    }

    const categories = data.categories || [];
    let activeCat = categories[0]?.id || "";

    function renderTabs() {
      if (categories.length <= 1) {
        tabsEl.hidden = true;
        return;
      }
      tabsEl.innerHTML = categories
        .map(
          (c) => `<button class="tab-btn ${c.id === activeCat ? "active" : ""}" type="button" data-cat="${escapeHtml(c.id)}">${escapeHtml(c.name)}</button>`
        )
        .join("");
    }

    function renderList() {
      const q = (searchInput?.value || "").trim().toLowerCase();
      if (clearBtn) clearBtn.classList.toggle("visible", q.length > 0);

      let items = [];
      if (q) {
        categories.forEach((c) => {
          (c.items || []).forEach((it) => {
            if (`${it.title} ${it.chapter} ${it.meta} ${c.name}`.toLowerCase().includes(q)) {
              items.push({ ...it, _cat: c.name });
            }
          });
        });
      } else {
        const cat = categories.find((c) => c.id === activeCat) || categories[0];
        items = (cat?.items || []).map((it) => ({ ...it, _cat: "" }));
      }

      if (countEl) {
        countEl.textContent = `${items.length} ${items.length === 1 ? "item" : "items"}`;
      }

      if (!items.length) {
        listEl.innerHTML = `<div class="empty-box">No items match your filter.</div>`;
        return;
      }

      listEl.innerHTML = items
        .map((it) => (it.type === "video" ? renderVideoCard(it, it._cat) : renderPdfCard(it, it._cat)))
        .join("");
    }

    tabsEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-cat]");
      if (!btn) return;
      activeCat = btn.dataset.cat;
      if (searchInput) searchInput.value = "";
      renderTabs();
      renderList();
    });

    if (searchInput) {
      searchInput.addEventListener("input", renderList);
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        renderList();
        searchInput.focus();
      });
    }

    renderTabs();
    renderList();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const pageType = document.body.dataset.page;
    if (pageType === "home") {
      initHomePage();
    } else if (pageType === "subject") {
      initSubjectPage(document.body.dataset.subject);
    }
  });
})();
