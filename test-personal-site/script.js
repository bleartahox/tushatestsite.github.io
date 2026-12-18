/* =====================================================================
   script.js — interactions for the portfolio.
   Content comes from data.js (portfolioData); edit that file, not this one.
   ===================================================================== */
(() => {
  "use strict";

  const data = typeof portfolioData !== "undefined" ? portfolioData : null;
  if (!data) { console.warn("data.js did not load: portfolio content is missing."); return; }

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const icon = (id, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  const pad = n => String(n).padStart(2, "0");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const fancy = () => finePointer.matches && !reduceMotion.matches;

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  /* ---------- Footer year ---------- */
  $("#year").textContent = new Date().getFullYear();

  /* ---------- Optional photo instead of sphere ---------- */
  if (data.photo && data.photo.src) {
    const wrap = $("#hero-photo");
    wrap.innerHTML = `<img src="${esc(data.photo.src)}" alt="${esc(data.photo.alt || data.name)}" width="800" height="800">`;
    wrap.hidden = false;
    $("#sphere").hidden = true;
    $(".hero-visual").removeAttribute("aria-hidden");
  }

  /* =================================================================
     Navigation
     ================================================================= */
  const nav = $("#nav");
  const burger = $("#burger");
  const menu = $("#nav-menu");
  const progress = $(".scroll-progress span");
  const mobileQuery = window.matchMedia("(max-width: 960px)");

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY;
      nav.classList.toggle("scrolled", y > 24);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.setProperty("--progress", max > 0 ? Math.min(1, y / max) : 0);
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  function setMenu(open, { focusBurger = false } = {}) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.classList.toggle("open", open);
    nav.classList.toggle("menu-open", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    // Keep keyboard focus inside the menu while it is open.
    $("#main").inert = open;
    $(".footer").inert = open;
    if (open) { const first = $("a", menu); first && first.focus(); }
    else if (focusBurger) burger.focus();
  }
  burger.addEventListener("click", () => setMenu(burger.getAttribute("aria-expanded") !== "true"));
  menu.addEventListener("click", e => { if (e.target.closest("a") && mobileQuery.matches) setMenu(false); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && menu.classList.contains("open")) setMenu(false, { focusBurger: true });
  });
  mobileQuery.addEventListener("change", () => { if (!mobileQuery.matches) setMenu(false); });

  // Active section highlighting
  const navLinks = $$("[data-nav]");
  const sections = navLinks.map(a => $(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = "#" + entry.target.id;
        navLinks.forEach(a => {
          const on = a.getAttribute("href") === id;
          a.classList.toggle("active", on);
          on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(s => spy.observe(s));
  }

  /* =================================================================
     Social links, contact details, CV
     ================================================================= */
  const profiles = [
    { key: "github", label: "GitHub", icon: "github", href: data.github },
    { key: "linkedin", label: "LinkedIn", icon: "linkedin", href: data.linkedin },
    { key: "email", label: "Email", icon: "mail", href: data.email ? "mailto:" + data.email : null }
  ];

  $$("[data-socials]").forEach(list => {
    list.innerHTML = profiles.map(p => p.href
      ? `<li><a href="${esc(p.href)}" ${p.key !== "email" ? 'target="_blank" rel="noopener noreferrer"' : ""} aria-label="${p.label}${p.key !== "email" ? " (opens in a new tab)" : ""}">${icon(p.icon)}</a></li>`
      : `<li><span class="social-off" role="img" aria-label="${p.label} link not added yet" title="${p.label} — not added yet">${icon(p.icon)}</span></li>`
    ).join("");
  });

  // Contact rows
  const prettyUrl = url => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  if (data.email) {
    $("[data-email-value]").innerHTML = `<a href="mailto:${esc(data.email)}">${esc(data.email)}</a>`;
    const copyBtn = $("#copy-email");
    copyBtn.hidden = false;
    copyBtn.addEventListener("click", async () => {
      const status = $("#copy-status");
      try {
        await navigator.clipboard.writeText(data.email);
        copyBtn.innerHTML = icon("check");
        status.textContent = "Email address copied to clipboard.";
        setTimeout(() => { copyBtn.innerHTML = icon("copy"); status.textContent = ""; }, 2400);
      } catch {
        status.textContent = "Couldn't copy automatically. The address is " + data.email + ".";
      }
    });
  }
  [["github", data.github], ["linkedin", data.linkedin]].forEach(([key, url]) => {
    if (!url) return;
    $(`[data-contact="${key}"] .c-value`).innerHTML =
      `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(prettyUrl(url))}${icon("arrow-ur")}<span class="sr-only"> (opens in a new tab)</span></a>`;
  });

  // CV buttons: unavailable until cvPath is set AND the file exists.
  const cvButtons = $$("[data-cv]");
  function cvUnavailable() {
    cvButtons.forEach(btn => {
      btn.classList.add("is-unavailable");
      btn.setAttribute("aria-disabled", "true");
      btn.setAttribute("href", "#");
      btn.removeAttribute("download");
      const label = $("[data-cv-label]", btn);
      if (label) label.textContent = "Download my CV";
      btn.title = "My CV will be available soon";
    });
  }
  function cvAvailable(path) {
    cvButtons.forEach(btn => {
      btn.classList.remove("is-unavailable");
      btn.removeAttribute("aria-disabled");
      btn.removeAttribute("title");
      btn.setAttribute("href", path);
      btn.setAttribute("download", "");
      const label = $("[data-cv-label]", btn);
      if (label) label.textContent = "Download my CV";
    });
  }
  cvButtons.forEach(btn => btn.addEventListener("click", e => {
    if (btn.getAttribute("aria-disabled") === "true") {
      e.preventDefault();
      toast("My CV will be available here soon.");
    }
  }));
  cvUnavailable();
  if (data.cvPath) {
    fetch(data.cvPath, { method: "HEAD" })
      .then(r => (r.ok ? cvAvailable(data.cvPath) : console.warn("CV not found at", data.cvPath)))
      .catch(() => { if (location.protocol === "file:") cvAvailable(data.cvPath); });
  }

  /* =================================================================
     Skills
     ================================================================= */
  const toolkit = $("#toolkit");
  if (!data.skillsConfirmed) $("#skills-note").hidden = false;
  toolkit.innerHTML = (data.skills || []).filter(g => g.items && g.items.length).map((g, gi) => `
    <div class="tk-row reveal">
      <div class="tk-head">
        <div>
          <h3 class="tk-title">${esc(g.group)}</h3>
          <span class="tk-count">${pad(g.items.length)} ${g.items.length === 1 ? "tool" : "tools"}</span>
        </div>
      </div>
      <ul class="tk-items">
        ${g.items.map(s => `
          <li class="tk-item" style="${s.color ? `--brand:${esc(s.color)}` : ""}">
            ${s.icon
              ? `<span class="tk-ico" style="--icon:url('assets/icons/tech/${esc(s.icon)}.svg')" aria-hidden="true"></span>`
              : `<span class="tk-badge" aria-hidden="true">${esc(s.name.slice(0, 2))}</span>`}
            ${esc(s.name)}
          </li>`).join("")}
      </ul>
    </div>`).join("");

  /* =================================================================
     Projects
     ================================================================= */
  const projects = data.projects || [];
  const grid = $("#project-grid");
  if (projects.some(p => p.concept)) $("#projects-note").hidden = false;

  const previews = {
    kanban: () => `
      <div class="pv-win">
        <div class="pv-bar"><i></i><i></i><i></i><span class="url">nexus.app/board</span></div>
        <div class="pv-body">
          <div class="pv-side">
            <div class="pv-logo">nexus<b>.</b></div>
            <div class="pv-nav on"></div><div class="pv-nav w7"></div><div class="pv-nav w5"></div><div class="pv-nav w6"></div>
          </div>
          <div class="pv-main">
            <div class="pv-head">
              <div><div class="pv-h">Sprint board</div><div class="pv-sub">week 14 · 12 tasks</div></div>
              <div class="pv-avatars"><i></i><i></i><i></i></div>
            </div>
            <div class="pv-cols">
              <div class="pv-col">
                <div class="pv-col-h"><span>To do</span><span>4</span></div>
                <div class="pv-card"><span class="pv-chip">design</span><div class="pv-t">Onboarding flow</div><div class="pv-line s"></div></div>
                <div class="pv-card"><span class="pv-chip a">research</span><div class="pv-t">User interviews</div><div class="pv-line"></div><div class="pv-line s"></div></div>
              </div>
              <div class="pv-col">
                <div class="pv-col-h"><span>In progress</span><span>3</span></div>
                <div class="pv-card hl"><span class="pv-chip">api</span><div class="pv-t">Task sync service</div><div class="pv-foot"><div class="pv-prog"><b style="width:64%"></b></div><span class="pv-dot"></span></div></div>
                <div class="pv-card"><span class="pv-chip">ui</span><div class="pv-t">Comment threads</div><div class="pv-line s"></div></div>
              </div>
              <div class="pv-col">
                <div class="pv-col-h"><span>Done</span><span>5</span></div>
                <div class="pv-card"><span class="pv-chip g">shipped</span><div class="pv-t">Auth &amp; roles</div><div class="pv-foot"><div class="pv-prog"><b style="width:100%"></b></div><span class="pv-dot"></span></div></div>
                <div class="pv-card"><span class="pv-chip g">shipped</span><div class="pv-t">Dark theme</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>`,
    shop: () => `
      <div class="pv-win">
        <div class="pv-bar"><i></i><i></i><i></i><span class="url">forma.store</span></div>
        <div class="pv-shop">
          <div class="pv-topnav">
            <div class="pv-logo">forma<b>.</b></div>
            <div class="pv-links"><b>New</b><span>Living</span><span>Objects</span><span>Studio</span></div>
            <div class="pv-cart">Cart <i>2</i></div>
          </div>
          <div class="pv-shop-grid">
            <div class="pv-hero-tile"><div class="pv-vase"></div><div class="pv-sub">spring collection</div><div class="pv-h">Quiet forms for everyday spaces</div><span class="pv-pill">Shop now</span></div>
            <div class="pv-prod"><div class="pv-prod-img"><span class="pv-shape"></span></div><div class="pv-price"><b>Orb lamp</b><span>€89</span></div></div>
            <div class="pv-prod"><div class="pv-prod-img"><span class="pv-shape sq"></span></div><div class="pv-price"><b>Stone tray</b><span>€34</span></div></div>
            <div class="pv-prod"><div class="pv-prod-img"><span class="pv-shape cy"></span></div><div class="pv-price"><b>Tall vase</b><span>€56</span></div></div>
            <div class="pv-prod"><div class="pv-prod-img"><span class="pv-shape ring"></span></div><div class="pv-price"><b>Loop mirror</b><span>€120</span></div></div>
          </div>
        </div>
      </div>`,
    analytics: () => `
      <div class="pv-win">
        <div class="pv-bar"><i></i><i></i><i></i><span class="url">orbit.io/overview</span></div>
        <div class="pv-body">
          <div class="pv-side">
            <div class="pv-logo">orbit<b>.</b></div>
            <div class="pv-nav w7"></div><div class="pv-nav on"></div><div class="pv-nav w5"></div><div class="pv-nav w6"></div>
          </div>
          <div class="pv-main">
            <div class="pv-head"><div><div class="pv-h">Overview</div><div class="pv-sub">last 30 days</div></div><span class="pv-pill">Export</span></div>
            <div class="pv-kpis">
              <div class="pv-kpi"><span class="pv-sub">sessions</span><strong>48.2k</strong><em>+12%</em></div>
              <div class="pv-kpi"><span class="pv-sub">active users</span><strong>9,410</strong><em>+4%</em></div>
              <div class="pv-kpi"><span class="pv-sub">avg. time</span><strong>3m 42s</strong><em>+8%</em></div>
            </div>
            <div class="pv-charts">
              <div class="pv-panel">
                <div class="pv-legend"><span><i style="background:#3B82F6"></i>this month</span><span><i style="background:#334155"></i>last month</span></div>
                <svg viewBox="0 0 300 120" preserveAspectRatio="none">
                  <defs><linearGradient id="pvg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B82F6" stop-opacity=".35"/><stop offset="1" stop-color="#3B82F6" stop-opacity="0"/></linearGradient></defs>
                  <g stroke="rgba(148,163,184,.08)"><line x1="0" y1="30" x2="300" y2="30"/><line x1="0" y1="60" x2="300" y2="60"/><line x1="0" y1="90" x2="300" y2="90"/></g>
                  <path d="M0 96 C30 90 45 82 70 84 S115 70 140 66 S185 74 205 58 S250 36 300 30" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="4 4"/>
                  <path d="M0 100 C25 92 45 70 75 74 S120 50 145 52 S190 30 215 34 S260 14 300 10 L300 120 L0 120Z" fill="url(#pvg)"/>
                  <path d="M0 100 C25 92 45 70 75 74 S120 50 145 52 S190 30 215 34 S260 14 300 10" fill="none" stroke="#60A5FA" stroke-width="2.2"/>
                  <circle cx="215" cy="34" r="4" fill="#050B18" stroke="#93C5FD" stroke-width="2"/>
                </svg>
              </div>
              <div class="pv-panel">
                <div class="pv-legend"><span>by channel</span></div>
                <svg viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="38" fill="none" stroke="#13243F" stroke-width="14"/>
                  <circle cx="60" cy="60" r="38" fill="none" stroke="#3B82F6" stroke-width="14" stroke-dasharray="110 239" transform="rotate(-90 60 60)"/>
                  <circle cx="60" cy="60" r="38" fill="none" stroke="#93C5FD" stroke-width="14" stroke-dasharray="62 239" stroke-dashoffset="-114" transform="rotate(-90 60 60)"/>
                  <circle cx="60" cy="60" r="38" fill="none" stroke="#1D4ED8" stroke-width="14" stroke-dasharray="40 239" stroke-dashoffset="-180" transform="rotate(-90 60 60)"/>
                  <text x="60" y="64" text-anchor="middle" fill="#F8FAFC" font-size="15" font-family="Manrope, sans-serif" font-weight="700">46%</text>
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>`,
    devspace: () => `
      <div class="pv-win">
        <div class="pv-bar"><i></i><i></i><i></i><span class="url">devspace.dev/explore</span></div>
        <div class="pv-body">
          <div class="pv-side">
            <div class="pv-logo">dev<b>space</b></div>
            <div class="pv-nav on"></div><div class="pv-nav w6"></div><div class="pv-nav w7"></div><div class="pv-nav w5"></div><div class="pv-nav w6"></div>
          </div>
          <div class="pv-main">
            <div class="pv-search">search snippets, guides, tags <kbd>⌘K</kbd></div>
            <div class="pv-dev">
              <div class="pv-feed">
                <div class="pv-post"><div class="pv-post-h"><span class="pv-dot"></span><div class="pv-t">Debouncing input the simple way</div></div><div class="pv-line"></div><div class="pv-tagrow"><span class="pv-chip">javascript</span><span class="pv-chip g">guide</span></div></div>
                <div class="pv-post"><div class="pv-post-h"><span class="pv-dot" style="background:#3B82F6"></span><div class="pv-t">Indexes that actually help</div></div><div class="pv-line s"></div><div class="pv-tagrow"><span class="pv-chip">postgresql</span></div></div>
                <div class="pv-post"><div class="pv-post-h"><span class="pv-dot" style="background:#1D4ED8"></span><div class="pv-t">Notes on REST naming</div></div><div class="pv-tagrow"><span class="pv-chip a">api</span></div></div>
              </div>
              <div class="pv-snippet"><span class="c">// debounce.js</span>
<span class="k">export function</span> <span class="f">debounce</span>(fn, ms) {
  <span class="k">let</span> t;
  <span class="k">return</span> (...args) =&gt; {
    clearTimeout(t);
    t = <span class="f">setTimeout</span>(
      () =&gt; fn(...args), ms);
  };
}
<span class="c">// saved by 128 devs</span></div>
            </div>
          </div>
        </div>
      </div>`
  };

  function previewHTML(p, eager = false) {
    if (p.image && p.image.src) {
      return `<img src="${esc(p.image.src)}" alt="${esc(p.image.alt || p.title + " preview")}" ${eager ? "" : 'loading="lazy"'} decoding="async" width="1600" height="1000">`;
    }
    const make = previews[p.preview] || previews.kanban;
    return `<div class="pv" aria-hidden="true">${make()}</div>`;
  }

  function linkButtons(p, small = true) {
    const out = [];
    if (p.github) out.push(`<a class="icon-btn" href="${esc(p.github)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.title)} source code on GitHub (opens in a new tab)">${icon("github")}</a>`);
    if (p.live) out.push(`<a class="icon-btn" href="${esc(p.live)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(p.title)} live site (opens in a new tab)">${icon("external")}</a>`);
    return out.join("");
  }

  grid.innerHTML = projects.map((p, i) => `
    <article class="project reveal" data-filter="${esc(p.filter)}" data-index="${i}" aria-labelledby="pt-${esc(p.id)}">
      <div class="project-card">
        <button class="project-media" type="button" data-open="${i}" aria-label="Open details for ${esc(p.title)}">
          ${p.concept ? '<span class="tag-mono project-badge">Concept</span>' : ""}
          ${previewHTML(p)}
          <span class="project-open" aria-hidden="true">${icon("arrow-ur")}</span>
        </button>
        <div class="project-info">
          <div class="project-top">
            <h3 class="project-title" id="pt-${esc(p.id)}">${esc(p.title)}</h3>
            <span class="project-cat">${esc(p.category)}</span>
          </div>
          <p class="project-desc">${esc(p.summary)}</p>
          <ul class="tags" aria-label="Technologies">${(p.tech || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul>
          <div class="project-actions">
            <button class="link-arrow" type="button" data-open="${i}">View Project ${icon("arrow-ur")}</button>
            <span class="spacer"></span>
            ${linkButtons(p)}
          </div>
        </div>
      </div>
    </article>`).join("");

  // Filters (only show options that have at least one project)
  const filtersEl = $("#filters");
  const filters = (data.projectFilters || []).filter(f => f.key === "all" || projects.some(p => p.filter === f.key));
  filtersEl.innerHTML = filters.map(f => {
    const n = f.key === "all" ? projects.length : projects.filter(p => p.filter === f.key).length;
    return `<button class="filter" type="button" data-key="${esc(f.key)}" aria-pressed="${f.key === "all"}">${esc(f.label)}<span class="count" aria-hidden="true">${pad(n)}</span></button>`;
  }).join("");
  if (filters.length < 3) filtersEl.hidden = true;

  let filterTimer;
  filtersEl.addEventListener("click", e => {
    const btn = e.target.closest(".filter");
    if (!btn || btn.getAttribute("aria-pressed") === "true") return;
    $$(".filter", filtersEl).forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    const key = btn.dataset.key;
    const cards = $$(".project", grid);
    const match = c => key === "all" || c.dataset.filter === key;
    const delay = reduceMotion.matches ? 0 : 240;

    clearTimeout(filterTimer);
    cards.forEach(c => { if (!c.hidden && !match(c)) c.classList.add("is-out"); });
    filterTimer = setTimeout(() => {
      cards.forEach(c => {
        if (match(c)) {
          const wasHidden = c.hidden;
          c.hidden = false;
          c.classList.add("in");
          if (wasHidden) { c.classList.add("is-out"); void c.offsetWidth; }
          c.classList.remove("is-out");
        } else {
          c.hidden = true;
        }
      });
      const shown = cards.filter(match).length;
      $("#filter-status").textContent = `Showing ${shown} ${shown === 1 ? "project" : "projects"}.`;
    }, delay);
  });

  // Subtle tilt on desktop
  grid.addEventListener("pointermove", e => {
    if (!fancy()) return;
    const media = e.target.closest(".project-media");
    if (!media) return;
    const r = media.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    media.style.setProperty("--ry", (x * 4).toFixed(2) + "deg");
    media.style.setProperty("--rx", (-y * 4).toFixed(2) + "deg");
  });
  grid.addEventListener("pointerout", e => {
    const media = e.target.closest(".project-media");
    if (media && !media.contains(e.relatedTarget)) { media.style.removeProperty("--rx"); media.style.removeProperty("--ry"); }
  });

  /* ---------- Project modal ---------- */
  const modal = $("#project-modal");
  let lastFocus = null;

  function openProject(i) {
    const p = projects[i];
    if (!p) return;
    lastFocus = document.activeElement;
    $("#modal-preview").innerHTML = previewHTML(p, true);
    $("#modal-meta").innerHTML = `<span>${esc(p.category)}</span>${p.concept ? '<span class="tag-mono">Concept project</span>' : ""}`;
    $("#modal-title").textContent = p.title;
    $("#modal-text").textContent = p.overview || p.summary;
    $("#modal-tech").innerHTML = (p.tech || []).map(t => `<li>${esc(t)}</li>`).join("");
    const links = [];
    if (p.github) links.push(`<a class="btn btn-outline" href="${esc(p.github)}" target="_blank" rel="noopener noreferrer">${icon("github")} View code<span class="sr-only"> (opens in a new tab)</span></a>`);
    if (p.live) links.push(`<a class="btn btn-primary" href="${esc(p.live)}" target="_blank" rel="noopener noreferrer">Live demo ${icon("arrow-ur")}<span class="sr-only"> (opens in a new tab)</span></a>`);
    if (!links.length) links.push(`<p class="note">${p.concept ? "This is a concept, so there's no repository or live demo yet." : "Links will be added soon."}</p>`);
    $("#modal-links").innerHTML = links.join("");

    if (typeof modal.showModal === "function") {
      modal.showModal();
    } else {
      modal.setAttribute("open", "");
    }
    document.documentElement.classList.add("modal-open");
    $("#modal-close").focus();
  }
  function closeProject() {
    if (typeof modal.close === "function") modal.close(); else { modal.removeAttribute("open"); onModalClose(); }
  }
  function onModalClose() {
    document.documentElement.classList.remove("modal-open");
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus();
  }
  modal.addEventListener("close", onModalClose);
  $("#modal-close").addEventListener("click", closeProject);
  modal.addEventListener("click", e => { if (e.target === modal) closeProject(); }); // backdrop
  grid.addEventListener("click", e => {
    const t = e.target.closest("[data-open]");
    if (t) openProject(Number(t.dataset.open));
  });

  /* =================================================================
     Education timeline
     ================================================================= */
  const timeline = $("#timeline");
  const entries = (data.education || []).filter(e => e && e.title);
  if (entries.length) {
    timeline.innerHTML = entries.map(e => {
      const meta = [e.type, e.status, e.period].filter(Boolean).map(m => `<span>${esc(m)}</span>`).join("");
      const detail = [e.degree, e.field].filter(Boolean).join(", ");
      return `
        <li class="tl-item reveal">
          <span class="tl-node" aria-hidden="true"></span>
          ${meta ? `<p class="tl-meta">${meta}</p>` : ""}
          <h3 class="tl-title">${esc(e.title)}</h3>
          ${e.short ? `<span class="tl-short">${esc(e.short)}</span>` : ""}
          ${e.subtitle ? `<p class="tl-detail">${esc(e.subtitle)}</p>` : ""}
          ${detail ? `<p class="tl-detail">${esc(detail)}</p>` : ""}
          ${e.text ? `<p class="tl-text">${esc(e.text)}</p>` : ""}
        </li>`;
    }).join("");
  } else {
    $("#education").hidden = true;
    $$('[href="#education"]').forEach(a => a.closest("li").hidden = true);
  }

  /* =================================================================
     Contact form
     ================================================================= */
  const form = $("#contact-form");
  const statusEl = $("#form-status");
  const submitBtn = $("#form-submit");
  if (!data.formEndpoint) $("#form-mode").hidden = false;

  const rules = {
    name: v => v.trim().length >= 2 || "Please enter your name.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) || "Please enter a valid email address, like name@example.com.",
    subject: v => v.trim().length >= 2 || "Please add a short subject.",
    message: v => v.trim().length >= 10 || "Please write a message of at least 10 characters."
  };
  let attempted = false;

  function validateField(input) {
    const rule = rules[input.name];
    if (!rule) return true;
    const result = rule(input.value);
    const field = input.closest(".field");
    const err = $(".field-error", field);
    if (result === true) {
      field.classList.remove("invalid");
      input.removeAttribute("aria-invalid");
      err.textContent = "";
      return true;
    }
    field.classList.add("invalid");
    input.setAttribute("aria-invalid", "true");
    err.textContent = result;
    return false;
  }
  form.addEventListener("input", e => { if (attempted && rules[e.target.name]) validateField(e.target); });
  form.addEventListener("focusout", e => { if (attempted && rules[e.target.name]) validateField(e.target); });

  function setStatus(msg, kind) {
    statusEl.textContent = msg;
    statusEl.className = "form-status" + (kind ? " " + kind : "");
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    attempted = true;
    const inputs = Object.keys(rules).map(n => form.elements[n]);
    const invalid = inputs.filter(i => !validateField(i));
    if (invalid.length) {
      setStatus(`Please fix ${invalid.length === 1 ? "the highlighted field" : invalid.length + " highlighted fields"}.`, "err");
      invalid[0].focus();
      return;
    }

    if (!data.formEndpoint) {
      setStatus("Preview mode: the form isn't connected yet, so your message was not sent." +
        (data.email ? ` You can email me directly at ${data.email}.` : ""), "info");
      return;
    }

    submitBtn.disabled = true;
    setStatus("Sending…", "");
    try {
      const res = await fetch(data.formEndpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" }
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      attempted = false;
      setStatus("Thank you! Your message has been sent. I'll get back to you soon.", "ok");
    } catch {
      setStatus("Sorry, your message couldn't be sent. Please try again in a moment" +
        (data.email ? ` or email me at ${data.email}.` : "."), "err");
    } finally {
      submitBtn.disabled = false;
    }
  });

  /* =================================================================
     Scroll reveals (IntersectionObserver)
     ================================================================= */
  const revealables = $$(".reveal");
  // Stagger siblings that share a parent
  const groups = new Map();
  revealables.forEach(el => {
    const list = groups.get(el.parentElement) || [];
    list.push(el); groups.set(el.parentElement, list);
  });
  groups.forEach(list => list.forEach((el, i) => el.style.setProperty("--rd", Math.min(i, 6) * 80 + "ms")));

  if ("IntersectionObserver" in window && !reduceMotion.matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("in"); io.unobserve(entry.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealables.forEach(el => io.observe(el));
    io.observe(timeline);
  } else {
    revealables.forEach(el => el.classList.add("in"));
    timeline.classList.add("in");
  }

  /* =================================================================
     Pointer effects (desktop only): hero spotlight, cursor glow, magnetic
     ================================================================= */
  const hero = $(".hero");
  const glow = $(".cursor-glow");
  let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy, glowRaf = 0;

  function glowLoop() {
    gx += (tx - gx) * 0.14;
    gy += (ty - gy) * 0.14;
    glow.style.transform = `translate3d(${gx.toFixed(1)}px, ${gy.toFixed(1)}px, 0)`;
    glowRaf = Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5 ? requestAnimationFrame(glowLoop) : 0;
  }

  window.addEventListener("pointermove", e => {
    if (!fancy() || e.pointerType !== "mouse") return;
    tx = e.clientX; ty = e.clientY;
    glow.classList.add("on");
    if (!glowRaf) glowRaf = requestAnimationFrame(glowLoop);
    const r = hero.getBoundingClientRect();
    if (e.clientY < r.bottom) {
      hero.style.setProperty("--mx", (e.clientX - r.left) + "px");
      hero.style.setProperty("--my", (e.clientY - r.top) + "px");
    }
  }, { passive: true });
  document.addEventListener("pointerleave", () => glow.classList.remove("on"));

  $$(".magnetic").forEach(el => {
    el.addEventListener("pointermove", e => {
      if (!fancy()) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.28;
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    });
    el.addEventListener("pointerleave", () => { el.style.transform = ""; });
  });
})();
