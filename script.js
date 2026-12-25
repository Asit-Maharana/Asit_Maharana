const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".section-heading, .about-layout, .work-intro, .project-card, .contact-layout").forEach((element) => {
  element.classList.add("reveal");
  observer.observe(element);
});
