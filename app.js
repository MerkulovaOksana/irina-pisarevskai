/* ============ ID Group landing logic ============ */
(function () {
  "use strict";
  var html = document.documentElement;
  var ZH = window.ID_ZH || {};
  var DATA = window.ID_DATA || { projects: [], regions: { ru: [], zh: [] } };
  var lang = localStorage.getItem("idg_lang") || "ru";

  /* ---------- i18n for static [data-i18n] elements ---------- */
  function applyStaticLang() {
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (!el.hasAttribute("data-ru")) el.setAttribute("data-ru", el.innerHTML);
      if (lang === "zh" && ZH[key] != null) {
        el.innerHTML = ZH[key];
      } else {
        el.innerHTML = el.getAttribute("data-ru");
      }
    });
    html.setAttribute("lang", lang === "zh" ? "zh" : "ru");
    html.setAttribute("data-lang", lang);
    document.querySelectorAll("[data-lang-btn]").forEach(function (b) {
      b.classList.toggle("is-active", b.getAttribute("data-lang-btn") === lang);
    });
  }

  function L(obj) { return (obj && (obj[lang] || obj.ru)) || ""; }

  /* ---------- Projects ---------- */
  var activeFilter = "all";
  function makeProjectCard(p, hidden) {
    var art = document.createElement("article");
    art.className = "proj" + (hidden ? " is-hidden" : "");
    art.setAttribute("data-sector", p.sector);
    var desc = (p.desc[lang] || p.desc.ru).map(function (d) { return "<p>" + d + "</p>"; }).join("");
    var partnersLabel = (lang === "zh" && ZH.projPartnersLabel) ? ZH.projPartnersLabel : "Клиент / партнёр";
    art.innerHTML =
      '<button class="proj__head" aria-expanded="false">' +
        '<span class="proj__sector">' + L(p.sectorLabel) + "</span>" +
        '<span class="proj__title">' + L(p.title) + "</span>" +
        '<span class="proj__toggle"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg></span>' +
      "</button>" +
      '<div class="proj__body"><div class="proj__bodyInner"><div class="proj__detail">' +
        '<div class="proj__desc">' + desc +
          '<p class="proj__partners"><b>' + partnersLabel + ":</b> " + L(p.partners) + "</p>" +
        "</div>" +
      "</div></div></div>";
    var head = art.querySelector(".proj__head");
    head.addEventListener("click", function () {
      var open = art.classList.toggle("is-open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
    });
    return art;
  }

  function renderProjects() {
    var list = document.getElementById("projList");
    if (!list) return;
    list.innerHTML = "";
    DATA.projects.forEach(function (p) {
      var hidden = activeFilter !== "all" && p.sector !== activeFilter;
      list.appendChild(makeProjectCard(p, hidden));
    });
  }

  function bindFilters() {
    var wrap = document.getElementById("projFilters");
    if (!wrap) return;
    wrap.addEventListener("click", function (e) {
      var btn = e.target.closest(".proj-filter");
      if (!btn) return;
      activeFilter = btn.getAttribute("data-filter");
      wrap.querySelectorAll(".proj-filter").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
      renderProjects();
      filterLogos();
    });
  }

  function filterLogos() {
    document.querySelectorAll(".proj-logos .logo-cell").forEach(function (cell) {
      var sectors = (cell.getAttribute("data-sector") || "").split(" ");
      var show = activeFilter === "all" || sectors.indexOf(activeFilter) !== -1;
      cell.classList.toggle("is-hidden", !show);
    });
  }

  /* ---------- Regions ---------- */
  function renderRegions() {
    var wrap = document.getElementById("regions");
    if (!wrap) return;
    var arr = DATA.regions[lang] || DATA.regions.ru;
    wrap.innerHTML = arr.map(function (r) { return '<span class="region">' + r + "</span>"; }).join("");
  }

  /* ---------- Language toggle ---------- */
  function setLang(l) {
    lang = l;
    localStorage.setItem("idg_lang", l);
    applyStaticLang();
    renderProjects();
    renderRegions();
  }
  document.querySelectorAll("[data-lang-btn]").forEach(function (b) {
    b.addEventListener("click", function () { setLang(b.getAttribute("data-lang-btn")); });
  });

  /* ---------- Mobile nav (simple anchor scroll; burger reveals links) ---------- */
  var burger = document.querySelector(".nav__burger");
  if (burger) {
    burger.addEventListener("click", function () {
      var links = document.querySelector(".nav__links");
      if (!links) return;
      var shown = links.style.display === "flex";
      links.style.display = shown ? "" : "flex";
      links.style.position = "absolute";
      links.style.top = "72px"; links.style.left = "0"; links.style.right = "0";
      links.style.flexDirection = "column"; links.style.background = "#fff";
      links.style.padding = "18px 24px"; links.style.borderBottom = "1px solid var(--line)";
      links.style.gap = "16px";
    });
    document.querySelectorAll(".nav__links a").forEach(function (a) {
      a.addEventListener("click", function () {
        var links = document.querySelector(".nav__links");
        if (window.innerWidth <= 1000 && links) links.style.display = "";
      });
    });
  }

  /* ---------- Reveal on scroll ---------- */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* ---------- Projects modal ---------- */
  var TOP = [0, 1, 2, 3]; // curated strongest projects
  function buildModal() {
    var list = document.getElementById("modalList");
    if (!list) return;
    list.innerHTML = "";
    TOP.forEach(function (i) {
      var p = DATA.projects[i];
      if (!p) return;
      list.appendChild(makeProjectCard(p, false));
    });
  }
  function openModal() {
    buildModal();
    var m = document.getElementById("projModal");
    if (!m) return;
    m.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    var m = document.getElementById("projModal");
    if (!m) return;
    m.hidden = true;
    document.body.style.overflow = "";
  }
  document.querySelectorAll('a[data-i18n="heroCtaProjects"]').forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); openModal(); });
  });
  document.querySelectorAll("[data-modal-close]").forEach(function (x) {
    x.addEventListener("click", closeModal);
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  var modalAll = document.getElementById("modalAll");
  if (modalAll) modalAll.addEventListener("click", function () {
    closeModal();
    var p = document.getElementById("projects");
    if (p) window.scrollTo({ top: p.offsetTop - 60, behavior: "smooth" });
  });

  /* ---------- init ---------- */
  applyStaticLang();
  renderProjects();
  renderRegions();
  bindFilters();
})();
