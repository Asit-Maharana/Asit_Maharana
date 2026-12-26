const root = document.documentElement;
root.classList.add("js-ready");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const intro = document.querySelector("#cinematic-intro");
if (intro && !reducedMotion) {
  let hasSeenIntro = false;
  try {
    hasSeenIntro = localStorage.getItem("asit-cinematic-intro-seen") === "yes";
    if (!hasSeenIntro) localStorage.setItem("asit-cinematic-intro-seen", "yes");
  } catch {
    hasSeenIntro = false;
  }
  if (!hasSeenIntro) {
    document.body.classList.add("is-intro-active");
    window.setTimeout(() => {
      document.body.classList.remove("is-intro-active");
      intro.remove();
    }, 2900);
  } else {
    intro.remove();
  }
} else {
  intro?.remove();
}

const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-nav");
const closeMenu = () => {
  menuButton?.setAttribute("aria-expanded", "false");
  menuButton?.setAttribute("aria-label", "Open navigation");
  navigation?.classList.remove("open");
};
menuButton?.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
  navigation?.classList.toggle("open", !isOpen);
});
navigation?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeMenu(); });

const skillNotes = {
  "Backend": "Core runtime and web framework for APIs and microservices.",
  "Database & messaging": "Persistence works with Spring Data; Kafka handles events and Redis supports caching.",
  "Security & API platform": "Authentication and authorization define how clients and services access APIs.",
  "Cloud & DevOps": "Tools for packaging, automating, deploying and observing backend services.",
  "AI / GenAI": "Learning stack for semantic retrieval and grounded language model responses.",
  "Frontend": "Client technologies and API contracts used in product integration."
};
document.querySelectorAll(".skill-card").forEach((card) => {
  const category = card.querySelector("h3")?.textContent.trim();
  const note = skillNotes[category];
  if (!note) return;
  card.querySelectorAll(".skill-list span").forEach((technology) => {
    technology.title = `${technology.textContent.trim()} · ${note}`;
  });
});

const revealItems = document.querySelectorAll(".reveal");
const hero = document.querySelector(".hero");
if (reducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
  hero?.classList.add("is-active", "is-entered");
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -34px 0px" });
  revealItems.forEach((item) => revealObserver.observe(item));
}

const progress = document.querySelector(".scroll-progress");
const navLinks = [...document.querySelectorAll(".primary-nav a")];
const sections = [...document.querySelectorAll("main section[id]")];
let scrollFrame = false;
const updateScrollUi = () => {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const amount = scrollable > 0 ? window.scrollY / scrollable : 0;
  if (progress) progress.style.width = `${Math.min(100, Math.max(0, amount * 100))}%`;
  scrollFrame = false;
};
window.addEventListener("scroll", () => {
  if (!scrollFrame) {
    window.requestAnimationFrame(updateScrollUi);
    scrollFrame = true;
  }
}, { passive: true });
updateScrollUi();

if ("IntersectionObserver" in window) {
  const activeObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-active", entry.isIntersecting);
      if (!entry.isIntersecting) return;
      entry.target.classList.add("is-entered");
      navLinks.forEach((link) => {
        const active = link.getAttribute("href") === `#${entry.target.id}`;
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-30% 0px -58% 0px" });
  sections.forEach((section) => activeObserver.observe(section));
}

const architecture = document.querySelector(".architecture-wires");
if (architecture && "IntersectionObserver" in window) {
  if (reducedMotion) architecture.pauseAnimations();
  else {
    architecture.pauseAnimations();
    const architectureObserver = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) architecture.unpauseAnimations();
      else architecture.pauseAnimations();
    }, { threshold: 0.12 });
    architectureObserver.observe(architecture);
  }
}

document.querySelector("#year").textContent = new Date().getFullYear();
