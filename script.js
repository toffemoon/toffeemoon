const themes = ["", "theme-forest", "theme-nightfall"];
const toggleButton = document.querySelector(".theme-toggle");
const animatedCards = document.querySelectorAll(".showcase-card, .services-list article");

let themeIndex = 0;

toggleButton?.addEventListener("click", () => {
  document.body.classList.remove(...themes.filter(Boolean));
  themeIndex = (themeIndex + 1) % themes.length;

  if (themes[themeIndex]) {
    document.body.classList.add(themes[themeIndex]);
  }
});

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
      }
    });
  },
  { threshold: 0.2 }
);

animatedCards.forEach((card) => observer.observe(card));
