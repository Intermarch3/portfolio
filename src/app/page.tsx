"use client";

import { Mail, ExternalLink, Linkedin } from "lucide-react";
import { siGithub, siX } from "simple-icons/icons";
import { content } from "@/i18n/content";
import { useLanguage } from "@/context/LanguageContext";

export default function Home() {
  const { language, mounted } = useLanguage();
  const t = content[language];

  return (
    <div style={{ paddingTop: "8rem", paddingBottom: "4rem", opacity: mounted ? 1 : 0, transition: "opacity 0.3s ease" }}>
      <header className="section animate-in" style={{ animationDelay: "0ms" }}>
        <h1 className="h1">{t.hero.title}</h1>
        <p className="subtitle">{t.hero.subtitle}</p>
      </header>

      <section className="section animate-in" style={{ animationDelay: "100ms" }}>
        <h2 style={{ fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--foreground-secondary)", marginBottom: "1rem" }}>
          {t.about.title}
        </h2>
        <div className="prose">
          <p style={{ marginBottom: "1rem" }}>
            {t.about.p1}
          </p>
          <p>
            {t.about.p2_start} 
            <a href="https://poc-innovation.fr/" target="_blank" rel="noopener noreferrer" style={{textDecoration: "underline", textDecorationColor: "var(--accent)"}}>
              {t.about.p2_link}
            </a>
            {t.about.p2_end}
          </p>
        </div>
      </section>

      <section className="section animate-in" style={{ animationDelay: "200ms" }}>
        <h2 style={{ fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--foreground-secondary)", marginBottom: "1rem" }}>
          {t.projects.title}
        </h2>
        <div className="project-grid">
          {t.projects.items.map((project, index) => (
            <a 
              key={index}
              href={project.link}
              target="_blank" 
              rel="noopener noreferrer" 
              className="project-card"
            >
              <div className="project-header">
                <span className="project-title">{project.title}</span>
                <span className="project-date">{project.date}</span>
              </div>
              <p className="project-description">{project.description}</p>
              <div className="project-tags">
                {project.tags.map((tag, i) => (
                  <span key={i} className="tag">{tag}</span>
                ))}
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="section animate-in" style={{ animationDelay: "300ms" }}>
        <h2 style={{ fontSize: "0.875rem", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--foreground-secondary)", marginBottom: "1rem" }}>
          {t.interact.title}
        </h2>
        
        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
          <a 
            href="https://github.com/Intermarch3" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="link-card"
          >
            <div className="link-card-icon">
              <svg role="img" viewBox="0 0 24 24" fill="currentColor" height="20" width="20" xmlns="http://www.w3.org/2000/svg">
                <path d={siGithub.path} />
              </svg>
            </div>
            <div className="link-card-content">
              <span className="link-card-title">GitHub</span>
              <span className="link-card-url">github.com/Intermarch3</span>
            </div>
            <ExternalLink size={16} style={{ marginLeft: "auto", color: "var(--foreground-secondary)" }} />
          </a>

          <a 
            href="https://www.linkedin.com/in/leclerclucas" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="link-card"
          >
            <div className="link-card-icon">
              <Linkedin size={20} />
            </div>
            <div className="link-card-content">
              <span className="link-card-title">LinkedIn</span>
              <span className="link-card-url">linkedin.com/in/leclerclucas</span>
            </div>
            <ExternalLink size={16} style={{ marginLeft: "auto", color: "var(--foreground-secondary)" }} />
          </a>

          <a 
            href="https://x.com/intermarch3" 
            target="_blank" 
            rel="noopener noreferrer" 
            className="link-card"
          >
            <div className="link-card-icon">
              <svg role="img" viewBox="0 0 24 24" fill="currentColor" height="20" width="20" xmlns="http://www.w3.org/2000/svg">
                <path d={siX.path} />
              </svg>
            </div>
            <div className="link-card-content">
              <span className="link-card-title">X (Twitter)</span>
              <span className="link-card-url">x.com/intermarch3</span>
            </div>
            <ExternalLink size={16} style={{ marginLeft: "auto", color: "var(--foreground-secondary)" }} />
          </a>

          <a 
            href="mailto:lucas.leclerc@epitech.eu" 
            className="link-card"
          >
            <div className="link-card-icon">
              <Mail size={20} />
            </div>
            <div className="link-card-content">
              <span className="link-card-title">{t.interact.email}</span>
              <span className="link-card-url">{t.interact.emailText}</span>
            </div>
          </a>
        </div>
      </section>
    </div>
  );
}
