const header = document.querySelector("[data-header]");
const navToggle = document.querySelector("[data-nav-toggle]");
const navLinks = document.querySelector("[data-nav-links]");
const sectionLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const sections = [...document.querySelectorAll("main > section[id]")];

/* Menu on small screens */
const setMenuOpen = (open) => {
  document.body.classList.toggle("nav-open", open);
  navToggle?.setAttribute("aria-expanded", String(open));
};
navToggle?.addEventListener("click", () => setMenuOpen(!document.body.classList.contains("nav-open")));
navLinks?.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenuOpen(false);
});

/* Header shade, and the current section in the menu */
if (sections.length) {
  let queued = false;
  const update = () => {
    queued = false;
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
    const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const marker = window.innerHeight * 0.4;
    const current = atEnd ? sections.at(-1) : sections.filter((s) => s.getBoundingClientRect().top <= marker).at(-1);
    sectionLinks.forEach((link) => {
      if (current && link.hash === `#${current.id}`) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };
  const queue = () => {
    if (!queued) requestAnimationFrame(update);
    queued = true;
  };
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();
}

/* Copy BibTeX */
document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.getElementById(button.dataset.copyTarget);
    const label = button.querySelector("[data-copy-label]");
    if (!target || !label) return;
    const original = label.dataset.original || label.textContent;
    label.dataset.original = original;
    try {
      await navigator.clipboard.writeText(target.textContent.trim());
      label.textContent = "Copied";
    } catch {
      window.getSelection().selectAllChildren(target);
      label.textContent = "Selected";
    }
    window.setTimeout(() => { label.textContent = original; }, 1800);
  });
});

/* Sections fade in as they enter the screen */
const revealItems = [...document.querySelectorAll("[data-reveal]")];
if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-revealed");
    observer.unobserve(entry.target);
  }), { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-revealed"));
}

document.querySelectorAll("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });
