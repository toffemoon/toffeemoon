import { useEffect, useRef, useState } from "react";
import profileImage from "./assets/profile.jpg";
import { ChapterGuide } from "./components/ChapterGuide";
import { Footer } from "./components/Footer";
import { NavBar } from "./components/NavBar";
import { ContactCard } from "./components/ContactCard";
import { MarqueeBand } from "./components/MarqueeBand";
import { ProjectCard } from "./components/ProjectCard";
import { SectionHeader } from "./components/SectionHeader";
import { WritingCard } from "./components/WritingCard";
import { resumeHref, siteContent } from "./content";

function App() {
  const [language, setLanguage] = useState("en");
  const [activeSection, setActiveSection] = useState("home");
  const [transitioningSection, setTransitioningSection] = useState("home");
  const [heroTilt, setHeroTilt] = useState({ x: 0, y: 0 });
  const [scrollProgress, setScrollProgress] = useState(0);
  const titleRef = useRef(null);
  const content = siteContent[language];
  const sectionOrder = ["home", "about", "projects", "writing", "contact"];

  const getSectionStateClass = (sectionId) => {
    const currentIndex = sectionOrder.indexOf(activeSection);
    const sectionIndex = sectionOrder.indexOf(sectionId);
    const transitionClass = sectionId === transitioningSection ? "page-section--entering" : "";

    if (sectionIndex === currentIndex) {
      return `page-section--active ${transitionClass}`.trim();
    }

    if (sectionIndex < currentIndex) {
      return `page-section--before ${transitionClass}`.trim();
    }

    return `page-section--after ${transitionClass}`.trim();
  };

  useEffect(() => {
    const revealNodes = document.querySelectorAll("[data-reveal]");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.16,
        rootMargin: "0px 0px -8% 0px",
      }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));

    const sectionNodes = document.querySelectorAll("main section[id]");
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((first, second) => second.intersectionRatio - first.intersectionRatio);

        if (visibleSections[0]?.target?.id) {
          setActiveSection(visibleSections[0].target.id);
        }
      },
      {
        threshold: [0.2, 0.4, 0.65],
        rootMargin: "-18% 0px -48% 0px",
      }
    );

    sectionNodes.forEach((node) => sectionObserver.observe(node));

    return () => {
      revealObserver.disconnect();
      sectionObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = content.meta.lang;
    document.title = content.meta.title;

    const descriptionTag = document.querySelector('meta[name="description"]');
    if (descriptionTag) {
      descriptionTag.setAttribute("content", content.meta.description);
    }
  }, [content]);

  useEffect(() => {
    const handlePointerMove = (event) => {
      const titleNode = titleRef.current;

      if (!titleNode) {
        return;
      }

      const rect = titleNode.getBoundingClientRect();
      const relativeX = (event.clientX - rect.left) / rect.width - 0.5;
      const relativeY = (event.clientY - rect.top) / rect.height - 0.5;

      setHeroTilt({
        x: Number((-relativeY * 12).toFixed(2)),
        y: Number((relativeX * 18).toFixed(2)),
      });
    };

    const resetTilt = () => {
      setHeroTilt({ x: 0, y: 0 });
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerleave", resetTilt);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", resetTilt);
    };
  }, []);

  useEffect(() => {
    setTransitioningSection(activeSection);
    const timeoutId = window.setTimeout(() => {
      setTransitioningSection("");
    }, 680);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [activeSection]);

  useEffect(() => {
    const updateScrollProgress = () => {
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = documentHeight > 0 ? window.scrollY / documentHeight : 0;
      setScrollProgress(Number(Math.min(Math.max(progress, 0), 1).toFixed(3)));
    };

    updateScrollProgress();
    window.addEventListener("scroll", updateScrollProgress, { passive: true });
    window.addEventListener("resize", updateScrollProgress);

    return () => {
      window.removeEventListener("scroll", updateScrollProgress);
      window.removeEventListener("resize", updateScrollProgress);
    };
  }, []);

  useEffect(() => {
    const interactiveNodes = document.querySelectorAll("[data-interactive]");

    const handlePointerMove = (event) => {
      const node = event.currentTarget;
      const rect = node.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateX = ((y / rect.height) - 0.5) * -6;
      const rotateY = ((x / rect.width) - 0.5) * 8;

      node.style.setProperty("--pointer-x", `${x}px`);
      node.style.setProperty("--pointer-y", `${y}px`);
      node.style.setProperty("--interactive-rotate-x", `${rotateX.toFixed(2)}deg`);
      node.style.setProperty("--interactive-rotate-y", `${rotateY.toFixed(2)}deg`);
    };

    const resetPointer = (event) => {
      const node = event.currentTarget;
      node.style.removeProperty("--interactive-rotate-x");
      node.style.removeProperty("--interactive-rotate-y");
    };

    interactiveNodes.forEach((node) => {
      node.addEventListener("pointermove", handlePointerMove);
      node.addEventListener("pointerleave", resetPointer);
    });

    return () => {
      interactiveNodes.forEach((node) => {
        node.removeEventListener("pointermove", handlePointerMove);
        node.removeEventListener("pointerleave", resetPointer);
      });
    };
  }, [language]);

  return (
    <div className="site-shell">
      <NavBar
        brand={content.hero.name}
        subtitle={content.nav.brandSubtitle}
        sections={content.nav.sections}
        activeSection={activeSection}
        ariaLabel={content.nav.ariaLabel}
        languageLabel={content.nav.languageLabel}
        scrollProgress={scrollProgress}
        onToggleLanguage={() => setLanguage((current) => (current === "en" ? "zh" : "en"))}
      />

      <ChapterGuide sections={content.nav.sections} activeSection={activeSection} language={language} />

      <main className="site-main">
        <section className={`page-section page-section--home hero-section ${getSectionStateClass("home")}`} id="home">
          <div className="hero-stage">
            <div className="hero-layout">
              <div className="hero-copy hero-copy--split" data-reveal style={{ "--reveal-delay": "40ms" }}>
                <p className="eyebrow">{content.hero.eyebrow}</p>

                <div className="hero-kicker-row">
                  <span className="hero-kicker hero-kicker--filled">{content.hero.pills[2]}</span>
                  <span className="hero-kicker">{content.hero.pills[0]}</span>
                </div>

                <div
                  className="hero-title-shell"
                  style={{
                    "--hero-rotate-x": `${heroTilt.x}deg`,
                    "--hero-rotate-y": `${heroTilt.y}deg`,
                  }}
                >
                  <h1 ref={titleRef}>
                    {content.hero.title.split("\n").map((line, index) => (
                      <span className="hero-title-line" key={`${language}-${index}-${line}`}>
                        {line}
                      </span>
                    ))}
                  </h1>
                </div>

                <p className="hero-intro">{content.hero.intro}</p>

                <div className="hero-actions">
                  <a className="button-link button-link--primary" data-interactive href="#projects">
                    {content.hero.ctas.projects}
                  </a>
                  <a className="button-link button-link--secondary" data-interactive href={resumeHref} download>
                    {content.hero.ctas.resume}
                  </a>
                  <a className="button-link button-link--ghost" data-interactive href="#contact">
                    {content.hero.ctas.contact}
                  </a>
                </div>
              </div>

              <aside
                className="editorial-card hero-portrait hero-portrait--hero"
                data-reveal
                data-interactive
                style={{ "--reveal-delay": "120ms" }}
              >
                <div className="hero-portrait__frame">
                  <img src={profileImage} alt={`Portrait of ${content.hero.name}`} />
                </div>
                <div className="hero-portrait__copy">
                  <p className="hero-portrait__label">{content.hero.portraitLabel}</p>
                  <p>{content.hero.portraitText}</p>
                </div>
              </aside>
            </div>
          </div>
        </section>

        <section className={`page-section page-section--about ${getSectionStateClass("about")}`} id="about">
          <div className="section-panel section-panel--about">
            <SectionHeader
              eyebrow={content.about.eyebrow}
              title={content.about.title}
              description={content.about.description}
            />

            <div className="about-grid">
              <div className="about-body editorial-card" data-reveal>
                {content.about.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}

                <div className="focus-list" aria-label={content.about.focusAriaLabel}>
                  {content.hero.focusAreas.map((area) => (
                    <span key={area} className="focus-chip">
                      {area}
                    </span>
                  ))}
                </div>
              </div>

              <div className="about-side-stack">
                <aside className="editorial-card snapshot-card" data-reveal data-interactive>
                  <p className="snapshot-card__label">{content.about.snapshotTitle}</p>
                  <dl className="snapshot-list">
                    {content.about.snapshot.map((item) => (
                      <div key={item.label}>
                        <dt>{item.label}</dt>
                        <dd>{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                </aside>

                <aside className="editorial-card about-note-card" data-reveal data-interactive>
                  <p className="snapshot-card__label">{content.hero.portraitLabel}</p>
                  <p className="about-note-card__text">{content.hero.portraitText}</p>
                </aside>

                <aside className="editorial-card about-focus-card" data-reveal data-interactive>
                  <p className="snapshot-card__label">{content.about.focusAriaLabel}</p>
                  <div className="about-focus-card__grid">
                    {content.hero.focusAreas.slice(0, 4).map((area) => (
                      <span key={area}>{area}</span>
                    ))}
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </section>

        <section className={`page-section page-section--projects ${getSectionStateClass("projects")}`} id="projects">
          <div className="section-panel section-panel--projects">
            <SectionHeader
              eyebrow={content.projects.eyebrow}
              title={content.projects.title}
              description={content.projects.description}
            />

            <MarqueeBand
              items={content.projects.items.map((project) => `${project.year} ${project.category}`)}
              tone="projects"
            />

            <div className="card-grid">
              {content.projects.items.map((project, index) => (
                <ProjectCard
                  key={`${language}-${project.title}`}
                  index={index}
                  project={project}
                  tagAriaSuffix={content.projects.tagAriaSuffix}
                />
              ))}
            </div>
          </div>
        </section>

        <section className={`page-section page-section--writing ${getSectionStateClass("writing")}`} id="writing">
          <div className="section-panel section-panel--writing">
            <SectionHeader
              eyebrow={content.writing.eyebrow}
              title={content.writing.title}
              description={content.writing.description}
            />

            <MarqueeBand
              items={content.writing.items.map((entry) => `${entry.type} ${entry.title}`)}
              tone="writing"
            />

            <div className="writing-grid">
              {content.writing.items.map((entry, index) => (
                <WritingCard key={`${language}-${entry.title}`} index={index} entry={entry} />
              ))}
            </div>

            <div className="archive-callout editorial-card" data-reveal data-interactive>
              <div>
                <p className="archive-callout__label">{content.writing.archiveLabel}</p>
                <p>{content.writing.archive.description}</p>
              </div>
              <a
                className="button-link button-link--secondary"
                href={content.writing.archive.href}
                target="_blank"
                rel="noreferrer"
              >
                {content.writing.archive.label}
              </a>
            </div>
          </div>
        </section>

        <section
          className={`page-section page-section--contact contact-section ${getSectionStateClass("contact")}`}
          id="contact"
        >
          <div className="section-panel section-panel--contact">
            <SectionHeader
              eyebrow={content.contact.eyebrow}
              title={content.contact.title}
              description={content.contact.description}
            />

            <div className="contact-layout">
              <div className="contact-grid">
                {content.contact.items.map((item) => (
                  <ContactCard key={`${language}-${item.label}`} item={item} />
                ))}
              </div>

              <aside className="editorial-card contact-note" data-reveal>
                <p className="contact-note__eyebrow">{content.contact.noteEyebrow}</p>
                <h3>{content.contact.noteTitle}</h3>
                <p>{content.contact.noteText}</p>
                <div className="contact-note__actions">
                  <a className="button-link button-link--primary" data-interactive href="mailto:tommychen030607@gmail.com">
                    {content.hero.ctas.email}
                  </a>
                  <a className="button-link button-link--secondary" data-interactive href={resumeHref} download>
                    {content.hero.ctas.resume}
                  </a>
                </div>
              </aside>
            </div>
          </div>
        </section>
      </main>

      <Footer name={content.hero.name} note={content.footer.note} links={content.footer.links} />
    </div>
  );
}

export default App;
