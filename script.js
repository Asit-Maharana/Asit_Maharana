const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.06, rootMargin: "0px 0px -28px 0px" });

document.querySelectorAll(".hero-copy > *, .hero-portrait-wrap, .hero-bottom, .section-kicker, .about-grid, .section-title-row, .job, .project, .skill-card, .education-item, .credential, .contact-wrap, .footer > *").forEach((element, index) => {
  element.classList.add("reveal");
  element.style.setProperty("--reveal-delay", `${(index % 4) * 58}ms`);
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

const particleCanvas = document.querySelector(".portrait-particles");
const portraitImage = document.querySelector(".portrait");
const particleContext = particleCanvas?.getContext("2d", { alpha: true });

if (particleCanvas && portraitImage && particleContext) {
  const resolution = 320;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  particleCanvas.width = resolution * pixelRatio;
  particleCanvas.height = resolution * pixelRatio;
  particleContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  const makeParticlePortrait = () => {
    const sourceCanvas = document.createElement("canvas");
    sourceCanvas.width = resolution;
    sourceCanvas.height = resolution;
    const sourceContext = sourceCanvas.getContext("2d", { willReadFrequently: true });
    if (!sourceContext) return;
    sourceContext.drawImage(portraitImage, 0, 0, resolution, resolution);
    const imageData = sourceContext.getImageData(0, 0, resolution, resolution).data;
    const particles = [];
    const spacing = 3;
    for (let y = 2; y < resolution; y += spacing) {
      for (let x = 2; x < resolution; x += spacing) {
        const offset = (y * resolution + x) * 4;
        if (imageData[offset + 3] < 96) continue;
        const red = imageData[offset];
        const green = imageData[offset + 1];
        const blue = imageData[offset + 2];
        const luminance = (red * 0.299 + green * 0.587 + blue * 0.114) / 255;
        if (luminance < 0.045 && Math.random() < 0.56) continue;
        const tint = Math.random() > 0.975 ? 1 : 0;
        const angle = Math.random() * Math.PI * 2;
        const distance = resolution * (0.38 + Math.random() * 0.75);
        particles.push({
          x,
          y,
          scatterX: x + Math.cos(angle) * distance,
          scatterY: y + Math.sin(angle) * distance,
          size: 0.75 + Math.random() * 0.75,
          color: tint
            ? `rgba(255,90,101,${0.36 + luminance * 0.56})`
            : `rgba(${Math.round(47 + luminance * 100)},${Math.round(112 + luminance * 121)},${Math.round(171 + luminance * 82)},${0.4 + luminance * 0.58})`
        });
      }
    }

    const start = performance.now();
    let lastFrame = 0;
    const render = (time) => {
      if (time - lastFrame < 32 && !reducedMotion) {
        window.requestAnimationFrame(render);
        return;
      }
      lastFrame = time;
      const cycle = (time - start) % 9000;
      let form = reducedMotion ? 1 : cycle < 1450 ? cycle / 1450 : cycle < 6500 ? 1 : 1 - (cycle - 6500) / 2500;
      form = Math.max(0, Math.min(1, form));
      form = form * form * (3 - 2 * form);
      portraitImage.style.setProperty("--portrait-image-opacity", (0.32 + form * 0.62).toFixed(2));
      particleContext.clearRect(0, 0, resolution, resolution);
      for (const particle of particles) {
        const x = particle.scatterX + (particle.x - particle.scatterX) * form;
        const y = particle.scatterY + (particle.y - particle.scatterY) * form;
        particleContext.globalAlpha = 0.08 + form * 0.58;
        particleContext.fillStyle = particle.color;
        particleContext.fillRect(x, y, particle.size, particle.size);
      }
      particleContext.globalAlpha = 1;
      if (!reducedMotion) window.requestAnimationFrame(render);
    };
    window.requestAnimationFrame(render);
  };

  if (portraitImage.complete && portraitImage.naturalWidth > 0) makeParticlePortrait();
  else portraitImage.addEventListener("load", makeParticlePortrait, { once: true });
}
