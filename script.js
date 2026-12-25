const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".section-kicker, .about-grid, .section-title-row, .job, .project, .skill-card, .education-item, .credential, .contact-wrap").forEach((element) => {
  element.classList.add("reveal");
  observer.observe(element);
});

const hero = document.querySelector(".hero");
const canvas = document.querySelector(".fx-canvas");
const ctx = canvas?.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (hero && canvas && ctx) {
  let width = 0;
  let height = 0;
  const points = Array.from({ length: 42 }, () => ({
    x: Math.random(),
    y: Math.random(),
    speed: 0.00012 + Math.random() * 0.00022,
    phase: Math.random() * Math.PI * 2,
    accent: Math.random() > 0.78
  }));

  const resize = () => {
    const bounds = hero.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  };

  const draw = (time = 0) => {
    ctx.clearRect(0, 0, width, height);
    points.forEach((point, index) => {
      if (!reducedMotion) point.y -= point.speed * 16;
      if (point.y < -0.02) point.y = 1.02;
      const x = point.x * width;
      const y = point.y * height;
      const pulse = 0.28 + (Math.sin(time * 0.0008 + point.phase) + 1) * 0.23;
      const color = point.accent ? "255,90,101" : "104,241,238";
      ctx.fillStyle = `rgba(${color},${pulse})`;
      ctx.fillRect(x, y, point.accent ? 2 : 1.5, point.accent ? 2 : 1.5);
      for (let next = index + 1; next < points.length; next += 1) {
        const other = points[next];
        const dx = (point.x - other.x) * width;
        const dy = (point.y - other.y) * height;
        const distance = Math.hypot(dx, dy);
        if (distance < 88) {
          ctx.strokeStyle = `rgba(104,241,238,${(1 - distance / 88) * 0.105})`;
          ctx.lineWidth = 0.65;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(other.x * width, other.y * height);
          ctx.stroke();
        }
      }
    });
    if (!reducedMotion) window.requestAnimationFrame(draw);
  };

  resize();
  draw();
  window.addEventListener("resize", resize, { passive: true });

  if (window.matchMedia("(hover: hover)").matches) {
    hero.addEventListener("pointermove", (event) => {
      const bounds = hero.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      hero.style.setProperty("--pointer-x", `${x * 10}px`);
      hero.style.setProperty("--pointer-y", `${y * 10}px`);
    }, { passive: true });
    hero.addEventListener("pointerleave", () => {
      hero.style.setProperty("--pointer-x", "0px");
      hero.style.setProperty("--pointer-y", "0px");
    }, { passive: true });
  }
}
