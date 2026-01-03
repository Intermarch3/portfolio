"use client";

import { useLanguage } from "@/context/LanguageContext";

export default function LanguageToggle() {
  const { language, toggleLanguage, mounted } = useLanguage();

  if (!mounted) return null;

  return (
    <button
      onClick={toggleLanguage}
      className="language-toggle"
      aria-label="Toggle language"
    >
      <span className={language === "en" ? "active-lang" : ""}>EN</span>
      <span className="lang-separator">/</span>
      <span className={language === "fr" ? "active-lang" : ""}>FR</span>
    </button>
  );
}
