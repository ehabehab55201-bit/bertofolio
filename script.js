// Helpers
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* ===== Theme (Light/Dark) ===== */
const themeToggle = $("#themeToggle");
const themeIcon = $("#themeIcon");

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  themeIcon.textContent = theme === "light" ? "☀" : "☾";
  document.querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "light" ? "#f7fafc" : "#0b1220");
}

(function initTheme(){
  const saved = localStorage.getItem("theme");
  if (saved) return setTheme(saved);

  const prefersLight = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  setTheme(prefersLight ? "light" : "dark");
})();

themeToggle?.addEventListener("click", () => {
  const current = document.documentElement.getAttribute("data-theme") || "dark";
  setTheme(current === "dark" ? "light" : "dark");
});

/* ===== Mobile Nav ===== */
const navToggle = $("#navToggle");
const navMenu = $("#navMenu");

navToggle?.addEventListener("click", () => {
  const open = navMenu.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(open));
});

$$(".nav-link").forEach(a => {
  a.addEventListener("click", () => {
    navMenu.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
  });
});

/* ===== Active section highlight ===== */
const sections = $$("main section[id]");
const navLinks = $$(".nav-link");

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const id = entry.target.getAttribute("id");
    navLinks.forEach(a => a.classList.toggle("active", a.getAttribute("href") === `#${id}`));
  });
}, { root: null, threshold: 0.55 });

sections.forEach(s => observer.observe(s));

/* ===== Scroll progress ===== */
const progressBar = $("#progressBar");
window.addEventListener("scroll", () => {
  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
  const p = height > 0 ? (scrollTop / height) * 100 : 0;
  progressBar.style.width = `${p}%`;
});

/* ===== Count up stats ===== */
function animateCount(el, to) {
  const duration = 900;
  const start = performance.now();
  const from = 0;

  function tick(now) {
    const t = Math.min(1, (now - start) / duration);
    const val = Math.floor(from + (to - from) * (1 - Math.pow(1 - t, 3)));
    el.textContent = String(val);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const stats = $$(".stat[data-count]");
let counted = false;
const heroObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting && !counted) {
      counted = true;
      stats.forEach(s => animateCount(s, parseInt(s.dataset.count, 10) || 0));
    }
  });
}, { threshold: 0.4 });

const hero = $(".hero");
if (hero) heroObs.observe(hero);

/* ===== Projects filter + search ===== */
const projectGrid = $("#projectGrid");
const projects = $$(".project", projectGrid);
const filters = $$(".filter");
const searchInput = $("#projectSearch");

let activeFilter = "all";
let query = "";

function applyProjects() {
  const q = query.trim().toLowerCase();
  projects.forEach(card => {
    const tags = (card.getAttribute("data-tags") || "").split(/\s+/);
    const title = (card.getAttribute("data-title") || card.querySelector("h3")?.textContent || "").toLowerCase();

    const matchFilter = activeFilter === "all" ? true : tags.includes(activeFilter);
    const matchSearch = q === "" ? true : title.includes(q);

    card.style.display = (matchFilter && matchSearch) ? "" : "none";
  });
}

filters.forEach(btn => {
  btn.addEventListener("click", () => {
    filters.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    applyProjects();
  });
});

searchInput?.addEventListener("input", (e) => {
  query = e.target.value || "";
  applyProjects();
});

/* ===== Contact form (client-side demo) ===== */
const form = $("#contactForm");
const statusEl = $("#formStatus");

function setErr(name, msg) {
  const el = document.querySelector(`[data-err-for="${name}"]`);
  if (el) el.textContent = msg || "";
}

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email);
}

form?.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = $("#name").value.trim();
  const email = $("#email").value.trim();
  const message = $("#message").value.trim();

  let ok = true;
  setErr("name", "");
  setErr("email", "");
  setErr("message", "");
  statusEl.textContent = "";

  if (name.length < 2) { setErr("name", " Write a correct name. "); ok = false; }
  if (!validateEmail(email)) { setErr("email", " Write a correct email. "); ok = false; }
  if (message.length < 10) { setErr("message", " The message is very short. "); ok = false; }

  if (!ok) return;

  // Demo success
  statusEl.textContent =  " Your message has been sent. Thank you! ";
  form.reset();
});

/* ===== Footer year ===== */
$("#year").textContent = String(new Date().getFullYear());
