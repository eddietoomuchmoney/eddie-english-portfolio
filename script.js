// Eddie's English Portfolio: interactions (no need to edit this file)

// ---------- Tabs ----------
const tabs = [...document.querySelectorAll(".tab")];
const panels = [...document.querySelectorAll(".panel")];
const indicator = document.querySelector(".tab-indicator");

function moveIndicator(tab) {
  indicator.style.left = tab.offsetLeft + "px";
  indicator.style.width = tab.offsetWidth + "px";
  indicator.style.top = tab.offsetTop + "px";
  indicator.style.height = tab.offsetHeight + "px";
}

function showTab(id, { focus = false, updateHash = true } = {}) {
  const tab = tabs.find((t) => t.dataset.tab === id) || tabs[0];
  tabs.forEach((t) => {
    const on = t === tab;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", on);
    t.tabIndex = on ? 0 : -1;
  });
  panels.forEach((p) => p.classList.toggle("active", p.id === tab.dataset.tab));
  moveIndicator(tab);
  tab.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  if (focus) tab.focus();
  if (updateHash) history.replaceState(null, "", "#" + tab.dataset.tab);
}

tabs.forEach((tab, i) => {
  tab.addEventListener("click", () => showTab(tab.dataset.tab));
  // Arrow keys move between tabs
  tab.addEventListener("keydown", (e) => {
    let next = null;
    if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
    if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
    if (e.key === "Home") next = tabs[0];
    if (e.key === "End") next = tabs[tabs.length - 1];
    if (next) {
      e.preventDefault();
      showTab(next.dataset.tab, { focus: true });
    }
  });
});

// Open the tab named in the web address (e.g. index.html#remix), or the first one
showTab(location.hash.slice(1), { updateHash: false });
window.addEventListener("hashchange", () => showTab(location.hash.slice(1), { updateHash: false }));
window.addEventListener("resize", () => moveIndicator(document.querySelector(".tab.active")));
document.fonts && document.fonts.ready.then(() => moveIndicator(document.querySelector(".tab.active")));

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Click an image to enlarge it ----------
const lightbox = document.querySelector(".lightbox");
const lightboxImg = lightbox.querySelector("img");

document.addEventListener("click", (e) => {
  const img = e.target.closest(".pic img, .gallery img, .carousel img");
  if (img) {
    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  } else if (e.target === lightbox || e.target.closest(".lightbox-close")) {
    closeLightbox();
  }
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeLightbox(); });

function closeLightbox() {
  lightbox.classList.remove("open");
  lightbox.setAttribute("aria-hidden", "true");
}

// ---------- Photo carousels ----------
document.querySelectorAll(".carousel").forEach((car) => {
  const track = car.querySelector(".carousel-track");
  const slides = [...car.querySelectorAll(".slide")];
  const dotsBox = car.querySelector(".carousel-dots");
  const dots = slides.map(() => dotsBox.appendChild(document.createElement("span")));
  const index = () => Math.round(track.scrollLeft / track.clientWidth);
  const go = (n) => track.scrollTo({ left: n * track.clientWidth, behavior: "smooth" });
  const update = () => dots.forEach((d, i) => d.classList.toggle("on", i === index()));
  car.querySelector(".prev").addEventListener("click", () => go((index() - 1 + slides.length) % slides.length));
  car.querySelector(".next").addEventListener("click", () => go((index() + 1) % slides.length));
  track.addEventListener("scroll", update, { passive: true });
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); go(Math.min(index() + 1, slides.length - 1)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(Math.max(index() - 1, 0)); }
  });
  update();
});

// ---------- Glow that follows the mouse ----------
const glow = document.querySelector(".cursor-glow");
window.addEventListener("pointermove", (e) => {
  glow.style.left = e.clientX + "px";
  glow.style.top = e.clientY + "px";
});

// ---------- Floating particles ----------
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
const colors = ["139, 61, 255", "255, 63, 164", "255, 46, 77"];
let particles = [];

function sizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(70, Math.floor((innerWidth * innerHeight) / 18000));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * innerWidth,
    y: Math.random() * innerHeight,
    r: Math.random() * 1.8 + 0.4,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -Math.random() * 0.35 - 0.05,
    c: colors[Math.floor(Math.random() * colors.length)],
    a: Math.random() * 0.6 + 0.2,
  }));
}

function draw() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    if (p.y < -5) { p.y = innerHeight + 5; p.x = Math.random() * innerWidth; }
    if (p.x < -5) p.x = innerWidth + 5;
    if (p.x > innerWidth + 5) p.x = -5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${p.c}, ${p.a})`;
    ctx.shadowColor = `rgba(${p.c}, 1)`;
    ctx.shadowBlur = 8;
    ctx.fill();
  }
  requestAnimationFrame(draw);
}

if (!reduceMotion) {
  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);
  draw();
}
