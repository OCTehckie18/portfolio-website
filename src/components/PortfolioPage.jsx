import React, { useEffect, useRef, useState } from "react";
import {
  ASCII_NAME,
  PIXEL_ART,
  OWNER,
  PROJECTS,
  CLIENTS,
  SKILLS,
  TOOLS,
  TESTIMONIALS,
} from "../data/portfolioData.js";

const SECTIONS = [
  { id: "about", label: "about" },
  { id: "work", label: "work" },
  { id: "skills", label: "skills" },
  { id: "clients", label: "clients" },
  { id: "testimonials", label: "testimonials" },
  { id: "contact", label: "contact" },
];

const SOCIALS = [
  { badge: "in", color: "blue", name: "LinkedIn", url: OWNER.linkedin },
  { badge: "gh", color: "purple", name: "GitHub", url: OWNER.github },
  { badge: "ig", color: "accent", name: "Instagram", url: OWNER.instagram },
  { badge: "@", color: "green", name: "Email", url: `mailto:${OWNER.email}` },
];

function handleOf(url) {
  if (url.startsWith("mailto:")) return url.slice(7);
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

function linkLabel(url) {
  return url.includes("github.com") ? "View on GitHub →" : "View in Browser →";
}

function Section({ id, title, children }) {
  return (
    <section id={id} className="page-section">
      <h2 className="page-section-title">
        <span className="page-section-prompt">&gt;</span> /{title}
      </h2>
      {children}
    </section>
  );
}

export default function PortfolioPage({ onSwitchView }) {
  const skillsRef = useRef(null);
  const navRef = useRef(null);
  const [skillsVisible, setSkillsVisible] = useState(false);
  const [activeSection, setActiveSection] = useState(null);

  // Highlight the section currently in view in the header nav
  // (active = last section whose heading has passed just below the sticky header)
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = Math.min(window.innerHeight * 0.33, 160);
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      let current = null;
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= line) current = s.id;
      }
      if (atBottom) current = SECTIONS[SECTIONS.length - 1].id;
      setActiveSection(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // On narrow screens the nav scrolls sideways — keep the active chip visible
  useEffect(() => {
    const nav = navRef.current;
    const link = nav?.querySelector(`[data-section="${activeSection}"]`);
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollTo({
      left: link.offsetLeft - nav.clientWidth / 2 + link.offsetWidth / 2,
      behavior: "smooth",
    });
  }, [activeSection]);

  // Page view scrolls the document itself instead of the terminal body
  useEffect(() => {
    document.body.classList.add("page-view");
    window.scrollTo(0, 0);
    return () => {
      document.body.classList.remove("page-view");
      window.scrollTo(0, 0);
    };
  }, []);

  // Animate skill bars when they scroll into view
  useEffect(() => {
    const node = skillsRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSkillsVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div className="page-window">
      <header className="titlebar page-titlebar">
        <span className="titlebar-dot red" aria-hidden="true" />
        <span className="titlebar-dot yellow" aria-hidden="true" />
        <span className="titlebar-dot green" aria-hidden="true" />
        <a
          href="#"
          className="page-home"
          aria-label="Back to top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0 });
          }}
        >
          <span className="brand-logo" aria-hidden="true" />
        </a>
        <nav className="page-nav" aria-label="Sections" ref={navRef}>
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              data-section={s.id}
              className={activeSection === s.id ? "active" : undefined}
              aria-current={activeSection === s.id ? "true" : undefined}
            >
              /{s.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="view-toggle"
          onClick={onSwitchView}
          aria-label="Switch to interactive terminal view"
        >
          <span className="view-toggle-icon" aria-hidden="true">
            &gt;_
          </span>
          <span className="view-toggle-text">Terminal</span>
        </button>
      </header>

      <main className="page-body">
        <h1 className="sr-only">{OWNER.name} — Portfolio</h1>
        <pre className="ascii-name" aria-hidden="true">
          {ASCII_NAME}
        </pre>

        {/* Hero — mirrors the terminal welcome box */}
        <div className="welcome-box">
          <div className="welcome-left">
            <p className="greeting">Hi, I'm {OWNER.name.split(" ")[0]}.</p>
            <pre className="pixel-rocket" aria-hidden="true">
              {PIXEL_ART}
            </pre>
            <div className="subtitle">
              {OWNER.title} • {OWNER.location}
            </div>
            <a className="subtitle page-link" href={`mailto:${OWNER.email}`}>
              {OWNER.email}
            </a>
          </div>
          <div className="welcome-right">
            <div className="welcome-section">
              <h3 className="welcome-section-title">Capabilities</h3>
              <div className="item">
                <span className="label">Build</span>
                <span>React, Node.js, TypeScript</span>
              </div>
              <div className="item">
                <span className="label">Design</span>
                <span>UI/UX, Systems, Accessibility</span>
              </div>
              <div className="item">
                <span className="label">Deploy</span>
                <span>Vercel, Docker, CI/CD</span>
              </div>
              <div className="item">
                <span className="label">Craft</span>
                <span>SaaS, Portfolios, APIs</span>
              </div>
            </div>
            <div className="welcome-section page-jump">
              <h3 className="welcome-section-title">Jump to</h3>
              {SECTIONS.map((s) => (
                <div key={s.id} className="item">
                  <a className="page-link" href={`#${s.id}`}>
                    /{s.label}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        <Section id="about" title="about">
          <p className="page-text">
            Developer &amp; creator with a passion for crafting elegant,
            performant, and accessible web experiences. Based in{" "}
            {OWNER.location}.
          </p>
          <p className="page-text">
            I build things for the web. From performant APIs to pixel-perfect
            UIs, my work lives at the intersection of engineering precision and
            thoughtful design. At every stage I ask:{" "}
            <em>"Does this solve the real problem?"</em> Clever code means
            nothing if it doesn't serve the user.
          </p>
          <p className="page-text accent">
            Started coding at age 14. Fell in love with the immediacy of the
            web — write something, refresh the browser, see it live.
          </p>
          <ul className="page-list">
            <li>Cricket enthusiast (and lifelong fan of the bansuri)</li>
            <li>Occasional writer on dev topics</li>
            <li>Open source contributor</li>
            <li>Always learning something new</li>
          </ul>
        </Section>

        <Section id="work" title="work">
          <div className="page-dim">
            {PROJECTS.length} projects • open to new collaborations
          </div>
          {PROJECTS.map((p) => (
            <article key={p.name} className="project-card">
              <span className="project-year">{p.year}</span>
              <h3 className="project-name">{p.name}</h3>
              <div className="project-type">{p.type}</div>
              <p className="project-desc">{p.desc}</p>
              <div className="project-tags">
                {p.tags.map((t) => (
                  <span key={t} className="project-tag">
                    {t}
                  </span>
                ))}
              </div>
              {p.stats && (
                <div className="project-stats">
                  {p.stats.map((s) => (
                    <span key={s} className="project-stat">
                      ✦ {s}
                    </span>
                  ))}
                </div>
              )}
              {p.url && (
                <a
                  className="page-link project-link"
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {linkLabel(p.url)}
                </a>
              )}
            </article>
          ))}
        </Section>

        <Section id="skills" title="skills">
          <div ref={skillsRef}>
            {SKILLS.map((s) => (
              <div key={s.name} className="skill-bar">
                <span className="skill-label">{s.name}</span>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${s.color}`}
                    style={{ width: skillsVisible ? `${s.pct}%` : 0 }}
                  />
                </div>
                <span className="skill-pct">{s.pct}%</span>
              </div>
            ))}
          </div>
          <h3 className="page-subheading">Tools</h3>
          {TOOLS.map((t) => (
            <div key={t} className="page-dim">
              {t}
            </div>
          ))}
        </Section>

        <Section id="clients" title="clients">
          <div className="client-grid">
            {CLIENTS.map((c) => (
              <div key={c} className="client-item">
                {c}
              </div>
            ))}
          </div>
        </Section>

        <Section id="testimonials" title="testimonials">
          {TESTIMONIALS.map((t) => (
            <figure key={t.name} className={`page-quote ${t.color}`}>
              <blockquote>"{t.quote}"</blockquote>
              <figcaption>
                <span className="page-quote-name">— {t.name}</span>
                <span className="page-dim">
                  {" "}
                  · {t.title} · {t.relation}
                </span>
              </figcaption>
            </figure>
          ))}
        </Section>

        <Section id="contact" title="contact">
          <p className="page-text">
            Open to new roles and collaborations. The fastest way to reach me
            is email.
          </p>
          {SOCIALS.map((s) => (
            <a
              key={s.name}
              className="social-link"
              href={s.url}
              target={s.url.startsWith("mailto:") ? undefined : "_blank"}
              rel="noopener noreferrer"
            >
              <span className={`social-badge ${s.color}`}>{s.badge}</span>
              <span className="social-name">{s.name}</span>
              <span className="social-handle">{handleOf(s.url)}</span>
              <span className="social-arrow">→</span>
            </a>
          ))}
        </Section>

        <footer className="page-footer">
          <span className="page-footer-brand">
            <span className="brand-logo" aria-hidden="true" />© {new Date().getFullYear()}{" "}
            {OWNER.name}
          </span>
          <button type="button" className="page-link" onClick={onSwitchView}>
            Prefer the command line? Open the terminal &gt;_
          </button>
        </footer>
      </main>
    </div>
  );
}
