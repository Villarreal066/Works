let translations = {};
let currentLang = localStorage.getItem("lang") || "es";

const heroTitlesByLang = {
    es: [
        { line1: "Impulsa",   line2: "Tus sueños" },
        { line1: "Construye", line2: "Tu futuro" },
        { line1: "Potencia",  line2: "Tu proyecto" },
        { line1: "Escala",    line2: "Sin límites" }
    ],
    en: [
        { line1: "Boost",     line2: "Your dreams" },
        { line1: "Build",     line2: "Your future" },
        { line1: "Power",     line2: "Your project" },
        { line1: "Scale",     line2: "Without limits" }
    ]
};

async function loadTranslations(lang) {
  const res = await fetch(`/lang/${lang}.json`, { cache: "no-store" });
  translations = await res.json();
  applyTranslations();

  if (typeof restartHeroTyping === "function") {
    heroTitles = heroTitlesByLang[lang] || heroTitlesByLang.es;
    restartHeroTyping();
  }
}

function applyTranslations() {

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.dataset.i18n;
        if (translations[key]) {
            el.textContent = translations[key];
        }
    });

    document.querySelectorAll("[data-i18n-dynamic]").forEach(el => {
        const key = el.dataset.i18nDynamic;
        if (translations[key]) {
            el.textContent = translations[key];
        }
    });
}

function setLanguage(lang) {
    if (lang === currentLang) return;

    currentLang = lang;
    localStorage.setItem("lang", lang);

    loadTranslations(lang);
    updateHeroLanguage();
}

loadTranslations(currentLang);